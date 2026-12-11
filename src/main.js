import './styles/desk.css';
import { HOLO_PANELS, PROFILE } from './data/portfolio.js';
import { soundEngine } from './audio/sound.js';
import { createDeskScene } from './scene/deskScene.js';
import { createLoader } from './ui/loader.js';
import { initWorksWindow } from './ui/works.js';
import { initExplorationView } from './ui/exploration.js';
import { initMusicPlayer } from './ui/musicPlayer.js';
import { initLetterModal } from './ui/letter.js';

const canvas = document.getElementById('gl');
const loaderEl = document.getElementById('loader');
const welcomeDialog = document.getElementById('welcome');
const tipEl = document.getElementById('tip');
const hintEl = document.getElementById('hint');
const backBtn = document.getElementById('board-back');
const menuToggle = document.getElementById('menu-toggle');
const menuEl = document.getElementById('menu');
const menuIconOpen = document.getElementById('menu-icon-open');
const menuIconClose = document.getElementById('menu-icon-close');

// Holo panel elements
const panelEl = document.getElementById('panel');
const panelIndex = document.getElementById('panel-index');
const panelTitle = document.getElementById('panel-title');
const panelBody = document.getElementById('panel-body');
const panelClose = document.getElementById('panel-close');

// Resume sheet controls
const resumeControls = document.getElementById('resume-controls');
const resumePrev = document.getElementById('resume-prev');
const resumeNext = document.getElementById('resume-next');
const resumeDots = document.getElementById('resume-page');

// Mobile about sheet
const aboutBackdrop = document.getElementById('about-backdrop');
const aboutSheet = document.getElementById('about-sheet');
const aboutBody = aboutSheet.querySelector('.about-sheet-body');
const aboutDismiss = aboutSheet.querySelector('.about-dismiss');

aboutBody.innerHTML = `
  <div class="about-sheet-head">
    <img src="./desk/portrait.jpg" alt="${PROFILE.displayName}" class="about-sheet-avatar" />
    <div>
      <h3>${PROFILE.displayName}</h3>
      <p>${PROFILE.role}</p>
    </div>
  </div>
  ${HOLO_PANELS.about.body}
`;

let activeMode = 'home';
let currentResumePage = 0;

const setMenuOpen = (open) => {
  menuEl.hidden = !open;
  menuToggle.setAttribute('aria-expanded', String(open));
  menuIconOpen.hidden = open;
  menuIconClose.hidden = !open;
};

menuToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  setMenuOpen(menuEl.hidden);
});

document.addEventListener('click', (e) => {
  if (!menuEl.hidden && !menuEl.contains(e.target) && !menuToggle.contains(e.target)) {
    setMenuOpen(false);
  }
});

const openHoloPanel = (key) => {
  const data = HOLO_PANELS[key];
  if (!data) return;
  panelIndex.textContent = data.index;
  panelTitle.textContent = data.title;
  panelBody.innerHTML = data.body;
  panelEl.hidden = false;
  requestAnimationFrame(() => panelEl.classList.add('is-open'));
};

const closeHoloPanel = () => {
  panelEl.classList.remove('is-open');
  setTimeout(() => {
    panelEl.hidden = true;
  }, 240);
};

const openAboutSheet = () => {
  aboutBackdrop.hidden = false;
  aboutSheet.hidden = false;
  requestAnimationFrame(() => aboutSheet.classList.add('is-open'));
};

const closeAboutSheet = () => {
  aboutSheet.classList.remove('is-open');
  setTimeout(() => {
    aboutSheet.hidden = true;
    aboutBackdrop.hidden = true;
  }, 240);
};

aboutBackdrop.addEventListener('click', () => goHome());
aboutDismiss.addEventListener('click', () => goHome());

const updateResumeDots = (page, total) => {
  currentResumePage = page;
  resumeDots.setAttribute('aria-label', `Page ${page + 1} of ${total}`);
  resumeDots.innerHTML = Array.from({ length: total }, (_, i) =>
    `<span class="resume-dot ${i === page ? 'is-active' : ''}"></span>`
  ).join('');
};

let desk = null;

const worksWindow = initWorksWindow({
  onClose: () => goHome()
});

const explorationView = initExplorationView({
  onClose: () => goHome()
});

const musicPlayer = initMusicPlayer();

const letterModal = initLetterModal({
  onClose: () => goHome()
});

function closeAllOverlays() {
  closeHoloPanel();
  closeAboutSheet();
  if (worksWindow.isOpen()) worksWindow.close();
  if (explorationView.isOpen()) explorationView.close();
  if (letterModal.isOpen()) letterModal.close();
  if (musicPlayer.isOpen()) musicPlayer.close();
  resumeControls.hidden = true;
  desk?.openResumeReader(false);
}

function goHome() {
  activeMode = 'home';
  document.body.classList.remove('is-desk-focus');
  backBtn.hidden = true;
  hintEl.hidden = false;
  closeAllOverlays();
  desk?.focusView('home');
  syncNavActive();
}

function navigateTo(target) {
  setMenuOpen(false);
  hintEl.hidden = true;

  if (target === 'music') {
    musicPlayer.open();
    return;
  }

  if (target === 'holo') {
    openHoloPanel('about');
    return;
  }

  if (target === activeMode && target !== 'home') {
    goHome();
    return;
  }

  closeAllOverlays();
  activeMode = target;
  document.body.classList.add('is-desk-focus');
  backBtn.hidden = false;
  syncNavActive();

  switch (target) {
    case 'about':
      desk?.focusView('about');
      if (window.innerWidth <= 767) {
        openAboutSheet();
      } else {
        openHoloPanel('about');
      }
      break;
    case 'projects':
      desk?.focusView('projects');
      setTimeout(() => worksWindow.open(), 340);
      break;
    case 'resume':
      desk?.focusView('resume');
      resumeControls.hidden = false;
      desk?.openResumeReader(true);
      break;
    case 'decor':
      desk?.focusView('decor');
      setTimeout(() => explorationView.open(), 460);
      break;
    case 'message':
      desk?.focusView('message');
      setTimeout(() => letterModal.open(), 340);
      break;
    default:
      goHome();
      break;
  }
}

function syncNavActive() {
  document.querySelectorAll('[data-go]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.go === activeMode);
  });
}

document.querySelectorAll('[data-go]').forEach((btn) => {
  btn.addEventListener('click', () => {
    soundEngine.playPropFoley('pc', true);
    navigateTo(btn.dataset.go);
  });
});

backBtn.addEventListener('click', () => {
  soundEngine.playPropFoley('pc', true);
  goHome();
});

panelClose.addEventListener('click', () => {
  soundEngine.playPropFoley('pc', true);
  if (activeMode === 'about') goHome();
  else closeHoloPanel();
});

resumePrev.addEventListener('click', () => desk?.setResumePage(currentResumePage - 1));
resumeNext.addEventListener('click', () => desk?.setResumePage(currentResumePage + 1));

// Keyboard shortcuts [1..5] & Escape
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
    if (e.key === 'Escape' && letterModal.isOpen()) letterModal.close();
    return;
  }

  if (e.key === 'Escape') {
    if (musicPlayer.isOpen()) {
      musicPlayer.close();
    } else if (worksWindow.isOpen() && worksWindow.hasOpenStudy()) {
      worksWindow.closeStudy();
    } else if (activeMode !== 'home') {
      goHome();
    }
    return;
  }

  const keyMap = { '1': 'about', '2': 'projects', '3': 'resume', '4': 'decor', '5': 'message' };
  if (keyMap[e.key]) {
    navigateTo(keyMap[e.key]);
  }
});

// Boot Loader
const loader = createLoader(loaderEl);

// Initialize 3D Desk Scene
desk = createDeskScene(canvas, {
  onProgress: (p) => loader.setProgress(p),
  onReady: () => {
    loader.complete(() => {
      if (!sessionStorage.getItem('kaushal_welcomed')) {
        sessionStorage.setItem('kaushal_welcomed', '1');
        welcomeDialog.showModal();
        requestAnimationFrame(() => welcomeDialog.classList.add('is-open'));
      }
    });
  },
  onTip: (text) => {
    tipEl.textContent = text || '';
    tipEl.classList.toggle('is-visible', Boolean(text));
  },
  onAction: (action) => navigateTo(action),
  onResumePage: (page, total) => updateResumeDots(page, total),
  isBlocked: () =>
    welcomeDialog.open ||
    worksWindow.isOpen() ||
    explorationView.isOpen() ||
    letterModal.isOpen() ||
    musicPlayer.isOpen()
});

// Welcome modal handlers
const enterBtn = welcomeDialog.querySelector('.desk-welcome-enter');
enterBtn.addEventListener('click', () => {
  welcomeDialog.close();
  welcomeDialog.classList.remove('is-open');
});
welcomeDialog.addEventListener('click', (e) => {
  if (e.target === welcomeDialog) {
    welcomeDialog.close();
    welcomeDialog.classList.remove('is-open');
  }
});
