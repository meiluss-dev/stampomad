'use client';

import { useState, useRef, useEffect } from 'react';
import { useStore } from '@/lib/store';
import { fmtDate } from '@/lib/countries';
import type { Trip } from '@/types';

/** The button and the panel, returned separately so the page can put the panel full-width under its header. */
export function useAISummary(trip: Trip | undefined) {
  const { anthropicKey } = useStore();
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // A new trip starts with no summary.
  useEffect(() => () => { abortRef.current?.abort(); setSummary(''); setLoading(false); }, [trip?.id]);

  async function generate() {
    if (!trip?.journal?.length) return;

    const entries = [...trip.journal]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(e => `[${fmtDate(e.date)}${e.time ? ' ' + e.time : ''}] ${e.title ? e.title + ': ' : ''}${e.text}`)
      .join('\n\n');

    const prompt = `You are a travel writer. Given these journal entries from a trip to ${trip.name} (${trip.code}), write a vivid, cohesive travel narrative summary in 2-3 paragraphs. Capture the highlights, emotions, and atmosphere. Be descriptive but concise. Write plain prose paragraphs only: no title, no headings, no lists.\n\nJournal entries:\n${entries}`;

    setLoading(true);
    setSummary('');
    abortRef.current = new AbortController();

    try {
      const res = await fetch('/api/claude', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(anthropicKey ? { 'x-api-key': anthropicKey } : {}) },
        body: JSON.stringify({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 1024,
          stream: true,
          messages: [{ role: 'user', content: prompt }],
        }),
        signal: abortRef.current.signal,
      });

      if (!res.ok) {
        const err = await res.text();
        setSummary(`Error: ${err}`);
        setLoading(false);
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) { setLoading(false); return; }

      const decoder = new TextDecoder();
      let buf = '';
      let text = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });

        const lines = buf.split('\n');
        buf = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6);
          if (data === '[DONE]') break;
          try {
            const parsed = JSON.parse(data);
            if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
              text += parsed.delta.text;
              setSummary(text);
            }
          } catch {}
        }
      }

      if (!text) setSummary('No summary generated.');
    } catch (e: unknown) {
      if (e instanceof Error && e.name !== 'AbortError') {
        setSummary('Failed to generate summary. Check your API key in settings.');
      }
    } finally {
      setLoading(false);
    }
  }

  function close() {
    abortRef.current?.abort();
    setSummary('');
    setLoading(false);
  }

  const button = (
      <button
        onClick={generate}
        disabled={loading}
        className="bg-teal/10 text-teal px-4 py-2 rounded-[20px] font-medium text-sm cursor-pointer hover:bg-teal/20 transition-all disabled:opacity-50"
      >
        {loading ? '✨ Writing...' : '✨ AI Summary'}
      </button>
  );
  const panel = summary || loading ? <AISummaryPanel summary={summary} loading={loading} onClose={close} /> : null;
  return { button, panel };
}

export function AISummary({ trip }: { trip: Trip }) {
  const { button, panel } = useAISummary(trip);
  return <>{button}{panel}</>;
}

/** Renders **bold** and *italic* inside a line. */
function inline(text: string): React.ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).filter(Boolean).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return <strong key={i} className="text-text font-semibold">{part.slice(2, -2)}</strong>;
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
    return part;
  });
}

/** A small Markdown reader for the AI text: headings, lists, rules, bold/italic, paragraphs. */
function SummaryText({ text, cursor }: { text: string; cursor: React.ReactNode }) {
  const blocks = text.replace(/\r/g, '').split(/\n{2,}/).map(b => b.trim()).filter(Boolean);
  return (
    <>
      {blocks.map((block, i) => {
        const last = i === blocks.length - 1;
        const end = last ? cursor : null;
        const heading = block.match(/^(#{1,6})\s+(.*)$/);
        if (heading && !block.includes('\n')) {
          return <h3 key={i} className="font-[family-name:var(--font-playfair)] text-lg text-text leading-snug mb-2">{inline(heading[2].replace(/#+$/, '').trim())}{end}</h3>;
        }
        if (/^(-{3,}|\*{3,}|_{3,})$/.test(block)) return <hr key={i} className="border-teal/15 my-3" />;
        const lines = block.split('\n');
        if (lines.every(l => /^\s*([-*•]|\d+[.)])\s+/.test(l))) {
          return (
            <ul key={i} className="list-disc pl-5 mb-3 space-y-1">
              {lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*([-*•]|\d+[.)])\s+/, ''))}{j === lines.length - 1 ? end : null}</li>)}
            </ul>
          );
        }
        // A heading line followed by text in the same block.
        const head = lines[0].match(/^(#{1,6})\s+(.*)$/);
        if (head) {
          return (
            <div key={i}>
              <h3 className="font-[family-name:var(--font-playfair)] text-lg text-text leading-snug mb-2">{inline(head[2])}</h3>
              <p className="mb-3 last:mb-0">{inline(lines.slice(1).join(' '))}{end}</p>
            </div>
          );
        }
        return <p key={i} className="mb-3 last:mb-0">{inline(lines.join(' '))}{end}</p>;
      })}
      {!blocks.length && cursor}
    </>
  );
}

export function AISummaryPanel({ summary, loading, onClose }: { summary: string; loading: boolean; onClose: () => void }) {
  return (
    <div className="bg-teal/5 border border-teal/20 rounded-xl p-4 mb-6 col-span-full">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs text-teal uppercase tracking-wider font-medium">✨ AI Travel Narrative</span>
        <button onClick={onClose} className="text-text-muted hover:text-text text-sm cursor-pointer">✕</button>
      </div>
      <div className="text-sm leading-[1.8] text-text/85">
        <SummaryText text={summary} cursor={loading ? <span className="inline-block w-1.5 h-4 bg-teal ml-0.5 align-middle animate-pulse" /> : null} />
      </div>
    </div>
  );
}
