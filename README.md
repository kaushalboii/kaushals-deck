<div align="center">
  <a href="https://kaushalboii.github.io/kaushals-deck/">
    <img src="public/icon.svg" alt="KM-61 Mechanical Portfolio Icon" width="88" height="88" />
  </a>

  <h1>KM—61 · Kaushal Maran's 3D Keyboard Portfolio</h1>

  <p>
    <strong>An interactive Three.js + React mechanical keyboard portfolio for M Kaushal Maran</strong><br />
    <em>Founder of Wildarion Technologies · Verified Google Play Developer · Apple Developer</em>
  </p>

  <p>
    <a href="https://kaushalboii.github.io/kaushals-deck/">
      <img src="https://img.shields.io/badge/Live%20Site-kaushalboii.github.io-ff5a26?style=for-the-badge&logo=githubpages&logoColor=white" alt="Live Site" />
    </a>
    <a href="https://github.com/kaushalboii/kaushals-deck/actions/workflows/deploy.yml">
      <img src="https://img.shields.io/github/actions/workflow/status/kaushalboii/kaushals-deck/deploy.yml?branch=main&style=for-the-badge&label=Deploy&color=1f2328" alt="GitHub Pages Deploy" />
    </a>
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-ea580c?style=for-the-badge" alt="MIT License" />
    </a>
    <a href="SECURITY.md">
      <img src="https://img.shields.io/badge/Security-Policy-2563eb?style=for-the-badge&logo=shield&logoColor=white" alt="Security Policy" />
    </a>
  </p>

  <p>
    <a href="#preview">Preview</a> ·
    <a href="#features">Features</a> ·
    <a href="#shipped-work">Shipped Work</a> ·
    <a href="#tech-stack">Tech Stack</a> ·
    <a href="#getting-started">Getting Started</a> ·
    <a href="#security">Security</a> ·
    <a href="#license">License</a>
  </p>
</div>

---

## Preview

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Hero — Dark Mode (<code>#0e0d0c</code>)</strong><br />
      <img src="docs/readme/hero-dark.png" alt="Kaushal Maran 3D Keyboard Portfolio in Dark Mode" />
    </td>
    <td width="50%" align="center">
      <strong>Hero — Light Mode (<code>#ece8df</code>)</strong><br />
      <img src="docs/readme/hero-light.png" alt="Kaushal Maran 3D Keyboard Portfolio in Light Mode" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Terminal Entry Gate</strong><br />
      <img src="docs/readme/gate.png" alt="Interactive macOS Terminal Entry Gate" />
    </td>
    <td width="50%" align="center">
      <strong>KM-61 Switch Deck &amp; Tactile <code>wave</code> Button</strong><br />
      <img src="docs/readme/deck-3d.png" alt="KM-61 Mechanical Switch Deck and Wave Tactile Button" />
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <strong>Selected Work &amp; Exploded 3D Keycap Field</strong><br />
      <img src="docs/readme/work-3d.png" alt="Selected Work 01/08 CleanYourMac with Portrait and Exploded 3D Keycaps" width="88%" />
    </td>
  </tr>
</table>

---

## Features

- **Real-Time 3D Mechanical Keyboard (`Three.js`)**: Custom-modeled 61-key chassis (`KM—61`) with procedural anodized keycaps, embossed switch stems, cream `KAUSHAL MARAN` signature caps, an accent `↵` Return key, and a physical top-right **`wave`** ripple trigger button rendered directly on the keyboard frame.
- **Website Light & Dark Theme Switcher**: Dedicated navbar **`light` / `dark`** switch that coordinates page surfaces, typography contrast, 3D lighting, background atmosphere, and `localStorage` persistence.
- **Terminal Entry Gate (`~ % open kaushal-maran`)**: Animated shell preloader showing platform scope (`ios · android · macos · webgl`), live loading progress, and audio opt-in / mute (`m` — `enter without sound`) before launching the 3D assembly sequence.
- **Scroll-Choreographed 3D Camera & Exploded Keycaps**: Smoothly interpolates the keyboard from the assembled hero view to an exploded keycap cluster revealing the custom founder portrait (`public/portrait.png`), a live **Interactive Stack** rack, and an 8-keycap **Selected Work** dock.
- **8 Interactive 3D OLED Mini-Screens**: Selecting any project renders a live CanvasTexture interface inside the 3D scene (`CleanYourMac` Keyboard Shield, `ZenLife`, `Viana 360`, `Viana Buy`, `Legal Suite`, `Vellore Ads`, `News Radar`, and `CodeShift`).
- **Procedural Mechanical Switch Audio**: Synthesizes tactile key-press acoustics natively through the Web Audio API on keystroke or 3D raycasted key clicks without shipping external audio MP3 bundles.
- **Zero External CDN Fonts**: Ships self-hosted `.woff2` font families locally under [`src/fonts/`](src/fonts).

---

## Keyboard & Site Controls

| Input / Control | Action |
| --------------- | ------ |
| **Any keyboard key (`A–Z`, `0–9`, `Enter`)** | Depresses the matching 3D keycap and triggers synthesized switch audio |
| **`wave` key (3D chassis top-right)** | Fires a synchronized mechanical wave ripple across the switch matrix |
| **Navbar `sound` button** | Mutes/unmutes procedural Web Audio switch feedback (`localStorage`) |
| **Navbar `light` / `dark` button** | Toggles the entire site and WebGL viewport between light and dark themes |
| **Project keycaps (`01` – `08`)** | Focuses the corresponding shipped product and updates its live 3D mini-screen |
| **`Esc` / Scroll during intro** | Fast-forwards the opening keycap assembly sequence |

---

## Shipped Work

Interactive products featured on the 3D deck (defined in [`src/data/kaushal.js`](src/data/kaushal.js)):

| # | Product | Platform & Stack | Live 3D Demo Module |
| :-: | ------- | ---------------- | ------------------- |
| `01` | **CleanYourMac** | `macOS` · `Swift` · `AppKit` · `CGEventTap` | `cleanmac` |
| `02` | **ZenLife** | `iOS` · `SwiftUI` · `AVAudioEngine` | `zenlife` |
| `03` | **Viana 360** | `iOS` · `Combine` · `IoT` | `viana360` |
| `04` | **Viana Buy** | `iOS` · `SwiftUI` · `Commerce` | `vianabuy` |
| `05` | **Legal Suite** | `Android` · `9 Live Apps` · `SQLite FTS5` | `legal` |
| `06` | **Vellore Ads** | `Android` · `Jetpack Compose` | `vellore` |
| `07` | **News Radar** | `Web` · `Live Map` · `Data` | `news` |
| `08` | **CodeShift** | `Web` · `Developer Tools` | `codeshift` |

<details>
<summary><strong>Click to inspect Beyond Code &amp; Stack Groups rendered on the deck</strong></summary>

### Technical Stack Groups
- **Apple**: `Swift`, `SwiftUI`, `AppKit`, `AVAudioEngine`, `CoreData`
- **Android**: `Kotlin`, `Jetpack Compose`, `Room DB`, `SQLite FTS5`
- **Web & 3D**: `Three.js`, `React`, `Next.js`, `GLSL`, `TypeScript`
- **Systems & AI**: `CGEventTap`, `Combine`, `WebSockets`, `PyTorch`, `Node.js`

### Beyond Code Highlights
- **Wildarion Technologies** — Founder & Lead Engineer
- **Verified Google Play Dev** — 9 live Android apps
- **Apple App Store** — 3 live iOS releases
- **55+ GitHub Repos** — Open source & macOS tools

</details>

---

## Tech Stack

| Layer | Technology | Version / Role |
| ----- | ---------- | -------------- |
| **UI Framework** | React & ReactDOM | `^19.3.1` (`src/App.jsx`, `src/main.jsx`) |
| **3D Engine** | Three.js | `^0.172.0` (`src/scene/KeyboardScene.js`, `demos.js`) |
| **Build Tool** | Vite | `^6.1.0` (`vite.config.js`, `base: './'`) |
| **Audio** | Web Audio API | Procedural key acoustics (`src/scene/sound.js`) |
| **CI/CD** | GitHub Actions + Pages | Auto-deploy from `main` (`.github/workflows/deploy.yml`) |

---

## Getting Started

### Prerequisites

- **Node.js** `20+` (matches `.github/workflows/deploy.yml`)
- **npm** `10+`

### Local Development

```bash
# 1. Clone the repository
git clone https://github.com/kaushalboii/kaushals-deck.git
cd kaushals-deck

# 2. Install dependencies
npm install

# 3. Start the Vite dev server
npm run dev
```

### Production Build & Preview

```bash
# Generate optimized static bundle in ./dist
npm run build

# Preview the production bundle locally
npm run preview
```

---

## Project Structure

```text
kaushals-deck/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Pages CI/CD pipeline (Node 20 -> ./dist)
├── docs/
│   └── readme/                 # Captured screenshots used in README.md
│       ├── deck-3d.png
│       ├── gate.png
│       ├── hero-dark.png
│       ├── hero-light.png
│       └── work-3d.png
├── public/
│   ├── .nojekyll               # Prevents Jekyll filtering on GitHub Pages
│   ├── icon.svg                # Dedicated KM-61 keyboard vector favicon
│   └── portrait.png            # Founder portrait revealed behind exploded keys
├── src/
│   ├── data/
│   │   └── kaushal.js          # Profile metadata, 8 projects, stack groups & milestones
│   ├── fonts/                  # Self-hosted WOFF2 typography files
│   ├── scene/
│   │   ├── KeyboardScene.js    # Three.js KM-61 mesh, lighting, camera & raycasting
│   │   ├── demos.js            # 8 procedural 3D OLED screen demos
│   │   └── sound.js            # Web Audio mechanical switch sound synthesizer
│   ├── styles/
│   │   └── main.css            # Light/dark theme tokens, layout & gate styling
│   ├── App.jsx                 # Terminal gate, navigation, scroll sections & modal UI
│   └── main.jsx                # React root mount
├── index.html                  # Document shell & favicon declaration
├── LICENSE                     # MIT License
├── package.json                # Dependencies & Vite scripts
├── README.md                   # Project documentation
├── SECURITY.md                 # Vulnerability disclosure & threat-surface policy
└── vite.config.js              # Vite configuration (relative base path `./`)
```

---

## Security

This portfolio is a **pure client-side static application** containing no backend credentials, external analytics, or telemetry scripts. Full architectural notes and responsible disclosure instructions are documented in [`SECURITY.md`](SECURITY.md).

- **Report vulnerabilities privately**: [kaushalmaranm@gmail.com](mailto:kaushalmaranm@gmail.com)

---

## License

Licensed under the **MIT License** — see [`LICENSE`](LICENSE) for full copyright and permission details.

---

<div align="center">
  <p>
    Built by <strong>M Kaushal Maran</strong> (<a href="https://github.com/kaushalboii">@kaushalboii</a>) ·
    <a href="https://sarveshmsm15.github.io/WILDARION/">Wildarion Technologies</a> ·
    <a href="https://www.linkedin.com/in/kaushal-maran">LinkedIn</a> ·
    <a href="https://play.google.com/store/apps/dev?id=6402688056588359844">Google Play</a> ·
    <a href="https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286">App Store</a>
  </p>
</div>
