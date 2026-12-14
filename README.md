<div align="center">
  <a href="https://kaushalboii.github.io/kaushals-deck/orbit/">
    <img src="public/favicon.svg" alt="Kaushal Maran Orbit Edition Favicon" width="82" height="82" />
  </a>

  <h1>M Kaushal Maran — Orbit Edition (<code>orbit</code> branch)</h1>

  <p>
    <strong>3D WebGL Particle Morph &amp; Kinetic Showcase Portfolio for M Kaushal Maran</strong><br />
    <em>Mobile App &amp; Creative Developer · Founder &amp; Lead Engineer at <a href="https://wildarion-technologies.github.io/wildarion/">Wildarion Technologies</a></em>
  </p>

  <p>
    <a href="https://kaushalboii.github.io/kaushals-deck/orbit/">
      <img src="https://img.shields.io/badge/Live%20Orbit-kaushalboii.github.io%2Forbit-f4ce15?style=for-the-badge&logo=githubpages&logoColor=222124" alt="Orbit Live Site" />
    </a>
    <a href="https://kaushalboii.github.io/kaushals-deck/voyage/">
      <img src="https://img.shields.io/badge/Voyage%20Edition-voyage-d07a62?style=for-the-badge" alt="Voyage Edition" />
    </a>
    <a href="https://kaushalboii.github.io/kaushals-deck/studio/">
      <img src="https://img.shields.io/badge/Studio%20Edition-studio-674785?style=for-the-badge" alt="Studio Edition" />
    </a>
    <a href="https://kaushalboii.github.io/kaushals-deck/">
      <img src="https://img.shields.io/badge/KM--61%20Edition-main%20%2F%20km--61-1c1c1b?style=for-the-badge" alt="KM-61 Main Edition" />
    </a>
  </p>
</div>

---

## Branches & Live URLs

This repository maintains independent portfolio editions separated cleanly by branch and deployed side-by-side on GitHub Pages without modifying existing branches:

| Edition | Branch | Live URL |
| ------- | ------ | -------- |
| **Orbit Edition** *(current branch)* | [`orbit`](https://github.com/kaushalboii/kaushals-deck/tree/orbit) | [**kaushalboii.github.io/kaushals-deck/orbit/**](https://kaushalboii.github.io/kaushals-deck/orbit/) |
| **Voyage Edition** | [`voyage`](https://github.com/kaushalboii/kaushals-deck/tree/voyage) | [**kaushalboii.github.io/kaushals-deck/voyage/**](https://kaushalboii.github.io/kaushals-deck/voyage/) |
| **Studio Edition** | [`studio`](https://github.com/kaushalboii/kaushals-deck/tree/studio) | [**kaushalboii.github.io/kaushals-deck/studio/**](https://kaushalboii.github.io/kaushals-deck/studio/) |
| **KM—61 3D Keyboard Deck** | [`main`](https://github.com/kaushalboii/kaushals-deck/tree/main) · [`km-61`](https://github.com/kaushalboii/kaushals-deck/tree/km-61) | [**kaushalboii.github.io/kaushals-deck/**](https://kaushalboii.github.io/kaushals-deck/) |

---

## Preview

<table>
  <tr>
    <td width="50%" align="center">
      <strong>3D Particle Portrait Hero</strong><br />
      <img src="docs/readme/orbit-hero.png" alt="M Kaushal Maran Orbit Hero 3D Particle Portrait" />
    </td>
    <td width="50%" align="center">
      <strong>Spinning Fibonacci Globe &amp; Orbital Ring</strong><br />
      <img src="docs/readme/orbit-world.png" alt="Working Globally Particle Globe" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>India Particle Silhouette</strong><br />
      <img src="docs/readme/orbit-india.png" alt="Based in India 3D Particle Map" />
    </td>
    <td width="50%" align="center">
      <strong>Selected Works WebGL Marquee &amp; Helix</strong><br />
      <img src="docs/readme/orbit-works.png" alt="Selected Works Horizontal WebGL Showcase" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Project Case Study View</strong><br />
      <img src="docs/readme/orbit-project.png" alt="CleanYourMac Keyboard Project Case Study" />
    </td>
    <td width="50%" align="center">
      <strong>Particle Outline Contact &amp; KM Monogram</strong><br />
      <img src="docs/readme/orbit-contacts.png" alt="M Kaushal Maran Contact Email Particle Outline" />
    </td>
  </tr>
</table>

---

## Key Features & Architecture

- **Custom 44,000-Point Three.js Morphing Scene (`src/components/ParticleScene.jsx`)**:
  - `Preloader` orbital 20-slot dot spinner over a starfield, handing off into Kaushal's 3D particle portrait (`public/portrait.bin`).
  - Scroll-driven GLSL morphing through a Fibonacci globe (`Working globally · Available everywhere`), the India particle silhouette (`public/india.bin` · `Based in India`), a double-helix DNA waveform (`uTurbulence` reactive to scroll velocity), a receding 3D tunnel, and an exact screen-space rectangular particle outline around the contact email.
- **Kinetic Typography & Tactile Effects**:
  - `Inter Tight` responsive `vw`/`vh` type scale, word-reveal `.split` and character-blur `.blur-anim` intersection observers, canvas custom cursor ribbon (`CustomCursor.jsx`), animated film grain overlay, Lenis smooth scrolling (`src/utils/lenis.js`), and canvas particle-disintegration hover links (`ParticleDisintegrate.jsx`).
- **Social & Studio Links (`src/components/Contacts.jsx`)**:
  - Interactive particle-disintegrate links for `kaushalmaran@gmail.com`, `LinkedIn`, `GitHub`, and `Wildarion`, enclosed dynamically by the 3D particle rectangle on scroll.
- **WebGL-Distorted Selected Works & Case Studies (`src/components/Playground.jsx`, `src/components/ProjectPage.jsx`)**:
  - Horizontal scroll-driven marquee with `32×18` subdivided WebGL planes reacting to scroll energy and pointer hover, leading into dedicated project detail views (`CleanYourMac Keyboard`, `MyDiary`, `ZenLife`, `Viana 360 & Viana Buy`, `Indian Law Suite`, `CodeShift`, `India News Radar`) and `Cookie Policy`.

---

## Getting Started

```bash
git clone -b orbit https://github.com/kaushalboii/kaushals-deck.git
cd kaushals-deck
npm install
npm run dev
npm run build
```

---

## License

Released under the **MIT License** — see [`LICENSE`](LICENSE).
