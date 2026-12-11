// Procedural Web Audio foley & lo-fi synth engine — zero external network dependencies.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.enabled = false;
    this.muted = false;
    this.volumeLevel = 3; // 1..5
    this.levels = [0.06, 0.12, 0.2, 0.32, 0.45];
    this.trackIndex = 0;
    this.isPlaying = false;
    this.step = 0;
    this.loopTimer = null;
    this.elapsed = 0;
    this.trackDuration = 128; // 2:08 seamless loop
    this.noiseBuffer = null;
    this.onSync = null;

    this.tracks = [
      {
        title: 'Midnight in Vellore',
        artist: 'CodeWithKaushal · Lo-Fi Synth',
        bpm: 82,
        chords: [
          [220, 261.63, 329.63, 392.0], // Am7
          [174.61, 220, 261.63, 329.63], // Fmaj7
          [196.0, 246.94, 293.66, 349.23], // G6
          [164.81, 196.0, 246.94, 293.66] // Em7
        ],
        melody: [523.25, 0, 659.25, 587.33, 523.25, 0, 392.0, 440.0]
      },
      {
        title: '432 Hz Solfeggio Drift',
        artist: 'ZenLife Session · Ambient',
        bpm: 68,
        chords: [
          [216.0, 272.14, 324.0, 432.0],
          [192.43, 242.45, 288.65, 384.87],
          [172.8, 216.0, 259.2, 345.6],
          [192.43, 242.45, 288.65, 384.87]
        ],
        melody: [432.0, 0, 513.74, 0, 648.0, 577.3, 432.0, 0]
      },
      {
        title: 'Circuit & Monsoon',
        artist: 'Wildarion Studio · Downtempo',
        bpm: 90,
        chords: [
          [261.63, 311.13, 392.0, 466.16], // Cm7
          [207.65, 261.63, 311.13, 392.0], // Abmaj7
          [233.08, 293.66, 349.23, 415.3], // Bb7
          [196.0, 233.08, 293.66, 349.23] // Gm7
        ],
        melody: [622.25, 587.33, 523.25, 0, 466.16, 523.25, 392.0, 0]
      }
    ];
  }

  ensureCtx() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.8;
    this.master.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.muted ? 0 : this.levels[this.volumeLevel - 1];
    this.musicGain.connect(this.master);

    // Precompute 1s white noise buffer for tactile foley
    const sr = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, sr, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < sr; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuffer = buf;
    return this.ctx;
  }

  setEnabled(on) {
    this.enabled = on;
    if (on) {
      this.ensureCtx();
      if (!this.isPlaying) this.playMusic();
    } else if (this.isPlaying) {
      this.pauseMusic();
    }
    this.onSync?.();
  }

  noiseBurst({ freq = 2000, q = 2, dur = 0.04, gain = 0.1, at = 0 }) {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || !this.noiseBuffer) return;
    const t = ctx.currentTime + at;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, t);
    filter.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter).connect(g).connect(this.master);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  tone({ freq = 440, to = null, type = 'sine', dur = 0.12, gain = 0.08, at = 0, target = null }) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(target || this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  playPropFoley(propName, isHover = false) {
    if (!this.enabled) return;
    const v = isHover ? 0.38 : 0.75;
    switch (propName) {
      case 'pc':
      case 'exploreBack':
      case 'exploreNext':
        this.noiseBurst({ freq: 2400, q: 3.5, dur: 0.025, gain: 0.12 * v });
        break;
      case 'about':
        this.noiseBurst({ freq: 3200, q: 2, dur: 0.03, gain: 0.1 * v });
        this.noiseBurst({ freq: 1800, q: 2, dur: 0.035, gain: 0.08 * v, at: 0.04 });
        break;
      case 'message':
      case 'messageFlap':
        this.noiseBurst({ freq: 4200, q: 0.7, dur: 0.11, gain: 0.14 * v });
        if (!isHover) {
          this.tone({ freq: 1175, dur: 0.22, gain: 0.06 * v, at: 0.05 });
          this.tone({ freq: 1568, dur: 0.3, gain: 0.05 * v, at: 0.12 });
        }
        break;
      case 'projects':
        this.noiseBurst({ freq: 1900, q: 4, dur: 0.03, gain: 0.15 * v });
        if (!isHover) this.tone({ freq: 520, to: 780, type: 'triangle', dur: 0.08, gain: 0.06 * v, at: 0.03 });
        break;
      case 'resume':
        this.noiseBurst({ freq: 3000, q: 0.8, dur: 0.09, gain: 0.12 * v });
        break;
      case 'holoP':
      case 'holoEmitter':
        this.tone({ freq: 880, to: 1320, dur: 0.18, gain: 0.05 * v });
        break;
      case 'lamp':
        this.noiseBurst({ freq: 2600, q: 5, dur: 0.02, gain: 0.22 * v });
        this.tone({ freq: 140, dur: 0.05, gain: 0.14 * v });
        break;
      case 'latte':
        this.tone({ freq: 2650, dur: 0.18, gain: 0.05 * v });
        this.tone({ freq: 3980, dur: 0.16, gain: 0.03 * v, at: 0.02 });
        break;
      case 'clock':
        this.noiseBurst({ freq: 5000, q: 6, dur: 0.015, gain: 0.16 * v });
        this.noiseBurst({ freq: 3800, q: 6, dur: 0.015, gain: 0.12 * v, at: 0.16 });
        break;
      case 'decor':
      case 'decorHit':
        this.tone({ freq: 640, dur: 0.09, gain: 0.05 * v });
        break;
      case 'player':
      case 'record':
        this.noiseBurst({ freq: 1400, q: 2, dur: 0.04, gain: 0.12 * v });
        break;
      case 'plant':
        this.noiseBurst({ freq: 1800, q: 0.5, dur: 0.18, gain: 0.08 * v });
        this.noiseBurst({ freq: 3400, q: 0.5, dur: 0.14, gain: 0.05 * v, at: 0.05 });
        break;
      case 'dontpress':
      case 'dontpressCap':
      case 'dontpressHit':
        if (isHover) {
          this.tone({ freq: 880, type: 'triangle', dur: 0.05, gain: 0.04 });
        } else {
          this.noiseBurst({ freq: 520, q: 2, dur: 0.08, gain: 0.24 });
          this.tone({ freq: 260, to: 65, type: 'sawtooth', dur: 0.45, gain: 0.12 });
        }
        break;
      default:
        break;
    }
  }

  playFlapClick(count = 1) {
    if (!this.enabled) return;
    const bursts = Math.min(count, 3);
    for (let i = 0; i < bursts; i++) {
      const at = Math.random() * 0.04;
      this.noiseBurst({ freq: 1600 + Math.random() * 1200, q: 1.4, dur: 0.008, gain: 0.045, at });
      this.noiseBurst({ freq: 520 + Math.random() * 140, q: 4.5, dur: 0.018, gain: 0.03, at });
    }
  }

  playPowerRestore() {
    if (!this.enabled) return;
    this.tone({ freq: 110, to: 440, type: 'sine', dur: 0.4, gain: 0.08 });
    this.tone({ freq: 660, dur: 0.25, gain: 0.05, at: 0.25 });
  }

  // --- Lo-Fi Music Player ---
  getCurrentTrack() {
    return this.tracks[this.trackIndex];
  }

  setVolumeLevel(level) {
    this.volumeLevel = Math.max(1, Math.min(5, level));
    this.muted = false;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.levels[this.volumeLevel - 1], this.ctx.currentTime, 0.08);
    }
    this.onSync?.();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.musicGain && this.ctx) {
      const target = this.muted ? 0 : this.levels[this.volumeLevel - 1];
      this.musicGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    }
    this.onSync?.();
  }

  playMusic() {
    this.ensureCtx();
    this.enabled = true;
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.scheduleLoop();
    this.onSync?.();
  }

  pauseMusic() {
    this.isPlaying = false;
    if (this.loopTimer) {
      clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    this.onSync?.();
  }

  toggleMusic() {
    if (this.isPlaying) {
      this.pauseMusic();
    } else {
      this.playMusic();
    }
  }

  nextTrack(dir = 1) {
    this.trackIndex = (this.trackIndex + dir + this.tracks.length) % this.tracks.length;
    this.elapsed = 0;
    this.step = 0;
    if (this.isPlaying) {
      clearTimeout(this.loopTimer);
      this.scheduleLoop();
    }
    this.onSync?.();
  }

  seek(ratio) {
    this.elapsed = Math.max(0, Math.min(this.trackDuration, ratio * this.trackDuration));
    this.onSync?.();
  }

  scheduleLoop() {
    if (!this.isPlaying) return;
    const track = this.getCurrentTrack();
    const stepMs = (60 / track.bpm / 2) * 1000; // eighth-note pulse

    this.triggerMusicStep(track, this.step);
    this.step = (this.step + 1) % 32;
    this.elapsed = (this.elapsed + stepMs / 1000) % this.trackDuration;
    this.onSync?.();

    this.loopTimer = setTimeout(() => this.scheduleLoop(), stepMs);
  }

  triggerMusicStep(track, step) {
    if (!this.ctx || !this.musicGain || this.muted) return;
    const chordIdx = Math.floor(step / 8) % track.chords.length;

    // Warm Rhodes chord at the start of each bar
    if (step % 8 === 0) {
      const chord = track.chords[chordIdx];
      chord.forEach((freq, i) => {
        this.tone({
          freq,
          type: 'triangle',
          dur: 1.9,
          gain: 0.085,
          at: i * 0.03,
          target: this.musicGain
        });
      });
    }

    // Gentle bell melody on eighth notes
    const mel = track.melody[step % track.melody.length];
    if (mel > 0 && Math.random() > 0.22) {
      this.tone({
        freq: mel,
        type: 'sine',
        dur: 0.45,
        gain: 0.045,
        target: this.musicGain
      });
    }

    // Soft lo-fi kick / hat
    if (step % 4 === 0) {
      this.tone({ freq: 110, to: 42, type: 'sine', dur: 0.14, gain: 0.16, target: this.musicGain });
    } else if (step % 2 === 1) {
      this.noiseBurst({ freq: 6500, q: 2, dur: 0.02, gain: 0.025 });
    }
  }
}

export const soundEngine = new SoundEngine();
