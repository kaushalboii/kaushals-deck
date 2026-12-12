import { useEffect } from 'react';
import { EXPERIENCE_ROWS, PROFILE, RESUME_HIGHLIGHTS } from '../data/voyageData.js';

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
    <div className="res-modal voyage-modal" role="dialog" aria-modal="true" aria-label="Kaushal Maran Resume">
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
            <a
              className="res-download"
              href={PROFILE.cvPdf}
              download="Kaushal-Maran-M-CV.pdf"
              target="_blank"
              rel="noopener noreferrer"
            >
              Download CV ↓
            </a>
            <button type="button" className="res-print" onClick={() => window.print()}>
              Print
            </button>
            <button type="button" className="res-close" onClick={onClose} aria-label="Close resume">
              ✕
            </button>
          </div>
        </div>

        <div className="res-links">
          <a href={`tel:${PROFILE.phone.replace(/[^+\d]/g, '')}`}>{PROFILE.phone}</a>
          <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
          <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">
            github.com/kaushalboii ↗
          </a>
          <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn ↗
          </a>
          <a href={PROFILE.playStore} target="_blank" rel="noopener noreferrer">
            Google Play ↗
          </a>
          <a href={PROFILE.wildarion} target="_blank" rel="noopener noreferrer">
            Wildarion ↗
          </a>
          <a href={PROFILE.wildarionV2} target="_blank" rel="noopener noreferrer">
            Wildarion v2 ↗
          </a>
        </div>

        <div className="res-sec">
          <h3>Experience &amp; Certifications</h3>
          {EXPERIENCE_ROWS.map((row) => (
            <div key={row.company} className="res-row">
              <div>
                {row.url ? (
                  <a href={row.url} target="_blank" rel="noopener noreferrer">
                    <b>{row.company}</b>
                  </a>
                ) : (
                  <b>{row.company}</b>
                )}{' '}
                — <span>{row.role}</span>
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
