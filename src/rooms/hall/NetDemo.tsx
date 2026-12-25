import { useRef, useState } from 'react';
import { exhibition } from '../../content';
import { play } from '../../lib/sound';

// A playable miniature of NetCascade: break a device or a cable and see which computers lose the server.
type Kind = 'server' | 'router' | 'switch' | 'computer';
const NODES: { id: string; kind: Kind; name: string; x: number; y: number }[] = [
  { id: 's', kind: 'server', name: 'Server', x: 320, y: 44 },
  { id: 'r1', kind: 'router', name: 'Router 1', x: 180, y: 128 },
  { id: 'r2', kind: 'router', name: 'Router 2', x: 460, y: 128 },
  { id: 'a', kind: 'switch', name: 'Switch A', x: 90, y: 220 },
  { id: 'b', kind: 'switch', name: 'Switch B', x: 245, y: 220 },
  { id: 'c', kind: 'switch', name: 'Switch C', x: 395, y: 220 },
  { id: 'd', kind: 'switch', name: 'Switch D', x: 550, y: 220 },
  ...['a', 'b', 'c', 'd'].flatMap((s, i) => [0, 1].map((k) => ({
    id: `${s}${k + 1}`, kind: 'computer' as const, name: `Computer ${i * 2 + k + 1}`, x: [90, 245, 395, 550][i] + (k ? 36 : -36), y: 312,
  }))),
];
const LINKS: [string, string][] = [
  ['s', 'r1'], ['s', 'r2'], ['r1', 'a'], ['r1', 'b'], ['r2', 'b'], ['r2', 'c'], ['r2', 'd'],
  ...['a', 'b', 'c', 'd'].flatMap((s) => [[s, `${s}1`], [s, `${s}2`]] as [string, string][]),
];
const node = Object.fromEntries(NODES.map((n) => [n.id, n]));
const COMPUTERS = NODES.filter((n) => n.kind === 'computer');

/** Everything that can still reach the server when these devices and cables ("a-b") are down. */
function online(down: Set<string>) {
  const seen = new Set<string>();
  const queue = down.has('s') ? [] : ['s'];
  while (queue.length) {
    const at = queue.pop()!;
    if (seen.has(at)) continue;
    seen.add(at);
    for (const [x, y] of LINKS) {
      const to = x === at ? y : y === at ? x : null;
      if (to && !down.has(to) && !down.has(`${x}-${y}`)) queue.push(to);
    }
  }
  return seen;
}
const lost = (down: Set<string>) => {
  const up = online(down);
  return COMPUTERS.filter((c) => !up.has(c.id)).length;
};

if (import.meta.env.DEV) {
  console.assert(lost(new Set()) === 0, 'NetDemo: all up');
  console.assert(lost(new Set(['r1'])) === 2, 'NetDemo: switch B survives router 1 through router 2');
  console.assert(lost(new Set(['r1', 'r2-b'])) === 4, 'NetDemo: without its second cable, B goes too');
  console.assert(lost(new Set(['s'])) === COMPUTERS.length, 'NetDemo: no server, nobody online');
}

const SHAPES: Record<Kind, React.ReactNode> = {
  server: <path d="M-11-14h22v28h-22zM-11-5h22M-11 5h22M5-9.500h2M5 0h2M5 9.500h2" />,
  router: <path d="M-15-2h30v12h-30zM-9-2v-10M9-2v-10M-9 4h.1M-3 4h.1" />,
  switch: <path d="M-16-7h32v14h-32zM-10 1h3M-3 1h3M4 1h3" />,
  computer: <path d="M-12-10h24v15h-24zM-5 11h10M0 5v6" />,
};

export default function NetDemo() {
  const t = exhibition.demo;
  const dlg = useRef<HTMLDialogElement>(null);
  const [down, setDown] = useState<Set<string>>(new Set());
  const [weak, setWeak] = useState(false);
  const up = online(down);
  const offline = lost(down);

  const flip = (id: string) => {
    play('cut');
    const next = new Set(down);
    if (!next.delete(id)) next.add(id);
    setDown(next);
  };
  const press = (id: string, name: string) => ({
    role: 'button',
    tabIndex: 0,
    'aria-pressed': down.has(id),
    'aria-label': `${name}, ${down.has(id) ? t.isDown : t.isUp}`,
    onClick: () => flip(id),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      flip(id);
    },
  });

  return (
    <>
      <button type="button" className="hall__view" onClick={() => dlg.current!.showModal()}>{t.open} <span aria-hidden="true">⚡</span></button>
      <dialog ref={dlg} className="net" aria-labelledby="net-title" data-lenis-prevent onClick={(e) => e.target === dlg.current && dlg.current!.close()}>
        <div className="net__in">
          <h3 id="net-title">{t.title}</h3>
          <p>{t.hint}</p>
          <svg viewBox="0 0 640 350">
            {LINKS.map(([x, y]) => {
              const [p, q] = [node[x], node[y]];
              const id = `${x}-${y}`;
              return (
                <g key={id} className="net__link" data-down={down.has(id) ? '' : undefined} data-off={up.has(x) && up.has(y) ? undefined : ''} {...press(id, `${p.name} – ${q.name}`)}>
                  <line className="net__hit" x1={p.x} y1={p.y} x2={q.x} y2={q.y} />
                  <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} />
                </g>
              );
            })}
            {NODES.map((n) => {
              // How many more would drop if this one failed now.
              const impact = weak && n.kind !== 'computer' ? lost(new Set([...down, n.id])) - offline : 0;
              return (
                <g key={n.id} className="net__node" transform={`translate(${n.x} ${n.y})`} data-down={down.has(n.id) ? '' : undefined} data-off={up.has(n.id) ? undefined : ''} data-weak={impact ? '' : undefined} {...press(n.id, n.name)}>
                  <circle r={n.kind === 'computer' ? 23 : 27} />
                  <g className="net__shape">{SHAPES[n.kind]}</g>
                  {down.has(n.id) && <path className="net__x" d="M-15-15 15 15M15-15-15 15" />}
                  {impact > 0 && <text x="26" y="-17">−{impact}</text>}
                </g>
              );
            })}
          </svg>
          <p className="net__status" role="status" data-bad={offline ? '' : undefined}>
            {offline ? `${offline} of ${COMPUTERS.length} ${t.lost}` : down.size ? t.survived : t.allUp}
          </p>
          <div className="net__row">
            <button type="button" aria-pressed={weak} onClick={() => setWeak(!weak)}>{t.weak}</button>
            <button type="button" disabled={!down.size} onClick={() => setDown(new Set())}>{t.repair}</button>
            <button type="button" onClick={() => dlg.current!.close()}>{t.close}</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
