import { useRef, useState } from 'react';
import { extras } from '../content';

// Drop a recording into src/audio/ named after the project (botshield.m4a, campus-bazaar.mp3) and its button appears.
const files = import.meta.glob<string>('../audio/*.{m4a,mp3}', { eager: true, query: '?url', import: 'default' });
const byName = new Map(Object.entries(files).map(([path, url]) => [path.split('/').pop()!.replace(/\.\w+$/, ''), url]));

export default function AudioGuide({ title }: { title: string }) {
  const src = byName.get(title.toLowerCase().replace(/\s+/g, '-'));
  const audio = useRef<HTMLAudioElement>(null);
  const [on, setOn] = useState(false);
  if (!src) return null;
  return (
    <>
      <audio ref={audio} src={src} preload="none" onPlay={() => setOn(true)} onPause={() => setOn(false)} />
      <button type="button" className="hall__view" aria-pressed={on} onClick={() => (on ? audio.current!.pause() : void audio.current!.play().catch(() => setOn(false)))}>
        {on ? extras.audio.stop : extras.audio.play}
      </button>
    </>
  );
}
