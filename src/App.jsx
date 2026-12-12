import { useEffect, useRef, useState } from 'react';
import {
  ABOUT_PILLS,
  PROFILE,
  ROTATING_PHRASES,
  SELECTED_WORKS,
} from './data/voyageData.js';
import { mountVoyageEngine } from './utils/voyageEngine.js';
import { VoyageFooter } from './components/VoyageFooter.jsx';
import { WorkCardPreview } from './components/WorkCardPreview.jsx';
import { CaseStudyView } from './components/CaseStudyView.jsx';
import { PlaygroundView } from './components/PlaygroundView.jsx';
import { AboutView } from './components/AboutView.jsx';
import { ResumeModal } from './components/ResumeModal.jsx';
import {
  cycleMelodyTrack,
  getMelodyState,
  startMelody,
  stopMelody,
  subscribeMelody,
} from './utils/melodyPlayer.js';

function parseHashRoute() {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw || raw === 'work' || raw === 'contact') return { view: 'home', slug: null };
  if (raw === 'playground') return { view: 'playground', slug: null };
  if (raw === 'about') return { view: 'about', slug: null };
  if (raw.startsWith('case/')) {
    const slug = raw.slice(5);
    const match = SELECTED_WORKS.find((p) => p.id === slug && !p.soon);
    if (match) return { view: 'case', slug: match.id };
  }
  return { view: 'home', slug: null };
}

export function App() {
  const initialRoute = parseHashRoute();
  const [view, setView] = useState(initialRoute.view);
  const [caseId, setCaseId] = useState(initialRoute.slug);
  const [menuOpen, setMenuOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [melodyState, setMelodyState] = useState(() => getMelodyState());

  const engineRef = useRef(null);
  const navRef = useRef(null);
  const linksRef = useRef(null);
  const pcurRef = useRef(null);

  const navigate = (nextView, options = {}) => {
    const { slug = null, scrollToId = null } = options;
    setMenuOpen(false);
    setView(nextView);
    setCaseId(slug);

    if (nextView === 'home') {
      if (scrollToId === 'work') {
        try {
          window.history.replaceState(null, '', '#work');
        } catch (_) {}
        requestAnimationFrame(() => {
          const m = document.querySelector('main.page');
          const y = m ? Math.max(0, m.getBoundingClientRect().top + window.scrollY - 56) : 0;
          window.scrollTo({ top: y, behavior: 'smooth' });
        });
      } else if (scrollToId === 'contact') {
        try {
          window.history.replaceState(null, '', '#contact');
        } catch (_) {}
        requestAnimationFrame(() => {
          window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
        });
      } else {
        try {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        } catch (_) {}
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (nextView === 'playground') {
      window.scrollTo({ top: 0, behavior: 'instant' });
      try {
        window.history.replaceState(null, '', '#playground');
      } catch (_) {}
    } else if (nextView === 'about') {
      window.scrollTo({ top: 0, behavior: 'instant' });
      try {
        window.history.replaceState(null, '', '#about');
      } catch (_) {}
    } else if (nextView === 'case' && slug) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      try {
        window.history.replaceState(null, '', `#case/${slug}`);
      } catch (_) {}
    }
  };

  // Mount canvas watercolor engine once
  useEffect(() => {
    const handle = mountVoyageEngine({
      onOpenAbout: () => {
        setView('about');
        setCaseId(null);
        window.scrollTo({ top: 0, behavior: 'instant' });
        try {
          window.history.replaceState(null, '', '#about');
        } catch (_) {}
      },
    });
    engineRef.current = handle;

    if (!document.getElementById('voyage-snd-script')) {
      const sc = document.createElement('script');
      sc.id = 'voyage-snd-script';
      sc.src = './sounds/snd.js';
      document.body.appendChild(sc);
    }

    const unsubMelody = subscribeMelody(setMelodyState);
    let tgObserver = null;
    const hookSoundToggle = () => {
      const tg = document.querySelector('nav .snd-tg');
      if (!tg) return false;
      const syncFromDom = () => {
        if (tg.classList.contains('on')) startMelody();
        else stopMelody();
      };
      tgObserver = new MutationObserver(syncFromDom);
      tgObserver.observe(tg, { attributes: true, attributeFilter: ['class'] });
      if (tg.classList.contains('on')) startMelody();
      return true;
    };
    const tgPoll = setInterval(() => {
      if (hookSoundToggle()) clearInterval(tgPoll);
    }, 120);

    const onHash = () => {
      const next = parseHashRoute();
      setView(next.view);
      setCaseId(next.slug);
    };
    window.addEventListener('hashchange', onHash);

    return () => {
      clearInterval(tgPoll);
      tgObserver?.disconnect();
      unsubMelody();
      window.removeEventListener('hashchange', onHash);
      handle.destroy();
      engineRef.current = null;
    };
  }, []);

  // Pause/resume canvas loop when leaving/returning to Home or opening modals
  useEffect(() => {
    if (!engineRef.current) return;
    const isHomeActive = view === 'home' && !resumeOpen;
    engineRef.current.setPaused(!isHomeActive);
    if (!isHomeActive) {
      document.body.classList.remove('at-hero');
    }
  }, [view, resumeOpen]);

  // Body menu-open toggle
  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen);
  }, [menuOpen]);

  // Navbar auto-hide on scroll down + reveal on scroll up
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return undefined;
    let lastY = window.scrollY;
    let acc = 0;

    const onScroll = () => {
      const y = window.scrollY;
      const d = y - lastY;
      lastY = y;
      acc = Math.sign(d) === Math.sign(acc) ? acc + d : d;
      if (y < 40) nav.classList.remove('hidden');
      else if (acc > 12) nav.classList.add('hidden');
      else if (acc < -8) nav.classList.remove('hidden');

      if (menuOpen && Math.abs(y - (nav._openY || 0)) > 40) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [menuOpen]);

  // Project card rise-in observer when on Home view
  useEffect(() => {
    if (view !== 'home') return undefined;
    const cards = [...document.querySelectorAll('.proj')];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    cards.forEach((c, i) => {
      c.style.transitionDelay = `${i % 2 ? 0.08 : 0}s`;
      io.observe(c);
    });
    return () => io.disconnect();
  }, [view]);

  // Custom floating cursor pill (#pcur) across Work cards, Playground cards, and About scrapbook
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const c = pcurRef.current;
    if (!c) return undefined;
    const sp = c.querySelector('span');
    let tx = -100;
    let ty = -100;
    let raf = 0;
    let has = false;
    let wasShown = null;
    let wasBig = false;

    const place = () => {
      raf = 0;
      c.style.transform = `translate3d(${tx}px,${ty}px,0) translate(-50%,-50%)`;
    };

    const updateTarget = (t) => {
      const modalOpen = Boolean(
        document.querySelector('#mapModal.on, #photoModal.on, .res-modal')
      );
      let inZone = false;
      let bigLabel = '';

      if (!modalOpen && t && t.closest) {
        if (view === 'home') {
          const mainEl = document.querySelector('main.page');
          const mainTop = mainEl ? mainEl.getBoundingClientRect().top : 9999;
          inZone = mainTop < window.innerHeight * 0.65 && !t.closest('nav');
          const cardEl = inZone ? t.closest('.proj .card') : null;
          if (cardEl) {
            bigLabel = cardEl.closest('.proj.soon') ? 'Coming soon' : 'View Project';
          }
        } else if (view === 'playground') {
          inZone = !t.closest('nav');
          const pgCard = inZone ? t.closest('.pg-card-clean') : null;
          if (pgCard) bigLabel = pgCard.dataset.curLabel || 'See it live ↗';
        } else if (view === 'about') {
          const abEl = t.closest('.ab-col [data-cur-label]');
          inZone = Boolean(abEl);
          if (abEl) bigLabel = abEl.dataset.curLabel || '';
        }
      }

      if (inZone !== wasShown) {
        wasShown = inZone;
        document.documentElement.classList.toggle('pc-on', inZone);
        c.classList.toggle('show', inZone);
      }

      const big = Boolean(bigLabel);
      if (big && sp && sp.textContent !== bigLabel) {
        sp.textContent = bigLabel;
      }
      if (big !== wasBig) {
        wasBig = big;
        c.classList.toggle('big', big);
      }
      if (!raf) raf = requestAnimationFrame(place);
    };

    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      has = true;
      tx = e.clientX;
      ty = e.clientY;
      updateTarget(e.target);
    };
    const onScroll = () => {
      if (!has) return;
      updateTarget(document.elementFromPoint(tx, ty));
    };
    const onLeave = () => {
      document.documentElement.classList.remove('pc-on');
      c.classList.remove('show', 'big');
      wasShown = null;
      wasBig = false;
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    document.documentElement.addEventListener('mouseleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('pc-on');
      document.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('pointerleave', onLeave);
      document.documentElement.removeEventListener('mouseleave', onLeave);
    };
  }, [view, resumeOpen]);

  const activeCase = caseId ? SELECTED_WORKS.find((p) => p.id === caseId) : null;

  return (
    <>
      <nav ref={navRef} className={menuOpen ? 'mopen' : ''}>
        <a
          className="logo"
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            navigate('home');
          }}
        >
          <img decoding="async" className="lg-ic" src="./favicon.svg" alt="" width="22" height="22" />
          {PROFILE.name}
        </a>

        <div
          className="links"
          ref={linksRef}
          onMouseLeave={() => {
            linksRef.current?.classList.remove('hov');
            linksRef.current?.querySelectorAll('a.cur').forEach((x) => x.classList.remove('cur'));
          }}
        >
          {[
            { key: 'work', label: 'Work', href: '#work', active: view === 'home' || view === 'case' },
            { key: 'playground', label: 'Playground', href: '#playground', active: view === 'playground' },
            { key: 'about', label: 'About', href: '#about', active: view === 'about' },
            { key: 'resume', label: 'Resume', href: '#resume', active: resumeOpen },
            { key: 'contact', label: 'Contact', href: '#contact', active: false },
          ].map((item) => (
            <a
              key={item.key}
              href={item.href}
              className={item.active ? 'on' : ''}
              onMouseEnter={(e) => {
                if (!linksRef.current) return;
                linksRef.current.querySelectorAll('a.cur').forEach((x) => x.classList.remove('cur'));
                e.currentTarget.classList.add('cur');
                linksRef.current.classList.add('hov');
              }}
              onClick={(e) => {
                e.preventDefault();
                if (item.key === 'work') navigate('home', { scrollToId: 'work' });
                else if (item.key === 'playground') navigate('playground');
                else if (item.key === 'about') navigate('about');
                else if (item.key === 'resume') {
                  setMenuOpen(false);
                  setResumeOpen(true);
                } else if (item.key === 'contact') {
                  setMenuOpen(false);
                  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
            >
              {item.label}
            </a>
          ))}
        </div>

        <button
          type="button"
          className="nav-mb"
          aria-label="Menu"
          aria-expanded={menuOpen}
          onClick={(e) => {
            e.stopPropagation();
            if (navRef.current) navRef.current._openY = window.scrollY;
            setMenuOpen((prev) => !prev);
          }}
        >
          <i />
          <i />
          <i />
        </button>
        {melodyState.playing && (
          <button
            type="button"
            className="snd-song"
            title={`Playing ${melodyState.trackTitle} — click to switch royalty-free melody`}
            onClick={() => cycleMelodyTrack()}
          >
            ♫ {melodyState.trackTitle} ↻
          </button>
        )}
      </nav>

      <div className="nav-scrim" onClick={() => setMenuOpen(false)} />

      <canvas id="c" className={view === 'home' ? '' : 'is-subview'} />

      <div className="pblur top" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      {view === 'home' && (
        <div className="pblur bot" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
      )}

      {/* Home View */}
      <div style={{ display: view === 'home' ? 'block' : 'none' }}>
        <div className="intro-space" />
        <div className="cue" id="cue">
          <span>Selected work</span>
          <i />
        </div>

        <main className="page">
          <aside className="side">
            <div className="stage" id="stage">
              <img decoding="async" className="wl" alt="" aria-hidden="true" src="./voyage/tex/frame-line.webp" />
            </div>

            <div className="words" id="words">
              <p className="hi">
                Hi! I’m <span id="capA">K</span>aushal,
              </p>
              <p className="tag">
                <span className="t1">I build intentional</span>{' '}
                <svg className="jw" viewBox="-46 -158 730 292" aria-label="journeys" role="img">
                  <defs>
                    <linearGradient id="jwg" gradientUnits="userSpaceOnUse" x1="-46" y1="0" x2="684" y2="0">
                      <stop offset="0" stopColor="#86b3a5" />
                      <stop offset="0.18" stopColor="#9fb7c6" />
                      <stop offset="0.34" stopColor="#ac94c6" />
                      <stop offset="0.5" stopColor="#ee9a86" />
                      <stop offset="0.66" stopColor="#f3a7a0" />
                      <stop offset="0.8" stopColor="#f2bfb6" />
                      <stop offset="1" stopColor="#ecc874" />
                    </linearGradient>
                    <filter id="jwPencil" x="-5%" y="-10%" width="110%" height="120%">
                      <feTurbulence type="fractalNoise" baseFrequency=".42 .9" numOctaves="2" seed="7" result="n" />
                      <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="d" />
                      <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="3" result="g" />
                      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 2.0" result="ga" />
                      <feComposite in="d" in2="ga" operator="in" />
                    </filter>
                  </defs>
                  <g filter="url(#jwPencil)">
                    <path
                      className="jw-p jw-a"
                      pathLength="1"
                      d="M0,-45 C3.7,-52.5 16.5,-81.2 22,-90 C27.5,-98.8 31.2,-103.0 33,-98 C34.8,-93.0 33.5,-76.3 33,-60 C32.5,-43.7 31.8,-21.7 30,0 C28.2,21.7 26.7,50.3 22,70 C17.3,89.7 9.7,109.0 2,118 C-5.7,127.0 -18.3,127.0 -24,124 C-29.7,121.0 -34.0,111.0 -32,100 C-30.0,89.0 -22.3,72.0 -12,58 C-1.7,44.0 17.8,29.0 30,16 C42.2,3.0 54.5,-6.0 61,-20 C67.5,-34.0 63.7,-54.7 69,-68 C74.3,-81.3 84.0,-96.7 93,-100 C102.0,-103.3 116.7,-97.7 123,-88 C129.3,-78.3 132.3,-56.2 131,-42 C129.7,-27.8 122.0,-9.5 115,-3 C108.0,3.5 95.7,2.8 89,-3 C82.3,-8.8 75.0,-24.8 75,-38 C75.0,-51.2 81.3,-71.7 89,-82 C96.7,-92.3 109.2,-97.7 121,-100 C132.8,-102.3 152.5,-102.7 160,-96 C167.5,-89.3 165.3,-73.5 166,-60 C166.7,-46.5 161.3,-25.3 164,-15 C166.7,-4.7 174.7,2.5 182,2 C189.3,1.5 202.0,-7.7 208,-18 C214.0,-28.3 215.7,-46.7 218,-60 C220.3,-73.3 222.0,-100.5 222,-98 C222.0,-95.5 218.0,-60.3 218,-45 C218.0,-29.7 218.3,-13.5 222,-6 C225.7,1.5 232.8,5.7 240,0 C247.2,-5.7 259.3,-23.7 265,-40 C270.7,-56.3 272.0,-96.3 274,-98 C276.0,-99.7 276.3,-66.0 277,-50 C277.7,-34.0 277.7,-2.8 278,-2 C278.3,-1.2 278.2,-32.0 279,-45 C279.8,-58.0 280.3,-71.5 283,-80 C285.7,-88.5 290.3,-93.2 295,-96 C299.7,-98.8 308.3,-96.8 311,-97"
                    />
                    <path
                      className="jw-p jw-b"
                      pathLength="1"
                      d="M346,-96 C346.3,-88.3 347.7,-65.8 348,-50 C348.3,-34.2 347.3,-1.0 348,-1 C348.7,-1.0 349.0,-34.8 352,-50 C355.0,-65.2 360.3,-84.0 366,-92 C371.7,-100.0 380.7,-103.0 386,-98 C391.3,-93.0 396.0,-76.0 398,-62 C400.0,-48.0 396.3,-24.3 398,-14 C399.7,-3.7 403.7,-0.7 408,0 C412.3,0.7 416.7,-3.3 424,-10 C431.3,-16.7 445.7,-28.3 452,-40 C458.3,-51.7 463.0,-70.0 462,-80 C461.0,-90.0 452.0,-101.7 446,-100 C440.0,-98.3 429.3,-83.0 426,-70 C422.7,-57.0 422.7,-34.0 426,-22 C429.3,-10.0 438.0,-0.3 446,2 C454.0,4.3 464.5,-1.0 474,-8 C483.5,-15.0 496.5,-25.3 503,-40 C509.5,-54.7 512.0,-96.0 513,-96 C514.0,-96.0 507.7,-55.7 509,-40 C510.3,-24.3 515.0,-7.7 521,-2 C527.0,3.7 538.0,2.0 545,-6 C552.0,-14.0 559.0,-34.7 563,-50 C567.0,-65.3 568.7,-103.0 569,-98 C569.3,-93.0 566.7,-44.7 565,-20 C563.3,4.7 562.7,28.7 559,50 C555.3,71.3 550.0,95.7 543,108 C536.0,120.3 525.5,124.0 517,124 C508.5,124.0 492.3,117.3 492,108 C491.7,98.7 503.2,82.3 515,68 C526.8,53.7 549.0,36.3 563,22 C577.0,7.7 587.5,-3.7 599,-18 C610.5,-32.3 624.2,-50.3 632,-64 C639.8,-77.7 642.7,-99.0 646,-100 C649.3,-101.0 648.0,-80.7 652,-70 C656.0,-59.3 668.3,-47.0 670,-36 C671.7,-25.0 667.3,-10.7 662,-4 C656.7,2.7 645.0,5.0 638,4 C631.0,3.0 623.0,-7.7 620,-10"
                    />
                    <circle className="jw-d" cx="36" cy="-144" r="16.8" />
                  </g>
                </svg>
                <span className="t2">
                  leading toward{' '}
                  <span className="rot" aria-live="off">
                    <span className="rot-sz">shipped systems.</span>
                    {ROTATING_PHRASES.map((phrase, idx) => (
                      <span key={phrase} className={`rw ${idx === 0 ? 'on' : ''}`}>
                        {phrase}
                      </span>
                    ))}
                  </span>
                </span>
              </p>
            </div>

            <div className="about hide" id="sidePills" aria-label={ABOUT_PILLS.join(', ')}>
              <span className="tr">
                <span className="tg">{ABOUT_PILLS[0]}</span>
                <span className="tg">{ABOUT_PILLS[1]}</span>
              </span>
              {ABOUT_PILLS.slice(2).map((pill) => (
                <span key={pill} className="tg">
                  {pill}
                </span>
              ))}
            </div>
          </aside>

          <section className="work" id="work">
            {SELECTED_WORKS.map((proj) => (
              <a
                key={proj.id}
                className={`proj ${proj.soon ? 'soon' : ''}`}
                href={proj.soon ? '#upcoming' : `#case/${proj.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  if (proj.soon) return;
                  navigate('case', { slug: proj.id });
                }}
              >
                <WorkCardPreview project={proj} />
                <div className="cap">
                  <div className="ct">
                    <div className="row">
                      <img
                        decoding="async"
                        className={`lg lg-img ${proj.iconClass}`}
                        alt={proj.title}
                        src={proj.icon}
                      />
                      <div className="t">{proj.title}</div>
                      {proj.tags.map((tg) => (
                        <span key={tg} className="ptg">
                          {tg}
                        </span>
                      ))}
                    </div>
                    <div className="m">{proj.summary}</div>
                  </div>
                  <span className="dt">
                    {proj.year}
                    <span className="dt-x">{proj.yearExtra}</span>
                  </span>
                </div>
              </a>
            ))}
          </section>
        </main>
      </div>

      {/* Sub-views */}
      {view === 'playground' && <PlaygroundView />}
      {view === 'about' && <AboutView />}
      {view === 'case' && activeCase && (
        <CaseStudyView
          project={activeCase}
          onBack={() => navigate('home', { scrollToId: 'work' })}
        />
      )}

      <VoyageFooter id="contact" />

      <div id="pcur" ref={pcurRef} aria-hidden="true">
        <span>View Project</span>
      </div>

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </>
  );
}
