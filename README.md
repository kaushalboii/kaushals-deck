<div align="center">
  <a href="https://kaushalboii.github.io/kaushals-deck/folio/">
    <img src="site/favicon.svg" alt="Kaushal Maran Folio Edition Favicon" width="82" height="82" />
  </a>

  <h1>M Kaushal Maran — Folio Edition (<code>folio</code> branch)</h1>

  <p>
    <strong>Tactile Folder-Tab, Sticker &amp; Receipt Index Portfolio for M Kaushal Maran</strong><br />
    <em>Mobile App &amp; Creative Developer · Founder &amp; Lead Engineer at <a href="https://wildarion-technologies.github.io/wildarion/">Wildarion Technologies</a></em>
  </p>

  <p>
    <a href="https://kaushalboii.github.io/kaushals-deck/folio/">
      <img src="https://img.shields.io/badge/Live%20Folio-kaushalboii.github.io%2Ffolio-ff7e4d?style=for-the-badge&logo=githubpages&logoColor=000000" alt="Folio Live Site" />
    </a>
    <a href="https://kaushalboii.github.io/kaushals-deck/orbit/">
      <img src="https://img.shields.io/badge/Orbit%20Edition-orbit-f4ce15?style=for-the-badge" alt="Orbit Edition" />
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
| **Folio Edition** *(current branch)* | [`folio`](https://github.com/kaushalboii/kaushals-deck/tree/folio) | [**kaushalboii.github.io/kaushals-deck/folio/**](https://kaushalboii.github.io/kaushals-deck/folio/) |
| **Orbit Edition** | [`orbit`](https://github.com/kaushalboii/kaushals-deck/tree/orbit) | [**kaushalboii.github.io/kaushals-deck/orbit/**](https://kaushalboii.github.io/kaushals-deck/orbit/) |
| **Voyage Edition** | [`voyage`](https://github.com/kaushalboii/kaushals-deck/tree/voyage) | [**kaushalboii.github.io/kaushals-deck/voyage/**](https://kaushalboii.github.io/kaushals-deck/voyage/) |
| **Studio Edition** | [`studio`](https://github.com/kaushalboii/kaushals-deck/tree/studio) | [**kaushalboii.github.io/kaushals-deck/studio/**](https://kaushalboii.github.io/kaushals-deck/studio/) |
| **KM—61 3D Keyboard Deck** | [`main`](https://github.com/kaushalboii/kaushals-deck/tree/main) · [`km-61`](https://github.com/kaushalboii/kaushals-deck/tree/km-61) | [**kaushalboii.github.io/kaushals-deck/**](https://kaushalboii.github.io/kaushals-deck/) |

---

## Preview

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Folder-Tab Index Home</strong><br />
      <img src="docs/readme/folio-home.png" alt="M Kaushal Maran Folio Home" />
    </td>
    <td width="50%" align="center">
      <strong>Selected Work &amp; Hover Flick Previews</strong><br />
      <img src="docs/readme/folio-work.png" alt="Selected Work Grid" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Project Case Study View</strong><br />
      <img src="docs/readme/folio-case.png" alt="CleanYourMac Keyboard Case Study" />
    </td>
    <td width="50%" align="center">
      <strong>Bento Archive of 16 Shipped Builds</strong><br />
      <img src="docs/readme/folio-archive.png" alt="Archive Grid" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>About Collage &amp; Editorial B&amp;W Portrait</strong><br />
      <img src="docs/readme/folio-about.png" alt="About M Kaushal Maran" />
    </td>
    <td width="50%" align="center">
      <strong>Contact &amp; Foldable Thermal Receipt</strong><br />
      <img src="docs/readme/folio-contact.png" alt="Contact and Foldable Receipt" />
    </td>
  </tr>
</table>

---

## Key Features & Interactions

- **Tactile Folder-Tab Navigation & View Transitions**: Stacked curved folder bands (`01 Work`, `02 Archive`, `03 About`, `04 Contact`) with `sheet-rise` / `sheet-drop` View Transitions, bounce tabs, and brush underlines.
- **Paper, Ink & Sticker Physics**:
  - Sticker-peel canvas preloader, rotating SVG globe favicon, `#ink-bleed` / `#ink-bleed-marked` SVG typography filters, `Martian Mono Variable` type system, and animated highlighter sweeps.
  - Grab-and-peel 3D folding stickers with hidden jokes beneath (`Stop peeling. Rude. Nothing here. Ship it.`) and a 4-corner foldable pink thermal receipt on Contact.
- **Audio & Micro-Interactions**:
  - Synthesized Web Audio folder-pop click feedback and subtle ambient room tone controlled by the masthead sound toggle.
  - Hover text scramble, typewriter reveals, wiggle paperclips, oval-draw location marker, copy-to-clipboard email, and multi-frame flick previews on every Work card.
- **8 Full Case Studies & 16-Slot Archive**:
  - Dedicated case study pages for `CleanYourMac Keyboard`, `MyDiary 3D Journal`, `ZenLife Sound Relief`, `Viana 360 & Viana Buy`, `Indian Law Suite`, `India News Radar`, `CodeShift`, and `Vellore Ads`.

---

## Getting Started

```bash
git clone -b folio https://github.com/kaushalboii/kaushals-deck.git
cd kaushals-deck
npm run dev
# Build for GitHub Pages subpath:
BASE_PATH=/kaushals-deck/folio npm run build
```

---

## License

Released under the **MIT License** — see [`LICENSE`](LICENSE).
