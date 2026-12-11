import './styles/lite.css';
import { PROFILE, WORKS_ITEMS, RESUME_PAGES } from './data/portfolio.js';

const app = document.getElementById('lite-app');

app.innerHTML = `
  <section class="lite-hero">
    <img src="./desk/portrait.jpg" alt="${PROFILE.displayName}" class="lite-avatar" />
    <div>
      <p class="lite-kicker">C:\\KAUSHAL\\LITE  ·  ${PROFILE.location.toUpperCase()}</p>
      <h1>${PROFILE.displayName}</h1>
      <p class="lite-role">${PROFILE.role}</p>
      ${PROFILE.bio.map((p) => `<p class="lite-bio">${p}</p>`).join('')}
      <div class="lite-socials">
        ${PROFILE.socials
          .map(
            (s) =>
              `<a class="lite-social" href="${s.href}" target="_blank" rel="noopener noreferrer"><span>${s.label}</span><strong>${s.value}</strong></a>`
          )
          .join('')}
      </div>
    </div>
  </section>

  <section class="lite-section">
    <p class="lite-kicker">[01 - SHIPPED WORKS &amp; ARCHITECTURE]</p>
    <div class="lite-grid">
      ${WORKS_ITEMS.map(
        (w) => `
        <article class="lite-card">
          <div class="lite-card-img">
            <img src="${w.cover}" alt="${w.name}" loading="lazy" />
          </div>
          <div class="lite-card-body">
            <div class="lite-card-top">
              <h2>${w.name}</h2>
              <span>${w.year}</span>
            </div>
            <p class="lite-card-sub">${w.subtitle}</p>
            <p class="lite-card-desc">${w.summary}</p>
            <div class="lite-tags">
              ${w.stack.map((t) => `<span>${t}</span>`).join('')}
            </div>
            <div class="lite-links">
              ${w.liveUrl ? `<a href="${w.liveUrl}" target="_blank" rel="noopener noreferrer">Open Live ↗</a>` : ''}
              ${w.repoUrl ? `<a href="${w.repoUrl}" target="_blank" rel="noopener noreferrer">More ↗</a>` : ''}
            </div>
          </div>
        </article>
      `
      ).join('')}
    </div>
  </section>

  <section class="lite-section">
    <p class="lite-kicker">[02 - RESUME OVERVIEW]</p>
    <div class="lite-resume-grid">
      ${RESUME_PAGES.flatMap((p) => p.sections)
        .map(
          (sec) => `
        <div class="lite-resume-col">
          <h3>${sec.heading}</h3>
          ${sec.items
            .map(
              (item) => `
            <div class="lite-resume-item">
              <div class="lite-resume-head">
                <strong>${item.role}</strong>
                <span>${item.period}</span>
              </div>
              <ul>
                ${item.points.map((pt) => `<li>${pt}</li>`).join('')}
              </ul>
            </div>
          `
            )
            .join('')}
        </div>
      `
        )
        .join('')}
    </div>
  </section>

  <footer class="lite-footer">
    <p>Built by <strong>${PROFILE.fullName}</strong> (${PROFILE.brand})</p>
    <a href="mailto:${PROFILE.email}">${PROFILE.email}</a>
  </footer>
`;
