import { useEffect, useRef, useState } from 'react';
import { site } from '../content';
import { scrollToTarget } from '../lib/scroll';
import { stamp } from '../lib/visit';
import Ticket, { SoundButton } from './Ticket';

const DARK_ROOMS = ['#projects', '.beyond', '#connect'];

export default function Nav() {
  const [active, setActive] = useState(site.nav[0].href);
  const [dark, setDark] = useState(false);
  // Phones: the room list opens as a full-screen menu.
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    html.style.overflow = 'hidden';
    list.current?.querySelector('a')?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus();
    };
    addEventListener('keydown', key);
    return () => {
      html.style.overflow = '';
      removeEventListener('keydown', key);
    };
  }, [open]);

  // The room crossing the middle of the screen gets the dot.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: '-50% 0px -50% 0px' },
    );
    site.nav.forEach((l) => {
      const el = document.querySelector(l.href);
      if (el) io.observe(el);
    });
    // Light text while a dark room is behind the bar itself: watch only a thin strip at the top.
    const behind = new Set<Element>();
    const top = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? behind.add(e.target) : behind.delete(e.target)));
        setDark(behind.size > 0);
      },
      { rootMargin: '0px 0px -95% 0px' },
    );
    DARK_ROOMS.forEach((id) => {
      const el = document.querySelector(id);
      if (el) top.observe(el);
    });
    return () => {
      io.disconnect();
      top.disconnect();
    };
  }, []);

  // Stop in a room for a moment and it stamps your ticket; gliding past doesn't count.
  useEffect(() => {
    const id = setTimeout(() => stamp(active.slice(1)), 1500);
    return () => clearTimeout(id);
  }, [active]);

  const go = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setOpen(false);
    scrollToTarget(e.currentTarget.hash);
  };
  return (
    <header className="nav" data-dark={dark ? '' : undefined} data-open={open ? '' : undefined}>
      <a className="nav__logo" href="#home" onClick={go}>
        {site.name.toUpperCase()}
      </a>
      <div className="nav__tools">
        <SoundButton />
        <Ticket />
      </div>
      <nav aria-label="Rooms">
        <button ref={toggle} type="button" className="nav__toggle" aria-expanded={open} aria-controls="nav-rooms" onClick={() => setOpen((o) => !o)}>
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          <span className="nav__bars" aria-hidden="true" />
        </button>
        <ul id="nav-rooms" ref={list}>
          {site.nav.map((l, i) => (
            <li key={l.href} style={{ '--i': i } as React.CSSProperties}>
              <a href={l.href} onClick={go} aria-current={active === l.href ? 'location' : undefined}>
                <span className="nav__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
