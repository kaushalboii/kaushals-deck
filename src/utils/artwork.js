function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function renderCategoryCoverCanvas(category) {
  const c = document.createElement('canvas');
  c.width = 960;
  c.height = 1120;
  const ctx = c.getContext('2d');

  // Soft studio glass background gradient
  const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
  grad.addColorStop(0, category.tint);
  grad.addColorStop(0.55, '#fafaf8');
  grad.addColorStop(1, category.tint);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(28, 28, 27, 0.06)';
  ctx.lineWidth = 2;
  for (let x = 80; x < c.width; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, c.height);
    ctx.stroke();
  }
  for (let y = 80; y < c.height; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(c.width, y);
    ctx.stroke();
  }

  // Category tag pill
  ctx.fillStyle = category.ink;
  drawRoundedRect(ctx, 72, 72, 220, 48, 24);
  ctx.fill();
  ctx.fillStyle = '#fafaf8';
  ctx.font = '600 20px "DM Sans", -apple-system, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(category.label, 102, 96);

  // Count badge right
  ctx.fillStyle = 'rgba(28, 28, 27, 0.08)';
  drawRoundedRect(ctx, 720, 72, 168, 48, 24);
  ctx.fill();
  ctx.fillStyle = category.ink;
  ctx.textAlign = 'center';
  ctx.fillText(`${category.items.length} WORKS`, 804, 96);
  ctx.textAlign = 'left';

  // Center editorial preview cards stack
  category.items.slice(0, 3).forEach((item, idx) => {
    const ox = 84 + idx * 36;
    const oy = 210 + idx * 96;
    const w = 720 - idx * 24;
    const h = 230;
    ctx.save();
    ctx.shadowColor = 'rgba(28, 28, 27, 0.14)';
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = idx === 0 ? '#1c1c1b' : '#ffffff';
    drawRoundedRect(ctx, ox, oy, w, h, 26);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = 'rgba(28, 28, 27, 0.08)';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, ox, oy, w, h, 26);
    ctx.stroke();

    // Accent strip
    ctx.fillStyle = item.palette[1];
    drawRoundedRect(ctx, ox + 28, oy + 32, 12, 54, 6);
    ctx.fill();

    ctx.fillStyle = idx === 0 ? '#fafaf8' : '#1c1c1b';
    ctx.font = '600 32px "DM Sans", -apple-system, sans-serif';
    ctx.fillText(item.title, ox + 58, oy + 52);

    ctx.fillStyle = idx === 0 ? 'rgba(250,250,248,0.68)' : '#56544f';
    ctx.font = '400 22px "DM Sans", -apple-system, sans-serif';
    ctx.fillText(item.subtitle.slice(0, 44), ox + 58, oy + 96);

    // Mini pill badges
    let px = ox + 58;
    item.badges.slice(0, 3).forEach((badge) => {
      const bw = ctx.measureText(badge).width + 32;
      ctx.fillStyle = idx === 0 ? 'rgba(255,255,255,0.1)' : 'rgba(28,28,27,0.06)';
      drawRoundedRect(ctx, px, oy + 142, bw, 38, 19);
      ctx.fill();
      ctx.fillStyle = idx === 0 ? '#fafaf8' : '#1c1c1b';
      ctx.font = '500 17px "DM Sans", -apple-system, sans-serif';
      ctx.fillText(badge, px + 16, oy + 162);
      px += bw + 12;
    });
  });

  // Bottom display title
  ctx.fillStyle = category.ink;
  ctx.font = 'italic 76px "Instrument Serif", Georgia, serif';
  ctx.fillText(category.displayTitle, 72, 920);

  ctx.fillStyle = 'rgba(28, 28, 27, 0.72)';
  ctx.font = '400 24px "DM Sans", -apple-system, sans-serif';
  const words = category.tagline.split(' ');
  let line = '';
  let ty = 986;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 800) {
      ctx.fillText(line, 72, ty);
      line = w;
      ty += 34;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 72, ty);

  return c;
}

export function renderProjectPosterDataUrl(item) {
  const c = document.createElement('canvas');
  c.width = 960;
  c.height = 600;
  const ctx = c.getContext('2d');
  const [bg, accent, ink] = item.palette;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);

  // Atmospheric glow
  const glow = ctx.createRadialGradient(780, 140, 20, 760, 180, 520);
  glow.addColorStop(0, accent);
  glow.addColorStop(1, 'transparent');
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.globalAlpha = 1;

  // Frame window chrome
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 36, 36, 888, 528, 22);
  ctx.stroke();

  // Dots + year
  ['#ff5f57', '#febc2e', '#28c840'].forEach((dot, idx) => {
    ctx.fillStyle = dot;
    ctx.beginPath();
    ctx.arc(72 + idx * 24, 72, 7, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = 'rgba(255,255,255,0.58)';
  ctx.font = '500 18px "DM Sans", monospace';
  ctx.textBaseline = 'middle';
  ctx.fillText(item.year, 820, 72);

  // Title + subtitle
  ctx.fillStyle = '#fafaf8';
  ctx.font = '600 54px "DM Sans", -apple-system, sans-serif';
  ctx.fillText(item.title, 72, 165);

  ctx.fillStyle = accent;
  ctx.font = 'italic 30px "Instrument Serif", Georgia, serif';
  ctx.fillText(item.subtitle, 72, 218);

  // Bespoke UI widget preview inside poster
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  drawRoundedRect(ctx, 72, 268, 816, 224, 18);
  ctx.fill();

  if (item.id.includes('cleanmac')) {
    ctx.fillStyle = accent;
    drawRoundedRect(ctx, 108, 304, 18, 18, 9);
    ctx.fill();
    ctx.fillStyle = '#fafaf8';
    ctx.font = '600 22px monospace';
    ctx.fillText('KEYBOARD SHIELD · CGEventTap ACTIVE', 142, 314);
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 12; col++) {
        ctx.fillStyle = (r + col) % 5 === 0 ? accent : 'rgba(255,255,255,0.14)';
        drawRoundedRect(ctx, 108 + col * 62, 354 + r * 38, 52, 28, 6);
        ctx.fill();
      }
    }
  } else if (item.id.includes('zenlife')) {
    ctx.fillStyle = '#fafaf8';
    ctx.font = '500 22px "DM Sans", sans-serif';
    ctx.fillText('AVAudioEngine · Spatial Soundscapes', 108, 314);
    for (let i = 0; i < 36; i++) {
      const h = 24 + Math.round(Math.abs(Math.sin(i * 0.45)) * 90);
      ctx.fillStyle = i % 3 === 0 ? accent : 'rgba(255,255,255,0.28)';
      drawRoundedRect(ctx, 108 + i * 20, 464 - h, 10, h, 5);
      ctx.fill();
    }
  } else if (item.id.includes('legal') || item.id.includes('vellore')) {
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    drawRoundedRect(ctx, 108, 298, 744, 48, 12);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.font = '500 20px monospace';
    ctx.fillText('FTS5 QUERY < 4ms · SECTION 103 BNS INDEXED', 130, 322);
    ['Bare Acts · BNS / BNSS / BSA', 'Offline Statute Graph · Room DB', '9 Live Releases · Verified Google Play'].forEach(
      (line, idx) => {
        ctx.fillStyle = 'rgba(255,255,255,0.84)';
        ctx.font = '400 20px "DM Sans", sans-serif';
        ctx.fillText(`•  ${line}`, 114, 384 + idx * 36);
      }
    );
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = '400 22px "DM Sans", sans-serif';
    const summaryWords = item.summary.split(' ');
    let row = '';
    let sy = 324;
    for (const w of summaryWords) {
      const next = row ? `${row} ${w}` : w;
      if (ctx.measureText(next).width > 740) {
        ctx.fillText(row, 108, sy);
        row = w;
        sy += 34;
        if (sy > 445) break;
      } else {
        row = next;
      }
    }
    if (row && sy <= 450) ctx.fillText(row, 108, sy);
  }

  // Bottom badges
  let bx = 72;
  item.badges.forEach((b) => {
    ctx.font = '500 16px "DM Sans", sans-serif';
    const w = ctx.measureText(b).width + 28;
    ctx.fillStyle = ink === '#fafaf8' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.12)';
    drawRoundedRect(ctx, bx, 514, w, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#fafaf8';
    ctx.fillText(b, bx + 14, 531);
    bx += w + 10;
  });

  return c.toDataURL('image/png');
}
