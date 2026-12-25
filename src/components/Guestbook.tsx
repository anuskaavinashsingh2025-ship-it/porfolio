import { useEffect, useState } from 'react';
import { extras } from '../content';
import { humanity, signals } from '../lib/human';
import Popup from './Popup';

// The guestbook's database (Supabase; set it up with supabase/guestbook.sql). Empty = no guestbook on the site.
// Both values are meant to be public: the database itself only lets visitors read approved notes and add new ones.
const DB_URL = '';
const DB_KEY = '';

const t = extras.guestbook;
type Entry = { id: number; name: string; message: string };
const call = async (query: string, init?: RequestInit) => {
  const res = await fetch(`${DB_URL}/rest/v1/guestbook${query}`, { ...init, headers: { apikey: DB_KEY, 'Content-Type': 'application/json', ...init?.headers } });
  if (!res.ok) throw new Error(String(res.status));
  return res;
};

export default function Guestbook() {
  const [open, setOpen] = useState(false);
  if (!DB_URL || !DB_KEY) return null;
  return (
    <>
      <button type="button" className="connect__btn" onClick={() => setOpen(true)}><span>{t.open}</span></button>
      <Popup open={open} onClose={() => setOpen(false)} title={t.title} hint={t.hint} className="guests"><Wall /></Popup>
    </>
  );
}

function Wall() {
  const [notes, setNotes] = useState<Entry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [state, setState] = useState<'' | 'busy' | 'sent' | 'error' | 'bot'>('');

  useEffect(() => {
    call('?select=id,name,message&order=created_at.desc&limit=30').then((r) => r.json()).then(setNotes, () => setFailed(true));
  }, []);

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    if (f.get('website') || humanity(signals()) < 30) return setState('bot'); // hidden field: only scripts fill it in
    setState('busy');
    try {
      await call('', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ name: String(f.get('name')).trim(), message: String(f.get('message')).trim() }) });
      form.reset();
      setState('sent');
    } catch {
      setState('error');
    }
  };

  return (
    <>
      <ul className="guests__wall">
        {notes?.map((n) => <li key={n.id}><p>{n.message}</p><small>— {n.name}</small></li>)}
      </ul>
      {(failed || !notes?.length) && <p>{failed ? t.offline : notes ? t.empty : t.loading}</p>}
      <form onSubmit={send}>
        <label>{t.name}<input name="name" required maxLength={40} pattern=".*\S.*" autoComplete="name" /></label>
        <label>{t.message}<textarea name="message" required maxLength={200} rows={2} /></label>
        <label className="guests__trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        <div className="net__row"><button type="submit" disabled={state === 'busy'}>{t.send}</button></div>
        <p className="net__status" role="status" data-bad={state === 'error' || state === 'bot' ? '' : undefined}>{state === 'sent' ? t.sent : state === 'error' ? t.error : state === 'bot' ? t.bot : ''}</p>
      </form>
    </>
  );
}
