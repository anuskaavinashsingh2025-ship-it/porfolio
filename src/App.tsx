import { useEffect } from 'react';
import Nav from './components/Nav';
import Home from './rooms/Home';
import { startScroll } from './lib/scroll';

export default function App() {
  useEffect(() => startScroll(), []);
  return (
    <>
      <Nav />
      <main>
        <Home />
        {/* Next room. Replaced by the real Exhibition Hall in step 2. */}
        <section id="projects" className="next-room">
          <p className="hud">Room 02 · in progress</p>
          <h2 className="serif">The Exhibition</h2>
        </section>
      </main>
    </>
  );
}
