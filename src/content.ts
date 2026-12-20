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
    { label: 'builder', note: 'Campus Bazaar · Pictora · BotShield', underlined: true },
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

// The Exhibition Hall. One frame per project, in this order down the hall.
// `image`: a screenshot in public/images/projects/ (16:10). Empty = a generated placeholder screen.
// `href`: where "View work" goes. Empty = no link shown.
// `hue`: the placeholder screen's colour, and the frame's glow.
export const projects = [
  {
    n: '01',
    title: 'Campus Bazaar',
    tagline: 'A verified-student marketplace for campus life.',
    description: 'Full-stack marketplace for buying, selling and renting on campus, with sign-up restricted to verified VIT email domains. Built on TanStack Start server functions and Supabase Postgres with row-level security, plus realtime chat and notifications across listings, rentals, notes and food.',
    stack: ['TanStack Start', 'React', 'TypeScript', 'Supabase', 'Tailwind CSS'],
    href: 'https://github.com/anuskaavinashsingh2025-ship-it/CampusBazaar',
    image: '/images/projects/campus-bazaar.webp',
    hue: '#f07a22',
  },
  {
    n: '02',
    title: 'BotShield',
    tagline: 'Not every visitor is human.',
    description: 'Web bot detection that pairs a deterministic finite-state transducer over navigation behaviour with an unsupervised Isolation Forest on 21 behavioural features. A weighted hybrid risk score drives a policy engine with sliding-window rate limiting, validated by 199 tests and a red-team bot simulator.',
    stack: ['Python', 'Flask', 'scikit-learn', 'SQLite'],
    href: 'https://github.com/anuskaavinashsingh2025-ship-it/botshield',
    image: '/images/projects/botshield.webp',
    hue: '#d0702e',
  },
  {
    n: '03',
    title: 'Pictora',
    tagline: 'Your memories, organised differently.',
    description: 'A Flutter media manager on top of the native photo library: a day-grouped masonry grid, on-device search, filters and sorting, and in-app video playback. A swipe-to-review flow with multi-step undo persists keep and delete decisions locally, so nothing is lost mid-review.',
    stack: ['Flutter', 'Dart', 'photo_manager', 'video_player'],
    href: 'https://github.com/anuskaavinashsingh2025-ship-it/pictoria',
    image: '/images/projects/pictoria.webp',
    hue: '#6c4ee0',
  },
  {
    n: '04',
    title: 'NetCascade',
    tagline: 'What happens when a network link fails?',
    description: 'Models a network as a NetworkX dependency graph of PCs, switches, routers and servers, then simulates device and link failures. Articulation-point and bridge analysis exposes single points of failure, and shortest-path reachability ranks every component by its impact on connected clients.',
    stack: ['Python', 'NetworkX', 'Flask', 'JavaScript', 'SVG'],
    href: 'https://github.com/anuskaavinashsingh2025-ship-it/NetCascade',
    image: '/images/projects/netcascade.webp',
    hue: '#2f7fd8',
  },
  {
    n: '05',
    title: 'PeakSense',
    tagline: 'Turning electricity forecasts into decisions.',
    // A blank line (\n\n) starts a new paragraph.
    description: 'PeakSense is an AI-powered electricity demand management platform. It uses Scikit-learn tree ensembles trained on Mumbai electricity demand, weather and calendar data to forecast load 15 minutes to 24 hours ahead, achieving 2.6–3.6% MAPE.\n\nBeyond forecasting, the platform combines SHAP-based explanations, peak demand detection, actionable recommendations, a notification centre and a what-if simulator through a 3D digital twin of the city.',
    stack: ['Python', 'FastAPI', 'Scikit-learn', 'Next.js', 'Three.js'],
    href: 'https://github.com/anuskaavinashsingh2025-ship-it/PeakSense',
    image: '/images/projects/peaksense.webp',
    hue: '#e0a21b',
  },
  {
    n: '06',
    title: 'CreditDNA',
    tagline: 'Looking beyond traditional credit scores.',
    description: 'A Flutter app for alternative credit scoring of individuals and MSMEs with thin credit files. Feature modules cover KYC, consent-based data sharing, GST, a psychometric assessment, the credit-score dashboard and a loan marketplace, built on Riverpod, go_router and Firebase Auth.',
    credit: 'A team project: I built the Flutter app.',
    stack: ['Flutter', 'Dart', 'Riverpod', 'go_router', 'Firebase'],
    href: 'https://github.com/anuskaavinashsingh2025-ship-it/crednest',
    image: '/images/projects/creditdna.webp',
    hue: '#2f7d4f',
  },
  {
    n: '07',
    title: 'Huntscape',
    tagline: 'A campus-wide cyber treasure hunt, on the web.',
    description: 'The event platform for WhiteHats Club’s Huntscape. Players get team dashboards, a Leaflet map of campus checkpoints and timed challenges with score decay; organisers verify arrivals on site, manage teams and read audit logs. Next.js server actions over Supabase Postgres, with hardened access rules.',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Leaflet', 'Tailwind CSS'],
    href: 'https://github.com/anuskaavinashsingh2025-ship-it/huntscape',
    image: '/images/projects/huntscape.webp',
    hue: '#18b8d6',
  },
];

export const exhibition = {
  title: { line1: 'The', line2: 'Exhibition' },
  intro: 'A collection of projects, experiments and ideas in motion.',
  viewWork: 'View project',
  beyond: {
    heading: 'Beyond the main gallery',
    sub: 'Smaller experiments, prototypes and explorations.',
    items: [
      { title: 'Smart History Search', line: 'A Chrome extension for semantic browsing-history search.' },
      { title: 'AlgoChef', line: 'A sorting and searching visualiser.' },
      { title: 'Health Assistant System', line: 'An Arduino-based health project.' },
      { title: 'Glovia', line: 'And other smaller experiments.' },
    ],
  },
};

// The Toolkit (the Studio). One deck of cards per group; the left-hand list switches decks.
// `icon`: a key in src/rooms/toolkit/icons.tsx. `projects`: titles from `projects` above (they link
// to the repo) or from exhibition.beyond (shown unlinked). `used` is what the back of the card says.
// Lines marked "check" are general: swap in something specific if you have it.
export const toolkit = {
  room: 'Room 03 — The Studio',
  title: { line1: 'The', line2: 'Toolkit' },
  intro: 'Technologies I use to build, ship and explore.',
  hint: { mouse: 'Click a card to turn it over', touch: 'Tap a card to turn it over' },
  usedLabel: 'What I use it for',
  projectsLabel: 'Where to find it',
  back: 'Turn back',
  groups: [
    {
      id: 'languages',
      label: 'Languages',
      items: [
        { name: 'Python', icon: 'python', category: 'Language', used: 'Machine learning, graph analysis and the backends behind them.', projects: ['BotShield', 'NetCascade', 'PeakSense'] },
        { name: 'Java', icon: 'java', category: 'Language', used: 'Where object-oriented programming clicked: classes, interfaces and data-structure practice.', projects: [] },
        { name: 'C', icon: 'c', category: 'Language', used: 'Where I learned what the computer actually does: memory, pointers and arrays by hand.', projects: [] },
        { name: 'SQL', icon: 'sql', category: 'Language', used: 'Schemas, queries and row-level security policies.', projects: ['Campus Bazaar', 'BotShield'] },
        { name: 'Dart', icon: 'dart', category: 'Language', used: 'Flutter apps, with Riverpod for state and go_router for navigation.', projects: ['Pictora', 'CreditDNA'] },
        { name: 'TypeScript', icon: 'typescript', category: 'Language', used: 'Typed full-stack web apps, from server functions to UI.', projects: ['Campus Bazaar', 'Huntscape'] },
      ],
    },
    {
      id: 'frontend',
      label: 'Frontend & Mobile',
      items: [
        { name: 'React', icon: 'react', category: 'Frontend', used: 'Component UIs with realtime data.', projects: ['Campus Bazaar'] },
        { name: 'Next.js', icon: 'nextjs', category: 'Frontend', used: 'Server actions, dashboards and a 3D city view.', projects: ['Huntscape', 'PeakSense'] },
        { name: 'Flutter', icon: 'flutter', category: 'Mobile', used: 'Cross-platform apps on top of native photo libraries and Firebase.', projects: ['Pictora', 'CreditDNA'] },
        { name: 'HTML', icon: 'html', category: 'Frontend', used: 'Semantic, accessible page structure.', projects: ['NetCascade', 'Smart History Search'] },
        { name: 'CSS', icon: 'css', category: 'Frontend', used: 'Layout and motion. This portfolio is hand-written CSS.', projects: ['Campus Bazaar', 'Huntscape'] },
      ],
    },
    {
      id: 'backend',
      label: 'Backend & Databases',
      items: [
        { name: 'Flask', icon: 'flask', category: 'Backend', used: 'Python web services and dashboards around models.', projects: ['BotShield', 'NetCascade'] },
        { name: 'FastAPI', icon: 'fastapi', category: 'Backend', used: 'Forecast, explanation and what-if endpoints.', projects: ['PeakSense'] },
        { name: 'Node.js', icon: 'node', category: 'Backend', used: 'The runtime and tooling under my TypeScript apps.', projects: ['Campus Bazaar', 'Huntscape'] },
        { name: 'Supabase', icon: 'supabase', category: 'Backend', used: 'Auth, Postgres, realtime and storage in one place.', projects: ['Campus Bazaar', 'Huntscape'] },
        { name: 'PostgreSQL', icon: 'postgres', category: 'Database', used: 'Relational data with row-level security.', projects: ['Campus Bazaar', 'Huntscape'] },
      ],
    },
    {
      id: 'tools',
      label: 'Tools',
      items: [
        { name: 'Git', icon: 'git', category: 'Tool', used: 'Version control on every project.', projects: [] },
        { name: 'GitHub', icon: 'github', category: 'Tool', used: 'Where my projects live, including team builds.', projects: ['CreditDNA', 'PeakSense'] },
        { name: 'VS Code', icon: 'vscode', category: 'Tool', used: 'My everyday editor.', projects: [] },
        { name: 'Android Studio', icon: 'androidstudio', category: 'Tool', used: 'Emulators and builds for Flutter apps.', projects: ['Pictora', 'CreditDNA'] },
        { name: 'Wireshark', icon: 'wireshark', category: 'Tool', used: 'Packet capture, display filters and HTTP vs HTTPS traffic. I taught it at my Inside the Traffic workshop.', projects: [] },
        { name: 'Arduino IDE', icon: 'arduino', category: 'Tool', used: 'Programming microcontrollers and sensors.', projects: ['Health Assistant System'] },
      ],
    },
    {
      id: 'concepts',
      label: 'Core Concepts',
      items: [
        { name: 'DSA', icon: 'dsa', category: 'Concept', used: 'Data structures and algorithms: sorting, searching, graphs.', projects: ['AlgoChef', 'NetCascade'] },
        { name: 'OOP', icon: 'oop', category: 'Concept', used: 'Classes, interfaces and composition in Java and Dart.', projects: ['CreditDNA'] },
        { name: 'DBMS', icon: 'dbms', category: 'Concept', used: 'Schema design, normalisation and access rules.', projects: ['Campus Bazaar'] },
        { name: 'Computer Networks', icon: 'networks', category: 'Concept', used: 'Topologies, routing and what breaks when a link fails.', projects: ['NetCascade'] },
        { name: 'Cybersecurity', icon: 'security', category: 'Fundamentals', used: 'Bot detection, access control and running a cyber treasure hunt.', projects: ['BotShield', 'Huntscape'] },
      ],
    },
  ],
};

// The Journey (the Corridor), oldest first. `photo`: a picture in public/images/journey/ (any shape;
// it's cropped to the polaroid). Empty = a drawn placeholder. `label` is handwritten on the polaroid.
export const journey = {
  room: 'Room 04 — The Corridor',
  title: { line1: 'The', line2: 'Journey' },
  intro: 'Key milestones, experiences and moments that shaped my path so far.',
  notes: { start: 'it starts here', top5: 'top five!', end: 'to be continued…', scroll: 'Scroll to travel' },
  open: 'Read more',
  close: 'Close',
  milestones: [
    { n: '01', role: 'Programme Representative', date: '2025 – 26', org: 'CSE (Cybersecurity), VIT Vellore', label: 'VIT Vellore', icon: 'voice', photo: '/images/journey/01-vit.webp', alt: 'The Dr. M.G.R. Block at VIT Vellore, with palm trees along the drive', description: 'Represented my programme, coordinated communication between students and faculty, and helped address student concerns.' },
    { n: '02', role: 'HR Intern', date: 'Sep 2025 – Jan 2026', org: 'Aarvasa', label: 'Aarvasa', icon: 'clipboard', photo: '/images/journey/02-aarvasa.webp', alt: 'An open notebook, a cup of coffee and a laptop on a sunlit desk', description: 'Coordinated work across departments, organised meetings, tracked tasks and follow-ups, and developed communication and team coordination skills.' },
    { n: '03', role: 'Student Coordinator & Host', date: '5–6 Sep 2026', org: 'WE Hack 5.0 · IEEE WIE VIT', label: 'WE Hack 5.0', icon: 'mic', photo: '/images/journey/03-wehack.webp', alt: 'Anuska speaking at a VIT podium during WE Hack 5.0', description: 'Helped coordinate and host a 36-hour hackathon, contributing to event planning, execution and participant engagement.' },
    { n: '04', role: 'Top 5 Team', date: '12–13 Sep 2026', org: 'HackBattle · IEEE Computer Society', label: 'HackBattle', icon: 'compass', photo: '/images/journey/04-hackbattle.webp', alt: 'Final pitches on stage at HackBattle’26, with team HackyChan on the list', stamp: 'TOP 5', description: 'Collaborated with Team HackyChan on a defence-oriented project focused on navigation and situational awareness. Our team secured a place among the top five.' },
    { n: '05', role: 'Website Developer & Event Organiser', date: '18 Sep 2026', org: 'Huntscape · WhiteHats Club', label: 'Huntscape', icon: 'map', photo: '/images/journey/05-huntscape.webp', alt: 'Participants at their laptops during Huntscape', description: 'Developed the event website and contributed to event organisation and participant engagement.' },
    { n: '06', role: 'Technical Intern', date: 'Sep – Oct 2026', org: 'LMX Lab', label: 'LMX Lab', icon: 'phone', photo: '/images/journey/06-lmx.webp', alt: 'An illustration of a laptop with Flutter code beside a phone app preview', description: 'Worked on a Flutter-based campus food ordering and management application, contributing to customer ordering, cart management, stall operations and order-management workflows.' },
    { n: '07', role: 'Workshop Host', date: '6 Dec 2026', org: 'Inside the Traffic · WhiteHats Club', label: 'Inside the Traffic', icon: 'packets', photo: '/images/journey/07-traffic.webp', alt: 'Anuska helping participants during the Inside the Traffic workshop', description: 'Hosted a beginner-friendly Wireshark workshop covering packet analysis, capture and display filters, and the differences between HTTP and HTTPS traffic.' },
  ],
};

// About (the Portrait Room): a collage up top, then a scrapbook spread.
export const about = {
  room: 'Room 05 — The Portrait Room',
  title: { line1: 'Beyond', line2: 'the', accent: 'Code' },
  sub: 'The curious mind, behind the projects.',
  portrait: { src: '/images/about-portrait.webp', alt: 'Anuska Singh smiling, in glasses, a polka-dot top with a black ribbon and a black skirt' },
  interests: {
    heading: 'A few things that make me, me…',
    items: [
      { label: 'Cycling', icon: 'cycle' },
      { label: 'Doom scrolling', icon: 'scroll', aside: '(research, obviously)' },
      { label: 'Music', icon: 'music' },
      { label: 'Travelling', icon: 'travel' },
      { label: 'Exploring new places and ideas', icon: 'explore' },
    ],
  },
  hello: 'Hello, I’m Anuska.',
  story: [
    'A Computer Science student specialising in Cybersecurity at VIT Vellore. I enjoy exploring ideas, experimenting with technology and turning things I learn into things I can actually build.',
    'I’m curious by nature, and I rarely stick to just one area. From software development and mobile apps to cybersecurity, AI and how things work behind the scenes, I enjoy the process of figuring things out.',
  ],
  // `mark` is highlighted, as if with a marker pen.
  belief: { before: 'I believe the best way to learn is to ', mark: 'get your hands dirty', after: ': make mistakes, experiment and build something along the way.' },
  traitsHeading: 'A little more about me',
  traits: [
    { title: 'Curious by default', line: 'I love exploring unfamiliar technologies and ideas.' },
    { title: 'A hands-on learner', line: 'I’d rather build a small experiment than just read about something.' },
    { title: 'A team person', line: 'Hackathons, workshops and team projects taught me to learn from the people around me.' },
    { title: 'Always exploring', line: 'There’s always something new I want to understand or try.' },
  ],
  nowHeading: 'Currently exploring',
  now: [
    'Web security and ethical hacking',
    'AI and intelligent applications',
    'Mobile development and product engineering',
    'Creative ways to combine technology with everyday problems',
  ],
  philosophyLabel: 'A little philosophy',
  philosophy: 'Stay curious. Keep experimenting. Make things that matter.',
  signature: '/images/signature.png',
};

// Connect (the Exit): the closing scene, a sunset over wireframe hills.
export const connect = {
  room: 'Room 06 — The Exit',
  title: { line1: 'Say', line2: 'Hello.' },
  lines: ['That’s the exhibition.', 'Let’s build something together?'],
  links: [
    { icon: 'mail', label: 'Email', text: 'anuskasingh.dara@gmail.com', href: 'mailto:anuskasingh.dara@gmail.com' },
    // Shown short; links to the full profile address from the resume.
    { icon: 'linkedin', label: 'LinkedIn', text: 'linkedin.com/in/anuska-singh', href: 'https://www.linkedin.com/in/anuska-singh-269a0136b' },
    { icon: 'github', label: 'GitHub', text: 'github.com/anuskaavinashsingh2025-ship-it', href: 'https://github.com/anuskaavinashsingh2025-ship-it' },
  ],
  resume: { label: 'Download Resume', href: '/Anuska_Singh_Resume.pdf', file: 'Anuska_Singh_Resume.pdf' },
  status: { label: 'Open to internship opportunities', href: 'mailto:anuskasingh.dara@gmail.com?subject=Internship%20opportunity' },
  footer: { top: 'Back to the entrance' },
  copy: { label: 'Copy email address', done: 'Copied!', failed: 'Couldn’t copy' },
  // A live clock in her time zone; the line under it changes at night.
  clock: { place: 'Vellore, India', zone: 'Asia/Kolkata', label: 'IST', awake: 'I usually reply within a day.', asleep: 'Probably asleep. I’ll reply in the morning.' },
  // The note opens the visitor's own email app with the message filled in; nothing is sent or stored by the site.
  note: {
    open: 'Write me a note',
    title: 'Leave a note',
    hint: 'This opens your email app with the note filled in.',
    name: 'Your name',
    message: 'Your message',
    send: 'Open in my email app',
    sent: 'Your email app should open with the note. If it didn’t, write to me at',
    close: 'Close',
    subject: 'Hello from your portfolio',
  },
};
