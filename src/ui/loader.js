/**
 * Dot-matrix 'K' emblem loader with CRT line power-on transition.
 */
export function runLoader(loaderEl, onReady) {
  const canvas = loaderEl.querySelector('.desk-loader-p');
  const label = loaderEl.querySelector('.desk-loader-label');
  const line = loaderEl.querySelector('.desk-loader-line');

  const W = 120;
  const H = 120;
  canvas.width = W;
  canvas.height = H;
  canvas.style.width = '88px';
  canvas.style.height = '88px';
  const ctx = canvas.getContext('2d');

  // 7x9 bitmap for 'K'
  const grid = [
    [1, 0, 0, 0, 0, 1, 0],
    [1, 0, 0, 0, 1, 0, 0],
    [1, 0, 0, 1, 0, 0, 0],
    [1, 0, 1, 0, 0, 0, 0],
    [1, 1, 0, 0, 0, 0, 0],
    [1, 0, 1, 0, 0, 0, 0],
    [1, 0, 0, 1, 0, 0, 0],
    [1, 0, 0, 0, 1, 0, 0],
    [1, 0, 0, 0, 0, 1, 0]
  ];

  const dots = [];
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c]) {
        dots.push({ x: 22 + c * 12, y: 16 + r * 11, phase: (r + c) * 0.25 });
      }
    }
  }

  let progress = 0;
  const start = performance.now();

  const render = (now) => {
    const elapsed = (now - start) / 1000;
    progress = Math.min(100, Math.round((elapsed / 0.85) * 100));
    label.textContent = `LOADING ${progress}%`;

    ctx.clearRect(0, 0, W, H);
    dots.forEach((d, idx) => {
      const lit = (idx / dots.length) * 100 <= progress;
      const pulse = 0.72 + 0.28 * Math.sin(elapsed * 5 + d.phase);
      ctx.fillStyle = lit ? `rgba(127, 212, 255, ${pulse})` : 'rgba(127, 212, 255, 0.14)';
      if (lit) {
        ctx.shadowColor = 'rgba(127, 212, 255, 0.8)';
        ctx.shadowBlur = 8;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.beginPath();
      ctx.arc(d.x, d.y, 3.6, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    if (progress < 100) {
      requestAnimationFrame(render);
    } else {
      label.textContent = 'SYSTEM READY';
      line.classList.add('is-flashing');
      setTimeout(() => {
        loaderEl.classList.add('is-done');
        onReady?.();
        setTimeout(() => {
          loaderEl.hidden = true;
        }, 520);
      }, 220);
    }
  };

  requestAnimationFrame(render);
}
