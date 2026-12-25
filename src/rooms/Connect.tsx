import { useEffect, useRef, useState } from 'react';
import { siGithub } from 'simple-icons';
import { connect } from '../content';
import Clue from '../components/Clue';
import GiftShop from '../components/GiftShop';
import Guestbook from '../components/Guestbook';
import { scrollToTarget } from '../lib/scroll';
import { drawHills } from './connect/hills';

const icons: Record<string, React.ReactNode> = {
  mail: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <rect x="2.5" y="5" width="19" height="14" rx="2" />
      <path d="m3 6.5 9 6.5 9-6.5" />
    </svg>
  ),
  // LinkedIn is not in simple-icons, so a plain "in" mark.
  linkedin: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <circle cx="5" cy="4.8" r="2.3" />
      <rect x="3" y="8.6" width="4" height="12.4" rx="0.6" />
      <path d="M9.6 8.6h3.8v1.8c.7-1.2 2.2-2.1 4.2-2.1 3 0 4.4 1.9 4.4 5.3V21h-4v-6.6c0-1.7-.6-2.6-1.9-2.6-1.4 0-2.5 1-2.5 2.9V21h-4z" />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d={siGithub.path} />
    </svg>
  ),
};

const email = connect.links[0].text;

/** Copies the address, for visitors without a mail app. Says what happened in a live region. */
function CopyEmail() {
  const [state, setState] = useState<'' | 'done' | 'failed'>('');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState('done');
    } catch {
      // Some browsers block the clipboard API; the older copy command still works there.
      const t = Object.assign(document.createElement('textarea'), { value: email });
      document.body.append(t);
      t.select();
      setState(document.execCommand('copy') ? 'done' : 'failed');
      t.remove();
    }
    setTimeout(() => setState(''), 1800);
  };
  return (
    <button type="button" className="connect__copybtn" onClick={copy} aria-label={connect.copy.label} data-state={state || undefined}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
        {state === 'done' ? <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" /> : <><rect x="8.5" y="8.5" width="11" height="11" rx="2" /><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5" /></>}
      </svg>
      <span className="connect__copied" role="status">{state && connect.copy[state]}</span>
    </button>
  );
}

const hourThere = (now: Date) => Number(new Intl.DateTimeFormat('en-GB', { timeZone: connect.clock.zone, hour: 'numeric', hourCycle: 'h23' }).format(now));
/** The sky over Vellore at that hour; its colours are in the CSS under .connect[data-sky]. */
const skyAt = (h: number) => (h < 5 || h >= 20 ? 'night' : h < 8 ? 'dawn' : h < 17 ? 'day' : 'sunset');

/** The time where she is, so visitors know when to expect a reply. */
function Clock({ now }: { now: Date }) {
  const parts = new Intl.DateTimeFormat('en-IN', { timeZone: connect.clock.zone, hour: 'numeric', minute: '2-digit', hour12: true }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const hour = hourThere(now);
  const night = hour >= 23 || hour < 7;
  return (
    <div className="connect__clock">
      <span className="connect__place">{connect.clock.place}</span>
      <span className="connect__time">
        {get('hour')}
        <span className="connect__colon" aria-hidden="true">:</span>
        <span className="sr-only">:</span>
        {get('minute')} <small>{get('dayPeriod').toLowerCase()} {connect.clock.label}</small>
      </span>
      <Clue room="connect" />
      <span className="connect__reply">{night ? connect.clock.asleep : connect.clock.awake}</span>
    </div>
  );
}

/** A note that opens the visitor's own email app, filled in. The site sends and stores nothing. */
function Note() {
  const dlg = useRef<HTMLDialogElement>(null);
  const [sent, setSent] = useState(false);
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get('name') ?? '').trim();
    const message = String(f.get('message') ?? '').trim();
    const subject = name ? `${connect.note.subject} (${name})` : connect.note.subject;
    const body = name ? `${message}\n\n— ${name}` : message;
    location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };
  return (
    <>
      <button type="button" className="connect__btn" onClick={() => (setSent(false), dlg.current!.showModal())}>
        <span>{connect.note.open}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z" />
        </svg>
      </button>
      <dialog ref={dlg} className="connect__note" aria-labelledby="note-title" data-lenis-prevent onClick={(e) => e.target === dlg.current && dlg.current!.close()}>
        <form onSubmit={submit}>
          <h3 id="note-title">{connect.note.title}</h3>
          <p className="connect__hint">{connect.note.hint}</p>
          <label>
            <span>{connect.note.name}</span>
            <input name="name" autoComplete="name" maxLength={80} />
          </label>
          <label>
            <span>{connect.note.message}</span>
            <textarea name="message" rows={5} required maxLength={2000} />
          </label>
          {sent && (
            <p className="connect__hint" role="status">
              {connect.note.sent} <a href={`mailto:${email}`}>{email}</a>.
            </p>
          )}
          <div className="connect__noterow">
            <button type="button" className="connect__ghost" onClick={() => dlg.current!.close()}>{connect.note.close}</button>
            <button type="submit" className="connect__btn connect__btn--solid">{connect.note.send} ↗</button>
          </div>
        </form>
      </dialog>
    </>
  );
}

export default function Connect() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [now, setNow] = useState(() => new Date());
  const sky = skyAt(hourThere(now));
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const sec = root.current!;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (sec.setAttribute('data-in', ''), io.disconnect()), { threshold: 0.3 });
    io.observe(sec);
    return () => io.disconnect();
  }, []);
  // Redrawn from scratch when the sky changes, to pick up its colours.
  useEffect(() => drawHills(canvas.current!, root.current!), [sky]);

  return (
    <section id="connect" ref={root} className="connect" data-sky={sky} aria-labelledby="connect-title">
      <div className="connect__sun" aria-hidden="true" />
      {[0, 1, 2].map((k) => (
        <span key={k} className={`connect__star connect__star--${k}`} aria-hidden="true" />
      ))}
      <canvas ref={canvas} className="connect__hills" aria-hidden="true" />

      <div className="connect__copy">
        <p className="connect__room hud">{connect.room}</p>
        <h2 id="connect-title" className="connect__title">
          <span>{connect.title.line1}</span> <em>{connect.title.line2}</em>
        </h2>
      </div>
      <p className="connect__lines">
        {connect.lines[0]}
        <br />
        {connect.lines[1]}
      </p>

      <div className="connect__panel">
        <ul className="connect__links">
          {connect.links.map((l, i) => (
            <li key={l.icon} style={{ '--i': i } as React.CSSProperties}>
              <a href={l.href} {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} aria-label={`${l.label}: ${l.text}`}>
                <span className="connect__icon" aria-hidden="true">{icons[l.icon]}</span>
                <span className="connect__text">{l.text}</span>
                <span className="connect__go" aria-hidden="true">↗</span>
              </a>
              {l.icon === 'mail' && <CopyEmail />}
            </li>
          ))}
        </ul>
        <div className="connect__actions">
        <a className="connect__btn" href={connect.resume.href} download={connect.resume.file}>
          <span>{connect.resume.label}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14" />
          </svg>
        </a>
        <Note />
        <GiftShop />
        <Guestbook />
        </div>
        <a className="connect__status" href={connect.status.href}>
          <span className="connect__dot" aria-hidden="true" />
          {connect.status.label} <span aria-hidden="true">↗</span>
        </a>
      </div>

      <Clock now={now} />

      <footer className="connect__foot">
        <a href="#home" onClick={(e) => (e.preventDefault(), scrollToTarget('#home'))}>
          {connect.footer.top} ↑
        </a>
      </footer>
    </section>
  );
}
