# Security Policy

## Supported Versions

This repository hosts a static portfolio web application built with Vite, React, and Three.js and deployed via GitHub Pages. Security updates and dependency patches are maintained on the default `main` branch.

| Version / Branch | Supported | Deployment Target |
| ---------------- | --------- | ----------------- |
| `main` (latest)  | Yes       | [kaushalboii.github.io/kaushals-deck](https://kaushalboii.github.io/kaushals-deck/) |
| Historical tags  | No        | — |

---

## Architecture & Threat Surface

`kaushals-deck` is a **100% client-side static application** with a minimal attack surface:

- **No backend servers, databases, or API credentials** are stored or bundled in the client build.
- **No third-party analytics, tracking pixels, or telemetry** scripts are loaded.
- **Local persistence** is strictly limited to non-sensitive UI preferences (`sound` mute state and `theme` light/dark selection) stored in browser `localStorage`.
- **External navigation**: Outbound links to external profiles and stores (GitHub, LinkedIn, Google Play, App Store, Wildarion Technologies) use `target="_blank"` with `rel="noreferrer"` / `rel="noopener noreferrer"` to prevent reverse tabnabbing.
- **Audio & WebGL safety**: Procedural mechanical key switch acoustics are synthesized cleanly on user gesture using the browser Web Audio API without loading external executable scripts.
- **Self-hosted typography**: All WOFF2 font assets live locally under `src/fonts/`, eliminating third-party font CDN requests.

---

## Reporting a Vulnerability

If you discover a security issue — such as a vulnerable dependency, cross-site scripting (XSS) vector, insecure workflow permission, or build artifact leak — please report it responsibly **before** opening a public issue:

- **Primary Contact**: [kaushalmaranm@gmail.com](mailto:kaushalmaranm@gmail.com)
- **GitHub Profile**: [@kaushalboii](https://github.com/kaushalboii)

### What to Include

1. A clear description of the vulnerability and potential impact.
2. Steps to reproduce, affected file paths or dependencies, and a proof-of-concept (if applicable).
3. Any suggested remediation or patch details.

### Response Timeline

| Stage | Target SLA |
| ----- | ---------- |
| Initial acknowledgement | Within 48 hours |
| Triage & severity assessment | Within 5 business days |
| Fix & GitHub Pages redeploy | Prioritized upon verification |

---

## Dependency Hygiene

Maintainers periodically audit the dependency tree (`react`, `react-dom`, `three`, `vite`) and GitHub Actions workflow permissions:

```bash
npm audit
npm run build
```

Contributions that introduce unnecessary third-party runtime dependencies or broaden GitHub Actions `permissions` beyond `contents: read`, `pages: write`, and `id-token: write` will not be accepted.
