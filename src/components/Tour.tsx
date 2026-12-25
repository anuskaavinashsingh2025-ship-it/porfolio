import { useEffect, useState } from 'react';
import { connect, extras, projects } from '../content';
import { scrollToTarget } from '../lib/scroll';
import { exhibitY } from '../rooms/hall/timeline';

const t = extras.tour;
const STOP = 11_000; // ms at each stop: about a minute in all
export const startTour = () => dispatchEvent(new Event('portfolio:tour'));

/** A minute through the best of it. Any scroll, swipe or Escape hands the page back. */
export default function Tour() {
  const [at, setAt] = useState(-1);
  const stop = t.stops[at];

  useEffect(() => {
    const start = () => setAt(0);
    addEventListener('portfolio:tour', start);
    return () => removeEventListener('portfolio:tour', start);
  }, []);

  const on = at >= 0;
  useEffect(() => {
    if (!on) return;
    const end = () => setAt(-1);
    const key = (e: KeyboardEvent) => e.key === 'Escape' && end();
    addEventListener('wheel', end, { passive: true });
    addEventListener('touchmove', end, { passive: true });
    addEventListener('keydown', key);
    return () => {
      removeEventListener('wheel', end);
      removeEventListener('touchmove', end);
      removeEventListener('keydown', key);
    };
  }, [on]);

  useEffect(() => {
    if (!stop) return;
    const i = projects.findIndex((p) => p.title === stop.at);
    scrollToTarget(i >= 0 ? exhibitY(i, projects.length) : stop.at, 2.4);
    if (at === t.stops.length - 1) return; // the last stop waits, with the resume in reach
    const id = setTimeout(() => setAt(at + 1), STOP);
    return () => clearTimeout(id);
  }, [at, stop]);

  if (!stop) return null;
  const last = at === t.stops.length - 1;
  return (
    <aside className="tour" aria-label={t.label}>
      <p role="status"><b>{at + 1}/{t.stops.length}</b> {stop.say}</p>
      <div>
        {last
          ? <a href={connect.resume.href} download={connect.resume.file}>{connect.resume.label}</a>
          : <button type="button" onClick={() => setAt(at + 1)}>{t.next} →</button>}
        <button type="button" onClick={() => setAt(-1)}>{t.end}</button>
      </div>
      {!last && <i key={at} aria-hidden="true" style={{ animationDuration: `${STOP}ms` }} />}
    </aside>
  );
}
