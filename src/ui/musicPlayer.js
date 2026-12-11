import { soundEngine } from '../audio/sound.js';

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = String(s % 60).padStart(2, '0');
  return `${m}:${rem}`;
}

export function initMusicPlayer() {
  const player = document.getElementById('music-player');
  const backdrop = document.getElementById('music-backdrop');
  const closeBtn = document.getElementById('music-close');
  const titleEl = document.getElementById('music-title');
  const artistEl = document.getElementById('music-artist');
  const playBtn = document.getElementById('music-play');
  const playIcon = document.getElementById('music-play-icon');
  const pauseIcon = document.getElementById('music-pause-icon');
  const backBtn = document.getElementById('music-back');
  const fwdBtn = document.getElementById('music-forward');
  const muteBtn = document.getElementById('music-mute');
  const soundIcon = document.getElementById('music-sound-icon');
  const mutedIcon = document.getElementById('music-muted-icon');
  const waveCanvas = document.getElementById('music-wave');
  const elapsedEl = document.getElementById('music-elapsed');
  const durationEl = document.getElementById('music-duration');
  const levels = [...player.querySelectorAll('.music-level')];
  const discEl = player.querySelector('.music-disc');

  const topSoundBtn = document.getElementById('sound');
  const topSoundLabel = document.getElementById('sound-label');

  // Build equalizer bars inside top #sound button
  const barsWrap = document.createElement('span');
  barsWrap.className = 'sound-bars';
  for (let i = 0; i < 4; i++) {
    const b = document.createElement('i');
    barsWrap.appendChild(b);
  }
  topSoundBtn.prepend(barsWrap);

  // Precompute deterministic waveform bars
  const BAR_COUNT = 54;
  const barHeights = Array.from({ length: BAR_COUNT }, (_, i) => 0.25 + 0.7 * Math.abs(Math.sin(i * 0.65 + Math.cos(i * 0.3))));
  const wCtx = waveCanvas.getContext('2d');

  const drawWaveform = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = waveCanvas.clientWidth || 320;
    const h = waveCanvas.clientHeight || 36;
    if (waveCanvas.width !== w * dpr || waveCanvas.height !== h * dpr) {
      waveCanvas.width = w * dpr;
      waveCanvas.height = h * dpr;
    }
    wCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    wCtx.clearRect(0, 0, w, h);

    const ratio = soundEngine.elapsed / soundEngine.trackDuration;
    const step = w / BAR_COUNT;
    const barW = Math.max(2, step - 2);

    barHeights.forEach((amp, i) => {
      const progress = i / BAR_COUNT;
      const played = progress <= ratio;
      const pulse = soundEngine.isPlaying && played ? 0.12 * Math.sin(performance.now() * 0.008 + i) : 0;
      const bh = Math.max(4, (amp + pulse) * (h - 6));
      const x = i * step;
      const y = (h - bh) / 2;
      wCtx.fillStyle = played ? '#7fd4ff' : 'rgba(232, 236, 248, 0.22)';
      wCtx.beginPath();
      wCtx.roundRect(x, y, barW, bh, 2);
      wCtx.fill();
    });
  };

  const sync = () => {
    const track = soundEngine.getCurrentTrack();
    titleEl.textContent = track.title;
    artistEl.textContent = track.artist;

    playIcon.hidden = soundEngine.isPlaying;
    pauseIcon.hidden = !soundEngine.isPlaying;
    playBtn.setAttribute('aria-label', soundEngine.isPlaying ? 'Pause music' : 'Play music');
    discEl.classList.toggle('is-spinning', soundEngine.isPlaying);

    soundIcon.hidden = soundEngine.muted;
    mutedIcon.hidden = !soundEngine.muted;
    muteBtn.setAttribute('aria-pressed', String(soundEngine.muted));

    levels.forEach((btn) => {
      const lvl = Number(btn.dataset.level);
      btn.classList.toggle('is-on', !soundEngine.muted && lvl <= soundEngine.volumeLevel);
    });

    elapsedEl.textContent = formatTime(soundEngine.elapsed);
    durationEl.textContent = formatTime(soundEngine.trackDuration);

    topSoundBtn.setAttribute('aria-pressed', String(soundEngine.enabled));
    topSoundBtn.classList.toggle('is-playing', soundEngine.enabled && soundEngine.isPlaying);
    topSoundLabel.textContent = soundEngine.enabled ? 'Sound on' : 'Music off';

    drawWaveform();
  };

  soundEngine.onSync = sync;
  sync();

  topSoundBtn.addEventListener('click', () => {
    soundEngine.setEnabled(!soundEngine.enabled);
  });

  playBtn.addEventListener('click', () => soundEngine.toggleMusic());
  backBtn.addEventListener('click', () => soundEngine.nextTrack(-1));
  fwdBtn.addEventListener('click', () => soundEngine.nextTrack(1));
  muteBtn.addEventListener('click', () => soundEngine.toggleMute());

  levels.forEach((btn) => {
    btn.addEventListener('click', () => soundEngine.setVolumeLevel(Number(btn.dataset.level)));
  });

  waveCanvas.addEventListener('click', (e) => {
    const rect = waveCanvas.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    soundEngine.seek(ratio);
  });

  const close = () => {
    player.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    setTimeout(() => {
      player.hidden = true;
    }, 240);
  };

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', close);

  return {
    open() {
      player.hidden = false;
      requestAnimationFrame(() => {
        player.classList.add('is-open');
        backdrop.classList.add('is-open');
        drawWaveform();
      });
    },
    close,
    isOpen: () => !player.hidden
  };
}
