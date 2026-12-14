import { useRef, useState } from 'react';
import ParticleDisintegrate from './ParticleDisintegrate.jsx';
import { PROFILE } from '../data/projects.js';
import {
  getHashPath,
  LEAVE_MS,
  useOptionalProjectTransition,
} from '../context/NavigationContext.jsx';

function Monogram({ children, onNavigate }) {
  const projectTransition = useOptionalProjectTransition();
  const [hovered, setHovered] = useState(false);
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const timerRef = useRef(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  return (
    <a
      href="#/"
      className="orbit-monogram__wrap"
      data-hovered={hovered}
      onClick={(e) => {
        e.preventDefault();
        const path = getHashPath();
        if (path === '/') return;
        if (projectTransition) {
          window.__homeLinkLeaving = true;
          projectTransition.startLeave();
          window.setTimeout(() => onNavigate('/'), LEAVE_MS);
        } else {
          onNavigate('/');
        }
      }}
      onMouseEnter={() => {
        setHovered(true);
        clearTimer();
        setTooltipVisible(true);
        timerRef.current = window.setTimeout(() => setTooltipVisible(false), 3000);
      }}
      onMouseLeave={() => {
        setHovered(false);
        clearTimer();
        setTooltipVisible(false);
      }}
    >
      <span className="orbit-monogram__tooltip t-20" data-visible={tooltipVisible}>
        hey there!
      </span>
      <svg viewBox="0 0 686 850" aria-hidden="true" className="orbit-monogram__svg">
        <g className="orbit-monogram__swirl">
          <path d="M128,120 H240 V392 L476,120 H614 L344,418 L628,730 H482 L240,462 V730 H128 Z" />
        </g>
        <g className="orbit-monogram__mark">
          <path
            className="orbit-monogram__markPath"
            d="M420,545 C420,475 478,420 546,420 C614,420 668,475 668,545 C668,615 614,670 546,670 C478,670 420,615 420,545 Z"
          />
          <circle cx="544" cy="182" r="84.5" className="orbit-monogram__markCircle" />
        </g>
      </svg>
      {children}
    </a>
  );
}

export default function Footer({ onNavigate }) {
  const cookieDisintegrateRef = useRef(null);

  return (
    <footer className="orbit-footer">
      <Monogram onNavigate={onNavigate}>
        <p className="orbit-footer__line t-16">{PROFILE.copyright}</p>
      </Monogram>
      <a
        href="#/cookie-policy"
        className="orbit-footer__link"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('/cookie-policy');
        }}
        onMouseEnter={() => cookieDisintegrateRef.current?.disintegrate()}
      >
        <ParticleDisintegrate
          ref={cookieDisintegrateRef}
          direction="left"
          elClassName="orbit-footer__line t-16"
        >
          This website doesn’t use cookies. Wanna know more?
        </ParticleDisintegrate>
      </a>
    </footer>
  );
}
