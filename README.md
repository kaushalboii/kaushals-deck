<div align="center">
  <a href="https://kaushalboii.github.io/kaushals-deck/voyage/">
    <img src="public/favicon.svg" alt="Kaushal Maran Voyage Edition Favicon" width="82" height="82" />
  </a>

  <h1>Kaushal Maran — Voyage Edition (<code>voyage</code> branch)</h1>

  <p>
    <strong>Watercolor Train-Window &amp; Editorial Case-Study Portfolio for M Kaushal Maran</strong><br />
    <em>Founder &amp; Lead Engineer at <a href="https://wildarion-technologies.github.io/wildarion/">Wildarion Technologies</a> (<a href="https://wildarion-technologies.github.io/wildarion/v2/">Studio v2</a>) · B.Tech IT, SIMATS Engineering (CGPA 8.1)</em>
  </p>

  <p>
    <a href="https://kaushalboii.github.io/kaushals-deck/voyage/">
      <img src="https://img.shields.io/badge/Live%20Voyage-kaushalboii.github.io%2Fvoyage-d07a62?style=for-the-badge&logo=githubpages&logoColor=white" alt="Voyage Live Site" />
    </a>
    <a href="https://kaushalboii.github.io/kaushals-deck/studio/">
      <img src="https://img.shields.io/badge/Studio%20Edition-studio-674785?style=for-the-badge" alt="Studio Edition" />
    </a>
    <a href="https://kaushalboii.github.io/kaushals-deck/">
      <img src="https://img.shields.io/badge/KM--61%20Edition-main%20%2F%20km--61-1c1c1b?style=for-the-badge" alt="KM-61 Main Edition" />
    </a>
    <a href="https://github.com/kaushalboii">
      <img src="https://img.shields.io/badge/GitHub-kaushalboii-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub kaushalboii" />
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
    <a href="#interactive-voyage-features">Interactive Features</a> ·
    <a href="#individual-showcases-selected-work">Individual Showcases</a> ·
    <a href="#skills">Skills</a> ·
    <a href="#getting-started">Getting Started</a> ·
    <a href="#security">Security</a> ·
    <a href="#license">License</a>
  </p>
</div>

---

## Branches & Live URLs

This repository maintains independent portfolio editions separated cleanly by branch and deployed side-by-side on GitHub Pages without modifying existing branches:

| Edition | Branch | Live URL | Documentation |
| ------- | ------ | -------- | ------------- |
| **Voyage Edition** *(current branch)* | [`voyage`](https://github.com/kaushalboii/kaushals-deck/tree/voyage) | [**kaushalboii.github.io/kaushals-deck/voyage/**](https://kaushalboii.github.io/kaushals-deck/voyage/) | This `README.md` |
| **Studio Edition** | [`studio`](https://github.com/kaushalboii/kaushals-deck/tree/studio) | [**kaushalboii.github.io/kaushals-deck/studio/**](https://kaushalboii.github.io/kaushals-deck/studio/) | [`README.md` (`studio`)](https://github.com/kaushalboii/kaushals-deck/blob/studio/README.md) |
| **KM—61 3D Keyboard Deck** | [`main`](https://github.com/kaushalboii/kaushals-deck/tree/main) · [`km-61`](https://github.com/kaushalboii/kaushals-deck/tree/km-61) | [**kaushalboii.github.io/kaushals-deck/**](https://kaushalboii.github.io/kaushals-deck/) | [`README.md` (`km-61`)](https://github.com/kaushalboii/kaushals-deck/blob/km-61/README.md) |

---

## Preview

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Interactive Train Window Hero &amp; Desk Objects</strong><br />
      <img src="docs/readme/voyage-hero.png" alt="Kaushal Maran Voyage Train Window Hero with Map, Camera, Mug, and Portrait" />
    </td>
    <td width="50%" align="center">
      <strong>Docked Sidebar &amp; Selected Work Showcase</strong><br />
      <img src="docs/readme/voyage-work.png" alt="Docked Sketch Window Sidebar and CleanYourMac Keyboard Card" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Deep-Dive Sticky TOC Case Study</strong><br />
      <img src="docs/readme/voyage-casestudy.png" alt="CleanYourMac Keyboard Case Study with Sticky Table of Contents" />
    </td>
    <td width="50%" align="center">
      <strong>Playground Interactive Experiments</strong><br />
      <img src="docs/readme/voyage-playground.png" alt="CodeShift, India News Radar, KM-61 and Studio Playground Grid" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Native Mobile Portrait Card (9:19.5 Ratio)</strong><br />
      <img src="docs/readme/voyage-mobile-card.png" alt="ZenLife Native 9:19.5 Portrait Card Showcase" />
    </td>
    <td width="50%" align="center">
      <strong>About Scrapbook &amp; Interactive Stationery</strong><br />
      <img src="docs/readme/voyage-about.png" alt="Kaushal Maran About Scrapbook Collage and Experience" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Native-Ratio App Diary &amp; 33-Skill Toolkit</strong><br />
      <img src="docs/readme/voyage-about-diary.png" alt="Shipped App & Web Diary Filmstrip with True Aspect Ratios" />
    </td>
    <td width="50%" align="center">
      <strong>Paper Resume Modal &amp; Interactive Train Footer</strong><br />
      <img src="docs/readme/voyage-footer.png" alt="Animated Viaduct Steam Train Footer with Interactive Clouds and Sun" />
    </td>
  </tr>
</table>

---

## Interactive Voyage Features

1. **Animated Watercolor Train Window (`src/utils/voyageEngine.js`)**:
   - Multi-layer procedural sky, passing stations, lanterns, ocean shimmer, rain, snow, and birds (`flock()` on click inside the window).
   - Scroll-driven seamless transition (`updateScroll`) that scales the giant hero window directly into the left sticky sketch sidebar while revealing Selected Work cards.
   - Grab-and-pull physics curtains reacting smoothly to pointer velocity and gusts.
2. **Interactive Desk Objects**:
   - **Vintage Camera**: Live LCD mirroring the train scenery; click to flash and develop an instant aged Polaroid/film photo modal (`#photoModal`) where you can draw/sign with 5 colored-pencil inks, undo, tilt for lighting sheen, and save PNG (`kaushal-journey-<place>.png`).
   - **Folded Explorer Map (`Vellore → Chennai → Bengaluru → Cupertino → Mountain View`)**: Click to open the antique watercolor world map modal (`#mapModal`) with animated route drawing and visitor pin placement persisted locally.
   - **Steaming Coffee Mug**: Rising procedural steam plumes with click-to-sip fluid levels and refill reset.
   - **Standing Portrait Frame**: Features Kaushal's hand-painted *"OWN YOUR VIBE."* DSLR canvas (`public/portrait-vibe.jpg`) with mouse-tracking tilt and click-through to `#about`.
3. **Royalty-Free WebAudio Melodies & Tactile SFX (`src/utils/melodyPlayer.js`, `public/sounds/snd.js`)**:
   - Top-right `Off / On` toggle and About headphones activate original 100% copyright-free WebAudio felt-piano compositions (*Windowpane Rain*, *Coastline Drift*) alongside contextual train/nature ambience and tactile chimes.
4. **Sticky TOC Case Studies, Playground, About Scrapbook & Real CV PDF (`public/Kaushal-Maran-M-CV.pdf`)**:
   - Full case study architecture (`Overview`, `Problem`, `Architecture`, `Key decisions`, `Reflection`) with reading progress bar, inline `IM Fell DW Pica` italic headers, animated KPI counters, custom paper-pill cursor (`#pcur`), 4-project frameless Playground grid, tactile About scrapbook with centered cutout (`public/portrait.png`) & monochrome-to-color hover props, `skillicons.dev` 33-icon grid, horizontal App & Web Diary preserving true `9:19.5` mobile and desktop aspect ratios, direct CV PDF download & print modal (`ResumeModal.jsx`), and warm parchment watercolor cursive `KM` monogram branding (`public/favicon.svg`).
5. **Animated Paper-Cut Viaduct Footer (`src/components/VoyageFooter.jsx`)**:
   - Chugging steam locomotive crossing masonry arches (click train to speed up and puff denser steam; click clouds to trigger rain; hover sun for warm rays; one-click clipboard copy for `kaushalmaranm@gmail.com`).

---

## Individual Showcases (`Selected work`)

Every flagship project ships with its own separate case study and native-proportioned screenshot stage:

1. [**`CleanYourMac Keyboard`**](https://kaushalboii.github.io/CleanYourMacKeyboard/) — Native macOS Swift & `CGEventTap` keyboard/Touch Bar lock utility (`19★` GitHub).
2. [**`ZenLife`**](https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286) — Live iOS wellness app synthesizing gapless 432 Hz soundscapes with offline journaling.
3. [**`MyDiary`**](https://kaushalboii.github.io/MyDiary/) — Next.js 16 + Three.js FlipBook archive sealed with AES-256-GCM encryption.
4. [**`Constitution of India`**](https://play.google.com/store/apps/dev?id=6402688056588359844) — Offline SQLite FTS5 Android statute reader.
5. [**`BNS, BNSS & BSA 2023`**](https://play.google.com/store/apps/dev?id=6402688056588359844) — Cross-referenced Android criminal code trio (`IPC`/`CrPC`/`IEA` comparison).
6. [**`Viana 360`**](https://apps.apple.com/in/app/viana-360/id6760163659) — Live iOS Combine telemetry and fleet dashboard app.
7. [**`Viana Buy`**](https://apps.apple.com/in/app/viana-buy/id6772468488) — Live iOS mobile storefront built with UIKit/SwiftUI.
8. [**`CodeShift`**](https://kaushalboii.github.io/codeshift/) — Zero-login encrypted Monaco collaborative IDE.
9. [**`India News Radar`**](https://kaushalboii.github.io/Live-news-updated-India/) — Live ECharts geo-telemetry news map across India.
10. [**`Wildarion Neural Labs`**](https://wildarion-technologies.github.io/wildarion/) ([Studio v2](https://wildarion-technologies.github.io/wildarion/v2/) · [CV Repo](https://github.com/kaushalboii/COMPUTER-VISION)) — R&D portfolio spanning ComicGAN style transfer, Vellore Ads, CPC 1908, POSH, Police Act, and Election 2026.

---

## Skills

<h3><code>kaushal@github ~ $ ./skills.sh</code></h3>

<div align="center">
  <img src="https://skillicons.dev/icons?i=swift,apple,kotlin,androidstudio,flutter,dart,python,ts,js,html,css,c,cpp,cs,java,react,nextjs,threejs,tailwind,nodejs,express,fastapi,postgres,mysql,mongodb,redis,firebase,docker,bash,git,github,figma,blender&theme=dark&perline=11" alt="Kaushal's 33 Tech Stack Icons" />
</div>

---

## Getting Started

```bash
# 1. Switch to or clone the voyage branch
git clone -b voyage https://github.com/kaushalboii/kaushals-deck.git
cd kaushals-deck

# 2. Install dependencies
npm install

# 3. Sync live GitHub stats & run dev server
npm run sync:github
npm run dev

# 4. Production build (outputs to dist/ with relative paths for GitHub Pages)
npm run build
npm run preview
```

---

## Security

Please review [`SECURITY.md`](SECURITY.md) for coordinated vulnerability disclosure guidelines, supported release branches (`main`, `studio`, `voyage`), and static Pages security controls. Never open public issues for security vulnerabilities—contact **kaushalmaranm@gmail.com** directly.

---

## License

Released under the **MIT License** — see [`LICENSE`](LICENSE) for full copyright and permission details.
