import { useEffect, useRef, useState } from 'react';
import { extras, hunt } from '../content';
import { download, pictureFonts } from '../lib/picture';
import { toggleSound, useSound } from '../lib/sound';
import { useVisit } from '../lib/visit';
import { openTerminal } from './Terminal';

const ROOMS = hunt.rooms;

export function SoundButton() {
  const on = useSound();
  return (
    <button type="button" className="sound" aria-pressed={on} onClick={toggleSound}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4z" />
        {on ? <path d="M15.500 9a4.200 4.200 0 0 1 0 6M18.200 6.500a8 8 0 0 1 0 11" /> : <path d="m16 9.500 5 5m0-5-5 5" />}
      </svg>
      <span className="sound__label">{on ? hunt.sound.on : hunt.sound.off}</span>
    </button>
  );
}

/** The entry ticket: a stub in the top bar, and the whole ticket in a dialog. */
export default function Ticket() {
  const { rooms, letters, news } = useVisit();
  const dlg = useRef<HTMLDialogElement>(null);
  const [toast, setToast] = useState('');
  const [failed, setFailed] = useState(false);
  const solved = letters.length === ROOMS.length;

  useEffect(() => {
    if (!news) return;
    setToast(news);
    const id = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(id);
  }, [news]);

  const save = async () => {
    try {
      await download(await picture(rooms, letters), 'my-ticket-anuska-singh.png');
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  return (
    <div className="ticket">
      <button key={rooms.length + letters.length} type="button" className="ticket__stub" onClick={() => dlg.current!.showModal()} aria-label={`${hunt.open}: ${rooms.length} / ${ROOMS.length}`}>
        <span>{hunt.stub}</span> <b>{rooms.length}/{ROOMS.length}</b>
      </button>
      <p className="ticket__toast" role="status" data-show={toast ? '' : undefined}>{toast}</p>

      <dialog ref={dlg} className="pass" aria-labelledby="pass-title" data-lenis-prevent onClick={(e) => e.target === dlg.current && dlg.current!.close()}>
        <div className="pass__paper">
          <header>
            <p className="hud">{hunt.kicker}</p>
            <h2 id="pass-title">{hunt.title}</h2>
            <p>{solved ? hunt.solvedIntro : hunt.intro}</p>
          </header>
          <ol className="pass__rooms">
            {ROOMS.map((r, i) => {
              const been = rooms.includes(r.id);
              const got = letters.includes(r.id);
              return (
                <li key={r.id} data-been={been ? '' : undefined} data-got={got ? '' : undefined}>
                  <span className="pass__stamp">
                    <small>{String(i + 1).padStart(2, '0')}</small>
                    <b>{got ? r.letter : '?'}</b>
                  </span>
                  <strong>{r.name}</strong>
                  <span className="pass__hint">{got ? hunt.found : r.hint}</span>
                </li>
              );
            })}
          </ol>
          {solved && (
            <div className="pass__reward">
              <p className="pass__verified">{hunt.verified}</p>
              <p className="pass__letter">{hunt.reward}</p>
            </div>
          )}
          <footer>
            <SoundButton />
            <button type="button" className="pass__term" aria-label={extras.terminal.open} onClick={() => (dlg.current!.close(), openTerminal())}>&gt;_</button>
            {failed && <p role="status">{extras.pictureFailed}</p>}
            <button type="button" className="pass__save" onClick={save}>{hunt.save} ↓</button>
            <button type="button" className="pass__close" onClick={() => dlg.current!.close()}>{hunt.close}</button>
          </footer>
        </div>
      </dialog>
    </div>
  );
}

/** Draws the ticket as a 1200×600 picture to keep or share. */
async function picture(rooms: string[], letters: string[]) {
  await pictureFonts();
  const c = Object.assign(document.createElement('canvas'), { width: 1200, height: 600 });
  const g = c.getContext('2d')!;
  g.fillStyle = '#e2531b';
  g.fillRect(0, 0, 1200, 600);
  g.fillStyle = '#fbf0de';
  g.beginPath();
  g.roundRect(40, 40, 1120, 520, 18);
  g.fill();
  // The bites out of each side, and the tear line above the stamps.
  g.fillStyle = '#e2531b';
  for (const x of [40, 1160]) { g.beginPath(); g.arc(x, 330, 24, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = 'rgb(31 20 16 / 0.35)';
  g.lineWidth = 2;
  g.setLineDash([8, 9]);
  g.beginPath(); g.moveTo(76, 330); g.lineTo(1124, 330); g.stroke();
  g.setLineDash([]);

  g.fillStyle = '#1f1410';
  g.font = '500 20px "JetBrains Mono"';
  g.fillText(hunt.kicker.toUpperCase(), 90, 110);
  g.textAlign = 'right';
  g.fillText(new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase(), 1110, 110);
  g.textAlign = 'left';
  g.fillStyle = '#e2531b';
  g.font = '400 150px Anton';
  g.fillText('ANUSKA', 86, 282);
  g.fillStyle = '#1f1410';
  g.font = 'italic 400 44px Newsreader';
  g.fillText(hunt.title, 560, 232);
  g.font = '500 20px "JetBrains Mono"';
  g.fillText(location.host, 562, 274);

  g.textAlign = 'center';
  ROOMS.forEach((r, i) => {
    const x = 160 + i * 176;
    const been = rooms.includes(r.id);
    g.globalAlpha = been ? 1 : 0.3;
    g.strokeStyle = g.fillStyle = been ? '#5b3a8e' : '#1f1410';
    g.lineWidth = 4;
    g.beginPath(); g.arc(x, 425, 50, 0, Math.PI * 2); g.stroke();
    g.font = '400 48px Anton';
    g.fillText(letters.includes(r.id) ? r.letter : '·', x, 446);
    g.fillStyle = '#1f1410';
    g.font = '600 26px Caveat';
    g.fillText(r.name, x, 515);
  });
  g.globalAlpha = 1;
  if (letters.length === ROOMS.length) {
    g.translate(960, 284);
    g.rotate(-0.05);
    g.strokeStyle = g.fillStyle = '#2f7d4f';
    g.lineWidth = 5;
    g.strokeRect(-150, -36, 300, 66);
    g.font = '400 34px Anton';
    g.fillText(hunt.verified.toUpperCase(), 0, 11);
  }
  return c;
}
