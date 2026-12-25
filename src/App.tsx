import { useEffect } from 'react';
import Nav from './components/Nav';
import Terminal from './components/Terminal';
import Tour from './components/Tour';
import Home from './rooms/Home';
import Exhibition from './rooms/Exhibition';
import Toolkit from './rooms/Toolkit';
import Journey from './rooms/Journey';
import About from './rooms/About';
import Connect from './rooms/Connect';
import { startScroll } from './lib/scroll';

export default function App() {
  useEffect(() => startScroll(), []);
  return (
    <>
      <Nav />
      <main>
        <Home />
        <Exhibition />
        <Toolkit />
        <Journey />
        <About />
        <Connect />
      </main>
      <Tour />
      <Terminal />
    </>
  );
}
