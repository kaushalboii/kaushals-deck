# Security Policy (Atelier Edition — `atelier` branch)

## Supported Branches & Live URLs

| Branch | Live Deployment URL | Status |
| ------ | ------------------- | ------ |
| `atelier` (this branch) | [kaushalboii.github.io/kaushals-deck/atelier/](https://kaushalboii.github.io/kaushals-deck/atelier/) | Supported |
| `studio` | [kaushalboii.github.io/kaushals-deck/studio/](https://kaushalboii.github.io/kaushals-deck/studio/) | Supported |
| `main` / `km-61` | [kaushalboii.github.io/kaushals-deck/](https://kaushalboii.github.io/kaushals-deck/) | Supported |

---

## Architecture & Threat Surface

The `atelier` branch builds a **100% static client-side bundle** (Vite + React):

- **Zero backend runtime or credentials**: No API secrets, database connections, or server-side tokens are bundled. Visitor map pins persist strictly in browser `localStorage` (`kaushalAtelierMapPin`).
- **No external tracking or telemetry**: All third-party analytics and tracking snippets were removed; no remote beacons run.
- **Self-hosted typography, textures & audio**: All WOFF2 fonts (`public/atelier/fonts/`), paper & watercolor textures (`public/atelier/tex/`), icons (`public/atelier/icons/`, `public/tool-logos/`), app screenshots (`public/apps/`), and WebAudio sound samples (`public/sounds/`) are self-hosted with relative paths (`base: './'`).
- **Safe external navigation**: External links open with `target="_blank"` and `rel="noopener noreferrer"`.
- **Minimal CI/CD workflow scope**: [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) restricts GitHub Actions permissions to `contents: read`, `pages: write`, and `id-token: write`.

---

## Reporting a Vulnerability

If you spot a dependency vulnerability, broken CSP assumption, XSS risk, or CI workflow issue, please report it privately **before** opening a public issue:

- **Email**: [kaushalmaranm@gmail.com](mailto:kaushalmaranm@gmail.com)
- **GitHub**: [@kaushalboii](https://github.com/kaushalboii)

### Target Response SLA

| Stage | Target |
| ----- | ------ |
| Initial acknowledgement | Within 48 hours |
| Severity triage & reproduction | Within 5 business days |
| Remediation & redeploy | Prioritized upon verification |

---

## Audit Verification

```bash
npm audit
npm run build
```
