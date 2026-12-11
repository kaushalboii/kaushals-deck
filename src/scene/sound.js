const VARIATIONS = 4;

function seededRng(seed) {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 1664525 + 0x3c6ef35f) % 4294967296;
    return s / 0x80000000 - 1;
  };
}

function synthKeyBuffer(ctx, kind, variant) {
  const isBig = kind === 'big';
  const offset = (variant - 1.5) / VARIATIONS;
  const dur = isBig ? 0.18 : 0.11;
  const thump = isBig ? 132 + offset * 16 : 208 + offset * 26;
  const click = isBig ? 520 + offset * 60 : 880 + offset * 120;
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * dur);
  const buf = ctx.createBuffer(1, len, sr);
  const out = buf.getChannelData(0);
  const rand = seededRng(variant * 17 + (isBig ? 301 : 101));
  let lp = 0;

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    lp += (rand() - lp) * 0.25;
    let sample = lp * 0.34 * Math.exp(-t / 0.005);
    sample +=
      Math.sin(2 * Math.PI * thump * (1 - 0.25 * Math.min(1, t / 0.04)) * t) *
      0.8 *
      Math.exp(-t / (isBig ? 0.045 : 0.026));
    sample += Math.sin(2 * Math.PI * click * t) * 0.14 * Math.exp(-t / 0.012);
    out[i] = sample * Math.min(1, i / 32) * 0.5;
  }
  return buf;
}

export class SwitchSound {
  enabled = false;
  ctx = null;
  master = null;
  bank = {};
  volume = 0.8;
  lastKey = 0;
  lastBrush = 0;
  lastLand = 0;

  setEnabled(on) {
    this.enabled = on;
    try {
      if (on && !this.ctx) this.boot();
      if (!this.ctx || !this.master) return;
      if (on) this.ctx.resume();
      this.master.gain.setTargetAtTime(on ? this.volume : 0, this.ctx.currentTime, 0.05);
    } catch {
      this.enabled = false;
    }
  }

  boot() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);
    for (const kind of ['press', 'big']) {
      this.bank[kind] = Array.from({ length: VARIATIONS }, (_, i) => synthKeyBuffer(this.ctx, kind, i));
    }
  }

  play(kind, panX = 0, gainVal = 0.9, delayMs = 0) {
    const ctx = this.ctx;
    const pool = this.bank[kind];
    if (!this.enabled || !ctx || !this.master || !pool?.length) return;
    try {
      const src = ctx.createBufferSource();
      src.buffer = pool[Math.floor(Math.random() * pool.length)];
      src.playbackRate.value = 0.96 + Math.random() * 0.08;
      const g = ctx.createGain();
      g.gain.value = gainVal;
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, panX)) * 0.3;
      src.connect(g).connect(panner).connect(this.master);
      src.start(ctx.currentTime + delayMs / 1000);
    } catch {
      // ignore audio context gesture errors
    }
  }

  key(kind = 'press', panX = 0) {
    const now = performance.now();
    if (now - this.lastKey < 35) return;
    this.lastKey = now;
    this.play(kind, panX, 0.9);
  }

  land(isBig, panX = 0) {
    const now = performance.now();
    const at = Math.max(now, this.lastLand + 24 + Math.random() * 14);
    if (at - now > 160) return;
    this.lastLand = at;
    this.play(isBig ? 'big' : 'press', panX, isBig ? 0.85 : 0.5 + Math.random() * 0.25, at - now);
  }

  brush(panX = 0) {
    const now = performance.now();
    if (now - this.lastBrush < 140 || now - this.lastKey < 140) return;
    this.lastBrush = now;
    this.play('press', panX, 0.22);
  }
}
