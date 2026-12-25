import { useState } from 'react';
import { extras } from '../content';
import { play } from '../lib/sound';

const t = extras.packets;

/** A tiny Wireshark: packets drift past, one per round is wrong. */
export default function PacketGame() {
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const r = t.rounds[round];

  if (!r) return (
    <>
      <p className="packets__end">{score} / {t.rounds.length}. {score === t.rounds.length ? t.perfect : t.close}</p>
      <div className="net__row"><button type="button" onClick={() => (setRound(0), setScore(0), setPicked(null))}>{t.again}</button></div>
    </>
  );

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    play(i === r.bad ? 'found' : 'cut');
    if (i === r.bad) setScore(score + 1);
  };
  return (
    <>
      <p className="packets__head"><b>{t.round} {round + 1}/{t.rounds.length}</b></p>
      <ul className="packets" key={round} data-done={picked !== null ? '' : undefined}>
        {r.packets.map(([proto, info], i) => (
          <li key={info} style={{ '--i': i } as React.CSSProperties}>
            <button type="button" onClick={() => pick(i)} aria-disabled={picked !== null} data-state={picked === null ? undefined : i === r.bad ? 'bad' : i === picked ? 'wrong' : 'fine'}>
              <b>{proto}</b> <span>{info}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="packets__why" role="status">{picked !== null && <><b>{picked === r.bad ? t.right : t.wrong}</b> {r.why}</>}</p>
      <div className="net__row">
        <button type="button" disabled={picked === null} onClick={() => (setRound(round + 1), setPicked(null))}>{t.next} →</button>
      </div>
    </>
  );
}
