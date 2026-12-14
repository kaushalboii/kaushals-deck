import { Fragment, useEffect, useRef, useState } from 'react';
import ArrowIcon from './ArrowIcon.jsx';
import Contacts from './Contacts.jsx';
import Footer from './Footer.jsx';
import Label from './Label.jsx';
import ParticleDisintegrate from './ParticleDisintegrate.jsx';
import {
  LABEL_DURATION,
  LABEL_ENTER_DELAY,
  LEAVE_MS,
  ProjectTransitionProvider,
  useProjectTransition,
} from '../context/NavigationContext.jsx';

function BackButton({ onBack }) {
  const { isLeaving, startLeave } = useProjectTransition();
  const disintegrateRef = useRef(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setEntered(true), LABEL_ENTER_DELAY * 1000);
    return () => window.clearTimeout(t);
  }, []);

  const visible = entered && !isLeaving;

  return (
    <button
      type="button"
      className="orbit-project__backShell"
      onClick={() => {
        startLeave();
        window.setTimeout(() => onBack(), LEAVE_MS);
      }}
      onMouseEnter={() => disintegrateRef.current?.disintegrate()}
      style={{
        opacity: visible ? 1 : 0,
        filter: visible ? 'blur(0px)' : 'blur(10px)',
        transition: `opacity ${LABEL_DURATION}s ease-in-out, filter ${LABEL_DURATION}s ease-in-out`,
      }}
    >
      <ParticleDisintegrate
        ref={disintegrateRef}
        direction="right"
        elClassName="orbit-project__linkText t-20"
      >
        <ArrowIcon className="orbit-project__icon" />
        Back to work
      </ParticleDisintegrate>
    </button>
  );
}

function ProjectHeroMedia({ image, video, alt }) {
  const [entered, setEntered] = useState(false);
  const [aspectRatio, setAspectRatio] = useState(16 / 9);
  const videoRef = useRef(null);

  useEffect(() => {
    const t = window.setTimeout(() => setEntered(true), 50);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const el = videoRef.current;
    if (el && el.readyState >= 1 && el.videoWidth && el.videoHeight) {
      setAspectRatio(el.videoWidth / el.videoHeight);
    }
  }, [video]);

  return (
    <div className="orbit-project__heroWrap" style={{ aspectRatio }}>
      {video ? (
        <video
          ref={videoRef}
          className="orbit-project__hero"
          data-entered={entered}
          src={video}
          aria-label={alt}
          autoPlay
          muted
          loop
          playsInline
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            if (v.videoWidth && v.videoHeight) setAspectRatio(v.videoWidth / v.videoHeight);
          }}
        />
      ) : (
        <img
          className="orbit-project__hero"
          data-entered={entered}
          src={image}
          alt={alt}
          onLoad={(e) => {
            const img = e.currentTarget;
            if (img.naturalWidth && img.naturalHeight) {
              setAspectRatio(img.naturalWidth / img.naturalHeight);
            }
          }}
        />
      )}
    </div>
  );
}

function ProjectTagline({ project }) {
  const partnerRef = useRef(null);
  if (!project.tagline) return null;

  return (
    <Label as="p" size={60} anim="split" className="orbit-project__tagline">
      {project.tagline}
      {project.partner && (
        <>
          {' '}
          <a
            href={project.partnerUrl ?? '#'}
            target="_blank"
            rel="noreferrer"
            className="no-anim orbit-project__taglinePartnerLink"
            onMouseEnter={() => partnerRef.current?.disintegrate()}
          >
            <ParticleDisintegrate
              ref={partnerRef}
              direction="right"
              elClassName="orbit-project__linkText t-20"
            >
              {`— with ${project.partner}`}
            </ParticleDisintegrate>
          </a>
        </>
      )}
    </Label>
  );
}

function VisitSiteButton({ href }) {
  const { isLeaving } = useProjectTransition();
  const disintegrateRef = useRef(null);
  const linkRef = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = linkRef.current;
    if (!el) return;
    let rafId = 0;
    let prevScroll = window.scrollY;
    let settled = false;

    const check = () => {
      if (!settled) {
        if (window.scrollY === prevScroll) settled = true;
        else {
          prevScroll = window.scrollY;
          rafId = requestAnimationFrame(check);
          return;
        }
      }
      const rect = el.getBoundingClientRect();
      if (rect.top < 0.9 * window.innerHeight && rect.bottom > 0) {
        setInView(true);
      } else {
        rafId = requestAnimationFrame(check);
      }
    };

    rafId = requestAnimationFrame(check);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const visible = inView && !isLeaving;

  return (
    <a
      ref={linkRef}
      href={href}
      target="_blank"
      rel="noreferrer"
      className="orbit-project__visitShell"
      onMouseEnter={() => disintegrateRef.current?.disintegrate()}
      style={{
        opacity: visible ? 1 : 0,
        filter: visible ? 'blur(0px)' : 'blur(10px)',
        transition: `opacity ${LABEL_DURATION}s ease-in-out, filter ${LABEL_DURATION}s ease-in-out`,
      }}
    >
      <ParticleDisintegrate
        ref={disintegrateRef}
        direction="left"
        elClassName="orbit-project__linkText t-20"
      >
        Visit site
        <ArrowIcon className="orbit-project__icon" mirror />
      </ParticleDisintegrate>
    </a>
  );
}

export default function ProjectPage({ project, onNavigate, onBack }) {
  return (
    <ProjectTransitionProvider>
      <section className="orbit-project__intro">
        <BackButton onBack={onBack} />
        <div className="orbit-project__titleRow">
          <Label as="h1" size={85} anim="blur" delay={0.3} className="orbit-project__title">
            {project.title}
          </Label>
          <Label
            as="p"
            size={20}
            muted
            anim="blur"
            delay={0.4}
            className="orbit-project__meta"
          >
            {[project.year, project.info].filter(Boolean).join(' · ')}
          </Label>
        </div>
      </section>

      <ProjectHeroMedia image={project.image} video={project.video} alt={project.title} />

      <section className="orbit-project__body">
        <div className="orbit-project__credit">
          <ProjectTagline project={project} />
        </div>

        {project.description.map((block, idx) => {
          const lines = block.split('\n');
          return (
            <Label
              key={idx}
              as="p"
              size={30}
              anim="split"
              delay={0}
              className="orbit-project__paragraph"
            >
              {lines.map((line, lIdx) => (
                <Fragment key={lIdx}>
                  {line}
                  {lIdx < lines.length - 1 && (
                    <>
                      <br />
                      <br />
                    </>
                  )}
                </Fragment>
              ))}
            </Label>
          );
        })}

        {project.collaboration && (
          <div className="orbit-project__section orbit-project__collaboration">
            <Label
              as="p"
              size={16}
              muted
              anim="blur"
              className="orbit-project__sectionLabel"
            >
              More about the Collaboration
            </Label>
            <Label as="p" size={30} anim="split" className="orbit-project__paragraph">
              {project.collaboration}
            </Label>
          </div>
        )}

        <div className="orbit-project__section">
          <Label as="p" size={16} muted anim="blur" className="orbit-project__sectionLabel">
            Under the Hood: Technical Stack
          </Label>
          <Label as="p" size={30} anim="split" className="orbit-project__paragraph">
            {project.stackNote}
          </Label>
          <ul className="orbit-project__stackList">
            {project.stack.map((tech) => (
              <li key={tech} className="orbit-project__stackItem t-20">
                {tech}
              </li>
            ))}
          </ul>
          <VisitSiteButton href={project.href} />
        </div>
      </section>

      <div className="orbit-project__contactsWrap">
        <Contacts />
        <Footer onNavigate={onNavigate} />
      </div>
    </ProjectTransitionProvider>
  );
}
