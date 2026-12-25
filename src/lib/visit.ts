// The visitor's ticket: which rooms they have stood in and which hidden letters they have found.
// Kept in this browser only (localStorage); nothing is sent anywhere.
import { useSyncExternalStore } from 'react';
import { hunt } from '../content';
import { play } from './sound';

type Visit = { rooms: string[]; letters: string[]; news: string };
const KEY = 'anuska-ticket';
const known = new Set(hunt.rooms.map((r) => r.id));

function load(): Visit {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    const clean = (x: unknown) => (Array.isArray(x) ? [...new Set(x)].filter((id) => known.has(id)) : []);
    return { rooms: clean(v.rooms), letters: clean(v.letters), news: '' };
  } catch {
    return { rooms: [], letters: [], news: '' }; // private mode or bad data: a fresh ticket
  }
}

let visit = load();
const listeners = new Set<() => void>();
function set(next: Visit) {
  visit = next;
  try {
    localStorage.setItem(KEY, JSON.stringify({ rooms: visit.rooms, letters: visit.letters }));
  } catch { /* storage blocked: the ticket lasts until the page closes */ }
  listeners.forEach((fn) => fn());
}

export const useVisit = () => useSyncExternalStore((fn) => (listeners.add(fn), () => void listeners.delete(fn)), () => visit);

/** Punch the ticket for a room. */
export function stamp(id: string) {
  const room = hunt.rooms.find((r) => r.id === id);
  if (!room || visit.rooms.includes(id)) return;
  play('stamp');
  set({ ...visit, rooms: [...visit.rooms, id], news: `${hunt.stamped} ${room.name}` });
}

/** Keep a hidden letter. */
export function find(id: string) {
  const room = hunt.rooms.find((r) => r.id === id);
  if (!room || visit.letters.includes(id)) return;
  play('found');
  const letters = [...visit.letters, id];
  set({ ...visit, letters, news: letters.length === hunt.rooms.length ? hunt.solvedNews : `${hunt.foundNews} ${room.letter}` });
}
