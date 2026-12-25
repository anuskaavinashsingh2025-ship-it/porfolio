import { useEffect, useRef, useState } from 'react';
import { exhibition, extras, projects } from '../content';
import { drive, onFrame, pinProgress, reducedMotion, scrollToTarget } from '../lib/scroll';
import Clue from '../components/Clue';
import AudioGuide from '../components/AudioGuide';
import BotCheck from '../games/BotCheck';
import PhotoSwipe from '../games/PhotoSwipe';
import { linger } from '../lib/human';
import { play } from '../lib/sound';
import { torn } from './about/pieces';
import NetDemo from './hall/NetDemo';
import { sketches } from './hall/sketches';
import { exhibitY, HOLD, INTRO, segment, units } from './hall/timeline';
import type { Hall } from './hall/scene';

const N = projects.length;
const LABEL = torn(23, 1.3, 2.6);
const SCRAP = torn(41, 5, 4);

export default function Exhibition() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const hall = useRef<Hall | null>(null);
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState(false);
  const [dark, setDark] = useState(false);

  // Load Three.js and build the hall only when the visitor is about a screen away from it.
  useEffect(() => {
    const el = section.current!;
    let cancelled = false;
    let stopFrame = () => {};
    let ro: ResizeObserver | undefined;
    const io = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        try {
          const { createHall } = await import('./hall/scene');
          if (cancelled) return;
          const h = createHall(canvas.current!, projects, { still: reducedMotion() });
          hall.current = h;
          ro = new ResizeObserver(() => h.resize(canvas.current!.clientWidth, canvas.current!.clientHeight));
          ro.observe(canvas.current!);
          h.setProgress(pinProgress(el).p);
          stopFrame = onFrame(() => h.frame());
        } catch {
          setFailed(true); // no WebGL: the plain list below takes over
        }
      },
      { rootMargin: '100% 0px' },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      ro?.disconnect();
      stopFrame();
      hall.current?.dispose();
      hall.current = null;
    };
  }, []);

  // Scroll walks the camera; the labels follow the same timeline.
  useEffect(() => {
    let current = 0;
    let paces = 0;
    return drive(section.current!, (p) => {
      hall.current?.setProgress(p);
      const seg = segment(p, N);
      linger(seg.hold >= 0 ? projects[seg.active].title : null);
      const pace = Math.floor(p * units(N) * 5);
      if (pace !== paces && seg.hold < 0) play('step');
      paces = pace;
      pin.current!.style.setProperty('--out', seg.out.toFixed(3));
      if (seg.active !== current) {
        current = seg.active;
        play('paper');
        setActive(current);
      }
      // The label is laid down and picked up with this (see .hall__panel in the CSS).
      pin.current!.style.setProperty('--in', seg.label.toFixed(3));
      // The room's title holds through the first exhibit, then gives way.
      const s = p * units(N);
      const fade = Math.min(1, Math.max(0, (s - INTRO - HOLD) / (1 - HOLD)));
      pin.current!.style.setProperty('--fade', fade.toFixed(3));
    });
  }, []);

  const goTo = (i: number) => scrollToTarget(exhibitY(i, N));
  const lights = () => {
    play('cut');
    hall.current?.lights(dark);
    setDark(!dark);
  };

  const fromEvent = (e: React.PointerEvent | React.MouseEvent) => {
    const b = canvas.current!.getBoundingClientRect();
    return [((e.clientX - b.left) / b.width) * 2 - 1, ((e.clientY - b.top) / b.height) * 2 - 1] as const;
  };
  const onMove = (e: React.PointerEvent) => {
    const h = hall.current;
    if (!h) return;
    const [x, y] = fromEvent(e);
    h.torch(x, y);
    if (e.pointerType !== 'mouse') return;
    h.pointer(x, y);
    const i = h.pick(x, y);
    h.hover(i);
    canvas.current!.style.cursor = i >= 0 && projects[i].href ? 'pointer' : '';
  };
  const onClick = (e: React.MouseEvent) => {
    const h = hall.current;
    if (!h) return;
    const i = h.pick(...fromEvent(e));
    if (i >= 0 && projects[i].href) window.open(projects[i].href, '_blank', 'noopener');
  };


  return (
    <>
      <section
        id="projects"
        ref={section}
        className={`hall${failed ? ' is-flat' : ''}`}
        style={{ height: `${units(N) * 100 + 100}svh` }}
        aria-label="Projects"
      >
        <div ref={pin} className="hall__pin" data-dark={dark ? '' : undefined} onPointerDown={onMove} onPointerMove={onMove} onPointerLeave={() => hall.current?.pointer(0, 0)}>
          <canvas ref={canvas} className="hall__canvas" aria-hidden="true" onClick={onClick} />
          <div className="hall__shade" aria-hidden="true" />

          <div className="hall__intro">
            <h2 className="hall__title">
              <span>{exhibition.title.line1}</span>
              <span>{exhibition.title.line2}</span>
            </h2>
            <p>{exhibition.intro}</p>
          </div>

          <div className="hall__light" aria-hidden="true" />

          <p className="hall__big" aria-hidden="true">
            {projects[active].n}<span>/ {String(N).padStart(2, '0')}</span>
          </p>

          <div className="hall__panel" aria-live="polite" style={{ '--clip': LABEL } as React.CSSProperties}>
            <ProjectInfo project={projects[active]} />
          </div>

          <button type="button" className="hall__lights" onClick={lights}>{dark ? extras.lights.on : extras.lights.off}</button>

          <nav className="hall__dots" aria-label="Exhibits">
            {projects.map((x, i) => (
              <button key={x.n} type="button" aria-label={`${x.n} ${x.title}`} aria-current={i === active ? 'true' : undefined} onClick={() => goTo(i)} />
            ))}
          </nav>
        </div>

        {/* Without WebGL: the same exhibits as a plain list. */}
        {failed && (
          <ol className="hall__flat">
            {projects.map((x) => (
              <li key={x.n}>
                <span className="hud">{x.n}</span> <strong>{x.title}</strong> — {x.tagline}{' '}
                {x.href && <a href={x.href} target="_blank" rel="noopener">{exhibition.viewCode} →</a>}
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="beyond" aria-labelledby="beyond-h">
        <h2 id="beyond-h" className="beyond__h serif">{exhibition.beyond.heading}</h2>
        <p className="beyond__sub">{exhibition.beyond.sub}</p>
        <ul className="beyond__list">
          {exhibition.beyond.items.map((x) => (
            <li key={x.title} className="snap">
              <svg className="snap__sketch" viewBox="0 0 100 100" aria-hidden="true">{sketches[x.sketch]}</svg>
              <strong>{x.title}</strong>
              <span>{x.line}</span>
              {x.href && <a href={x.href} target="_blank" rel="noopener">{exhibition.viewCode} →</a>}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

/** The right-hand panel for one exhibit. Every project uses the same layout, filled from content.ts. */
function ProjectInfo({ project: p }: { project: (typeof projects)[number] }) {
  return (
    <>
      <p className="hall__count">
        {p.n} <span aria-hidden="true">/</span> {String(N).padStart(2, '0')}
      </p>
      <h3 className="hall__name">{p.title}</h3>
      <p className="hall__tagline">{p.tagline}</p>
      <p className="hall__short">{p.short}</p>
      {p.description.split('\n\n').map((d) => (
        <p key={d} className="hall__desc">{d}</p>
      ))}
      {'credit' in p && p.credit && <p className="hall__credit">{p.credit}</p>}
      <ul className="hall__tags" aria-label="Built with">
        {p.stack.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <div className="hall__links">
        {'play' in p && p.play && { net: <NetDemo />, bot: <BotCheck />, swipe: <PhotoSwipe /> }[p.play]}
        <AudioGuide key={p.title} title={p.title} />
        {'demo' in p && p.demo && (
          <a className="hall__view" href={p.demo} target="_blank" rel="noopener">
            {exhibition.viewDemo} <span aria-hidden="true">↗</span>
          </a>
        )}
        {p.href && (
          <a className="hall__view" href={p.href} target="_blank" rel="noopener">
            {exhibition.viewCode} <span aria-hidden="true">→</span>
          </a>
        )}
      </div>
      {p.title === 'BotShield' && <Clue room="projects" />}
      <p className="hall__note"><span style={{ clipPath: SCRAP }}>{p.note}</span></p>
    </>
  );
}
