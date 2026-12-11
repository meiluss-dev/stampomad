'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { countryNames } from '@/lib/countries';
import { useLang } from '@/components/language-provider';

interface PublicTrip {
  id: number;
  name: string;
  code: string;
  continent: string;
  emoji: string;
  start: string | null;
  end: string | null;
  days: number;
  cities: string;
  username: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  photos: string[];
  coverPhoto: string | null;
  rating: number;
}

function fmtShortDate(d: string | null): string {
  if (!d) return '';
  return new Date(d + 'T12:00').toLocaleDateString('en-GB', {
    month: 'short', year: 'numeric',
  });
}

function TripCard({ trip }: { trip: PublicTrip }) {
  const country = countryNames[trip.code] || trip.code;
  const dateStr = trip.start ? fmtShortDate(trip.start) + (trip.end ? ' – ' + fmtShortDate(trip.end) : ' – Open end') : '';
  const cities = trip.cities ? trip.cities.split(',').map(c => c.trim()).filter(Boolean).slice(0, 3) : [];
  const [photoIdx, setPhotoIdx] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const images = (trip.photos?.length || 0) > 0 ? trip.photos : trip.coverPhoto ? [trip.coverPhoto] : [];

  const startCycle = useCallback(() => {
    if (images.length <= 1) return;
    intervalRef.current = setInterval(() => setPhotoIdx(p => (p + 1) % images.length), 600);
  }, [images.length]);

  const stopCycle = useCallback(() => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    setPhotoIdx(0);
  }, []);

  const href = trip.username ? `/u/${trip.username}` : '#';
  const today = new Date().toISOString().slice(0, 10);
  const isUpcoming = trip.start && trip.start > today;
  const isActive = trip.start && trip.start <= today && (!trip.end || trip.end >= today);
  const isPast = trip.end && trip.end < today;
  const stampLabel = isActive ? 'Traveling Now' : isUpcoming ? 'Upcoming' : (isPast && trip.rating > 0) ? '★'.repeat(trip.rating) : null;
  const stampColor = isActive ? 'stamp-green' : isUpcoming ? 'teal' : 'gold';

  return (
    <a
      href={href}
      className="group bg-bg2 border border-white/[0.06] rounded-2xl overflow-hidden hover:border-gold/30 transition-all hover:-translate-y-1 hover:shadow-[0_8px_32px_rgba(0,0,0,0.3)]"
      onMouseEnter={startCycle}
      onMouseLeave={stopCycle}
    >
      {/* Cover image or gradient fallback */}
      <div className="aspect-[4/3] relative overflow-hidden">
        {images.length > 0 ? (
          <>
            {images.map((src, i) => (
              <Image
                key={src}
                src={src}
                alt={i === 0 ? trip.name : ''}
                fill
                className={`object-cover transition-opacity duration-300 ${i === photoIdx ? 'opacity-100' : 'opacity-0'}`}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            ))}
            {images.length > 1 && (
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-1 z-[2]">
                {images.slice(0, 6).map((_, i) => (
                  <div key={i} className={`w-1.5 h-1.5 rounded-full transition-colors ${i === photoIdx % images.length ? 'bg-white' : 'bg-white/40'}`} />
                ))}
                {images.length > 6 && <div className="text-white/50 text-[9px] ml-0.5">+{images.length - 6}</div>}
              </div>
            )}
          </>
        ) : (
          <div
            className="w-full h-full flex items-center justify-center"
            style={{
              background: `linear-gradient(135deg, ${
                trip.continent === 'Europe' ? '#1e3a5f, #2d5a87' :
                trip.continent === 'Asia' ? '#5f1e3a, #872d5a' :
                trip.continent === 'Africa' ? '#3a5f1e, #5a872d' :
                trip.continent === 'Americas' ? '#1e5f5f, #2d8787' :
                '#3a3a1e, #87872d'
              })`,
            }}
          >
            <span className="text-5xl opacity-80 group-hover:scale-110 transition-transform">{trip.emoji}</span>
          </div>
        )}
        {/* Country badge */}
        <div className="absolute top-2 left-2 md:top-3 md:left-3 bg-bg/80 backdrop-blur-sm border border-white/[0.1] rounded-lg px-1.5 py-0.5 md:px-2.5 md:py-1 text-[9px] md:text-[11px] font-medium">
          {trip.emoji} {country}
        </div>
        {/* Trip status stamp */}
        {stampLabel && (
          <div className={`absolute bottom-2 left-2 md:bottom-3 md:left-3 -rotate-12 border-2 border-${stampColor} text-${stampColor} rounded-sm px-1.5 py-0.5 md:px-2.5 text-[9px] md:text-[11px] font-bold uppercase tracking-wider opacity-80`}>
            {stampLabel}
          </div>
        )}
        {/* Days badge */}
        {trip.days > 0 && trip.end && (
          <div className="absolute top-2 right-2 md:top-3 md:right-3 bg-gold/90 text-bg rounded-lg px-1.5 py-0.5 md:px-2 md:py-1 text-[9px] md:text-[11px] font-semibold">
            {trip.days}d
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-2.5 md:p-4">
        <h3 className="font-medium text-[13px] md:text-[15px] mb-0.5 md:mb-1 truncate group-hover:text-gold transition-colors">{trip.name}</h3>
        {dateStr && (
          <div className="text-[10px] md:text-[12px] text-text-muted mb-1.5 md:mb-2">{dateStr}</div>
        )}
        {cities.length > 0 && (
          <div className="hidden md:flex flex-wrap gap-1 mb-3">
            {cities.map(city => (
              <span key={city} className="bg-white/[0.04] border border-white/[0.06] rounded-md px-2 py-0.5 text-[11px] text-text-muted">
                {city}
              </span>
            ))}
          </div>
        )}

        {/* Author */}
        {trip.username && (
          <div className="flex items-center gap-2 pt-2 border-t border-white/[0.06]">
            {trip.avatarUrl ? (
              <img src={trip.avatarUrl} alt="" className="w-5 h-5 rounded-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-5 h-5 rounded-full bg-gold/20 flex items-center justify-center text-[10px] text-gold font-semibold">
                {(trip.displayName || trip.username).charAt(0).toUpperCase()}
              </div>
            )}
            <span className="text-[12px] text-text-muted">
              {trip.displayName || trip.username}
            </span>
          </div>
        )}
      </div>
    </a>
  );
}

export function RecentTrips() {
  const { t } = useLang();
  const [trips, setTrips] = useState<PublicTrip[]>([]);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PublicTrip[] | null>(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    fetch('/api/public-stats')
      .then(r => r.json())
      .then(data => {
        if (data.recentTrips?.length) setTrips(data.recentTrips);
      })
      .catch(() => {});
  }, []);

  // Debounced search of all public trips (country, year, traveler, city, trip name).
  useEffect(() => {
    const q = query.trim();
    if (!q) { setResults(null); setSearching(false); return; }
    setSearching(true);
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/public-trips?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
        .then(r => r.json())
        .then(data => { setResults(data.trips || []); setSearching(false); })
        .catch(() => {});
    }, 300);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [query]);

  if (trips.length === 0) return null;

  const shown = results ?? trips;

  return (
    <section className="py-16 md:py-24 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-8">
          <div className="text-xs text-text-muted uppercase tracking-[3px] mb-3">{t('landing_from_travelers')}</div>
          <h2 className="font-[family-name:var(--font-playfair)] text-3xl md:text-4xl">
            {t('landing_recent_adventures')}
          </h2>
        </div>

        {/* Search public trips */}
        <div className="max-w-md mx-auto relative mb-8">
          <input
            type="text"
            enterKeyHint="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search by country, year, traveler, city..."
            aria-label="Search public trips"
            className="w-full bg-bg2 border border-white/[0.08] rounded-xl px-4 py-3 pl-10 text-sm placeholder-text-muted/60 focus:outline-none focus:border-gold/40 transition-colors"
            style={{ backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', background: 'color-mix(in srgb, var(--sm-bg2) 60%, transparent)' }}
          />
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text text-xs cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        {query.trim() !== '' && (
          <div className="text-center text-[12px] text-text-muted mb-5">
            {searching || results === null ? 'Searching...' : results.length === 0
              ? `No public trips match "${query.trim()}"`
              : `${results.length}${results.length >= 24 ? '+' : ''} trip${results.length === 1 ? '' : 's'} · newest first`}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-5">
          {shown.map(trip => (
            <TripCard key={trip.id} trip={trip} />
          ))}
        </div>

      </div>
    </section>
  );
}
