import { useEffect } from 'react';

function applyStagger(el, selector) {
  const nodes = el.querySelectorAll(selector);
  if (!nodes.length) return;
  const stagger = nodes.length > 15 ? 0.015 : 0.05;
  el.style.setProperty('--anim-stagger', `${stagger}s`);
  nodes.forEach((node, idx) => {
    node.style.setProperty('--anim-index', `${idx}`);
  });
}

function splitWords(el) {
  if (el.querySelector('.word')) return;
  for (const child of Array.from(el.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) {
      const text = child.nodeValue ?? '';
      if (!text.trim()) continue;
      const frag = document.createDocumentFragment();
      for (const token of text.split(/(\s+)/)) {
        if (!token) continue;
        if (/^\s+$/.test(token)) {
          frag.append(token);
          continue;
        }
        const wrapper = document.createElement('span');
        wrapper.className = 'word-wrapper';
        const word = document.createElement('span');
        word.className = 'word';
        word.textContent = token;
        wrapper.append(word);
        frag.append(wrapper);
      }
      child.parentNode?.replaceChild(frag, child);
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      if (child.classList.contains('no-anim')) continue;
      splitWords(child);
    }
  }
}

function splitChars(el) {
  if (el.querySelector('.char')) return;
  const text = el.textContent ?? '';
  if (!text) return;
  if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', text);
  const frag = document.createDocumentFragment();
  for (const ch of Array.from(text)) {
    const span = document.createElement('span');
    span.className = 'char';
    span.textContent = ch;
    span.setAttribute('aria-hidden', 'true');
    frag.append(span);
  }
  el.replaceChildren(frag);
}

export default function TextEffects({ routeKey }) {
  useEffect(() => {
    const targets = Array.from(document.querySelectorAll('.split, .blur-anim')).filter(
      (el) => !el.classList.contains('no-anim')
    );
    if (!targets.length) return;

    for (const el of targets) {
      const delay = 0.15 + parseFloat(el.getAttribute('data-delay') ?? '0');
      el.style.setProperty('--anim-delay', `${delay}s`);
      if (el.classList.contains('split')) {
        splitWords(el);
        applyStagger(el, '.word');
      } else if (el.classList.contains('blur-anim')) {
        splitChars(el);
        applyStagger(el, '.char');
      }
      el.classList.add('is-split');
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const el of targets) el.classList.add('is-visible');
      return;
    }

    const observers = new Map();
    const getObserver = (startAttr) => {
      if (observers.has(startAttr)) return observers.get(startAttr);
      const token = startAttr.trim().split(/\s+/).pop() ?? '90%';
      const m = token.match(/^(top|center|bottom)?(?:([+-])=)?([\d.]+)?%?$/);
      let pct = 90;
      if (m) {
        const [, anchor, sign, num] = m;
        const val = num ? parseFloat(num) : 0;
        if (anchor) {
          const base = ({ top: 0, center: 50, bottom: 100 })[anchor] ?? 0;
          pct = base + (sign === '-' ? -val : val);
        } else {
          pct = val || 90;
        }
      }
      const marginBottom = Math.min(Math.max(100 - pct, 0), 100);
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          }
        },
        { rootMargin: `0px 0px -${marginBottom}% 0px` }
      );
      observers.set(startAttr, observer);
      return observer;
    };

    const startObserving = () => {
      for (const el of targets) {
        getObserver(el.getAttribute('data-start') ?? '90%').observe(el);
      }
    };

    let mo;
    if (document.body.dataset.preloading === 'true') {
      mo = new MutationObserver(() => {
        if (document.body.dataset.preloading !== 'true') {
          mo?.disconnect();
          startObserving();
        }
      });
      mo.observe(document.body, {
        attributes: true,
        attributeFilter: ['data-preloading'],
      });
    } else {
      startObserving();
    }

    return () => {
      mo?.disconnect();
      for (const obs of observers.values()) obs.disconnect();
    };
  }, [routeKey]);

  return null;
}
