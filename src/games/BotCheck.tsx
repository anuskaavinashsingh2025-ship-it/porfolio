import { useState } from 'react';
import { extras } from '../content';
import Popup from '../components/Popup';
import { favourite, humanity, signals } from '../lib/human';
import { play } from '../lib/sound';

const t = extras.bot;

export default function BotCheck() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="hall__view" onClick={() => (play('found'), setOpen(true))}>{t.open}</button>
      <Popup open={open} onClose={() => setOpen(false)} title={t.title} hint={t.hint}><Report /></Popup>
    </>
  );
}

function Report() {
  // Read once, when the card opens.
  const [{ s, score, stayed }] = useState(() => {
    const now = signals();
    return { s: now, score: humanity(now), stayed: favourite('BotShield') };
  });
  const human = score >= 50;
  const rows: [string, string, boolean | null][] = [
    [t.rows.hand, s.touch ? t.says.touch : s.curve === null ? t.says.unknown : s.curve > 0.002 ? t.says.curvy : t.says.straight, s.touch || (s.curve === null ? null : s.curve > 0.002)],
    [t.rows.rhythm, s.rhythm === null ? t.says.unknown : s.rhythm > 0.3 ? t.says.uneven : t.says.even, s.rhythm === null ? null : s.rhythm > 0.3],
    [t.rows.time, `${s.seconds} s`, s.seconds > 15],
    [t.rows.browser, s.automated || s.faked ? t.says.script : t.says.person, !(s.automated || s.faked)],
  ];
  return (
    <div className="bot">
      <p className="bot__verdict" data-bad={human ? undefined : ''}>
        <b>{score}%</b> {human ? t.human : t.robot}
      </p>
      <dl>
        {rows.map(([k, v, ok]) => (
          <div key={k} data-ok={ok === null ? undefined : String(ok)}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {stayed && <p className="bot__stay">{t.stayed} {stayed}.</p>}
      <p className="bot__small">{t.small}</p>
    </div>
  );
}
