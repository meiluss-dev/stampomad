'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { UI_STRINGS, PRESET_LANGS } from '@/lib/i18n';

interface LangContextType {
  lang: string;
  t: (key: string) => string;
  setLang: (code: string) => void;
  translations: Record<string, Record<string, string>>;
  setTranslations: (t: Record<string, Record<string, string>>) => void;
  translating: boolean;
  setTranslating: (b: boolean) => void;
}

const LangContext = createContext<LangContextType | null>(null);

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used within LangProvider');
  return ctx;
}

const LANG_KEY = 'stampomad_lang';
const TRANS_KEY = 'stampomad_translations';

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState('en');
  const [translations, setTranslationsState] = useState<Record<string, Record<string, string>>>({});
  const [translating, setTranslating] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(LANG_KEY);
      if (savedLang) setLangState(savedLang);
      const savedTrans = localStorage.getItem(TRANS_KEY);
      if (savedTrans) setTranslationsState(JSON.parse(savedTrans));
    } catch {}
  }, []);

  const setLang = useCallback((code: string) => {
    setLangState(code);
    try { localStorage.setItem(LANG_KEY, code); } catch {}
  }, []);

  const setTranslations = useCallback((t: Record<string, Record<string, string>>) => {
    setTranslationsState(t);
    try { localStorage.setItem(TRANS_KEY, JSON.stringify(t)); } catch {}
  }, []);

  const t = useCallback((key: string) => {
    if (lang === 'en') return UI_STRINGS[key] || key;
    return translations[lang]?.[key] || UI_STRINGS[key] || key;
  }, [lang, translations]);

  return (
    <LangContext.Provider value={{ lang, t, setLang, translations, setTranslations, translating, setTranslating }}>
      {children}
    </LangContext.Provider>
  );
}

// ── Language Picker Modal ──

export function LanguageModal({ open, onOpenChange, apiKey }: { open: boolean; onOpenChange: (open: boolean) => void; apiKey?: string }) {
  const { lang, setLang, translations, setTranslations, translating, setTranslating } = useLang();
  const [customLang, setCustomLang] = useState('');
  const [error, setError] = useState('');

  async function translateTo(code: string) {
    if (code === 'en') {
      setLang('en');
      onOpenChange(false);
      return;
    }

    // Already have cached translation
    if (translations[code]) {
      setLang(code);
      onOpenChange(false);
      return;
    }

    // Need to translate via API
    setTranslating(true);
    setError('');

    const preset = PRESET_LANGS.find(l => l.code === code);
    const langName = preset ? preset.name : code.replace(/_/g, ' ');

    try {
      const stringsToTranslate = Object.entries(UI_STRINGS)
        .map(([k, v]) => `${k}: ${v}`).join('\n');

      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (apiKey) headers['x-api-key'] = apiKey;

      const response = await fetch('/api/claude', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 8192,
          messages: [{
            role: 'user',
            content: `Translate these UI strings for a travel app into ${langName}. Return ONLY a JSON object with the same keys and translated values. No markdown, no explanation, just the JSON. Keep emoji unchanged.\n\n${stringsToTranslate}`
          }],
        }),
      });

      const data = await response.json();
      const text = data.content?.[0]?.text || '';
      const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());

      const updated = { ...translations, [code]: parsed };
      setTranslations(updated);
      setLang(code);
      onOpenChange(false);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Translation failed';
      setError(msg);
    } finally {
      setTranslating(false);
    }
  }

  function handleCustom() {
    const q = customLang.trim().toLowerCase();
    if (!q) return;
    // Typing a listed language (in English or its own name) uses that preset.
    const match = PRESET_LANGS.find(l => l.name.toLowerCase() === q || l.label.toLowerCase().endsWith(' ' + q) || l.code.toLowerCase() === q);
    translateTo(match ? match.code : q.replace(/\s+/g, '_').slice(0, 30));
  }

  const query = customLang.trim().toLowerCase();
  const shownLangs = query
    ? PRESET_LANGS.filter(l => l.name.toLowerCase().includes(query) || l.label.toLowerCase().includes(query))
    : PRESET_LANGS;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => !translating && onOpenChange(false)}>
      <div className="bg-bg2 border border-white/[0.08] rounded-2xl w-full max-w-[400px] mx-4 shadow-[0_20px_60px_rgba(0,0,0,0.5)]" onClick={e => e.stopPropagation()}>
        <div className="p-5 pb-3">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-[family-name:var(--font-playfair)] text-xl flex items-center gap-2">
              Language
              <span style={{ fontFamily: 'var(--font-dm-sans), sans-serif', fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', padding: '2px 7px', borderRadius: 999, border: '1px solid rgba(201,169,110,0.4)', color: '#c9a96e', background: 'rgba(201,169,110,0.08)', fontWeight: 600 }}>Beta</span>
            </h2>
            <button onClick={() => !translating && onOpenChange(false)} className="text-text-muted hover:text-text text-xl cursor-pointer bg-transparent border-none">×</button>
          </div>
          <div className="text-[12px] text-text-muted">✨ {PRESET_LANGS.length} languages · AI translation is in beta, so some words may be off</div>
        </div>

        <div className="px-5 pb-2">
          <input
            value={customLang}
            onChange={e => setCustomLang(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCustom()}
            placeholder="Search languages..."
            disabled={translating}
            aria-label="Search languages"
            className="w-full mb-3 bg-bg3 border border-white/[0.08] rounded-lg px-3 py-2 text-[13px] text-text outline-none placeholder:text-text-muted focus:border-gold/30 disabled:opacity-50"
          />
          <div className="grid grid-cols-2 gap-2 mb-4 overflow-y-auto pr-1" style={{ maxHeight: '42vh' }}>
            {shownLangs.length === 0 && (
              <div className="col-span-2 text-[12px] text-text-muted px-1 py-2">Not listed. Press Go below to try “{customLang.trim()}”.</div>
            )}
            {shownLangs.map(l => (
              <button
                key={l.code}
                onClick={() => translateTo(l.code)}
                disabled={translating}
                className={`px-3 py-2.5 rounded-xl text-[13px] text-left cursor-pointer transition-all border ${
                  lang === l.code
                    ? 'bg-gold/10 border-gold/30 text-gold'
                    : 'bg-bg3 border-white/[0.06] text-text hover:border-white/20'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {l.label}
                {lang === l.code && <span className="float-right">✓</span>}
                {translations[l.code] && lang !== l.code && <span className="float-right text-text-muted text-[10px]">cached</span>}
              </button>
            ))}
          </div>

          <div className="border-t border-white/[0.08] pt-3 mb-3">
            <div className="flex gap-2 items-center">
              <div className="flex-1 text-[12px] text-text-muted">Language not listed? Type it in the search box and press Go.</div>
              <button
                onClick={handleCustom}
                disabled={translating || !customLang.trim()}
                className="px-4 py-2 rounded-lg bg-gold text-bg text-sm font-medium cursor-pointer hover:opacity-85 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Go
              </button>
            </div>
          </div>

          {translating && (
            <div className="flex items-center gap-2 text-[13px] text-gold bg-gold/5 border border-gold/15 rounded-lg px-3 py-2 mb-3">
              <span className="animate-spin">⏳</span> Translating...
            </div>
          )}

          {error && (
            <div className="text-[12px] text-stamp-red bg-stamp-red/10 border border-stamp-red/20 rounded-lg px-3 py-2 mb-3">
              {error}
            </div>
          )}
        </div>

        <div className="p-4 pt-2 border-t border-white/[0.08] flex justify-end">
          <button
            onClick={() => onOpenChange(false)}
            disabled={translating}
            className="px-4 py-2 rounded-lg border border-white/[0.08] text-text-muted text-sm cursor-pointer hover:border-white/20 transition-colors bg-transparent disabled:opacity-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
