export const PROFILE = {
  name: 'M Kaushal Maran',
  roleTitle: 'Mobile App & Creative Developer',
  statement:
    'I turn ambitious designs into fast, interactive mobile and web experiences. Native iOS, Android, motion and WebGL — building shipped products and custom software at Wildarion Technologies.',
  countryLabel: 'Based in India',
  howIWork:
    'I don’t just execute what’s handed to me — I bring my own creative instinct into the mix, pushing interactions, animation and visual ideas wherever they’d genuinely elevate the work.',
  closingLine: 'And still working on plenty more.',
  email: 'kaushalmaran@gmail.com',
  linkedin: 'https://www.linkedin.com/in/kaushal-maran-m-9572622b1/',
  github: 'https://github.com/kaushalboii',
  wildarion: 'https://wildarion-technologies.github.io/wildarion/',
  wildarionV2: 'https://wildarion-technologies.github.io/wildarion/v2/',
  copyright: 'M Kaushal Maran - © 2026 - Wildarion Technologies',
};

export const PROJECTS = [
  {
    slug: 'india-news-radar',
    title: 'India News Radar',
    year: '2026',
    info: '7★ GitHub',
    image: './apps/radar-preview.jpg',
    href: 'https://kaushalboii.github.io/Live-news-updated-India/',
    tagline: 'Real-time geotagged news across every state',
    partner: 'Open Source',
    partnerUrl: 'https://github.com/kaushalboii/Live-news-updated-India',
    description: [
      'India News Radar turns scattered regional headlines into a live interactive vector map across 28+ states and union territories with category filters and instant cluster inspection.\nThe site needed crisp vector geometry at every retina scale without external map tile latency or heavy payloads.',
    ],
    collaboration:
      'I designed and engineered the full geospatial pipeline — from multi-source feed correlation and regional clustering to the self-contained India SVG projection and responsive live telemetry HUD.',
    stackNote:
      'Built with a custom self-contained India vector SVG projection, multi-source live feed sync, regional incident clustering, and zero external tile-server dependencies.',
    stack: [
      'JavaScript',
      'Custom SVG Projection',
      'Geospatial Clustering',
      'Live Feed Sync',
      'Responsive UI',
    ],
  },
  {
    slug: 'codeshift',
    title: 'CodeShift',
    year: '2025',
    info: '7★ GitHub',
    image: './apps/codeshift-preview.svg',
    href: 'https://kaushalboii.github.io/codeshift/',
    tagline: 'Zero-login encrypted Monaco rooms in one link',
    partner: 'Open Source',
    partnerUrl: 'https://github.com/kaushalboii/codeshift',
    description: [
      'CodeShift opens full VS Code Monaco editing with live peer cursors and browser-side 256-bit AES-GCM encryption without requiring accounts or onboarding walls.\nThe experience needed to feel instantaneous while ensuring backend storage never sees plaintext code.',
    ],
    collaboration:
      'I architected the zero-knowledge security model and collaborative editor — keeping decryption keys strictly inside the URL hash fragment while streaming LZW-compressed diffs over Firebase presence channels.',
    stackNote:
      'Powered by VS Code Monaco Editor, browser WebCrypto AES-GCM encryption, LZW payload compression, and Firebase Realtime Database live peer cursors.',
    stack: [
      'VS Code Monaco',
      'WebCrypto AES-GCM',
      'LZW Compression',
      'Firebase Realtime DB',
      'Zero-Login Auth',
    ],
  },
  {
    slug: 'indian-law-suite',
    title: 'Indian Law Suite',
    year: '2025',
    info: 'Google Play · 9 Apps',
    image: './apps/lawsuite-showcase.jpg',
    href: 'https://play.google.com/store/apps/dev?id=6402688056588359844',
    tagline: 'Constitution, BNS & CPC 1908 searchable offline in 10ms',
    partner: 'Google Play Console',
    partnerUrl: 'https://play.google.com/store/apps/details?id=com.kaushal.constitutionindia&hl=en',
    description: [
      'A dedicated suite of offline Android reference apps covering the Constitution of India (395+ Articles, 106+ Amendments), BNS, BNSS, BSA 2023, CPC 1908, POSH Act, and Police Act across 11 Indian languages.\nAdvocates and civil-service aspirants needed instantaneous, ad-light statutory lookup even in offline courtrooms.',
    ],
    collaboration:
      'Verified Google Play Developer and sole Android architect — normalized bidirectional IPC-to-BNS and CrPC-to-BNSS mapping tables and engineered sub-10ms prefix-indexed SQLite FTS5 search.',
    stackNote:
      'Built natively in Kotlin with Jetpack Compose, Material 3 reading modes, Room DB, and pre-indexed SQLite FTS5 virtual tables embedded inside lightweight single-purpose APKs.',
    stack: [
      'Kotlin',
      'Jetpack Compose',
      'SQLite FTS5',
      'Room DB',
      'Material 3',
      '11 Languages',
    ],
  },
  {
    slug: 'viana-suite',
    title: 'Viana 360 & Viana Buy',
    year: '2025',
    info: 'App Store · iOS',
    image: './apps/viana-showcase.jpg',
    href: 'https://apps.apple.com/in/app/viana-360/id6760163659',
    tagline: 'Enterprise IoT telemetry & campus commerce on iOS',
    partner: 'Wildarion Technologies',
    partnerUrl: 'https://apps.apple.com/in/app/viana-buy/id6772468488',
    description: [
      'Viana 360 streams real-time facility telemetry and anomaly alerts on iOS, while Viana Buy & Viana Health power high-speed everyday commerce, orders, and clinical scheduling.\nBoth apps needed 60fps gesture responsiveness under bursty WebSocket streams and flaky mobile connectivity.',
    ],
    collaboration:
      'iOS systems and mobile client architect — built backpressure-throttled Swift Combine socket pipelines alongside optimistic local cart state and PHP/MySQL REST reconciliation.',
    stackNote:
      'Engineered with Swift, SwiftUI, Combine WebSocket pipelines, Flutter/Dart cross-stack modules, and resilient REST APIs backed by PHP & MySQL.',
    stack: [
      'Swift',
      'SwiftUI',
      'Combine',
      'WebSockets',
      'Flutter & Dart',
      'REST APIs',
    ],
  },
  {
    slug: 'zenlife',
    title: 'ZenLife',
    year: '2025',
    info: 'App Store · iOS',
    image: './apps/zenlife-showcase.jpg',
    href: 'https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286',
    tagline: 'Gapless 432 Hz Solfeggio soundscapes & mood logs',
    partner: 'Apple App Store',
    partnerUrl: 'https://github.com/kaushalboii/Zenlife-Stress-relief-app-using-sound-and-music',
    description: [
      'ZenLife delivers real-time 432 Hz Solfeggio acoustic synthesis and offline CoreData emotional reflection on the Apple App Store.\nRelaxation audio loses calm the moment an MP3 seam loops noticeably, so all harmonic crossfading happens natively on-device.',
    ],
    collaboration:
      'Creator and iOS architect — designed the low-glare SwiftUI interface, single-tap breathing timers, and continuous AVAudioEngine DSP mixer graph.',
    stackNote:
      'Powered by native Swift, SwiftUI, CoreAudio / AVAudioEngine mixer nodes for zero-seam 432 Hz playback, and CoreData offline mood persistence.',
    stack: [
      'Swift',
      'SwiftUI',
      'AVAudioEngine',
      'CoreAudio DSP',
      'CoreData',
      'iOS App Store',
    ],
  },
  {
    slug: 'mydiary',
    title: 'MyDiary',
    year: '2026',
    info: '7★ GitHub',
    image: './apps/mydiary-preview.png',
    href: 'https://kaushalboii.github.io/MyDiary/',
    tagline: 'Editorial 3D memory shelf, encrypted locally',
    partner: 'Wildarion Technologies',
    partnerUrl: 'https://wildarion-technologies.github.io/wildarion/v2/',
    description: [
      'MyDiary unites the physical warmth of bound volumes resting on a walnut shelf with client-side WebCrypto PBKDF2 + AES-256-GCM encryption and offline IndexedDB sync.\nThe site needed tactile page-turn physics and warm procedural lighting without sacrificing zero-knowledge privacy.',
    ],
    collaboration:
      'Created and engineered end-to-end as a flagship spatial web product under Wildarion Technologies, pairing Three.js book spine geometry and FlipBook mechanics with portable encrypted vault backups.',
    stackNote:
      'Built on Next.js 16 and React 19, with Three.js driving the procedural walnut bookshelf and 60fps FlipBook page physics, backed by IndexedDB and WebCrypto AES-256-GCM.',
    stack: [
      'Next.js 16',
      'React 19',
      'Three.js',
      'WebCrypto AES-256-GCM',
      'IndexedDB',
      'Procedural Textures',
    ],
  },
  {
    slug: 'clean-your-mac',
    title: 'CleanYourMac Keyboard',
    year: '2025',
    info: '19★ GitHub',
    image: './apps/cleanmac-web-hero.jpg',
    href: 'https://kaushalboii.github.io/CleanYourMacKeyboard/',
    tagline: 'Clean your Mac keyboard, stress-free',
    partner: 'Wildarion Technologies',
    partnerUrl: 'https://github.com/kaushalboii/CleanYourMacKeyboard',
    description: [
      'CleanYourMac Keyboard is a native macOS Swift menu-bar utility that locks keyboard and Touch Bar inputs with zero-latency CGEventTap interception while wiping down your Mac.\nBoth the native app and its showcase needed instant state clarity and calm, uncluttered precision.',
    ],
    collaboration:
      'Sole author and systems architect — engineered the Universal Binary Swift / AppKit menu-bar HUD, hardware-level CoreGraphics event tap, fail-safe auto-unlock timer, and product web showcase.',
    stackNote:
      'Written natively in Swift and AppKit using CoreGraphics CGEventTap hooks and NSStatusItem, paired with a lightweight interactive web showcase for macOS Universal Binary releases.',
    stack: [
      'Swift',
      'AppKit',
      'CoreGraphics',
      'CGEventTap',
      'macOS Universal Binary',
      'NSStatusItem',
    ],
  },
];
