'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { usePathname } from 'next/navigation';

type P = [number, number];
const W = 1440;
const H = 320;

function jagged(pts: P[]): string {
  return `M${pts[0][0]},${H} ` + pts.map(([x, y]) => `L${x},${y}`).join(' ') + ` L${pts[pts.length - 1][0]},${H} Z`;
}

function smooth(pts: P[]): string {
  let d = `M${pts[0][0]},${H} L${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d + ` L${pts[pts.length - 1][0]},${H} Z`;
}

// Snow caps for every tall peak: slope points at `depth` below the summit joined by a zig-zag melt line.
function snowCaps(pts: P[], depth = 28): string[] {
  const caps: string[] = [];
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i];
    const [lx0, ly0] = pts[i - 1];
    const [rx0, ry0] = pts[i + 1];
    if (py >= ly0 || py >= ry0 || py > 125) continue;
    const lt = Math.min(1, depth / (ly0 - py));
    const rt = Math.min(1, depth / (ry0 - py));
    const lx = px + (lx0 - px) * lt, ly = py + (ly0 - py) * lt;
    const rx = px + (rx0 - px) * rt, ry = py + (ry0 - py) * rt;
    let d = `M${px},${py} L${rx.toFixed(1)},${ry.toFixed(1)}`;
    for (let k = 1; k <= 4; k++) {
      const x = rx + ((lx - rx) * k) / 5;
      const y = ry + ((ly - ry) * k) / 5 + (k % 2 ? -9 : 2);
      d += ` L${x.toFixed(1)},${y.toFixed(1)}`;
    }
    caps.push(d + ` L${lx.toFixed(1)},${ly.toFixed(1)} Z`);
  }
  return caps;
}

const FAR: P[] = [
  [-40, 190], [50, 160], [95, 175], [150, 105], [185, 130], [230, 80], [270, 120], [310, 100], [360, 150],
  [410, 125], [455, 160], [505, 110], [545, 70], [590, 105], [630, 95], [680, 150], [730, 120], [780, 165],
  [830, 135], [880, 95], [920, 60], [965, 100], [1000, 88], [1050, 140], [1100, 118], [1150, 160],
  [1200, 112], [1250, 78], [1290, 112], [1340, 102], [1390, 150], [1480, 130],
];
const MID: P[] = [
  [-40, 215], [90, 182], [180, 206], [280, 162], [380, 202], [470, 176], [560, 214], [660, 172], [760, 206],
  [860, 182], [960, 210], [1060, 166], [1170, 202], [1270, 176], [1360, 206], [1480, 186],
];
const DUNES: P[] = [
  [-40, 262], [120, 248], [240, 266], [360, 240], [470, 258], [580, 236], [700, 255], [820, 242], [930, 262],
  [1050, 238], [1170, 256], [1290, 244], [1480, 258],
];
const SEA: P[] = [[-40, 290], [200, 284], [420, 292], [640, 285], [860, 293], [1080, 286], [1300, 292], [1480, 288]];

const FAR_D = jagged(FAR);
const CAPS = snowCaps(FAR);
const MID_D = smooth(MID);
const DUNES_D = smooth(DUNES);
const SEA_D = smooth(SEA);

function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(42);
const STARS = Array.from({ length: 110 }, () => ({
  left: (rand() * 100).toFixed(2),
  top: (rand() * 62).toFixed(2),
  size: (0.8 + rand() * 1.8).toFixed(2),
  d: (1.8 + rand() * 3.5).toFixed(2),
  delay: (rand() * -6).toFixed(2),
}));
const BUBBLES = Array.from({ length: 13 }, () => ({
  left: (rand() * 100).toFixed(2),
  size: Math.round(12 + rand() * 58),
  d: (16 + rand() * 14).toFixed(1),
  delay: (rand() * -30).toFixed(1),
}));
const CLOUDS = [
  { top: '9%', w: 260, op: 0.95, d: 110, delay: -20 },
  { top: '22%', w: 170, op: 0.75, d: 85, delay: -60 },
  { top: '5%', w: 140, op: 0.6, d: 140, delay: -95 },
  { top: '30%', w: 220, op: 0.55, d: 125, delay: -5 },
];
const WAVES = Array.from({ length: 16 }, (_, i) => ({
  x: Math.round(40 + i * 88 + rand() * 40),
  y: Math.round(298 + rand() * 18),
  w: Math.round(18 + rand() * 34),
  d: (2.5 + rand() * 3).toFixed(2),
  delay: (rand() * -4).toFixed(2),
}));

function Palm({ x, y, s, flip }: { x: number; y: number; s: number; flip?: boolean }) {
  const leaf = 'M0,0 C14,-15 40,-17 60,3 C41,-6 19,-4 0,0 Z';
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <g className="palm" style={{ animationDelay: `${(x % 7) * -0.6}s` }}>
        <path d="M-5,0 C-2,-40 4,-80 15,-112 L21,-110 C11,-78 6,-40 5,0 Z" />
        <g className="palm-fronds" style={{ animationDelay: `${(x % 5) * -0.4}s` }}>
          <g transform="translate(18,-112)">
            {[-80, -48, -18, 12, 36].map(a => <path key={`r${a}`} d={leaf} transform={`rotate(${a})`} />)}
            {[-48, -18, 12, 36].map(a => <path key={`l${a}`} d={leaf} transform={`scale(-1,1) rotate(${a})`} />)}
            <circle cx="-3" cy="4" r="4" />
            <circle cx="4" cy="5" r="3.5" />
          </g>
        </g>
      </g>
    </g>
  );
}

function Cactus({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x="-5" y="-62" width="10" height="64" rx="5" />
      <rect x="-17" y="-44" width="8" height="24" rx="4" />
      <rect x="-17" y="-26" width="16" height="8" rx="4" />
      <rect x="9" y="-52" width="8" height="26" rx="4" />
      <rect x="2" y="-32" width="15" height="8" rx="4" />
    </g>
  );
}

const layer = (mx: number, sy: number): CSSProperties => ({
  transform: `translate(calc(var(--mx, 0) * ${mx}px), calc(var(--sy, 0) * ${sy}px))`,
});

export function HeroScene({ fixed = false }: { fixed?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    let mx = 0;
    let target = 0;
    const tick = () => {
      raf = 0;
      mx += (target - mx) * 0.1;
      el.style.setProperty('--mx', mx.toFixed(3));
      if (!fixed) el.style.setProperty('--sy', Math.min(window.scrollY, 1000).toFixed(0));
      if (Math.abs(target - mx) > 0.002) raf = requestAnimationFrame(tick);
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const onMove = (e: PointerEvent) => { target = (e.clientX / window.innerWidth) * 2 - 1; schedule(); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [fixed]);

  return (
    <div ref={ref} className={fixed ? 'scene scene-fixed' : 'scene'} aria-hidden>
      <div className="scene-sky" />
      <div className="scene-glow" />

      <div className="scene-night">
        {STARS.map((s, i) => (
          <span
            key={i}
            className="star"
            style={{ left: `${s.left}%`, top: `${s.top}%`, width: `${s.size}px`, height: `${s.size}px`, '--d': `${s.d}s`, '--delay': `${s.delay}s` } as CSSProperties}
          />
        ))}
        <span className="shooting-star" style={{ top: '10%', left: '62%', '--d': '11s', '--delay': '2s' } as CSSProperties} />
        <span className="shooting-star" style={{ top: '22%', left: '30%', '--d': '17s', '--delay': '9s' } as CSSProperties} />
        <div className="moon-orbit" style={{ width: 520, height: 520, top: 'calc(9% + 34px - 260px)', left: 'calc(44% + 34px - 260px)' }} />
        <div className="moon-orbit" style={{ width: 300, height: 300, top: 'calc(9% + 34px - 150px)', left: 'calc(44% + 34px - 150px)' }} />
        <div className="moon" style={{ top: '9%', left: '44%' }} />
      </div>

      <div className="scene-day">
        <div className="sun" style={{ top: '-4%', right: '6%' }}><div className="sun-rays" /></div>
        {CLOUDS.map((c, i) => (
          <svg
            key={i}
            className="cloud"
            viewBox="0 0 160 60"
            width={c.w}
            style={{ top: c.top, opacity: c.op, '--d': `${c.d}s`, '--delay': `${c.delay}s` } as CSSProperties}
          >
            <path fill="#fff" d="M18,52 C4,52 2,36 14,32 C12,18 30,12 40,20 C46,4 74,2 82,18 C92,8 114,12 114,28 C130,24 146,34 140,46 C138,52 132,52 128,52 Z" />
          </svg>
        ))}
        {BUBBLES.map((b, i) => (
          <span
            key={i}
            className="bubble"
            style={{ left: `${b.left}%`, width: b.size, height: b.size, '--d': `${b.d}s`, '--delay': `${b.delay}s` } as CSSProperties}
          />
        ))}
      </div>

      <div className="plane-track">
        <div className="plane-bob">
          <div className="plane-trail" />
          <svg width="96" height="34" viewBox="0 0 96 34">
            <path fill="var(--plane)" opacity="0.75" d="M40,13 L54,13 L46,3 L40,3 Z" />
            <path fill="var(--plane)" d="M2,16 C2,13 6,12 12,12 L70,12 C80,12 88,14 93,16 C88,18 80,19 70,19 L12,19 C6,19 2,18 2,16 Z" />
            <path fill="var(--plane)" d="M4,13 L9,1 L15,1 L19,12 Z" />
            <path fill="var(--plane)" d="M37,16 L58,16 L45,32 L36,32 Z" />
            <path fill="var(--plane-win)" d="M24,14.2 h40 v1.4 h-40 Z" opacity="0.7" />
            <circle className="plane-light" cx="10" cy="2" r="1.8" fill="#ff5a5a" />
            <circle className="plane-light" cx="40" cy="31" r="1.6" fill="#5aff9b" style={{ animationDelay: '0.8s' }} />
          </svg>
        </div>
      </div>

      <div className="scene-land">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice">
          <g style={{ ...layer(-3, 0.07), fill: 'var(--l-far)' }}>
            <path d={FAR_D} />
            <g style={{ fill: 'var(--l-cap)' }}>{CAPS.map((d, i) => <path key={i} d={d} />)}</g>
          </g>
          <g style={{ ...layer(-6, 0.045), fill: 'var(--l-mid)' }}>
            <path d={MID_D} />
          </g>
          <g style={{ ...layer(-10, 0.025), fill: 'var(--l-dune)' }}>
            <path d={DUNES_D} />
            <g style={{ fill: 'var(--l-dune-detail)' }}>
              <path d="M858,252 L905,204 L952,252 Z" />
              <path d="M905,204 L952,252 L918,252 Z" opacity="0.35" fill="#000" />
              <path d="M934,252 L966,220 L998,252 Z" />
              <Cactus x={330} y={252} s={0.7} />
              <Cactus x={612} y={242} s={0.9} />
              <Cactus x={1012} y={246} s={0.6} />
              <Cactus x={1122} y={246} s={0.8} />
            </g>
          </g>
          <g style={{ ...layer(-14, 0.01), fill: 'var(--l-sea)' }}>
            <path d={SEA_D} />
            <g style={{ fill: 'var(--l-shimmer)' }}>
              {WAVES.map((w, i) => (
                <rect key={i} className="wave" x={w.x} y={w.y} width={w.w} height="1.6" rx="0.8" style={{ '--d': `${w.d}s`, '--delay': `${w.delay}s` } as CSSProperties} />
              ))}
            </g>
          </g>
          <g style={{ ...layer(-20, 0) }}>
            <path style={{ fill: 'var(--l-near)' }} d="M-40,320 L-40,292 C60,280 220,282 380,304 C420,310 440,320 440,320 Z" />
            <path style={{ fill: 'var(--l-near)' }} d="M1020,320 C1060,306 1180,286 1320,284 C1400,283 1480,290 1480,290 L1480,320 Z" />
            <g style={{ fill: 'var(--l-palm)' }}>
              <Palm x={90} y={296} s={1.15} />
              <Palm x={190} y={298} s={0.85} flip />
              <Palm x={300} y={306} s={0.6} />
              <Palm x={690} y={292} s={0.45} flip />
              <Palm x={1180} y={294} s={0.75} flip />
              <Palm x={1290} y={290} s={1.2} />
              <Palm x={1390} y={292} s={0.9} flip />
            </g>
          </g>
        </svg>
      </div>
      <div className="scene-fade" />
    </div>
  );
}

// Every page except the landing page, whose hero renders its own scene.
export function SceneBackdrop() {
  const pathname = usePathname();
  if (pathname === '/') return null;
  return <HeroScene fixed />;
}
