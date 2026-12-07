'use client';

import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { useStore } from '@/lib/store';
import { fmtDate, countryNames } from '@/lib/countries';
import { JournalEntryModal } from '@/components/journal/journal-entry-modal';
import { useAISummary } from '@/components/journal/ai-summary';
import { useLang } from '@/components/language-provider';
import { DailyJournalTab } from '@/components/journal/daily-journal-tab';

export default function JournalPage() {
  const { trips, loading, deleteJournalEntry } = useStore();
  const { t } = useLang();
  const searchParams = useSearchParams();
  const tripParam = searchParams.get('trip');
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState<'trips' | 'daily'>(tabParam === 'daily' ? 'daily' : 'trips');
  const [selectedId, setSelectedId] = useState<number | null>(tripParam ? +tripParam : null);
  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<import('@/types').JournalEntry | null>(null);
  const mainRef = useRef<HTMLDivElement>(null);

  // On phones the list sits above the entries, so a tap would otherwise change
  // something below the fold. Bring the entries into view (below the sticky navbar).
  const selectTrip = (id: number) => {
    setSelectedId(id);
    requestAnimationFrame(() => {
      const el = mainRef.current;
      if (!el) return;
      el.scrollTop = 0;
      if (window.innerWidth >= 768) return; // side-by-side layout: already visible
      const nav = document.querySelector('nav')?.getBoundingClientRect().height ?? 0;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - nav - 12, behavior: 'smooth' });
    });
  };

  useEffect(() => {
    if (tripParam) { setSelectedId(+tripParam); setActiveTab('trips'); }
  }, [tripParam]);

  const selectedTrip = trips.find(t => t.id === selectedId);
  const aiSummary = useAISummary(selectedTrip);
  const entries = [...(selectedTrip?.journal || [])].sort(
    (a, b) => new Date(a.date + ' ' + (a.time || '00:00')).getTime() - new Date(b.date + ' ' + (b.time || '00:00')).getTime()
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="text-4xl mb-3 animate-pulse">📖</div>
          <div className="text-text-muted text-lg">Loading your journal...</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <div className="text-xs text-text-muted uppercase tracking-[2px] mb-1">{t('journal_sub')}</div>
        <h1 className="text-[32px]">{t('journal_title')}</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-bg3 border border-white/[0.08] rounded-xl p-1 w-fit">
        <button
          onClick={() => setActiveTab('trips')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
            activeTab === 'trips'
              ? 'bg-gold/15 text-gold'
              : 'text-text-muted hover:text-text'
          }`}
        >
          📖 Trip Journal
        </button>
        <button
          onClick={() => setActiveTab('daily')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
            activeTab === 'daily'
              ? 'bg-gold/15 text-gold'
              : 'text-text-muted hover:text-text'
          }`}
        >
          📝 Daily Journal
        </button>
      </div>

      {activeTab === 'daily' ? (
        <DailyJournalTab />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-4 sm:gap-6">
          {/* Sidebar */}
          <div className="bg-bg3 border border-white/[0.08] rounded-2xl p-4 max-h-[40vh] md:max-h-[70vh] overflow-y-auto">
            <div className="text-[11px] text-text-muted uppercase tracking-wider mb-3">{t('journal_select')}</div>
            {trips.filter(t => !t.quickPin).length === 0 ? (
              <div className="text-[13px] text-text-muted">Add trips first</div>
            ) : (
              [...trips].filter(t => !t.quickPin).sort((a, b) => (b.start || '').localeCompare(a.start || '')).map(t => (
                <button
                  key={t.id}
                  onClick={() => selectTrip(t.id)}
                  className={`w-full text-left p-2.5 px-3 rounded-[10px] mb-1.5 transition-all border-l-2 ${
                    selectedId === t.id
                      ? 'bg-gold/12 border-l-gold'
                      : 'border-l-transparent hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="text-sm font-medium">{t.emoji} {t.name}</div>
                  <div className="text-[11px] text-text-muted mt-0.5">
                    {t.code} · {t.days}d · {(t.journal?.length || 0)} entries
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Main */}
          <div ref={mainRef} className="bg-bg3 border border-white/[0.08] rounded-2xl p-6 max-h-[70vh] overflow-y-auto">
            {!selectedTrip ? (
              <div className="text-center py-16">
                <div className="text-5xl mb-4">📖</div>
                <div className="font-[family-name:var(--font-playfair)] text-[22px] text-text mb-2">Select a trip</div>
                <div className="text-sm text-text-muted">Choose a trip from the list to view or add journal entries</div>
              </div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row justify-between items-start gap-3 mb-6">
                  <div>
                    <div className="text-[11px] text-gold uppercase tracking-wider">
                      {selectedTrip.code} · {selectedTrip.continent}
                    </div>
                    <h2 className="text-xl sm:text-2xl my-1">{selectedTrip.emoji} {selectedTrip.name}</h2>
                    <div className="text-[12px] sm:text-[13px] text-text-muted">
                      {fmtDate(selectedTrip.start)} – {fmtDate(selectedTrip.end)} · {selectedTrip.days} day{selectedTrip.days !== 1 ? 's' : ''}
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    {entries.length > 0 && aiSummary.button}
                    <button
                      onClick={() => { setEditingEntry(null); setEntryModalOpen(true); }}
                      className="bg-gold text-bg px-4 py-2 rounded-[20px] font-medium text-sm cursor-pointer hover:opacity-85 transition-all"
                    >
                      + Add Entry
                    </button>
                  </div>
                </div>

                {entries.length > 0 && aiSummary.panel}

                {!entries.length && (
                  <div className="text-center py-12">
                    <div className="text-5xl mb-4">✏️</div>
                    <div className="font-[family-name:var(--font-playfair)] text-[22px] text-text mb-2">No entries yet</div>
                    <div className="text-sm text-text-muted">Start writing your memories from this trip</div>
                  </div>
                )}

                {entries.map(e => (
                  <div key={e.id} className="border-l-2 border-white/[0.08] pl-5 mb-7 relative group">
                    <div className="absolute -left-[5px] top-1 w-2 h-2 rounded-full bg-gold" />
                    <div className="flex items-start justify-between gap-3 mb-1.5">
                      <div>
                        <div className="text-xs text-gold">{fmtDate(e.date)}{e.time ? ` · ${e.time}` : ''}</div>
                        {e.title && <div className="font-[family-name:var(--font-playfair)] text-base mt-0.5">{e.title}</div>}
                      </div>
                      <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <button
                          onClick={() => { setEditingEntry(e); setEntryModalOpen(true); }}
                          className="text-[11px] text-text-muted hover:text-gold px-2 py-1 rounded-lg border border-white/[0.08] hover:border-gold/30 cursor-pointer transition-all bg-transparent"
                          title="Edit entry"
                        >
                          ✏️ Edit
                        </button>
                        <button
                          onClick={() => {
                            if (confirm('Delete this journal entry?')) {
                              deleteJournalEntry(selectedTrip!.id, e.id);
                            }
                          }}
                          className="text-[11px] text-text-muted hover:text-stamp-red px-2 py-1 rounded-lg border border-white/[0.08] hover:border-stamp-red/30 cursor-pointer transition-all bg-transparent"
                          title="Delete entry"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                    <div className="text-sm leading-[1.75] text-text/80 whitespace-pre-wrap">{e.text}</div>
                  </div>
                ))}

                <JournalEntryModal
                  open={entryModalOpen}
                  onOpenChange={(open) => { setEntryModalOpen(open); if (!open) setEditingEntry(null); }}
                  tripId={selectedTrip.id}
                  entry={editingEntry}
                />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
