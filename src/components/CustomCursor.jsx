import { useEffect, useRef } from 'react';

export default function CustomCursor() {
  const cursorRef = useRef(null);
  const canvasRef = useRef(null);
  const headRef = useRef(null);

  useEffect(() => {
    if (
      !(
        window.matchMedia('(pointer: fine) and (hover: hover)').matches &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      )
    ) {
      return;
    }

    const cursorEl = cursorRef.current;
    const canvasEl = canvasRef.current;
    const headEl = headRef.current;
    if (!cursorEl || !canvasEl || !headEl) return;

    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;

    document.documentElement.classList.add('has-custom-cursor');
    const fgColor =
      getComputedStyle(cursorEl).getPropertyValue('--foreground').trim() || '#f2f2f2';

    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasEl.width = window.innerWidth * dpr;
      canvasEl.height = window.innerHeight * dpr;
      canvasEl.style.width = `${window.innerWidth}px`;
      canvasEl.style.height = `${window.innerHeight}px`;
    };
    resize();
    window.addEventListener('resize', resize);

    const trail = [];
    const target = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    let active = false;
    let rafId = 0;

    const onPointerMove = (e) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!active) {
        active = true;
        pos.x = target.x;
        pos.y = target.y;
        trail.length = 0;
      }
      if (cursorEl.dataset.visible !== 'true') {
        cursorEl.dataset.visible = 'true';
      }
    };

    const onPointerOver = (e) => {
      const hoverTarget = e.target?.closest?.('a, button, [data-cursor]');
      cursorEl.dataset.hover = hoverTarget ? 'true' : 'false';
    };

    const onPointerLeave = () => {
      cursorEl.dataset.visible = 'false';
    };

    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      pos.x += (target.x - pos.x) * 0.28;
      pos.y += (target.y - pos.y) * 0.28;
      headEl.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;

      const last = trail[trail.length - 1];
      if (active && (!last || Math.hypot(pos.x - last.x, pos.y - last.y) >= 1.5)) {
        trail.push({ x: pos.x, y: pos.y, t: now });
      }
      while (trail.length && now - trail[0].t > 150) {
        trail.shift();
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (trail.length < 3) return;

      const len = trail.length;
      const leftPts = [];
      const rightPts = [];

      for (let i = 0; i < len; i++) {
        const pt = trail[i];
        const prev = trail[Math.max(0, i - 1)];
        const next = trail[Math.min(len - 1, i + 1)];
        let dx = next.x - prev.x;
        let dy = next.y - prev.y;
        const mag = Math.hypot(dx, dy) || 1;
        dx /= mag;
        dy /= mag;
        const age = Math.min(1, Math.max(0, 1 - (now - pt.t) / 150));
        const halfWidth = (1.5 + 7.5 * age) / 2;
        leftPts.push({ x: pt.x - dy * halfWidth, y: pt.y + dx * halfWidth });
        rightPts.push({ x: pt.x + dy * halfWidth, y: pt.y - dx * halfWidth });
      }

      const first = trail[0];
      const tail = trail[len - 1];
      const grad = ctx.createLinearGradient(first.x, first.y, tail.x, tail.y);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(1, fgColor);

      ctx.beginPath();
      ctx.moveTo(leftPts[0].x, leftPts[0].y);
      for (let i = 1; i < len; i++) ctx.lineTo(leftPts[i].x, leftPts[i].y);
      for (let i = len - 1; i >= 0; i--) ctx.lineTo(rightPts[i].x, rightPts[i].y);
      ctx.closePath();

      ctx.fillStyle = grad;
      ctx.shadowColor = fgColor;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerover', onPointerOver, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerover', onPointerOver);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, []);

  return (
    <div ref={cursorRef} className="orbit-cursor" aria-hidden="true">
      <canvas ref={canvasRef} className="orbit-cursor__canvas" />
      <div ref={headRef} className="orbit-cursor__head" />
    </div>
  );
}
