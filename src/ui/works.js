import { WORKS_ITEMS } from '../data/portfolio.js';
import { soundEngine } from '../audio/sound.js';

export function initWorksWindow({ onClose }) {
  const root = document.getElementById('projects-view');
  const osWindow = root.querySelector('.os-window');
  const listEl = root.querySelector('.os-list');
  const previewEl = root.querySelector('.os-preview');
  const browserEl = root.querySelector('.os-browser');
  const pathEl = root.querySelector('.os-path');
  const closeBtn = root.querySelector('.os-close');
  const viewBtns = [...root.querySelectorAll('.os-view')];

  // Create Case Study Pane inside os-window
  const casePane = document.createElement('div');
  casePane.className = 'case-pane';
  casePane.hidden = true;
  casePane.innerHTML = `
    <div class="case-bar">
      <button type="button" class="case-back" data-case-back>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
        Back
      </button>
      <button type="button" class="case-back case-next" data-case-next>
        Next
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
      </button>
    </div>
    <div class="case-scroll"></div>
  `;
  osWindow.appendChild(casePane);

  const caseScroll = casePane.querySelector('.case-scroll');
  const caseBackBtn = casePane.querySelector('[data-case-back]');
  const caseNextBtn = casePane.querySelector('[data-case-next]');

  let selectedSlug = WORKS_ITEMS[0].slug;
  let openStudySlug = null;

  // Populate Finder Rows
  listEl.innerHTML = WORKS_ITEMS.map(
    (item, idx) => `
      <li class="os-row project-card" data-folder="${item.folder}" data-slug="${item.slug}" data-index="${idx}" style="--cover: ${item.accent}" tabindex="0" role="option">
        <span class="os-folder" aria-hidden="true"></span>
        <div class="os-row-text">
          <span class="os-row-name">${item.name}</span>
          <span class="os-row-sub">${item.subtitle}</span>
        </div>
        <svg class="os-row-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6" /></svg>
      </li>
    `
  ).join('');

  const rows = [...listEl.querySelectorAll('.project-card')];

  const renderPreview = (item) => {
    previewEl.innerHTML = `
      <div class="os-preview-card">
        <div class="os-preview-cover" style="--cover: ${item.accent}">
          <img src="${item.cover}" alt="${item.name} preview" loading="lazy" />
        </div>
        <div class="os-preview-head">
          ${item.icon ? `<img class="os-preview-icon" src="${item.icon}" alt="" />` : ''}
          <div>
            <h3 class="os-preview-title">${item.name}</h3>
            <p class="os-preview-meta">${item.subtitle} · ${item.year}</p>
          </div>
        </div>
        <p class="os-preview-summary">${item.summary}</p>
        <div class="os-preview-tags">
          ${item.stack.map((t) => `<span class="os-tag">${t}</span>`).join('')}
        </div>
        <div class="os-preview-actions">
          ${item.caseStudy ? `<button type="button" class="os-btn os-btn-primary" data-open-study="${item.slug}">Open ${item.folder === 'case-studies' ? 'Case Study' : 'Project'}</button>` : ''}
          ${item.liveUrl ? `<a class="os-btn" href="${item.liveUrl}" target="_blank" rel="noopener noreferrer">Open Live ↗</a>` : ''}
          ${item.repoUrl ? `<a class="os-btn" href="${item.repoUrl}" target="_blank" rel="noopener noreferrer">Source / App ↗</a>` : ''}
        </div>
      </div>
    `;

    const openBtn = previewEl.querySelector('[data-open-study]');
    if (openBtn) {
      openBtn.addEventListener('click', () => openStudy(item.slug));
    }
  };

  const selectItem = (slug) => {
    const item = WORKS_ITEMS.find((x) => x.slug === slug) || WORKS_ITEMS[0];
    selectedSlug = item.slug;
    rows.forEach((r) => {
      const active = r.dataset.slug === selectedSlug;
      r.classList.toggle('is-selected', active);
      r.setAttribute('aria-selected', String(active));
    });
    renderPreview(item);
  };

  const openStudy = (slug) => {
    const item = WORKS_ITEMS.find((x) => x.slug === slug);
    if (!item) return;
    if (!item.caseStudy) {
      if (item.liveUrl) window.open(item.liveUrl, '_blank', 'noopener');
      return;
    }

    openStudySlug = slug;
    soundEngine.playPropFoley('projects');
    pathEl.textContent = `C:\\WORKS\\${item.name.toUpperCase()}`;
    browserEl.hidden = true;
    casePane.hidden = false;

    const studyItems = WORKS_ITEMS.filter((x) => x.caseStudy);
    const nextItem = studyItems[(studyItems.indexOf(item) + 1) % studyItems.length];
    caseNextBtn.dataset.slug = nextItem.slug;
    caseNextBtn.innerHTML = `Next: ${nextItem.name} <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6" /></svg>`;

    const cs = item.caseStudy;
    caseScroll.innerHTML = `
      <article class="case-study">
        <header class="case-head">
          <span class="case-label">[${cs.number} - ${item.name}]</span>
          <h2 class="case-title">${cs.title}</h2>
          ${cs.intro.map((p) => `<p class="case-intro">${p}</p>`).join('')}
          <dl class="case-meta">
            ${cs.meta.map(([dt, dd]) => `<div><dt>${dt}</dt><dd>${dd}</dd></div>`).join('')}
          </dl>
          <div class="case-links">
            ${item.liveUrl ? `<a class="os-btn os-btn-primary" href="${item.liveUrl}" target="_blank" rel="noopener noreferrer">Launch Live ↗</a>` : ''}
            ${item.repoUrl ? `<a class="os-btn" href="${item.repoUrl}" target="_blank" rel="noopener noreferrer">View More ↗</a>` : ''}
          </div>
          <div class="case-image case-hero">
            <img src="${item.cover}" alt="${item.name}" />
          </div>
        </header>
        ${cs.sections
          .map(
            (sec, sIdx) => `
          <section class="case-section">
            <span class="case-label">[${String(sIdx + 1).padStart(2, '0')} - ${sec.label}]</span>
            ${sec.lead ? `<h3 class="case-lead">${sec.lead}</h3>` : ''}
            ${(sec.text || []).map((t) => `<p class="case-text">${t}</p>`).join('')}
            ${
              sec.stats
                ? `<div class="case-stats">${sec.stats
                    .map((st) => `<div class="case-stat"><strong>${st.value}</strong><span>${st.caption}</span></div>`)
                    .join('')}</div>`
                : ''
            }
            ${
              sec.cards
                ? `<div class="case-cards">${sec.cards
                    .map((c) => `<div class="case-card"><h4>${c.title}</h4>${c.body.map((b) => `<p>${b}</p>`).join('')}</div>`)
                    .join('')}</div>`
                : ''
            }
            ${
              sec.points
                ? `<div class="case-points">${sec.points
                    .map((pt) => `<div class="case-point"><span class="case-point-num">${pt.number}</span><div><h4>${pt.title}</h4><p>${pt.body}</p></div></div>`)
                    .join('')}</div>`
                : ''
            }
          </section>
        `
          )
          .join('')}
      </article>
    `;
    caseScroll.scrollTop = 0;
  };

  const closeStudy = () => {
    openStudySlug = null;
    casePane.hidden = true;
    browserEl.hidden = false;
    pathEl.textContent = 'C:\\WORKS';
  };

  rows.forEach((row) => {
    row.addEventListener('click', () => {
      const slug = row.dataset.slug;
      const viewMode = browserEl.dataset.view;
      if (viewMode === 'columns') {
        if (selectedSlug === slug) {
          openStudy(slug);
        } else {
          soundEngine.playPropFoley('pc', true);
          selectItem(slug);
        }
      } else {
        selectItem(slug);
        openStudy(slug);
      }
    });
    row.addEventListener('dblclick', () => openStudy(row.dataset.slug));
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openStudy(row.dataset.slug);
      }
    });
  });

  viewBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.view;
      browserEl.dataset.view = mode;
      viewBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      soundEngine.playPropFoley('pc', true);
    });
  });

  caseBackBtn.addEventListener('click', () => {
    soundEngine.playPropFoley('pc', true);
    closeStudy();
  });

  caseNextBtn.addEventListener('click', () => {
    if (caseNextBtn.dataset.slug) openStudy(caseNextBtn.dataset.slug);
  });

  closeBtn.addEventListener('click', () => {
    soundEngine.playPropFoley('pc', true);
    closeStudy();
    onClose?.();
  });

  selectItem(selectedSlug);

  return {
    open() {
      closeStudy();
      root.hidden = false;
      requestAnimationFrame(() => root.classList.add('is-open'));
    },
    close() {
      root.classList.remove('is-open');
      setTimeout(() => {
        root.hidden = true;
        closeStudy();
      }, 240);
    },
    isOpen: () => !root.hidden,
    hasOpenStudy: () => Boolean(openStudySlug),
    closeStudy
  };
}
