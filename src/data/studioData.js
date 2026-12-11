export const PROFILE = {
  name: 'Kaushal Maran',
  fullName: 'M Kaushal Maran',
  handle: '@kaushalboii',
  role: 'Founder & Lead Engineer · Wildarion Technologies',
  location: 'Vellore & Chennai, India',
  email: 'kaushalmaranm@gmail.com',
  github: 'https://github.com/kaushalboii',
  linkedin: 'https://www.linkedin.com/in/kaushal-maran',
  playStore: 'https://play.google.com/store/apps/dev?id=6402688056588359844',
  appStore: 'https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286',
  wildarion: 'https://sarveshmsm15.github.io/WILDARION/',
  keyboardEdition: '../',
};

export const RING_CATEGORIES = [
  {
    id: 'apple',
    label: 'APPLE OS',
    displayTitle: 'iOS & macOS',
    tagline: 'Native AppKit menu-bar utilities, AVAudioEngine relaxation suites, and Combine IoT interfaces.',
    tint: '#dfd2ee',
    ink: '#2d203e',
    accent: '#674785',
    items: [
      {
        id: 'apple-cleanmac',
        categoryId: 'apple',
        title: 'CleanYourMacKeyboard',
        subtitle: 'Native macOS Utility · Swift & AppKit',
        year: '2025',
        role: 'Sole Author · CGEventTap & Apple Silicon Universal Binary',
        summary:
          'System-level menu-bar shield that safely intercepts and locks macOS keyboard & trackpad events via CGEventTap during hardware cleaning without root daemons.',
        palette: ['#18161a', '#ff5a26', '#ebe6dc'],
        badges: ['Swift', 'AppKit', 'CGEventTap', 'Open Source'],
        links: [{ label: 'View on GitHub', url: 'https://github.com/kaushalboii' }],
      },
      {
        id: 'apple-zenlife',
        categoryId: 'apple',
        title: 'ZenLife: Stress & Sound Relief',
        subtitle: 'Live on Apple App Store · SwiftUI & AVAudioEngine',
        year: '2025',
        role: 'Product Design & iOS Engineering · Wildarion Technologies',
        summary:
          'Real-time spatial ambient sound mixer built with low-latency AVAudioEngine nodes, gapless looping, custom sleep timers, and tactile SwiftUI controls.',
        palette: ['#1d2838', '#79c2b8', '#f5f2ea'],
        badges: ['SwiftUI', 'AVAudioEngine', 'App Store'],
        links: [
          {
            label: 'Open on App Store',
            url: 'https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286',
          },
        ],
      },
      {
        id: 'apple-viana360',
        categoryId: 'apple',
        title: 'Viana 360',
        subtitle: 'Live on iOS · Smart Living & Combine Telemetry',
        year: '2025',
        role: 'iOS Architecture & Reactive Sensor Streaming',
        summary:
          'Unified smart-home control center streaming device telemetry over reactive Combine pipelines with instant room scenes and hardware diagnostics.',
        palette: ['#241e2e', '#b692e8', '#fafaf8'],
        badges: ['SwiftUI', 'Combine', 'IoT'],
        links: [{ label: 'Explore Wildarion', url: 'https://sarveshmsm15.github.io/WILDARION/' }],
      },
      {
        id: 'apple-vianabuy',
        categoryId: 'apple',
        title: 'Viana Buy',
        subtitle: 'Live on iOS · Mobile Commerce & Native Checkout',
        year: '2025',
        role: 'iOS Client Engineering & SwiftUI Motion',
        summary:
          'High-speed native shopping application engineered in SwiftUI with Fluid catalog filtering, CoreData caching, and streamlined checkout flows.',
        palette: ['#29221d', '#e58e4c', '#fdfaf3'],
        badges: ['SwiftUI', 'CoreData', 'Commerce'],
        links: [{ label: 'Explore Wildarion', url: 'https://sarveshmsm15.github.io/WILDARION/' }],
      },
    ],
  },
  {
    id: 'android',
    label: 'ANDROID',
    displayTitle: 'Android & Legal',
    tagline: 'Nine live apps on Google Play led by instant offline SQLite FTS5 statute search & Jetpack Compose UI.',
    tint: '#d0e2f2',
    ink: '#1d3247',
    accent: '#2c5b86',
    items: [
      {
        id: 'android-legal',
        categoryId: 'android',
        title: 'Legal Suite (9 Live Apps)',
        subtitle: 'Verified Google Play Portfolio · Kotlin & SQLite FTS5',
        year: '2024–2026',
        role: 'Creator & Android Architect · 9 Published Store Releases',
        summary:
          'Comprehensive offline legal reference suite covering Indian Bare Acts, BNS/BNSS/BSA transitions, and case search powered by sub-10ms SQLite FTS5 indexing.',
        palette: ['#182330', '#6ea8dc', '#f2f6fa'],
        badges: ['Kotlin', 'Room DB', 'SQLite FTS5', '9 Live Apps'],
        links: [
          {
            label: 'Google Play Developer Page',
            url: 'https://play.google.com/store/apps/dev?id=6402688056588359844',
          },
        ],
      },
      {
        id: 'android-vellore',
        categoryId: 'android',
        title: 'Vellore Ads',
        subtitle: 'Regional Marketplace · Kotlin & Jetpack Compose',
        year: '2025',
        role: 'Full Android Product · Compose Material 3 Architecture',
        summary:
          'Hyperlocal classifieds and business discovery Android platform serving Vellore & Tamil Nadu with snappy Compose lazy feeds and instant search.',
        palette: ['#222b26', '#67b98f', '#f4faf6'],
        badges: ['Kotlin', 'Jetpack Compose', 'Android'],
        links: [
          {
            label: 'View Developer Catalog',
            url: 'https://play.google.com/store/apps/dev?id=6402688056588359844',
          },
        ],
      },
    ],
  },
  {
    id: 'web3d',
    label: 'WEB & 3D',
    displayTitle: 'Web, 3D & Studio',
    tagline: 'Interactive Three.js scenes, real-time geopolitical radars, developer AST tools & Wildarion.',
    tint: '#ece0c9',
    ink: '#3a3022',
    accent: '#8c612c',
    items: [
      {
        id: 'web-newsradar',
        categoryId: 'web3d',
        title: 'News Radar',
        subtitle: 'Live Geospatial Signal Map · React & WebSockets',
        year: '2025',
        role: 'Systems & Frontend Author',
        summary:
          'Real-time live news radar clustering breaking events across interactive maps with streaming data updates and clean editorial typography.',
        palette: ['#1b1918', '#eb5e28', '#faf5ee'],
        badges: ['React', 'TypeScript', 'Live Map', 'Data'],
        links: [{ label: 'Explore on GitHub', url: 'https://github.com/kaushalboii' }],
      },
      {
        id: 'web-codeshift',
        categoryId: 'web3d',
        title: 'CodeShift',
        subtitle: 'Developer AST & Color Combinator Utility',
        year: '2025',
        role: 'Creator & Toolsmith',
        summary:
          'Browser-based developer workbench combining instant syntax/code transformation passes with accessible design token contrast tooling.',
        palette: ['#1e1b26', '#9b7be6', '#f7f5fc'],
        badges: ['TypeScript', 'Developer Tools', 'Zero Bloat'],
        links: [{ label: 'Explore on GitHub', url: 'https://github.com/kaushalboii' }],
      },
      {
        id: 'web-km61',
        categoryId: 'web3d',
        title: 'KM—61 Mechanical Deck',
        subtitle: 'Interactive 3D Keyboard Portfolio · Three.js & Web Audio',
        year: '2026',
        role: 'Creator · Main Branch Live Edition',
        summary:
          'Custom-modeled 61-key 3D mechanical deck with raycasted key actuation, 8 procedural OLED screens, wave ripples, and Web Audio acoustic feedback.',
        palette: ['#0e0d0c', '#ff5a26', '#ece8df'],
        badges: ['Three.js', 'Web Audio', 'React 19'],
        links: [{ label: 'Open KM—61 Edition', url: '../' }],
      },
      {
        id: 'web-wildarion',
        categoryId: 'web3d',
        title: 'Wildarion Technologies',
        subtitle: 'Software Studio · Mobile, Systems & Applied AI',
        year: '2024–Present',
        role: 'Founder & Lead Engineer',
        summary:
          'Independent engineering studio shipping consumer mobile applications, offline indexing utilities, IoT companions, and bespoke digital products.',
        palette: ['#1c1c1b', '#744f96', '#fafaf8'],
        badges: ['Studio', 'Mobile', 'AI Systems'],
        links: [{ label: 'Visit Wildarion', url: 'https://sarveshmsm15.github.io/WILDARION/' }],
      },
    ],
  },
];

export const FEATURED_ECOSYSTEMS = [
  { name: 'Wildarion Technologies', sub: 'Founder · Software Studio' },
  { name: 'Apple App Store', sub: '3 Live iOS Releases' },
  { name: 'Google Play Store', sub: '9 Live Android Apps' },
  { name: 'GitHub (@kaushalboii)', sub: '55+ Repositories' },
];

export const MARQUEE_ITEMS = [
  'CleanYourMacKeyboard',
  'ZenLife iOS',
  'Viana 360',
  'Viana Buy',
  'Legal Suite (9 Apps)',
  'Vellore Ads',
  'News Radar',
  'CodeShift',
  'Wildarion Technologies',
  'SwiftUI & AppKit',
  'Kotlin & Jetpack Compose',
  'SQLite FTS5',
  'Three.js & GLSL',
  'CGEventTap',
];

export const TOOLKIT_KEYS = [
  {
    key: '1',
    name: 'Swift / AppKit',
    logo: './tool-logos/react-5e92e61d.svg',
    isCustomGlyph: 'swift',
    color: '#ffd9cc',
    group: 'Apple Native Systems',
    description:
      'Powering CleanYourMacKeyboard with low-level CGEventTap hooks, AppKit status items, and universal Apple Silicon performance.',
  },
  {
    key: '2',
    name: 'SwiftUI',
    logo: './tool-logos/figma-88f097f3.svg',
    isCustomGlyph: 'swiftui',
    color: '#d4e4ff',
    group: 'Declarative iOS',
    description:
      'Used across ZenLife, Viana 360, and Viana Buy for fluid iOS interfaces, AVAudioEngine mixers, and reactive Combine streams.',
  },
  {
    key: '3',
    name: 'Kotlin',
    logo: './tool-logos/vite-4f1efe20.svg',
    isCustomGlyph: 'kotlin',
    color: '#e3d4ff',
    group: 'Android Architecture',
    description:
      'Backbone of 9 live Google Play legal reference apps and Vellore Ads with structured concurrency and Jetpack Compose.',
  },
  {
    key: '4',
    name: 'React',
    logo: './tool-logos/react-5e92e61d.svg',
    color: '#c7f0f9',
    group: 'Interactive Interfaces',
    description:
      'Drives News Radar, CodeShift, and both editions of kaushals-deck with responsive state and crisp component boundaries.',
  },
  {
    key: '5',
    name: 'TypeScript',
    logo: './tool-logos/typescript-icon.svg',
    color: '#cce0ff',
    group: 'Reliable Tooling',
    description:
      'Type-safe architecture for AST code transformation tools, real-time data pipelines, and multi-platform web apps.',
  },
  {
    key: '6',
    name: 'Three.js',
    logo: './tool-logos/threedotjs-17fcc8aa.svg',
    color: '#ece8df',
    group: 'Real-Time WebGL',
    description:
      'Powers the KM—61 interactive mechanical keyboard and this Studio 3D perspective ring with smooth raycasted interactions.',
  },
  {
    key: '7',
    name: 'Python',
    logo: './tool-logos/python.svg',
    color: '#d6eed2',
    group: 'Data & AI Systems',
    description:
      'PyTorch model experimentation, corpus indexing pipelines for offline legal FTS5 databases, and automation scripts.',
  },
  {
    key: '8',
    name: 'GitHub',
    logo: './tool-logos/github-df940d40.svg',
    color: '#e5e3ec',
    group: 'Open Source & CI/CD',
    description:
      '55+ public and private repositories shipped via automated GitHub Actions builds and Pages releases.',
  },
  {
    key: '9',
    name: 'Vite',
    logo: './tool-logos/vite-4f1efe20.svg',
    color: '#f5e4bc',
    group: 'Instant Bundling',
    description:
      'Zero-bloat ES module bundling delivering sub-second HMR and tight subpath deployments on GitHub Pages.',
  },
  {
    key: '0',
    name: 'Figma',
    logo: './tool-logos/figma-88f097f3.svg',
    color: '#ebd4f7',
    group: 'Interface Direction',
    description:
      'Typographic hierarchy, grid rhythms, and interactive component prototypes before translating to SwiftUI or React.',
  },
  {
    key: 'A',
    name: 'Gemini / AI',
    logo: './tool-logos/google-gemini-icon.svg',
    color: '#d2eafc',
    group: 'Applied AI',
    description:
      'Integrating multimodal reasoning, structured legal summarization, and intelligent developer tools.',
  },
  {
    key: 'B',
    name: 'n8n',
    logo: './tool-logos/n8n-nodes.svg',
    color: '#ffd9de',
    group: 'Workflow Automation',
    description:
      'Event-driven automation connecting webhook triggers, release notifications, and content pipelines.',
  },
];

export const REPO_HIGHLIGHTS = [
  { label: 'CleanYourMacKeyboard', url: 'https://github.com/kaushalboii' },
  { label: 'kaushals-deck (KM—61)', url: 'https://github.com/kaushalboii/kaushals-deck' },
  { label: 'kaushalmarans-portfolio', url: 'https://github.com/kaushalboii/kaushalmarans-portfolio' },
  { label: 'News Radar & CodeShift', url: 'https://github.com/kaushalboii' },
];

export const CREDENTIAL_VOICES = [
  {
    id: 'wildarion',
    tag: 'STUDIO LEADERSHIP',
    shortName: 'Wildarion',
    name: 'Wildarion Technologies',
    role: 'Founder & Lead Engineer',
    affiliations: ['Mobile Engineering', 'Systems & AI', 'Vellore & Chennai'],
    quote:
      'Building practical, tactile software end-to-end — from native SwiftUI and Kotlin client architecture down to offline SQLite indexing and real-time 3D web experiences.',
    linkLabel: 'Visit Wildarion Technologies',
    linkUrl: 'https://sarveshmsm15.github.io/WILDARION/',
    accent: '#674785',
  },
  {
    id: 'apple',
    tag: 'APPLE DEVELOPER',
    shortName: 'App Store',
    name: 'Apple App Store Releases',
    role: '3 Live iOS Applications · SwiftUI, Combine & AVAudioEngine',
    affiliations: ['ZenLife Relief', 'Viana 360', 'Viana Buy'],
    quote:
      'Shipped ZenLife for gapless ambient sound therapy alongside Viana 360 IoT telemetry and Viana Buy native commerce — tuned for responsive Apple frame pacing and clean HIG ergonomics.',
    linkLabel: 'View ZenLife on App Store',
    linkUrl: 'https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286',
    accent: '#2c5b86',
  },
  {
    id: 'playstore',
    tag: 'VERIFIED DEVELOPER',
    shortName: 'Google Play',
    name: 'Google Play Console Catalog',
    role: '9 Live Android Apps · Kotlin, Jetpack Compose & SQLite FTS5',
    affiliations: ['Legal Reference Suite', 'Vellore Ads', 'Verified Play Dev'],
    quote:
      'Engineered an offline-first Android legal suite across 9 live Google Play releases with SQLite FTS5 full-text statute search, alongside Compose-powered regional discovery in Vellore Ads.',
    linkLabel: 'Browse 9 Live Android Apps',
    linkUrl: 'https://play.google.com/store/apps/dev?id=6402688056588359844',
    accent: '#367552',
  },
  {
    id: 'opensource',
    tag: 'OPEN SOURCE',
    shortName: 'GitHub',
    name: 'macOS & Open Source Engineering',
    role: '55+ Repositories · Swift, AppKit, React & Three.js',
    affiliations: ['CleanYourMacKeyboard', 'News Radar', 'CodeShift'],
    quote:
      'Publishing zero-bloat developer utilities like CleanYourMacKeyboard (CGEventTap), live geopolitical signal radars, and interactive WebGL portfolios with self-hosted assets and transparent code.',
    linkLabel: 'Explore @kaushalboii on GitHub',
    linkUrl: 'https://github.com/kaushalboii',
    accent: '#8c4b2c',
  },
];

export const STUDIO_METRICS = [
  { number: '9', title: 'Live Android Apps', sub: 'Verified Google Play Store legal & local apps', tone: 'emerald' },
  { number: '3', title: 'Live iOS Releases', sub: 'ZenLife, Viana 360 & Viana Buy on App Store', tone: 'purple' },
  { number: '55+', title: 'GitHub Repositories', sub: 'Native macOS tools, WebGL decks & OSS', tone: 'warm' },
  { number: '0ms', title: 'Bloat Tolerance', sub: 'Offline FTS5 search & native OS event hooks', tone: 'ink' },
];

export const JOURNEY_MILESTONES = [
  {
    id: 'macos',
    period: '01 · NATIVE MACOS & CGEVENTTAP',
    title: 'Solving real daily hardware friction first',
    text: 'Built CleanYourMacKeyboard in pure Swift and AppKit using CGEventTap so anyone can clean their Mac keyboard safely without rebooting or trusting bloated background daemons.',
    badge: 'Swift · AppKit',
    accent: '#ff5a26',
  },
  {
    id: 'ios',
    period: '02 · IOS & AUDIO / IOT SYSTEMS',
    title: 'Shipping ZenLife, Viana 360 & Viana Buy to iOS',
    text: 'Translated complex AVAudioEngine audio nodes, Combine IoT streams, and CoreData commerce states into calm, responsive SwiftUI screens published on the Apple App Store.',
    badge: '3 Live iOS Apps',
    accent: '#4a7cb5',
  },
  {
    id: 'android',
    period: '03 · VERIFIED GOOGLE PLAY CATALOG',
    title: 'Offline legal indexing across 9 live Android apps',
    text: 'Engineered sub-10ms SQLite FTS5 full-text statute lookup and Jetpack Compose Material 3 UI across a verified Google Play catalog serving real users across India.',
    badge: '9 Live Play Apps',
    accent: '#418c64',
  },
  {
    id: 'wildarion',
    period: '04 · WILDARION & WEBGL CRAFT',
    title: 'Founding Wildarion Technologies in Vellore & Chennai',
    text: 'Bringing native rigor into the browser with News Radar, CodeShift, KM—61 Three.js, and this Studio Edition while leading software delivery at Wildarion.',
    badge: 'Founder · Wildarion',
    accent: '#674785',
  },
];
