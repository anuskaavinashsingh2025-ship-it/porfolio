// Small sounds made in the browser (no audio files). Off until the visitor turns them on, every visit.
import { useSyncExternalStore } from 'react';

let ctx: AudioContext | null = null;
let noise: AudioBuffer;
let on = false;
const listeners = new Set<() => void>();
export const useSound = () => useSyncExternalStore((fn) => (listeners.add(fn), () => void listeners.delete(fn)), () => on);

export function toggleSound() {
  on = !on;
  if (on && !ctx) {
    ctx = new AudioContext();
    noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (on) void ctx!.resume().then(() => play('paper'));
  else void ctx?.suspend();
  listeners.forEach((fn) => fn());
}

/** A burst of filtered noise: footsteps, paper and stamps are all this, shaped differently. */
function burst(type: BiquadFilterType, freq: number, gain: number, length: number, delay = 0) {
  const t = ctx!.currentTime + delay;
  const src = new AudioBufferSourceNode(ctx!, { buffer: noise, playbackRate: 0.85 + Math.random() * 0.3 });
  const filter = new BiquadFilterNode(ctx!, { type, frequency: freq, Q: 0.8 });
  const vol = new GainNode(ctx!, { gain: 0 });
  vol.gain.setValueAtTime(0, t);
  vol.gain.linearRampToValueAtTime(gain, t + 0.006);
  vol.gain.exponentialRampToValueAtTime(0.0001, t + length);
  src.connect(filter).connect(vol).connect(ctx!.destination);
  src.start(t, Math.random() * 0.1, length);
}
function tone(freq: number, gain: number, length: number, delay = 0) {
  const t = ctx!.currentTime + delay;
  const osc = new OscillatorNode(ctx!, { frequency: freq });
  const vol = new GainNode(ctx!, { gain });
  vol.gain.setValueAtTime(gain, t);
  vol.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(vol).connect(ctx!.destination);
  osc.start(t);
  osc.stop(t + length);
}

export function play(what: 'step' | 'paper' | 'stamp' | 'found' | 'cut') {
  if (!on || !ctx) return;
  if (what === 'step') { burst('lowpass', 190, 0.5, 0.13); burst('bandpass', 1500, 0.03, 0.05, 0.015); }
  if (what === 'paper') { burst('highpass', 2600, 0.07, 0.16); burst('highpass', 3800, 0.05, 0.12, 0.09); }
  if (what === 'stamp') { burst('lowpass', 420, 0.7, 0.12); burst('bandpass', 900, 0.12, 0.05); }
  if (what === 'found') { tone(660, 0.07, 0.35); tone(990, 0.06, 0.5, 0.1); }
  if (what === 'cut') { tone(170, 0.09, 0.22); burst('bandpass', 1200, 0.1, 0.07); }
}
