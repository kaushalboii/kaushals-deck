import { useEffect } from 'react';
import { EXPERIENCE_ROWS, PROFILE, RESUME_HIGHLIGHTS } from '../data/atelierData.js';

export function ResumeModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="res-modal atelier-modal" role="dialog" aria-modal="true" aria-label="Kaushal Maran Resume">
      <div className="res-bg" onClick={onClose} />
      <div className="res-sheet">
        <div className="res-top">
          <div>
            <h2>{PROFILE.fullName}</h2>
            <p>
              {PROFILE.role} · {PROFILE.location}
            </p>
          </div>
          <div className="res-actions">
            <button type="button" className="res-print" onClick={() => window.print()}>
              Print / Save PDF
            </button>
            <button type="button" className="res-close" onClick={onClose} aria-label="Close resume">
              ✕
            </button>
          </div>
        </div>

        <div className="res-links">
          <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
          <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">
            github.com/kaushalboii ↗
          </a>
          <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn ↗
          </a>
          <a href={PROFILE.playStore} target="_blank" rel="noopener noreferrer">
            Google Play (9 Apps) ↗
          </a>
          <a href={PROFILE.wildarion} target="_blank" rel="noopener noreferrer">
            Wildarion ↗
          </a>
          <a href={PROFILE.wildarionV2} target="_blank" rel="noopener noreferrer">
            Wildarion v2 ↗
          </a>
        </div>

        <div className="res-sec">
          <h3>Experience &amp; Education</h3>
          {EXPERIENCE_ROWS.map((row) => (
            <div key={row.company} className="res-row">
              <div>
                <b>{row.company}</b> — <span>{row.role}</span>
              </div>
              <time>{row.period}</time>
            </div>
          ))}
        </div>

        {RESUME_HIGHLIGHTS.map((blk) => (
          <div key={blk.heading} className="res-sec">
            <h3>{blk.heading}</h3>
            <ul>
              {blk.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
