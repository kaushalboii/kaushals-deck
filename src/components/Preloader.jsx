import { useLayoutEffect, useState } from 'react';

const SESSION_KEY = 'preloader-shown';
const BLOCKED_KEYS = new Set([
  ' ',
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
]);

let unlockScrollCleanup;

export default function Preloader() {
  const [active, setActive] = useState(false);
  const [dismissing, setDismissing] = useState(false);
  const [entered, setEntered] = useState(false);
  const [count, setCount] = useState(0);

  useLayoutEffect(() => {
    let shown = false;
    try {
      shown = sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {}
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (shown || reduced) return;

    setActive(true);
    document.body.dataset.preloading = 'true';
    window.scrollTo(0, 0);
    unlockScrollCleanup?.();

    const blockEvent = (e) => {
      if (e.cancelable) e.preventDefault();
    };
    const onKeyDown = (e) => {
      if (BLOCKED_KEYS.has(e.key)) blockEvent(e);
    };
    const onScroll = () => {
      if (window.scrollY !== 0) window.scrollTo(0, 0);
    };
    const opts = { passive: false };

    window.addEventListener('wheel', blockEvent, opts);
    window.addEventListener('touchmove', blockEvent, opts);
    window.addEventListener('keydown', onKeyDown, opts);
    window.addEventListener('scroll', onScroll);

    unlockScrollCleanup = () => {
      window.removeEventListener('wheel', blockEvent);
      window.removeEventListener('touchmove', blockEvent);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll);
    };

    window.__lenis?.stop();
    window.__preloaderRingMix = 1;

    return () => {
      unlockScrollCleanup?.();
      unlockScrollCleanup = undefined;
    };
  }, []);

  useLayoutEffect(() => {
    if (!active) return;
    const t = window.setTimeout(() => setEntered(true), 3000);
    return () => window.clearTimeout(t);
  }, [active]);

  useLayoutEffect(() => {
    if (!active) return;
    const start = performance.now();
    let rafId = 0;

    const tick = () => {
      const elapsed = performance.now() - start - 3500;
      if (elapsed < 0) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const p = Math.min(elapsed / 2000, 1);
      setCount(Math.round(p * p * p * 100));
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      window.setTimeout(() => {
        setEntered(false);
        window.setTimeout(() => {
          const handoffStart = performance.now();
          let handoffRaf = 0;
          const handoffTick = (now) => {
            const t = Math.min((now - handoffStart) / 2000, 1);
            const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
            window.__preloaderRingMix = 1 - eased;
            if (t < 1) {
              handoffRaf = requestAnimationFrame(handoffTick);
            } else {
              window.__preloaderRingMix = 0;
            }
          };
          handoffRaf = requestAnimationFrame(handoffTick);

          window.setTimeout(() => {
            cancelAnimationFrame(handoffRaf);
            document.body.dataset.preloading = 'false';
            unlockScrollCleanup?.();
            unlockScrollCleanup = undefined;
            window.__lenis?.resize();
            window.__lenis?.start();
            try {
              sessionStorage.setItem(SESSION_KEY, '1');
            } catch {}
            setDismissing(true);
            window.setTimeout(() => {
              setActive(false);
            }, 700);
          }, 2000);
        }, 400);
      }, 500);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active]);

  if (!active) return null;

  return (
    <div className="orbit-preloader" data-dismissing={dismissing}>
      <span className="orbit-preloader__count t-20" data-entered={entered}>
        {count}%
      </span>
    </div>
  );
}
