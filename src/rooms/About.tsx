import { useEffect, useRef } from 'react';
import Clue from '../components/Clue';
import { about } from '../content';
import { clamp, lerp, onFrame, reducedMotion } from '../lib/scroll';
import { Camera, CampusSketch, Film, Flower, Tree, doodles, torn } from './about/pieces';

// Each cut piece: where it lies on the collage (in %), how deep it sits (parallax: + nearer, - further),
// and where it flies in from. `d` staggers the entrance.
type Piece = { cls: string; depth: number; from: string; d: number; clip?: string };
const PIECES: Piece[] = [
  { cls: 'paper paper--orange-low', depth: 0.6, from: '-30vw 10svh -8deg', d: 0, clip: torn(3, 3) },
  { cls: 'paper paper--cream', depth: -0.3, from: '0 -40svh 6deg', d: 1, clip: torn(7, 2.6) },
  { cls: 'paper paper--orange', depth: -0.5, from: '30vw -10svh 10deg', d: 2, clip: torn(11, 3.4) },
  { cls: 'paper paper--purple', depth: 0.4, from: '30vw -30svh -10deg', d: 1, clip: torn(17, 3) },
  { cls: 'paper paper--scrap', depth: -0.8, from: '-24vw -20svh -14deg', d: 3, clip: torn(23, 3.6) },
];
const words = about.philosophy.split(' ');
/** Where a piece flies in from, as CSS variables: "x y rotation". */
const fly = (from: string) => {
  const [fx, fy, fr] = from.split(' ');
  return { '--fx': fx, '--fy': fy, '--fr': fr };
};

export default function About() {
  const collage = useRef<HTMLDivElement>(null);
  const quote = useRef<HTMLQuoteElement>(null);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = collage.current!;
    const sec = root.current!;
    const still = reducedMotion();
    // Pieces and notes settle in as they come into view.
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (e.target.setAttribute('data-in', ''), io.unobserve(e.target))),
      { threshold: 0.25 },
    );
    sec.querySelectorAll('[data-reveal]').forEach((n) => io.observe(n));

    // Scroll and pointer move the layers at their own depths; the pointer is eased so it drifts.
    const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      ptr.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ptr.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    };
    el.addEventListener('pointermove', move);
    let last = '';
    const stop = onFrame(() => {
      const vh = innerHeight;
      const r = el.getBoundingClientRect();
      if (r.bottom > -100 && r.top < vh + 100 && !still) {
        ptr.x = lerp(ptr.x, ptr.tx, 0.06);
        ptr.y = lerp(ptr.y, ptr.ty, 0.06);
        const key = `${r.top.toFixed(1)}|${ptr.x.toFixed(3)}|${ptr.y.toFixed(3)}`;
        if (key !== last) {
          last = key;
          el.style.setProperty('--sp', (r.top / vh).toFixed(4));
          el.style.setProperty('--px', ptr.x.toFixed(4));
          el.style.setProperty('--py', ptr.y.toFixed(4));
        }
      }
      // The philosophy fills in word by word as it rises up the screen.
      const q = quote.current!.getBoundingClientRect();
      if (q.bottom > 0 && q.top < vh) quote.current!.style.setProperty('--qp', still ? '1' : clamp((vh * 0.9 - q.top) / (vh * 0.45)).toFixed(3));
    });
    return () => {
      io.disconnect();
      stop();
      el.removeEventListener('pointermove', move);
    };
  }, []);

  return (
    <section id="about" ref={root} className="about" aria-labelledby="about-title">
      <div className="about__collage" ref={collage} data-reveal>
        <div className="about__copy">
          <p className="about__room hud">{about.room}</p>
          <h2 id="about-title" className="about__title">
            <em>{about.title.line1}</em> <span>{about.title.line2}</span> <em className="about__accent">{about.title.accent}</em>
          </h2>
          <p className="about__sub">{about.sub}</p>
        </div>

        <div className="about__stage">
          {PIECES.map((p, i) => (
            // Outer piece casts the shadow; the inner one is torn (a clip-path would cut its own shadow off).
            <div key={i} className={`about__piece ${p.cls}`} aria-hidden="true" style={{ '--depth': p.depth, ...fly(p.from), '--d': p.d } as React.CSSProperties}>
              <div className="paper__in" style={{ clipPath: p.clip }}>{p.cls.includes('scrap') && <CampusSketch />}</div>
            </div>
          ))}
          <div className="about__piece about__tree" aria-hidden="true" style={{ '--depth': -0.2, ...fly('10vw 20svh 0deg'), '--d': 3 } as React.CSSProperties}><Tree /></div>
          <div className="about__piece about__camera" aria-hidden="true" style={{ '--depth': 1, ...fly('-20vw 30svh -30deg'), '--d': 4 } as React.CSSProperties}><Camera /></div>
          <div className="about__piece about__film" aria-hidden="true" style={{ '--depth': 0.8, ...fly('-30vw 20svh 20deg'), '--d': 5 } as React.CSSProperties}><Film /></div>
          {[0, 1, 2].map((k) => (
            <svg key={k} aria-hidden="true" className={`about__piece about__spark about__spark--${k}`} style={{ '--depth': 0.5 + k * 0.2, ...fly('0 0 90deg'), '--d': 6 + k } as React.CSSProperties} viewBox="0 0 24 24">
              <path d="M12 1 C 12.6 8, 15 11.4, 23 12 C 15 12.6, 12.6 16, 12 23 C 11.4 16, 9 12.6, 1 12 C 9 11.4, 11.4 8, 12 1 Z" />
            </svg>
          ))}
          <div className="about__piece about__portrait" style={{ '--depth': 0.15, ...fly('0 18svh 0deg'), '--d': 2 } as React.CSSProperties}>
            <img src={about.portrait.src} alt={about.portrait.alt} loading="lazy" />
          </div>
        </div>

        <aside className="about__piece about__note" style={{ '--depth': 0.35, ...fly('20vw 0 12deg'), '--d': 4, '--clip': torn(41, 1.6, 2.4) } as React.CSSProperties} aria-labelledby="about-interests">
          <div className="about__note-paper">
            <h3 id="about-interests">{about.interests.heading}</h3>
            <ul>
              {about.interests.items.map((it, i) => (
                <li key={it.label} style={{ '--i': i } as React.CSSProperties} tabIndex={0}>
                  <svg className={`dd dd--${it.icon}`} viewBox="0 0 24 24" aria-hidden="true">{doodles[it.icon]}</svg>
                  <span>
                    {it.label}
                    {'aside' in it && it.aside && <small> {it.aside}</small>}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="about__flower"><Flower /></div>
        </aside>
      </div>

      <div className="about__spread">
        <div className="about__story" data-reveal>
          <p className="about__hello">{about.hello}</p>
          <p className="about__lead">{about.story[0]}</p>
          <p>{about.story[1]}</p>
          <p className="about__belief">
            {about.belief.before}
            <mark>{about.belief.mark}</mark>
            {about.belief.after}
          </p>
        </div>

        <div className="about__traits" data-reveal>
          <h3 className="about__label">{about.traitsHeading}</h3>
          <ul>
            {about.traits.map((t, i) => (
              <li key={t.title} className={`about__trait about__trait--${i}`} style={{ '--i': i } as React.CSSProperties}>
                <span className="about__tape" aria-hidden="true" />
                <strong>{t.title}</strong>
                <span>{t.line}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="about__now" data-reveal style={{ '--clip': torn(57, 1.2, 2.6) } as React.CSSProperties}>
          <h3 className="about__label">{about.nowHeading}</h3>
          <ul>
            {about.now.map((t, i) => (
              <li key={t} style={{ '--i': i } as React.CSSProperties}>
                <svg viewBox="0 0 32 16" aria-hidden="true"><path d="M2 9c8-3 16-3 26-1m0 0-5-5m5 5-5 5" pathLength={1} /></svg>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <figure className="about__philosophy" data-reveal>
          <figcaption className="about__label">{about.philosophyLabel}</figcaption>
          <blockquote ref={quote} style={{ '--n': words.length } as React.CSSProperties}>
            {words.map((w, i) => (
              <span key={i} style={{ '--w': i } as React.CSSProperties}>{w} </span>
            ))}
          </blockquote>
          <img className="about__sign" src={about.signature} alt="Anuska’s signature" loading="lazy" />
          <Clue room="about" />
        </figure>
      </div>
    </section>
  );
}
