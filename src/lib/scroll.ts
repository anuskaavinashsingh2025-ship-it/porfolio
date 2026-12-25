// One requestAnimationFrame loop runs the whole page: Lenis smooths the scroll, then every
// room reads its own progress and writes styles directly. Nothing goes through React state
// while scrolling, so the page never re-renders mid-scroll.
import Lenis from 'lenis';

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Where v sits between a and b, clamped to 0–1. Every beat is written in this unit. */
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
export const smoothstep = (t: number) => t * t * (3 - 2 * t);

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

type Frame = (time: number) => void;
const subscribers = new Set<Frame>();
let lenis: Lenis | null = null;

export function startScroll() {
  if (!reducedMotion()) lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 });
  let raf = 0;
  const loop = (time: number) => {
    lenis?.raf(time);
    subscribers.forEach((fn) => fn(time));
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    lenis?.destroy();
    lenis = null;
  };
}

export function onFrame(fn: Frame) {
  subscribers.add(fn);
  return () => void subscribers.delete(fn);
}

/** Progress through a tall section whose child is position: sticky. 0 at pin, 1 at unpin. */
export function pinProgress(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight;
  return { p: clamp(-rect.top / Math.max(1, rect.height - vh)), rect, vh };
}

/** Run render(p) for one pinned section, only while it is on screen and its progress moved. */
export function drive(section: HTMLElement, render: (p: number) => void) {
  let last = -1;
  return onFrame(() => {
    const { p, rect, vh } = pinProgress(section);
    if (rect.bottom < 0 || rect.top > vh) return;
    if (Math.abs(p - last) < 0.00005) return;
    last = p;
    render(p);
  });
}

/** In-page links glide through Lenis instead of jumping. Takes a #hash or a page y. */
export function scrollToTarget(to: string | number, duration = 1.6) {
  const target = typeof to === 'number' ? to : document.querySelector<HTMLElement>(to);
  if (target === null) return;
  if (lenis) lenis.scrollTo(target, { duration });
  else if (typeof target === 'number') window.scrollTo({ top: target });
  else target.scrollIntoView();
}
