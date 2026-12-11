export const PROFILE = {
  name: 'kaushal maran',
  badge: 'KM—61',
  nameRows: [
    ['K', 'A', 'U', 'S', 'H', 'A', 'L'],
    ['M', 'A', 'R', 'A', 'N', '↵']
  ],
  headline: 'I build software for *iOS, Android, macOS* and the web.',
  meta: ['founder · wildarion tech', 'verified google play dev', 'vellore & chennai, in'],
  aboutBefore: 'Different *platforms.*',
  aboutAfter: 'Same habit: architect it, *then ship it.*',
  email: 'kaushalmaranm@gmail.com',
  cv: 'https://github.com/kaushalboii',
  cvLabel: 'github ↗',
  links: [
    { label: 'wildarion', url: 'https://sarveshmsm15.github.io/WILDARION/' },
    { label: 'github', url: 'https://github.com/kaushalboii' },
    { label: 'google play', url: 'https://play.google.com/store/apps/dev?id=6402688056588359844' },
    { label: 'app store', url: 'https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286' },
    { label: 'linkedin', url: 'https://www.linkedin.com/in/kaushal-maran' }
  ]
};

export const PROJECTS = [
  {
    num: '01',
    title: 'CleanYourMac',
    desc: 'Native macOS menu bar keyboard-lock utility built with Swift, AppKit & CGEventTap for Apple Silicon & Intel — live open source.',
    tags: 'macos · swift · appkit',
    url: 'https://kaushalboii.github.io/CleanYourMacKeyboard/',
    cta: 'open live',
    demo: 'cleanmac',
    uses: ['Swift', 'AppKit', 'CGEventTap']
  },
  {
    num: '02',
    title: 'ZenLife',
    desc: '432 Hz Solfeggio sound-relief and mindfulness iOS app built with SwiftUI, AVAudioEngine & CoreData — live on the Apple App Store.',
    tags: 'ios · swiftui · audio',
    url: 'https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286',
    cta: 'app store',
    demo: 'zenlife',
    uses: ['Swift', 'SwiftUI', 'AVAudioEngine', 'CoreData']
  },
  {
    num: '03',
    title: 'Viana 360',
    desc: 'Real-time IoT telemetry radar and bio-ID operator iOS app engineered with Swift, SwiftUI, Combine & WebSockets — live on the App Store.',
    tags: 'ios · combine · iot',
    url: 'https://apps.apple.com/in/app/viana-360/id6760163659',
    cta: 'app store',
    demo: 'viana360',
    uses: ['Swift', 'SwiftUI', 'Combine', 'WebSockets']
  },
  {
    num: '04',
    title: 'Viana Buy',
    desc: 'Quick-commerce iOS app crafted with Swift & SwiftUI for snappy catalog browsing and instant mobile checkout — live on the App Store.',
    tags: 'ios · swiftui · commerce',
    url: 'https://apps.apple.com/in/app/viana-buy/id6772468488',
    cta: 'app store',
    demo: 'vianabuy',
    uses: ['Swift', 'SwiftUI', 'Combine']
  },
  {
    num: '05',
    title: 'Legal Suite',
    desc: '9 live Google Play Android apps: BNSS 2023, BNS 2023, BSA 2023, CPC, POSH, Police Act, Constitution of India, Election 2026 & Vellore Ads.',
    tags: 'android · 9 live apps',
    url: 'https://play.google.com/store/apps/dev?id=6402688056588359844',
    cta: 'google play',
    demo: 'legal',
    uses: ['Kotlin', 'Jetpack Compose', 'Room DB', 'SQLite FTS5']
  },
  {
    num: '06',
    title: 'Vellore Ads',
    desc: 'Hyper-local B2B & B2C service discovery Android app on Google Play connecting Vellore residents with verified experts and ratings.',
    tags: 'android · jetpack compose',
    url: 'https://play.google.com/store/apps/details?id=com.velloreads.app&hl=en_IN',
    cta: 'google play',
    demo: 'vellore',
    uses: ['Kotlin', 'Jetpack Compose', 'Room DB']
  },
  {
    num: '07',
    title: 'News Radar',
    desc: 'Real-time geotagged India News Radar tracking civic, climate, economy & governance dispatches across 100+ Indian cities.',
    tags: 'web · live map · data',
    url: 'https://kaushalboii.github.io/Live-news-updated-India/',
    cta: 'view live',
    demo: 'news',
    uses: ['TypeScript', 'React', 'Three.js']
  },
  {
    num: '08',
    title: 'CodeShift',
    desc: 'Fast browser-first developer code transformation utility paired with Color Combinations & Nothing to Listen To — live on GitHub Pages.',
    tags: 'web · developer tools',
    url: 'https://kaushalboii.github.io/codeshift/',
    cta: 'view live',
    demo: 'codeshift',
    uses: ['TypeScript', 'React', 'GLSL', 'Node.js']
  }
];

export const STACK_GROUPS = [
  { label: 'apple', items: ['Swift', 'SwiftUI', 'AppKit', 'AVAudioEngine', 'CoreData'] },
  { label: 'android', items: ['Kotlin', 'Jetpack Compose', 'Room DB', 'SQLite FTS5'] },
  { label: 'web & 3d', items: ['Three.js', 'React', 'Next.js', 'GLSL', 'TypeScript'] },
  { label: 'systems & ai', items: ['CGEventTap', 'Combine', 'WebSockets', 'PyTorch', 'Node.js'] }
];

export const BEYOND_ITEMS = [
  { title: 'Wildarion Technologies', meta: 'founder & lead engineer' },
  { title: 'Verified Google Play Dev', meta: '9 live android apps' },
  { title: 'Apple App Store', meta: '3 live iOS releases' },
  { title: '55+ GitHub Repos', meta: 'open source & macOS tools' }
];
