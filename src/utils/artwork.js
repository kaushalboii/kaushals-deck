function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function renderCategoryCoverCanvas(category, onImageLoaded) {
  const c = document.createElement('canvas');
  c.width = 960;
  c.height = 1120;
  const ctx = c.getContext('2d');
  const loadedImgs = [];

  function paint() {
    const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
    grad.addColorStop(0, category.tint);
    grad.addColorStop(0.55, '#fafaf8');
    grad.addColorStop(1, category.tint);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, c.width, c.height);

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

    // Header pill
    ctx.fillStyle = category.ink;
    drawRoundedRect(ctx, 72, 72, 240, 48, 24);
    ctx.fill();
    ctx.fillStyle = '#fafaf8';
    ctx.font = '600 20px "DM Sans", -apple-system, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(category.label, 102, 96);

    ctx.fillStyle = 'rgba(28, 28, 27, 0.08)';
    drawRoundedRect(ctx, 708, 72, 180, 48, 24);
    ctx.fill();
    ctx.fillStyle = category.ink;
    ctx.textAlign = 'center';
    ctx.fillText(`${category.items.length} WORKS`, 798, 96);
    ctx.textAlign = 'left';

    // Real screenshot collage frames (top 2 items)
    const frames = [
      { x: 76, y: 175, w: 500, h: 330, rot: -0.035 },
      { x: 374, y: 315, w: 510, h: 340, rot: 0.03 },
    ];

    frames.forEach((f, idx) => {
      const item = category.items[idx];
      if (!item) return;
      ctx.save();
      ctx.translate(f.x + f.w / 2, f.y + f.h / 2);
      ctx.rotate(f.rot);
      ctx.shadowColor = 'rgba(28, 28, 27, 0.18)';
      ctx.shadowBlur = 32;
      ctx.shadowOffsetY = 16;
      ctx.fillStyle = '#1c1c1b';
      drawRoundedRect(ctx, -f.w / 2, -f.h / 2, f.w, f.h, 22);
      ctx.fill();
      ctx.restore();

      const img = loadedImgs[idx];
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.save();
        ctx.translate(f.x + f.w / 2, f.y + f.h / 2);
        ctx.rotate(f.rot);
        drawRoundedRect(ctx, -f.w / 2 + 8, -f.h / 2 + 8, f.w - 16, f.h - 16, 16);
        ctx.clip();
        const scale = Math.max((f.w - 16) / img.naturalWidth, (f.h - 16) / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
        ctx.restore();
      }
    });

    // Item caption chips at y=700
    let cx = 72;
    category.items.slice(0, 3).forEach((it) => {
      ctx.font = '600 18px "DM Sans", -apple-system, sans-serif';
      const label = it.title.split('—')[0].trim();
      const bw = ctx.measureText(label).width + 32;
      if (cx + bw < 890) {
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        drawRoundedRect(ctx, cx, 712, bw, 40, 20);
        ctx.fill();
        ctx.strokeStyle = 'rgba(28, 28, 27, 0.12)';
        ctx.lineWidth = 1.5;
        drawRoundedRect(ctx, cx, 712, bw, 40, 20);
        ctx.stroke();
        ctx.fillStyle = category.ink;
        ctx.fillText(label, cx + 16, 732);
        cx += bw + 12;
      }
    });

    // Bottom title & tagline
    ctx.fillStyle = category.ink;
    ctx.font = 'italic 72px "Instrument Serif", Georgia, serif';
    ctx.fillText(category.displayTitle, 72, 875);

    ctx.fillStyle = 'rgba(28, 28, 27, 0.74)';
    ctx.font = '400 24px "DM Sans", -apple-system, sans-serif';
    const words = category.tagline.split(' ');
    let line = '';
    let ty = 950;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 810) {
        ctx.fillText(line, 72, ty);
        line = w;
        ty += 34;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 72, ty);
  }

  paint();

  category.items.slice(0, 2).forEach((item, idx) => {
    if (!item?.image) return;
    const im = new Image();
    im.onload = () => {
      paint();
      onImageLoaded?.();
    };
    im.src = item.image;
    loadedImgs[idx] = im;
  });

  return c;
}
