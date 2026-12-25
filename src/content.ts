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
// `short`: the description on phones, where the full one doesn't fit.
// `href`: the code, for "View code". Empty = no link shown. `demo` (optional): the live site, for "Live demo".
// `hue`: the colour the hall's light turns when you reach it.
// `note`: your handwritten line on the label. `credit` (optional): who did what on a team project.
// `phones` (phone apps): stands them up as two phones. Each is one screen's [left, top, right, bottom] in the picture, in px.
export const projects = [
  {
    n: '01',
    title: 'Campus Bazaar',
    tagline: 'A verified-student marketplace for campus life.',
    short: 'Students buy, sell and rent on campus, with sign-up limited to verified VIT emails. Includes realtime chat and notifications.',
    description: 'Full-stack marketplace for buying, selling and renting on campus, with sign-up restricted to verified VIT email domains. Built on TanStack Start server functions and Supabase Postgres with row-level security, plus realtime chat and notifications across listings, rentals, notes and food.',
    stack: ['TanStack Start', 'React', 'TypeScript', 'Supabase', 'Tailwind CSS'],
    note: 'no strangers, only VITians',
    href: 'https://github.com/anuskaavinashsingh2025-ship-it/CampusBazaar',
    demo: 'https://campusbaazaaar.netlify.app/',
    image: '/images/projects/campus-bazaar.webp',
    hue: '#f07a22',
  },
  {
    n: '02',
    title: 'BotShield',
    tagline: 'Not every visitor is human.',
    short: 'Spots bots from how they browse, using 21 behavioural features and a hybrid risk score. Checked by 199 tests and a bot simulator.',
    description: 'Web bot detection that pairs a deterministic finite-state transducer over navigation behaviour with an unsupervised Isolation Forest on 21 behavioural features. A weighted hybrid risk score drives a policy engine with sliding-window rate limiting, validated by 199 tests and a red-team bot simulator.',
    stack: ['Python', 'Flask', 'scikit-learn', 'SQLite'],
    note: 'yes, I built the bots that attack it',
    href: 'https://github.com/anuskaavinashsingh2025-ship-it/botshield',
    image: '/images/projects/botshield.webp',
    hue: '#e2413a',
    play: 'bot', // its mini game, in src/games/ ('net' is in src/rooms/hall/NetDemo.tsx)
  },
  {
    n: '03',
    title: 'Pictora',
    tagline: 'Your memories, organised differently.',
    short: 'A Flutter gallery with on-device search, filters and swipe-to-review, with multi-step undo so nothing is lost.',
    description: 'A Flutter media manager on top of the native photo library: a day-grouped masonry grid, on-device search, filters and sorting, and in-app video playback. A swipe-to-review flow with multi-step undo persists keep and delete decisions locally, so nothing is lost mid-review.',
    stack: ['Flutter', 'Dart', 'photo_manager', 'video_player'],
    note: 'undo, for when your thumb is too fast',
    href: 'https://github.com/anuskaavinashsingh2025-ship-it/pictoria',
    image: '/images/projects/pictoria.webp',
    hue: '#7d52e8',
    play: 'swipe',
    phones: [[337, 53, 748, 947], [844, 53, 1251, 944]],
  },
  {
    n: '04',
    title: 'NetCascade',
    tagline: 'What happens when a network link fails?',
    short: 'Simulates device and link failures, finds single points of failure and ranks each component by its impact.',
    description: 'Models a network as a NetworkX dependency graph of PCs, switches, routers and servers, then simulates device and link failures. Articulation-point and bridge analysis exposes single points of failure, and shortest-path reachability ranks every component by its impact on connected clients.',
    stack: ['Python', 'NetworkX', 'Flask', 'JavaScript', 'SVG'],
    note: 'go on, unplug a router',
    href: 'https://github.com/anuskaavinashsingh2025-ship-it/NetCascade',
    image: '/images/projects/netcascade.webp',
    hue: '#2f7fd8',
    play: 'net',
  },
  {
    n: '05',
    title: 'PeakSense',
    tagline: 'Turning electricity forecasts into decisions.',
    short: 'Forecasts Mumbai’s electricity demand up to 24 hours ahead at 2.6–3.6% MAPE, with a 3D city for what-if tests.',
    // A blank line (\n\n) starts a new paragraph.
    description: 'PeakSense is an AI-powered electricity demand management platform. It uses Scikit-learn tree ensembles trained on Mumbai electricity demand, weather and calendar data to forecast load 15 minutes to 24 hours ahead, achieving 2.6–3.6% MAPE.\n\nBeyond forecasting, the platform combines SHAP-based explanations, peak demand detection, actionable recommendations, a notification centre and a what-if simulator through a 3D digital twin of the city.',
    credit: 'A team project: my teammate trained the model, I built the rest.',
    stack: ['Python', 'FastAPI', 'Scikit-learn', 'Next.js', 'Three.js'],
    note: 'yes, that’s a whole city in 3D',
    href: 'https://github.com/anuskaavinashsingh2025-ship-it/PeakSense',
    image: '/images/projects/peaksense.webp',
    hue: '#e0a21b',
  },
  {
    n: '06',
    title: 'CreditDNA',
    tagline: 'Looking beyond traditional credit scores.',
    short: 'Alternative credit scoring for people and small businesses with thin credit files, from KYC to a loan marketplace.',
    description: 'A Flutter app for alternative credit scoring of individuals and MSMEs with thin credit files. Feature modules cover KYC, consent-based data sharing, GST, a psychometric assessment, the credit-score dashboard and a loan marketplace, built on Riverpod, go_router and Firebase Auth.',
    credit: 'A team project: I built the Flutter app.',
    stack: ['Flutter', 'Dart', 'Riverpod', 'go_router', 'Firebase'],
    note: 'for people the usual scores overlook',
    href: 'https://github.com/anuskaavinashsingh2025-ship-it/crednest',
    image: '/images/projects/creditdna.webp',
    hue: '#35a866',
    phones: [[342, 77, 743, 948], [868, 76, 1261, 932]],
  },
  {
    n: '07',
    title: 'Huntscape',
    tagline: 'A campus-wide cyber treasure hunt, on the web.',
    short: 'The platform for WhiteHats Club’s hunt: team dashboards, a live campus map and timed challenges.',
    description: 'The event platform for WhiteHats Club’s Huntscape. Players get team dashboards, a Leaflet map of campus checkpoints and timed challenges with score decay; organisers verify arrivals on site, manage teams and read audit logs. Next.js server actions over Supabase Postgres, with hardened access rules.',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Leaflet', 'Tailwind CSS'],
    note: 'treasure hunt, but make it cyber',
    href: 'https://github.com/anuskaavinashsingh2025-ship-it/huntscape',
    image: '/images/projects/huntscape.webp',
    hue: '#18b8d6',
  },
];

export const exhibition = {
  title: { line1: 'The', line2: 'Exhibition' },
  intro: 'A collection of projects, experiments and ideas in motion.',
  viewCode: 'View code',
  viewDemo: 'Live demo',
  // NetCascade's playable miniature.
  demo: {
    open: 'Unplug a router',
    title: 'Go on, break it',
    hint: 'A pocket version of NetCascade. Tap any device or cable to make it fail, then see who loses the server.',
    isUp: 'working',
    isDown: 'failed',
    allUp: 'Everything is online. Suspiciously peaceful.',
    survived: 'Something is down, but every computer still found a way through.',
    lost: 'computers lost the server.',
    weak: 'Show weak points',
    repair: 'Repair everything',
    close: 'Close',
  },
  beyond: {
    heading: 'Beyond the main gallery',
    sub: 'Smaller experiments, prototypes and explorations.',
    items: [
      // `sketch`: a drawing in src/rooms/hall/sketches.tsx. `href` (optional): its code.
      { title: 'Smart History Search', line: 'A Chrome extension for semantic browsing-history search.', sketch: 'history' },
      { title: 'AlgoChef', line: 'A sorting and searching visualiser.', sketch: 'sort' },
      { title: 'Health Assistant System', line: 'An Arduino-based health project.', sketch: 'health' },
      { title: 'Defence Equipment Management', line: 'A Java and Oracle desktop app that tracks equipment and its maintenance.', sketch: 'shield', href: 'https://github.com/anuskaavinashsingh2025-ship-it/DefenceEquipmentManagement' },
      { title: 'Glovia', line: 'And other smaller experiments.', sketch: 'spark' },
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

// The entry ticket and the treasure hunt. Each room is stamped when you stop in it and hides one letter.
export const hunt = {
  stub: 'Ticket',
  open: 'Open your ticket, rooms visited',
  kicker: 'Admit one · Vol. 01',
  title: 'Your ticket to the exhibition',
  intro: 'Every room you visit gets a stamp. Six letters are hidden along the way, one in each room. Find them all and I’ll leave you a note here.',
  solvedIntro: 'All six letters found. It spells cipher, of course.',
  stamped: 'Stamped:',
  foundNews: 'You found a letter:',
  solvedNews: 'You found all six. Open your ticket!',
  hidden: 'Something is hidden here',
  found: 'letter found',
  verified: 'Verified human',
  reward: 'You looked closer than most people do, and that’s half of cybersecurity. Come say hello and tell me the word. I’d love to know who solved it. — Anuska',
  save: 'Save my ticket',
  close: 'Close',
  sound: { on: 'Sound on', off: 'Sound off' },
  rooms: [
    { id: 'home', name: 'The Entrance', letter: 'C', hint: 'Let the scan finish, then check my sleeve.' },
    { id: 'projects', name: 'The Exhibition', letter: 'I', hint: 'Read the label where bots are not welcome.' },
    { id: 'toolkit', name: 'The Studio', letter: 'P', hint: 'Turn over the shark among the tools.' },
    { id: 'journey', name: 'The Corridor', letter: 'H', hint: 'Open the story with a stamp on it.' },
    { id: 'about', name: 'The Portrait Room', letter: 'E', hint: 'I signed something. Look beside it.' },
    { id: 'connect', name: 'The Exit', letter: 'R', hint: 'Check what time it is for me.' },
  ],
};

// The playful extras: tour, bot check, photo swipe, packet game, lights, terminal, gift shop, audio guide, guestbook.
export const extras = {
  close: 'Close',
  pictureFailed: 'Your browser couldn’t make the picture.',
  tour: {
    open: 'Got 60 seconds? Take the tour',
    label: 'Guided tour',
    next: 'Next',
    end: 'End tour',
    // `at`: a project's title, or a room's #id. The last stop offers the resume.
    stops: [
      { at: 'BotShield', say: 'BotShield tells bots from people by how they browse. 21 features, 199 tests.' },
      { at: 'NetCascade', say: 'NetCascade shows what breaks when part of a network fails.' },
      { at: 'PeakSense', say: 'PeakSense forecasts Mumbai’s electricity demand. My teammate trained the model, I built the rest.' },
      { at: '#toolkit', say: 'What I build with: Python, Flutter, TypeScript, and more in the deck.' },
      { at: '#connect', say: 'I’m open to internships. My resume is right here.' },
    ],
  },
  bot: {
    open: 'Am I a bot?',
    title: 'Let’s check you',
    hint: 'While you were walking around, this page noticed how you move.',
    human: 'human. Welcome in.',
    robot: 'human. Suspicious. Wiggle the mouse and try again.',
    rows: { hand: 'Your hand', rhythm: 'Your rhythm', time: 'Time here', browser: 'Your browser' },
    says: { touch: 'fingers, on a touchscreen', curvy: 'curved paths, like a person', straight: 'ruler-straight lines', uneven: 'uneven pauses, like a person', even: 'steady as a metronome', unknown: 'not enough to tell yet', script: 'driven by a script', person: 'driven by someone' },
    stayed: 'You stood longest at',
    small: 'A toy with a few hand-picked rules. The real BotShield uses 21 features and a trained model. Nothing here was sent or saved.',
  },
  swipe: {
    open: 'Try the swipe',
    title: 'Keep or delete?',
    hint: 'Pictora’s swipe-to-review, with photos from my journey. Right keeps, left deletes.',
    keep: 'Keep',
    delete: 'Delete',
    undo: 'Undo',
    kept: 'kept',
    deleted: 'deleted',
    end: 'Don’t worry, I have backups.',
  },
  packets: {
    open: 'Catch the packet',
    title: 'Catch the packet',
    hint: 'One packet in each round is up to something. Tap it.',
    round: 'Round',
    right: 'Caught it.',
    wrong: 'Not that one.',
    next: 'Next',
    again: 'Play again',
    perfect: 'Perfect. You could have run the workshop.',
    close: 'Wireshark would still like you.',
    // `bad`: which packet is the odd one, counting from 0. The names and addresses are made up.
    rounds: [
      { bad: 2, why: 'HTTP travels as plain text, so anyone on the same Wi-Fi can read that password. HTTPS encrypts it.', packets: [['TLSv1.3', 'Application Data (encrypted)'], ['DNS', 'Standard query A library.example'], ['HTTP', 'POST /login  user=riya&password=mango123'], ['TCP', '443 → 51122 [ACK]']] },
      { bad: 1, why: 'Read the name from the right: it belongs to verify-login.example, not the college. Phishing sites hide behind familiar words.', packets: [['DNS', 'Standard query A mail.college.example'], ['DNS', 'Standard query A college.verify-login.example'], ['DNS', 'Standard query A cdn.college.example'], ['NTP', 'NTP Version 4, client']] },
      { bad: 3, why: 'Two devices claim the router’s address. That is how ARP spoofing slips someone in between you and the internet.', packets: [['ARP', 'Who has 192.168.1.1? Tell 192.168.1.24'], ['ARP', '192.168.1.1 is at 02:00:00:00:00:01'], ['ICMP', 'Echo (ping) request to 192.168.1.1'], ['ARP', '192.168.1.1 is at 02:00:00:00:00:66 (duplicate use detected)']] },
      { bad: 0, why: 'One machine knocking on many ports in a fraction of a second is a port scan: someone looking for an open door.', packets: [['TCP', '[SYN] to ports 21, 22, 23, 25, 80, 445 in 0.2 s'], ['TCP', '51144 → 443 [SYN]'], ['TCP', '443 → 51144 [SYN, ACK]'], ['TLSv1.3', 'Client Hello']] },
    ] as { bad: number; why: string; packets: [string, string][] }[],
  },
  lights: { off: 'Lights off', on: 'Lights on' },
  terminal: {
    open: 'Open the terminal',
    title: 'anuska@exhibition',
    label: 'Command',
    prompt: 'visitor:~$',
    welcome: 'You found the back door. Type help.',
    help: 'whoami     who runs this place\nprojects   what is on show\nskills     the toolkit\ncontact    say hello\nresume     download my resume\ncd <room>  walk somewhere, like cd toolkit\ntour       the 60-second version\nclear      wipe the screen\nexit       leave quietly\n\nThere may be others.',
    whoami: 'Anuska Singh. CSE (Cybersecurity) at VIT Vellore. Builds things you can feel.',
    resume: 'Downloading. Good choice.',
    hire: 'Permission granted. Opening negotiations at anuskasingh.dara@gmail.com',
    sudo: 'Nice try. This incident will be reported.',
    cipher: 'Six rooms, six letters. Check the hints on your ticket.',
    noRoom: 'No such room. Try:',
    unknown: 'command not found. Try help.',
  },
  shop: {
    open: 'Gift shop',
    title: 'Exit through the gift shop',
    hint: 'Three phone wallpapers and three stickers. Tap one to take it home.',
    take: 'Download',
    taken: 'yours now.',
    price: 'Free',
    resume: 'My resume, the best souvenir',
  },
  audio: { play: 'Hear me explain it', stop: 'Stop' },
  guestbook: {
    open: 'Guestbook',
    title: 'Pin a note',
    hint: 'Leave a few words for the wall. I read each one before it goes up.',
    name: 'Your name',
    message: 'Your note',
    send: 'Pin it',
    sent: 'Pinned! It will show once I’ve read it.',
    error: 'That didn’t go through. Please try again in a minute.',
    bot: 'BotShield isn’t sure about you. Look around a little and try again.',
    empty: 'The wall is empty. Be the first.',
    loading: 'Fetching the notes…',
    offline: 'I couldn’t load the notes just now.',
  },
};
