import { useEffect, useState } from 'react';
import { WorkCardPreview } from './WorkCardPreview.jsx';

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'problem', label: 'Problem' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'decisions', label: 'Key decisions' },
  { id: 'reflection', label: 'Reflection' },
];

export function CaseStudyView({ project, onBack }) {
  const [activeSec, setActiveSec] = useState('overview');
  const [progress, setProgress] = useState(0);
  const [kpiCounts, setKpiCounts] = useState([]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setProgress(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) setActiveSec(en.target.id);
        });
      },
      { rootMargin: '-25% 0px -55% 0px' }
    );
    els.forEach((el) => io.observe(el));

    // Animate KPI counters cleanly when mounted
    const targetKpis = project.caseStudy?.kpis || [];
    setKpiCounts(targetKpis.map(() => 0));
    const t0 = performance.now();
    let rafId = 0;
    const step = (now) => {
      const u = Math.min(1, (now - t0) / 850);
      const ease = 1 - Math.pow(1 - u, 3);
      setKpiCounts(targetKpis.map((k) => Math.round(Number(k.value) * ease)));
      if (u < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
    };
  }, [project.id]);

  const scrollToSec = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const cs = project.caseStudy;

  return (
    <div className="cs-root">
      <div className="prog" style={{ transform: `scaleX(${progress.toFixed(4)})` }} />
      <div className="wrap">
        <aside className="side">
          <a
            className="back"
            href="#work"
            onClick={(e) => {
              e.preventDefault();
              onBack();
            }}
          >
            <span>←</span> Back
          </a>
          <div className="idt">
            <img decoding="async" src={project.icon} alt={project.title} />
            <b>{project.title}</b>
          </div>
          <p className="oneliner">{project.oneliner}</p>
          <div className="toc" role="navigation" aria-label="Sections">
            {SECTIONS.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className={activeSec === sec.id ? 'on' : ''}
                onClick={(e) => scrollToSec(e, sec.id)}
              >
                <span>{sec.label}</span>
              </a>
            ))}
          </div>
        </aside>

        <main className="main">
          <div className="cs-hero rise">
            <WorkCardPreview project={project} />
          </div>

          <h1 className="title inline-serif rise">
            <i>{project.title}</i> <span>{project.subtitle}</span>
          </h1>

          <div className="tags rise">
            {project.tags.map((tg) => (
              <span key={tg}>{tg}</span>
            ))}
          </div>

          <dl className="meta rise">
            <div>
              <dt>Role</dt>
              <dd>{project.meta.role}</dd>
            </div>
            <div>
              <dt>Scope</dt>
              <dd>{project.meta.team}</dd>
            </div>
            <div>
              <dt>Timeline</dt>
              <dd>{project.meta.duration}</dd>
            </div>
            <div>
              <dt>Toolkit</dt>
              <dd>{project.meta.toolkit}</dd>
            </div>
          </dl>

          {project.links?.length > 0 && (
            <div className="cs-ext-links rise">
              {project.links.map((lk) => (
                <a key={lk.url} href={lk.url} target="_blank" rel="noopener noreferrer" className="cs-btn">
                  {lk.label} ↗
                </a>
              ))}
            </div>
          )}

          {cs && (
            <>
              <section id="overview" className="sec">
                <span className="pill">Overview</span>
                <p className="bd big">
                  <mark className="hl on">{cs.overviewLead}</mark>
                </p>
                <div className="impact">
                  <div className="kpis">
                    {cs.kpis.map((k, idx) => (
                      <div key={k.label} className="kpi">
                        <div className="kv">
                          <b>
                            {kpiCounts[idx] ?? k.value}
                            {k.suffix}
                          </b>
                        </div>
                        <span>{k.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section id="problem" className="sec">
                <span className="pill">Problem</span>
                <h2 className="lead">{cs.problemTitle}</h2>
                <p className="bd">{cs.problemBody}</p>
              </section>

              <section id="architecture" className="sec">
                <span className="pill">Architecture</span>
                <p className="bd">{cs.architectureNote}</p>
                {project.secondaryImages?.length > 0 && (
                  <div className="cs-phone-strip">
                    {project.secondaryImages.map((src, i) => (
                      <div key={src} className="cs-phone-frame">
                        <img src={src} alt={`${project.title} preview ${i + 1}`} loading="lazy" />
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section id="decisions" className="sec">
                <span className="pill">Key decisions</span>
                <div className="cs-decisions">
                  {cs.decisions.map((dec) => (
                    <article key={dec.tag} className="cs-dec-card">
                      <span className="cs-dec-tag">{dec.tag}</span>
                      <h3>{dec.heading}</h3>
                      <p>{dec.body}</p>
                    </article>
                  ))}
                </div>
              </section>

              <section id="reflection" className="sec">
                <span className="pill">Reflection</span>
                <p className="bd big">{cs.reflection}</p>
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
