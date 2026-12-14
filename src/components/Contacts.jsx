import { useEffect, useRef, useState } from 'react';
import Label from './Label.jsx';
import ParticleDisintegrate from './ParticleDisintegrate.jsx';
import { PROFILE } from '../data/projects.js';

export default function Contacts() {
  const emailRef = useRef(null);
  const emailDisintegrateRef = useRef(null);
  const linkedinDisintegrateRef = useRef(null);
  const githubDisintegrateRef = useRef(null);
  const wildarionDisintegrateRef = useRef(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const el = emailRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setEntered(true);
          obs.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const el = emailRef.current;
    if (!el) return;
    window.__contactMountId = (window.__contactMountId ?? 0) + 1;
    let rafId = 0;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const dist = Math.abs(rect.top + rect.height / 2 - vh / 2) / (vh / 2);
      const t = Math.min(Math.max(1 - dist, 0), 1);
      window.__contactFocus = t * t * t * (t * (6 * t - 15) + 10);
      window.__contactEmailRect = {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      };
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.__contactFocus = 0;
      window.__contactEmailRect = null;
    };
  }, []);

  return (
    <section className="orbit-contacts">
      <div className="orbit-contacts__copy">
        <Label as="p" size={16} anim="blur" muted className="orbit-contacts__kicker">
          Get in touch
        </Label>
        <a
          ref={emailRef}
          href={`mailto:${PROFILE.email}`}
          className="orbit-contacts__emailShell"
          data-entered={entered}
          onMouseEnter={() => emailDisintegrateRef.current?.disintegrate()}
        >
          <ParticleDisintegrate
            ref={emailDisintegrateRef}
            direction="left"
            duration={800}
            particlesAmountCoefficient={20}
            elClassName="orbit-contacts__email t-85"
          >
            {PROFILE.email}
          </ParticleDisintegrate>
        </a>
        <Label as="p" size={20} anim="split" delay={0.3} muted>
          or reach out on{' '}
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noreferrer"
            className="no-anim"
            onMouseEnter={() => linkedinDisintegrateRef.current?.disintegrate()}
          >
            <ParticleDisintegrate
              ref={linkedinDisintegrateRef}
              direction="left"
              className="orbit-contacts__linkedinParticles"
              elClassName="orbit-contacts__linkedin"
            >
              LinkedIn
            </ParticleDisintegrate>
          </a>
          {', '}
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noreferrer"
            className="no-anim"
            onMouseEnter={() => githubDisintegrateRef.current?.disintegrate()}
          >
            <ParticleDisintegrate
              ref={githubDisintegrateRef}
              direction="left"
              className="orbit-contacts__linkedinParticles"
              elClassName="orbit-contacts__linkedin"
            >
              GitHub
            </ParticleDisintegrate>
          </a>
          {' or '}
          <a
            href={PROFILE.wildarionV2}
            target="_blank"
            rel="noreferrer"
            className="no-anim"
            onMouseEnter={() => wildarionDisintegrateRef.current?.disintegrate()}
          >
            <ParticleDisintegrate
              ref={wildarionDisintegrateRef}
              direction="left"
              className="orbit-contacts__linkedinParticles"
              elClassName="orbit-contacts__linkedin"
            >
              Wildarion
            </ParticleDisintegrate>
          </a>
        </Label>
      </div>
    </section>
  );
}
