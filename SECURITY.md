# Security Policy (Studio Edition — `studio` branch)

## Supported Branches & Live URLs

| Branch | Live Deployment URL | Status |
| ------ | ------------------- | ------ |
| `studio` (this branch) | [kaushalboii.github.io/kaushals-deck/studio/](https://kaushalboii.github.io/kaushals-deck/studio/) | Supported |
| `main` / `km-61` | [kaushalboii.github.io/kaushals-deck/](https://kaushalboii.github.io/kaushals-deck/) | Supported |

---

## Architecture & Threat Surface

The `studio` branch builds a **100% static client-side bundle** (Vite + React + Three.js):

- **Zero backend runtime or credentials**: No API secrets, database connections, or server-side tokens are bundled.
- **No external tracking or telemetry**: No third-party analytics scripts or remote tracking beacons.
- **Self-hosted typography & icons**: All fonts (`public/fonts/`), character sprites (`src/assets/open-peeps.png`), and stack SVG icons (`public/tool-logos/`) are bundled or served locally with relative paths (`base: './'`).
- **Safe external navigation**: External store and profile links (`Apple App Store`, `Google Play`, `GitHub`, `LinkedIn`, `Wildarion`) open with `target="_blank"` and `rel="noreferrer"`.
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
