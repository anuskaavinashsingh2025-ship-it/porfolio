import { useEffect, useRef, useState } from 'react';
import { connect, extras, projects, site, toolkit } from '../content';
import { scrollToTarget } from '../lib/scroll';
import Popup from './Popup';
import { startTour } from './Tour';

const t = extras.terminal;
export const openTerminal = () => dispatchEvent(new Event('portfolio:terminal'));

/** The hidden terminal: press ~ (or the >_ on the ticket). It only knows the commands below. */
export default function Terminal() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<{ cmd: string; out: string }[]>([]);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const show = () => setOpen(true);
    const key = (e: KeyboardEvent) => {
      if ((e.key !== '~' && e.key !== '`') || document.querySelector('dialog[open]')) return;
      if ((e.target as Element).closest('input, textarea')) return;
      e.preventDefault();
      show();
    };
    addEventListener('keydown', key);
    addEventListener('portfolio:terminal', show);
    return () => {
      removeEventListener('keydown', key);
      removeEventListener('portfolio:terminal', show);
    };
  }, []);
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' }); // in braces: newer browsers return a promise, which React would take for a cleanup
  }, [log]);

  const leave = (then: () => void) => {
    setOpen(false);
    setTimeout(then, 50); // once the dialog has let go of the page
    return '';
  };
  const run = (raw: string): string | null => {
    const cmd = raw.trim().toLowerCase().replace(/\s+/g, ' ');
    if (cmd === 'help') return t.help;
    if (cmd === 'whoami') return t.whoami;
    if (cmd === 'projects' || cmd === 'ls') return projects.map((p) => `${p.n}  ${p.title.padEnd(14)} ${p.tagline}`).join('\n');
    if (cmd === 'skills') return toolkit.groups.map((g) => `${g.label}: ${g.items.map((i) => i.name).join(', ')}`).join('\n');
    if (cmd === 'contact') return connect.links.map((l) => l.text).join('\n');
    if (cmd === 'sudo hire anuska') return t.hire;
    if (cmd.startsWith('sudo')) return t.sudo;
    if (cmd === 'cat cipher' || cmd === 'cipher') return t.cipher;
    if (cmd === 'tour') return leave(startTour);
    if (cmd === 'exit') return leave(() => {});
    if (cmd === 'clear') return null;
    if (cmd === 'resume') {
      Object.assign(document.createElement('a'), { href: connect.resume.href, download: connect.resume.file }).click();
      return t.resume;
    }
    if (cmd.startsWith('cd ')) {
      const room = site.nav.find((l) => l.label.toLowerCase() === cmd.slice(3).replace(/^[/#~]+/, ''));
      return room ? leave(() => scrollToTarget(room.href)) : `${t.noRoom} ${site.nav.map((l) => l.label.toLowerCase()).join(', ')}`;
    }
    return `${raw.trim()}: ${t.unknown}`;
  };

  return (
    <Popup open={open} onClose={() => setOpen(false)} title={t.title} className="term">
      <div className="term__log" role="log">
        <p>{t.welcome}</p>
        {log.map((l, i) => (
          <div key={i}>
            <p><span>{t.prompt}</span> {l.cmd}</p>
            <pre>{l.out}</pre>
          </div>
        ))}
        <div ref={end} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const cmd = String(new FormData(form).get('cmd') ?? '');
          form.reset();
          if (!cmd.trim()) return;
          const out = run(cmd);
          setLog(out === null ? [] : [...log, { cmd, out }]);
        }}
      >
        <label><span>{t.prompt}</span><input name="cmd" aria-label={t.label} autoFocus autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={80} /></label>
      </form>
    </Popup>
  );
}
