// The walk through the hall, as scroll progress. Shared by the 3D scene and the labels.
// Stops: 0 = entrance, 1..N = the exhibits, N+1 = the far doorway.
// Each exhibit takes one unit of scroll: HOLD of it standing in front of the frame, the rest walking on.
export const INTRO = 0.7; // units spent walking from the entrance to the first frame
export const HOLD = 0.55;

export const OUTRO = 0.5; // extra units for the walk out through the doorway

export const units = (n: number) => INTRO + n + OUTRO;

/** `hold`: how far through the stop at an exhibit (0–1), or -1 while walking. `out`: how far the doorway's light fills the view. */
export type Segment = { from: number; to: number; t: number; active: number; label: number; hold: number; out: number };

/** Where the walk is at progress p (0–1). `active` is the exhibit index the labels show, `label` its opacity. */
export function segment(p: number, n: number): Segment {
  const s = Math.max(0, Math.min(1, p)) * units(n);
  if (s < INTRO) {
    const t = s / INTRO;
    return { from: 0, to: 1, t, active: 0, label: Math.max(0, t * 2 - 1), hold: -1, out: 0 };
  }
  const k = s - INTRO;
  const i = Math.min(Math.floor(k), n - 1);
  const f = k - i;
  if (f < HOLD) return { from: i + 1, to: i + 1, t: 0, active: i, label: 1, hold: f / HOLD, out: 0 };
  const last = i === n - 1;
  const t = Math.min(1, (f - HOLD) / ((last ? 1 + OUTRO : 1) - HOLD));
  return { from: i + 1, to: i + 2, t, active: t < 0.5 || last ? i : i + 1, label: last ? Math.max(0, 1 - t * 2) : Math.abs(1 - t * 2), hold: -1, out: last ? Math.max(0, (t - 0.62) / 0.38) : 0 };
}

/** Progress at the middle of exhibit i's hold: where a dot click should land. */
export const holdCentre = (i: number, n: number) => (INTRO + i + HOLD / 2) / units(n);

/** The page y where exhibit i is on show. */
export function exhibitY(i: number, n: number) {
  const el = document.querySelector<HTMLElement>('#projects')!;
  return el.getBoundingClientRect().top + scrollY + holdCentre(i, n) * (el.offsetHeight - innerHeight);
}

// Self-check, runs once in dev: the walk starts at the entrance, holds on each frame, ends at the doorway.
if (import.meta.env.DEV) {
  const n = 7;
  console.assert(segment(0, n).from === 0, 'walk starts at the entrance');
  for (let i = 0; i < n; i++) {
    const s = segment(holdCentre(i, n), n);
    console.assert(s.from === i + 1 && s.to === i + 1 && s.active === i && s.label === 1, `holds on exhibit ${i}`);
  }
  console.assert(segment(1, n).to === n + 1 && segment(1, n).out > 0.999, 'walk ends through the doorway');
}
