// The Journey's scenery: flat, poster-style mountain ridges in three layers, pines on the nearest,
// all drawn from a seeded random so they look hand-cut but never change between visits.

const W = 3000; // every layer is drawn this wide and stretched to fit
const H = 400;

function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

/** A ridge line: a few broad peaks plus angular jitter, as straight cuts like a screen print. */
function ridge(seed: number, base: number, amp: number, peaks: number, step: number) {
  const r = rng(seed);
  const phase = r() * Math.PI * 2;
  const pts: [number, number][] = [];
  for (let x = 0; x <= W; x += step * (0.6 + r() * 0.8)) {
    const broad = Math.sin((x / W) * Math.PI * peaks + phase) * 0.6 + Math.sin((x / W) * Math.PI * peaks * 2.3 + phase * 2) * 0.4;
    pts.push([x, base - amp * (0.5 + broad * 0.5) - r() * amp * 0.18]);
  }
  pts.push([W, pts[pts.length - 1][1]]);
  return pts;
}
const fill = (pts: [number, number][]) => `M0,${H} ${pts.map(([x, y]) => `L${x.toFixed(0)},${y.toFixed(0)}`).join(' ')} L${W},${H} Z`;

/** A pine: stacked, ragged tiers. */
function pine(x: number, y: number, h: number) {
  const w = h * 0.36;
  let d = `M${x},${y - h}`;
  for (let t = 1; t <= 4; t++) {
    const ty = y - h + (h * t) / 4.4;
    const tw = (w * t) / 4;
    d += ` L${x + tw},${ty} L${x + tw * 0.45},${ty - h * 0.04}`;
  }
  d += ` L${x + w * 0.12},${y} L${x - w * 0.12},${y}`;
  for (let t = 4; t >= 1; t--) {
    const ty = y - h + (h * t) / 4.4;
    const tw = (w * t) / 4;
    d += ` L${x - tw * 0.45},${ty - h * 0.04} L${x - tw},${ty}`;
  }
  return d + ' Z';
}

const far = ridge(11, 250, 170, 3.2, 70);
const mid = ridge(23, 320, 150, 4.6, 55);
const near = ridge(37, 385, 70, 7, 40);
// The lit faces of the middle range: the same ridge, cut a little lower and shifted, as on the poster.
const midLight = mid.map(([x, y]) => [x + 26, y + 18] as [number, number]);
const trees = (() => {
  const r = rng(53);
  const out: string[] = [];
  for (let i = 0; i < near.length - 1; i++) {
    if (r() < 0.45) continue;
    const [x, y] = near[i];
    out.push(pine(x + r() * 20, y + 6, 26 + r() * 44));
  }
  return out.join(' ');
})();

export const layers = {
  far: <path d={fill(far)} />,
  mid: (
    <>
      <path d={fill(mid)} />
      <path className="lit" d={fill(midLight)} />
    </>
  ),
  near: (
    <>
      <path d={fill(near)} />
      <path d={trees} />
    </>
  ),
};

export function Layer({ name, className, ref }: { name: keyof typeof layers; className: string; ref?: React.Ref<SVGSVGElement> }) {
  return (
    <svg ref={ref} className={className} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      {layers[name]}
    </svg>
  );
}

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
/** Line drawings that stand in on a polaroid until there's a real photo. */
export const sketches: Record<string, React.ReactNode> = {
  voice: <g {...stroke}><path d="M5 14h3l7 4V6L8 10H5z" /><path d="M8 14v4.5h2.5V15M18 9.5c1 .8 1 4.2 0 5M20.2 7.5c2 2 2 7 0 9" /></g>,
  clipboard: <g {...stroke}><rect x="5" y="4.5" width="14" height="17" rx="2" /><path d="M9 4.5V3h6v1.5M8.5 11l2 2 4-4M8.5 17h7" /></g>,
  mic: <g {...stroke}><rect x="9" y="2.5" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" /></g>,
  compass: <g {...stroke}><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21" /></g>,
  map: <g {...stroke}><path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2z" /><path d="M9 4v14M15 6v14" /><path d="m16.5 9.5 2 2m0-2-2 2" /></g>,
  phone: <g {...stroke}><rect x="6.5" y="2.5" width="11" height="19" rx="2.2" /><path d="M10.5 5h3M9 12.5h6l-.8 3.2h-4.4zM10 12.5l.6-1.8M14 12.5l-.6-1.8" /></g>,
  packets: <g {...stroke}><path d="M3 15c3 0 3-6 6-6s3 6 6 6 3-6 6-6" /><rect x="4" y="18" width="3" height="3" rx=".6" /><rect x="10.5" y="18" width="3" height="3" rx=".6" /><rect x="17" y="18" width="3" height="3" rx=".6" /><path d="M7 3.5c2 1.5 2 4.5 0 6M12 4c1 1 3.5 2 5 1.5" /></g>,
};

/** The HackBattle stamp: a rubber stamp in ink, words round the rim. */
export function Stamp({ text, rim, id }: { text: string; rim: string; id: string }) {
  return (
    <svg className="jstamp" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <path id={id} d="M60,60 m-41,0 a41,41 0 1,1 82,0 a41,41 0 1,1 -82,0" />
      </defs>
      <circle cx="60" cy="60" r="55" />
      <circle cx="60" cy="60" r="31" />
      <text className="jstamp__rim"><textPath href={`#${id}`}>{rim}</textPath></text>
      <text className="jstamp__big" x="60" y="68" textAnchor="middle">{text}</text>
    </svg>
  );
}
