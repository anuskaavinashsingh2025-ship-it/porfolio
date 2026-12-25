import { clamp, lerp, onFrame, reducedMotion } from '../../lib/scroll';

// Rolling sunset hills as a wireframe: rows of terrain seen in perspective, painted far to near
// so each nearer ridge hides the ones behind it. Each row is filled (fog far away, plum up close)
// and its crest is stroked with a light that is orange under the sun and violet at the edges.

const ROWS = 64;
const NEAR = 0.45; // close enough that a near hill's face is always covered in lines
const GRID = 0.32; // spacing of the cross lines, in ground units
const FAR = 15;

/** Terrain height at a point of the ground. `z` already includes the slow drift towards the viewer. */
const height = (x: number, z: number) =>
  0.5 +
  0.45 * Math.sin(x * 0.42 + z * 0.33) +
  0.3 * Math.sin(x * 0.9 - z * 0.6 + 1.7) +
  0.15 * Math.sin(x * 2.1 + z * 1.3 + 0.4) +
  0.35 * Math.sin(x * 0.17 - z * 0.21 + 2);

const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(' ')})`;

export function drawHills(canvas: HTMLCanvasElement, section: HTMLElement) {
  const ctx = canvas.getContext('2d')!;
  const still = reducedMotion();
  let W = 0;
  let H = 0;
  let stroke: CanvasGradient;
  let fog = [0, 0, 0];
  let ground = [0, 0, 0];
  let horizonAt = 0.58;
  let ys = new Float32Array(0);

  const resize = () => {
    const dpr = Math.min(devicePixelRatio, 1.5);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(canvas);
    horizonAt = parseFloat(css.getPropertyValue('--horizon')) || 0.58;
    const sun = parseFloat(css.getPropertyValue('--sun-x')) || 0.55;
    stroke = ctx.createLinearGradient(0, 0, W, 0);
    // The hour's colours, set per sky in the CSS as "r g b".
    const rgb = (name: string) => css.getPropertyValue(name).trim();
    fog = rgb('--hill-fog').split(' ').map(Number);
    ground = rgb('--hill-ground').split(' ').map(Number);
    stroke.addColorStop(0, `rgb(${rgb('--hill-edge')})`);
    stroke.addColorStop(clamp(sun - 0.28), `rgb(${rgb('--hill-mid')})`);
    stroke.addColorStop(sun, `rgb(${rgb('--hill-hot')})`);
    stroke.addColorStop(clamp(sun + 0.3), `rgb(${rgb('--hill-mid')})`);
    stroke.addColorStop(1, `rgb(${rgb('--hill-edge')})`);
    draw(0, 1, 0);
  };

  /** t: seconds of drift, p: how far the room has arrived (0..1), px: pointer, -1..1. */
  const draw = (t: number, p: number, px: number) => {
    const horizon = H * horizonAt;
    const K = Math.max(W, H * 1.2) * 0.32; // focal length, so phones and wide screens see similar hills
    const camH = 1.85 + (1 - p) * 0.9; // the camera settles down onto the hills as the room arrives
    const camX = px * 0.35;
    const flow = t * 0.12;
    const step = W > 900 ? 7 : 5;
    ctx.clearRect(0, 0, W, H);
    // Every row's crest first, so each row only has to paint the strip down to the row in front of it
    // (painting each one to the bottom of the canvas cost ~60 full-screen fills a frame).
    const cols = Math.ceil((W + 2 * step) / step) + 1;
    if (ys.length !== ROWS * cols) ys = new Float32Array(ROWS * cols);
    for (let i = 0; i < ROWS; i++) {
      const d = NEAR * Math.pow(FAR / NEAR, i / (ROWS - 1));
      for (let c = 0; c < cols; c++) {
        const x = ((c * step - step - W / 2) / K) * d + camX;
        ys[i * cols + c] = horizon + (K * (camH - height(x, d + flow))) / d;
      }
    }
    for (let i = ROWS - 1; i >= 0; i--) {
      const f = i / (ROWS - 1); // 0 near, 1 far
      const d = NEAR * Math.pow(FAR / NEAR, f);
      const row = i * cols;
      if (ys[row] > H && ys[row + cols - 1] > H && ys[row + (cols >> 1)] > H) continue; // below the screen
      // The strip: this crest on top, then back along the lower of this crest and the next row's.
      ctx.beginPath();
      for (let c = 0; c < cols; c++) ctx.lineTo(c * step - step, ys[row + c]);
      for (let c = cols - 1; c >= 0; c--) ctx.lineTo(c * step - step, i === 0 ? H + 2 : Math.max(ys[row + c], ys[row - cols + c]) + 1);
      ctx.closePath();
      ctx.fillStyle = mix(ground, fog, Math.pow(f, 0.7));
      ctx.fill();
      // A faint shimmer runs back through the rows.
      const shimmer = still ? 0 : 0.18 * Math.sin(t * 1.3 - f * 9);
      ctx.globalAlpha = clamp((1 - f) * 0.75 + 0.12 + shimmer, 0.05, 1);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lerp(1.4, 0.7, f);
      ctx.beginPath();
      for (let c = 0; c < cols; c++) ctx.lineTo(c * step - step, ys[row + c]);
      ctx.stroke();
      // Cross lines: join this row to the next one back at fixed ground positions, so the rows read
      // as a grid. Skip a link where this row's crest hides it (the far point sits below this row).
      if (i < ROWS - 1) {
        const back = NEAR * Math.pow(FAR / NEAR, (i + 1) / (ROWS - 1));
        const span = (W / 2 / K) * back + 1;
        ctx.beginPath();
        for (let g = Math.ceil((camX - span) / GRID) * GRID; g <= camX + span; g += GRID) {
          const sxNear = W / 2 + (K * (g - camX)) / d;
          const sxFar = W / 2 + (K * (g - camX)) / back;
          const yNear = horizon + (K * (camH - height(g, d + flow))) / d;
          const yFar = horizon + (K * (camH - height(g, back + flow))) / back;
          if (yFar > yNear) continue;
          ctx.moveTo(sxNear, yNear);
          ctx.lineTo(sxFar, yFar);
        }
        ctx.globalAlpha *= 0.55;
        ctx.lineWidth *= 0.8;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  if (still) return () => ro.disconnect();

  const ptr = { x: 0, tx: 0 };
  const move = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') ptr.tx = (e.clientX / innerWidth) * 2 - 1;
  };
  addEventListener('pointermove', move);
  const t0 = performance.now();
  const stop = onFrame(() => {
    const r = section.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    ptr.x = lerp(ptr.x, ptr.tx, 0.04);
    draw((performance.now() - t0) / 1000, clamp(1 - r.top / innerHeight), ptr.x);
  });
  return () => {
    ro.disconnect();
    stop();
    removeEventListener('pointermove', move);
  };
}
