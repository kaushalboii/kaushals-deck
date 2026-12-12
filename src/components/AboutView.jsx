import { useEffect, useRef, useState } from 'react';
import {
  ABOUT_PILLS,
  EXPERIENCE_ROWS,
  PROFILE,
  TOOLKIT_KEYS,
  githubActivity,
} from '../data/atelierData.js';
import { TechIcon } from './TechIcon.jsx';

export function AboutView() {
  const [playing432, setPlaying432] = useState(false);
  const [activeSkill, setActiveSkill] = useState(TOOLKIT_KEYS[0]);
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

  return (
    <main className="pg ab">
      <div className="ab-wrap">
        <div className="ab-col" aria-label="Kaushal workspace scrapbook">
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
              opacity=".42"
            />
            <circle cx="120" cy="210" r="76" fill="url(#abHt2)" opacity=".45" />
          </svg>

          <div
            className="it ab-card ab-portrait-card"
            style={{ left: '22%', top: '4%', width: '56%', '--r': '2.2deg', '--i': 1 }}
            data-cur-label="Chennai · Vellore"
          >
            <span className="ab-tape top-left" aria-hidden="true" />
            <span className="ab-tape top-right" aria-hidden="true" />
            <img src="./portrait.png" alt="Kaushal Maran portrait" />
            <div className="ab-cap">Kaushal Maran · Wildarion</div>
          </div>

          <div
            className="it ab-card ab-shot-left"
            style={{ left: '2%', top: '48%', width: '46%', '--r': '-5deg', '--i': 2 }}
            data-cur-label="macOS Utility"
          >
            <img src="./apps/cleanmac-keyboard-app.jpg" alt="CleanYourMac Keyboard" />
            <div className="ab-cap">CleanYourMac · 19★</div>
          </div>

          <div
            className="it ab-card ab-shot-right"
            style={{ left: '51%', top: '50%', width: '46%', '--r': '4.5deg', '--i': 3 }}
            data-cur-label="Three.js FlipBook"
          >
            <img src="./apps/mydiary-preview.png" alt="MyDiary 3D Memory Shelf" />
            <div className="ab-cap">MyDiary 3D · 2026</div>
          </div>

          <div
            className="it ab-card ab-shot-bottom"
            style={{ left: '23%', top: '80%', width: '54%', '--r': '-2deg', '--i': 4 }}
            data-cur-label="9 Live Play Apps"
          >
            <img src="./apps/constitution-screen-1.jpg" alt="Constitution of India Android app" />
            <div className="ab-cap">Google Play Legal Suite · 9 Apps</div>
          </div>
        </div>

        <div className="ab-tx">
          <h1>
            Hi, I’m Kaushal <span className="cn">{PROFILE.handle}</span>
          </h1>
          <p>
            I’m a mobile and full-stack software architect completing my B.Tech in Information Technology at{' '}
            <b>SIMATS Engineering College</b> (8.1 CGPA) and leading engineering at{' '}
            <a href={PROFILE.wildarion} target="_blank" rel="noopener noreferrer">
              Wildarion Technologies
            </a>
            .
          </p>
          <p>
            Across the Apple App Store, Google Play Store, and GitHub, I focus on responsive native interfaces and
            deterministic local systems—whether locking hardware input via Swift CGEventTap, indexing entire Indian
            statutes offline with SQLite FTS5, or sculpting real-time 3D web environments.
          </p>

          <div className="ab-pills">
            {ABOUT_PILLS.map((pill) => (
              <span key={pill}>{pill}</span>
            ))}
          </div>

          <h2 className="ab-subhead">Experience & Releases</h2>
          <div className="ab-exp">
            {EXPERIENCE_ROWS.map((row) => (
              <div key={row.company} className="ab-exp-row">
                <div>
                  {row.url ? (
                    <a href={row.url} target="_blank" rel="noopener noreferrer">
                      <b>{row.company}</b>
                    </a>
                  ) : (
                    <b>{row.company}</b>
                  )}
                  <span>{row.role}</span>
                </div>
                <time>{row.period}</time>
              </div>
            ))}
          </div>

          <div className="ab-gh-strip">
            <div className="ab-gh-meta">
              <span className="ab-live-dot" aria-hidden="true" />
              <strong>{githubActivity?.totalContributions?.toLocaleString() || '4,700+'}</strong> contributions synced ·{' '}
              <strong>{githubActivity?.publicRepos || 62}</strong> public repos ·{' '}
              <strong>{githubActivity?.longestStreak || 42}d</strong> best streak
            </div>
            <button
              type="button"
              className={`ab-synth-btn ${playing432 ? 'on' : ''}`}
              onClick={toggleAmbient432}
            >
              {playing432 ? '❚❚ Pause 432 Hz Synth' : '▶ Play ZenLife 432 Hz Focus'}
            </button>
          </div>
        </div>
      </div>

      <section className="ab-stack-wrap" aria-label="Full technology toolkit">
        <div className="ab-stack-head">
          <h2>
            <code>kaushal@github ~ $ ./skills.sh</code>
          </h2>
          <p>
            Active focus: <b>{activeSkill.name}</b> — {activeSkill.group}
          </p>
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
