// Every word on the site lives here. Edit this file to change the text; the rooms only read it.

export const site = {
  name: 'Anuska',
  fullName: 'Anuska Singh',
  nav: [
    { label: 'Home', href: '#home' },
    { label: 'Projects', href: '#projects' },
    { label: 'Toolkit', href: '#toolkit' },
    { label: 'Journey', href: '#journey' },
    { label: 'About', href: '#about' },
    { label: 'Connect', href: '#connect' },
  ],
};

export const home = {
  // Each entry is one line; the last word, in `serif`, is set in orange italic.
  headline: { lines: ['I build', 'things you can'], serif: 'feel.' },
  sub: ['Software Engineer in the making', 'CSE (Cybersecurity) @ VIT Vellore'],
  // `note` appears on hover; `underlined` roles show their pen line at rest, as in the reference.
  roles: [
    { label: 'developer', note: 'Flutter · Next.js · Python', underlined: true },
    { label: 'builder', note: 'Campus Bazaar · Pictoria · BotShield', underlined: true },
    { label: 'organiser', note: 'WE Hack 5.0 · Huntscape', underlined: false },
    { label: 'explorer', note: 'Cybersecurity · ML · drones', underlined: true },
  ],
  scrollCue: { label: 'Scroll', href: '#projects' },
  portrait: {
    src: '/images/portrait.webp', // cut-out, transparent background, 1302×1208
    alt: 'Anuska Singh smiling, in glasses and a blue floral shirt, arms crossed',
  },
  // Magazine-cover details around the name.
  cover: {
    caption: 'Vol. 01 — The Maker',
    spine: 'Designing · Building · Exploring',
    signature: '/images/signature.png', // from her own handwriting, background removed
  },
  // The scan annotation, one line each: the cybersecurity nod. `running` shows while the line travels.
  scan: { lines: ['SUBJECT: ANUSKA', 'STATUS: VERIFIED HUMAN'], running: 'SCAN: RUNNING', done: 'SCAN: COMPLETE' },
};

export const projects = [
  {
    n: '01',
    title: 'Campus Bazaar',
    line: 'A student marketplace to buy, sell, rent and request campus essentials.',
    stack: ['Next.js', 'TypeScript', 'Supabase'],
    href: 'https://github.com/anuskaavinashsingh2025-ship-it/CampusBazaar',
  },
  {
    n: '02',
    title: 'Pictoria',
    line: 'A mobile gallery for photos and video, with albums and device media handling.',
    stack: ['Flutter', 'Dart'],
    href: 'https://github.com/anuskaavinashsingh2025-ship-it/pictoria',
  },
  {
    n: '03',
    title: 'BotShield',
    line: 'Tells human visitors from bots by modelling how they move through a site.',
    stack: ['Python', 'Flask', 'ML'],
    href: 'https://github.com/anuskaavinashsingh2025-ship-it/botshield',
  },
  {
    n: '04',
    title: 'Huntscape',
    line: 'The event website for WhiteHats Club’s Huntscape.',
    stack: ['Web'],
    href: '', // TODO: add the live link
  },
];
