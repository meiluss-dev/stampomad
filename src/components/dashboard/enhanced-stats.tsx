'use client';

import Link from 'next/link';
import { useStore } from '@/lib/store';
import { getContinent, CONT_TOTALS, CONT_COLORS, fmtDate } from '@/lib/countries';
import { useLang } from '@/components/language-provider';

export function EnhancedStats() {
  const { trips, visitedCountries } = useStore();
  if (!trips.length) return null;

  return (
    <div className="space-y-7">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <TravelPersonality />
        <YearStats />
        <Records />
      </div>
      <ContinentProgress />
      <TripTimeline />
    </div>
  );
}

function TravelPersonality() {
  const { trips: allTrips } = useStore();
  const { t } = useLang();
  const trips = allTrips.filter(t => !t.quickPin);
  const codes = [...new Set(trips.map(t => t.code))];
  const count = codes.length;
  const continents = new Set(trips.map(t => t.continent || 'Other')).size;
  const avgDays = trips.length ? Math.round(trips.reduce((a, t) => a + t.days, 0) / trips.length) : 0;
  const entries = trips.reduce((a, t) => a + (t.journal?.length || 0), 0);

  let badge: string, titleKey: string, descKey: string;
  if (count >= 50) { badge = '🌐'; titleKey = 'personality_nomad'; descKey = 'personality_nomad_desc'; }
  else if (count >= 30) { badge = '🗺️'; titleKey = 'personality_world'; descKey = 'personality_world_desc'; }
  else if (count >= 20) { badge = '✈️'; titleKey = 'personality_seasoned'; descKey = 'personality_seasoned_desc'; }
  else if (count >= 10) { badge = '🧳'; titleKey = 'personality_adventurer'; descKey = 'personality_adventurer_desc'; }
  else if (count >= 5) { badge = '🌍'; titleKey = 'personality_explorer'; descKey = 'personality_explorer_desc'; }
  else { badge = '🌱'; titleKey = 'personality_wanderer'; descKey = 'personality_wanderer_desc'; }

  const contCounts: Record<string, number> = {};
  trips.forEach(t => { const c = t.continent || 'Other'; contCounts[c] = (contCounts[c] || 0) + 1; });
  const topCont = Object.entries(contCounts).sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="bg-bg3 border border-white/[0.08] rounded-2xl p-5">
      <h3 className="text-xs text-text-muted uppercase tracking-wider mb-4">{t('stats_travel_personality')}</h3>
      <div className="flex items-center gap-3 bg-bg4 rounded-xl p-3 mb-2.5">
        <div className="text-[32px]">{badge}</div>
        <div>
          <div className="font-[family-name:var(--font-playfair)] text-base text-gold">{t(titleKey)}</div>
          <div className="text-xs text-text-muted mt-0.5 leading-snug">{t(descKey)}</div>
          {topCont && <div className="text-[11px] text-teal mt-1">🎯 {t('stats_specialises')} {topCont[0]}</div>}
        </div>
      </div>
      <div className="flex gap-2 flex-wrap">
        {entries > 0 && <div className="bg-teal/10 text-teal px-2.5 py-0.5 rounded-lg text-[11px]">📝 {entries} {t('stats_journal_entries')}</div>}
        {continents > 1 && <div className="bg-gold/10 text-gold px-2.5 py-0.5 rounded-lg text-[11px]">🌍 {continents} {t('stats_continents_explored')}</div>}
        {avgDays > 0 && <div className="bg-stamp-blue/10 text-stamp-blue px-2.5 py-0.5 rounded-lg text-[11px]">⏱ {avgDays}d {t('stats_average')} {t('stats_trip')}</div>}
      </div>
    </div>
  );
}

function YearStats() {
  const { trips } = useStore();
  const { t } = useLang();
  const year = new Date().getFullYear();
  const thisYear = trips.filter(t => !t.quickPin && t.start?.startsWith(String(year)));
  const thisYearCountries = new Set(thisYear.map(t => t.code)).size;
  const thisYearDays = thisYear.reduce((a, t) => a + t.days, 0);
  const thisYearEntries = thisYear.reduce((a, t) => a + (t.journal?.length || 0), 0);
  const daysLeft = Math.round((new Date(year, 11, 31).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  const rows = [
    { label: `${t('stats_trips_in')} ${year}`, value: thisYear.length },
    { label: t('stats_countries_this_year'), value: thisYearCountries },
    { label: t('stats_days_abroad'), value: thisYearDays },
    { label: t('stats_journal_entries'), value: thisYearEntries },
    { label: `${t('stats_days_left')} ${year}`, value: daysLeft, accent: true },
  ];

  return (
    <div className="bg-bg3 border border-white/[0.08] rounded-2xl p-5">
      <h3 className="text-xs text-text-muted uppercase tracking-wider mb-4">{t('stats_this_year')}</h3>
      {rows.map(r => (
        <div key={r.label} className="flex justify-between items-center py-[7px] border-b border-white/[0.08] last:border-b-0">
          <span className="text-xs text-text-muted">{r.label}</span>
          <span className={`text-sm font-medium ${r.accent ? 'text-gold' : 'text-text'}`}>{r.value}</span>
        </div>
      ))}
    </div>
  );
}

function Records() {
  const { trips: allTrips } = useStore();
  const { t } = useLang();
  const trips = allTrips.filter(t => !t.quickPin);
  const longest = trips.length ? trips.reduce((a, t) => t.days > a.days ? t : a, { days: 0, name: '' } as any) : { days: 0, name: '' };
  const contCounts: Record<string, number> = {};
  trips.forEach(t => { const c = t.continent || 'Other'; contCounts[c] = (contCounts[c] || 0) + 1; });
  const topCont = Object.entries(contCounts).sort((a, b) => b[1] - a[1])[0];
  const sorted = [...trips].filter(t => t.start).sort((a, b) => a.start.localeCompare(b.start));
  const first = sorted[0];
  const mostJournaled = trips.length ? trips.reduce((a, t) => (t.journal?.length || 0) > (a.journal?.length || 0) ? t : a, trips[0]) : null;

  const rows = [
    longest.days > 0 ? { label: `🏆 ${t('stats_longest_trip')}`, value: `${longest.name} (${longest.days}d)` } : null,
    topCont ? { label: `🌍 ${t('stats_fav_region')}`, value: `${topCont[0]} (${topCont[1]} ${topCont[1] !== 1 ? t('stats_trips') : t('stats_trip')})` } : null,
    first ? { label: `🚀 ${t('stats_first_trip')}`, value: first.name } : null,
    mostJournaled && (mostJournaled.journal?.length || 0) > 0 ? { label: `📝 ${t('stats_most_journaled')}`, value: `${mostJournaled.name} (${mostJournaled.journal!.length})` } : null,
    { label: `📍 ${t('stats_total_trips')}`, value: String(trips.length) },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <div className="bg-bg3 border border-white/[0.08] rounded-2xl p-5">
      <h3 className="text-xs text-text-muted uppercase tracking-wider mb-4">{t('stats_records')}</h3>
      {rows.map(r => (
        <div key={r.label} className="flex justify-between items-center py-[7px] border-b border-white/[0.08] last:border-b-0">
          <span className="text-xs text-text-muted">{r.label}</span>
          <span className="text-[13px] font-medium text-gold">{r.value}</span>
        </div>
      ))}
    </div>
  );
}

function ContinentProgress() {
  const { trips, visitedCountries } = useStore();
  const { t } = useLang();
  const allVisited = new Set([...visitedCountries, ...trips.filter(t => !t.quickPin).map(t => t.code)]);
  const visitedPerCont: Record<string, Set<string>> = {};
  allVisited.forEach(code => {
    const c = getContinent(code) || 'Other';
    if (!visitedPerCont[c]) visitedPerCont[c] = new Set();
    visitedPerCont[c].add(code);
  });

  return (
    <div className="bg-bg3 border border-white/[0.08] rounded-2xl p-5">
      <h3 className="text-xs text-text-muted uppercase tracking-wider mb-3">{t('world_coverage')}</h3>
      {Object.entries(CONT_TOTALS).map(([cont, total]) => {
        const visited = visitedPerCont[cont]?.size || 0;
        const pct = Math.round(visited / total * 100);
        const color = CONT_COLORS[cont] || '#c9a96e';
        return (
          <div key={cont} className="mb-3.5">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-[13px] font-medium">{cont}</span>
              <span className="text-xs text-text-muted">{visited} / {total} {t('stats_countries_label')} · {pct}%</span>
            </div>
            <div className="h-2 bg-bg4 rounded overflow-hidden">
              <div className="h-full rounded transition-[width] duration-700" style={{ width: `${pct}%`, background: color }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function TripTimeline() {
  const { trips } = useStore();
  const { t } = useLang();
  const byYear: Record<string, typeof trips> = {};
  trips.filter(t => t.start && !t.quickPin).forEach(t => {
    const y = t.start.slice(0, 4);
    if (!byYear[y]) byYear[y] = [];
    byYear[y].push(t);
  });

  const years = Object.keys(byYear).sort((a, b) => +b - +a);
  if (!years.length) return null;

  return (
    <div className="bg-bg3 border border-white/[0.08] rounded-2xl p-5">
      <h3 className="text-xs text-text-muted uppercase tracking-wider mb-3">{t('stats_trip_timeline')}</h3>
      {years.map(year => (
        <div key={year} className="mb-4">
          <div className="text-xs text-text-muted uppercase tracking-wider mb-2">
            {year} · {byYear[year].length} {byYear[year].length !== 1 ? t('stats_trips') : t('stats_trip')}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {byYear[year].sort((a, b) => a.start.localeCompare(b.start)).map(tr => (
              <Link
                key={tr.id}
                href={`/trips?highlight=${tr.id}`}
                className="bg-bg4 border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-xs cursor-pointer hover:border-gold hover:text-gold transition-all"
                title={fmtDate(tr.start)}
              >
                {tr.emoji} {tr.name}
                <span className="text-text-muted text-[10px] ml-1">{tr.days}d</span>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
