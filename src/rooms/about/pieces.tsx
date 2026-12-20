// The collage's cut paper and drawings. Torn edges come from a seeded random, so every visit
// tears the paper the same way.

function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

/** A clip-path that tears a rectangle's edges. `jag` is how deep the tears bite, in %. */
export function torn(seed: number, jag = 2.4, step = 3.2) {
  const r = rng(seed);
  const pts: string[] = [];
  const edge = (from: [number, number], to: [number, number], inward: [number, number]) => {
    const n = Math.max(2, Math.round(100 / step));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const d = r() * jag;
      pts.push(`${(from[0] + (to[0] - from[0]) * t + inward[0] * d).toFixed(2)}% ${(from[1] + (to[1] - from[1]) * t + inward[1] * d).toFixed(2)}%`);
    }
  };
  edge([0, 0], [100, 0], [0, 1]);
  edge([100, 0], [100, 100], [-1, 0]);
  edge([100, 100], [0, 100], [0, -1]);
  edge([0, 100], [0, 0], [1, 0]);
  return `polygon(${pts.join(',')})`;
}

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** Hand-drawn icons for the interests note; each has a small move of its own on hover. */
export const doodles: Record<string, React.ReactNode> = {
  cycle: (
    <g {...line}>
      <g className="dd-wheel"><circle cx="6" cy="16" r="4.2" /><path d="M6 11.8v8.4M1.8 16h8.4" /></g>
      <g className="dd-wheel"><circle cx="18" cy="16" r="4.2" /><path d="M18 11.8v8.4M13.8 16h8.4" /></g>
      <path d="m6 16 4-7h6l2 7M10 9 8.5 6.5H7M16 9l-1-3h2.5M10 9l2.2 7H6" />
    </g>
  ),
  scroll: (
    <g {...line}>
      <rect x="6" y="2.5" width="12" height="19" rx="2.2" />
      <clipPath id="dd-screen"><rect x="7.5" y="5" width="9" height="13.5" /></clipPath>
      <g clipPath="url(#dd-screen)">
        <g className="dd-feed">
          {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M9 ${6.5 + k * 4.5}h6M9 ${8.6 + k * 4.5}h4`} />)}
        </g>
      </g>
      <path d="M11 19.8h2" />
    </g>
  ),
  music: (
    <g {...line}>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="2.5" y="14" width="4" height="6.5" rx="1.4" />
      <rect x="17.5" y="14" width="4" height="6.5" rx="1.4" />
      <path className="dd-bar" d="M10 19v-3" />
      <path className="dd-bar" d="M12 19v-5" />
      <path className="dd-bar" d="M14 19v-2.5" />
    </g>
  ),
  travel: (
    <g {...line}>
      <g className="dd-plane"><path d="m21.5 3-19 7.5 7 2.5 2.5 7 9.5-17z" /><path d="m9.5 13 12-10" /></g>
      <path d="M3 20.5c2-1 3-2.6 3.2-4.4" strokeDasharray="1.4 2.4" />
    </g>
  ),
  explore: (
    <g {...line}>
      <circle cx="12" cy="12" r="9" />
      <g className="dd-needle"><path d="m12 5.5 2.2 6.5L12 18.5 9.8 12z" /><circle cx="12" cy="12" r="0.8" /></g>
    </g>
  ),
};

/** The scrap of sketched campus: a building and a palm, in sepia ink. */
export function CampusSketch() {
  return (
    <svg viewBox="0 0 120 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 200V120h70v80M6 120l35-16 35 16M14 132h8v10h-8zM30 132h8v10h-8zM46 132h8v10h-8zM62 132h8v10h-8zM14 154h8v10h-8zM30 154h8v10h-8zM46 154h8v10h-8zM62 154h8v10h-8zM36 200v-20h10v20" />
        <path d="M2 200h116" />
        <path d="M94 200c1-30 3-62 6-96" />
        <path d="M100 104c-10-8-22-8-30-2M100 104c-4-12-14-20-26-20M100 104c2-12 10-20 22-20M100 104c10-6 18-4 24 2M100 104c6 6 8 16 6 26M100 104c-8 4-12 12-12 22" />
        <path d="M60 60c6-4 12-4 18 0M84 48c4-3 9-3 13 0" />
      </g>
    </svg>
  );
}

/** A jacaranda in flat plum, like a cut-out. */
export function Tree() {
  const r = rng(91);
  // Blossom: many small round clusters inside three overlapping canopies, like a cut-paper jacaranda.
  const canopies = [[44, 62, 34, 30], [78, 74, 30, 26], [58, 32, 26, 22]] as const;
  const dots: [number, number, number][] = [];
  for (const [cx, cy, rx, ry] of canopies)
    for (let k = 0; k < 34; k++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r());
      dots.push([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, 2.6 + r() * 4.4]);
    }
  return (
    <svg viewBox="0 0 120 240" aria-hidden="true">
      <path d="M60 240c2-40 2-80-2-120M59 168c-10-14-20-22-30-26M59 150c12-14 22-22 34-26M58 124c-8-14-14-26-18-40M58 118c4-14 10-26 18-34" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      {dots.map(([x, y, s], k) => <circle key={k} cx={x.toFixed(1)} cy={y.toFixed(1)} r={s.toFixed(1)} opacity={k % 5 === 0 ? 0.7 : 1} />)}
    </svg>
  );
}

/** A vintage film camera, flat ink with a lighter lens ring. */
export function Camera() {
  return (
    <svg viewBox="0 0 140 100" aria-hidden="true">
      <rect x="8" y="30" width="112" height="62" rx="8" fill="#2a1d17" />
      <rect x="8" y="46" width="112" height="30" fill="#4a3427" />
      <rect x="22" y="18" width="34" height="16" rx="3" fill="#2a1d17" />
      <rect x="92" y="22" width="18" height="10" rx="2" fill="#6b4a36" />
      <circle cx="70" cy="62" r="27" fill="#1a120e" />
      <circle cx="70" cy="62" r="20" fill="#3a2a22" stroke="#a88a6a" strokeWidth="2" />
      <circle cx="70" cy="62" r="11" fill="#120c09" />
      <circle cx="64" cy="56" r="3.5" fill="#f1e2c8" opacity="0.7" />
      <circle cx="104" cy="40" r="5" fill="#a88a6a" />
    </svg>
  );
}

/** A curl of film negative. */
export function Film() {
  return (
    <svg viewBox="0 0 220 90" aria-hidden="true">
      <path d="M4 74c40-30 90-60 210-62" fill="none" stroke="#211611" strokeWidth="44" strokeLinecap="butt" />
      <path d="M4 74c40-30 90-60 210-62" fill="none" stroke="#f3e7d4" strokeWidth="34" strokeDasharray="26 8" strokeLinecap="butt" opacity="0.18" />
      <path d="M4 74c40-30 90-60 210-62" fill="none" stroke="#f3e7d4" strokeWidth="3" strokeDasharray="4 6" transform="translate(0 -18)" opacity="0.7" />
      <path d="M4 74c40-30 90-60 210-62" fill="none" stroke="#f3e7d4" strokeWidth="3" strokeDasharray="4 6" transform="translate(0 18)" opacity="0.7" />
    </svg>
  );
}

/** A cut-paper flower. */
export function Flower() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      {Array.from({ length: 9 }, (_, k) => (
        <ellipse key={k} cx="50" cy="24" rx="11" ry="24" fill="#f08a3c" transform={`rotate(${k * 40} 50 50)`} />
      ))}
      {Array.from({ length: 9 }, (_, k) => (
        <ellipse key={k} cx="50" cy="32" rx="5" ry="15" fill="#f6a560" transform={`rotate(${k * 40 + 20} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="11" fill="#c2410c" />
      <circle cx="50" cy="50" r="6" fill="#7a2a08" />
    </svg>
  );
}
