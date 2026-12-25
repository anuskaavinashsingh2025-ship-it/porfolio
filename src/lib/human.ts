// How the visitor has been moving, for the BotShield check. A toy: it stays in this tab and is never sent or stored.
type Point = { x: number; y: number };
const path: Point[] = [];
const curves: number[] = []; // how much longer each stretch of mouse path was than a straight line
const pauses: number[] = []; // ms between bursts of activity
let last = performance.now();
let touches = 0;
let faked = 0; // events made by a script, not a person

function beat(e: Event) {
  if (!e.isTrusted) faked++;
  const now = performance.now();
  if (now - last > 200) pauses.push(now - last);
  if (pauses.length > 60) pauses.shift();
  last = now;
}
addEventListener('pointermove', (e) => {
  beat(e);
  if (e.pointerType !== 'mouse') return void touches++;
  path.push({ x: e.clientX, y: e.clientY });
  if (path.length < 12) return;
  const length = path.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - path[i].x, p.y - path[i].y), 0);
  const straight = Math.hypot(path[11].x - path[0].x, path[11].y - path[0].y);
  if (straight > 20) curves.push(length / straight - 1);
  if (curves.length > 80) curves.shift();
  path.length = 0;
}, { passive: true });
for (const type of ['wheel', 'touchstart', 'keydown']) addEventListener(type, (e) => {
  beat(e);
  if (type === 'touchstart') touches++;
}, { passive: true });

// Where they stood longest in the hall.
const stays = new Map<string, number>();
let at: string | null = null;
let since = 0;
export function linger(name: string | null) {
  if (name === at) return;
  const now = performance.now();
  if (at) stays.set(at, (stays.get(at) ?? 0) + now - since);
  at = name;
  since = now;
}

export type Signals = { curve: number | null; rhythm: number | null; seconds: number; touch: boolean; faked: boolean; automated: boolean };
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;

export function signals(): Signals {
  const m = pauses.length > 3 ? mean(pauses) : 0;
  return {
    curve: curves.length > 2 ? mean(curves) : null,
    rhythm: m ? Math.sqrt(mean(pauses.map((p) => (p - m) ** 2))) / m : null, // 0 = a metronome
    seconds: Math.round(performance.now() / 1000),
    touch: touches > 0,
    faked: faked > 0,
    automated: navigator.webdriver === true,
  };
}
/** The exhibit they stood at longest, if it was long enough to mention. */
export function favourite(except: string) {
  const best = [...stays].filter(([k]) => k !== except).sort((a, b) => b[1] - a[1])[0];
  return best && best[1] > 2500 ? best[0] : null;
}

/** How human these signals look, 1–99. Hand-picked weights; the real BotShield uses 21 features and a trained model. */
export function humanity(s: Signals) {
  let v = 50;
  if (s.automated) v -= 45;
  if (s.faked) v -= 30;
  if (s.curve !== null) v += s.curve > 0.002 ? 20 : -20;
  if (s.rhythm !== null) v += s.rhythm > 0.3 ? 16 : -20;
  if (s.seconds > 15) v += 6;
  if (s.touch) v += 18;
  return Math.max(1, Math.min(99, v));
}
if (import.meta.env.DEV) {
  const person: Signals = { curve: 0.05, rhythm: 0.9, seconds: 60, touch: false, faked: false, automated: false };
  console.assert(humanity(person) > 80, 'human: a person passes');
  console.assert(humanity({ ...person, curve: null, rhythm: null, touch: true }) > 60, 'human: a phone passes');
  console.assert(humanity({ curve: 0, rhythm: 0.05, seconds: 5, touch: false, faked: true, automated: true }) < 10, 'human: a script fails');
}
