<div align="center">
  <a href="https://kaushalboii.github.io/kaushals-deck/studio/">
    <img src="public/favicon.svg" alt="Kaushal Maran Studio Edition Favicon" width="82" height="82" />
  </a>

  <h1>Kaushal Maran — Studio Edition (<code>studio</code> branch)</h1>

  <p>
    <strong>Editorial Creative-Developer Portfolio for M Kaushal Maran</strong><br />
    <em>Founder &amp; Lead Engineer at Wildarion Technologies · Verified Google Play Developer · Apple Developer</em>
  </p>

  <p>
    <a href="https://kaushalboii.github.io/kaushals-deck/studio/">
      <img src="https://img.shields.io/badge/Live%20Studio-kaushalboii.github.io%2Fstudio-674785?style=for-the-badge&logo=githubpages&logoColor=white" alt="Studio Live Site" />
    </a>
    <a href="https://kaushalboii.github.io/kaushals-deck/">
      <img src="https://img.shields.io/badge/KM--61%20Edition-main%20%2F%20km--61-1c1c1b?style=for-the-badge" alt="KM-61 Main Edition" />
    </a>
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-ea580c?style=for-the-badge" alt="MIT License" />
    </a>
    <a href="SECURITY.md">
      <img src="https://img.shields.io/badge/Security-Policy-2563eb?style=for-the-badge&logo=shield&logoColor=white" alt="Security Policy" />
    </a>
  </p>

  <p>
    <a href="#branches--live-urls">Branches &amp; URLs</a> ·
    <a href="#preview">Preview</a> ·
    <a href="#features">Features</a> ·
    <a href="#shipped-ecosystems">Shipped Ecosystems</a> ·
    <a href="#getting-started">Getting Started</a> ·
    <a href="#security">Security</a> ·
    <a href="#license">License</a>
  </p>
</div>

---

## Branches & Live URLs

This repository maintains two independent portfolio editions cleanly separated by branch while serving both simultaneously under GitHub Pages:

| Edition | Branch | Live URL | Documentation |
| ------- | ------ | -------- | ------------- |
| **Studio Edition** *(current branch)* | [`studio`](https://github.com/kaushalboii/kaushals-deck/tree/studio) | [**kaushalboii.github.io/kaushals-deck/studio/**](https://kaushalboii.github.io/kaushals-deck/studio/) | This `README.md` |
| **KM—61 3D Keyboard Deck** | [`main`](https://github.com/kaushalboii/kaushals-deck/tree/main) · [`km-61`](https://github.com/kaushalboii/kaushals-deck/tree/km-61) | [**kaushalboii.github.io/kaushals-deck/**](https://kaushalboii.github.io/kaushals-deck/) | [`README.md` (`km-61`)](https://github.com/kaushalboii/kaushals-deck/blob/km-61/README.md) |

---

## Preview

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Editorial Hero &amp; Crowd Stage</strong><br />
      <img src="docs/readme/studio-hero.png" alt="Kaushal Maran Studio Hero with Crowd Stage and Portrait" />
    </td>
    <td width="50%" align="center">
      <strong>Three.js 3D Perspective Work Ring</strong><br />
      <img src="docs/readme/studio-ring.png" alt="Interactive Three.js 3D Category Ring Showcase" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Category Gallery Drawer &amp; Dock</strong><br />
      <img src="docs/readme/studio-gallery.png" alt="iOS & macOS Category Gallery Drawer and Dock Capsule" />
    </td>
    <td width="50%" align="center">
      <strong>Interactive Toolkit Matrix &amp; GitHub Grid</strong><br />
      <img src="docs/readme/studio-toolkit.png" alt="Tilted Interactive Toolkit Keyboard and GitHub Activity Matrix" />
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <strong>Braided-Cord Journey Timeline (<code>ResizeObserver</code> Bezier SVG)</strong><br />
      <img src="docs/readme/studio-journey.png" alt="Braided Cord Engineering Journey Cards" width="88%" />
    </td>
  </tr>
</table>

---

## Features

- **Editorial Alabaster Canvas & Self-Hosted Typography**: Built on `#fafaf8` studio paper tones, charcoal `#1c1c1b` ink, `#674785` plum accents, and self-hosted `PP Neue Montreal`, `DM Sans`, and italic `Instrument Serif` fonts in [`public/fonts/`](public/fonts).
- **Crowd Hero Stage (`studio-hero`)**: Combines an animated walking pedestrian silhouette strip (`src/assets/open-peeps.png`) with Kaushal's custom portrait (`public/portrait.png`) and animated overhead halo (`MindScribble`).
- **Interactive Three.js 3D Category Ring (`src/components/CategoryRing.jsx`)**: Pointer-draggable curved 3D glassmorphic category panels (`APPLE OS`, `ANDROID`, `WEB & 3D`) with matte tinted backplates, raycast hover pill (`VIEW`), floating **`ring-dock`** capsule controls, **Gallery / Horizontal Strips** view toggle, and **Zoomed Project Lightbox**.
- **Tilted Mechanical Toolkit Keyboard (`#stack`)**: Perspective-tilting 12-key stack matrix (`1–0, A, B`) with physical `keydown` actuation, live inspector panel, and a 36-week SVG GitHub contribution heatmap (`@kaushalboii`).
- **Proven-in-Production Credential Switcher (`#people`)**: Interactive credential explorer across **Wildarion Technologies**, **Apple App Store (3 live iOS apps)**, **Google Play (9 live apps)**, and **Open Source (`@kaushalboii`)**.
- **Braided Purple Cord Journey (`#about`)**: Polaroid milestone cards connected in real time by a `ResizeObserver`-calculated SVG quadratic Bezier braided cord.
- **Orbital Contact Footer (`#contact`)**: Concentric SVG curved-text rings framing an expandable contact card drawer (`kaushalmaranm@gmail.com`) and one-click clipboard copy.

---

## Shipped Ecosystems

Defined in [`src/data/studioData.js`](src/data/studioData.js):

| Category | Featured Releases & Systems | Key Technologies |
| -------- | --------------------------- | ---------------- |
| **Apple OS** | `CleanYourMacKeyboard`, `ZenLife: Stress & Sound Relief`, `Viana 360`, `Viana Buy` | `Swift`, `AppKit`, `SwiftUI`, `CGEventTap`, `AVAudioEngine`, `Combine` |
| **Android & Legal** | `Legal Suite (9 Live Apps)`, `Vellore Ads` | `Kotlin`, `Jetpack Compose`, `Room DB`, `SQLite FTS5` |
| **Web, 3D & Studio** | `News Radar`, `CodeShift`, `KM—61 Mechanical Deck`, `Wildarion Technologies` | `React`, `TypeScript`, `Three.js`, `Vite`, `Web Audio` |

---

## Getting Started

### Prerequisites

- **Node.js** `20+`
- **npm** `10+`

### Local Development & Build

```bash
# 1. Clone and check out the studio branch
git clone -b studio https://github.com/kaushalboii/kaushals-deck.git
cd kaushals-deck

# 2. Install dependencies
npm install

# 3. Start local dev server
npm run dev

# 4. Build static bundle into ./dist & preview locally
npm run build
npm run preview
```

---

## Project Structure

```text
kaushals-deck/ (branch: studio)
├── .github/workflows/deploy.yml   # Dual-branch deploy: main -> /, studio -> /studio/
├── docs/readme/                   # Verified live captures rendered in README.md
├── public/
│   ├── fonts/                     # Self-hosted DM Sans, Instrument Serif & PP Neue Montreal
│   ├── tool-logos/                # SVG framework & tooling icons
│   ├── favicon.svg                # Editorial serif "km" vector icon
│   └── portrait.png               # Kaushal Maran portrait asset
├── src/
│   ├── assets/open-peeps.png      # Walking crowd sprite sheet
│   ├── components/CategoryRing.jsx# Three.js 3D curved category ring, dock & gallery
│   ├── data/studioData.js         # Profile, categories, ecosystems, toolkit & journey data
│   ├── styles/studio.css          # Studio design tokens, crowd hero & braided cord layout
│   ├── utils/artwork.js           # Procedural CanvasTexture covers & project UI posters
│   ├── App.jsx                    # Hero, Toolkit, Credentials, Studio Metrics & Footer
│   └── main.jsx                   # React root mount
├── index.html                     # Document shell & subpath-safe styles
├── LICENSE                        # MIT License
├── SECURITY.md                    # Vulnerability reporting & security architecture
└── vite.config.js                 # Vite config (base: './')
```

---

## Security

This edition runs 100% client-side with zero backend secrets, zero telemetry, and self-hosted font and icon assets. See [`SECURITY.md`](SECURITY.md) for disclosure guidance or email [kaushalmaranm@gmail.com](mailto:kaushalmaranm@gmail.com).

---

## License

Licensed under the **MIT License** — see [`LICENSE`](LICENSE) for full copyright and permission details.

---

<div align="center">
  <p>
    Built by <strong>M Kaushal Maran</strong> (<a href="https://github.com/kaushalboii">@kaushalboii</a>) ·
    <a href="https://kaushalboii.github.io/kaushals-deck/">KM—61 Edition (Main)</a> ·
    <a href="https://sarveshmsm15.github.io/WILDARION/">Wildarion Technologies</a> ·
    <a href="https://www.linkedin.com/in/kaushal-maran">LinkedIn</a> ·
    <a href="https://play.google.com/store/apps/dev?id=6402688056588359844">Google Play</a> ·
    <a href="https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286">App Store</a>
  </p>
</div>
