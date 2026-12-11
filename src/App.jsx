import { useEffect, useMemo, useRef, useState } from 'react';
import { CategoryRing } from './components/CategoryRing.jsx';
import {
  CREDENTIAL_VOICES,
  FEATURED_ECOSYSTEMS,
  JOURNEY_MILESTONES,
  MARQUEE_ITEMS,
  PROFILE,
  REPO_HIGHLIGHTS,
  RING_CATEGORIES,
  STUDIO_METRICS,
  TOOLKIT_KEYS,
} from './data/studioData.js';
import { renderProjectPosterDataUrl } from './utils/artwork.js';

const PEEP_SPRITES = [
  3, 19, 46, 12, 67, 39, 81, 54, 25, 99, 72, 8, 58, 30, 89, 63, 50, 10, 75, 35, 6, 22, 42, 60, 84,
  101, 14, 32, 57, 69, 88, 97,
];

function MindScribble() {
  return (
    <svg className="mind-scribble" viewBox="0 0 220 92" fill="none" aria-hidden="true">
      <path
        d="M28 70 C 12 36, 48 12, 86 24 C 118 34, 106 66, 78 60 C 52 54, 68 18, 122 18 C 166 18, 198 38, 184 64 C 172 82, 132 76, 136 52 C 140 28, 192 22, 206 48"
        stroke="#674785"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="5 5"
      />
    </svg>
  );
}

function CustomKeyGlyph({ kind }) {
  if (kind === 'swift') {
    return (
      <svg className="tool-logo" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path
          d="M26 20.5c-2.2 3.2-6.6 5.2-11.8 4-5.4-1.2-9.5-5.6-10.2-11.2 3.1 2.9 7.3 4.8 11.4 5.2-3.4-2.8-6.4-6.9-7.9-11.3 4 3.4 8.3 6 12.6 7.4C18.2 10.6 15.6 7.2 12.8 4c5.9 3.7 11.4 9.5 13.2 16.5Z"
          fill="#ff5a26"
        />
      </svg>
    );
  }
  if (kind === 'swiftui') {
    return (
      <svg className="tool-logo" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="7" fill="#1f6feb" />
        <path d="M9 19c4 2 9 1 13-3-3 1-7 0-10-3 3 1 6 0 9-2" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg className="tool-logo" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <polygon points="5,5 27,5 16,16 27,27 5,27" fill="#7f52ff" />
    </svg>
  );
}

function GithubActivityMatrix() {
  const weeks = 36;
  const days = 7;
  const cells = [];
  for (let w = 0; w < weeks; w++) {
    for (let d = 0; d < days; d++) {
      const seed = (w * 17 + d * 31 + (w % 5) * 11) % 13;
      const level = seed > 10 ? 4 : seed > 7 ? 3 : seed > 4 ? 2 : seed > 1 ? 1 : 0;
      cells.push({ w, d, level });
    }
  }
  const palette = ['#ecebe6', '#d8cfe4', '#b79dd1', '#8862ad', '#583777'];
  return (
    <div className="contributions">
      <div className="contribution-heading">
        <div>
          <h3>
            GitHub activity<span className="plum">.</span>
          </h3>
          <p className="contribution-sub">55+ public &amp; private repositories across mobile, macOS &amp; WebGL</p>
        </div>
        <a className="text-link" href={PROFILE.github} target="_blank" rel="noreferrer">
          View @kaushalboii ↗
        </a>
      </div>

      <div className="github-graph-wrap">
        <svg viewBox={`0 0 ${weeks * 16} ${days * 16}`} className="github-svg" role="img" aria-label="GitHub contribution matrix for kaushalboii">
          {cells.map((c) => (
            <rect
              key={`${c.w}-${c.d}`}
              x={c.w * 16}
              y={c.d * 16}
              width="12"
              height="12"
              rx="2.5"
              fill={palette[c.level]}
            />
          ))}
        </svg>
      </div>

      <div className="repo-links">
        {REPO_HIGHLIGHTS.map((r) => (
          <a key={r.label} href={r.url} target="_blank" rel="noreferrer">
            {r.label} ↗
          </a>
        ))}
      </div>
    </div>
  );
}

function ToolkitSection() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const detailRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target?.closest('input,textarea,[contenteditable=true]') || document.querySelector('[aria-modal="true"]')) {
        return;
      }
      const rect = sectionRef.current?.getBoundingClientRect();
      if (!rect || rect.top > window.innerHeight * 0.85 || rect.bottom < 0) return;
      const idx = TOOLKIT_KEYS.findIndex((k) => k.key.toLowerCase() === e.key.toLowerCase());
      if (idx >= 0) {
        e.preventDefault();
        setSelectedIdx(idx);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('has-entered');
          obs.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const handleMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--tilt-x', `${(0.5 - (e.clientY - r.top) / r.height) * 7}deg`);
    el.style.setProperty('--tilt-y', `${((e.clientX - r.left) / r.width - 0.5) * 9}deg`);
  };

  const active = TOOLKIT_KEYS[selectedIdx];

  return (
    <section ref={sectionRef} className="stack-section" id="stack" aria-labelledby="stack-title">
      <div className="section stack-inner">
        <header className="section-heading">
          <div>
            <span className="eyebrow">LANGUAGES, FRAMEWORKS &amp; WORKFLOWS</span>
            <h2 id="stack-title">
              Inside my <em>toolkit.</em>
            </h2>
          </div>
          <p className="heading-hint">Press key 1–0, A, B — or hover any cap</p>
        </header>

        <div
          ref={stageRef}
          className="keyboard-stage"
          onPointerMove={handleMove}
          onPointerLeave={(e) => {
            e.currentTarget.style.removeProperty('--tilt-x');
            e.currentTarget.style.removeProperty('--tilt-y');
          }}
        >
          <div className="keyboard" role="group" aria-label="Interactive tools keyboard">
            {TOOLKIT_KEYS.map((tool, idx) => (
              <button
                key={tool.name}
                type="button"
                className={`tool-key ${selectedIdx === idx ? 'active' : ''}`}
                aria-label={tool.name}
                aria-pressed={selectedIdx === idx}
                style={{ '--key-color': tool.color }}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') setSelectedIdx(idx);
                }}
                onFocus={() => setSelectedIdx(idx)}
                onClick={() => setSelectedIdx(idx)}
              >
                <span className="key-number">{tool.key}</span>
                {tool.isCustomGlyph ? (
                  <CustomKeyGlyph kind={tool.isCustomGlyph} />
                ) : (
                  <img className="tool-logo" src={tool.logo} alt="" />
                )}
                <span className="key-name">{tool.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div ref={detailRef} className="tool-detail" aria-live="polite">
          <span className="tool-detail-index">{String(selectedIdx + 1).padStart(2, '0')} /</span>
          <div>
            <span className="eyebrow">{active.group}</span>
            <h3>{active.name}</h3>
            <p>{active.description}</p>
          </div>
        </div>

        <GithubActivityMatrix />
      </div>
    </section>
  );
}

function CredentialsSection() {
  const [idx, setIdx] = useState(0);
  const current = CREDENTIAL_VOICES[idx];

  const step = (delta) => setIdx((i) => (i + delta + CREDENTIAL_VOICES.length) % CREDENTIAL_VOICES.length);

  return (
    <section className="practice-band practice-people" id="people" aria-labelledby="people-title">
      <div className="practice-shell">
        <span className="eyebrow">SHIPPED ECOSYSTEMS &amp; CREDENTIALS</span>
        <h2 className="voices-title" id="people-title">
          Proven in production.
        </h2>

        <div className="voices-layout">
          <div className="voices-profile">
            <span className="voice-tag" style={{ background: current.accent }}>
              {current.tag}
            </span>
            <h3>{current.name}</h3>
            <p className="voice-role">{current.role}</p>
            <ul className="voices-companies" aria-label="Highlights">
              {current.affiliations.map((aff) => (
                <li key={aff}>{aff}</li>
              ))}
            </ul>
            <a className="practice-link" href={current.linkUrl} target="_blank" rel="noreferrer">
              {current.linkLabel} ↗
            </a>
          </div>

          <div className="voices-panel">
            <blockquote aria-live="polite">“{current.quote}”</blockquote>
            <div className="voices-controls">
              <a className="practice-link" href={current.linkUrl} target="_blank" rel="noreferrer">
                Verify live release ↗
              </a>
              <div className="voice-arrows">
                <button type="button" aria-label="Previous highlight" onClick={() => step(-1)}>
                  ←
                </button>
                <button type="button" aria-label="Next highlight" onClick={() => step(1)}>
                  →
                </button>
              </div>
            </div>
          </div>

          <div className="voices-picker" role="group" aria-label="Select credential track">
            {CREDENTIAL_VOICES.map((v, i) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={i === idx}
                onClick={() => setIdx(i)}
              >
                {v.shortName}
              </button>
            ))}
          </div>
        </div>

        <div className="practice-pace">
          <h3>Native first, zero bloat.</h3>
          <p>
            Whether it is CGEventTap interception on macOS, offline SQLite FTS5 indexing on Android, or
            AVAudioEngine soundscapes on iOS — every product is engineered around responsiveness and clarity.
          </p>
        </div>
      </div>
    </section>
  );
}

function PracticeSection() {
  const [slide, setSlide] = useState(0);
  const featuredSlides = useMemo(
    () => [
      RING_CATEGORIES[0].items[0],
      RING_CATEGORIES[0].items[1],
      RING_CATEGORIES[1].items[0],
      RING_CATEGORIES[2].items[0],
    ],
    []
  );
  const posters = useMemo(() => featuredSlides.map((s) => renderProjectPosterDataUrl(s)), [featuredSlides]);

  useEffect(() => {
    const id = setInterval(() => setSlide((s) => (s + 1) % featuredSlides.length), 4600);
    return () => clearInterval(id);
  }, [featuredSlides.length]);

  return (
    <section className="practice-band practice-teaching" id="studio" aria-labelledby="studio-title">
      <div className="practice-shell">
        <div className="practice-teaching-grid">
          <div className="practice-teaching-copy">
            <div className="teaching-eyebrow-badge">
              <span className="teaching-live-pulse" aria-hidden="true" />
              <span>Founder &amp; Lead Engineer · {PROFILE.location}</span>
            </div>

            <h2 className="practice-heading teaching-brand-heading" id="studio-title">
              Shipping at{' '}
              <span className="teaching-brand-pill">Wildarion</span>
            </h2>

            <p className="practice-lead">
              Leading product engineering across Apple iOS, Google Play Android, macOS desktop utilities, and
              interactive WebGL builds — owning architecture, UI rhythm, and store delivery end-to-end.
            </p>

            <div className="teaching-metrics">
              {STUDIO_METRICS.map((m) => (
                <div key={m.title} className={`metric-card metric-card-${m.tone}`}>
                  <span className="metric-number">{m.number}</span>
                  <strong className="metric-label">{m.title}</strong>
                  <small>{m.sub}</small>
                </div>
              ))}
            </div>
          </div>

          <div className="practice-session-stage">
            <div className="session-example-badge">
              <span className="example-badge-tag">ARCHITECTURE REEL</span>
              <span className="example-badge-sub">{featuredSlides[slide].title}</span>
            </div>

            <figure className="practice-session">
              <div className="session-carousel-frame">
                {posters.map((src, i) => (
                  <img
                    key={featuredSlides[i].id}
                    src={src}
                    alt={featuredSlides[i].title}
                    className={`session-slide ${slide === i ? 'is-active' : ''}`}
                  />
                ))}
              </div>
              <figcaption className="session-caption-minimal">
                <div className="session-dots" role="tablist" aria-label="Architecture showcase slides">
                  {featuredSlides.map((item, i) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={slide === i}
                      aria-label={`View ${item.title}`}
                      className={`session-dot ${slide === i ? 'is-active' : ''}`}
                      onClick={() => setSlide(i)}
                    />
                  ))}
                </div>
                <a className="practice-link" href={featuredSlides[slide].links[0]?.url} target="_blank" rel="noreferrer">
                  Open release ↗
                </a>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}

function JourneySection() {
  const boardRef = useRef(null);
  const pathRef = useRef(null);

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const pins = Array.from(board.querySelectorAll('.journey-pin'));

    const recompute = () => {
      const rect = board.getBoundingClientRect();
      if (!rect.width || !rect.height || pins.length === 0) return;
      const pts = pins.map((pin) => {
        const pr = pin.getBoundingClientRect();
        return {
          x: pr.left + pr.width / 2 - rect.left,
          y: pr.top + pr.height / 2 - rect.top,
        };
      });
      const d = pts
        .map((p, i) => {
          if (i === 0) return `M ${p.x} ${p.y}`;
          const prev = pts[i - 1];
          const sag = Math.min(36, Math.abs(p.x - prev.x) * 0.14);
          return `Q ${(prev.x + p.x) / 2} ${(prev.y + p.y) / 2 + sag} ${p.x} ${p.y}`;
        })
        .join(' ');
      pathRef.current?.setAttribute('d', d);
    };

    const ro = new ResizeObserver(recompute);
    ro.observe(board);
    board.querySelectorAll('li, article').forEach((el) => ro.observe(el));
    window.addEventListener('resize', recompute);
    recompute();
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', recompute);
    };
  }, []);

  return (
    <section className="practice-band practice-about" id="about" aria-labelledby="about-title">
      <div className="practice-shell">
        <header className="journey-header">
          <h2 className="practice-heading" id="about-title">
            I started tinkering <em>on native systems.</em>
          </h2>
          <p className="practice-location">{PROFILE.location} · {PROFILE.role}</p>
        </header>

        <div className="journey-board" ref={boardRef}>
          <svg className="journey-thread" aria-hidden="true">
            <defs>
              <path id="journey-cord" ref={pathRef} />
              <pattern id="journey-twist" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
                <rect width="5" height="5" fill="#754689" />
                <path d="M0 0h1.6v5H0z" fill="#ae83b9" />
                <path d="M3 0h.8v5H3z" fill="#55305e" />
              </pattern>
            </defs>
            <g fill="none" strokeLinejoin="round" strokeLinecap="round">
              <use href="#journey-cord" stroke="#44274c" strokeWidth="4.6" />
              <use href="#journey-cord" stroke="url(#journey-twist)" strokeWidth="3.5" />
              <use href="#journey-cord" stroke="#f0cce8" strokeOpacity="0.48" strokeWidth="0.6" strokeDasharray="1.2 4.5" />
            </g>
          </svg>

          <ol className="journey">
            {JOURNEY_MILESTONES.map((step, idx) => (
              <li key={step.id}>
                <article className="journey-card">
                  <figure className="journey-print" style={{ '--step-accent': step.accent }}>
                    <div className="journey-plate">
                      <span className="plate-idx">0{idx + 1}</span>
                      <span className="plate-badge">{step.badge}</span>
                    </div>
                    <i className="journey-pin" aria-hidden="true" />
                  </figure>
                  <div className="journey-note">
                    <small>{step.period}</small>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function App() {
  const [motion, setMotion] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [tickerPaused, setTickerPaused] = useState(false);
  const [cardOpen, setCardOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.motion = String(motion);
  }, [motion]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setMotion(!mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {}
  };

  return (
    <div className="studio-root">
      <a className="skip-link" href="#gallery">
        Skip to work gallery
      </a>

      <header className="site-header">
        <a href="#top" className="wordmark">
          <span className="ia-mark" aria-hidden="true">km</span>
          <span>{PROFILE.name}</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#gallery">Work</a>
          <a href="#stack">Toolkit</a>
          <a href="#studio">Studio</a>
          <a href="#about">About</a>
          <a href={PROFILE.keyboardEdition} className="nav-alt" title="Switch to the KM-61 3D Keyboard edition">
            KM—61 ↗
          </a>
          <a href="#contact" className="nav-contact">
            Let’s talk →
          </a>
        </nav>
      </header>

      <main id="top">
        {/* Studio Hero with Open-Peeps crowd & Kaushal portrait */}
        <section className="studio-hero" aria-labelledby="intro-title">
          <div className="studio-intro">
            <h1 id="intro-title">
              Mobile systems.
              <br />
              <em>Crafted interfaces.</em>
            </h1>
            <p>
              I’m <strong>{PROFILE.name}</strong>, Founder of <strong>Wildarion Technologies</strong>.
              <br />I build native iOS, Android &amp; macOS applications, offline legal search engines, and 3D web experiences.
            </p>
            <div className="studio-hero-actions">
              <a href="#gallery" className="studio-cta">
                Explore shipped work ↓
              </a>
              <a href={PROFILE.keyboardEdition} className="studio-cta studio-cta-ghost">
                Switch to KM—61 Keyboard Deck ↗
              </a>
            </div>
          </div>

          <div className="hero-crowd">
            <div className="crowd-street" aria-hidden="true">
              {PEEP_SPRITES.map((sprite, idx) => {
                const reverse = idx % 4 >= 2;
                const progress = (idx + 0.5) / PEEP_SPRITES.length;
                return (
                  <div
                    key={sprite}
                    className="crowd-walker"
                    style={{
                      '--duration': '24s',
                      '--delay': `${-(reverse ? 1 - progress : progress) * 24}s`,
                      '--direction': reverse ? 'reverse' : 'normal',
                      '--facing': reverse ? -1 : 1,
                      '--lane': `${(idx % 3) * 9}px`,
                      '--sprite-x': `${((sprite % 15) / 14) * 100}%`,
                      '--sprite-y': `${(Math.floor(sprite / 15) / 6) * 100}%`,
                    }}
                  >
                    <span />
                  </div>
                );
              })}

              <div className="crowd-avatar">
                <MindScribble />
                <img src="./portrait.png" alt="Illustration of M Kaushal Maran" />
              </div>
            </div>
            <span className="crowd-credit">Vellore &amp; Chennai · Founder of Wildarion Technologies</span>
          </div>
        </section>

        {/* Interactive Three.js 3D Perspective Ring + Gallery Drawer */}
        <CategoryRing motion={motion} />

        {/* Clients / Stores & Ecosystems Strip */}
        <section id="clients" className="client-strip" aria-label="Platforms and ecosystems">
          <header>
            <span>Stores, platforms &amp; shipped systems</span>
            <button
              type="button"
              className="ticker-toggle"
              aria-label={tickerPaused ? 'Resume ecosystem ticker' : 'Pause ecosystem ticker'}
              onClick={() => setTickerPaused((p) => !p)}
            >
              {tickerPaused ? '▶ Resume' : '❚❚ Pause'}
            </button>
          </header>

          <ul className="featured-clients">
            {FEATURED_ECOSYSTEMS.map((eco) => (
              <li key={eco.name}>
                <strong>{eco.name}</strong>
                <span>{eco.sub}</span>
              </li>
            ))}
          </ul>

          <div className="client-window">
            <div className="client-track" data-paused={tickerPaused}>
              {[0, 1].map((dup) => (
                <ul key={dup} aria-hidden={dup === 1 || undefined}>
                  {MARQUEE_ITEMS.map((item) => (
                    <li key={`${dup}-${item}`}>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </section>

        <ToolkitSection />
        <CredentialsSection />
        <PracticeSection />
        <JourneySection />
      </main>

      <footer id="contact">
        <div className="section footer-inner">
          <div className="contact-heading-row">
            <h2 className="contact-headline">
              Have a project <br />
              <em>in mind?</em>
            </h2>
            <a className="contact-compose" href={`mailto:${PROFILE.email}`}>
              Email Kaushal ↗
            </a>
          </div>

          <div className="contact-invite">
            <svg className="contact-orbits" viewBox="-520 -260 1040 520" aria-hidden="true" focusable="false">
              {[
                'iOS & SwiftUI · macOS AppKit · Audio DSP · ',
                'Android & Kotlin · Jetpack Compose · SQLite FTS5 · ',
                'Three.js · React · Wildarion Technologies · ',
              ].map((ringText, i) => {
                const r = 166 + i * 82;
                return (
                  <g key={ringText}>
                    <defs>
                      <path
                        id={`contact-orbit-${i}`}
                        d={`M 0 -${r} a ${r} ${r} 0 1 1 0 ${2 * r} a ${r} ${r} 0 1 1 0 -${2 * r}`}
                      />
                    </defs>
                    <text textLength={2 * Math.PI * r} lengthAdjust="spacingAndGlyphs">
                      <textPath href={`#contact-orbit-${i}`}>{ringText.repeat(i + 2)}</textPath>
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="contact-card" data-open={cardOpen}>
              <button
                type="button"
                className="contact-card-toggle"
                aria-expanded={cardOpen}
                aria-controls="contact-card-details"
                onClick={() => setCardOpen((o) => !o)}
              >
                <img src="./portrait.png" alt="Kaushal Maran portrait" loading="lazy" />
                <span>
                  {cardOpen ? 'Close contact card' : 'My contact card'}{' '}
                  <span aria-hidden="true">{cardOpen ? '−' : '+'}</span>
                </span>
              </button>

              <div id="contact-card-details" hidden={!cardOpen}>
                <strong>{PROFILE.fullName}</strong>
                <p>{PROFILE.role}</p>
                <p>{PROFILE.location}</p>
                <a href={`mailto:${PROFILE.email}`}>{PROFILE.email} ↗</a>
              </div>
            </div>
          </div>

          <div className="contact-bottom">
            <div className="email-copy-row">
              <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
              <button type="button" className="copy-button" onClick={copyEmail} aria-label="Copy email address">
                {copied ? '✓ Copied' : 'Copy'}
              </button>
            </div>

            <nav className="social-links" aria-label="External profiles">
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                LinkedIn ↗
              </a>
              <a href={PROFILE.github} target="_blank" rel="noreferrer">
                GitHub ↗
              </a>
              <a href={PROFILE.playStore} target="_blank" rel="noreferrer">
                Google Play ↗
              </a>
              <a href={PROFILE.appStore} target="_blank" rel="noreferrer">
                App Store ↗
              </a>
              <a href={PROFILE.wildarion} target="_blank" rel="noreferrer">
                Wildarion ↗
              </a>
            </nav>
          </div>

          <div className="footer-colophon">
            <span>
              © {new Date().getFullYear()} {PROFILE.fullName} ·{' '}
              <a href={PROFILE.keyboardEdition}>KM—61 3D Keyboard Edition (Main)</a>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
