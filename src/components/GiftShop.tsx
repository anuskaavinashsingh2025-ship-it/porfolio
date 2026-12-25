import { useEffect, useRef, useState } from 'react';
import { connect, extras } from '../content';
import { download, pictureFonts } from '../lib/picture';
import { play } from '../lib/sound';
import Popup from './Popup';

const t = extras.shop;
type G = CanvasRenderingContext2D;
type Gift = { name: string; file: string; w: number; h: number; draw: (g: G) => void };

const text = (g: G, font: string, color: string, words: string, x: number, y: number) => {
  g.font = font;
  g.fillStyle = color;
  g.fillText(words, x, y);
};
const star = (g: G, x: number, y: number, r: number, color: string) => {
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const d = i % 2 ? r * 0.22 : r;
    g.lineTo(x + Math.sin(a) * d, y - Math.cos(a) * d);
  }
  g.fill();
};
const stamp = (g: G, x: number, y: number, size: number, color: string) => {
  g.save();
  g.translate(x, y);
  g.rotate(-0.12);
  g.strokeStyle = color;
  g.lineWidth = size * 0.07;
  g.strokeRect(-size * 2.35, -size * 1.45, size * 4.7, size * 2.9);
  g.textAlign = 'center';
  text(g, `400 ${size}px Anton`, color, 'VERIFIED', 0, -size * 0.12);
  text(g, `400 ${size}px Anton`, color, 'HUMAN', 0, size * 1.1);
  g.restore();
};

const GIFTS: Gift[] = [
  { name: 'Stay curious', file: 'wallpaper-stay-curious', w: 1080, h: 2340, draw(g) {
    g.fillStyle = '#efe4d2';
    g.fillRect(0, 0, 1080, 2340);
    g.fillStyle = '#e2531b';
    g.beginPath(); g.arc(760, 1010, 300, 0, Math.PI * 2); g.fill();
    text(g, '400 420px Anton', '#1f1410', 'STAY', 70, 1500);
    text(g, 'italic 400 300px Newsreader', '#e2531b', 'curious.', 60, 1780);
    g.fillStyle = '#5b3a8e';
    g.beginPath(); g.moveTo(0, 2130);
    for (let x = 0; x <= 1080; x += 60) g.lineTo(x, 2130 + ((x / 60) % 2 ? 22 : -14) + ((x * 7) % 19));
    g.lineTo(1080, 2340); g.lineTo(0, 2340); g.fill();
    star(g, 170, 900, 60, '#1f1410');
  } },
  { name: 'Night hills', file: 'wallpaper-night-hills', w: 1080, h: 2340, draw(g) {
    const sky = g.createLinearGradient(0, 0, 0, 1500);
    ['#05060f', '#161a3d', '#5c1a37', '#e2531b'].forEach((c, i) => sky.addColorStop(i / 3, c));
    g.fillStyle = sky;
    g.fillRect(0, 0, 1080, 2340);
    for (let i = 0; i < 90; i++) { // scattered by a fixed recipe, so preview and download match
      g.fillStyle = `rgb(255 255 255 / ${0.25 + ((i * 37) % 60) / 100})`;
      g.beginPath(); g.arc((i * 397) % 1080, (i * 211) % 950, 1.5 + (i % 3), 0, Math.PI * 2); g.fill();
    }
    for (let row = 0; row < 26; row++) {
      const near = row / 25;
      g.beginPath();
      g.moveTo(-10, 2350);
      for (let x = -10; x <= 1090; x += 10) {
        g.lineTo(x, 1420 + near ** 1.6 * 900 - (70 + 90 * near) * (Math.sin(x * (0.009 - near * 0.005) + row * 0.55) + 0.5 * Math.sin(x * 0.013 + row * 0.9)));
      }
      g.lineTo(1090, 2350);
      g.fillStyle = `rgb(${60 - 45 * near} ${22 - 12 * near} ${52 - 24 * near})`;
      g.fill();
      g.strokeStyle = `rgb(255 ${150 - 40 * near} ${110 + 60 * near} / 0.75)`;
      g.lineWidth = 2 + near * 2;
      g.stroke();
    }
  } },
  { name: 'Verified human', file: 'wallpaper-verified-human', w: 1080, h: 2340, draw(g) {
    g.fillStyle = '#2c1a4a';
    g.fillRect(0, 0, 1080, 2340);
    const code = 'CIPHER';
    for (let r = 0; r < 34; r++) for (let c = 0; c < 15; c++) {
      const hot = (r * 15 + c) % 41 === 0;
      text(g, '500 44px "JetBrains Mono"', hot ? '#f2c667' : 'rgb(246 234 217 / 0.13)', code[(r * 5 + c * 7) % 6], 48 + c * 68, 90 + r * 69);
    }
    stamp(g, 540, 1240, 170, '#f07a42');
  } },
  { name: 'Verified human sticker', file: 'sticker-verified-human', w: 900, h: 600, draw(g) {
    g.save(); g.translate(450, 300); g.rotate(-0.12); g.fillStyle = '#fbf0de'; g.fillRect(-385, -235, 770, 470); g.restore();
    stamp(g, 450, 300, 142, '#2f7d4f');
  } },
  { name: 'Unplug a router sticker', file: 'sticker-unplug', w: 900, h: 600, draw(g) {
    g.translate(450, 300);
    g.rotate(-0.06);
    g.fillStyle = '#f2c667';
    g.beginPath();
    for (let i = 0; i <= 10; i++) g.lineTo(-410 + (i % 2) * 18, -150 + i * 30);
    for (let i = 10; i >= 0; i--) g.lineTo(410 - (i % 2) * 18, -150 + i * 30);
    g.fill();
    g.textAlign = 'center';
    text(g, '600 118px Caveat', '#2a1a12', 'go on,', 0, -20);
    text(g, '600 118px Caveat', '#2a1a12', 'unplug a router', 0, 90);
  } },
  { name: 'Feel sticker', file: 'sticker-feel', w: 900, h: 600, draw(g) {
    g.fillStyle = '#e2531b';
    g.beginPath(); g.ellipse(450, 300, 420, 270, 0, 0, Math.PI * 2); g.fill();
    g.textAlign = 'center';
    text(g, '400 92px Anton', '#fbf0de', 'THINGS YOU CAN', 450, 275);
    text(g, 'italic 400 190px Newsreader', '#1f1410', 'feel.', 450, 430);
    star(g, 700, 140, 48, '#fbf0de');
  } },
];

function paint(gift: Gift, canvas: HTMLCanvasElement, scale: number) {
  canvas.width = gift.w * scale;
  canvas.height = gift.h * scale;
  const g = canvas.getContext('2d')!;
  g.scale(scale, scale);
  gift.draw(g);
}

export default function GiftShop() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="connect__btn" onClick={() => setOpen(true)}><span>{t.open}</span></button>
      <Popup open={open} onClose={() => setOpen(false)} title={t.title} hint={t.hint} className="shop"><Shelf /></Popup>
    </>
  );
}

function Shelf() {
  const [said, setSaid] = useState('');
  const take = async (gift: Gift) => {
    try {
      play('stamp');
      await pictureFonts();
      const full = document.createElement('canvas');
      paint(gift, full, 1);
      await download(full, `${gift.file}.png`);
      setSaid(`${gift.name}: ${t.taken}`);
    } catch {
      setSaid(extras.pictureFailed);
    }
  };
  return (
    <>
      <ul className="shop__shelf">
        {GIFTS.map((gift) => (
          <li key={gift.file} data-tall={gift.h > gift.w ? '' : undefined}>
            <button type="button" onClick={() => take(gift)} aria-label={`${t.take} ${gift.name}`}>
              <Preview gift={gift} />
              <span>{gift.name}</span>
              <small>{t.price}</small>
            </button>
          </li>
        ))}
      </ul>
      <p className="net__status" role="status">{said}</p>
      <div className="net__row"><a href={connect.resume.href} download={connect.resume.file}>{t.resume} ↓</a></div>
    </>
  );
}

function Preview({ gift }: { gift: Gift }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let gone = false;
    pictureFonts().finally(() => !gone && canvas.current && paint(gift, canvas.current, 0.35));
    return () => { gone = true; };
  }, [gift]);
  return <canvas ref={canvas} width={gift.w * 0.35} height={gift.h * 0.35} aria-hidden="true" />;
}
