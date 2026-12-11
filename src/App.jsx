import { useEffect, useRef, useState } from 'react';
import { PROFILE, PROJECTS, STACK_GROUPS, BEYOND_ITEMS } from './data/kaushal.js';
import { KeyboardScene } from './scene/KeyboardScene.js';

const smoothstep = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

function Emphasis({ text }) {
  return text.split('*').map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));
}

const GATE_LINES = [
  ['cmd', 'open kaushal-maran'],
  ['out', 'ios · android · macos · webgl'],
  ['out', `${PROJECTS.length} shipped products`]
];
const TYPE_SPEED = 70;

function TerminalGate({ ready, entered, sound, touch, reduced, onEnter, onLive }) {
  const [typed, setTyped] = useState(0);
  const [bar, setBar] = useState(0);
  const totalChars = GATE_LINES.reduce((acc, [, s]) => acc + s.length, 0);
  const doneTyping = typed >= totalChars;
  const live = doneTyping && bar >= 1 && ready;
  const rafRef = useRef(0);

  useEffect(() => onLive(live), [live, onLive]);

  useEffect(() => {
    if (reduced) {
      setTyped(totalChars);
      setBar(ready ? 1 : 0.9);
      return;
    }
    let last = performance.now();
    let carry = 0;
    const step = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      carry += dt * TYPE_SPEED;
      if (carry >= 1) {
        const inc = Math.floor(carry);
        carry -= inc;
        setTyped((c) => Math.min(totalChars, c + inc));
      }
      setBar((b) => (ready ? Math.min(1, b + dt * 1.6) : b + (0.9 - b) * dt * 1.2));
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [ready, totalChars, reduced]);

  let rem = typed;
  const lines = GATE_LINES.map(([kind, full]) => {
    const part = full.slice(0, Math.max(0, rem));
    rem -= full.length;
    return { kind, part, full: part.length === full.length, started: part.length > 0 };
  });
  const curIdx = lines.findIndex((l) => !l.full);
  const blocks = Math.round(Math.min(1, bar) * 24);

  return (
    <div
      className={`gate${entered ? ' is-gone' : ''}${live ? ' is-ready' : ''}`}
      role="dialog"
      aria-label="enter the site"
      aria-hidden={entered}
      onClick={(e) => {
        if (live && !e.target.closest('button')) onEnter(sound);
      }}
    >
      <div className="term">
        <div className="term-bar">
          <span className="term-dots">
            <i />
            <i />
            <i />
          </span>
          <span>kaushal maran — portfolio</span>
        </div>
        <div className="term-body" aria-live="polite">
          {lines.map((l, i) =>
            l.started ? (
              <div key={i} className={`term-line ${l.kind}`}>
                {l.kind === 'cmd' && <span className="term-prompt">~ %</span>}
                <span>{l.part}</span>
                {i === curIdx && <span className="caret" />}
              </div>
            ) : null
          )}
          {doneTyping && (
            <div className="term-line out">
              <span>loading  </span>
              <span className="term-meter">
                {'█'.repeat(blocks)}
                <span>{'░'.repeat(24 - blocks)}</span>
              </span>
              <span>  {String(Math.round(Math.min(1, bar) * 100)).padStart(3, ' ')}%</span>
            </div>
          )}
          {live && (
            <>
              <div className="term-line ready">
                <span className="term-prompt">~ %</span>
                <span>{touch ? 'tap to enter' : 'press any key'}</span>
                <span className="caret" />
              </div>
              <div className="term-foot">
                <span>{sound ? 'sound on' : 'sound off'}</span>
                <button type="button" className="key small" onClick={() => onEnter(!sound)}>
                  {!touch && <kbd className="hot">m</kbd>}
                  {sound ? 'enter without sound' : 'enter with sound'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

async function waitForFonts() {
  try {
    await Promise.all([
      document.fonts.load('700 100px "Familjen Grotesk"'),
      document.fonts.load('600 100px "Familjen Grotesk"'),
      document.fonts.load('500 40px "DM Mono"'),
      document.fonts.load('400 40px "DM Mono"'),
      document.fonts.load('600 100px "Bricolage Grotesque Variable"'),
      document.fonts.load('italic 400 100px "Instrument Serif"')
    ]);
  } catch {
    // fallback safely
  }
}

export default function App() {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const projLinksRef = useRef([]);
  const mailRef = useRef(null);
  const cvRef = useRef(null);

  const [ready, setReady] = useState(false);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [activeProj, setActiveProj] = useState(0);
  const [soundOn, setSoundOn] = useState(() => {
    try {
      return localStorage.getItem('sound') !== 'off';
    } catch {
      return true;
    }
  });
  const [motionOn, setMotionOn] = useState(() => {
    try {
      return localStorage.getItem('motion') !== 'off';
    } catch {
      return true;
    }
  });
  const [entered, setEntered] = useState(false);
  const [introLocked, setIntroLocked] = useState(true);
  const [gateLive, setGateLive] = useState(false);
  const [showBigScreenNote, setShowBigScreenNote] = useState(false);
  const [hoveredTech, setHoveredTech] = useState(null);
  const [litProj, setLitProj] = useState(-1);
  const [beyondIdx, setBeyondIdx] = useState(0);
  const [aboutSort, setAboutSort] = useState(0);

  const isTouch = typeof matchMedia !== 'undefined' && matchMedia('(hover: none)').matches;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    sceneRef.current?.setTheme(theme === 'light');
    try {
      localStorage.setItem('theme', theme);
    } catch {}
  }, [theme, ready]);

  useEffect(() => {
    document.documentElement.dataset.motion = motionOn ? 'on' : 'off';
    sceneRef.current?.setReducedMotion(!motionOn);
    try {
      localStorage.setItem('motion', motionOn ? 'on' : 'off');
    } catch {}
  }, [motionOn, ready]);

  useEffect(() => {
    let canceled = false;
    let instance = null;
    waitForFonts().then(() => {
      if (!canceled && canvasRef.current) {
        instance = new KeyboardScene(canvasRef.current, {
          onProject: setActiveProj,
          onTech: setHoveredTech,
          openCv: () => cvRef.current?.click(),
          openProject: (i) => projLinksRef.current[i]?.click(),
          openMail: () => mailRef.current?.click(),
          onIntroDone: () => setIntroLocked(false),
          onBeyond: setBeyondIdx,
          onSort: setAboutSort,
          reducedMotion: !motionOn
        });
        sceneRef.current = instance;
        setReady(true);
      }
    });
    return () => {
      canceled = true;
      instance?.dispose();
      sceneRef.current = null;
    };
  }, []);

  const toggleSound = (on, playPress = true) => {
    setSoundOn(on);
    try {
      localStorage.setItem('sound', on ? 'on' : 'off');
    } catch {}
    const s = sceneRef.current?.sound;
    if (s) {
      s.setEnabled(on);
      if (on && playPress) s.key('press');
    }
  };

  const handleEnter = (withSound) => {
    if (!entered && ready && gateLive) {
      setEntered(true);
      toggleSound(withSound, false);
      sceneRef.current?.start();
    }
  };

  useEffect(() => {
    if (entered || !ready) return;
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key === 'Tab' || e.target?.closest?.('.gate button')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      handleEnter(e.key.toLowerCase() === 'm' ? !soundOn : soundOn);
    };
    addEventListener('keydown', onKey, { capture: true });
    return () => removeEventListener('keydown', onKey, { capture: true });
  }, [entered, ready, soundOn, gateLive]);

  useEffect(() => {
    if (introLocked || innerWidth >= 900) return;
    try {
      if (sessionStorage.getItem('big-screen-note')) return;
    } catch {}
    const id = setTimeout(() => setShowBigScreenNote(true), 900);
    return () => clearTimeout(id);
  }, [introLocked]);

  const dismissNote = () => {
    setShowBigScreenNote(false);
    try {
      sessionStorage.setItem('big-screen-note', '1');
    } catch {}
  };

  const inIntro = !entered || introLocked;
  useEffect(() => {
    document.documentElement.classList.toggle('is-intro', inIntro);
    if (!inIntro) return;
    if (!entered) scrollTo(0, 0);
    if (!entered) return;
    const skip = () => sceneRef.current?.skipIntro();
    const onKey = (e) => {
      if (['Escape', ' ', 'ArrowDown', 'PageDown'].includes(e.key)) skip();
    };
    addEventListener('wheel', skip, { passive: true });
    addEventListener('touchmove', skip, { passive: true });
    addEventListener('keydown', onKey);
    return () => {
      removeEventListener('wheel', skip);
      removeEventListener('touchmove', skip);
      removeEventListener('keydown', onKey);
    };
  }, [inIntro, entered]);

  const highlightProject = (idx) => {
    setLitProj(idx);
    sceneRef.current?.setProjectHighlight(idx);
  };

  return (
    <div className="page">
      <div className="portrait" aria-hidden="true">
        <img src="./portrait.png" alt="" />
        <div className="portrait-lit">
          <img src="./portrait.png" alt="" />
        </div>
      </div>

      <canvas ref={canvasRef} className={`scene${ready ? ' is-ready' : ''}`} aria-hidden="true" />

      <header className="header">
        <a className="brand" href="#top">
          {PROFILE.name}
        </a>
        <nav className="nav">
          <button type="button" className="key sound" onClick={() => toggleSound(!soundOn)} aria-pressed={soundOn}>
            <span className="led" aria-hidden="true" />
            sound
          </button>
          <button
            type="button"
            className="key sound"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            aria-label="switch colour theme"
          >
            {theme === 'dark' ? 'light' : 'dark'}
          </button>
          <button
            type="button"
            className="key motion"
            onClick={() => setMotionOn((m) => !m)}
            aria-pressed={motionOn}
            aria-label="toggle motion and animations"
          >
            <span className="led" aria-hidden="true" />
            motion
          </button>
          <a className="key nav-link" href="#work">
            work
          </a>
          <a className="key nav-link" href="#about">
            about
          </a>
          <a className="key accent" href="#contact">
            contact
          </a>
        </nav>
      </header>

      <div className="bars" aria-hidden="true">
        <div className="bar-top" />
        <div className="bar-bottom">
          <span>{PROFILE.badge}</span>
          <span>{PROFILE.name} · portfolio</span>
        </div>
      </div>

      <TerminalGate
        ready={ready}
        entered={entered}
        sound={soundOn}
        touch={isTouch}
        reduced={!motionOn}
        onEnter={handleEnter}
        onLive={setGateLive}
      />

      {showBigScreenNote && (
        <div className="notice" role="dialog" aria-label="best on a bigger screen">
          <div className="notice-card">
            <div className="notice-keys" aria-hidden="true">
              <span>⌘</span>
              <span>↵</span>
            </div>
            <div className="notice-title">
              Best on a <em>bigger screen.</em>
            </div>
            <p>This site is a 3D keyboard. It works on a phone, but a laptop shows it properly.</p>
            <button type="button" className="key accent" onClick={dismissNote}>
              continue
            </button>
          </div>
        </div>
      )}

      <main className="main">
        <section id="top" className="hero">
          <div className="sheet">
            <h1>
              <Emphasis text={PROFILE.headline} />
            </h1>
            <div className="meta">
              {PROFILE.meta.map((m) => (
                <span key={m}>{m}</span>
              ))}
              <span className="hint">(press a key)</span>
            </div>
          </div>
        </section>

        <section id="about" className="about">
          <div className="about-pin">
            <div className="sheet">
              <div className="label">how i work</div>
              <div className="about-copy">
                <p
                  style={{
                    opacity: 1 - smoothstep(0.28, 0.42, aboutSort),
                    transform: `translateY(${-smoothstep(0.28, 0.42, aboutSort) * 14}px)`
                  }}
                  aria-hidden={aboutSort > 0.5}
                >
                  <Emphasis text={PROFILE.aboutBefore} />
                </p>
                <p
                  style={{
                    opacity: smoothstep(0.5, 0.66, aboutSort),
                    transform: `translateY(${(1 - smoothstep(0.5, 0.66, aboutSort)) * 14}px)`
                  }}
                  aria-hidden={aboutSort <= 0.5}
                >
                  <Emphasis text={PROFILE.aboutAfter} />
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="work" className="work" style={{ '--steps': PROJECTS.length }}>
          <div className="work-pin">
            <div className="sheet">
              <div className="label">
                selected work{' '}
                <span className="count">
                  {PROJECTS[activeProj].num} / {String(PROJECTS.length).padStart(2, '0')}
                </span>
              </div>
              <div className="work-list">
                {PROJECTS.map((proj, i) => (
                  <article
                    key={proj.num}
                    className={`project${i === activeProj ? ' is-active' : ''}`}
                    aria-hidden={ready && i !== activeProj}
                  >
                    <div className="project-top">
                      <span>{proj.num}</span>
                      <span>{proj.tags}</span>
                    </div>
                    <h2>{proj.title}</h2>
                    <p>{proj.desc}</p>
                    <a
                      ref={(el) => (projLinksRef.current[i] = el)}
                      className="key cream"
                      href={proj.url}
                      target="_blank"
                      rel="noreferrer"
                      tabIndex={ready && i !== activeProj ? -1 : 0}
                    >
                      {proj.cta} ↗
                    </a>
                  </article>
                ))}
              </div>
              <div className="steps" role="tablist" aria-label="projects">
                {PROJECTS.map((proj, i) => (
                  <button
                    key={proj.num}
                    type="button"
                    role="tab"
                    aria-selected={i === activeProj}
                    aria-label={proj.title}
                    className={i === activeProj ? 'is-active' : ''}
                    onClick={() => sceneRef.current?.scrollToProject(i)}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="stack" className="stack">
          <div className="sheet">
            <div className="label">stack</div>
            <div className="stack-groups">
              {STACK_GROUPS.map((g, idx) => (
                <div
                  key={g.label}
                  className="stack-group"
                  onPointerEnter={() => sceneRef.current?.setStackRowHover(idx)}
                  onPointerLeave={() => sceneRef.current?.setStackRowHover(-1)}
                >
                  <span className="label">{g.label}</span>
                  <span className="items">{g.items.join(', ')}</span>
                </div>
              ))}
            </div>
            <div className="used">
              <div className="label">
                {hoveredTech
                  ? `${hoveredTech} — used in ${PROJECTS.filter((p) => p.uses.includes(hoveredTech)).length} of ${PROJECTS.length} projects`
                  : litProj >= 0
                  ? `${PROJECTS[litProj].title} uses ${PROJECTS[litProj].uses.join(', ')}`
                  : 'pick a project to see its stack'}
              </div>
              <div className="chips">
                {PROJECTS.map((proj, i) => (
                  <button
                    key={proj.num}
                    type="button"
                    className={`key small chip${litProj === i || (hoveredTech !== null && proj.uses.includes(hoveredTech)) ? ' is-on' : ''}`}
                    aria-pressed={litProj === i}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && highlightProject(i)}
                    onPointerLeave={(e) => e.pointerType === 'mouse' && highlightProject(-1)}
                    onClick={() => highlightProject(litProj === i ? -1 : i)}
                    onFocus={() => highlightProject(i)}
                    onBlur={() => highlightProject(-1)}
                  >
                    {proj.title}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="beyond" className="beyond" style={{ '--steps': BEYOND_ITEMS.length }}>
          <div className="beyond-pin">
            <div className="sheet">
              <div className="label">
                beyond code{' '}
                <span className="count">
                  {String(beyondIdx + 1).padStart(2, '0')} / {String(BEYOND_ITEMS.length).padStart(2, '0')}
                </span>
              </div>
              <div className="ledger">
                {BEYOND_ITEMS.map((item) => (
                  <div key={item.title} className="ledger-row">
                    <span className="title">{item.title}</span>
                    <span className="note">{item.meta}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="contact">
          <div className="contact-top">
            <div className="label">have something to build? write.</div>
            <a ref={mailRef} className="email" href={`mailto:${PROFILE.email}`}>
              {PROFILE.email}
            </a>
            <div className="enter-hint">
              or press <kbd>enter ↵</kbd>
            </div>
          </div>
          <footer className="footer">
            <span className="footer-links">
              {PROFILE.links.map((lk) => (
                <a key={lk.label} href={lk.url} target="_blank" rel="noreferrer">
                  {lk.label} ↗
                </a>
              ))}
              <a ref={cvRef} href={PROFILE.cv} target="_blank" rel="noreferrer">
                {PROFILE.cvLabel}
              </a>
            </span>
            <span>© 2026</span>
          </footer>
        </section>
      </main>
    </div>
  );
}
