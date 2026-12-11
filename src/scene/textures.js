import * as THREE from 'three';
import { BOARD_MESSAGES, RESUME_PAGES } from '../data/portfolio.js';

function getISTClock() {
  const now = new Date();
  const istOffset = 330; // +05:30 in minutes
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const ist = new Date(utc + istOffset * 60000);
  const hh = String(ist.getHours()).padStart(2, '0');
  const mm = String(ist.getMinutes()).padStart(2, '0');
  const ss = String(ist.getSeconds()).padStart(2, '0');
  return { hh, mm, ss, hhmm: `${hh}:${mm}` };
}

/**
 * Loads /desk/portrait.jpg, edge-flood removes the white studio backdrop onto a
 * moody dark gradient card, and returns { texture, sourceCanvas }.
 */
export function createPortraitTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 920;
  const ctx = canvas.getContext('2d');

  // Placeholder until image loads
  const drawBackdrop = () => {
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#0c1526');
    grad.addColorStop(0.55, '#121d33');
    grad.addColorStop(1, '#070b14');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle radial cyan studio rim behind head
    const rim = ctx.createRadialGradient(
      canvas.width * 0.5,
      canvas.height * 0.36,
      40,
      canvas.width * 0.5,
      canvas.height * 0.42,
      390
    );
    rim.addColorStop(0, 'rgba(127, 212, 255, 0.22)');
    rim.addColorStop(0.6, 'rgba(127, 212, 255, 0.05)');
    rim.addColorStop(1, 'rgba(5, 7, 13, 0)');
    ctx.fillStyle = rim;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };
  drawBackdrop();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const sourceCanvas = document.createElement('canvas');
  sourceCanvas.width = 256;
  sourceCanvas.height = 256;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = './desk/portrait.jpg';
  img.onload = () => {
    // Process image on an offscreen canvas to cleanly strip outer white background
    const tmp = document.createElement('canvas');
    const w = img.naturalWidth || 768;
    const h = img.naturalHeight || 576;
    tmp.width = w;
    tmp.height = h;
    const tctx = tmp.getContext('2d');
    tctx.drawImage(img, 0, 0);

    const imgData = tctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const isWhiteBg = (idx) => {
      const p = idx * 4;
      const r = data[p], g = data[p + 1], b = data[p + 2];
      return r > 234 && g > 234 && b > 234 && Math.abs(r - g) < 16 && Math.abs(g - b) < 16;
    };

    // Seed edges
    for (let x = 0; x < w; x++) {
      if (isWhiteBg(x)) { visited[x] = 1; queue[tail++] = x; }
      const bIdx = (h - 1) * w + x;
      if (!visited[bIdx] && isWhiteBg(bIdx)) { visited[bIdx] = 1; queue[tail++] = bIdx; }
    }
    for (let y = 0; y < h; y++) {
      const lIdx = y * w;
      if (!visited[lIdx] && isWhiteBg(lIdx)) { visited[lIdx] = 1; queue[tail++] = lIdx; }
      const rIdx = y * w + (w - 1);
      if (!visited[rIdx] && isWhiteBg(rIdx)) { visited[rIdx] = 1; queue[tail++] = rIdx; }
    }

    while (head < tail) {
      const cur = queue[head++];
      data[cur * 4 + 3] = 0;
      const x = cur % w;
      const y = (cur - x) / w;
      if (x > 0) {
        const n = cur - 1;
        if (!visited[n] && isWhiteBg(n)) { visited[n] = 1; queue[tail++] = n; }
      }
      if (x < w - 1) {
        const n = cur + 1;
        if (!visited[n] && isWhiteBg(n)) { visited[n] = 1; queue[tail++] = n; }
      }
      if (y > 0) {
        const n = cur - w;
        if (!visited[n] && isWhiteBg(n)) { visited[n] = 1; queue[tail++] = n; }
      }
      if (y < h - 1) {
        const n = cur + w;
        if (!visited[n] && isWhiteBg(n)) { visited[n] = 1; queue[tail++] = n; }
      }
    }

    // Soften 1px fringe around removed background
    for (let i = 0; i < w * h; i++) {
      if (visited[i]) continue;
      const x = i % w;
      const y = (i - x) / w;
      if (
        (x > 0 && visited[i - 1]) ||
        (x < w - 1 && visited[i + 1]) ||
        (y > 0 && visited[i - w]) ||
        (y < h - 1 && visited[i + w])
      ) {
        const p = i * 4;
        const luma = (data[p] + data[p + 1] + data[p + 2]) / 3;
        if (luma > 180) data[p + 3] = 110;
      }
    }
    tctx.putImageData(imgData, 0, 0);

    // Draw onto framed studio portrait canvas
    drawBackdrop();
    const scale = Math.max(canvas.width / w, canvas.height / h) * 0.94;
    const dw = w * scale;
    const dh = h * scale;
    const dx = (canvas.width - dw) / 2;
    const dy = canvas.height - dh + 18;
    ctx.drawImage(tmp, dx, dy, dw, dh);

    // Subtle matte vignette + film label
    const vig = ctx.createRadialGradient(
      canvas.width / 2, canvas.height * 0.45, canvas.width * 0.2,
      canvas.width / 2, canvas.height * 0.5, canvas.height * 0.72
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(5,7,13,0.58)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'rgba(232, 236, 248, 0.52)';
    ctx.font = '500 20px "Geist Mono", monospace';
    ctx.fillText('KAUSHAL MARAN M // WILDARION', 36, canvas.height - 32);

    // Also update 256x256 sourceCanvas for CRT halftone rendering
    const sctx = sourceCanvas.getContext('2d');
    sctx.clearRect(0, 0, 256, 256);
    const sScale = Math.max(256 / w, 256 / h);
    sctx.drawImage(tmp, (256 - w * sScale) / 2, 256 - h * sScale, w * sScale, h * sScale);

    texture.needsUpdate = true;
  };

  return { texture, sourceCanvas };
}

/**
 * Mechanical 2x18 split-flap departure board.
 */
export function createSplitFlapBoard(onFlip = () => {}) {
  const COLS = 18;
  const ROWS = 2;
  const CHARSET = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/:.-+&';

  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 380;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const cells = Array.from({ length: COLS * ROWS }, () => ({
    char: ' ',
    target: ' ',
    delay: 0,
    flip: 0
  }));

  let msgIndex = 0;
  let nextSwitchAt = 0.5;
  let dirty = true;

  const centerPad = (str) => {
    const clean = str.slice(0, COLS);
    const left = Math.max(0, Math.floor((COLS - clean.length) / 2));
    return (' '.repeat(left) + clean).padEnd(COLS).slice(0, COLS);
  };

  const setMessage = (index) => {
    const { hhmm } = getISTClock();
    const pair = BOARD_MESSAGES[index % BOARD_MESSAGES.length];
    pair.map((line) => centerPad(line.replace('{time}', hhmm))).forEach((line, r) => {
      for (let c = 0; c < COLS; c++) {
        const cell = cells[r * COLS + c];
        cell.target = line[c];
        cell.delay = c * 0.028 + r * 0.08 + Math.random() * 0.08;
      }
    });
  };

  const draw = () => {
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, w, h);

    const cw = (w - 152) / COLS;
    const ch = (h - 24) / ROWS;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${Math.round(ch * 0.68)}px "Geist", "DIN Condensed", sans-serif`;

    cells.forEach((cell, i) => {
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      const x = 8 + col * (cw + 8);
      const y = 8 + row * (ch + 8);

      ctx.fillStyle = '#12151c';
      ctx.fillRect(x, y, cw, ch);

      ctx.fillStyle = '#f2e7d2';
      ctx.fillText(cell.char, x + cw / 2, y + ch / 2 + 2);

      // Center mechanical split line
      ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.fillRect(x, y + ch / 2 - 1.5, cw, 3);
    });

    texture.needsUpdate = true;
  };

  document.fonts?.ready?.then(() => { dirty = true; });

  return {
    texture,
    skip() {
      nextSwitchAt = 0;
    },
    update(elapsed, dt) {
      if (elapsed > nextSwitchAt) {
        setMessage(msgIndex);
        msgIndex = (msgIndex + 1) % BOARD_MESSAGES.length;
        nextSwitchAt = elapsed + 10;
      }
      let flips = 0;
      for (const cell of cells) {
        if (cell.char !== cell.target) {
          if (cell.delay > 0) {
            cell.delay -= dt;
          } else {
            cell.flip += dt;
            if (cell.flip > 0.042) {
              cell.flip = 0;
              const idx = CHARSET.indexOf(cell.char);
              cell.char = CHARSET[(idx + 1) % CHARSET.length];
              flips++;
            }
          }
        }
      }
      if (flips > 0) onFlip(flips);
      if (flips > 0 || dirty) {
        dirty = false;
        draw();
      }
    }
  };
}

/**
 * Dynamic CRT Monitor texture with matrix terminal + About halftone portrait.
 */
export function createCrtScreenTexture(portraitSourceCanvas) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  // Offscreen pixel sampler for halftone portrait
  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = 64;
  sampleCanvas.height = 64;
  const sctx = sampleCanvas.getContext('2d');

  const drops = Array.from({ length: 42 }, (_, i) => ({
    x: i * 25 + 10,
    y: Math.random() * 768,
    speed: 90 + Math.random() * 140
  }));

  const glyphs = '01KAUSHALWILDARIONSWIFTKOTLIN#@*+';
  let mode = 'HOME';
  let lastDraw = 0;

  return {
    texture,
    setMode(nextMode) {
      mode = nextMode || 'HOME';
    },
    update(elapsed, dt, power = 1) {
      if (elapsed - lastDraw < 0.045) return; // ~22 fps retro CRT cadence
      const stepDt = Math.max(0.045, elapsed - lastDraw);
      lastDraw = elapsed;

      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#040812';
      ctx.fillRect(0, 0, w, h);

      if (power < 0.05) {
        texture.needsUpdate = true;
        return;
      }

      // Subtle background phosphor grid
      ctx.strokeStyle = 'rgba(127, 212, 255, 0.06)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 48) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += 48) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // Falling telemetry rain
      ctx.font = '18px "Geist Mono", monospace';
      drops.forEach((d, idx) => {
        d.y = (d.y + d.speed * stepDt) % (h + 120);
        ctx.fillStyle = idx % 4 === 0 ? 'rgba(127, 212, 255, 0.34)' : 'rgba(127, 212, 255, 0.14)';
        const ch = glyphs[Math.floor((elapsed * 9 + idx) % glyphs.length)];
        ctx.fillText(ch, d.x, d.y);
      });

      if (mode === 'ABOUT') {
        // Halftone dot-matrix portrait of Kaushal in cyan phosphor
        sctx.clearRect(0, 0, 64, 64);
        sctx.drawImage(portraitSourceCanvas, 0, 0, 64, 64);
        const px = sctx.getImageData(0, 0, 64, 64).data;
        const startX = 242;
        const startY = 124;
        const cell = 8.4;
        for (let y = 0; y < 64; y++) {
          for (let x = 0; x < 64; x++) {
            const p = (y * 64 + x) * 4;
            const alpha = px[p + 3] / 255;
            if (alpha < 0.15) continue;
            const luma = (0.299 * px[p] + 0.587 * px[p + 1] + 0.114 * px[p + 2]) / 255;
            const r = Math.max(0.8, luma * 3.8 * alpha);
            ctx.fillStyle = `rgba(145, 224, 255, ${0.35 + luma * 0.65})`;
            ctx.beginPath();
            ctx.arc(startX + x * cell, startY + y * cell, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.fillStyle = '#7fd4ff';
        ctx.font = '600 28px "Geist Mono", monospace';
        ctx.fillText('IDENTITY // M KAUSHAL MARAN', 64, 74);
        ctx.fillStyle = 'rgba(232, 236, 248, 0.8)';
        ctx.font = '400 22px "Geist Mono", monospace';
        ctx.fillText('FOUNDER · WILDARION TECHNOLOGIES', 64, h - 54);
      } else {
        // Main CRT Terminal Interface
        ctx.fillStyle = 'rgba(8, 18, 34, 0.86)';
        ctx.fillRect(54, 54, w - 108, h - 108);
        ctx.strokeStyle = 'rgba(127, 212, 255, 0.45)';
        ctx.lineWidth = 2;
        ctx.strokeRect(54, 54, w - 108, h - 108);

        // Header bar
        ctx.fillStyle = '#7fd4ff';
        ctx.font = '600 24px "Geist Mono", monospace';
        ctx.fillText(`C:\\KAUSHAL\\${mode}`, 86, 108);

        const { hhmm, ss } = getISTClock();
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(127, 212, 255, 0.72)';
        ctx.fillText(`IST ${hhmm}:${ss}`, w - 86, 108);
        ctx.textAlign = 'left';

        // Divider
        ctx.fillStyle = 'rgba(127, 212, 255, 0.25)';
        ctx.fillRect(86, 132, w - 172, 2);

        // Center Display
        ctx.fillStyle = '#e8ecf8';
        ctx.font = '600 54px "Geist", sans-serif';
        ctx.fillText('Kaushal Maran M', 86, 224);

        ctx.fillStyle = '#7fd4ff';
        ctx.font = '400 26px "Geist Mono", monospace';
        ctx.fillText('CODEWITHKAUSHAL // WILDARION TECH', 86, 272);

        const lines = [
          '> PLATFORM   iOS · Android · macOS · WebGL',
          '> APP STORE  ZenLife · Viana 360 · Viana Buy',
          '> PLAY STORE 9 Verified Live Android Apps',
          '> MACOS/WEB  CleanYourMacKeyboard · CodeShift',
          '> STATUS     AVAILABLE FOR WORK [VELLORE / IN]'
        ];
        ctx.font = '400 24px "Geist Mono", monospace';
        lines.forEach((line, i) => {
          ctx.fillStyle = i === lines.length - 1 ? '#7fd4ff' : 'rgba(232, 236, 248, 0.84)';
          ctx.fillText(line, 86, 355 + i * 48);
        });

        // Blinking cursor
        if (Math.floor(elapsed * 2) % 2 === 0) {
          ctx.fillStyle = '#7fd4ff';
          ctx.fillRect(86, h - 118, 18, 28);
        }
        ctx.fillStyle = 'rgba(141, 152, 184, 0.8)';
        ctx.font = '400 20px "Geist Mono", monospace';
        ctx.fillText('SELECT ANY OBJECT ON THE DESK TO INSPECT', 118, h - 98);
      }

      // Scanlines + rolling bar
      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      for (let y = 0; y < h; y += 6) {
        ctx.fillRect(0, y, w, 2);
      }
      const barY = ((elapsed * 180) % (h + 120)) - 60;
      const barGrad = ctx.createLinearGradient(0, barY, 0, barY + 60);
      barGrad.addColorStop(0, 'rgba(127, 212, 255, 0)');
      barGrad.addColorStop(0.5, 'rgba(127, 212, 255, 0.08)');
      barGrad.addColorStop(1, 'rgba(127, 212, 255, 0)');
      ctx.fillStyle = barGrad;
      ctx.fillRect(0, barY, w, 60);

      // Vignette
      const v = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.7);
      v.addColorStop(0, 'rgba(0,0,0,0)');
      v.addColorStop(1, 'rgba(2,4,10,0.65)');
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, w, h);

      texture.needsUpdate = true;
    }
  };
}

/**
 * Crisp aged-paper textures for the 3D liftable Resume stack.
 */
export function createResumeTextures() {
  const W = 1024;
  const H = 1360;

  const makeBasePaper = () => {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ece4d2';
    ctx.fillRect(0, 0, W, H);

    // Subtle paper grain & corner age
    const vig = ctx.createRadialGradient(W / 2, H * 0.45, W * 0.25, W / 2, H / 2, H * 0.72);
    vig.addColorStop(0, 'rgba(122, 90, 50, 0)');
    vig.addColorStop(1, 'rgba(122, 90, 50, 0.16)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    // Subtle coffee ring stain on bottom right
    ctx.save();
    ctx.strokeStyle = 'rgba(90, 52, 22, 0.11)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(W * 0.82, H * 0.86, 95, 0.2, Math.PI * 1.65);
    ctx.stroke();
    ctx.restore();

    return { canvas, ctx };
  };

  const wrapText = (ctx, text, x, y, maxWidth, lineHeight) => {
    const words = text.split(' ');
    let line = '';
    let curY = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, curY);
        line = word;
        curY += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, x, curY);
      curY += lineHeight;
    }
    return curY;
  };

  // Cover sheet on desk
  const cover = makeBasePaper();
  {
    const { ctx } = cover;
    ctx.fillStyle = 'rgba(29, 26, 22, 0.6)';
    ctx.font = '500 28px "Geist Mono", monospace';
    ctx.fillText('FILE  /  M KAUSHAL MARAN', 88, 120);
    ctx.fillText('MOBILE & SYSTEMS ENGINEER', 88, 162);
    ctx.fillStyle = 'rgba(29, 26, 22, 0.2)';
    ctx.fillRect(88, 194, W - 176, 2);

    ctx.save();
    ctx.translate(W / 2, H * 0.44);
    ctx.rotate(-0.14);
    ctx.strokeStyle = '#e2231a';
    ctx.lineWidth = 9;
    ctx.strokeRect(-230, -76, 460, 152);
    ctx.lineWidth = 3;
    ctx.strokeRect(-216, -62, 432, 124);
    ctx.fillStyle = '#e2231a';
    ctx.font = '600 84px "Geist Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RESUME', 0, 4);
    ctx.restore();

    ctx.fillStyle = 'rgba(29, 26, 22, 0.55)';
    ctx.font = '400 24px "Geist Mono", monospace';
    ctx.fillText('CLICK TO OPEN  ·  2 PAGES', 88, H - 96);
  }
  const coverTex = new THREE.CanvasTexture(cover.canvas);
  coverTex.colorSpace = THREE.SRGBColorSpace;
  coverTex.anisotropy = 8;

  // Content pages
  const pageTextures = RESUME_PAGES.map((page, pageIdx) => {
    const { canvas, ctx } = makeBasePaper();
    ctx.fillStyle = '#1d1a16';
    ctx.font = '600 26px "Geist Mono", monospace';
    ctx.fillText(page.header, 84, 108);
    ctx.fillStyle = 'rgba(29, 26, 22, 0.65)';
    ctx.font = '500 21px "Geist Mono", monospace';
    ctx.fillText(page.sub, 84, 146);
    ctx.fillText(page.location, 84, 180);

    ctx.fillStyle = 'rgba(29, 26, 22, 0.22)';
    ctx.fillRect(84, 208, W - 168, 2);

    let y = 264;
    for (const sec of page.sections) {
      ctx.fillStyle = '#e2231a';
      ctx.font = '600 22px "Geist Mono", monospace';
      ctx.fillText(`[ ${sec.heading} ]`, 84, y);
      y += 46;

      for (const item of sec.items) {
        ctx.fillStyle = '#1d1a16';
        ctx.font = '600 28px "Geist", sans-serif';
        ctx.fillText(item.role, 84, y);

        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(29, 26, 22, 0.58)';
        ctx.font = '500 20px "Geist Mono", monospace';
        ctx.fillText(item.period, W - 84, y);
        ctx.textAlign = 'left';
        y += 38;

        ctx.fillStyle = 'rgba(29, 26, 22, 0.86)';
        ctx.font = '400 24px "Geist", sans-serif';
        for (const pt of item.points) {
          ctx.fillText('•', 88, y);
          y = wrapText(ctx, pt, 114, y, W - 202, 34);
          y += 6;
        }
        y += 22;
      }
      y += 14;
    }

    ctx.fillStyle = 'rgba(29, 26, 22, 0.45)';
    ctx.font = '500 20px "Geist Mono", monospace';
    ctx.fillText(`PAGE 0${pageIdx + 1} / 0${RESUME_PAGES.length}`, 84, H - 72);
    ctx.textAlign = 'right';
    ctx.fillText('CODEWITHKAUSHAL', W - 84, H - 72);
    ctx.textAlign = 'left';

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  });

  return { coverTex, pageTextures };
}

/**
 * Animated city skyline & sky canvas for the loft window.
 */
export function createCityWindowTexture(isDay) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const buildings = Array.from({ length: 24 }, (_, i) => ({
    x: i * 44 - 10,
    w: 36 + (i % 3) * 14,
    h: 180 + ((i * 97) % 340),
    lights: Array.from({ length: 22 }, (__, j) => ((i * 7 + j * 13) % 5) < 2)
  }));

  const stars = Array.from({ length: 75 }, (_, i) => ({
    x: ((i * 193) % 1000) + 12,
    y: ((i * 131) % 520) + 20,
    r: (i % 3) * 0.7 + 0.8,
    phase: i * 0.9
  }));

  let lastDraw = -1;

  return {
    texture,
    update(elapsed) {
      if (elapsed - lastDraw < 0.06) return;
      lastDraw = elapsed;

      const w = canvas.width;
      const h = canvas.height;
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      if (isDay) {
        sky.addColorStop(0, '#141936');
        sky.addColorStop(0.45, '#59335c');
        sky.addColorStop(0.75, '#d9693b');
        sky.addColorStop(1, '#20182a');
      } else {
        sky.addColorStop(0, '#030612');
        sky.addColorStop(0.55, '#09142b');
        sky.addColorStop(0.85, '#12223f');
        sky.addColorStop(1, '#050811');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Stars at night
      if (!isDay) {
        stars.forEach((s) => {
          const a = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * 1.4 + s.phase));
          ctx.fillStyle = `rgba(220, 238, 255, ${a})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        });
        // Moon halo
        const moon = ctx.createRadialGradient(780, 210, 12, 780, 210, 130);
        moon.addColorStop(0, 'rgba(235, 245, 255, 0.95)');
        moon.addColorStop(0.22, 'rgba(145, 210, 255, 0.35)');
        moon.addColorStop(1, 'rgba(10, 20, 45, 0)');
        ctx.fillStyle = moon;
        ctx.beginPath();
        ctx.arc(780, 210, 130, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Sunset sun disc glow
        const sun = ctx.createRadialGradient(640, 560, 20, 640, 560, 260);
        sun.addColorStop(0, 'rgba(255, 214, 150, 0.85)');
        sun.addColorStop(0.35, 'rgba(235, 94, 40, 0.45)');
        sun.addColorStop(1, 'rgba(89, 51, 92, 0)');
        ctx.fillStyle = sun;
        ctx.fillRect(200, 250, 820, 600);
      }

      // Buildings
      buildings.forEach((b) => {
        const top = h - b.h;
        ctx.fillStyle = isDay ? '#12101e' : '#060a14';
        ctx.fillRect(b.x, top, b.w, b.h);

        // Lit apartment windows
        const cols = 3;
        const rows = Math.floor(b.h / 26);
        for (let r = 1; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const on = b.lights[(r * cols + c) % b.lights.length];
            if (!on) continue;
            ctx.fillStyle = isDay ? 'rgba(255, 210, 145, 0.62)' : 'rgba(255, 208, 135, 0.72)';
            ctx.fillRect(b.x + 7 + c * 11, top + r * 22, 5, 9);
          }
        }
      });

      // Elevated distant train streak
      const trainX = ((elapsed * 95) % (w + 380)) - 220;
      ctx.fillStyle = '#090c14';
      ctx.fillRect(0, h - 140, w, 14);
      ctx.fillStyle = 'rgba(127, 212, 255, 0.75)';
      for (let car = 0; car < 5; car++) {
        ctx.fillRect(trainX + car * 38, h - 150, 28, 7);
      }

      texture.needsUpdate = true;
    }
  };
}

/**
 * Digital desk clock canvas texture (IST HH:MM:SS).
 */
export function createClockTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  let lastSec = '';

  return {
    texture,
    update() {
      const { hh, mm, ss } = getISTClock();
      const str = `${hh}:${mm}:${ss}`;
      if (str === lastSec) return;
      lastSec = str;

      ctx.fillStyle = '#05080f';
      ctx.fillRect(0, 0, 512, 192);
      ctx.fillStyle = 'rgba(127, 212, 255, 0.65)';
      ctx.font = '500 24px "Geist Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('IST · VELLORE / CHENNAI', 256, 46);

      ctx.fillStyle = '#8de0ff';
      ctx.shadowColor = '#7fd4ff';
      ctx.shadowBlur = 16;
      ctx.font = '600 84px "Geist Mono", monospace';
      ctx.fillText(str, 256, 132);
      ctx.shadowBlur = 0;

      texture.needsUpdate = true;
    }
  };
}
