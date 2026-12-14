export const PROFILE = {
  name: 'Kaushal Maran',
  roleTitle: 'Mobile App & Creative Developer',
  statement:
    'I turn ambitious designs into fast, interactive mobile and web experiences. Native iOS, Android, motion and WebGL — building shipped products and custom software at Wildarion Technologies.',
  countryLabel: 'Based in India',
  howIWork:
    'I don’t just execute what’s handed to me — I bring my own creative instinct into the mix, pushing interactions, animation and visual ideas wherever they’d genuinely elevate the work.',
  closingLine: 'And still working on plenty more.',
  email: 'kaushalmaranm@gmail.com',
  linkedin: 'https://www.linkedin.com/in/kaushal-maran-m-9572622b1/',
  github: 'https://github.com/kaushalboii',
  wildarion: 'https://wildarion-technologies.github.io/wildarion/',
  wildarionV2: 'https://wildarion-technologies.github.io/wildarion/v2/',
  copyright: 'Kaushal Maran - © 2026 - Wildarion Technologies',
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
