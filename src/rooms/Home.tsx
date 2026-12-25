import { useEffect, useRef, useState } from 'react';
import Clue from '../components/Clue';
import { extras, home, site } from '../content';
import { startTour } from '../components/Tour';
import { fitText } from '../lib/fitText';
import { drive, easeOutCubic, lerp, onFrame, range, reducedMotion, scrollToTarget } from '../lib/scroll';

// Scroll beats, as windows of the room's progress (0 = pinned, 1 = unpins):
// 0.00–0.60  the name's letters spread apart and grow: the camera pushes through the name
// 0.00–0.30  headline, roles and scroll cue lift away
// 0.05–0.70  the portrait grows and sinks
// 0.55–1.00  the exhibition's dark ground rises from below and fills the screen
const BEATS = { push: [0, 0.6], copy: [0, 0.3], portrait: [0.05, 0.7], apron: [0.55, 1] } as const;

// Hand-set tilt per letter (deg, % of letter height), so the name reads cut-and-pasted, not typed.
const JITTER = [[-2, 0], [1.5, 2], [-1, -1], [2, 1.5], [-1.5, 0], [1, -2]];

// Pointer feel. Kept small on purpose: the letters lean, they don't jump.
const MAGNET = { radius: 160, pull: 0.07, maxShift: 12, maxTilt: 4, stiffness: 180, damping: 24 };
const PARALLAX = 0.06; // how fast the portrait layers catch up with the cursor (0–1 per frame)

export default function Home() {
  const section = useRef<HTMLElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const portrait = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const apron = useRef<HTMLDivElement>(null);
  const cue = useRef<HTMLAnchorElement>(null);
  const hint = useRef<HTMLButtonElement>(null);
  const [noPhoto, setNoPhoto] = useState(false);
  const letters = site.name.toUpperCase().split('');
  const photo = { '--photo': `url(${home.portrait.src})` } as React.CSSProperties;

  // Anton's capitals stand 0.867em tall; cap them at 52% of the window, as in the reference.
  useEffect(() => fitText(word.current!, () => (innerHeight * 0.52) / 0.867), []);

  // On phones the hero can be taller than the screen: let its foot scroll into view before it pins.
  useEffect(() => {
    const pin = section.current!.firstElementChild as HTMLElement;
    const seat = () => { pin.style.top = `${Math.min(0, innerHeight - pin.offsetHeight)}px`; };
    const ro = new ResizeObserver(seat);
    ro.observe(pin);
    addEventListener('resize', seat);
    return () => {
      ro.disconnect();
      removeEventListener('resize', seat);
    };
  }, []);

  // Scroll choreography.
  useEffect(() => {
    const spans = [...word.current!.querySelectorAll<HTMLSpanElement>('.home__l')];
    const mid = (spans.length - 1) / 2;
    const pin = section.current!.firstElementChild as HTMLElement;
    return drive(section.current!, (raw) => {
      // Nothing moves until the pin has seated (only phones shorter than the hero wait at all).
      const wait = Math.max(0, pin.offsetHeight - innerHeight) / (section.current!.offsetHeight - innerHeight);
      const p = range(raw, wait, 1);
      const push = easeOutCubic(range(p, ...BEATS.push));
      spans.forEach((s, i) => {
        s.style.transform = `translate3d(${(i - mid) * push * 22}vw, 0, 0) scale(${1 + push * 1.4})`;
      });
      word.current!.style.opacity = String(1 - range(p, 0.45, 0.65));

      const c = range(p, ...BEATS.copy);
      for (const el of [copy.current, hint.current]) {
        if (!el) continue; // no scan button without a photo
        el.style.opacity = String(1 - c);
        el.style.transform = `translate3d(0, ${-c * 8}vh, 0)`;
      }
      cue.current!.style.opacity = String(1 - c); // the cue sits outside the copy so it can stay at the bottom on phones

      const pt = easeOutCubic(range(p, ...BEATS.portrait));
      portrait.current!.style.transform = `translate3d(-50%, ${pt * 12}vh, 0) scale(${1 + pt * 0.25})`;

      apron.current!.style.transform = `translate3d(0, ${(1 - easeOutCubic(range(p, ...BEATS.apron))) * 100}%, 0)`;
    });
  }, []);

  // Pointer: magnetic letters, the halftone reveal on the name, and the portrait's parallax.
  // One frame loop; it reads every rect first, then writes, and idles once everything has settled.
  useEffect(() => {
    if (!matchMedia('(hover: hover)').matches) return;
    const still = reducedMotion();
    const pin = section.current!.firstElementChild as HTMLElement;
    const outer = [...word.current!.querySelectorAll<HTMLSpanElement>('.home__l')];
    const inner = outer.map((o) => o.firstElementChild as HTMLSpanElement);
    const springs = outer.map(() => ({ x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 }));
    const ptr = { x: 0, y: 0, on: false };
    const par = { x: 0, y: 0, tx: 0, ty: 0 };
    let reveal = 0;
    let last = 0;

    const move = (e: PointerEvent) => {
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.on = true;
      par.tx = (e.clientX / innerWidth) * 2 - 1;
      par.ty = (e.clientY / innerHeight) * 2 - 1;
    };
    const leave = () => {
      ptr.on = false;
      par.tx = par.ty = 0;
    };
    addEventListener('pointermove', move);
    document.documentElement.addEventListener('pointerleave', leave);

    const stop = onFrame((time) => {
      const dt = Math.min(0.032, (time - last) / 1000 || 0.016);
      last = time;
      const rects = outer.map((o) => o.getBoundingClientRect());
      if (rects[0].bottom < 0) return; // scrolled past Home

      reveal = lerp(reveal, ptr.on ? 1 : 0, 0.12);
      word.current!.style.setProperty('--hr', reveal.toFixed(3));

      rects.forEach((b, i) => {
        inner[i].style.setProperty('--mx', `${ptr.x - b.left}px`);
        inner[i].style.setProperty('--my', `${ptr.y - b.top}px`);
        if (still) return;
        const dx = ptr.x - (b.left + b.width / 2);
        const dy = ptr.y - (b.top + b.height / 2);
        // Full pull over the letter, fading out within `radius` of its edge (the letters are tall, so centre distance undersells it).
        const edge = Math.hypot(Math.max(0, Math.abs(dx) - b.width / 2), Math.max(0, Math.abs(dy) - b.height / 2));
        const f = ptr.on ? Math.max(0, 1 - edge / MAGNET.radius) ** 2 : 0;
        const clampS = (v: number) => Math.max(-MAGNET.maxShift, Math.min(MAGNET.maxShift, v));
        const target = { x: clampS(dx * MAGNET.pull * f), y: clampS(dy * MAGNET.pull * f), r: (dx / MAGNET.radius) * MAGNET.maxTilt * f };
        const sp = springs[i];
        // Damped spring toward the target: leans in, eases back with at most a small settle.
        for (const k of ['x', 'y', 'r'] as const) {
          const vk = `v${k}` as 'vx' | 'vy' | 'vr';
          sp[vk] += ((target[k] - sp[k]) * MAGNET.stiffness - sp[vk] * MAGNET.damping) * dt;
          sp[k] += sp[vk] * dt;
        }
        inner[i].style.transform = `translate3d(${sp.x.toFixed(2)}px, ${sp.y.toFixed(2)}px, 0) rotate(${sp.r.toFixed(2)}deg)`;
      });

      if (still) return;
      par.x = lerp(par.x, par.tx, PARALLAX);
      par.y = lerp(par.y, par.ty, PARALLAX);
      pin.style.setProperty('--px', par.x.toFixed(4));
      pin.style.setProperty('--py', par.y.toFixed(4));
    });
    return () => {
      stop();
      removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, []);

  // The scan: one CSS animation, started by adding a class and cleared when it ends.
  // Runs once on arrival, then on hover, click, tap or keyboard. Never restarts mid-scan.
  const scan = () => {
    const el = portrait.current;
    if (!el || reducedMotion() || el.classList.contains('is-scanning')) return;
    el.classList.add('is-scanning');
  };
  useEffect(() => {
    const el = portrait.current!;
    const done = (e: AnimationEvent) => {
      if (e.animationName !== 'scan') return;
      el.classList.remove('is-scanning');
      el.classList.add('is-scanned'); // the scan turned something up
    };
    el.addEventListener('animationend', done);
    const first = setTimeout(scan, 1400);
    return () => {
      clearTimeout(first);
      el.removeEventListener('animationend', done);
    };
  }, []);

  return (
    <section id="home" ref={section} className="home">
      <div className="home__pin">
        <Torn className="home__torn home__torn--tr" />
        <Torn className="home__scrap" />
        <Scribbles />

        <h1 className="home__word-wrap" aria-label={site.fullName}>
          <span ref={word} className="home__word" aria-hidden="true">
            {letters.map((l, i) => (
              <span key={i} className="home__l" style={{ rotate: `${JITTER[i % JITTER.length][0]}deg`, translate: `0 ${JITTER[i % JITTER.length][1]}%` }}>
                {/* Outer span: scroll. Inner: magnet. <i>: halftone the cursor reveals. */}
                <span className="home__l-in">
                  {l}
                  <i className="home__ht">{l}</i>
                </span>
              </span>
            ))}
            {/* Translucent torn paper pasted over the letters' feet, as on a collage poster. */}
            <span className="home__strip home__strip--a" />
            <span className="home__strip home__strip--k" />
          </span>
        </h1>

        <p className="home__caption hud" aria-hidden="true">{home.cover.caption}</p>
        <p className="home__spine hud" aria-hidden="true">{home.cover.spine}</p>
        <img className="home__sign" src={home.cover.signature} alt="Anuska’s signature" />
        <Sparkle className="home__spark home__spark--1" />
        <Sparkle className="home__spark home__spark--2" />

        <Torn className="home__torn home__torn--bl" />

        <div
          ref={portrait}
          className={`home__portrait${noPhoto ? ' is-empty' : ''}`}
          style={photo}
          onPointerEnter={(e) => e.pointerType === 'mouse' && scan()}
          onClick={scan}
        >
          <div className="home__glow" aria-hidden="true" />
          <div className="home__disc" aria-hidden="true" />
          <div className="home__ring-line" aria-hidden="true" />
          {!noPhoto && (
            <>
              <img className="home__photo" src={home.portrait.src} alt={home.portrait.alt} onError={() => setNoPhoto(true)} />
              {/* The technical version, revealed above the scan line as it travels down. */}
              <div className="home__tech" aria-hidden="true">
                <img src={home.portrait.src} alt="" />
                <div className="home__grid" />
                <div className="home__track"><i /><i /><i /><i /></div>
                {/* Eye markers, measured on this photo. */}
                <b className="home__cross" style={{ left: '45%', top: '25%' }} />
                <b className="home__cross" style={{ left: '56.5%', top: '25%' }} />
              </div>
              <div className="home__scanfx" aria-hidden="true">
                <div className="home__scanline" />
              </div>
              <Clue room="home" />
              <p className="home__note hud" aria-hidden="true">
                {home.scan.lines.map((l) => (
                  <span key={l}>{l} |<br /></span>
                ))}
                <span className="home__note-run">{home.scan.running}</span>
                <span className="home__note-done">{home.scan.done}</span>
              </p>
            </>
          )}
        </div>

        <div ref={copy} className="home__copy">
          <div className="home__intro">
            <p className="home__headline">
              {home.headline.lines.map((l) => (
                <span key={l}>{l}<br /></span>
              ))}
              <em className="serif">{home.headline.serif}</em>
            </p>
            {home.sub.map((s) => (
              <p key={s} className="home__sub">{s}</p>
            ))}
            <button type="button" className="home__tour" onClick={startTour}><span aria-hidden="true">▶</span> {extras.tour.open}</button>
          </div>

          <ul className="home__roles">
            {home.roles.map((r, i) => (
              // Focusable so keyboard users get the same note as hover.
              <li key={r.label} tabIndex={0} className={r.underlined ? 'is-underlined' : ''} style={{ '--i': i } as React.CSSProperties}>
                {r.label}
                <svg viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 6 C 30 2, 60 9, 118 4" pathLength={1} />
                </svg>
                <span className="home__role-note">{r.note}</span>
              </li>
            ))}
          </ul>

        </div>

        {!noPhoto && (
          <button ref={hint} type="button" className="home__hint" onClick={scan}>
            <span className="home__hint-ring" aria-hidden="true" />
            <span className="home__hint-hover">hover to scan</span>
            <span className="home__hint-tap">Tap to Scan</span>
          </button>
        )}

        <a
          ref={cue}
          className="home__cue hud"
          href={home.scrollCue.href}
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget(home.scrollCue.href);
          }}
        >
          {home.scrollCue.label} <span aria-hidden="true">↓</span>
        </a>

        <div ref={apron} className="home__apron" aria-hidden="true" />
      </div>
    </section>
  );
}

/** A torn strip of purple paper, drawn as a jagged polygon. */
function Torn({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true">
      <polygon points="0,0 200,0 200,96 186,104 172,92 160,110 141,99 128,116 110,101 96,113 80,98 63,112 47,97 30,108 14,94 0,104" />
    </svg>
  );
}

/** Pen marks from the collage: a zigzag over the first letter and a star. */
function Scribbles() {
  return (
    <svg className="home__scribbles" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
      <path d="M6 168 L44 140 L28 178 L70 150 L52 192 L84 172" />
      <path d="M8 171 L45 143 L30 180 L71 153" opacity="0.5" />
      <path d="M302 330 L312 362 L282 342 L322 342 L292 362 Z" />
    </svg>
  );
}

/** A tiny four-point sparkle, drawn in pen. */
function Sparkle({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 1 C 12.6 8, 15 11.4, 23 12 C 15 12.6, 12.6 16, 12 23 C 11.4 16, 9 12.6, 1 12 C 9 11.4, 11.4 8, 12 1 Z" />
    </svg>
  );
}
