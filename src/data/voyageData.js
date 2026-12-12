import githubActivity from './githubActivity.json';

export { githubActivity };

export const PROFILE = {
  name: 'Kaushal Maran',
  fullName: 'Kaushal Maran M',
  handle: '@kaushalboii',
  role: 'Mobile App Developer · Founder & Lead Engineer, Wildarion Technologies',
  education: 'B.Tech Information Technology · SIMATS Engineering College (CGPA 8.0 · 2022–2026)',
  school: 'Lakshmi Garden Matric Hr. Sec. School (2021–2022)',
  certification: 'EC-Council Certified Network Defender (CND)',
  location: 'Chennai & Vellore, India',
  phone: '+91-8610851456',
  email: 'kaushalmaranm@gmail.com',
  github: 'https://github.com/kaushalboii',
  linkedin: 'https://www.linkedin.com/in/kaushal-maran-m-9572622b1/',
  playStore: 'https://play.google.com/store/apps/dev?id=6402688056588359844',
  appStore: 'https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286',
  wildarion: 'https://wildarion-technologies.github.io/wildarion/',
  wildarionV2: 'https://wildarion-technologies.github.io/wildarion/v2/',
  cvPdf: './Kaushal-Maran-M-CV.pdf',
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
  '10+ Store Apps',
  'iOS & Android Native',
  'EC-Council CND',
  'Founder · Wildarion',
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
    cardVariant: 'desktop-mac',
    summary: 'A menu-bar macOS application solving physical keyboard cleaning with global CGEventTap interception',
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
        'CleanYourMac Keyboard transforms macOS keyboard cleaning from accidental shortcut chaos into a deterministic system lock.',
      kpis: [
        { value: 19, suffix: '★', label: 'GitHub stars' },
        { value: 0, suffix: 'ms', label: 'Input intercept lag' },
        { value: 100, suffix: '%', label: 'Native Swift / AppKit' },
      ],
      problemTitle: 'Wiping a modern Mac wakes it up and triggers unintended commands.',
      problemBody:
        'On Apple Silicon MacBooks, pressing any key wakes the machine immediately. Wiping down switches or the Touch Bar launches Spotlight or modifies open files.',
      architectureNote:
        'CoreGraphics CGEventTap session hooks paired with an NSStatusItem menu-bar HUD keep idle memory minimal while dropping keyDown, keyUp, and flagsChanged events cleanly.',
      decisions: [
        {
          tag: 'Decision 01',
          heading: 'Hardware-level CGEventTap over polling',
          body: 'Registered an active CoreGraphics event tap inside an AppKit lifecycle so events intercept before focused windows receive them.',
        },
        {
          tag: 'Decision 02',
          heading: 'Fail-safe timed auto-unlock',
          body: 'Paired menu-bar unlock with a deterministic countdown ring so users never lock themselves out.',
        },
      ],
      reflection:
        'When an interface sits in the menu bar for ten seconds a week, instant state clarity builds immediate user trust.',
    },
  },
  {
    id: 'zenlife',
    title: 'ZenLife',
    subtitle: '432 Hz Solfeggio soundscapes & CoreData mood reflection on Apple App Store',
    oneliner: 'Real-time AVAudioEngine acoustic synthesis paired with tactile SwiftUI controls.',
    year: '2025',
    yearExtra: ' · App Store',
    tags: ['SwiftUI', 'AVAudioEngine', 'CoreData', 'iOS App'],
    icon: './apps/zenlife-icon.webp',
    iconClass: 'lg-hcapp',
    heroImage: './apps/zenlife-screen-1.jpg',
    cardVariant: 'mobile-single',
    bgTone: 'lavender',
    summary: 'Live iOS wellness app synthesizing gapless 432 Hz soundscapes with offline mood journaling',
    soon: false,
    meta: {
      role: 'Creator & iOS Architect',
      team: 'Apple App Store · Wildarion',
      duration: '2025 Release',
      toolkit: 'Swift, SwiftUI, AVAudioEngine, CoreData',
    },
    links: [
      { label: 'View on App Store', url: 'https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286' },
      { label: 'GitHub Repository', url: 'https://github.com/kaushalboii/Zenlife-Stress-relief-app-using-sound-and-music' },
    ],
    caseStudy: {
      overviewLead:
        'ZenLife delivers gapless 432 Hz Solfeggio tone synthesis and CoreData emotional check-ins with zero network dependency.',
      kpis: [
        { value: 432, suffix: 'Hz', label: 'Realtime AVAudioEngine DSP' },
        { value: 60, suffix: 'fps', label: 'SwiftUI fluid motion' },
        { value: 100, suffix: '%', label: 'Offline CoreData logs' },
      ],
      problemTitle: 'Looping MP3 tracks produce audible seams and drain mobile battery.',
      problemBody:
        'Relaxation audio loses calm the moment a sample loops noticeably or stalls during background playback transitions.',
      architectureNote:
        'Built continuous CoreAudio / AVAudioEngine mixer nodes that crossfade harmonic layers smoothly on-device without streaming latency.',
      decisions: [
        {
          tag: 'Decision 01',
          heading: 'On-device AVAudioEngine synthesis',
          body: 'Eliminated audio seams and network buffer hiccups with native CoreAudio mixer graphs.',
        },
        {
          tag: 'Decision 02',
          heading: 'Calm low-glare typography',
          body: 'Crafted soft contrast tokens and single-tap breathing timers tailored for bedtime unwind sessions.',
        },
      ],
      reflection:
        'Audio interfaces demand invisible engineering: users only notice smoothness, never the buffer math underneath.',
    },
  },
  {
    id: 'mydiary',
    title: 'MyDiary',
    subtitle: 'Editorial 3D memory shelf with physics page turns and encrypted AES-256 vault',
    oneliner: 'Three.js walnut bookshelf paired with IndexedDB offline sync and WebCrypto encryption.',
    year: '2026',
    yearExtra: ' · Live Platform',
    tags: ['Next.js 16', 'Three.js', 'AES-256 Vault', '7★ GitHub'],
    icon: './apps/mydiary-icon.png',
    iconClass: 'lg-clapp',
    heroImage: './apps/mydiary-preview.png',
    cardVariant: 'desktop-single',
    bgTone: 'walnut',
    summary: 'Spatial 3D personal library resting on a procedural walnut shelf with client-side cryptography',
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
        'MyDiary unites the physical warmth of bound volumes on a walnut shelf with client-side WebCrypto AES-256-GCM encryption.',
      kpis: [
        { value: 256, suffix: '-bit', label: 'AES-GCM vault security' },
        { value: 60, suffix: 'fps', label: 'FlipBook page physics' },
        { value: 7, suffix: '★', label: 'Open source stars' },
      ],
      problemTitle: 'Digital journals feel clinical, while cloud notes trade away privacy.',
      problemBody:
        'Most web journaling apps store plaintext entries on remote servers and wrap notes in cold CRUD tables.',
      architectureNote:
        'Every journal volume encrypts locally using WebCrypto PBKDF2 + AES-GCM before persisting to IndexedDB and rendering onto interactive Three.js book spines.',
      decisions: [
        {
          tag: 'Decision 01',
          heading: 'Procedural walnut grain & paper lighting',
          body: 'Kept bundle weight small by generating surface textures procedurally instead of large HDR cubemaps.',
        },
        {
          tag: 'Decision 02',
          heading: 'Zero-knowledge local storage',
          body: 'Designed encrypted portable vault backups so personal reflections remain strictly under user keys.',
        },
      ],
      reflection:
        'Tactile spatial metaphors invite reflection when paired with calm, readable editorial sheets.',
    },
  },
  {
    id: 'constitution',
    title: 'Constitution of India',
    subtitle: 'Offline Google Play reference with sub-10ms SQLite FTS5 article lookup',
    oneliner: '395+ Articles, Schedules, and 106+ Amendments searchable offline in under 10ms.',
    year: '2025',
    yearExtra: ' · Google Play',
    tags: ['Kotlin', 'SQLite FTS5', 'Bilingual', 'Google Play'],
    icon: './apps/constitution-icon.webp',
    iconClass: 'lg-clapp',
    heroImage: './apps/constitution-screen-1.jpg',
    cardVariant: 'mobile-single',
    bgTone: 'sage',
    summary: 'Verified Google Play Android app indexing 395+ Articles with bilingual reading modes offline',
    soon: false,
    meta: {
      role: 'Verified Google Play Developer',
      team: 'Solo Android Architect',
      duration: '2025 Release',
      toolkit: 'Kotlin, SQLite FTS5, Jetpack Compose, Material 3',
    },
    links: [
      { label: 'View on Google Play', url: 'https://play.google.com/store/apps/details?id=com.kaushal.constitutionindia&hl=en' },
      { label: 'Google Play Console', url: 'https://play.google.com/store/apps/dev?id=6402688056588359844' },
    ],
    caseStudy: {
      overviewLead:
        'Constitution of India (REF) puts every Article, Schedule, and Amendment in an advocate’s pocket with deterministic sub-10ms offline search.',
      kpis: [
        { value: 395, suffix: '+', label: 'Indexed Constitutional Articles' },
        { value: 10, suffix: 'ms', label: 'Offline FTS5 query speed' },
        { value: 106, suffix: '+', label: 'Amendments included' },
      ],
      problemTitle: 'Courtrooms and classrooms often lack reliable connectivity for statutory lookup.',
      problemBody:
        'Advocates and civil-service aspirants relied on bloated ad-supported PDF wrappers that took seconds to jump between Articles and Schedules.',
      architectureNote:
        'Pre-indexed Room SQLite FTS5 virtual tables tokenize constitutional titles, clauses, and historical amendment notes right inside the APK.',
      decisions: [
        {
          tag: 'Decision 01',
          heading: 'Prefix-indexed FTS5 full-text tables',
          body: 'Delivered instant highlighted matches for partial keywords and numeric Article lookups.',
        },
        {
          tag: 'Decision 02',
          heading: 'Distraction-free Material 3 typography',
          body: 'Structured clean hierarchy, dark/paper reading modes, and instant bookmark persistence.',
        },
      ],
      reflection:
        'Speed is the ultimate feature in reference software—when an answer appears instantaneously, trust compounds.',
    },
  },
  {
    id: 'bns-suite',
    title: 'BNS, BNSS & BSA 2023',
    subtitle: 'Dedicated criminal code reform pocket suite live on Google Play',
    oneliner: 'Three separate Android apps bridging IPC, CrPC & Evidence Act to BNS, BNSS & BSA 2023.',
    year: '2025',
    yearExtra: ' · 3 Play Apps',
    tags: ['Kotlin', 'Room DB', 'IPC → BNS', 'Google Play'],
    icon: './apps/bns-icon.webp',
    iconClass: 'lg-clapp',
    heroImage: './apps/bns-screen-1.jpg',
    secondaryImages: ['./apps/cpc-screen-1.jpg', './apps/velloreads-screen-1.jpg'],
    cardVariant: 'mobile-duo',
    bgTone: 'warm',
    summary: 'Criminal & Civil statutory suite across BNS, BNSS, BSA, CPC 1908, POSH, Police & Election 2026',
    soon: false,
    meta: {
      role: 'Verified Google Play Developer',
      team: '8 Dedicated Play Store Apps',
      duration: '2024 — 2026',
      toolkit: 'Kotlin, SQLite FTS5, Material 3, Room DB',
    },
    links: [
      { label: 'BNS Pocket Reference', url: 'https://play.google.com/store/apps/details?id=com.bns.pocketreference&hl=en' },
      { label: 'BNSS Pocket Reference', url: 'https://play.google.com/store/apps/details?id=com.bnss.pocketreference&hl=en' },
      { label: 'All 9 Play Store Apps', url: 'https://play.google.com/store/apps/dev?id=6402688056588359844' },
    ],
    caseStudy: {
      overviewLead:
        'Published dedicated offline pocket apps for India’s BNS, BNSS, BSA 2023, CPC 1908, POSH Act, Police Act, Election 2026, and Vellore Ads.',
      kpis: [
        { value: 9, suffix: '', label: 'Total live Play Store apps' },
        { value: 100, suffix: '%', label: 'Offline IPC ↔ BNS lookup' },
        { value: 0, suffix: 's', label: 'Network wait time' },
      ],
      problemTitle: 'Transitioning centuries-old IPC/CrPC citations to 2023 statutes creates daily lookup friction.',
      problemBody:
        'Legal teams needed fast side-by-side conversion tables between legacy section numbers and newly enacted 2023 statutory numbering.',
      architectureNote:
        'Constructed normalized bidirectional IPC-to-BNS and CrPC-to-BNSS mapping tables indexed alongside full statutory text.',
      decisions: [
        {
          tag: 'Decision 01',
          heading: 'Bidirectional legacy section mapping',
          body: 'One tap switches between former IPC/CrPC numbering and the active BNS/BNSS equivalent.',
        },
        {
          tag: 'Decision 02',
          heading: 'Dedicated lightweight APKs per statute',
          body: 'Shipped focused single-purpose apps so advocates install only what they use daily.',
        },
      ],
      reflection:
        'Shipping eight distinct legal utility releases taught rigorous schema discipline and zero-regression Play Console rollouts.',
    },
  },
  {
    id: 'viana360',
    title: 'Viana 360',
    subtitle: 'Enterprise real-time iOS IoT telemetry & machine diagnostics monitor',
    oneliner: 'Combine + WebSocket pipelines delivering 360-degree live machine alerts on iOS.',
    year: '2025',
    yearExtra: ' · App Store',
    tags: ['Swift', 'Combine', 'WebSockets', 'App Store'],
    icon: './apps/viana360-icon.webp',
    iconClass: 'lg-hcapp',
    heroImage: './apps/viana360-screen-1.jpg',
    cardVariant: 'mobile-single',
    bgTone: 'sky',
    summary: 'Live Apple App Store enterprise telemetry monitor built on reactive Combine streams',
    soon: false,
    meta: {
      role: 'iOS Systems Architect',
      team: 'Viana IoT · App Store',
      duration: '2025 Release',
      toolkit: 'Swift, SwiftUI, Combine, WebSockets',
    },
    links: [{ label: 'View Viana 360 on App Store', url: 'https://apps.apple.com/in/app/viana-360/id6760163659' }],
    caseStudy: {
      overviewLead:
        'Viana 360 streams live operational telemetry and anomaly alerts to enterprise operators with backpressure-safe Swift Combine pipelines.',
      kpis: [
        { value: 360, suffix: '°', label: 'Facility sensor telemetry' },
        { value: 60, suffix: 'fps', label: 'UI frame stability' },
        { value: 100, suffix: '%', label: 'Reactive Combine state' },
      ],
      problemTitle: 'High-frequency IoT WebSocket bursts stall naive mobile dashboards.',
      problemBody:
        'Rendering unfiltered telemetry updates directly onto SwiftUI views triggers frame drops and battery heat.',
      architectureNote:
        'Throttled Combine publishers aggregate incoming WebSocket metrics cleanly off the main actor before updating gauge views.',
      decisions: [
        {
          tag: 'Decision 01',
          heading: 'Backpressure-throttled Combine state',
          body: 'Decoupled socket ingestion from UI redraws to keep gestures buttery during diagnostic bursts.',
        },
      ],
      reflection:
        'Enterprise mobile apps earn reliability through disciplined concurrency rather than visual noise.',
    },
  },
  {
    id: 'vianabuy',
    title: 'Viana Buy',
    subtitle: 'High-speed everyday essentials commerce app on Apple App Store',
    oneliner: 'SwiftUI + Flutter storefront engineered for responsive browse and local cart persistence.',
    year: '2025',
    yearExtra: ' · App Store',
    tags: ['SwiftUI', 'Flutter', 'REST APIs', 'App Store'],
    icon: './apps/vianabuy-icon.jpg',
    iconClass: 'lg-clapp',
    heroImage: './apps/vianabuy-screen-2.jpg',
    cardVariant: 'mobile-single',
    bgTone: 'warm',
    summary: 'Published Apple App Store lifestyle commerce experience with resilient cart persistence',
    soon: false,
    meta: {
      role: 'Mobile Client Developer',
      team: 'Wildarion · Viana Commerce',
      duration: '2025 Release',
      toolkit: 'SwiftUI, Flutter, Dart, REST APIs',
    },
    links: [
      { label: 'View Viana Buy on App Store', url: 'https://apps.apple.com/in/app/viana-buy/id6772468488' },
      { label: 'Viana Health on App Store', url: 'https://apps.apple.com/in/app/viana-health/id6772487215' },
      { label: 'Flutter Repository', url: 'https://github.com/kaushalboii/Vbuy_frontend' },
    ],
    caseStudy: {
      overviewLead:
        'Viana Buy streamlines everyday essentials discovery and checkout with optimistic cart feedback and cross-platform SwiftUI/Flutter parity.',
      kpis: [
        { value: 2, suffix: '', label: 'Cross-stack native clients' },
        { value: 0, suffix: 'ms', label: 'Local cart state updates' },
        { value: 1, suffix: '-tap', label: 'Reorder checkout flow' },
      ],
      problemTitle: 'Everyday shopping stalls when carts depend on synchronous server round-trips.',
      problemBody:
        'Users abandon mobile checkouts if quantity toggles wait for API confirmation on patchy connections.',
      architectureNote:
        'Persisted cart mutations locally with optimistic reconciliation against REST endpoints.',
      decisions: [
        {
          tag: 'Decision 01',
          heading: 'Optimistic cart persistence',
          body: 'Instant quantity adjustments reconcile cleanly with backend inventory checks.',
        },
      ],
      reflection:
        'Perceived speed in commerce directly follows predictable optimistic state updates.',
    },
  },
  {
    id: 'codeshift',
    title: 'CodeShift',
    subtitle: 'Zero-login end-to-end encrypted Monaco collaboration rooms',
    oneliner: 'VS Code Monaco editor with AES-GCM encryption, LZW compression & Firebase live cursors.',
    year: '2025',
    yearExtra: ' · 7★ GitHub',
    tags: ['Monaco', 'AES-GCM', 'Firebase', '7★ GitHub'],
    icon: './apps/codeshift-icon.svg',
    iconClass: 'lg-clapp',
    heroImage: './apps/codeshift-preview.svg',
    cardVariant: 'desktop-single',
    bgTone: 'dusk',
    summary: 'Zero-login collaborative code editor with browser-side AES-GCM encryption & live peer cursors',
    soon: false,
    meta: {
      role: 'Author & Security Architect',
      team: 'Open Source · Web Platform',
      duration: '2025 Release',
      toolkit: 'VS Code Monaco, AES-GCM, LZW, Firebase',
    },
    links: [
      { label: 'Launch CodeShift Live', url: 'https://kaushalboii.github.io/codeshift/' },
      { label: 'GitHub Repository', url: 'https://github.com/kaushalboii/codeshift' },
    ],
    caseStudy: {
      overviewLead:
        'CodeShift opens full VS Code Monaco editing with live peer cursors and URL-fragment AES-GCM keys without requiring sign-up.',
      kpis: [
        { value: 7, suffix: '★', label: 'GitHub stars' },
        { value: 0, suffix: '', label: 'Sign-ups required' },
        { value: 256, suffix: '-bit', label: 'Client-side AES-GCM' },
      ],
      problemTitle: 'Quick code pairing often wastes minutes on account walls or exposes plaintext.',
      problemBody:
        'Developers want instant shareable rooms with full syntax highlighting without handing raw snippets unencrypted to third-party databases.',
      architectureNote:
        'Encryption keys remain in the URL hash client-side; LZW-compressed diffs synchronize over Firebase presence channels.',
      decisions: [
        {
          tag: 'Decision 01',
          heading: 'Hash-fragment zero-server keys',
          body: 'Kept decryption keys inside location.hash so backend storage never sees plaintext code.',
        },
      ],
      reflection:
        'Zero-friction collaboration proves security and speed do not require heavy onboarding.',
    },
  },
  {
    id: 'radar',
    title: 'India News Radar',
    subtitle: 'Real-time geotagged news correlation plotted across an interactive India SVG map',
    oneliner: 'Live multi-source incident clustering with regional filters and vector pin inspection.',
    year: '2026',
    yearExtra: ' · 7★ GitHub',
    tags: ['Geospatial SVG', 'Live Feeds', '7★ GitHub'],
    icon: './apps/mydiary-icon.png',
    iconClass: 'lg-clapp',
    heroImage: './apps/radar-preview.jpg',
    cardVariant: 'desktop-wide',
    bgTone: 'slate',
    summary: 'Live geospatial intelligence map plotting regional breaking coverage across India',
    soon: false,
    meta: {
      role: 'Author & Data Engineer',
      team: 'Open Source · Web Platform',
      duration: '2026 Release',
      toolkit: 'HTML/JS, Custom SVG Geo Projection, Live Feed Sync',
    },
    links: [
      { label: 'Launch India News Radar', url: 'https://kaushalboii.github.io/Live-news-updated-India/' },
      { label: 'GitHub Repository', url: 'https://github.com/kaushalboii/Live-news-updated-India' },
    ],
    caseStudy: {
      overviewLead:
        'India News Radar turns scattered regional headlines into a live interactive vector map with category filtering and regional clusters.',
      kpis: [
        { value: 7, suffix: '★', label: 'GitHub stars' },
        { value: 28, suffix: '+', label: 'States & UTs plotted' },
        { value: 100, suffix: '%', label: 'Vector SVG crispness' },
      ],
      problemTitle: 'Linear news feeds obscure where regional events cluster geographically.',
      problemBody:
        'Scrolling text lists hides spatial patterns across states during severe weather or infrastructure disruptions.',
      architectureNote:
        'Plotted multi-source geotagged feeds directly onto an optimized India vector projection with zero tile-server dependencies.',
      decisions: [
        {
          tag: 'Decision 01',
          heading: 'Self-contained vector map projection',
          body: 'Renders crisply at any retina scale without external map tile quotas or slow loads.',
        },
      ],
      reflection:
        'Spatial context makes high-volume news streams legible in seconds.',
    },
  },
  {
    id: 'wildarion-labs',
    title: 'Wildarion Neural Labs',
    subtitle: 'PyTorch DCGAN comic panel synthesis & Wildarion Technologies AI systems',
    oneliner: 'Applied AI, computer vision (CEPTRON, ComicGAN), and full-stack product engineering at Wildarion Technologies.',
    year: '2026',
    yearExtra: ' · Studio & AI',
    tags: ['PyTorch DCGAN', 'OpenCV', 'Wildarion'],
    icon: './apps/codeshift-icon.svg',
    iconClass: 'lg-clapp',
    heroImage: './apps/comicgan-screen-1.jpg',
    cardVariant: 'mobile-single',
    bgTone: 'mos',
    summary: 'Computer vision, generative comics, and full-stack product studio at Wildarion Technologies (wildarion/v2)',
    soon: false,
    meta: {
      role: 'Founder & Lead Engineer',
      team: 'Wildarion Technologies · Qyntex',
      duration: '2025 — 2026',
      toolkit: 'PyTorch, OpenCV, FastAPI, Swift, Next.js',
    },
    links: [
      { label: 'Wildarion Technologies', url: 'https://wildarion-technologies.github.io/wildarion/' },
      { label: 'Wildarion v2 Studio', url: 'https://wildarion-technologies.github.io/wildarion/v2/' },
      { label: 'Vellore Ads Platform', url: 'https://velloreads.com/' },
      { label: 'Nothing To Listen To', url: 'https://kaushalboii.github.io/Nothing-to-listen-to/' },
      { label: 'Computer Vision Repo', url: 'https://github.com/kaushalboii/COMPUTER-VISION' },
    ],
    caseStudy: {
      kpis: [
        { value: '4', suffix: '+', label: 'Flagship AI & product systems shipped' },
        { value: '9', suffix: '', label: 'Android legal apps in regional suite' },
        { value: '3', suffix: '', label: 'Live iOS releases under publisher umbrella' },
      ],
      overview:
        'Wildarion Technologies (B2B studio brand of Qyntex Technologies, MSME UDYAM-TN-30-0118079) anchors my independent AI R&D and commercial software work—spanning computer vision pipelines, ComicGAN style transfer, and client web/mobile platforms.',
      problem:
        'Creative stylization pipelines and edge vision tools often lock users into slow cloud GPUs with zero offline predictability.',
      architecture:
        'PyTorch DCGAN and ComicGAN style-transfer models paired with OpenCV panel segmentation and lightweight FastAPI/mobile inference wrappers alongside the Wildarion v2 web studio.',
      decisions: [
        {
          tag: 'Decision 01',
          heading: 'Deterministic pre/post panel normalization',
          body: 'OpenCV edge detection and contrast normalization run prior to neural inference to keep comic linework crisp across mobile cameras.',
        },
        {
          tag: 'Decision 02',
          heading: 'Dual studio showcase (v1 & v2)',
          body: 'Separate production landing at wildarion-technologies.github.io/wildarion/ and editorial interactive v2 at wildarion/v2/ highlight CEPTRON, FONSI, PlatzZonr, and FamSafe.',
        },
      ],
      reflection:
        'Combining research prototypes with real App Store and enterprise delivery keeps our engineering grounded in measurable reliability.',
    },
  },
];

export const PLAYGROUND_ITEMS = [
  {
    id: 'pg-zenlife',
    title: 'ZenLife 432 Hz Player',
    kind: 'mobile',
    image: './apps/zenlife-screen-1.jpg',
    url: 'https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286',
    bg: '#f7f6f4',
    sr: 'ZenLife iOS 432 Hz soundscape app. Opens App Store listing.',
  },
  {
    id: 'pg-codeshift',
    title: 'CodeShift Encrypted Monaco',
    kind: 'desktop',
    image: './apps/codeshift-preview.svg',
    url: 'https://kaushalboii.github.io/codeshift/',
    bg: '#eae8e4',
    sr: 'CodeShift encrypted Monaco editor. Opens the live site.',
  },
  {
    id: 'pg-radar',
    title: 'India News Radar',
    kind: 'desktop-wide',
    image: './apps/radar-preview.jpg',
    url: 'https://kaushalboii.github.io/Live-news-updated-India/',
    bg: '#0f131f',
    sr: 'India News Radar geospatial tracker. Opens the live site.',
  },
  {
    id: 'pg-studio',
    title: 'KM—61 & Studio Editions',
    kind: 'desktop',
    image: './apps/cleanmac-web-hero.jpg',
    url: 'https://kaushalboii.github.io/kaushals-deck/studio/',
    bg: '#161618',
    sr: 'Kaushal Studio Edition and CleanYourMac showcase. Opens the live site.',
  },
];

export const PHOTO_DIARY_ITEMS = [
  { kind: 'desktop', src: './apps/cleanmac-keyboard-app.jpg', label: 'CleanYourMacKeyboard · Swift AppKit' },
  { kind: 'mobile', src: './apps/zenlife-screen-1.jpg', label: 'ZenLife · 432 Hz iOS' },
  { kind: 'desktop', src: './apps/mydiary-preview.png', label: 'MyDiary · Three.js Shelf' },
  { kind: 'mobile', src: './apps/constitution-screen-1.jpg', label: 'Constitution of India · FTS5' },
  { kind: 'mobile', src: './apps/viana360-screen-1.jpg', label: 'Viana 360 · iOS Telemetry' },
  { kind: 'desktop', src: './apps/cleanmac-web-hero.jpg', label: 'CleanYourMac · Web' },
  { kind: 'mobile', src: './apps/bns-screen-1.jpg', label: 'BNS 2023 · Google Play' },
  { kind: 'mobile', src: './apps/vianabuy-screen-2.jpg', label: 'Viana Buy · App Store' },
];

export const EXPERIENCE_ROWS = [
  {
    company: 'SIMATS (Saveetha Institute)',
    role: 'App Developer · iOS (SwiftUI) & Android (Kotlin/Compose)',
    period: 'Feb 2026 — Present',
    url: 'https://simatsengineering.com/',
  },
  {
    company: 'Wildarion Technologies',
    role: 'Founder & Lead Engineer · wildarion/v2',
    period: '2025 — 2026',
    url: 'https://wildarion-technologies.github.io/wildarion/',
  },
  {
    company: 'Redback IT Solutions Pvt Ltd',
    role: 'Mobile App Development Intern · Android & iOS (APK/IPA)',
    period: 'Nov — Dec 2025',
    url: 'https://redback.in/',
  },
  {
    company: 'Apple App Store',
    role: 'ZenLife, Viana 360, Viana Buy & Viana Health',
    period: '2025 — 2026',
    url: 'https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286',
  },
  {
    company: 'Google Play Console',
    role: 'Indian Law Suite (11 Languages) & Multi-City Ads Apps',
    period: '2024 — 2026',
    url: 'https://play.google.com/store/apps/dev?id=6402688056588359844',
  },
  {
    company: 'EC-Council Certification',
    role: 'Certified Network Defender (CND) · IDS/IPS & Threat Defense',
    period: 'Certified',
    url: 'https://drive.google.com/file/d/13Pfe9t_zY0Z0F98wzjEhJ68t_QCSPl3k/view?usp=sharing',
  },
];

export const RESUME_HIGHLIGHTS = [
  {
    heading: 'Executive Summary',
    items: [
      'Mobile Application Developer graduating in Information Technology (CGPA 8.0) with 10+ published apps across the Apple App Store and Google Play Store.',
      'Deeply hands-on with native iOS (Swift, SwiftUI, Combine) and native Android (Kotlin, Jetpack Compose, Room DB), backed by PHP & MySQL REST APIs.',
      'EC-Council Certified Network Defender (CND) writing clean, AES-256 encrypted, and offline-first production code; available immediately for full-time roles.',
    ],
  },
  {
    heading: 'Core Technical Toolkit',
    items: [
      'Mobile & Systems: Swift, SwiftUI, Combine, AppKit, CGEventTap, Kotlin, Jetpack Compose, Room DB, CoreData, WKWebView, Android WebView',
      'Web, 3D & Backend: PHP, MySQL, React 19, Next.js 16, Three.js, TypeScript, WebGL2, Monaco Editor, FastAPI, Firebase Realtime DB, REST APIs',
      'Architecture & Security: MVVM, Clean Architecture, Offline-First, JWT Auth, AES-256-GCM Encryption, OWASP Mobile Security, EC-Council CND',
      'Design & Tooling: Figma, Canva, Blender, Xcode, Android Studio, Git, GitHub, TestFlight, App Store Connect, Google Play Console, Postman, Instruments',
    ],
  },
  {
    heading: 'Shipped Store & Web Projects',
    items: [
      'Viana 360, Viana Buy & Viana Health (2025–2026): Live iOS/Android suites for campus services, e-commerce, EHR, doctor scheduling & analytics (SwiftUI, Kotlin, PHP/MySQL)',
      'ZenLife (Apr 2025): Live iOS sound-relief & mood tracker backed by proprietary in-app sound library, CoreData, and PHP/MySQL analytics',
      'Indian Law Pocket Reference Suite (Dec 2025): Constitution, BNS, BNSS, BSA, CPC, POSH & Police Act with offline search & notes across 11 Indian languages',
      'MyDiary, CodeShift, Nothing To Listen To & India News Radar (2026): 3D Three.js FlipBook vault (AES-256-GCM), encrypted Monaco IDE, 10k-track WebGL2 vinyl galaxy & live geo-radar',
      'CleanYourMac Keyboard (Jun 2026) & Multi-City Ads Platforms (Nov 2025): macOS Swift CGEventTap Universal Binary + Kotlin/Swift regional business listings',
    ],
  },
  {
    heading: 'Education & Languages',
    items: [
      'B.Tech Information Technology — SIMATS Engineering College (2022–2026) · CGPA: 8.0',
      'Higher Secondary — Lakshmi Garden Matric Hr. Sec. School (2021–2022)',
      'Languages: English (Fluent), Tamil',
    ],
  },
];
