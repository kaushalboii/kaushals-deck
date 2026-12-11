import { useEffect, useMemo, useRef, useState } from 'react';
import { CategoryRing } from './components/CategoryRing.jsx';
import { TechIcon } from './components/TechIcon.jsx';
import githubRaw from './data/githubActivity.json';
import {
  CREDENTIAL_VOICES,
  JOURNEY_MILESTONES,
  MARQUEE_ITEMS,
  PROFILE,
  REPO_HIGHLIGHTS,
  RING_CATEGORIES,
  TOOLKIT_KEYS,
} from './data/studioData.js';

const PEEP_SPRITES = [
  3, 19, 46, 12, 67, 39, 81, 54, 25, 99, 72, 8, 58, 30, 89, 63, 50, 10, 75, 35, 6, 22, 42, 60, 84,
  101, 14, 32, 57, 69, 88, 97,
];

const FEATURED_RELEASES = [
  { name: 'ZenLife', icon: './apps/zenlife-icon.webp', url: 'https://apps.apple.com/in/app/zenlife-stress-sound-relief/id6753105286' },
  { name: 'Viana 360', icon: './apps/viana360-icon.webp', url: 'https://apps.apple.com/in/app/viana-360/id6760163659' },
  { name: 'Viana Buy', icon: './apps/vianabuy-icon.jpg', url: 'https://apps.apple.com/in/app/viana-buy/id6772468488' },
  { name: 'CleanYourMac', icon: './apps/cleanmac-icon.webp', url: 'https://kaushalboii.github.io/CleanYourMacKeyboard/' },
  { name: 'Constitution', icon: './apps/constitution-icon.webp', url: 'https://play.google.com/store/apps/details?id=com.kaushal.constitutionindia&hl=en' },
  { name: 'BNS 2023', icon: './apps/bns-icon.webp', url: 'https://play.google.com/store/apps/details?id=com.bns.pocketreference&hl=en' },
  { name: 'MyDiary', icon: './apps/mydiary-icon.png', url: 'https://kaushalboii.github.io/MyDiary/' },
  { name: 'CodeShift', icon: './apps/codeshift-icon.svg', url: 'https://kaushalboii.github.io/codeshift/' },
];

const LEVEL_COLORS = ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'];

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function buildWeeksFromFlat(flatDays) {
  const weeks = [];
  let cur = [];
  for (const d of flatDays) {
    const wd = new Date(`${d.date}T00:00:00Z`).getUTCDay();
    if (wd === 0 && cur.length > 0) {
      weeks.push(cur);
      cur = [];
    }
    cur.push({ date: d.date, count: Number(d.count || 0), level: Number(d.level || 0), weekday: wd });
  }
  if (cur.length > 0) weeks.push(cur);
  return weeks;
}

function MindScribble() {
  return (
    <svg className="mind-scribble" viewBox="0 0 220 110" fill="none" aria-hidden="true">
      <path
        d="M54 44 L58 34 L63 44 L73 46 L65 52 L67 62 L58 56 L49 62 L51 52 L43 46 Z"
        stroke="#4f93b5"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M108 26 L110 20 L113 26 L119 27 L114 31 L115 37 L110 33 L105 37 L106 31 L101 27 Z"
        stroke="#4f93b5"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M138 68 C134 52, 148 40, 162 46 C172 34, 192 42, 186 58 C200 62, 196 82, 178 82 C172 94, 152 92, 148 80 C134 80, 130 72, 138 68 Z"
        stroke="#4f93b5"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GithubActivityMatrix() {
  const [hoveredDay, setHoveredDay] = useState(null);
  const [liveState, setLiveState] = useState(() => ({
    weeks: githubRaw.weeks || [],
    total: githubRaw.totalContributions || 4743,
    publicRepos: githubRaw.publicRepos || 62,
    recentRepos: githubRaw.recentRepos || [],
    isLive: false,
  }));

  useEffect(() => {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 4500);
    fetch(`https://github-contributions-api.jogruber.de/v4/${githubRaw.username || 'kaushalboii'}?y=last`, {
      signal: ac.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((cal) => {
        if (!cal || !Array.isArray(cal.contributions) || cal.contributions.length === 0) return;
        const freshWeeks = buildWeeksFromFlat(cal.contributions);
        setLiveState((prev) => ({
          ...prev,
          weeks: freshWeeks,
          total: Number(cal?.total?.lastYear ?? prev.total),
          isLive: true,
        }));
      })
      .catch(() => {})
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      ac.abort();
    };
  }, []);

  const calData = useMemo(() => {
    const weeks = liveState.weeks;
    const flat = weeks.flat();
    const maxDay = flat.length
      ? flat.reduce((a, b) => (b.count > a.count ? b : a), flat[0])
      : { count: 0, date: '' };
    let curStreak = 0;
    let bestStreak = 0;
    for (const d of flat) {
      if (d.count > 0) {
        curStreak++;
        if (curStreak > bestStreak) bestStreak = curStreak;
      } else {
        curStreak = 0;
      }
    }
    const monthLabels = [];
    let lastMonth = -1;
    weeks.forEach((w, wIdx) => {
      const first = w[0];
      if (!first) return;
      const m = Number(first.date.slice(5, 7)) - 1;
      if (m !== lastMonth) {
        monthLabels.push({ wIdx, label: MONTH_NAMES[m] });
        lastMonth = m;
      }
    });
    return {
      total: liveState.total,
      publicRepos: liveState.publicRepos,
      weeks,
      maxDay,
      bestStreak,
      monthLabels,
      recentRepos: liveState.recentRepos,
    };
  }, [liveState]);

  const cellSize = 14;
  const gap = 3;
  const step = cellSize + gap;
  const leftPad = 34;
  const topPad = 24;
  const svgW = leftPad + Math.max(1, calData.weeks.length) * step + 6;
  const svgH = topPad + 7 * step + 6;

  return (
    <div className="contributions" data-reveal>
      <div className="contribution-heading">
        <div>
          <div className="contribution-title-row">
            <h3>
              GitHub activity<span className="green">.</span>
            </h3>
            <span className={`gh-live-pill ${liveState.isLive ? 'is-synced' : ''}`}>
              <i aria-hidden="true" />
              {liveState.isLive ? 'Live synced' : 'Synced build'}
            </span>
          </div>
          <p className="contribution-stats-line">
            <strong>{calData.total.toLocaleString()}</strong> contributions in the last year ·{' '}
            <span>{calData.publicRepos} public repos</span> ·{' '}
            <span>{calData.bestStreak}-day best streak</span> ·{' '}
            <span>peak {calData.maxDay.count} on {calData.maxDay.date}</span>
          </p>
        </div>
        <a className="text-link" href={PROFILE.github} target="_blank" rel="noreferrer">
          View @kaushalboii on GitHub ↗
        </a>
      </div>

      <div className="github-calendar-card">
        <div className="github-graph-wrap">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="github-svg"
            role="img"
            aria-label={`GitHub contribution calendar for kaushalboii showing ${calData.total} live contributions`}
          >
            {calData.monthLabels.map((m) => (
              <text key={`${m.wIdx}-${m.label}`} x={leftPad + m.wIdx * step} y={14} className="gh-axis-text">
                {m.label}
              </text>
            ))}

            {[
              { row: 1, label: 'Mon' },
              { row: 3, label: 'Wed' },
              { row: 5, label: 'Fri' },
            ].map((d) => (
              <text key={d.label} x={0} y={topPad + d.row * step + 10} className="gh-axis-text">
                {d.label}
              </text>
            ))}

            {calData.weeks.map((week, wIdx) =>
              week.map((day) => {
                const fill = LEVEL_COLORS[Math.min(4, Math.max(0, day.level || 0))];
                const isActive = hoveredDay?.date === day.date;
                return (
                  <rect
                    key={day.date}
                    x={leftPad + wIdx * step}
                    y={topPad + day.weekday * step}
                    width={cellSize}
                    height={cellSize}
                    rx="2.8"
                    fill={fill}
                    stroke={isActive ? '#ffffff' : 'rgba(255,255,255,0.04)'}
                    strokeWidth={isActive ? 1.5 : 1}
                    onMouseEnter={() => setHoveredDay(day)}
                    onMouseLeave={() => setHoveredDay(null)}
                  >
                    <title>{`${day.count} contributions on ${day.date}`}</title>
                  </rect>
                );
              })
            )}
          </svg>
        </div>

        <div className="github-calendar-footer">
          <span className="gh-hover-status">
            {hoveredDay
              ? `${hoveredDay.count} contribution${hoveredDay.count === 1 ? '' : 's'} on ${hoveredDay.date}`
              : 'Hover any square to inspect daily commit activity'}
          </span>
          <div className="gh-legend" aria-hidden="true">
            <span>Less</span>
            {LEVEL_COLORS.map((c) => (
              <i key={c} style={{ background: c }} />
            ))}
            <span>More</span>
          </div>
        </div>
      </div>

      <div className="repo-links">
        {REPO_HIGHLIGHTS.map((r) => (
          <a key={r.label} href={r.url} target="_blank" rel="noreferrer">
            {r.label} ↗
          </a>
        ))}
        {calData.recentRepos
          .filter((r) => !REPO_HIGHLIGHTS.some((h) => h.url.toLowerCase().endsWith('/' + r.name.toLowerCase())))
          .slice(0, 3)
          .map((r) => (
            <a key={r.name} href={r.url} target="_blank" rel="noreferrer">
              {r.name}{r.language ? ` · ${r.language}` : ''} ↗
            </a>
          ))}
      </div>
    </div>
  );
}

function ToolkitSection() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [entered, setEntered] = useState(false);
  const sectionRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setEntered(true);
          obs.disconnect();
        }
      },
      { rootMargin: '0px 0px 100px 0px', threshold: 0.02 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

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

  const handleMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--tilt-x', `${18 + (0.5 - (e.clientY - r.top) / r.height) * 6}deg`);
    el.style.setProperty('--tilt-y', `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`);
  };

  const active = TOOLKIT_KEYS[selectedIdx];

  return (
    <section ref={sectionRef} className="stack-section" id="stack" aria-labelledby="stack-title">
      <div className="section stack-inner">
        <header className="section-heading" data-reveal>
          <div>
            <h2 id="stack-title">
              Inside my <em>toolkit.</em>
            </h2>
          </div>
          <p className="keyboard-hint">./skills.sh · 33 keys · press 1–0 or A–Z</p>
        </header>

        <div
          ref={stageRef}
          className={`keyboard-stage ${entered ? 'has-entered' : ''}`}
          onPointerMove={handleMove}
          onPointerLeave={(e) => {
            e.currentTarget.style.removeProperty('--tilt-x');
            e.currentTarget.style.removeProperty('--tilt-y');
          }}
        >
          <div className="keyboard keyboard-grid" role="group" aria-label="Interactive tools keyboard">
            {TOOLKIT_KEYS.map((tool, globalIdx) => {
              const rIdx = Math.floor(globalIdx / 11);
              const cIdx = globalIdx % 11;
              return (
                <button
                  key={tool.id}
                  type="button"
                  className={`tool-key ${selectedIdx === globalIdx ? 'active' : ''}`}
                  aria-label={tool.name}
                  aria-pressed={selectedIdx === globalIdx}
                  style={{
                    '--key-color': tool.color,
                    '--key-delay': `${(rIdx * 0.06 + cIdx * 0.02).toFixed(3)}s`,
                  }}
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') setSelectedIdx(globalIdx);
                  }}
                  onFocus={() => setSelectedIdx(globalIdx)}
                  onClick={() => setSelectedIdx(globalIdx)}
                >
                  <span className="key-number">{tool.key}</span>
                  <TechIcon id={tool.id} name={tool.name} />
                  <span className="key-name">{tool.name}</span>
                </button>
              );
            })}
            <div className="keyboard-bottom" aria-hidden="true">
              <span>⌃</span>
              <span>⌥</span>
              <span>⌘</span>
              <span className="space-key">KAUSHAL@GITHUB ~ $ ./SKILLS.SH</span>
              <span>⌘</span>
              <span>⌥</span>
            </div>
          </div>
        </div>

        <div className="tool-detail" aria-live="polite" data-reveal>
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
  const previewMap = {
    wildarion: './apps/mydiary-preview.png',
    apple: './apps/zenlife-screen-1.jpg',
    playstore: './apps/constitution-screen-1.jpg',
    academics: './apps/cleanmac-keyboard-app.jpg',
  };

  return (
    <section className="practice-band practice-people" id="people" aria-labelledby="people-title">
      <div className="practice-shell">
        <h2 className="voices-title" id="people-title" data-reveal>
          Proven in Production
        </h2>

        <div className="voices-layout">
          <div className="voices-profile" data-reveal>
            <img src={previewMap[current.id]} alt={current.name} className="voice-avatar-circle" />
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

          <div className="voices-panel" data-reveal>
            <blockquote key={current.id} className="voice-quote-swap" aria-live="polite">
              “{current.quote}”
            </blockquote>
            <div className="voice-media-frame">
              <img key={previewMap[current.id]} src={previewMap[current.id]} alt={current.name} />
            </div>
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

          <div className="voices-picker" role="group" aria-label="Select credential track" data-reveal>
            {CREDENTIAL_VOICES.map((v, i) => (
              <button key={v.id} type="button" aria-pressed={i === idx} onClick={() => setIdx(i)}>
                {v.shortName}
              </button>
            ))}
            <span className="voices-more">+55 repos</span>
          </div>
        </div>

        <div className="practice-pace" data-reveal>
          <h3>Native first, zero bloat.</h3>
          <p>
            From CGEventTap hooks on macOS and offline SQLite FTS5 statute lookup on Android to Dockerized FastAPI
            microservices and AVAudioEngine soundscapes — everything ships lean.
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
      RING_CATEGORIES[2].items[2],
    ],
    []
  );

  useEffect(() => {
    const id = setInterval(() => setSlide((s) => (s + 1) % featuredSlides.length), 4600);
    return () => clearInterval(id);
  }, [featuredSlides.length]);

  return (
    <section className="practice-band practice-teaching" id="studio" aria-labelledby="studio-title">
      <div className="practice-shell">
        <div className="practice-teaching-grid">
          <div className="practice-teaching-copy">
            <div className="teaching-eyebrow-badge" data-reveal>
              <span className="teaching-live-pulse" aria-hidden="true" />
              <span>B.TECH IT · SIMATS · FOUNDER AT WILDARION</span>
            </div>

            <h2 className="practice-heading teaching-brand-heading" id="studio-title" data-reveal>
              Shipping Apps
              <br />
              <span className="heading-at-text">at</span>{' '}
              <span className="teaching-brand-pill">Wildarion</span>
            </h2>

            <p className="practice-lead" data-reveal>
              Architecting production mobile applications, full-stack Docker + SQL platforms, offline legal search tools,
              and WebGL interfaces across iOS App Store, Google Play, macOS, and the open web.
            </p>

            <div className="teaching-metrics">
              <div className="metric-card metric-card-emerald" data-reveal>
                <span className="metric-number">9+</span>
                <strong className="metric-label">Live Android Play Apps</strong>
                <small>Constitution, BNS/BNSS/BSA, CPC &amp; Vellore Ads</small>
              </div>
              <div className="metric-card metric-card-purple" data-reveal>
                <span className="metric-number">4+</span>
                <strong className="metric-label">Apple &amp; macOS Releases</strong>
                <small>ZenLife, Viana 360, Viana Buy &amp; CleanYourMac</small>
              </div>
            </div>
          </div>

          <div className="practice-session-stage" data-reveal>
            <div className="session-example-badge">
              <span className="example-badge-tag">EXAMPLE RELEASES</span>
              <span className="example-badge-sub">{featuredSlides[slide].title}</span>
            </div>

            <figure className="practice-session">
              <div className="session-carousel-frame">
                {featuredSlides.map((item, i) => (
                  <img
                    key={item.id}
                    src={item.image}
                    alt={item.title}
                    className={`session-slide ${slide === i ? 'is-active' : ''}`}
                  />
                ))}
              </div>
              <figcaption className="session-caption-minimal">
                <div className="session-dots" role="tablist" aria-label="Release showcase slides">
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
                  Enlarge / Open ↗
                </a>
              </figcaption>
            </figure>

            <div className="teaching-notes-block" data-reveal>
              <div className="teaching-notes-header">
                <span className="notes-badge">FEATURED REPOS</span>
                <h4>Live Open-Source &amp; Interactive Builds</h4>
                <p>Explore production source repositories from github.com/kaushalboii:</p>
              </div>
              <div className="teaching-notes-grid">
                <a href="https://github.com/kaushalboii/CleanYourMacKeyboard" target="_blank" rel="noreferrer" className="note-guide-card">
                  <span>19★ · SWIFT / APPKIT</span>
                  <strong>CleanYourMacKeyboard</strong>
                  <small>Open Repo ↗</small>
                </a>
                <a href="https://github.com/kaushalboii/MyDiary" target="_blank" rel="noreferrer" className="note-guide-card">
                  <span>7★ · NEXT.JS / THREE.JS</span>
                  <strong>MyDiary 3D Walnut Shelf</strong>
                  <small>Open Repo ↗</small>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function JourneySection() {
  const boardRef = useRef(null);
  const pathRef = useRef(null);
  const threadSvgRef = useRef(null);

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
          const sag = Math.min(34, Math.abs(p.x - prev.x) * 0.14);
          return `Q ${(prev.x + p.x) / 2} ${(prev.y + p.y) / 2 + sag} ${p.x} ${p.y}`;
        })
        .join(' ');
      pathRef.current?.setAttribute('d', d);
    };

    let cordRaf = 0;
    const updateProgress = () => {
      if (cordRaf) return;
      cordRaf = requestAnimationFrame(() => {
        cordRaf = 0;
        const rect = board.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        const p = Math.min(1, Math.max(0.18, (vh * 0.9 - rect.top) / Math.max(rect.height * 0.78, 1)));
        threadSvgRef.current?.style.setProperty('--cord-clip', `${((1 - p) * 100).toFixed(1)}%`);
      });
    };

    const ro = new ResizeObserver(recompute);
    ro.observe(board);
    board.querySelectorAll('li, article, img').forEach((el) => ro.observe(el));
    window.addEventListener('resize', recompute);
    window.addEventListener('scroll', updateProgress, { passive: true });
    recompute();
    updateProgress();
    return () => {
      if (cordRaf) cancelAnimationFrame(cordRaf);
      ro.disconnect();
      window.removeEventListener('resize', recompute);
      window.removeEventListener('scroll', updateProgress);
    };
  }, []);

  return (
    <section className="practice-band practice-about" id="about" aria-labelledby="about-title">
      <div className="practice-shell">
        <header className="journey-header" data-reveal>
          <h2 className="practice-heading" id="about-title">
            I started building <em>for real hardware.</em>
          </h2>
          <p className="practice-location">
            {PROFILE.location} · {PROFILE.education}
          </p>
        </header>

        <div className="journey-board" ref={boardRef}>
          <svg ref={threadSvgRef} className="journey-thread" aria-hidden="true">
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
            {JOURNEY_MILESTONES.map((step) => (
              <li key={step.id} data-reveal>
                <article className="journey-card">
                  <figure className="journey-print">
                    <img src={step.image} alt={step.title} />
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
  const [motion, setMotion] = useState(() => {
    try {
      return localStorage.getItem('studio-motion') !== 'off';
    } catch {
      return true;
    }
  });
  const [tickerPaused, setTickerPaused] = useState(false);
  const [cardOpen, setCardOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.motion = String(motion);
    try {
      localStorage.setItem('studio-motion', motion ? 'on' : 'off');
    } catch {}
  }, [motion]);

  // Global scroll-reveal observer + sticky header elevate state (native 120Hz scroll — zero wheel blocking)
  useEffect(() => {
    const hdr = document.querySelector('.site-header');
    const onScroll = () => hdr?.classList.toggle('is-scrolled', window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const targets = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!motion || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.setAttribute('data-reveal', 'visible'));
      return () => window.removeEventListener('scroll', onScroll);
    }

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-reveal', 'visible');
            obs.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px 120px 0px', threshold: 0 }
    );
    targets.forEach((el) => obs.observe(el));

    return () => {
      obs.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [motion]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {}
  };

  const scrollToSection = (e, id) => {
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: motion ? 'smooth' : 'auto', block: 'start' });
    history.replaceState(null, '', id);
  };

  return (
    <div className="studio-root">
      <a className="skip-link" href="#gallery" onClick={(e) => scrollToSection(e, '#gallery')}>
        Skip to work gallery
      </a>

      <header className="site-header">
        <a href="#top" className="wordmark" onClick={(e) => scrollToSection(e, '#top')}>
          {PROFILE.name}
        </a>
        <nav aria-label="Main navigation">
          <a href="#gallery" onClick={(e) => scrollToSection(e, '#gallery')}>Work</a>
          <a href="#about" onClick={(e) => scrollToSection(e, '#about')}>About</a>
          <button
            type="button"
            className={`nav-motion${motion ? ' is-on' : ''}`}
            aria-pressed={motion}
            aria-label={motion ? 'Turn off animations' : 'Turn on animations'}
            onClick={() => setMotion((m) => !m)}
          >
            <span className="nav-motion-dot" aria-hidden="true" />
            Motion
          </button>
          <a href="#contact" className="nav-contact" onClick={(e) => scrollToSection(e, '#contact')}>
            Let’s talk ↗
          </a>
        </nav>
      </header>

      <main id="top">
        <section className="studio-hero" aria-labelledby="intro-title">
          <div className="studio-intro">
            <h1 id="intro-title">
              A builder’s rigor.
              <br />
              <em>Developer’s hands.</em>
            </h1>
            <p>
              I’m <strong>{PROFILE.name}</strong>, Founder at <strong>Wildarion Technologies</strong>.
              <br />I design native iOS &amp; Android apps, Docker + SQL systems, and interactive 3D builds.
            </p>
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
                <img src="./portrait.png" alt="Character illustration of M Kaushal Maran" />
              </div>
            </div>
          </div>
        </section>

        <CategoryRing motion={motion} />

        <section id="clients" className="client-strip" aria-label="Selected apps and platforms">
          <header>
            <span>Selected releases &amp; platforms</span>
            <button
              type="button"
              className="ticker-toggle"
              aria-label={tickerPaused ? 'Resume logo animation' : 'Pause logo animation'}
              onClick={() => setTickerPaused((p) => !p)}
            >
              {tickerPaused ? '▶' : '❚❚'}
            </button>
          </header>

          <ul className="featured-clients">
            {FEATURED_RELEASES.map((app) => (
              <li key={app.name} data-reveal>
                <a href={app.url} target="_blank" rel="noreferrer" className="client-logo-link">
                  <img src={app.icon} alt={app.name} />
                  <span>{app.name}</span>
                </a>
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
          <div className="contact-heading-row" data-reveal>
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
                'iOS & SwiftUI · Android & Kotlin · Docker & SQL · ',
                'React & Three.js · Python & FastAPI · Flutter & Dart · ',
                'Wildarion Technologies · Verified Google Play Dev · ',
              ].map((ringText, i) => {
                const r = 166 + i * 82;
                return (
                  <g key={ringText}>
                    <defs>
                      <path id={`contact-orbit-${i}`} d={`M 0 -${r} a ${r} ${r} 0 1 1 0 ${2 * r} a ${r} ${r} 0 1 1 0 -${2 * r}`} />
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
                <img src="./portrait.png" alt="Kaushal Maran character" loading="lazy" />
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
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>

            <nav className="social-links" aria-label="Contact links">
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn">
                in
              </a>
              <a href={PROFILE.github} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub">
                gh
              </a>
              <a href={PROFILE.playStore} target="_blank" rel="noreferrer" aria-label="Google Play" title="Google Play">
                ▶
              </a>
              <a href={PROFILE.appStore} target="_blank" rel="noreferrer" aria-label="App Store" title="App Store">
                
              </a>
              <a href={PROFILE.keyboardEdition} aria-label="KM-61 Edition" title="KM-61 Keyboard Edition (Main)">
                ⌨
              </a>
            </nav>
          </div>

          <div className="footer-colophon">
            <span>
              © {new Date().getFullYear()} {PROFILE.fullName}
            </span>
            <a href={PROFILE.keyboardEdition}>KM—61 Keyboard Edition (Main) ↗</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
