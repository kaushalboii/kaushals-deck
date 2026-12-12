import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/voyageData.js';

const CLOUDS = [
  { key: 'c1', cx: 760, cy: 102, scale: 0.88, strokeW: 2.95, dropW: 2.73 },
  { key: 'c2', cx: 1140, cy: 72, scale: 0.6, strokeW: 4.33, dropW: 4.0 },
  { key: 'c3', cx: 1340, cy: 120, scale: 0.72, strokeW: 3.61, dropW: 3.33 },
  { key: 'c4', cx: 80, cy: 176, scale: 0.48, strokeW: 5.42, dropW: 5.0 },
];

const DROPS = [
  { d: '0.00s', x: -30 },
  { d: '0.37s', x: -14 },
  { d: '0.74s', x: 2 },
  { d: '0.21s', x: 18 },
  { d: '0.58s', x: 32 },
  { d: '0.05s', x: -22 },
  { d: '0.42s', x: 10 },
];

const ARCH_CENTERS = [-473, -283, -93, 97, 287, 477, 667, 857, 1047, 1237, 1427, 1617, 1807];

const TRAIN_CARS = [
  { x: 0, clipId: 'cb0', windows: [[21, 26], [67, 26], [113, 26]], door: null },
  { x: 172, clipId: 'cb1', windows: [[199, 44], [261, 44]], door: null },
  { x: 344, clipId: 'cb2', windows: [[365, 24], [409, 24]], door: 464 },
  { x: 516, clipId: 'cb3', windows: [[537, 26], [583, 26], [629, 26]], door: null },
  { x: 688, clipId: 'cb4', windows: [[707, 44], [769, 20], [807, 20]], door: null },
  { x: 860, clipId: 'cb5', windows: [[887, 44], [949, 44]], door: null },
  { x: 1032, clipId: 'cb6', windows: [[1053, 24], [1097, 24]], door: 1152 },
  { x: 1204, clipId: 'cb7', windows: [[1223, 44], [1285, 20], [1323, 20]], door: null },
];

const iconMaskStyle = (file) => ({
  '--m': `url("${new URL(`./voyage/icons/${file}`, typeof document !== 'undefined' ? document.baseURI : 'https://kaushalboii.github.io/kaushals-deck/voyage/').href}")`,
});

export function VoyageFooter({ id = 'contact' }) {
  const footerRef = useRef(null);
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    const f = footerRef.current;
    if (!f) return undefined;

    const art = f.querySelector('.ft-art');
    const updateScale = () => {
      if (!art) return;
      const m = art.getScreenCTM();
      if (m && m.a) {
        f.style.setProperty('--k', m.a.toFixed(4));
        f.style.setProperty('--tk', (m.a * 0.576).toFixed(4));
      }
    };
    updateScale();
    const ro = window.ResizeObserver ? new ResizeObserver(updateScale) : null;
    if (ro && art) ro.observe(art);
    window.addEventListener('load', updateScale);

    const clouds = [...f.querySelectorAll('.cm')].map((el) => ({ el, x: 0, y: 0, tx: 0, ty: 0 }));
    let mx = -1e4;
    let my = -1e4;
    let running = false;
    let rafId = 0;

    const tick = () => {
      let busy = false;
      let best = null;
      let bestDist = 1e9;
      clouds.forEach((c) => {
        const r = c.el.getBoundingClientRect();
        c.cx = r.left + r.width / 2 - c.x;
        c.cy = r.top + r.height / 2 - c.y;
        c.R = Math.min(r.width, r.height) * 0.75 + 10;
        const d = Math.hypot(mx - c.cx, my - c.cy);
        if (d < c.R && d < bestDist) {
          bestDist = d;
          best = c;
        }
      });
      clouds.forEach((c) => {
        c.tx = c === best ? (mx - c.cx) * 0.6 : 0;
        c.ty = c === best ? (my - c.cy) * 0.6 : 0;
        c.x += (c.tx - c.x) * 0.12;
        c.y += (c.ty - c.y) * 0.12;
        c.el.style.transform = `translate(${c.x.toFixed(2)}px,${c.y.toFixed(2)}px)`;
        if (Math.abs(c.tx - c.x) > 0.2 || Math.abs(c.ty - c.y) > 0.2) busy = true;
      });
      if (busy) rafId = requestAnimationFrame(tick);
      else running = false;
    };

    const kick = () => {
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      kick();
    };
    const onLeave = () => {
      mx = -1e4;
      my = -1e4;
      kick();
    };

    f.addEventListener('mousemove', onMove);
    f.addEventListener('mouseleave', onLeave);

    let rainTimer = 0;
    const onCloudClick = () => {
      f.classList.add('rain');
      clearTimeout(rainTimer);
      f.classList.remove('rain-out');
      rainTimer = setTimeout(() => {
        f.classList.add('rain-out');
        f.classList.remove('rain');
        rainTimer = setTimeout(() => f.classList.remove('rain-out'), 1900);
      }, 3000);
    };
    const cloudEls = [...f.querySelectorAll('.ft-cl')];
    cloudEls.forEach((c) => c.addEventListener('click', onCloudClick));

    const tr = f.querySelector('.ft-train');
    const getPuffAnims = () => [...f.querySelectorAll('.pf,.pfi')].flatMap((e) => e.getAnimations());
    let boostLevel = 0;
    let boostTimer = 0;
    const onTrainClick = () => {
      boostLevel = Math.min(boostLevel + 1, 6);
      f.style.setProperty('--bs', (1 + boostLevel * 0.3).toFixed(2));
      getPuffAnims().forEach((a) => a.updatePlaybackRate(1 + boostLevel * 0.7));
      clearTimeout(boostTimer);
      boostTimer = setTimeout(() => {
        boostLevel = 0;
        f.style.setProperty('--bs', 1);
        getPuffAnims().forEach((a) => a.updatePlaybackRate(1));
      }, 2400);
    };
    if (tr) tr.addEventListener('click', onTrainClick);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(rainTimer);
      clearTimeout(boostTimer);
      ro?.disconnect();
      window.removeEventListener('load', updateScale);
      f.removeEventListener('mousemove', onMove);
      f.removeEventListener('mouseleave', onLeave);
      cloudEls.forEach((c) => c.removeEventListener('click', onCloudClick));
      if (tr) tr.removeEventListener('click', onTrainClick);
    };
  }, []);

  const handleCopy = (e, key, value) => {
    e.preventDefault();
    const fallback = () => {
      const x = document.createElement('textarea');
      x.value = value;
      x.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(x);
      x.select();
      try {
        document.execCommand('copy');
      } catch (_) {}
      x.remove();
    };
    try {
      navigator.clipboard.writeText(value).catch(fallback);
    } catch (_) {
      fallback();
    }
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? '' : prev));
    }, 1600);
  };

  return (
    <footer className="ft" id={id} ref={footerRef}>
      <div className="ft-c">
        <h3 className="ft-h">Thanks for stopping by, let’s keep in touch!</h3>
        <div className="ft-l">
          <a
            href={`mailto:${PROFILE.email}`}
            className={`cp ${copiedKey === 'email' ? 'done' : ''}`}
            data-copy={PROFILE.email}
            aria-label="Copy email"
            onClick={(e) => handleCopy(e, 'email', PROFILE.email)}
          >
            <i className="ft-ic" style={iconMaskStyle('ic-mail.png')} />
            {PROFILE.email}
          </a>
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="ft-badge-dot" aria-hidden="true">⌘</span>
            GitHub (@kaushalboii)
            <svg className="ft-ar" viewBox="0 0 12 12" aria-hidden="true">
              <path
                d="M3.5 8.5l5-5M4.5 3.5h4v4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
          <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">
            <i className="ft-ic" style={iconMaskStyle('ic-linkedin.png')} />
            LinkedIn
            <svg className="ft-ar" viewBox="0 0 12 12" aria-hidden="true">
              <path
                d="M3.5 8.5l5-5M4.5 3.5h4v4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
          <a href={PROFILE.playStore} target="_blank" rel="noopener noreferrer">
            <i className="ft-ic" style={iconMaskStyle('ic-phone.png')} />
            Google Play (9+ Apps)
            <svg className="ft-ar" viewBox="0 0 12 12" aria-hidden="true">
              <path
                d="M3.5 8.5l5-5M4.5 3.5h4v4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
          <a href={PROFILE.cvPdf} download="Kaushal-Maran-M-CV.pdf" target="_blank" rel="noopener noreferrer">
            CV / Resume (PDF) ↓
          </a>
        </div>
      </div>

      <div className="ft-stage">
        <svg className="ft-art" viewBox="0 -6 1440 355" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs>
            <pattern id="dt" width="4" height="4" patternUnits="userSpaceOnUse">
              <rect width="4" height="4" fill="#fcfcfb" />
              <circle cx="1" cy="1" r=".7" fill="#a8a7a1" />
              <circle cx="3" cy="3" r=".7" fill="#a8a7a1" />
            </pattern>
            <pattern id="dt2" width="5" height="5" patternUnits="userSpaceOnUse">
              <rect width="5" height="5" fill="#fcfcfb" />
              <circle cx="1.2" cy="1.2" r=".7" fill="#a8a7a1" />
              <circle cx="3.7" cy="3.7" r=".7" fill="#a8a7a1" />
            </pattern>
            <filter id="pencil" x="-2%" y="-5%" width="104%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="1.1" result="d" />
              <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="9" result="g" />
              <feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -.55 1.12" result="gm" />
              <feComposite in="d" in2="gm" operator="in" result="ln" />
              <feFlood floodColor="#fcfcfb" />
              <feComposite in2="SourceAlpha" operator="in" result="pp" />
              <feMerge>
                <feMergeNode in="pp" />
                <feMergeNode in="ln" />
              </feMerge>
            </filter>
            <filter id="pencil2" x="-1%" y="-8%" width="102%" height="116%">
              <feGaussianBlur in="SourceGraphic" stdDeviation=".45" result="b" />
              <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="7" result="n" />
              <feDisplacementMap in="b" in2="n" scale="2.4" result="d" />
              <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="3" result="g" />
              <feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1 1.25" result="gm" />
              <feComposite in="d" in2="gm" operator="in" result="ln" />
              <feFlood floodColor="#fcfcfb" />
              <feComposite in2="SourceAlpha" operator="in" result="pp" />
              <feMerge>
                <feMergeNode in="pp" />
                <feMergeNode in="ln" />
              </feMerge>
            </filter>
            <pattern id="dtc" width="4" height="4" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r=".7" fill="#a8a7a1" />
              <circle cx="3" cy="3" r=".7" fill="#a8a7a1" />
            </pattern>
            <clipPath id="cc">
              <path d="M-46 14a16 16 0 0 1 6-26a24 24 0 0 1 40-12a20 20 0 0 1 34 10a15 15 0 0 1 8 28z" />
            </clipPath>
            <clipPath id="sc">
              <circle r="23" />
            </clipPath>
          </defs>
          <g fill="none" stroke="#a3a29c" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" filter="url(#pencil)">
            <g transform="translate(720 250) scale(.8) translate(-720 -250)">
              <path
                d="M-420 266H1860V379H-420ZM-473.0 379V360A68 68 0 0 1 -337.0 360V379ZM-283.0 379V360A68 68 0 0 1 -147.0 360V379ZM-93.0 379V360A68 68 0 0 1 43.0 360V379ZM97.0 379V360A68 68 0 0 1 233.0 360V379ZM287.0 379V360A68 68 0 0 1 423.0 360V379ZM477.0 379V360A68 68 0 0 1 613.0 360V379ZM667.0 379V360A68 68 0 0 1 803.0 360V379ZM857.0 379V360A68 68 0 0 1 993.0 360V379ZM1047.0 379V360A68 68 0 0 1 1183.0 360V379ZM1237.0 379V360A68 68 0 0 1 1373.0 360V379ZM1427.0 379V360A68 68 0 0 1 1563.0 360V379ZM1617.0 379V360A68 68 0 0 1 1753.0 360V379ZM1807.0 379V360A68 68 0 0 1 1943.0 360V379Z"
                fill="url(#dt2)"
                fillRule="evenodd"
                stroke="none"
              />
              {ARCH_CENTERS.map((cx) => (
                <path key={cx} d={`M${cx}.0 379V360A68 68 0 0 1 ${cx + 136}.0 360V379`} />
              ))}
              <path d="M-420 250H1860V266H-420Z" fill="#fcfcfb" />
              <line x1="-420" y1="258" x2="1860" y2="258" strokeWidth="1.6" />
            </g>
          </g>
        </svg>

        {CLOUDS.map((cl) => (
          <svg
            key={cl.key}
            className={`ft-ov ft-cv ${cl.key}`}
            viewBox="0 -6 1440 355"
            preserveAspectRatio="xMidYMax slice"
            aria-hidden="true"
          >
            <g fill="none" stroke="#a3a29c" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <g filter="url(#pencil)">
                <g className={`ft-cl ${cl.key}`}>
                  <g className="cm" data-cx={cl.cx} data-cy={cl.cy}>
                    <g transform={`translate(${cl.cx} ${cl.cy}) scale(${cl.scale})`}>
                      <g className="rn">
                        {DROPS.map((dr, idx) => (
                          <line
                            key={idx}
                            className="drop"
                            style={{ '--d': dr.d }}
                            x1={dr.x}
                            y1="20"
                            x2={dr.x - 3}
                            y2="30"
                            strokeWidth={cl.dropW}
                          />
                        ))}
                      </g>
                      <path d="M-46 14a16 16 0 0 1 6-26a24 24 0 0 1 40-12a20 20 0 0 1 34 10a15 15 0 0 1 8 28z" fill="#fcfcfb" stroke="none" />
                      <g clipPath="url(#cc)" stroke="none">
                        <path d="M-50 2 Q0 12 50 0 V20 H-50Z" fill="url(#dt)" />
                      </g>
                      <path
                        d="M-46 14a16 16 0 0 1 6-26a24 24 0 0 1 40-12a20 20 0 0 1 34 10a15 15 0 0 1 8 28z"
                        strokeWidth={cl.strokeW}
                      />
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </svg>
        ))}

        <svg className="ft-ov" viewBox="0 -6 1440 355" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <g fill="none" stroke="#a3a29c" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <g className="ft-sun" transform="translate(960 60) scale(.84)">
              <circle r="50" fill="transparent" stroke="none" className="hit" />
              <g className="rw">
                <g className="ft-rays">
                  <line x1="32.0" y1="0.0" x2="44.0" y2="0.0" />
                  <line x1="22.6" y1="22.6" x2="31.1" y2="31.1" />
                  <line x1="0.0" y1="32.0" x2="0.0" y2="44.0" />
                  <line x1="-22.6" y1="22.6" x2="-31.1" y2="31.1" />
                  <line x1="-32.0" y1="0.0" x2="-44.0" y2="0.0" />
                  <line x1="-22.6" y1="-22.6" x2="-31.1" y2="-31.1" />
                  <line x1="0.0" y1="-32.0" x2="0.0" y2="-44.0" />
                  <line x1="22.6" y1="-22.6" x2="31.1" y2="-31.1" />
                </g>
              </g>
              <g className="sb" filter="url(#pencil)">
                <circle r="46" fill="none" stroke="none" />
                <circle r="23" fill="#fcfcfb" />
                <circle className="sy" r="23" fill="#fbe9a2" stroke="none" />
                <g clipPath="url(#sc)" stroke="none">
                  <circle cx="18" cy="12" r="28" fill="url(#dtc)" />
                </g>
                <circle r="23" />
              </g>
            </g>
          </g>
        </svg>

        <div className="ft-mv ft-train" style={{ '--tl': 1748 }}>
          <div className="ft-bob">
            <svg className="ft-ov" viewBox="0 -6 1440 355" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
              <g transform="translate(720 250) scale(.8) translate(-720 -250)">
                <g transform="translate(0 250) scale(.72)">
                  <g filter="url(#pencil2)" fill="none" stroke="#8e8d88" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M-102 -76 V-96 H-54 V-76" fill="#fcfcfb" />
                    <path d="M-108 -100 H-48 V-95 H-108Z" fill="url(#dt)" />
                    <path d="M-85 -91H-71A3 3 0 0 1 -68 -88V-83A3 3 0 0 1 -71 -80H-85A3 3 0 0 1 -88 -83V-88A3 3 0 0 1 -85 -91Z" fill="#fcfcfb" />
                    <clipPath id="cbc">
                      <path d="M-132 -76H-18A6 6 0 0 1 -12 -70V-20A6 6 0 0 1 -18 -14H-132A6 6 0 0 1 -138 -20V-70A6 6 0 0 1 -132 -76Z" />
                    </clipPath>
                    <path d="M-132 -76H-18A6 6 0 0 1 -12 -70V-20A6 6 0 0 1 -18 -14H-132A6 6 0 0 1 -138 -20V-70A6 6 0 0 1 -132 -76Z" fill="#fcfcfb" stroke="none" />
                    <g clipPath="url(#cbc)" stroke="none">
                      <rect x="-138" y="-80" width="126" height="12" fill="url(#dt)" />
                      <rect x="-138" y="-30" width="126" height="16" fill="url(#dt)" />
                    </g>
                    <line x1="-138" y1="-68" x2="-12" y2="-68" />
                    <line x1="-138" y1="-30" x2="-12" y2="-30" />
                    <path d="M-113 -60H-83A5 5 0 0 1 -78 -55V-45A5 5 0 0 1 -83 -40H-113A5 5 0 0 1 -118 -45V-55A5 5 0 0 1 -113 -60Z" fill="#fcfcfb" />
                    <circle cx="-48" cy="-50" r="9" fill="#fcfcfb" />
                    <path d="M-132 -76H-18A6 6 0 0 1 -12 -70V-20A6 6 0 0 1 -18 -14H-132A6 6 0 0 1 -138 -20V-70A6 6 0 0 1 -132 -76Z" />
                    <path d="M-160 -14 H-8 V-10 H-160Z" fill="url(#dt)" />
                    <path d="M-158 -14 V-44 H-138 M-158 -30 H-138 M-149 -14 V-44" strokeWidth="2.2" />
                    <circle cx="-144" cy="-52" r="4.5" fill="#fbe9a2" />
                    {[-116, -96, -54, -34].map((wx) => (
                      <g key={wx} transform={`translate(${wx} -5)`}>
                        <circle r="7" fill="#fcfcfb" />
                        <circle r="2.2" fill="url(#dt)" />
                      </g>
                    ))}

                    {TRAIN_CARS.map((car) => {
                      const cx = car.x;
                      const bodyD = `M${cx} -18 V-68 Q${cx} -80 ${cx + 12} -81 Q${cx + 80}.0 -86 ${cx + 148} -81 Q${cx + 160} -80 ${cx + 160} -68 V-18 Q${cx + 160} -14 ${cx + 156} -14 H${cx + 4} Q${cx} -14 ${cx} -18Z`;
                      return (
                        <g key={car.clipId}>
                          <clipPath id={car.clipId}>
                            <path d={bodyD} />
                          </clipPath>
                          <path d={bodyD} fill="#fcfcfb" stroke="none" />
                          <g clipPath={`url(#${car.clipId})`} stroke="none">
                            <rect x={cx} y="-90" width="160" height="22" fill="url(#dt)" />
                            <rect x={cx} y="-30" width="160" height="16" fill="url(#dt)" />
                          </g>
                          <line x1={cx} y1="-68" x2={cx + 160} y2="-68" />
                          <line x1={cx} y1="-30" x2={cx + 160} y2="-30" />
                          {car.windows.map(([wx, ww], idx) => (
                            <path
                              key={idx}
                              d={`M${wx} -60H${wx + ww}A5 5 0 0 1 ${wx + ww + 5} -55V-45A5 5 0 0 1 ${wx + ww} -40H${wx}A5 5 0 0 1 ${wx - 5} -45V-55A5 5 0 0 1 ${wx} -60Z`}
                              fill="#fcfcfb"
                            />
                          ))}
                          {car.door != null && (
                            <>
                              <path
                                d={`M${car.door} -62H${car.door + 18}A4 4 0 0 1 ${car.door + 22} -58V-20A4 4 0 0 1 ${car.door + 18} -16H${car.door}A4 4 0 0 1 ${car.door - 4} -20V-58A4 4 0 0 1 ${car.door} -62Z`}
                                fill="#fcfcfb"
                              />
                              <circle cx={car.door + 17} cy="-38" r="1.6" fill="#8e8d88" stroke="none" />
                            </>
                          )}
                          <path d={bodyD} />
                          <path d={`M${cx - 4} -14 H${cx + 164} V-10 H${cx - 4}Z`} fill="url(#dt)" />
                          {[cx + 24, cx + 44, cx + 116, cx + 136].map((wx) => (
                            <g key={wx} transform={`translate(${wx} -5)`}>
                              <circle r="7" fill="#fcfcfb" />
                              <circle r="2.2" fill="url(#dt)" />
                            </g>
                          ))}
                        </g>
                      );
                    })}

                    {[-13, 159, 331, 503, 675, 847, 1019, 1191, 1363].map((hx) => (
                      <path key={hx} d={`M${hx} -22 H${hx + 14}`} />
                    ))}

                    <path d="M1370 -94 H1446 V-88 H1370Z" fill="url(#dt)" />
                    <path d="M1380 -88H1436A4 4 0 0 1 1440 -84V-16A4 4 0 0 1 1436 -12H1380A4 4 0 0 1 1376 -16V-84A4 4 0 0 1 1380 -88Z" fill="#fcfcfb" />
                    <path d="M1389 -78H1401A3 3 0 0 1 1404 -75V-63A3 3 0 0 1 1401 -60H1389A3 3 0 0 1 1386 -63V-75A3 3 0 0 1 1389 -78Z" fill="#fcfcfb" />
                    <path d="M1415 -78H1427A3 3 0 0 1 1430 -75V-63A3 3 0 0 1 1427 -60H1415A3 3 0 0 1 1412 -63V-75A3 3 0 0 1 1415 -78Z" fill="#fcfcfb" />
                    <path d="M1440 -66 H1532 A22 24 0 0 1 1554 -42 V-30 H1440Z" fill="#fcfcfb" />
                    <path d="M1440 -30 H1554 V-14 H1440Z" fill="url(#dt)" />
                    <line x1="1472" y1="-66" x2="1472" y2="-30" />
                    <line x1="1526" y1="-66" x2="1526" y2="-30" />
                    <path d="M1480 -66 A10 10 0 0 1 1500 -66" fill="url(#dt)" />
                    <path d="M1508 -66 V-84 H1504 V-94 H1528 V-84 H1524 V-66" fill="#fcfcfb" />
                    <path d="M1504 -94 H1528 V-90 H1504Z" fill="url(#dt)" />
                    <path d="M1540 -64 V-74 H1548 V-62" fill="#fcfcfb" />
                    <path d="M1532 -58 l6 9 M1539 -60 l6 9" strokeWidth="1.6" />
                    <path d="M1554 -14 V-26 L1580 -4 H1548Z" fill="url(#dt)" />
                    <path d="M1560 -18 v12 M1568 -12 v6" strokeWidth="1.5" />
                    <line x1="1370" y1="-12" x2="1554" y2="-12" />
                    <g transform="translate(1402 -12)">
                      <circle r="12" fill="#fcfcfb" />
                      <circle r="3.6" fill="url(#dt)" />
                    </g>
                    {[1462, 1492, 1522].map((wx) => (
                      <g key={wx} transform={`translate(${wx} -10)`}>
                        <circle r="10" fill="#fcfcfb" />
                        <circle r="3.0" fill="url(#dt)" />
                      </g>
                    ))}
                    <g transform="translate(1546 -5)">
                      <circle r="6" fill="#fcfcfb" />
                      <circle r="2.2" fill="url(#dt)" />
                    </g>
                  </g>
                </g>
              </g>
            </svg>

            <svg className="ft-ov" viewBox="0 -6 1440 355" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
              <g transform="translate(720 250) scale(.8) translate(-720 -250)">
                <g transform="translate(0 250) scale(.72)">
                  <g fill="none" stroke="#8e8d88" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                    <g transform="translate(1516 -98)">
                      <g className="stm">
                        <clipPath id="pfc">
                          <path d="M-34 2a14 14 0 0 1 10-18a18 18 0 0 1 30-8a16 16 0 0 1 26 6a13 13 0 0 1 6 20a12 12 0 0 1-16 10a15 15 0 0 1-22 2a14 14 0 0 1-22-2a11 11 0 0 1-12-10z" />
                        </clipPath>
                        {['0.00s', '-1.10s', '-2.20s', '-3.30s'].map((delay) => (
                          <g key={delay} className="pf" style={{ '--d': delay }}>
                            <g className="pfi">
                              <path
                                d="M-34 2a14 14 0 0 1 10-18a18 18 0 0 1 30-8a16 16 0 0 1 26 6a13 13 0 0 1 6 20a12 12 0 0 1-16 10a15 15 0 0 1-22 2a14 14 0 0 1-22-2a11 11 0 0 1-12-10z"
                                fill="#fcfcfb"
                                stroke="none"
                              />
                              <g clipPath="url(#pfc)" stroke="none">
                                <path d="M-44 4 Q0 16 40 2 V30 H-44Z" fill="url(#dt)" />
                              </g>
                              <path
                                d="M-34 2a14 14 0 0 1 10-18a18 18 0 0 1 30-8a16 16 0 0 1 26 6a13 13 0 0 1 6 20a12 12 0 0 1-16 10a15 15 0 0 1-22 2a14 14 0 0 1-22-2a11 11 0 0 1-12-10z"
                                strokeWidth="3"
                              />
                            </g>
                          </g>
                        ))}
                      </g>
                    </g>
                    <g transform="translate(1402 -12)">
                      <g className="wh">
                        <line x1="0" y1="0" x2="8.40" y2="0.00" strokeWidth="1.6" />
                        <line x1="0" y1="0" x2="4.20" y2="7.27" strokeWidth="1.6" />
                        <line x1="0" y1="0" x2="-4.20" y2="7.27" strokeWidth="1.6" />
                        <line x1="0" y1="0" x2="-8.40" y2="0.00" strokeWidth="1.6" />
                        <line x1="0" y1="0" x2="-4.20" y2="-7.27" strokeWidth="1.6" />
                        <line x1="0" y1="0" x2="4.20" y2="-7.27" strokeWidth="1.6" />
                      </g>
                      <circle r="3.6" fill="url(#dt)" />
                    </g>
                    {[1462, 1492, 1522].map((wx) => (
                      <g key={wx} transform={`translate(${wx} -10)`}>
                        <g className="wh">
                          <line x1="0" y1="0" x2="7.00" y2="0.00" strokeWidth="1.6" />
                          <line x1="0" y1="0" x2="3.50" y2="6.06" strokeWidth="1.6" />
                          <line x1="0" y1="0" x2="-3.50" y2="6.06" strokeWidth="1.6" />
                          <line x1="0" y1="0" x2="-7.00" y2="0.00" strokeWidth="1.6" />
                          <line x1="0" y1="0" x2="-3.50" y2="-6.06" strokeWidth="1.6" />
                          <line x1="0" y1="0" x2="3.50" y2="-6.06" strokeWidth="1.6" />
                        </g>
                        <circle r="3.0" fill="url(#dt)" />
                      </g>
                    ))}
                    <line x1="1462" y1="-6" x2="1522" y2="-6" className="rod" strokeWidth="2.2" />
                  </g>
                </g>
              </g>
            </svg>
          </div>
        </div>
      </div>
    </footer>
  );
}
