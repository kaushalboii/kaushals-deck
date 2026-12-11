import { EXPLORATIONS } from '../data/portfolio.js';
import { soundEngine } from '../audio/sound.js';

export function initExplorationView({ onClose }) {
  const root = document.getElementById('explore-view');
  const clockEl = root.querySelector('.ipad-clock');
  const sidebarList = root.querySelector('.ipad-sidebar-list');
  const totalEl = root.querySelector('.explore-total');
  const gridEl = root.querySelector('.explore-grid');
  const galleryEl = root.querySelector('.explore-gallery');
  const viewerEl = root.querySelector('.explore-viewer');
  const viewerImg = root.querySelector('.explore-stage img');
  const viewerTitle = root.querySelector('.explore-viewer-title');
  const viewerCount = root.querySelector('.explore-viewer-count');
  const backBtn = root.querySelector('.explore-back');
  const prevBtn = root.querySelector('.explore-prev');
  const nextBtn = root.querySelector('.explore-next');
  const stripEl = root.querySelector('.explore-strip');

  let activeIndex = 0;

  const updateClock = () => {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const ist = new Date(utc + 330 * 60000);
    clockEl.textContent = `${String(ist.getHours()).padStart(2, '0')}:${String(ist.getMinutes()).padStart(2, '0')}`;
  };
  updateClock();
  setInterval(updateClock, 15000);

  totalEl.textContent = `${EXPLORATIONS.length} Items`;

  sidebarList.innerHTML = EXPLORATIONS.map(
    (item, idx) => `<button type="button" class="ipad-side-item" data-idx="${idx}">${item.title}</button>`
  ).join('');

  gridEl.innerHTML = EXPLORATIONS.map(
    (item, idx) => `
      <button type="button" class="explore-cell" data-idx="${idx}">
        <img src="${item.src}" alt="${item.title}" loading="lazy" />
        <span class="explore-cell-caption">${item.title}</span>
      </button>
    `
  ).join('');

  stripEl.innerHTML = EXPLORATIONS.map(
    (item, idx) => `
      <button type="button" class="explore-strip-thumb" data-idx="${idx}" aria-label="${item.title}">
        <img src="${item.src}" alt="" loading="lazy" />
      </button>
    `
  ).join('');

  const openViewer = (idx) => {
    activeIndex = (idx + EXPLORATIONS.length) % EXPLORATIONS.length;
    const item = EXPLORATIONS[activeIndex];
    soundEngine.playPropFoley('decor', true);
    galleryEl.hidden = true;
    viewerEl.hidden = false;
    viewerImg.src = item.src;
    viewerImg.alt = item.title;
    viewerTitle.textContent = item.title;
    viewerCount.textContent = `${activeIndex + 1} / ${EXPLORATIONS.length} · ${item.subtitle}`;

    root.querySelectorAll('.ipad-side-item').forEach((b, i) => b.classList.toggle('is-active', i === activeIndex));
    root.querySelectorAll('.explore-strip-thumb').forEach((b, i) => b.classList.toggle('is-active', i === activeIndex));
  };

  const showGallery = () => {
    viewerEl.hidden = true;
    galleryEl.hidden = false;
  };

  gridEl.addEventListener('click', (e) => {
    const cell = e.target.closest('[data-idx]');
    if (cell) openViewer(Number(cell.dataset.idx));
  });

  sidebarList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-idx]');
    if (btn) openViewer(Number(btn.dataset.idx));
  });

  stripEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-idx]');
    if (btn) openViewer(Number(btn.dataset.idx));
  });

  backBtn.addEventListener('click', () => {
    soundEngine.playPropFoley('decor', true);
    showGallery();
  });

  prevBtn.addEventListener('click', () => openViewer(activeIndex - 1));
  nextBtn.addEventListener('click', () => openViewer(activeIndex + 1));

  // Add subtle close button inside iPad bar for quick exit
  const exitBtn = document.createElement('button');
  exitBtn.type = 'button';
  exitBtn.className = 'ipad-exit-btn';
  exitBtn.textContent = 'Close';
  exitBtn.addEventListener('click', () => onClose?.());
  root.querySelector('.ipad-status').appendChild(exitBtn);

  return {
    open() {
      showGallery();
      root.hidden = false;
      requestAnimationFrame(() => root.classList.add('is-open'));
    },
    close() {
      root.classList.remove('is-open');
      setTimeout(() => {
        root.hidden = true;
        showGallery();
      }, 240);
    },
    isOpen: () => !root.hidden,
    step: (d) => {
      if (!viewerEl.hidden) openViewer(activeIndex + d);
    }
  };
}
