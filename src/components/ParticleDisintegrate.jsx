import { forwardRef, useImperativeHandle, useRef } from 'react';

const DEFAULTS = {
  direction: 'left',
  duration: 500,
  size: () => Math.floor(3 * Math.random()) + 1,
  speed: () => 4 * Math.random() - 2,
  particlesAmountCoefficient: 3,
  oscillationCoefficient: 50,
  canvasPadding: 60,
};

const ParticleDisintegrate = forwardRef(function ParticleDisintegrate(
  { children, className, elClassName, ...rest },
  ref
) {
  const opts = { ...DEFAULTS, ...rest };
  const wrapperRef = useRef(null);
  const elRef = useRef(null);
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const rafRef = useRef(null);
  const lastProgressRef = useRef(0);
  const cooldownRef = useRef(0);

  const isHorizontal = opts.direction === 'left' || opts.direction === 'right';

  const spawnParticle = (startX, startY, death) => {
    particlesRef.current.push({
      startX,
      startY,
      x: 0,
      y: 0,
      angle: 360 * Math.random() - 180,
      counter: 0,
      increase: (2 * Math.PI) / 100,
      life: 0,
      death: death - 20 + 40 * Math.random(),
      speed: opts.speed(),
      size: opts.size(),
    });
  };

  const applyClipOffset = (pct) => {
    const wrapper = wrapperRef.current;
    const el = elRef.current;
    if (!wrapper || !el) return;
    const fn = isHorizontal ? 'translateX' : 'translateY';
    const val = opts.direction === 'left' || opts.direction === 'top' ? pct : -pct;
    wrapper.style.transform = pct === 0 ? 'none' : `${fn}(${val}%)`;
    el.style.transform = pct === 0 ? 'none' : `${fn}(${-val}%)`;
  };

  const disintegrate = (onComplete) => {
    if (rafRef.current !== null || Date.now() - cooldownRef.current < 1000) return;
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!wrapper || !canvas || !ctx) return;

    lastProgressRef.current = 0;
    particlesRef.current = [];
    const rect = wrapper.getBoundingClientRect();
    canvas.width = rect.width + 2 * opts.canvasPadding;
    canvas.height = rect.height + 2 * opts.canvasPadding;

    const fillColor =
      getComputedStyle(document.documentElement).getPropertyValue('--foreground').trim() ||
      getComputedStyle(wrapper).color;

    const startTime = performance.now();
    let restored = false;

    const tick = (now) => {
      const linear = Math.min((now - startTime) / opts.duration, 1);
      const eased =
        101 *
        (linear < 0.5
          ? 4 * linear * linear * linear
          : 1 - Math.pow(-2 * linear + 2, 3) / 2);

      if (!restored) applyClipOffset(eased);

      if (linear < 1) {
        const progress = eased / 100;
        const delta = progress - lastProgressRef.current;
        lastProgressRef.current = progress;
        let px = opts.canvasPadding;
        let py = opts.canvasPadding;
        const sweep = (isHorizontal ? rect.width : rect.height) * progress + 100 * delta;
        if (isHorizontal) {
          px += opts.direction === 'left' ? sweep : rect.width - sweep;
        } else {
          py += opts.direction === 'top' ? sweep : rect.height - sweep;
        }
        const death = (60 * opts.duration) / 1000;
        let count = Math.floor(opts.particlesAmountCoefficient * (100 * delta + 1));
        while (count-- > 0) {
          spawnParticle(
            px + (isHorizontal ? 0 : rect.width * Math.random()),
            py + (isHorizontal ? rect.height * Math.random() : 0),
            death
          );
        }
      }

      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        if (p.life > p.death) {
          list.splice(i, 1);
          continue;
        }
        p.x += p.speed;
        p.y = opts.oscillationCoefficient * Math.sin(p.counter * p.increase);
        p.life++;
        p.counter++;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = fillColor;
      for (const p of list) {
        if (p.life >= p.death) continue;
        ctx.save();
        ctx.translate(p.startX, p.startY);
        ctx.rotate((p.angle * Math.PI) / 180);
        ctx.globalAlpha = 1 - p.life / p.death;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, 2 * Math.PI);
        ctx.fill();
        ctx.restore();
      }

      if (linear >= 1 && !restored) {
        restored = true;
        wrapper.style.transition = 'none';
        applyClipOffset(0);
        wrapper.style.opacity = '0';
        wrapper.style.filter = 'blur(10px)';
        void wrapper.offsetWidth;
        wrapper.style.transition = '';
        wrapper.style.opacity = '1';
        wrapper.style.filter = 'blur(0px)';
        window.setTimeout(() => {
          cooldownRef.current = Date.now();
          onComplete?.();
        }, 400);
      }

      if (linear < 1 || particlesRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useImperativeHandle(ref, () => ({ disintegrate }));

  return (
    <span className={['orbit-pdis', className].filter(Boolean).join(' ')}>
      <span ref={wrapperRef} className="orbit-pdis__wrapper">
        <span ref={elRef} className={['orbit-pdis__el', elClassName].filter(Boolean).join(' ')}>
          {children}
        </span>
      </span>
      <canvas ref={canvasRef} className="orbit-pdis__canvas" aria-hidden="true" />
    </span>
  );
});

export default ParticleDisintegrate;
