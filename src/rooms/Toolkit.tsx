import { useEffect, useRef, useState } from 'react';
import { exhibition, projects, toolkit } from '../content';
import Clue from '../components/Clue';
import { play } from '../lib/sound';
import { Icon } from './toolkit/icons';

// The paper colours the cards cycle through, from the reference: purple, orange, mustard, cream.
const PAPERS = ['plum', 'ember', 'mustard', 'cream'] as const;
const SHOWN = 4; // cards visible in the fan; the rest wait behind

const repo = new Map(projects.map((p) => [p.title, p.href]));
const known = new Set([...repo.keys(), ...exhibition.beyond.items.map((b) => b.title)]);
if (import.meta.env.DEV) {
  // Every project a card names must exist, or its link would quietly vanish.
  for (const g of toolkit.groups) for (const t of g.items) for (const p of t.projects) console.assert(known.has(p), `Toolkit: unknown project "${p}" on ${t.name}`);
}

export default function Toolkit() {
  const section = useRef<HTMLElement>(null);
  const [group, setGroup] = useState(0);
  const [active, setActive] = useState(0);
  const [flipped, setFlipped] = useState(-1);
  const [dealt, setDealt] = useState(false);
  const swipe = useRef({ x: 0, moved: false });
  const items = toolkit.groups[group].items;
  const n = items.length;

  // Deal the cards when the room comes into view.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setDealt(true), io.disconnect()), { threshold: 0.3 });
    io.observe(section.current!);
    return () => io.disconnect();
  }, []);

  const go = (i: number) => {
    play('paper');
    setActive((i + n) % n);
    setFlipped(-1);
  };
  const pick = (g: number) => {
    if (g === group) return;
    play('paper');
    setGroup(g);
    setActive(0);
    setFlipped(-1);
  };

  /** Tilt the front card toward the pointer. */
  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--tx', String(((e.clientX - r.left) / r.width) * 2 - 1));
    e.currentTarget.style.setProperty('--ty', String(((e.clientY - r.top) / r.height) * 2 - 1));
  };
  const untilt = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty('--tx', '0');
    e.currentTarget.style.setProperty('--ty', '0');
  };

  return (
    <section
      id="toolkit"
      ref={section}
      className="studio"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(active + 1);
        else if (e.key === 'ArrowLeft') go(active - 1);
        else if (e.key === 'Escape') setFlipped(-1);
      }}
    >
      <TornEdge />
      <div className="studio__copy">
        <p className="studio__room hud">{toolkit.room}</p>
        <h2 className="studio__title">
          <span>{toolkit.title.line1}</span> <em>{toolkit.title.line2}</em>
        </h2>
        <p className="studio__intro">{toolkit.intro}</p>
        <ul className="studio__groups" aria-label="Skill groups">
          {toolkit.groups.map((g, i) => (
            <li key={g.id}>
              <button
                type="button"
                aria-pressed={i === group}
                onClick={(e) => {
                  pick(i);
                  e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); // phones: keep the chip in view
                }}
              >
                <span>{g.label}</span>
                <span className="studio__num">{String(g.items.length).padStart(2, '0')}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="studio__arrows">
        <button type="button" aria-label="Previous card" onClick={() => go(active - 1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6" /></svg>
        </button>
        <p className="studio__count" aria-live="polite">
          <b>{String(active + 1).padStart(2, '0')}</b> / {String(n).padStart(2, '0')}
        </p>
        <button type="button" aria-label="Next card" onClick={() => go(active + 1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6" /></svg>
        </button>
      </div>

      <div
        className="studio__deck"
        aria-roledescription="carousel"
        aria-label={toolkit.groups[group].label}
        data-dealt={dealt ? '' : undefined}
        onPointerDown={(e) => (swipe.current = { x: e.clientX, moved: false })}
        onPointerUp={(e) => {
          const dx = e.clientX - swipe.current.x;
          if (e.pointerType !== 'mouse' && Math.abs(dx) > 40) {
            swipe.current.moved = true;
            go(active + (dx < 0 ? 1 : -1));
          }
        }}
      >
        {/* Re-keyed per group, so a new group deals in fresh. */}
        <div className="studio__fan" key={`${group}-${dealt}`}>
          {items.map((t, i) => {
            // Where this card sits in the fan: 0 in front, 1..3 behind to the right, -1 already passed.
            // Cards before the front one wrap round to the back, except the one just passed.
            let k = (i - active + n) % n;
            if (k === n - 1 && n > SHOWN) k = -1;
            k = Math.min(k, SHOWN);
            const front = k === 0;
            const open = flipped === i;
            return (
              <article
                key={t.name}
                className={`card card--${PAPERS[i % PAPERS.length]}`}
                style={{ '--k': k, '--deal': i } as React.CSSProperties}
                data-front={front ? '' : undefined}
                data-past={k < 0 ? '' : undefined}
                data-open={open ? '' : undefined}
                data-hidden={k < 0 || k >= SHOWN ? '' : undefined}
                aria-hidden={k < 0 || k >= SHOWN ? true : undefined}
                aria-roledescription="slide"
                aria-label={`${t.name}, ${i + 1} of ${n}`}
                onPointerMove={front ? tilt : undefined}
                onPointerLeave={front ? untilt : undefined}
              >
                <div className="card__inner">
                  <div className="card__face card__front">
                    <span className="card__no hud">N° {String(i + 1).padStart(2, '0')}</span>
                    <span className="card__seal"><Icon name={t.icon} /></span>
                    <h3 className={`card__name${t.name.length > 9 ? ' card__name--long' : ''}`}>{t.name}</h3>
                    <span className="card__cat">{t.category}</span>
                    <button
                      type="button"
                      className="card__hit"
                      tabIndex={k < 0 || k >= SHOWN ? -1 : 0}
                      aria-label={front ? `Turn over ${t.name}` : `Show ${t.name}`}
                      aria-expanded={front ? open : undefined}
                      onClick={() => {
                        if (swipe.current.moved) return void (swipe.current.moved = false);
                        if (front) (play('paper'), setFlipped(open ? -1 : i));
                        else go(i);
                      }}
                    />
                  </div>
                  <div className="card__face card__back" aria-hidden={!open} onClick={(e) => (e.target as Element).closest('a, button') || setFlipped(-1)}>
                    {t.name === 'Wireshark' && <Clue room="toolkit" tabIndex={open ? 0 : -1} />}
                    <div className="card__back-head">
                      <Icon name={t.icon} className="card__mini" />
                      <h3>{t.name}</h3>
                    </div>
                    <p className="hud">{toolkit.usedLabel}</p>
                    <p className="card__used">{t.used}</p>
                    {t.projects.length > 0 && (
                      <>
                        <p className="hud">{toolkit.projectsLabel}</p>
                        <ul className="card__projects">
                          {t.projects.map((p) => (
                            <li key={p}>
                              {repo.get(p) ? (
                                <a href={repo.get(p)} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>
                                  {p} <span aria-hidden="true">↗</span>
                                </a>
                              ) : (
                                <span>{p}</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                    <button type="button" className="card__return" tabIndex={open ? 0 : -1} onClick={() => setFlipped(-1)}>
                      ↺ {toolkit.back}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <p className="studio__hint">
          <svg viewBox="0 0 60 40" aria-hidden="true"><path d="M4 34c10-2 26-6 36-18 3-4 5-8 6-12m0 0-6 5m6-5 3 7" /></svg>
          <span className="studio__hint-mouse">{toolkit.hint.mouse}</span>
          <span className="studio__hint-touch">{toolkit.hint.touch}</span>
        </p>
      </div>
    </section>
  );
}

/** The paper's torn top edge, laid over the end of the dark hall. */
function TornEdge() {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pts = ['0,40'];
  for (let x = 0; x <= 1000; x += 6 + rnd() * 14) pts.push(`${x.toFixed(1)},${(8 + rnd() * 22).toFixed(1)}`);
  pts.push('1000,40');
  return (
    <svg className="studio__torn" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
      <polygon points={pts.join(' ')} />
    </svg>
  );
}
