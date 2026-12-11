const BG = '#0f0e0c';
const CARD = '#1d1b18';
const STROKE = '#34302b';
const INK = '#f3f0ea';
const MUTED = '#8a8378';
const ACCENT = '#e2552a';

const FONT_MONO = '"DM Mono", monospace';
const FONT_SANS = '"Familjen Grotesk", sans-serif';

const clamp01 = (v) => Math.min(1, Math.max(0, v));

function roundRect(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function drawChrome(ctx, w, h, title) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#181613';
  ctx.fillRect(0, 0, w, 34);
  [ACCENT, '#57524a', '#3a3630'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(20 + i * 16, 17, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = MUTED;
  ctx.font = `400 12px ${FONT_MONO}`;
  ctx.fillText(title, 76, 18);
}

function drawPhone(ctx, x, y, w, h) {
  roundRect(ctx, x, y, w, h, 22, '#0a0908', '#4a463f');
  roundRect(ctx, x + w / 2 - 22, y + 9, 44, 9, 5, '#2a2723');
  return { x: x + 10, y: y + 26, w: w - 20, h: h - 36 };
}

function drawPill(ctx, x, y, label, alpha, active = false) {
  if (alpha <= 0) return;
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.font = `500 14px ${FONT_MONO}`;
  const tw = ctx.measureText(label).width + 24;
  roundRect(ctx, x, y, tw, 32, 9, active ? ACCENT : CARD, active ? ACCENT : STROKE);
  ctx.fillStyle = active ? BG : INK;
  ctx.fillText(label, x + 12, y + 17);
  ctx.globalAlpha = 1;
}

function demoCleanMac(ctx, w, h, t) {
  drawChrome(ctx, w, h, 'CleanYourMacKeyboard · CGEventTap');
  const locked = Math.sin(t * 1.4) > -0.15;
  ctx.fillStyle = INK;
  ctx.font = `700 22px ${FONT_SANS}`;
  ctx.fillText('KEYBOARD SHIELD', 34, 68);

  ctx.fillStyle = locked ? ACCENT : '#68b684';
  ctx.beginPath();
  ctx.arc(42, 98, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = locked ? ACCENT : INK;
  ctx.font = `500 13px ${FONT_MONO}`;
  ctx.fillText(locked ? 'LOCKED · SAFE TO WIPE' : 'UNLOCKED & READY', 56, 98);

  // Mini Mac keyboard grid
  roundRect(ctx, 32, 120, w - 64, 130, 12, '#141210', STROKE);
  const rows = [11, 10, 9, 6];
  rows.forEach((cols, r) => {
    const kw = (w - 92 - (cols - 1) * 6) / cols;
    for (let c = 0; c < cols; c++) {
      const kx = 46 + c * (kw + 6);
      const ky = 132 + r * 28;
      const hi = locked && ((r === 3 && c === 1) || (r === 2 && c === 0));
      roundRect(ctx, kx, ky, kw, 22, 4, hi ? ACCENT : '#23201c', hi ? ACCENT : '#3b3630');
    }
  });
  drawPill(ctx, 32, 268, locked ? '⌘ + ⇧ + L to unlock' : 'tap shield to lock', 1, locked);
}

function demoZenLife(ctx, w, h, t) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, w, h);
  const s = drawPhone(ctx, 34, 12, 156, 300);
  ctx.fillStyle = ACCENT;
  ctx.font = `500 12px ${FONT_MONO}`;
  ctx.fillText('ZENLIFE · 432 HZ', s.x + 8, s.y + 16);

  // Animated 432Hz concentric wave rings
  const cx = s.x + s.w / 2;
  const cy = s.y + 128;
  for (let i = 0; i < 4; i++) {
    const p = (t * 0.45 + i * 0.25) % 1;
    ctx.strokeStyle = ACCENT;
    ctx.globalAlpha = (1 - p) * 0.75;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 14 + p * 46, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(cx, cy, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = MUTED;
  ctx.font = `400 11px ${FONT_MONO}`;
  ctx.fillText('solfeggio · offline', s.x + 12, s.y + 228);

  ctx.fillStyle = INK;
  ctx.font = `600 26px ${FONT_SANS}`;
  ctx.fillText('432 Hz Relief.', 220, 74);
  ctx.fillStyle = MUTED;
  ctx.font = `400 14px ${FONT_MONO}`;
  ctx.fillText('apple app store · iOS', 222, 104);
  drawPill(ctx, 220, 142, 'AVAudioEngine graph', clamp01((t - 0.3) * 3));
  drawPill(ctx, 220, 184, 'CoreData session log', clamp01((t - 0.8) * 3));
  drawPill(ctx, 220, 226, '100% offline audio', clamp01((t - 1.3) * 3), true);
}

function demoViana360(ctx, w, h, t) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, w, h);
  const s = drawPhone(ctx, 214, 12, 156, 300);
  ctx.fillStyle = INK;
  ctx.font = `600 15px ${FONT_SANS}`;
  ctx.fillText('VIANA 360', s.x + 8, s.y + 14);

  // Radar sweep
  const cx = s.x + s.w / 2;
  const cy = s.y + 115;
  ctx.strokeStyle = STROKE;
  ctx.lineWidth = 1.5;
  [24, 44].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  const ang = t * 2.1;
  ctx.strokeStyle = ACCENT;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ang) * 44, cy + Math.sin(ang) * 44);
  ctx.stroke();

  // Telemetry nodes
  [[22, -18], [-28, 14], [12, 30]].forEach(([dx, dy], i) => {
    ctx.fillStyle = i === 0 ? ACCENT : INK;
    ctx.beginPath();
    ctx.arc(cx + dx, cy + dy, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  roundRect(ctx, s.x + 8, s.y + 190, s.w - 16, 44, 8, CARD, STROKE);
  ctx.fillStyle = ACCENT;
  ctx.font = `500 12px ${FONT_MONO}`;
  ctx.fillText('BIO-ID SYNC · LIVE', s.x + 16, s.y + 212);

  ctx.fillStyle = INK;
  ctx.font = `600 26px ${FONT_SANS}`;
  ctx.fillText('Viana 360', 24, 74);
  ctx.fillStyle = MUTED;
  ctx.font = `400 14px ${FONT_MONO}`;
  ctx.fillText('real-time telemetry', 24, 104);
  drawPill(ctx, 24, 152, 'SwiftUI + Combine', clamp01((t - 0.3) * 3));
  drawPill(ctx, 24, 196, 'WebSocket stream', clamp01((t - 0.8) * 3), true);
}

function demoVianaBuy(ctx, w, h, t) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, w, h);
  const s = drawPhone(ctx, 34, 12, 156, 300);
  ctx.fillStyle = INK;
  ctx.font = `600 15px ${FONT_SANS}`;
  ctx.fillText('Viana Buy', s.x + 8, s.y + 14);
  for (let i = 0; i < 4; i++) {
    const x = s.x + 8 + (i % 2) * 62;
    const y = s.y + 34 + Math.floor(i / 2) * 68;
    const hi = Math.floor(t * 1.4) % 4 === i;
    roundRect(ctx, x, y, 54, 58, 8, CARD, hi ? ACCENT : STROKE);
    ctx.fillStyle = hi ? ACCENT : '#3b3630';
    ctx.fillRect(x + 8, y + 8, 38, 26);
  }
  roundRect(ctx, s.x + 8, s.y + 190, s.w - 16, 36, 9, ACCENT);
  ctx.fillStyle = BG;
  ctx.font = `500 12px ${FONT_MONO}`;
  ctx.fillText('express checkout →', s.x + 14, s.y + 209);

  ctx.fillStyle = INK;
  ctx.font = `600 26px ${FONT_SANS}`;
  ctx.fillText('Quick Commerce.', 214, 74);
  ctx.fillStyle = MUTED;
  ctx.font = `400 14px ${FONT_MONO}`;
  ctx.fillText('apple app store · iOS', 216, 104);
  drawPill(ctx, 214, 148, 'instant cart sync', clamp01((t - 0.4) * 3));
  drawPill(ctx, 214, 192, 'native swiftui', clamp01((t - 0.9) * 3), true);
}

function demoLegalSuite(ctx, w, h, t) {
  drawChrome(ctx, w, h, 'Google Play · 9 Verified Apps · FTS5');
  const query = 'BNSS s.173'.slice(0, Math.max(0, Math.floor((t - 0.4) * 5)));
  roundRect(ctx, 22, 50, w - 44, 38, 10, CARD, query ? ACCENT : STROKE);
  ctx.fillStyle = query ? INK : MUTED;
  ctx.font = `400 15px ${FONT_MONO}`;
  ctx.fillText(query || 'search acts, sections...', 38, 70);

  const acts = [
    ['BNSS 2023', 'Criminal Procedure'],
    ['BNS 2023', 'Bharatiya Nyaya'],
    ['BSA 2023', 'Evidence Act'],
    ['CPC · POSH', 'Civil & Safety'],
    ['Constitution', 'Articles & Parts'],
    ['Election 2026', 'Civic Reference']
  ];
  acts.forEach(([title, sub], i) => {
    const x = 22 + (i % 2) * ((w - 54) / 2 + 10);
    const y = 104 + Math.floor(i / 2) * 62;
    const on = i === 0 && query.length > 0;
    roundRect(ctx, x, y, (w - 54) / 2, 52, 9, CARD, on ? ACCENT : STROKE);
    ctx.fillStyle = on ? ACCENT : INK;
    ctx.font = `600 15px ${FONT_SANS}`;
    ctx.fillText(title, x + 14, y + 20);
    ctx.fillStyle = MUTED;
    ctx.font = `400 11px ${FONT_MONO}`;
    ctx.fillText(sub, x + 14, y + 38);
  });
  ctx.fillStyle = ACCENT;
  ctx.font = `500 12px ${FONT_MONO}`;
  ctx.fillText('<15ms offline SQLite FTS5 query', 24, 300);
}

function demoVelloreAds(ctx, w, h, t) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, w, h);
  const s = drawPhone(ctx, 34, 12, 156, 300);
  ctx.fillStyle = ACCENT;
  ctx.font = `600 14px ${FONT_SANS}`;
  ctx.fillText('Vellore Ads', s.x + 8, s.y + 14);
  roundRect(ctx, s.x + 8, s.y + 28, s.w - 16, 26, 6, CARD, STROKE);
  ctx.fillStyle = MUTED;
  ctx.font = `400 11px ${FONT_MONO}`;
  ctx.fillText('search services...', s.x + 14, s.y + 42);
  ['Education', 'Real Estate', 'Service Pros'].forEach((cat, i) => {
    const y = s.y + 66 + i * 48;
    const hi = Math.floor(t) % 3 === i;
    roundRect(ctx, s.x + 8, y, s.w - 16, 40, 8, CARD, hi ? ACCENT : STROKE);
    ctx.fillStyle = INK;
    ctx.font = `500 13px ${FONT_SANS}`;
    ctx.fillText(cat, s.x + 16, y + 20);
  });

  ctx.fillStyle = INK;
  ctx.font = `600 26px ${FONT_SANS}`;
  ctx.fillText('Local Discovery.', 214, 74);
  ctx.fillStyle = MUTED;
  ctx.font = `400 14px ${FONT_MONO}`;
  ctx.fillText('google play · android', 216, 104);
  drawPill(ctx, 214, 148, 'Jetpack Compose UI', clamp01((t - 0.3) * 3));
  drawPill(ctx, 214, 192, 'B2B & B2C directory', clamp01((t - 0.8) * 3), true);
}

function demoNewsRadar(ctx, w, h, t) {
  drawChrome(ctx, w, h, 'India News Radar · Live Telemetry');
  // Subtle radar grid
  ctx.strokeStyle = '#24211e';
  ctx.lineWidth = 1;
  for (let x = 32; x < 260; x += 36) {
    ctx.beginPath(); ctx.moveTo(x, 50); ctx.lineTo(x, 290); ctx.stroke();
  }
  for (let y = 50; y < 290; y += 36) {
    ctx.beginPath(); ctx.moveTo(32, y); ctx.lineTo(250, y); ctx.stroke();
  }
  const nodes = [
    [130, 95, 'Delhi'],
    [110, 170, 'Mumbai'],
    [145, 225, 'Chennai'],
    [132, 232, 'Vellore'],
    [195, 140, 'Kolkata']
  ];
  nodes.forEach(([nx, ny, name], i) => {
    const pulse = (t * 0.9 + i * 0.3) % 1;
    ctx.strokeStyle = ACCENT;
    ctx.globalAlpha = 1 - pulse;
    ctx.beginPath();
    ctx.arc(nx, ny, 4 + pulse * 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = i === 3 ? ACCENT : INK;
    ctx.beginPath();
    ctx.arc(nx, ny, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = MUTED;
    ctx.font = `400 11px ${FONT_MONO}`;
    ctx.fillText(name, nx + 8, ny + 2);
  });

  ['114 detections', '104 cities tracked', '45+ outlets live'].forEach((line, i) => {
    roundRect(ctx, 276, 62 + i * 64, 210, 50, 10, CARD, i === 0 ? ACCENT : STROKE);
    ctx.fillStyle = i === 0 ? ACCENT : INK;
    ctx.font = `500 14px ${FONT_MONO}`;
    ctx.fillText(line, 292, 88 + i * 64);
  });
}

function demoCodeShift(ctx, w, h, t) {
  drawChrome(ctx, w, h, 'CodeShift & Color Combinations');
  roundRect(ctx, 24, 52, 220, 236, 10, CARD, STROKE);
  ctx.fillStyle = ACCENT;
  ctx.font = `500 13px ${FONT_MONO}`;
  ctx.fillText('transform(input) {', 40, 80);
  ctx.fillStyle = INK;
  ctx.fillText('  ast -> clean', 40, 108);
  ctx.fillText('  zero bloat', 40, 134);
  ctx.fillText('}', 40, 160);

  // Palette swatches
  const colors = ['#e2552a', '#ece7dc', '#7fd4ff', '#2b6c9c', '#1b1a17'];
  colors.forEach((col, i) => {
    const x = 268 + i * 44;
    const bounce = Math.sin(t * 2.5 + i * 0.7) * 6;
    roundRect(ctx, x, 64 + bounce, 36, 140, 8, col, STROKE);
  });
  drawPill(ctx, 268, 228, 'live on github pages', 1, true);
}

const DEMOS = {
  cleanmac: [demoCleanMac, 6],
  zenlife: [demoZenLife, 6],
  viana360: [demoViana360, 6],
  vianabuy: [demoVianaBuy, 6],
  legal: [demoLegalSuite, 6.5],
  vellore: [demoVelloreAds, 6],
  news: [demoNewsRadar, 6.5],
  codeshift: [demoCodeShift, 6]
};

export function drawProjectDemo(name, ctx, w, h, elapsed, reduced = false) {
  const entry = DEMOS[name] || DEMOS.cleanmac;
  const [fn, loop] = entry;
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  fn(ctx, w, h, reduced ? loop * 0.6 : elapsed % loop);
  ctx.restore();
}
