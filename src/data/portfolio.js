export const PROFILE = {
  brand: 'CodeWithKaushal',
  fullName: 'M Kaushal Maran',
  displayName: 'Kaushal Maran M',
  role: 'Founder of Wildarion Technologies · Verified Google Play Developer',
  shortRole: 'MOBILE & SYSTEMS',
  location: 'Vellore & Chennai, IN',
  email: 'kaushalmaranm@gmail.com',
  bio: [
    'Founder of Wildarion Technologies and a Verified Google Play Developer, building native iOS apps (ZenLife, Viana 360, Viana Buy), 9 live Android apps on Google Play, macOS utilities, and interactive web platforms.',
    'From SwiftUI, AppKit, and Jetpack Compose to Three.js GLSL shaders and offline-first SQLite FTS5 systems — every layer is architected and shipped end to end.'
  ],
  stats: [
    { label: 'App Store', value: '3 Live iOS Apps' },
    { label: 'Google Play', value: '9 Verified Android Apps' },
    { label: 'macOS & Web', value: 'Open Source & Live Tools' },
    { label: 'Studio', value: 'Wildarion Technologies' }
  ],
  socials: [
    { label: 'Email', value: 'kaushalmaranm@gmail.com', href: 'mailto:kaushalmaranm@gmail.com' },
    { label: 'Wildarion Tech', value: 'sarveshmsm15.github.io/WILDARION', href: 'https://sarveshmsm15.github.io/WILDARION/' },
    { label: 'GitHub', value: 'github.com/kaushalboii', href: 'https://github.com/kaushalboii' },
    { label: 'LinkedIn', value: 'in/kaushal-maran', href: 'https://www.linkedin.com/in/kaushal-maran' },
    { label: 'Google Play', value: '9 Live Apps · Verified Dev', href: 'https://play.google.com/store/apps/dev?id=6402688056588359844' },
    { label: 'App Store', value: 'ZenLife · Viana 360 · Viana Buy', href: 'https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286' }
  ]
};

export const BOARD_MESSAGES = [
  ['AVAILABLE FOR WORK', 'MOBILE & SYSTEMS  '],
  ['VELLORE & CHENNAI ', 'IST TIME  {time}  '],
  ['WILDARION TECH    ', 'FOUNDER & BUILDER '],
  ['15+ APPS SHIPPED  ', 'IOS ANDROID MACOS ']
];

export const HOLO_PANELS = {
  projects: {
    index: '[01 - Works]',
    title: 'Selected work',
    screen: 'WORKS',
    body: `
      <ul class="holo-list">
        <li class="holo-row">CleanYourMacKeyboard <span>macOS</span></li>
        <li class="holo-row">ZenLife · Viana 360 &amp; Buy <span>iOS</span></li>
        <li class="holo-row">Legal Suite &amp; Vellore Ads <span>9 Android</span></li>
        <li class="holo-row">CodeShift · News Radar <span>Web</span></li>
      </ul>
      <p class="holo-note">Each disk in the rack holds a shipped product or architecture study. Open Works to inspect them.</p>`
  },
  about: {
    index: '[02 - About]',
    title: 'Kaushal Maran M',
    screen: 'ABOUT',
    body: `
      <p>Founder of <strong>Wildarion Technologies</strong> and Verified Google Play Developer based in Vellore &amp; Chennai, IN.</p>
      <p>Architecting native iOS (ZenLife, Viana 360, Viana Buy), 9 Android apps on Google Play, macOS utilities (CleanYourMacKeyboard), and WebGL platforms.</p>
      <h3 class="holo-subtitle">Links &amp; Contact</h3>
      <ul class="holo-list">
        <li class="holo-row">Email <a href="mailto:kaushalmaranm@gmail.com">kaushalmaranm@gmail.com</a></li>
        <li class="holo-row">GitHub <a href="https://github.com/kaushalboii" target="_blank" rel="noopener noreferrer">@kaushalboii ↗</a></li>
        <li class="holo-row">LinkedIn <a href="https://www.linkedin.com/in/kaushal-maran" target="_blank" rel="noopener noreferrer">kaushal-maran ↗</a></li>
        <li class="holo-row">Google Play <a href="https://play.google.com/store/apps/dev?id=6402688056588359844" target="_blank" rel="noopener noreferrer">9 Live Apps ↗</a></li>
        <li class="holo-row">App Store <a href="https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286" target="_blank" rel="noopener noreferrer">3 iOS Apps ↗</a></li>
        <li class="holo-row">Wildarion <a href="https://sarveshmsm15.github.io/WILDARION/" target="_blank" rel="noopener noreferrer">Studio Site ↗</a></li>
      </ul>`
  },
  resume: {
    index: '[03 - Resume]',
    title: 'Resume',
    screen: 'RESUME',
    body: `
      <ul class="holo-list">
        <li class="holo-row">Wildarion Technologies <span>Founder</span></li>
        <li class="holo-row">Google Play Store <span>9 Verified Apps</span></li>
        <li class="holo-row">Apple App Store <span>3 iOS Apps</span></li>
        <li class="holo-row">CleanYourMacKeyboard <span>macOS Swift</span></li>
      </ul>
      <p class="holo-note">Click the paper sheet on the desk (or press [3]) to read pages 1–2 directly.</p>`
  },
  message: {
    index: '[05 - Message]',
    title: 'Leave a message',
    screen: 'MESSAGE',
    body: `
      <p>Send a note directly to <strong>kaushalmaranm@gmail.com</strong> regarding mobile apps, systems engineering, or Wildarion collaborations.</p>`
  }
};

export const WORKS_ITEMS = [
  {
    slug: 'cleanmac',
    folder: 'projects',
    name: 'CleanYourMacKeyboard',
    subtitle: 'Native macOS Menu Bar Utility',
    year: '2025–2026',
    accent: '#e2231a',
    cover: './projects/cleanmac/01.jpg',
    icon: './clients/cleanmac.webp',
    stack: ['Swift', 'AppKit', 'CGEventTap', 'macOS 14+'],
    liveUrl: 'https://kaushalboii.github.io/CleanYourMacKeyboard/',
    repoUrl: 'https://github.com/kaushalboii/CleanYourMacKeyboard',
    summary: 'Native macOS menu bar keyboard-lock utility built with Swift, AppKit & CGEventTap for Apple Silicon & Intel — letting Mac users safely wipe their keyboard without accidental inputs.',
    caseStudy: {
      number: '01',
      title: 'Locking every Mac key cleanly at the Quartz event tap layer without breaking accessibility ergonomics',
      intro: [
        'Wiping down a MacBook Pro keyboard triggers dozens of phantom shortcuts, Spotlight launches, and sleep toggles. CleanYourMacKeyboard sits quietly in the menu bar and shields the keyboard on demand.'
      ],
      meta: [
        ['Role', 'Creator & macOS Engineer'],
        ['Stack', 'Swift · AppKit · CGEventTap'],
        ['Compatibility', 'Apple Silicon & Intel (macOS 14+)'],
        ['Distribution', 'Open Source · GitHub Pages']
      ],
      sections: [
        {
          label: 'Context',
          lead: 'Why a menu bar utility needed low-level Quartz interception',
          text: [
            'High-level NSEvent monitors can observe keystrokes, but they cannot suppress system-reserved presses or prevent accidental shortcuts across every running app.',
            'Using CoreGraphics CGEventTap, CleanYourMacKeyboard intercepts HID keyDown, keyUp, and flagsChanged events before they reach the window server while preserving a deterministic unlock combo.'
          ],
          stats: [
            { value: '0ms', caption: 'perceived input lag when unlocked — zero background polling' },
            { value: '1-click', caption: 'menu bar toggle + live visual keyboard shield feedback' },
            { value: 'Universal', caption: 'compiled natively for Apple Silicon & Intel Macs' }
          ]
        },
        {
          label: 'Architecture',
          lead: 'Safe fail-open design with visual keycap feedback',
          points: [
            { number: '01', title: 'CGEventTap Event Interception', body: 'Captures all keyboard events across spaces while strictly keeping an emergency unlock chord + timeout safety.' },
            { number: '02', title: 'Live Shield HUD', body: 'Displays a tactile dark MacBook keyboard layout showing lock state and active modifier keys.' },
            { number: '03', title: 'Lightweight Footprint', body: 'Pure Swift + AppKit with no Electron runtime, running under minimal memory in the macOS status bar.' }
          ]
        }
      ]
    }
  },
  {
    slug: 'zenlife',
    folder: 'projects',
    name: 'ZenLife',
    subtitle: '432 Hz Sound Relief · iOS',
    year: '2025–2026',
    accent: '#c04be8',
    cover: './projects/zenlife/01.jpg',
    icon: './clients/zenlife.webp',
    stack: ['Swift', 'SwiftUI', 'AVAudioEngine', 'CoreData'],
    liveUrl: 'https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286',
    summary: '432 Hz Solfeggio sound-relief and mindfulness iOS app built with SwiftUI, AVAudioEngine & CoreData — live on the Apple App Store.',
    caseStudy: {
      number: '02',
      title: 'Precision 432 Hz acoustic synthesis and offline-first mindfulness sessions on iOS',
      intro: [
        'ZenLife delivers calming Solfeggio frequencies, ambient sound layering, and guided breathing timers with zero streaming dependency.'
      ],
      meta: [
        ['Role', 'iOS Architect & Designer'],
        ['Stack', 'Swift · SwiftUI · AVAudioEngine · CoreData'],
        ['Platform', 'Apple App Store (iOS)'],
        ['Status', 'Live in Production']
      ],
      sections: [
        {
          label: 'Context',
          lead: 'Real-time audio graphs instead of static compressed loops',
          text: [
            'Most meditation apps stream heavy audio files over cellular data and stutter during transitions. ZenLife uses AVAudioEngine mixing nodes and CoreData persistence so sessions start instantaneously offline.'
          ],
          stats: [
            { value: '432 Hz', caption: 'precision-tuned Solfeggio tone synthesis & layering' },
            { value: '100%', caption: 'offline-ready session playback & CoreData history' },
            { value: '120 FPS', caption: 'fluid SwiftUI breathing & waveform animations' }
          ]
        },
        {
          label: 'Engineering',
          lead: 'Built for calm, battery-friendly background playback',
          points: [
            { number: '01', title: 'AVAudioEngine Mixer Graph', body: 'Crossfades harmonic drones and nature textures seamlessly across lock-screen and background audio sessions.' },
            { number: '02', title: 'CoreData Session Ledger', body: 'Tracks daily mindfulness streaks locally without requiring invasive cloud accounts.' }
          ]
        }
      ]
    }
  },
  {
    slug: 'viana-suite',
    folder: 'projects',
    name: 'Viana 360 & Viana Buy',
    subtitle: 'IoT Telemetry & Commerce · iOS',
    year: '2026',
    accent: '#f59e0b',
    cover: './projects/viana-360/01.jpg',
    icon: './clients/viana360.webp',
    stack: ['Swift', 'SwiftUI', 'Combine', 'WebSockets'],
    liveUrl: 'https://apps.apple.com/in/app/viana-360/id6760163659',
    repoUrl: 'https://apps.apple.com/in/app/viana-buy/id6772468488',
    summary: 'Real-time IoT telemetry radar (Viana 360) and quick-commerce (Viana Buy) iOS apps engineered with Swift, SwiftUI & Combine — live on the Apple App Store.',
    caseStudy: {
      number: '03',
      title: 'Dual iOS apps bridging live field telemetry and fast mobile commerce',
      intro: [
        'Viana 360 equips operators with live bio-ID access and real-time telemetry updates, paired alongside Viana Buy for streamlined mobile ordering.'
      ],
      meta: [
        ['Role', 'Lead iOS Developer'],
        ['Stack', 'Swift · SwiftUI · Combine · WebSockets'],
        ['Platform', 'Apple App Store (2 Live Apps)'],
        ['Year', '2026']
      ],
      sections: [
        {
          label: 'Overview',
          lead: 'Reactive pipelines for real-time state updates',
          text: [
            'Built around Combine publishers and resilient WebSocket reconnect loops so live telemetry cards stay synchronized even across spotty mobile networks.'
          ],
          stats: [
            { value: '2', caption: 'companion iOS apps live on the Apple App Store' },
            { value: 'Combine', caption: 'reactive state pipelines driving instant UI updates' }
          ]
        }
      ]
    }
  },
  {
    slug: 'legal-suite',
    folder: 'case-studies',
    name: 'Google Play Legal & Civic Suite',
    subtitle: '9 Live Android Apps',
    year: '2025–2026',
    accent: '#38bdf8',
    cover: './projects/vellore-ads/01.jpg',
    icon: './clients/bnss.webp',
    stack: ['Kotlin', 'Jetpack Compose', 'Room DB', 'SQLite FTS5'],
    liveUrl: 'https://play.google.com/store/apps/dev?id=6402688056588359844',
    summary: '9 live Google Play Android apps as a Verified Google Play Developer: BNSS 2023, BNS 2023, BSA 2023, CPC Act, POSH Act, Police Act, Constitution of India, Election 2026, and Vellore Ads.',
    caseStudy: {
      number: '04',
      title: 'Engineering 9 fast, offline-first Android reference & local discovery apps on Google Play',
      intro: [
        'Advocates, law students, and citizens across India need instant offline lookup of statutory sections—without ad-bloated PDF viewers or slow network roundtrips.'
      ],
      meta: [
        ['Developer', 'Verified Google Play Developer'],
        ['Apps Shipped', '9 Live Android Applications'],
        ['Stack', 'Kotlin · Jetpack Compose · Room · SQLite FTS5'],
        ['Region', 'India (Google Play)']
      ],
      sections: [
        {
          label: 'Catalog',
          lead: 'Nine production Android apps serving legal & civic users',
          cards: [
            { title: 'BNSS · BNS · BSA 2023', body: ['Three dedicated pocket reference apps covering India’s updated criminal & evidence statutes with instant section search.'] },
            { title: 'CPC · POSH · Police Act', body: ['Structured chapter navigation, bookmarking, and clean typography for Civil Procedure, Workplace Safety, and Police statutes.'] },
            { title: 'Constitution & Election 2026', body: ['Offline Constitutional articles, amendments, and live civic election reference tools built in Jetpack Compose.'] },
            { title: 'Vellore Ads Marketplace', body: ['Hyper-local B2B & B2C service directory connecting Vellore residents with verified businesses, ratings, and contacts.'] }
          ]
        },
        {
          label: 'Architecture',
          lead: 'Sub-millisecond full-text search with SQLite FTS5',
          text: [
            'Each reference app pre-populates a compact Room database indexed with SQLite FTS5 virtual tables. Users can query section numbers, keywords, or act chapters offline in milliseconds.'
          ],
          stats: [
            { value: '9', caption: 'verified live Android apps published on Google Play' },
            { value: '<15ms', caption: 'offline SQLite FTS5 statutory query latency' },
            { value: '100%', caption: 'Jetpack Compose reactive UI across Android devices' }
          ]
        }
      ]
    }
  },
  {
    slug: 'india-news-radar',
    folder: 'projects',
    name: 'Live News India & Web Suite',
    subtitle: 'News Radar · CodeShift · Tools',
    year: '2025–2026',
    accent: '#0ea5e9',
    cover: './projects/india-news-radar/01.jpg',
    icon: './clients/indianlaw.webp',
    stack: ['WebGL', 'Interactive Maps', 'CodeShift', 'GitHub Pages'],
    liveUrl: 'https://kaushalboii.github.io/Live-news-updated-India/',
    repoUrl: 'https://github.com/kaushalboii/Live-news-updated-India',
    summary: 'Real-time geotagged India News Radar alongside open web utilities: CodeShift, Nothing to Listen To, and Color Combinations.',
    caseStudy: {
      number: '05',
      title: 'Real-time geotagged intelligence & focused developer web tools',
      intro: [
        'A suite of browser-native platforms built for speed and clarity—ranging from a live geotagged India news map to developer utilities.'
      ],
      meta: [
        ['Role', 'Full-Stack & Systems Engineer'],
        ['Projects', 'News Radar · CodeShift · Color Combinations · Nothing to Listen To'],
        ['Hosting', 'GitHub Pages · Zero-bloat static builds']
      ],
      sections: [
        {
          label: 'Web Platforms',
          lead: 'Four focused web products live today',
          points: [
            { number: '01', title: 'Live News India Radar', body: 'Geotagged regional intelligence map tracking civic, climate, economy, and governance detections across 100+ Indian cities.' },
            { number: '02', title: 'CodeShift', body: 'Fast developer code transformation & inspection workspace running directly in the browser.' },
            { number: '03', title: 'Nothing to Listen To', body: 'Minimalist ambient sound & curated focus listening room with zero friction.' },
            { number: '04', title: 'Color Combinations', body: 'Interactive contrast-checked color palette explorer for product designers and frontend engineers.' }
          ]
        }
      ]
    }
  },
  {
    slug: 'wildarion',
    folder: 'case-studies',
    name: 'Wildarion Technologies',
    subtitle: 'Founder · Product Studio',
    year: '2025–2026',
    accent: '#ff6b35',
    cover: './explorations/apps-showcase.png',
    icon: './clients/election.webp',
    stack: ['iOS', 'Android', 'macOS', 'Three.js / WebGL', 'PyTorch'],
    liveUrl: 'https://sarveshmsm15.github.io/WILDARION/',
    repoUrl: 'https://github.com/kaushalboii',
    summary: 'Technology studio founded by M Kaushal Maran — building native mobile apps, macOS tools, WebGL 3D experiences, and AI automation systems.',
    caseStudy: {
      number: '06',
      title: 'Wildarion Technologies: shipping end-to-end software from architecture to store release',
      intro: [
        'Wildarion Technologies is where mobile engineering, tactile UI craft, and systems architecture meet—delivering apps that run smoothly at 120 FPS and ship cleanly to production.'
      ],
      meta: [
        ['Role', 'Founder & Lead Engineer'],
        ['Location', 'Vellore & Chennai, India'],
        ['Capabilities', 'iOS · Android · macOS · WebGL 3D · AI Systems'],
        ['Email', 'kaushalmaranm@gmail.com']
      ],
      sections: [
        {
          label: 'Process',
          lead: 'Code to Production across four disciplines',
          cards: [
            { title: 'Architect', body: ['Offline-first CoreData, Room & SQLite FTS5 systems designed for reliability on every device.'] },
            { title: 'Design', body: ['Tactile SwiftUI, Jetpack Compose, macOS AppKit, and Three.js GLSL shader interfaces.'] },
            { title: 'Engineer', body: ['Clean native codebases across ZenLife, Viana 360, Viana Buy, CleanYourMacKeyboard, and 9 Android apps.'] },
            { title: 'Ship', body: ['Verified releases across Apple App Store, Google Play Store, macOS, and GitHub Pages.'] }
          ]
        }
      ]
    }
  },
  {
    slug: 'codeshift',
    folder: 'projects',
    name: 'CodeShift',
    subtitle: 'Developer Utility · Web',
    year: '2025–2026',
    accent: '#22c55e',
    cover: './explorations/sky-morning.png',
    icon: './clients/cpc.webp',
    stack: ['JavaScript', 'AST / Transforms', 'Browser Tool'],
    liveUrl: 'https://kaushalboii.github.io/codeshift/',
    repoUrl: 'https://github.com/kaushalboii/codeshift',
    summary: 'Browser-first developer code transformation utility built for fast daily workflows — live on GitHub Pages.'
  },
  {
    slug: 'color-combinations',
    folder: 'projects',
    name: 'Color Combinations',
    subtitle: 'Palette System · Web',
    year: '2025–2026',
    accent: '#ec4899',
    cover: './explorations/sky-afternoon.png',
    icon: './clients/posh.webp',
    stack: ['Color Theory', 'UI Tokens', 'Web'],
    liveUrl: 'https://kaushalboii.github.io/color-combinations/#palette-1',
    repoUrl: 'https://github.com/kaushalboii/color-combinations',
    summary: 'Curated UI color combination & palette system explorer with instant copyable tokens — live on GitHub Pages.'
  }
];

export const EXPLORATIONS = [
  {
    id: 'cleanmac',
    title: 'CleanYourMacKeyboard · Shield HUD',
    subtitle: 'macOS Swift + CGEventTap',
    src: './projects/cleanmac/01.jpg'
  },
  {
    id: 'zenlife',
    title: 'ZenLife · 432 Hz Mindfulness',
    subtitle: 'iOS SwiftUI + AVAudioEngine',
    src: './projects/zenlife/01.jpg'
  },
  {
    id: 'viana-360',
    title: 'Viana 360 · IoT Bio Telemetry',
    subtitle: 'iOS SwiftUI + Combine',
    src: './projects/viana-360/01.jpg'
  },
  {
    id: 'vellore-ads',
    title: 'Vellore Ads · Local Discovery',
    subtitle: 'Android Kotlin + Jetpack Compose',
    src: './projects/vellore-ads/01.jpg'
  },
  {
    id: 'india-news-radar',
    title: 'India News Radar · Live Map',
    subtitle: 'Geotagged Intelligence Web App',
    src: './projects/india-news-radar/01.jpg'
  },
  {
    id: 'apps-showcase',
    title: 'Store Apps Showcase · MacBook Stage',
    subtitle: '15+ Shipped Apps & Tools',
    src: './explorations/apps-showcase.png'
  },
  {
    id: 'sky-morning',
    title: 'Volumetric Cirrus Shader · Morning',
    subtitle: 'GLSL Sky Engine · CodeWithKaushal',
    src: './explorations/sky-morning.png'
  },
  {
    id: 'sky-afternoon',
    title: 'Volumetric Dusk Shader · Afternoon',
    subtitle: 'GLSL Sky Engine · CodeWithKaushal',
    src: './explorations/sky-afternoon.png'
  },
  {
    id: 'sky-night',
    title: 'Aurora & Starfield Shader · Night',
    subtitle: 'GLSL Sky Engine · CodeWithKaushal',
    src: './explorations/sky-night.png'
  }
];

export const RESUME_PAGES = [
  {
    header: 'FILE  /  M KAUSHAL MARAN (CODEWITHKAUSHAL)',
    sub: 'FOUNDER · WILDARION TECHNOLOGIES  ·  VERIFIED GOOGLE PLAY DEVELOPER',
    location: 'VELLORE & CHENNAI, IN  ·  kaushalmaranm@gmail.com',
    sections: [
      {
        heading: 'EXPERIENCE & LEADERSHIP',
        items: [
          {
            role: 'Founder & Lead Systems Engineer — Wildarion Technologies',
            period: '2025 – PRESENT',
            points: [
              'Architected & shipped native iOS, Android, macOS, WebGL 3D & AI automation systems end to end.',
              'Engineered offline-first CoreData, Room DB & SQLite FTS5 architectures built for 120 FPS responsiveness.'
            ]
          },
          {
            role: 'Verified Google Play & Apple App Store Publisher',
            period: '2024 – PRESENT',
            points: [
              'Published 3 production iOS apps (ZenLife, Viana 360, Viana Buy) on the Apple App Store.',
              'Published 9 verified Android apps (BNSS, BNS, BSA 2023, CPC, POSH, Police Act, Constitution, Election 2026, Vellore Ads).'
            ]
          }
        ]
      },
      {
        heading: 'SELECTED SHIPPED PRODUCTS',
        items: [
          {
            role: 'CleanYourMacKeyboard (macOS · Swift · AppKit · CGEventTap)',
            period: 'OPEN SOURCE',
            points: [
              'Menu bar keyboard-lock shield for Apple Silicon & Intel Macs with Quartz event tap interception.'
            ]
          },
          {
            role: 'ZenLife · 432 Hz Solfeggio Relief (iOS · AVAudioEngine)',
            period: 'APP STORE',
            points: [
              'Real-time procedural acoustic synthesis & CoreData mindfulness ledger running 100% offline.'
            ]
          }
        ]
      }
    ]
  },
  {
    header: 'TECHNICAL ARCHITECTURE  /  KAUSHAL MARAN M',
    sub: 'NATIVE MOBILE · MACOS · WEBGL SHADERS · AI SYSTEMS',
    location: 'GITHUB.COM/KAUSHALBOII  ·  LINKEDIN.COM/IN/KAUSHAL-MARAN',
    sections: [
      {
        heading: 'CORE STACK & PLATFORMS',
        items: [
          {
            role: 'Apple Ecosystem (iOS & macOS)',
            period: 'SWIFT 5/6',
            points: [
              'SwiftUI, AppKit, Combine, AVAudioEngine, CoreData, CGEventTap, WebSockets, TestFlight & App Store Connect.'
            ]
          },
          {
            role: 'Android Ecosystem (Google Play)',
            period: 'KOTLIN',
            points: [
              'Jetpack Compose, Room Database, SQLite FTS5 Full-Text Search, Material 3, Play Console Release Pipelines.'
            ]
          },
          {
            role: 'Web, 3D Graphics & Intelligence',
            period: 'FULL STACK',
            points: [
              'Three.js, React Three Fiber, Custom GLSL Shaders, GSAP, Next.js, Vite, Node.js, Python & PyTorch.'
            ]
          }
        ]
      },
      {
        heading: 'OPEN WEB PLATFORMS',
        items: [
          {
            role: 'Live News India · CodeShift · Nothing to Listen To · Color Combinations',
            period: 'LIVE ON WEB',
            points: [
              'Geotagged real-time intelligence map, code transform tools, ambient soundscapes & UI color systems.'
            ]
          }
        ]
      }
    ]
  }
];
