/**
 * Original 100% Royalty-Free WebAudio Ambient Melody Synthesizer
 * Composes warm felt-piano chords, soft chime leads, and airy pads
 * with zero external audio files or copyright restrictions.
 */

const TRACKS = [
  {
    id: 'rain',
    title: 'Windowpane Rain',
    bpm: 72,
    progression: [
      { bass: 174.61, chord: [261.63, 329.63, 392.0, 440.0], lead: [523.25, 659.25, 587.33, 523.25] }, // Fmaj9
      { bass: 146.83, chord: [220.0, 261.63, 329.63, 392.0], lead: [440.0, 523.25, 587.33, 440.0] },   // Dm9
      { bass: 116.54, chord: [220.0, 293.66, 349.23, 440.0], lead: [587.33, 523.25, 440.0, 392.0] },  // Bbmaj7
      { bass: 130.81, chord: [261.63, 329.63, 392.0, 440.0], lead: [523.25, 587.33, 659.25, 783.99] }, // C6
    ],
  },
  {
    id: 'coast',
    title: 'Coastline Drift',
    bpm: 78,
    progression: [
      { bass: 196.0, chord: [246.94, 293.66, 369.99, 440.0], lead: [587.33, 659.25, 739.99, 587.33] }, // Gmaj9
      { bass: 164.81, chord: [246.94, 293.66, 392.0, 440.0], lead: [493.88, 587.33, 659.25, 493.88] }, // Em9
      { bass: 130.81, chord: [246.94, 293.66, 329.63, 392.0], lead: [587.33, 523.25, 493.88, 440.0] }, // Cmaj9
      { bass: 146.83, chord: [220.0, 293.66, 369.99, 440.0], lead: [587.33, 659.25, 783.99, 659.25] }, // D6
    ],
  },
];

let _ctx = null;
let _master = null;
let _reverb = null;
let _timer = null;
let _playing = false;
let _trackIdx = 0;
let _step = 0;
const _listeners = new Set();

function notify() {
  const snap = getMelodyState();
  _listeners.forEach((cb) => {
    try {
      cb(snap);
    } catch (_) {}
  });
}

function createImpulse(ctx, seconds = 2.4, decay = 2.6) {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
  }
  return impulse;
}

function ensureGraph() {
  if (!_ctx || _ctx.state === 'closed') {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    _ctx = new AudioCtx();
    _master = _ctx.createGain();
    _master.gain.value = 0.0001;

    const filter = _ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2600;
    filter.Q.value = 0.7;

    _reverb = _ctx.createConvolver();
    _reverb.buffer = createImpulse(_ctx, 2.2, 2.4);

    const wet = _ctx.createGain();
    wet.gain.value = 0.34;
    const dry = _ctx.createGain();
    dry.gain.value = 0.78;

    filter.connect(dry);
    filter.connect(_reverb);
    _reverb.connect(wet);
    dry.connect(_master);
    wet.connect(_master);
    _master.connect(_ctx.destination);
    _master._inputFilter = filter;
  }
  if (_ctx.state === 'suspended') {
    _ctx.resume().catch(() => {});
  }
  return _ctx;
}

function playFeltNote(freq, startTime, duration, gainPeak, type = 'triangle', cutoff = 1800) {
  if (!_ctx || !_master?._inputFilter) return;
  const osc = _ctx.createOscillator();
  const sub = _ctx.createOscillator();
  const lpf = _ctx.createBiquadFilter();
  const env = _ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  sub.type = 'sine';
  sub.frequency.setValueAtTime(freq * 2, startTime);

  lpf.type = 'lowpass';
  lpf.frequency.setValueAtTime(cutoff, startTime);
  lpf.frequency.exponentialRampToValueAtTime(Math.max(420, cutoff * 0.42), startTime + duration);

  const subGain = _ctx.createGain();
  subGain.gain.value = 0.14;

  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.linearRampToValueAtTime(gainPeak, startTime + 0.025);
  env.gain.exponentialRampToValueAtTime(gainPeak * 0.45, startTime + duration * 0.35);
  env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(lpf);
  sub.connect(subGain);
  subGain.connect(lpf);
  lpf.connect(env);
  env.connect(_master._inputFilter);

  osc.start(startTime);
  sub.start(startTime);
  osc.stop(startTime + duration + 0.05);
  sub.stop(startTime + duration + 0.05);
}

function scheduleBeat() {
  if (!_playing || !_ctx) return;
  const track = TRACKS[_trackIdx % TRACKS.length];
  const barIdx = Math.floor(_step / 8) % track.progression.length;
  const stepInBar = _step % 8;
  const bar = track.progression[barIdx];
  const beatSec = 60 / track.bpm / 2; // eighth-note pulse
  const now = _ctx.currentTime + 0.04;

  // Bar downbeat: warm felt-piano chord + soft bass root
  if (stepInBar === 0) {
    playFeltNote(bar.bass, now, beatSec * 7.6, 0.16, 'sine', 620);
    bar.chord.forEach((n, idx) => {
      playFeltNote(n, now + idx * 0.035, beatSec * 6.8, 0.055, 'triangle', 1450);
    });
  }

  // Gentle arpeggio & melody contour across the bar
  const arpPatterns = [0, 1, 2, 1, 3, 2, 1, 3];
  const leadSteps = new Set([0, 2, 5, 6]);
  const chordTone = bar.chord[arpPatterns[stepInBar] % bar.chord.length];
  if (stepInBar % 2 === 1) {
    playFeltNote(chordTone, now, beatSec * 2.4, 0.038, 'triangle', 1350);
  }
  if (leadSteps.has(stepInBar)) {
    const leadIdx = [...leadSteps].indexOf(stepInBar);
    const leadNote = bar.lead[leadIdx % bar.lead.length];
    playFeltNote(leadNote, now + 0.012, beatSec * 2.8, 0.068, 'sine', 2400);
  }

  _step += 1;
  _timer = window.setTimeout(scheduleBeat, beatSec * 1000);
}

export function getMelodyState() {
  const track = TRACKS[_trackIdx % TRACKS.length];
  return {
    playing: _playing,
    trackIndex: _trackIdx,
    trackTitle: track.title,
    tracks: TRACKS.map((t, i) => ({ id: t.id, title: t.title, index: i })),
  };
}

export function subscribeMelody(cb) {
  _listeners.add(cb);
  return () => _listeners.delete(cb);
}

export function startMelody(trackIndex = _trackIdx) {
  const ctx = ensureGraph();
  if (!ctx) return getMelodyState();
  _trackIdx = ((trackIndex % TRACKS.length) + TRACKS.length) % TRACKS.length;
  if (_timer) clearTimeout(_timer);
  if (!_playing) {
    _step = 0;
  }
  _playing = true;
  const t = ctx.currentTime;
  _master.gain.cancelScheduledValues(t);
  _master.gain.setTargetAtTime(0.45, t, 0.25);
  scheduleBeat();
  notify();
  return getMelodyState();
}

export function stopMelody() {
  _playing = false;
  if (_timer) {
    clearTimeout(_timer);
    _timer = null;
  }
  if (_ctx && _master) {
    const t = _ctx.currentTime;
    _master.gain.cancelScheduledValues(t);
    _master.gain.setTargetAtTime(0.0001, t, 0.18);
  }
  notify();
  return getMelodyState();
}

export function toggleMelody() {
  return _playing ? stopMelody() : startMelody(_trackIdx);
}

export function cycleMelodyTrack() {
  const next = (_trackIdx + 1) % TRACKS.length;
  return startMelody(next);
}
