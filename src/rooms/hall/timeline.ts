// The walk through the hall, as scroll progress. Shared by the 3D scene and the labels.
// Stops: 0 = entrance, 1..N = the exhibits, N+1 = the far doorway.
// Each exhibit takes one unit of scroll: HOLD of it standing in front of the frame, the rest walking on.
export const INTRO = 0.7; // units spent walking from the entrance to the first frame
export const HOLD = 0.55;

export const units = (n: number) => INTRO + n;

/** `hold`: how far through the stop at an exhibit (0–1), or -1 while walking. */
export type Segment = { from: number; to: number; t: number; active: number; label: number; hold: number };

/** Where the walk is at progress p (0–1). `active` is the exhibit index the labels show, `label` its opacity. */
export function segment(p: number, n: number): Segment {
  const s = Math.max(0, Math.min(1, p)) * units(n);
  if (s < INTRO) {
    const t = s / INTRO;
    return { from: 0, to: 1, t, active: 0, label: Math.max(0, t * 2 - 1), hold: -1 };
  }
  const k = Math.min(s - INTRO, n - 1e-6);
  const i = Math.floor(k);
  const f = k - i;
  if (f < HOLD) return { from: i + 1, to: i + 1, t: 0, active: i, label: 1, hold: f / HOLD };
  const t = (f - HOLD) / (1 - HOLD);
  const last = i === n - 1;
  return { from: i + 1, to: i + 2, t, active: t < 0.5 || last ? i : i + 1, label: last ? Math.max(0, 1 - t * 2) : Math.abs(1 - t * 2), hold: -1 };
}

/** Progress at the middle of exhibit i's hold: where a dot click should land. */
export const holdCentre = (i: number, n: number) => (INTRO + i + HOLD / 2) / units(n);

// Self-check, runs once in dev: the walk starts at the entrance, holds on each frame, ends at the doorway.
if (import.meta.env.DEV) {
  const n = 7;
  console.assert(segment(0, n).from === 0, 'walk starts at the entrance');
  for (let i = 0; i < n; i++) {
    const s = segment(holdCentre(i, n), n);
    console.assert(s.from === i + 1 && s.to === i + 1 && s.active === i && s.label === 1, `holds on exhibit ${i}`);
  }
  console.assert(segment(1, n).to === n + 1, 'walk ends at the doorway');
}
