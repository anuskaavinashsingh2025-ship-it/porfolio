import { useRef, useState } from 'react';
import { extras, journey } from '../content';
import Popup from '../components/Popup';
import { play } from '../lib/sound';

const t = extras.swipe;
const PHOTOS = journey.milestones.filter((m) => m.photo).slice(0, 5);
const THROW = 90; // px of drag that counts as a decision

/** Pictora's swipe-to-review in miniature: right keeps, left deletes, undo steps back. */
export default function PhotoSwipe() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="hall__view" onClick={() => setOpen(true)}>{t.open}</button>
      <Popup open={open} onClose={() => setOpen(false)} title={t.title} hint={t.hint} className="swipe"><Deck /></Popup>
    </>
  );
}

function Deck() {
  const [kept, setKept] = useState<boolean[]>([]); // one decision per photo so far
  const top = useRef<HTMLDivElement>(null);
  const drag = useRef<number | null>(null);
  const done = kept.length === PHOTOS.length;

  const decide = (keep: boolean) => {
    if (done) return;
    play('paper');
    setKept([...kept, keep]);
  };
  const move = (dx: number) => top.current?.style.setProperty('--dx', `${dx}`);
  const release = (e: React.PointerEvent) => {
    if (drag.current === null) return;
    const dx = e.clientX - drag.current;
    drag.current = null;
    move(0);
    if (e.type === 'pointerup' && Math.abs(dx) > THROW) decide(dx > 0);
  };

  return (
    <div
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') decide(true);
        if (e.key === 'ArrowLeft') decide(false);
      }}
    >
      <div className="swipe__deck">
        {done && <p className="swipe__end">{kept.filter(Boolean).length} {t.kept}, {kept.filter((k) => !k).length} {t.deleted}. {t.end}</p>}
        {PHOTOS.map((p, i) => {
          const k = i - kept.length; // 0 = on top, negative = already swiped
          return (
            <div
              key={p.n}
              ref={k === 0 ? top : undefined}
              className="swipe__photo"
              data-gone={k < 0 ? (kept[i] ? 'keep' : 'delete') : undefined}
              style={{ '--k': Math.max(0, k), zIndex: PHOTOS.length - i } as React.CSSProperties}
              onPointerDown={k === 0 ? (e) => ((drag.current = e.clientX), e.currentTarget.setPointerCapture(e.pointerId)) : undefined}
              onPointerMove={k === 0 ? (e) => drag.current !== null && move(e.clientX - drag.current) : undefined}
              onPointerUp={k === 0 ? release : undefined}
              onPointerCancel={k === 0 ? release : undefined}
              aria-hidden={k !== 0}
            >
              <img src={p.photo} alt={p.alt} draggable={false} />
            </div>
          );
        })}
      </div>
      <p className="net__status" role="status">{done ? '' : `${kept.length + 1} / ${PHOTOS.length}`}</p>
      <div className="net__row swipe__row">
        <button type="button" onClick={() => decide(false)} disabled={done}>← {t.delete}</button>
        <button type="button" onClick={() => (play('paper'), setKept(kept.slice(0, -1)))} disabled={!kept.length}>↺ {t.undo}</button>
        <button type="button" onClick={() => decide(true)} disabled={done}>{t.keep} →</button>
      </div>
    </div>
  );
}
