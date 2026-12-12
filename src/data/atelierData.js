import githubActivity from './githubActivity.json';

export { githubActivity };

export const PROFILE = {
  name: 'Kaushal Maran',
  fullName: 'M Kaushal Maran',
  handle: '@kaushalboii',
  role: 'Founder & Lead Engineer · Wildarion Technologies',
  education: 'B.Tech IT · SIMATS Engineering College (CGPA 8.1)',
  location: 'Chennai & Vellore, India',
  email: 'kaushalmaranm@gmail.com',
  github: 'https://github.com/kaushalboii',
  linkedin: 'https://www.linkedin.com/in/kaushal-maran',
  playStore: 'https://play.google.com/store/apps/dev?id=6402688056588359844',
  appStore: 'https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286',
  wildarion: 'https://sarveshmsm15.github.io/WILDARION/',
  editions: {
    desk: '../',
    studio: '../studio/',
  },
};

export const ROTATING_PHRASES = [
  'shipped systems.',
  'user needs.',
  'crafted utility.',
];

export const ABOUT_PILLS = [
  'Founder · Wildarion',
  'iOS & macOS · Swift',
  '9 Play Store Apps',
  'WebGL & AI',
  'Chennai · Vellore',
];

export const TOOLKIT_KEYS = [
  { key: '1', id: 'swift', name: 'Swift', color: '#ffd9cc', group: 'Apple Native' },
  { key: '2', id: 'apple', name: 'Apple OS', color: '#e6e5e9', group: 'iOS & macOS' },
  { key: '3', id: 'kotlin', name: 'Kotlin', color: '#e3d4ff', group: 'Android Native' },
  { key: '4', id: 'androidstudio', name: 'Android Studio', color: '#cff3dc', group: 'Android IDE' },
  { key: '5', id: 'flutter', name: 'Flutter', color: '#cdeafa', group: 'Cross-Platform' },
  { key: '6', id: 'dart', name: 'Dart', color: '#d0e6fa', group: 'Cross-Platform' },
  { key: '7', id: 'python', name: 'Python', color: '#d6eed2', group: 'AI & Backend' },
  { key: '8', id: 'ts', name: 'TypeScript', color: '#cce0ff', group: 'Web Architecture' },
  { key: '9', id: 'js', name: 'JavaScript', color: '#faf0c2', group: 'Web Core' },
  { key: '0', id: 'html', name: 'HTML5', color: '#faddcf', group: 'Web Semantics' },
  { key: 'Q', id: 'css', name: 'CSS3', color: '#cfe4fa', group: 'Motion & Layout' },
  { key: 'W', id: 'c', name: 'C', color: '#d4dcfa', group: 'Systems' },
  { key: 'E', id: 'cpp', name: 'C++', color: '#cee1f7', group: 'Systems & DSA' },
  { key: 'R', id: 'cs', name: 'C#', color: '#dfd2f9', group: 'OOP & Engine' },
  { key: 'T', id: 'java', name: 'Java', color: '#fae4c8', group: 'JVM & Android' },
  { key: 'Y', id: 'react', name: 'React', color: '#c7f0f9', group: 'UI Libraries' },
  { key: 'U', id: 'nextjs', name: 'Next.js', color: '#e4e4e2', group: 'Fullstack Web' },
  { key: 'I', id: 'threejs', name: 'Three.js', color: '#ece8df', group: 'Real-Time 3D' },
  { key: 'O', id: 'tailwind', name: 'Tailwind', color: '#cef0fb', group: 'Utility CSS' },
  { key: 'P', id: 'nodejs', name: 'Node.js', color: '#d1edd0', group: 'Runtime' },
  { key: 'A', id: 'express', name: 'Express', color: '#e6e6e3', group: 'Backend API' },
  { key: 'S', id: 'fastapi', name: 'FastAPI', color: '#cbeee8', group: 'Python APIs' },
  { key: 'D', id: 'postgres', name: 'PostgreSQL', color: '#cfe0f0', group: 'Relational DB' },
  { key: 'F', id: 'mysql', name: 'MySQL', color: '#cce8ee', group: 'Relational DB' },
  { key: 'G', id: 'mongodb', name: 'MongoDB', color: '#d4edd6', group: 'Document DB' },
  { key: 'H', id: 'redis', name: 'Redis', color: '#f9d4d1', group: 'Cache & Pub/Sub' },
  { key: 'J', id: 'firebase', name: 'Firebase', color: '#faebc2', group: 'Realtime & Auth' },
  { key: 'K', id: 'docker', name: 'Docker', color: '#cfe9fa', group: 'Containers' },
  { key: 'L', id: 'bash', name: 'Bash', color: '#d6ebd9', group: 'Shell & Scripts' },
  { key: 'Z', id: 'git', name: 'Git', color: '#fad8cf', group: 'Version Control' },
  { key: 'X', id: 'github', name: 'GitHub', color: '#e5e3ec', group: 'OSS & Actions' },
  { key: 'C', id: 'figma', name: 'Figma', color: '#ebd4f7', group: 'Product Design' },
  { key: 'V', id: 'blender', name: 'Blender', color: '#faddc2', group: '3D Modeling' },
];

export const SELECTED_WORKS = [
  {
    id: 'cleanmac',
    title: 'CleanYourMac Keyboard',
    subtitle: 'Native macOS Swift utility to lock keyboard & Touch Bar inputs while cleaning',
    oneliner: 'Zero-latency hardware input shield built natively on CGEventTap and AppKit.',
    year: '2025',
    yearExtra: ' · Open Source',
    tags: ['Swift', 'AppKit', 'CGEventTap', '19★ GitHub'],
    icon: './apps/cleanmac-icon.webp',
    iconClass: 'lg-hcapp',
    heroImage: './apps/cleanmac-keyboard-app.jpg',
    secondaryImage: './apps/cleanmac-web-hero.jpg',
    cardVariant: 'macos-duo',
    summary:
      'A menu-bar macOS application solving physical hardware cleaning friction with global CGEventTap event interception',
    soon: false,
    meta: {
      role: 'Sole Author & Systems Architect',
      team: 'Open Source · Universal Binary',
      duration: 'Production Release (v2)',
      toolkit: 'Swift, AppKit, CoreGraphics, CGEventTap',
    },
    links: [
      { label: 'Official Website', url: 'https://kaushalboii.github.io/CleanYourMacKeyboard/' },
      { label: 'GitHub Repository', url: 'https://github.com/kaushalboii/CleanYourMacKeyboard' },
    ],
    caseStudy: {
      overviewLead:
        'CleanYourMac Keyboard transforms macOS keyboard cleaning from accidental shortcut chaos into a one-click system lock with deterministic unlock safety.',
      kpis: [
        { value: '19', suffix: '★', label: 'GitHub stars' },
        { value: '0', suffix: 'ms', label: 'Input intercept lag' },
        { value: '100', suffix: '%', label: 'Native Swift / AppKit' },
      ],
      problemTitle: 'Wiping a modern Mac wakes it up and triggers unintended commands.',
      problemBody:
        'On Apple Silicon MacBooks, pressing any key powers on the machine immediately. Wiping down switches, media keys, or the Touch Bar launches Spotlight, adjusts volume, or edits open files. Existing utilities relied on heavyweight Electron wrappers or unreliable Accessibility polling.',
      architectureNote:
        'Using low-level CoreGraphics CGEventTap session hooks paired with a lightweight NSStatusItem menu-bar HUD keeps idle RAM near zero while intercepting media, function, and modifier events safely.',
      decisions: [
        {
          tag: 'Decision 01',
          heading: 'Hardware-level CGEventTap over polling',
          body: 'Registered an active CoreGraphics event tap inside a clean AppKit lifecycle so keyDown, keyUp, and flagsChanged events drop before reaching focused windows.',
        },
        {
          tag: 'Decision 02',
          heading: 'Deterministic fail-safe unlock pattern',
          body: 'Paired menu-bar unlock with a timed auto-release countdown and HUD status ring so users can never accidentally strand their own workstation.',
        },
        {
          tag: 'Decision 03',
          heading: 'Universal macOS binary & zero dependencies',
          body: 'Shipped natively for both Apple Silicon and Intel Macs without third-party daemons or background network permissions.',
        },
      ],
      reflection:
        'Designing system utilities taught me that restrain matters as much as power: when an interface lives in the menu bar for ten seconds a week, predictable state feedback builds immediate user trust.',
    },
  },
  {
    id: 'mydiary',
    title: 'MyDiary',
    subtitle: 'Editorial 3D memory shelf with physics page turns and encrypted local vault',
    oneliner: 'A tactile Three.js walnut bookshelf paired with IndexedDB sync and client-side AES-256-GCM.',
    year: '2026',
    yearExtra: ' · Live Platform',
    tags: ['Next.js 16', 'Three.js', 'AES-256 Vault', '7★ GitHub'],
    icon: './apps/mydiary-icon.png',
    iconClass: 'lg-clapp',
    heroImage: './apps/mydiary-preview.png',
    cardVariant: 'spatial-frame',
    summary:
      'Editorial 3D physical memory library resting on a procedural walnut shelf with physics page turns',
    soon: false,
    meta: {
      role: 'Creator & Frontend Architect',
      team: 'Personal Flagship · Wildarion',
      duration: '2025 — 2026',
      toolkit: 'Next.js 16, React 19, Three.js, IndexedDB, WebCrypto',
    },
    links: [
      { label: 'Launch MyDiary Live', url: 'https://kaushalboii.github.io/MyDiary/' },
      { label: 'GitHub Repository', url: 'https://github.com/kaushalboii/MyDiary' },
    ],
    caseStudy: {
      overviewLead:
        'MyDiary brings physical bookbinding warmth to private digital journaling by uniting a real-time Three.js walnut shelf with zero-knowledge WebCrypto encryption.',
      kpis: [
        { value: '256', suffix: '-bit', label: 'AES-GCM encryption' },
        { value: '60', suffix: 'fps', label: 'FlipBook page physics' },
        { value: '7', suffix: '★', label: 'Open source stars' },
      ],
      problemTitle: 'Digital journals feel clinical, while cloud notes trade away privacy.',
      problemBody:
        'Most web journaling apps look like generic database tables and upload plaintext reflections to external servers. MyDiary explores how spatial warmth and cryptography can coexist offline in the browser.',
      architectureNote:
        'Every entry is sealed client-side via WebCrypto PBKDF2 + AES-256-GCM and stored in IndexedDB, rendering dynamically onto procedurally textured book spines and turning pages inside Three.js.',
      decisions: [
        {
          tag: 'Decision 01',
          heading: 'Procedural walnut grain & paper shaders',
          body: 'Replaced heavy static cubemaps with lightweight procedural surface lighting and warm paper roughness so initial load stays fast.',
        },
        {
          tag: 'Decision 02',
          heading: 'Zero-server IndexedDB persistence',
          body: 'Designed local-first vault snapshots with portable encrypted export bundles so memories stay strictly on the author’s device.',
        },
        {
          tag: 'Decision 03',
          heading: 'Readable typography over 3D gimmickry',
          body: 'Separated spatial shelf navigation from a distraction-free editorial writing sheet with smooth camera easing.',
        },
      ],
      reflection:
        'Balancing Three.js tactile delight with calm writing ergonomics reinforced how strongly lighting and page pacing affect emotional comfort.',
    },
  },
  {
    id: 'legal-suite',
    title: 'Indian Legal Suite',
    subtitle: 'Nine live Android apps led by offline sub-10ms SQLite FTS5 statute search',
    oneliner: 'Constitution of India, BNS/BNSS/BSA 2023, CPC 1908, POSH, Police Act & Vellore Ads on Google Play.',
    year: '2025',
    yearExtra: ' · 9 Play Apps',
    tags: ['Kotlin', 'SQLite FTS5', 'Jetpack Compose', 'Google Play'],
    icon: './apps/constitution-icon.webp',
    iconClass: 'lg-clapp',
    heroImage: './apps/constitution-screen-1.jpg',
    secondaryImages: [
      './apps/bns-screen-1.jpg',
      './apps/cpc-screen-1.jpg',
      './apps/velloreads-screen-1.jpg',
    ],
    cardVariant: 'android-trio',
    summary:
      'Nine live Kotlin applications on Google Play delivering instant offline statute indexing & regional discovery',
    soon: false,
    meta: {
      role: 'Verified Google Play Developer',
      team: 'Solo Android Architect',
      duration: '2024 — 2026',
      toolkit: 'Kotlin, Jetpack Compose, SQLite FTS5, Room DB, Material 3',
    },
    links: [
      { label: 'Google Play Console (9 Apps)', url: 'https://play.google.com/store/apps/dev?id=6402688056588359844' },
      { label: 'Constitution of India App', url: 'https://play.google.com/store/apps/details?id=com.kaushal.constitutionindia&hl=en' },
      { label: 'BNS Pocket Reference', url: 'https://play.google.com/store/apps/details?id=com.bns.pocketreference&hl=en' },
    ],
    caseStudy: {
      overviewLead:
        'Across 9 live Google Play releases, this Android suite makes India’s Constitution and 2023 criminal law reforms (BNS, BNSS, BSA) searchable offline inside courtrooms and classrooms.',
      kpis: [
        { value: '9', suffix: '', label: 'Live Play Store apps' },
        { value: '10', suffix: 'ms', label: 'Offline FTS5 search' },
        { value: '395', suffix: '+', label: 'Indexed Articles & Acts' },
      ],
      problemTitle: 'Advocates and students need instant statutory lookup where connectivity drops.',
      problemBody:
        'Following India’s 2023 transition from IPC, CrPC, and Evidence Act to BNS, BNSS, and BSA, legal practitioners needed side-by-side legacy mapping without ad-heavy PDF viewers or network lag.',
      architectureNote:
        'Pre-populated Room SQLite FTS5 virtual tables index section titles, statutory clauses, amendments, and legacy IPC-to-BNS cross-references directly in the APK for deterministic sub-10ms query times.',
      decisions: [
        {
          tag: 'Decision 01',
          heading: 'SQLite FTS5 prefix tokenizers',
          body: 'Indexed every statutory article and schedule offline so partial keyword and section-number lookups return highlighted snippets instantly.',
        },
        {
          tag: 'Decision 02',
          heading: 'IPC ↔ BNS / CrPC ↔ BNSS cross-mapping',
          body: 'Added structured section equivalence tables inside the BNS/BNSS/BSA suite so practitioners can bridge old citations to 2023 statutes in one tap.',
        },
        {
          tag: 'Decision 03',
          heading: 'Material 3 adaptive reading ergonomics',
          body: 'Designed bilingual toggles, clean typographic hierarchy, bookmark persistence, and low-glare reading themes tailored for long study sessions.',
        },
      ],
      reflection:
        'Publishing and maintaining 9 Play Store apps honed real-world discipline around Play Console compliance, schema migrations, APK size budgets, and zero-crash offline reliability.',
    },
  },
  {
    id: 'apple-suite',
    title: 'ZenLife & Viana iOS',
    subtitle: 'Three live Apple App Store releases spanning 432 Hz DSP acoustics, IoT & commerce',
    oneliner: 'Production iOS applications built with SwiftUI, AVAudioEngine, Combine WebSockets & CoreData.',
    year: '2025',
    yearExtra: ' · App Store',
    tags: ['SwiftUI', 'AVAudioEngine', 'Combine', '3 iOS Apps'],
    icon: './apps/zenlife-icon.webp',
    iconClass: 'lg-hcapp',
    heroImage: './apps/zenlife-screen-1.jpg',
    secondaryImages: [
      './apps/viana360-screen-1.jpg',
      './apps/vianabuy-screen-2.jpg',
    ],
    cardVariant: 'ios-trio',
    summary:
      'Three production Apple App Store apps spanning 432 Hz acoustic synthesis, IoT telemetry & commerce',
    soon: false,
    meta: {
      role: 'iOS Systems Architect',
      team: 'Wildarion · Apple Ecosystem',
      duration: '2024 — 2025',
      toolkit: 'Swift, SwiftUI, AVAudioEngine, Combine, CoreData',
    },
    links: [
      { label: 'ZenLife on App Store', url: 'https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286' },
      { label: 'Viana 360 on App Store', url: 'https://apps.apple.com/in/app/viana-360/id6760163659' },
      { label: 'Viana Buy on App Store', url: 'https://apps.apple.com/in/app/viana-buy/id6772468488' },
    ],
    caseStudy: {
      overviewLead:
        'ZenLife, Viana 360, and Viana Buy demonstrate full-spectrum iOS engineering—from real-time 432 Hz Solfeggio DSP synthesis to low-latency WebSocket telemetry and mobile commerce.',
      kpis: [
        { value: '3', suffix: '', label: 'Live App Store releases' },
        { value: '432', suffix: 'Hz', label: 'AVAudioEngine DSP' },
        { value: '360', suffix: '°', label: 'Live IoT diagnostics' },
      ],
      problemTitle: 'Each iOS vertical demanded bespoke real-time responsiveness.',
      problemBody:
        'Wellness audio fails if loops click or drain battery; industrial IoT dashboards fail if telemetry drops frames; mobile storefronts lose conversion if cart state flickers.',
      architectureNote:
        'Architected clean AVAudioEngine node graphs in ZenLife with CoreData mood logs, Combine streaming pipelines for Viana 360 machine alerts, and offline-resilient REST cart persistence for Viana Buy.',
      decisions: [
        {
          tag: 'Decision 01',
          heading: 'Gapless AVAudioEngine mixing',
          body: 'Generated harmonic 432 Hz and layered ambience buses directly in CoreAudio/AVAudioEngine for smooth fades without audible buffer seams.',
        },
        {
          tag: 'Decision 02',
          heading: 'Backpressure-safe Combine streams in Viana 360',
          body: 'Throttled high-frequency IoT WebSocket telemetry updates so gauge charts animate fluidly without stalling main-thread gestures.',
        },
        {
          tag: 'Decision 03',
          heading: 'Fast everyday checkout flow in Viana Buy',
          body: 'Streamlined category filtering, local cart persistence, and optimistic UI updates across SwiftUI and Flutter ecosystems.',
        },
      ],
      reflection:
        'Shipping across App Store Review taught precision in privacy manifests, background audio session lifecycles, and responsive native gesture choreography.',
    },
  },
  {
    id: 'wildarion-labs',
    title: 'Wildarion Neural Labs',
    subtitle: 'Next-wave PyTorch DCGAN, voice systems & real-time collaborative workspaces',
    oneliner: 'Ongoing R&D at Wildarion Technologies combining computer vision, spatial interfaces & agentic tools.',
    year: '2026',
    yearExtra: ' · Upcoming',
    tags: ['PyTorch DCGAN', 'Computer Vision', 'WebGL'],
    icon: './apps/codeshift-icon.svg',
    iconClass: 'lg-clapp',
    heroImage: './apps/comicgan-screen-1.jpg',
    cardVariant: 'mos',
    summary:
      'Exploring PyTorch DCGAN panel synthesis, EDITH Swift voice pipelines & spatial developer tools',
    soon: true,
    meta: {
      role: 'Founder & Lead Engineer',
      team: 'Wildarion Technologies',
      duration: 'In Progress',
      toolkit: 'PyTorch, OpenCV, FastAPI, Swift, WebGL',
    },
    links: [
      { label: 'Visit Wildarion Technologies', url: 'https://sarveshmsm15.github.io/WILDARION/' },
      { label: 'Computer Vision Repo', url: 'https://github.com/kaushalboii/COMPUTER-VISION' },
    ],
  },
];

export const PLAYGROUND_ITEMS = [
  {
    id: 'pg-codeshift',
    title: 'CodeShift',
    tag: 'Monaco · AES-GCM · 7★',
    description: 'Zero-login encrypted collaborative code rooms with live peer cursors and LZW sharing.',
    image: './apps/codeshift-preview.svg',
    url: 'https://kaushalboii.github.io/codeshift/',
    accent: '#9b7be6',
    bg: '#141418',
    dark: true,
  },
  {
    id: 'pg-radar',
    title: 'India News Radar',
    tag: 'Live Geospatial SVG · 7★',
    description: 'Real-time breaking news correlation plotted across an interactive vector map of India.',
    image: './apps/radar-preview.jpg',
    url: 'https://kaushalboii.github.io/Live-news-updated-India/',
    accent: '#eb5e28',
    bg: '#0d121d',
    dark: true,
  },
  {
    id: 'pg-km61',
    title: 'KM—61 Mechanical Desk',
    tag: 'Three.js · Interactive Keyboard',
    description: 'Interactive 3D mechanical keyboard workspace edition of kaushals-deck with tactile switches.',
    image: './apps/cleanmac-web-hero.jpg',
    url: 'https://kaushalboii.github.io/kaushals-deck/',
    accent: '#2c5b86',
    bg: '#f2efe8',
    dark: false,
  },
  {
    id: 'pg-studio',
    title: 'Kaushal Studio Edition',
    tag: 'Three.js Ring · GitHub Live Sync',
    description: '3D category ring gallery, 33-key interactive ./skills.sh board, and live contribution heatmap.',
    image: './apps/mydiary-preview.png',
    url: 'https://kaushalboii.github.io/kaushals-deck/studio/',
    accent: '#674785',
    bg: '#faf7f1',
    dark: false,
  },
];

export const EXPERIENCE_ROWS = [
  { company: 'Wildarion Technologies', role: 'Founder & Lead Engineer', period: '2025 — 2026', url: 'https://sarveshmsm15.github.io/WILDARION/' },
  { company: 'Redback IT Solutions', role: 'Mobile App Development Intern', period: '2025', url: 'https://github.com/kaushalboii' },
  { company: 'Apple App Store', role: '3 Live iOS Apps (ZenLife, Viana 360, Viana Buy)', period: '2024 — 2025', url: 'https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286' },
  { company: 'Google Play Console', role: '9 Live Android Legal & Regional Apps', period: '2024 — 2026', url: 'https://play.google.com/store/apps/dev?id=6402688056588359844' },
  { company: 'SIMATS Engineering College', role: 'B.Tech Information Technology (8.1 CGPA)', period: '2022 — 2026', url: null },
];

export const RESUME_HIGHLIGHTS = [
  {
    heading: 'Core Focus',
    items: [
      'Native Apple Development: Swift, SwiftUI, AppKit, CGEventTap, AVAudioEngine, Combine, CoreData',
      'Native Android Development: Kotlin, Jetpack Compose, Material 3, Room DB, SQLite FTS5',
      'Web, 3D & Backend: React 19, Next.js 16, Three.js, TypeScript, FastAPI, Node.js, PostgreSQL, Docker',
    ],
  },
  {
    heading: 'Published Software',
    items: [
      'CleanYourMacKeyboard (19★ GitHub): Native macOS Swift menu-bar keyboard lock utility',
      'Apple App Store (3 Live): ZenLife (432 Hz acoustics), Viana 360 (IoT telemetry), Viana Buy (commerce)',
      'Google Play Store (9 Live): Constitution of India, BNS, BNSS, BSA, CPC, POSH, Police Act, Election 2026, Vellore Ads',
      'Flagship Web Platforms: MyDiary (3D FlipBook + AES-256), CodeShift (Encrypted Monaco), India News Radar',
    ],
  },
];
