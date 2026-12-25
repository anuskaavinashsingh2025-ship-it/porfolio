import { useEffect, useRef, useState } from 'react';
import { extras, journey } from '../content';
import Popup from '../components/Popup';
import PacketGame from '../games/PacketGame';
import Clue from '../components/Clue';
import { play } from '../lib/sound';
import { clamp, onFrame, reducedMotion, scrollToTarget } from '../lib/scroll';
import { Layer, Stamp, sketches } from './journey/landscape';

const M = journey.milestones;
const N = M.length;

// Where each milestone sits on the wide landscape: x in vw along the track, y in % of the screen
// height, which side its card hangs, and a little hand-placed variety so no two look alike.
const SPOTS = [
  { x: 47, y: 62, side: 'up', dx: 0, rot: -4, stem: 64 },
  { x: 76, y: 39, side: 'down', dx: 3, rot: 3, stem: 52 },
  { x: 105, y: 63, side: 'up', dx: 1, rot: -2.5, stem: 84 },
  { x: 134, y: 37, side: 'down', dx: -2, rot: 3.5, stem: 60 },
  { x: 163, y: 61, side: 'up', dx: -2, rot: 2.5, stem: 72 },
  { x: 192, y: 40, side: 'down', dx: 3, rot: -3, stem: 50 },
  { x: 221, y: 60, side: 'up', dx: -1, rot: -3.5, stem: 76 },
] as const;
// Placeholder polaroids, until there are photos: one ink per milestone, from the site's palette.
const INKS = ['#5b3a8e', '#c4502a', '#c98a1e', '#9c4f6e', '#3f6f8f', '#7a4a2e', '#2f6b4f'];

/** A smooth curve through every point (Catmull-Rom as cubic Béziers), and each piece of it on its own. */
function route(p: [number, number][]) {
  const at = (i: number) => p[Math.max(0, Math.min(p.length - 1, i))];
  const pieces: string[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
    const c2 = [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6];
    pieces.push(`C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`);
  }
  const start = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  return {
    whole: start + ' ' + pieces.join(' '),
    pieces: pieces.map((c, i) => `M${p[i][0].toFixed(1)},${p[i][1].toFixed(1)} ${c}`),
  };
}

export default function Journey() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const line = useRef<SVGPathElement>(null);
  const plane = useRef<SVGGElement>(null);
  const shadow = useRef<SVGPathElement>(null);
  const pieces = useRef<(SVGPathElement | null)[]>([]);
  const dots = useRef<(HTMLSpanElement | null)[]>([]);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const marks = useRef<(HTMLButtonElement | null)[]>([]);
  const ends = useRef<(HTMLSpanElement | null)[]>([]);
  const layers = useRef<(SVGSVGElement | HTMLDivElement | null)[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const geo = useRef({ wide: true, travel: 0, along: [] as number[], len: 0, samples: [] as number[], trackTop: 0 });
  const [open, setOpen] = useState(-1);
  const [game, setGame] = useState(false);

  useEffect(() => {
    const el = section.current!;
    const still = reducedMotion();
    const wideQ = matchMedia('(min-aspect-ratio: 11/10)');
    let dirty = true;
    let lastTop = NaN;
    let current = -1;

    /** Lay the route through the dots as they actually landed, and size the scroll to the track. */
    function measure() {
      const g = geo.current;
      g.wide = wideQ.matches;
      const tr = track.current!.getBoundingClientRect();
      const centre = (e: Element) => {
        const r = e.getBoundingClientRect();
        return [r.left + r.width / 2 - tr.left, r.top + r.height / 2 - tr.top] as [number, number];
      };
      const pts = [centre(ends.current[0]!), ...dots.current.map((d) => centre(d!)), centre(ends.current[1]!)];
      const { whole, pieces: bits } = route(pts);
      svg.current!.setAttribute('viewBox', `0 0 ${tr.width} ${tr.height}`);
      line.current!.setAttribute('d', whole);
      shadow.current!.setAttribute('d', whole);
      bits.forEach((d, i) => pieces.current[i]?.setAttribute('d', d));
      // How far along the route each screen position is, so the line draws up to where you are.
      const axis = g.wide ? 0 : 1;
      g.len = line.current!.getTotalLength();
      g.samples = Array.from({ length: 241 }, (_, k) => {
        const p = line.current!.getPointAtLength((g.len * k) / 240);
        return axis === 0 ? p.x : p.y;
      });
      g.along = pts.slice(1, -1).map((p) => p[axis]);
      g.travel = g.wide ? Math.max(0, tr.width - innerWidth) : 0;
      g.trackTop = tr.top - el.getBoundingClientRect().top;
      el.style.height = g.wide ? `${innerHeight + g.travel}px` : '';
      line.current!.style.strokeDasharray = `${g.len}`;
      dirty = true;
    }
    const lengthAt = (v: number) => {
      const s = geo.current.samples;
      let k = 0;
      while (k < s.length - 1 && s[k + 1] <= v) k++;
      const f = k >= s.length - 1 ? 1 : clamp((v - s[k]) / Math.max(1e-6, s[k + 1] - s[k]));
      return (geo.current.len * (k + f)) / (s.length - 1);
    };

    const ro = new ResizeObserver(measure);
    ro.observe(track.current!);
    const onResize = () => measure();
    addEventListener('resize', onResize);
    wideQ.addEventListener('change', onResize);
    document.fonts?.ready.then(measure);

    const stop = onFrame(() => {
      const r = el.getBoundingClientRect();
      const vh = innerHeight;
      if (r.bottom < -100 || r.top > vh + 100) return;
      if (r.top === lastTop && !dirty) return;
      lastTop = r.top;
      dirty = false;
      const g = geo.current;
      let frontier: number;
      let centre: number;
      if (g.wide) {
        const moved = clamp(-r.top, 0, g.travel);
        track.current!.style.transform = `translate3d(${-moved}px,0,0)`;
        // Nearer ranges slide faster: depth from parallax, nothing else.
        [0.06, 0.16, 0.36, 0.7].forEach((f, i) => {
          const l = layers.current[i];
          if (l) l.style.transform = `translate3d(${-moved * f}px,0,0)`;
        });
        frontier = moved + innerWidth * (0.8 + 0.3 * (moved / Math.max(1, g.travel))); // reaches the end as you do
        centre = moved + innerWidth * (0.5 + 0.3 * (moved / Math.max(1, g.travel)));
        el.toggleAttribute('data-moving', moved > 30);
      } else {
        layers.current.forEach((l) => l && (l.style.transform = ''));
        track.current!.style.transform = '';
        const top = r.top + g.trackTop;
        frontier = vh * 0.82 - top;
        centre = vh * 0.5 - top;
      }
      el.toggleAttribute('data-in', r.top < vh * 0.7);
      const drawn = still ? g.len : lengthAt(frontier);
      line.current!.style.strokeDashoffset = `${g.len - drawn}`;
      // The paper plane flies along the line in the middle of the view, nose first.
      const flown = still ? g.len : lengthAt(centre);
      const nose = line.current!.getPointAtLength(flown);
      const tail = line.current!.getPointAtLength(Math.max(0, flown - 6));
      const turn = flown > 0 ? (Math.atan2(nose.y - tail.y, nose.x - tail.x) * 180) / Math.PI : 0;
      plane.current!.setAttribute('transform', `translate(${nose.x.toFixed(1)} ${nose.y.toFixed(1)}) rotate(${turn.toFixed(1)})`);
      let best = 0;
      g.along.forEach((a, i) => {
        items.current[i]?.toggleAttribute('data-on', still || a <= frontier);
        if (Math.abs(a - centre) < Math.abs(g.along[best] - centre)) best = i;
      });
      if (best !== current) {
        current = best;
        marks.current.forEach((b, i) => b?.toggleAttribute('aria-current', i === best));
      }
    });

    return () => {
      stop();
      ro.disconnect();
      removeEventListener('resize', onResize);
      wideQ.removeEventListener('change', onResize);
    };
  }, []);

  // The detail card is a real modal dialog: focus moves in, Escape and the backdrop close it.
  useEffect(() => {
    const d = dialog.current!;
    if (open >= 0 && !d.open) d.showModal();
    if (open < 0 && d.open) d.close();
  }, [open]);

  /** Glide to milestone i: sideways on the landscape, or down the winding route on phones. */
  const goTo = (i: number) => {
    const g = geo.current;
    const top = section.current!.getBoundingClientRect().top + scrollY;
    scrollToTarget(g.wide ? top + clamp(g.along[i] - innerWidth * 0.5, 0, g.travel) : top + g.trackTop + g.along[i] - innerHeight * 0.45);
  };
  const glow = (i: number, on: boolean) => {
    pieces.current[i]?.toggleAttribute('data-hot', on);
    pieces.current[i + 1]?.toggleAttribute('data-hot', on);
  };

  const m = open >= 0 ? M[open] : null;
  return (
    <section id="journey" ref={section} className="journey" aria-label="Journey">
      <div className="journey__pin">
        <div className="journey__sun" ref={(e) => void (layers.current[0] = e)} aria-hidden="true" />
        <Layer name="far" className="journey__mtn journey__mtn--far" ref={(e) => void (layers.current[1] = e)} />
        <Layer name="mid" className="journey__mtn journey__mtn--mid" ref={(e) => void (layers.current[2] = e)} />
        <Layer name="near" className="journey__mtn journey__mtn--near" ref={(e) => void (layers.current[3] = e)} />

        <div className="journey__track" ref={track}>
          <header className="journey__intro">
            <p className="journey__room hud">{journey.room}</p>
            <h2 className="journey__title">
              <span>{journey.title.line1}</span> <em>{journey.title.line2}</em>
            </h2>
            <p className="journey__lede">{journey.intro}</p>
            <p className="journey__hint" aria-hidden="true">
              {journey.notes.scroll}
              <svg viewBox="0 0 48 16"><path d="M2 9c10-4 22-4 40-1m0 0-6-5m6 5-5 5" /></svg>
            </p>
          </header>

          <svg className="journey__route" ref={svg} aria-hidden="true">
            <path className="journey__trail" ref={shadow} />
            <path className="journey__line" ref={line} />
            {Array.from({ length: N + 1 }, (_, i) => (
              <path key={i} className="journey__piece" ref={(e) => void (pieces.current[i] = e)} />
            ))}
            <g ref={plane} className="journey__plane"><path d="M26 0-20-15-11 0-20 15z" /><path d="M26 0H-11" /></g>
          </svg>
          <span className="journey__end journey__end--start" ref={(e) => void (ends.current[0] = e)} />
          <span className="journey__end journey__end--finish" ref={(e) => void (ends.current[1] = e)} />

          <p className="journey__note journey__note--start" aria-hidden="true">{journey.notes.start}</p>
          <p className="journey__note journey__note--top5" aria-hidden="true">{journey.notes.top5}</p>
          <p className="journey__note journey__note--end" aria-hidden="true">{journey.notes.end}</p>
          {[0, 1, 2, 3, 4].map((k) => (
            <svg key={k} className={`journey__star journey__star--${k}`} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 1 C 12.6 8, 15 11.4, 23 12 C 15 12.6, 12.6 16, 12 23 C 11.4 16, 9 12.6, 1 12 C 9 11.4, 11.4 8, 12 1 Z" />
            </svg>
          ))}

          <ol className="journey__list">
            {M.map((t, i) => {
              const s = SPOTS[i];
              return (
                <li
                  key={t.n}
                  ref={(e) => void (items.current[i] = e)}
                  className={`ms ms--${s.side}`}
                  style={{ '--x': s.x, '--y': s.y, '--dx': s.dx, '--rot': `${s.rot}deg`, '--stem': `${s.stem}px`, '--i': i } as React.CSSProperties}
                >
                  <span className="ms__dot" ref={(e) => void (dots.current[i] = e)} />
                  <span className="ms__stem" />
                  <button
                    type="button"
                    className="ms__card"
                    aria-haspopup="dialog"
                    onClick={() => (play('paper'), setOpen(i))}
                    onPointerEnter={() => glow(i, true)}
                    onPointerLeave={() => glow(i, false)}
                    onFocus={() => glow(i, true)}
                    onBlur={() => glow(i, false)}
                  >
                    <Polaroid i={i} />
                    <span className="ms__text">
                      <span className="ms__date">{t.date}</span>
                      <span className="ms__title">{t.role}</span>
                      <span className="ms__org">{t.org}</span>
                      <span className="ms__more">{journey.open} <span aria-hidden="true">+</span></span>
                    </span>
                    {'stamp' in t && t.stamp && <Stamp text={t.stamp} rim="HACKBATTLE · IEEE CS · 2026 ·" id={`stamp-${i}`} />}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <nav className="journey__progress" aria-label="Milestones">
          {M.map((t, i) => (
            <button key={t.n} type="button" ref={(e) => void (marks.current[i] = e)} onClick={() => goTo(i)} aria-label={`${t.n}: ${t.role}, ${t.date}`}>
              <span>{t.n}</span>
            </button>
          ))}
        </nav>
      </div>

      <dialog
        ref={dialog}
        className="jdetail"
        aria-labelledby="jdetail-title"
        onClose={() => setOpen(-1)}
        onClick={(e) => e.target === e.currentTarget && setOpen(-1)}
      >
        {m && (
          <div className="jdetail__card">
            <Polaroid i={open} />
            <div className="jdetail__text">
              <p className="jdetail__count">
                {m.n} <span>/</span> {String(N).padStart(2, '0')}
              </p>
              <p className="ms__date">{m.date}</p>
              <h3 id="jdetail-title">{m.role}</h3>
              <p className="jdetail__org">{m.org}</p>
              <p className="jdetail__desc">{m.description}</p>
              {m.icon === 'packets' && <button type="button" className="hall__view jdetail__game" onClick={() => setGame(true)}>{extras.packets.open} <span aria-hidden="true">→</span></button>}
              <div className="jdetail__nav">
                <button type="button" onClick={() => setOpen((open - 1 + N) % N)} aria-label="Previous milestone">←</button>
                <button type="button" onClick={() => setOpen((open + 1) % N)} aria-label="Next milestone">→</button>
                <button type="button" className="jdetail__close" onClick={() => setOpen(-1)}>{journey.close} ×</button>
              </div>
            </div>
            {'stamp' in m && m.stamp && <Clue room="journey" />}
            {'stamp' in m && m.stamp && <Stamp text={m.stamp} rim="HACKBATTLE · IEEE CS · 2026 ·" id="stamp-detail" />}
          </div>
        )}
      </dialog>
      <Popup open={game} onClose={() => setGame(false)} title={extras.packets.title} hint={extras.packets.hint}><PacketGame /></Popup>
    </section>
  );
}

/** A polaroid: the photo if there is one, a drawing until then, the label written underneath. */
function Polaroid({ i }: { i: number }) {
  const t = M[i];
  return (
    <span className="pol" style={{ '--ink': INKS[i % INKS.length] } as React.CSSProperties}>
      <span className="pol__tape" />
      <span className="pol__photo">
        {t.photo ? (
          <img src={t.photo} alt={t.alt} loading="lazy" />
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">{sketches[t.icon]}</svg>
        )}
      </span>
      <span className={`pol__label${t.label.length > 12 ? ' pol__label--long' : ''}`}>{t.label}</span>
    </span>
  );
}
