import { useEffect, useRef } from 'react';
import Label from './Label.jsx';
import { PROFILE } from '../data/projects.js';

export default function Hero() {
  const copyRef = useRef(null);

  useEffect(() => {
    let timer;
    let observer;

    if (document.body.dataset.preloading === 'true') {
      observer = new MutationObserver(() => {
        if (document.body.dataset.preloading !== 'true') {
          observer?.disconnect();
          copyRef.current?.querySelectorAll('.blur-anim, .split').forEach((el, idx) => {
            el.style.setProperty('--anim-delay', `${0.8 * idx - 0.8}s`);
            el.classList.add('is-visible');
          });
        }
      });
      observer.observe(document.body, {
        attributes: true,
        attributeFilter: ['data-preloading'],
      });
    } else {
      timer = window.setTimeout(() => {
        copyRef.current?.querySelectorAll('.blur-anim, .split').forEach((el) => {
          el.classList.add('is-visible');
        });
      }, 1000);
    }

    return () => {
      observer?.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <section className="orbit-hero">
      <div className="orbit-hero__copy" ref={copyRef}>
        <Label as="h1" size={30} anim="blur" delay={1.6}>
          {PROFILE.name}
        </Label>
        <Label as="p" size={30} anim="blur" delay={2}>
          {PROFILE.roleTitle}
        </Label>
      </div>
    </section>
  );
}
