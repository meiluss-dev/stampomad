'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { Globe } from './globe';

interface PublicStats {
  visitedCodes: string[];
  countryCounts: Record<string, number>;
  totalCountries: number;
  totalTrips: number;
  totalUsers: number;
}

export function GlobeSection() {
  const [stats, setStats] = useState<PublicStats | null>(null);

  useEffect(() => {
    fetch('/api/public-stats')
      .then(r => r.json())
      .then(setStats)
      .catch(() => {});
  }, []);

  const hasStats = !!stats && stats.totalCountries > 0;
  const nodes = hasStats
    ? [
        { a: -50, label: 'Countries stamped', value: stats.totalCountries },
        { a: 70, label: 'Trips logged', value: stats.totalTrips },
        { a: 215, label: 'Travelers', value: stats.totalUsers },
      ]
    : [];

  return (
    <div className="relative">
      <div className="relative">
        <Globe
          visitedCodes={stats?.visitedCodes || []}
          countryCounts={stats?.countryCounts || {}}
        />
        <div className="hidden md:block absolute inset-0 pointer-events-none z-[2]">
          <div className="orbit-ring dashed" style={{ inset: '-9%', '--d': '140s' } as CSSProperties} />
          <div className="orbit-ring" style={{ inset: '-3%', '--d': '90s' } as CSSProperties}>
            {nodes.map(n => (
              <div key={n.label} className="orbit-node" style={{ '--a': `${n.a}deg` } as CSSProperties}>
                <span className="orbit-dot" />
                <div className="orbit-pivot">
                  <div className="orbit-label">
                    <div className="px-2.5 py-1.5 rounded-lg bg-bg2/40 backdrop-blur-md border border-white/[0.08]">
                      <div className="text-[9px] uppercase tracking-[2px] opacity-70">{n.label}</div>
                      <div className="font-[family-name:var(--font-playfair)] text-lg leading-tight">{n.value}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {hasStats && (
        <div className="flex md:hidden items-center justify-center gap-6 sm:gap-8 mt-2">
          <div className="text-center">
            <div className="font-[family-name:var(--font-playfair)] text-xl text-gradient-gold">{stats.totalCountries}</div>
            <div className="text-[10px] text-text-muted uppercase tracking-wider">Countries stamped</div>
          </div>
          <div className="w-px h-8 bg-gradient-to-b from-transparent via-white/[0.12] to-transparent" />
          <div className="text-center">
            <div className="font-[family-name:var(--font-playfair)] text-xl text-teal">{stats.totalTrips}</div>
            <div className="text-[10px] text-text-muted uppercase tracking-wider">Trips logged</div>
          </div>
          <div className="w-px h-8 bg-gradient-to-b from-transparent via-white/[0.12] to-transparent" />
          <div className="text-center">
            <div className="font-[family-name:var(--font-playfair)] text-xl text-stamp-red">{stats.totalUsers}</div>
            <div className="text-[10px] text-text-muted uppercase tracking-wider">Travelers</div>
          </div>
        </div>
      )}
    </div>
  );
}
