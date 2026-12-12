<div align="center">
  <a href="https://kaushalboii.github.io/kaushals-deck/atelier/">
    <img src="public/favicon.svg" alt="Kaushal Maran Atelier Edition Favicon" width="82" height="82" />
  </a>

  <h1>Kaushal Maran — Atelier Edition (<code>atelier</code> branch)</h1>

  <p>
    <strong>Watercolor Train-Window &amp; Editorial Case-Study Portfolio for M Kaushal Maran</strong><br />
    <em>Founder &amp; Lead Engineer at Wildarion Technologies · B.Tech IT, SIMATS Engineering (CGPA 8.1) · Verified Google Play &amp; Apple Developer</em>
  </p>

  <p>
    <a href="https://kaushalboii.github.io/kaushals-deck/atelier/">
      <img src="https://img.shields.io/badge/Live%20Atelier-kaushalboii.github.io%2Fatelier-d07a62?style=for-the-badge&logo=githubpages&logoColor=white" alt="Atelier Live Site" />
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
    <a href="#interactive-atelier-features">Interactive Features</a> ·
    <a href="#shipped-ecosystems">Shipped Projects</a> ·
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
| **Atelier Edition** *(current branch)* | [`atelier`](https://github.com/kaushalboii/kaushals-deck/tree/atelier) | [**kaushalboii.github.io/kaushals-deck/atelier/**](https://kaushalboii.github.io/kaushals-deck/atelier/) | This `README.md` |
| **Studio Edition** | [`studio`](https://github.com/kaushalboii/kaushals-deck/tree/studio) | [**kaushalboii.github.io/kaushals-deck/studio/**](https://kaushalboii.github.io/kaushals-deck/studio/) | [`README.md` (`studio`)](https://github.com/kaushalboii/kaushals-deck/blob/studio/README.md) |
| **KM—61 3D Keyboard Deck** | [`main`](https://github.com/kaushalboii/kaushals-deck/tree/main) · [`km-61`](https://github.com/kaushalboii/kaushals-deck/tree/km-61) | [**kaushalboii.github.io/kaushals-deck/**](https://kaushalboii.github.io/kaushals-deck/) | [`README.md` (`km-61`)](https://github.com/kaushalboii/kaushals-deck/blob/km-61/README.md) |

---

## Preview

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Interactive Train Window Hero &amp; Desk Objects</strong><br />
      <img src="docs/readme/atelier-hero.png" alt="Kaushal Maran Atelier Train Window Hero with Map, Camera, Mug, and Portrait" />
    </td>
    <td width="50%" align="center">
      <strong>Docked Sidebar &amp; Selected Work Showcase</strong><br />
      <img src="docs/readme/atelier-work.png" alt="Docked Sketch Window Sidebar and CleanYourMac Keyboard Card" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Deep-Dive Sticky TOC Case Study</strong><br />
      <img src="docs/readme/atelier-casestudy.png" alt="CleanYourMac Keyboard Case Study with Sticky Table of Contents" />
    </td>
    <td width="50%" align="center">
      <strong>Playground Interactive Experiments</strong><br />
      <img src="docs/readme/atelier-playground.png" alt="CodeShift, India News Radar, KM-61 and Studio Playground Grid" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>About Scrapbook &amp; 33-Skill Toolkit</strong><br />
      <img src="docs/readme/atelier-about.png" alt="Kaushal Maran About Scrapbook Collage and Experience" />
    </td>
    <td width="50%" align="center">
      <strong>Paper Resume Modal &amp; Interactive Train Footer</strong><br />
      <img src="docs/readme/atelier-footer.png" alt="Animated Viaduct Steam Train Footer with Interactive Clouds and Sun" />
    </td>
  </tr>
</table>

---

## Interactive Atelier Features

1. **Animated Watercolor Train Window (`src/utils/atelierEngine.js`)**:
   - Multi-layer procedural sky, passing stations, lanterns, ocean shimmer, rain, snow, and birds (`flock()` on click inside the window).
   - Scroll-driven seamless transition (`updateScroll`) that scales the giant hero window directly into the left sticky sketch sidebar while revealing Selected Work cards.
   - Grab-and-pull physics curtains reacting smoothly to pointer velocity and gusts.
2. **Interactive Desk Objects**:
   - **Vintage Camera**: Live LCD mirroring the train scenery; click to flash and develop an instant aged Polaroid/film photo modal (`#photoModal`) where you can draw/sign with 5 colored-pencil inks, undo, tilt for lighting sheen, and save PNG (`kaushal-journey-<place>.png`).
   - **Folded Explorer Map (`Vellore → Chennai → Bengaluru → Cupertino → Mountain View`)**: Click to open the antique watercolor world map modal (`#mapModal`) with animated route drawing and visitor pin placement persisted locally.
   - **Steaming Coffee Mug**: Rising procedural steam plumes with click-to-sip fluid levels and refill reset.
   - **Standing Portrait Frame**: Features Kaushal's anime portrait (`public/portrait.png`) with mouse-tracking motion and click-through to `#about`.
3. **WebAudio Soundscapes & Tactile SFX (`public/sounds/snd.js`, `public/sounds/amb.js`)**:
   - Top-right `Off / On` ambience pill toggle activates contextual ambient nature, train rumble, rain audio, and subtle tactile UI chimes (`u_shutter`, `u_drop`, `ft_train`, `ft_rain`).
4. **Sticky TOC Case Studies, Playground, About & Resume**:
   - Full case study architecture (`Overview`, `Problem`, `Architecture`, `Key decisions`, `Reflection`) with reading progress bar, custom paper-pill cursor (`#pcur`), 4-project Playground grid, Scrapbook About page with 432 Hz Solfeggio synthesizer, and print-ready Resume modal.
5. **Animated Paper-Cut Viaduct Footer (`src/components/AtelierFooter.jsx`)**:
   - Chugging steam locomotive crossing masonry arches (click train to speed up and puff denser steam; click clouds to trigger rain; hover sun for warm rays; one-click clipboard copy for `kaushalmaranm@gmail.com`).

---

## Shipped Ecosystems

- **macOS Open Source (`19★`)**: [`CleanYourMacKeyboard`](https://github.com/kaushalboii/CleanYourMacKeyboard) ([Website](https://kaushalboii.github.io/CleanYourMacKeyboard/)) — Native Swift & `CGEventTap` keyboard lock utility.
- **Apple App Store (3 Live iOS Apps)**: [`ZenLife`](https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286) (432 Hz acoustics), [`Viana 360`](https://apps.apple.com/in/app/viana-360/id6760163659) (Combine IoT telemetry), [`Viana Buy`](https://apps.apple.com/in/app/viana-buy/id6772468488) (commerce).
- **Google Play Store (9 Live Android Apps)**: [`Developer Console`](https://play.google.com/store/apps/dev?id=6402688056588359844) — `Constitution of India` (offline SQLite FTS5), `BNS / BNSS / BSA 2023`, `CPC 1908`, `POSH`, `Police Act`, `Election 2026`, `Vellore Ads`.
- **Web, 3D & Generative AI**: [`MyDiary`](https://kaushalboii.github.io/MyDiary/) (`Next.js 16` + `Three.js` FlipBook + AES-256-GCM vault), [`CodeShift`](https://kaushalboii.github.io/codeshift/) (Encrypted Monaco rooms), [`India News Radar`](https://kaushalboii.github.io/Live-news-updated-India/), [`COMPUTER-VISION`](https://github.com/kaushalboii/COMPUTER-VISION).

---

## Skills

<h3><code>kaushal@github ~ $ ./skills.sh</code></h3>

<div align="center">
  <img src="https://skillicons.dev/icons?i=swift,apple,kotlin,androidstudio,flutter,dart,python,ts,js,html,css,c,cpp,cs,java,react,nextjs,threejs,tailwind,nodejs,express,fastapi,postgres,mysql,mongodb,redis,firebase,docker,bash,git,github,figma,blender&theme=dark&perline=11" alt="Kaushal's 33 Tech Stack Icons" />
</div>

---

## Getting Started

```bash
# 1. Switch to or clone the atelier branch
git clone -b atelier https://github.com/kaushalboii/kaushals-deck.git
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

Please review [`SECURITY.md`](SECURITY.md) for coordinated vulnerability disclosure guidelines, supported release branches (`main`, `studio`, `atelier`), and static Pages security controls. Never open public issues for security vulnerabilities—contact **kaushalmaranm@gmail.com** directly.

---

## License

Released under the **MIT License** — see [`LICENSE`](LICENSE) for full copyright and permission details.
