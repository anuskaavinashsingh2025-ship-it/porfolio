import { useEffect, useState } from 'react';
import { site } from '../content';
import { scrollToTarget } from '../lib/scroll';

export default function Nav() {
  const [active, setActive] = useState(site.nav[0].href);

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
    return () => io.disconnect();
  }, []);

  const go = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    scrollToTarget(e.currentTarget.hash);
  };
  return (
    <header className="nav">
      <a className="nav__logo" href="#home" onClick={go}>
        {site.name.toUpperCase()}
      </a>
      <nav aria-label="Rooms">
        <ul>
          {site.nav.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={go} aria-current={active === l.href ? 'location' : undefined}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
