import { useEffect, useRef, useState } from 'react';
import {
  ABOUT_PILLS,
  EXPERIENCE_ROWS,
  PHOTO_DIARY_ITEMS,
  PROFILE,
  TOOLKIT_KEYS,
  githubActivity,
} from '../data/atelierData.js';
import { TechIcon } from './TechIcon.jsx';

export function AboutView() {
  const [playing432, setPlaying432] = useState(false);
  const [activeSkill, setActiveSkill] = useState(TOOLKIT_KEYS[0]);
  const [stickerPop, setStickerPop] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    return () => {
      if (audioRef.current) {
        try {
          audioRef.current.stop();
        } catch (_) {}
      }
    };
  }, []);

  const toggleAmbient432 = () => {
    window.azObj && window.azObj('click');
    if (playing432 && audioRef.current) {
      audioRef.current.stop();
      audioRef.current = null;
      setPlaying432(false);
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC();
      const g = ac.createGain();
      g.gain.setValueAtTime(0.001, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.06, ac.currentTime + 0.7);
      const o1 = ac.createOscillator();
      const o2 = ac.createOscillator();
      o1.type = 'sine';
      o2.type = 'triangle';
      o1.frequency.value = 432;
      o2.frequency.value = 216;
      const g2 = ac.createGain();
      g2.gain.value = 0.25;
      o1.connect(g);
      o2.connect(g2);
      g2.connect(g);
      g.connect(ac.destination);
      o1.start();
      o2.start();
      audioRef.current = {
        stop() {
          try {
            o1.stop();
            o2.stop();
            ac.close();
          } catch (_) {}
        },
      };
      setPlaying432(true);
    } catch (_) {
      setPlaying432(false);
    }
  };

  const scrollToSection = (id) => {
    window.azObj && window.azObj('u_paper');
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="pg ab">
      <div className="ab-wrap">
        <div className="ab-col" id="abCol" aria-label="Kaushal workspace scrapbook">
          <img decoding="async" className="it bgp" src="./voyage/ab/bg_stripe.webp" alt="" style={{ left: '4%', top: '5%', width: '42%', '--r': '-2deg', '--i': 0 }} />
          <img decoding="async" className="it bgp" src="./voyage/ab/bg_white.webp" alt="" style={{ left: '10%', top: '25%', width: '33%', '--r': '1deg', '--i': 1 }} />
          <img decoding="async" className="it bgp" src="./voyage/ab/bg_photo.webp" alt="" style={{ left: '27%', top: '11%', width: '63%', '--r': '2deg', '--i': 1 }} />
          <img decoding="async" className="it bgp" src="./voyage/ab/bg_yellow.webp" alt="" style={{ left: '67%', top: '2%', width: '30%', '--r': '6deg', '--i': 2 }} />
          <img decoding="async" className="it bgp" src="./voyage/ab/bg_green.webp" alt="" style={{ left: '0%', top: '58%', width: '36%', '--r': '-4deg', '--i': 2 }} />
          <img decoding="async" className="it bgp" src="./voyage/ab/bg_wood.webp" alt="" style={{ left: '13%', top: '87%', width: '74%', '--r': '-1deg', '--i': 3 }} />

          <svg className="ab-svg back" viewBox="0 0 600 700" aria-hidden="true">
            <defs>
              <pattern id="abHt" width="7" height="7" patternUnits="userSpaceOnUse">
                <circle cx="3.5" cy="3.5" r="1.9" fill="#8f8f8a" />
              </pattern>
              <pattern id="abHt2" width="6" height="6" patternUnits="userSpaceOnUse">
                <circle cx="3" cy="3" r="1.5" fill="#a6cc86" />
              </pattern>
            </defs>
            <path
              d="M481.0,412.3 L499.6,516.9 L603.5,539.1 L509.7,589.1 L520.8,694.8 L444.2,621.1 L347.1,664.2 L393.6,568.6 L322.6,489.6 L427.8,504.3Z"
              fill="url(#abHt)"
              opacity=".9"
            />
            <circle cx="120" cy="210" r="70" fill="url(#abHt2)" opacity=".85" />
          </svg>

          <span
            className="it ob"
            data-cur-label="App diary"
            style={{ left: '1%', top: '6%', width: '28%', '--r': '-8deg', '--i': 2 }}
            onClick={() => scrollToSection('abDiary')}
          >
            <img decoding="async" className="bw" src="./voyage/ab/o_roses.webp" alt="" draggable="false" />
            <img decoding="async" className="cl" src="./voyage/ab/o_roses_c.webp" alt="" draggable="false" />
          </span>

          <span
            className="it ob"
            data-cur-label={playing432 ? 'Pause 432 Hz ♫' : 'Play 432 Hz ♫'}
            style={{ left: '71%', top: '15%', width: '24%', '--r': '12deg', '--i': 3 }}
            onClick={toggleAmbient432}
          >
            <img decoding="async" className="bw" src="./voyage/ab/o_phones.webp" alt="" draggable="false" />
            <img decoding="async" className="cl" src="./voyage/ab/o_phones_c.webp" alt="" draggable="false" />
          </span>

          <span
            className="it ob"
            data-cur-label="App diary"
            style={{ left: '5%', top: '25%', width: '23%', '--r': '-7deg', '--i': 4 }}
            onClick={() => scrollToSection('abDiary')}
          >
            <img decoding="async" className="bw" src="./voyage/ab/o_camera.webp" alt="" draggable="false" />
            <img decoding="async" className="cl" src="./voyage/ab/o_camera_c.webp" alt="" draggable="false" />
          </span>

          <span
            className="it ob"
            data-cur-label="./skills.sh"
            style={{ left: '4%', top: '64%', width: '22%', '--r': '-10deg', '--i': 5 }}
            onClick={() => scrollToSection('abSkills')}
          >
            <img decoding="async" className="bw" src="./voyage/ab/o_crayon.webp" alt="" draggable="false" />
            <img decoding="async" className="cl" src="./voyage/ab/o_crayon_c.webp" alt="" draggable="false" />
          </span>

          <span
            className="it ob"
            data-cur-label="./skills.sh"
            style={{ left: '1%', top: '73%', width: '30%', '--r': '-12deg', '--i': 6 }}
            onClick={() => scrollToSection('abSkills')}
          >
            <img decoding="async" className="bw" src="./voyage/ab/o_wc.webp" alt="" draggable="false" />
            <img decoding="async" className="cl" src="./voyage/ab/o_wc_c.webp" alt="" draggable="false" />
          </span>

          <span
            className="it ob"
            data-cur-label="Take a sip"
            style={{ left: '75%', top: '45%', width: '22%', '--r': '7deg', '--i': 5 }}
            onClick={() => window.azObj && window.azObj('mug')}
          >
            <img decoding="async" className="bw" src="./voyage/ab/o_tea.webp" alt="" draggable="false" />
            <img decoding="async" className="cl" src="./voyage/ab/o_tea_c.webp" alt="" draggable="false" />
          </span>

          <img decoding="async" className="it tape" src="./voyage/ab/tape_c.webp" alt="" style={{ left: '10%', top: '3.5%', width: '13%', '--r': '-22deg', '--i': 7 }} />
          <img decoding="async" className="it tape" src="./voyage/ab/tape_d.webp" alt="" style={{ left: '84%', top: '0.5%', width: '10%', '--r': '28deg', '--i': 7 }} />

          <div
            className={`ab-portrait-sticker ${stickerPop ? 'is-pop' : ''}`}
            data-cur-label="Kaushal Maran"
            onClick={() => {
              window.azObj && window.azObj('click');
              setStickerPop((v) => !v);
            }}
          >
            <img decoding="async" src="./portrait.png" alt="Kaushal Maran cutout" draggable="false" />
          </div>
        </div>

        <div className="ab-tx">
          <div className="ab-txi">
            <h1 className="ab-tape">
              <img src="./voyage/ab/tape_long.webp" alt="" />
              <span>Hi, I’m Kaushal</span>
            </h1>

            <p>
              I’m a mobile and full-stack software architect completing my B.Tech in Information Technology at{' '}
              <b>SIMATS Engineering College</b> (8.1 CGPA) and leading engineering at{' '}
              <a href={PROFILE.wildarion} target="_blank" rel="noopener noreferrer">
                Wildarion Technologies
              </a>{' '}
              (<a href={PROFILE.wildarionV2} target="_blank" rel="noopener noreferrer">Studio v2</a>).
            </p>
            <p>
              Across the Apple App Store, Google Play Store, and GitHub, I focus on tactile native interfaces and
              deterministic local software—from Swift <code>CGEventTap</code> system utilities and{' '}
              <code>432 Hz</code> audio synthesis to offline SQLite FTS5 indexing and Three.js environments.
            </p>

            <div className="ab-pills">
              {ABOUT_PILLS.map((pill) => (
                <span key={pill}>{pill}</span>
              ))}
            </div>

            <div className="ab-exp">
              <h2>Experience</h2>
              {EXPERIENCE_ROWS.map((row) => (
                <div key={row.company} className="ab-row">
                  <span className="co">
                    {row.url ? (
                      <a href={row.url} target="_blank" rel="noopener noreferrer">
                        {row.company}
                      </a>
                    ) : (
                      row.company
                    )}
                  </span>
                  <span className="ro">{row.role}</span>
                  <span className="yr">{row.period}</span>
                </div>
              ))}
            </div>

            <div className="ab-gh-strip">
              <div className="ab-gh-meta">
                <span className="ab-live-dot" aria-hidden="true" />
                <strong>{githubActivity?.totalContributions?.toLocaleString() || '4,700+'}</strong> contributions ·{' '}
                <strong>{githubActivity?.publicRepos || 62}</strong> public repos ·{' '}
                <strong>{githubActivity?.longestStreak || 42}d</strong> best streak
              </div>
              <button
                type="button"
                className={`ab-synth-btn ${playing432 ? 'on' : ''}`}
                onClick={toggleAmbient432}
              >
                {playing432 ? '❚❚ Pause 432 Hz' : '▶ Play 432 Hz Focus'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Film / Screenshot Strip matching mobile & desktop true ratios */}
      <section className="ab-diary-sec" id="abDiary" aria-label="Released app & web gallery">
        <div className="ab-diary-head">
          <h2>Shipped App &amp; Web Diary</h2>
          <span>Native mobile &amp; desktop screen ratios preserved</span>
        </div>
        <div className="ab-diary-rail">
          {PHOTO_DIARY_ITEMS.map((item) => (
            <figure key={item.src} className={`ab-diary-frame kind-${item.kind}`}>
              <img src={item.src} alt={item.label} loading="lazy" />
              <figcaption>{item.label}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="ab-stack-wrap" id="abSkills" aria-label="Full technology toolkit">
        <div className="ab-stack-head">
          <h2>
            <code>kaushal@github ~ $ ./skills.sh</code>
          </h2>
          <p>
            Active focus: <b>{activeSkill.name}</b> — {activeSkill.group}
          </p>
        </div>
        <div className="ab-skillicons-banner">
          <img
            src="https://skillicons.dev/icons?i=swift,apple,kotlin,androidstudio,flutter,dart,python,ts,js,html,css,c,cpp,cs,java,react,nextjs,threejs,tailwind,nodejs,express,fastapi,postgres,mysql,mongodb,redis,firebase,docker,bash,git,github,figma,blender&theme=dark&perline=11"
            alt="Kaushal's 33 Tech Stack Icons — Swift, Apple, Kotlin, Android Studio, Flutter, Dart, Python, TypeScript, JavaScript, HTML, CSS, C, C++, C#, Java, React, Next.js, Three.js, Tailwind, Node.js, Express, FastAPI, PostgreSQL, MySQL, MongoDB, Redis, Firebase, Docker, Bash, Git, GitHub, Figma, Blender"
            loading="eager"
          />
        </div>
        <div className="ab-stack-grid">
          {TOOLKIT_KEYS.map((tool) => (
            <button
              key={tool.id}
              type="button"
              className={`ab-skill-chip ${activeSkill.id === tool.id ? 'is-active' : ''}`}
              style={{ '--chip-tint': tool.color }}
              onMouseEnter={() => setActiveSkill(tool)}
              onClick={() => setActiveSkill(tool)}
            >
              <TechIcon id={tool.id} size={18} />
              <span>{tool.name}</span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
