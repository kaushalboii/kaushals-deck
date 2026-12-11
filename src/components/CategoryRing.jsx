import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RING_CATEGORIES } from '../data/studioData.js';
import { renderCategoryCoverCanvas } from '../utils/artwork.js';

const PORTAL_LETTERS = ['P', 'O', 'R', 'T', 'F', 'O', 'L', 'I', 'O'];

export function CategoryRing({ motion }) {
  const sectionRef = useRef(null);
  const mountRef = useRef(null);
  const streamScrollRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [viewMode, setViewMode] = useState('ring'); // 'ring' | 'gallery'
  const [layoutMode, setLayoutMode] = useState('stream'); // 'stream' | 'strips'
  const [stripActiveIdx, setStripActiveIdx] = useState(0);
  const [zoomItemIdx, setZoomItemIdx] = useState(null);
  const [cursorPill, setCursorPill] = useState({ visible: false, text: 'VIEW', x: 0, y: 0 });

  const activeCategory = RING_CATEGORIES[activeIdx];
  const isExpanded = viewMode === 'gallery' || zoomItemIdx !== null;
  const ringApiRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    const section = sectionRef.current;
    if (!container || !section) return;

    let raf = 0;
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 440);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 80);
    camera.position.set(0, 0.18, 9.6);

    const ringGroup = new THREE.Group();
    const basePitch = 0.055;
    ringGroup.rotation.x = basePitch;
    ringGroup.position.y = 0.14;
    scene.add(ringGroup);

    const reflectGroup = new THREE.Group();
    reflectGroup.rotation.x = -basePitch;
    reflectGroup.scale.y = -1;
    reflectGroup.position.y = -2.38;
    scene.add(reflectGroup);

    const count = RING_CATEGORIES.length;
    const radius = 2.42;
    const arcLen = 1.56;
    const heightCyl = 2.24;
    const meshes = [];
    const disposables = [];

    scene.add(new THREE.AmbientLight(0xffffff, 1.9));

    const outerGeo = new THREE.CylinderGeometry(radius, radius, heightCyl, 56, 4, true, -arcLen * 0.5, arcLen);
    const innerGeo = new THREE.CylinderGeometry(radius - 0.04, radius - 0.04, heightCyl, 56, 4, true, -arcLen * 0.5, arcLen);
    disposables.push(outerGeo, innerGeo);

    RING_CATEGORIES.forEach((cat, idx) => {
      let tex = null;
      const coverCanvas = renderCategoryCoverCanvas(cat, () => {
        if (tex) tex.needsUpdate = true;
      });
      tex = new THREE.CanvasTexture(coverCanvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      disposables.push(tex);

      const slice = new THREE.Group();
      const angle = (idx / count) * Math.PI * 2;
      slice.rotation.y = angle;

      const outerMat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.96,
        side: THREE.FrontSide,
      });
      const innerMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(cat.tint),
        transparent: true,
        opacity: 0.55,
        side: THREE.BackSide,
      });
      disposables.push(outerMat, innerMat);

      const outerMesh = new THREE.Mesh(outerGeo, outerMat);
      outerMesh.userData = { index: idx };
      const innerMesh = new THREE.Mesh(innerGeo, innerMat);
      slice.add(innerMesh, outerMesh);

      ringGroup.add(slice);
      meshes.push(outerMesh);

      const refSlice = new THREE.Group();
      refSlice.rotation.y = angle;
      const refMat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        side: THREE.FrontSide,
      });
      disposables.push(refMat);
      refSlice.add(new THREE.Mesh(outerGeo, refMat));
      reflectGroup.add(refSlice);
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);

    let targetRot = motion ? -1.25 : -0.34;
    let currentRot = targetRot;
    let entranceStarted = !motion;
    let entranceT = motion ? 0 : 1;
    let parallaxX = 0;
    let parallaxY = 0;
    let targetPx = 0;
    let targetPy = 0;

    let dragging = false;
    let dragStartX = 0;
    let dragDistance = 0;
    let startRot = 0;
    let lastReportIdx = 0;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !entranceStarted) {
          entranceStarted = true;
          targetRot = -0.34;
        }
      },
      { threshold: 0.18 }
    );
    obs.observe(section);

    ringApiRef.current = {
      focusIndex(idx) {
        entranceStarted = true;
        entranceT = 1;
        const step = (Math.PI * 2) / count;
        const rawTarget = -idx * step;
        const diff = Math.atan2(Math.sin(rawTarget - targetRot), Math.cos(rawTarget - targetRot));
        targetRot += diff;
      },
    };

    const onPointerDown = (e) => {
      dragging = true;
      dragStartX = e.clientX;
      dragDistance = 0;
      startRot = targetRot;
      container.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!dragging && (e.clientY < rect.top || e.clientY > rect.bottom || e.clientX < rect.left || e.clientX > rect.right)) {
        setCursorPill((p) => (p.visible ? { ...p, visible: false } : p));
        return;
      }
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointer.x = nx;
      pointer.y = ny;

      targetPx = Math.max(-1, Math.min(1, nx));
      targetPy = Math.max(-1, Math.min(1, ny));
      section.style.setProperty('--px', targetPx.toFixed(3));
      section.style.setProperty('--py', targetPy.toFixed(3));

      if (dragging) {
        const dx = e.clientX - dragStartX;
        dragDistance = Math.max(dragDistance, Math.abs(dx));
        targetRot = startRot + dx * 0.0068;
      }

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(meshes, false);
      if (hits.length > 0 && !dragging) {
        setCursorPill({ visible: true, text: 'VIEW', x: e.clientX, y: e.clientY });
        container.style.cursor = 'pointer';
      } else {
        setCursorPill((p) => (p.visible ? { ...p, visible: false } : p));
        container.style.cursor = dragging ? 'grabbing' : 'grab';
      }
    };

    const onPointerUp = (e) => {
      if (!dragging) return;
      dragging = false;
      container.releasePointerCapture?.(e.pointerId);
      if (dragDistance < 8) {
        const rect = container.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(meshes, false);
        if (hits.length > 0) {
          const hitIdx = hits[0].object.userData.index;
          setActiveIdx(hitIdx);
          ringApiRef.current?.focusIndex(hitIdx);
          setViewMode('gallery');
          setStripActiveIdx(0);
          setZoomItemIdx(null);
        }
      }
    };

    const onResize = () => {
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 440);
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 12.6 : 9.6;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    onResize();

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    const tick = () => {
      const dt = Math.min(0.05, clock.getDelta());
      if (entranceStarted && entranceT < 1) {
        entranceT = Math.min(1, entranceT + dt * 0.9);
      }
      const easeOut = 1 - Math.pow(1 - entranceT, 3);
      const scaleVal = motion ? 0.72 + easeOut * 0.28 : 1;
      const entryPitch = motion ? 0.36 * (1 - easeOut) : 0;

      if (!dragging && motion && entranceT > 0.65) {
        targetRot += 0.00085;
      }
      currentRot += (targetRot - currentRot) * (motion ? 0.085 : 0.35);

      parallaxX += (targetPx - parallaxX) * 0.06;
      parallaxY += (targetPy - parallaxY) * 0.06;

      ringGroup.scale.setScalar(scaleVal);
      reflectGroup.scale.set(scaleVal, -scaleVal, scaleVal);
      ringGroup.rotation.y = currentRot + parallaxX * 0.06;
      ringGroup.rotation.x = basePitch + entryPitch - parallaxY * 0.03;
      reflectGroup.rotation.y = currentRot + parallaxX * 0.06;
      camera.position.x = parallaxX * 0.22;
      camera.position.y = 0.18 + parallaxY * 0.1;
      camera.lookAt(0, 0, 0);

      let frontIdx = 0;
      let maxZ = -Infinity;
      meshes.forEach((_, idx) => {
        const z = Math.cos((idx / count) * Math.PI * 2 + currentRot);
        if (z > maxZ) {
          maxZ = z;
          frontIdx = idx;
        }
      });
      if (frontIdx !== lastReportIdx) {
        lastReportIdx = frontIdx;
        setActiveIdx(frontIdx);
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose?.());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [motion]);

  // Lock background document scrolling whenever fullscreen gallery or curtain zoom is expanded
  useEffect(() => {
    if (!isExpanded) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isExpanded]);

  useEffect(() => {
    const onKey = (e) => {
      if (zoomItemIdx !== null) {
        if (e.key === 'Escape') setZoomItemIdx(null);
        else if (e.key === 'ArrowRight') setZoomItemIdx((i) => (i + 1) % activeCategory.items.length);
        else if (e.key === 'ArrowLeft')
          setZoomItemIdx((i) => (i - 1 + activeCategory.items.length) % activeCategory.items.length);
      } else if (viewMode === 'gallery' && e.key === 'Escape') {
        setViewMode('ring');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [viewMode, zoomItemIdx, activeCategory]);

  const handleStreamScroll = () => {
    const el = streamScrollRef.current;
    if (!el) return;
    const p = Math.min(1, Math.max(0, el.scrollTop / 320));
    el.style.setProperty('--scroll-p', p.toFixed(3));
  };

  const openCategory = () => {
    setViewMode('gallery');
    setStripActiveIdx(0);
    setZoomItemIdx(null);
    setCursorPill((p) => (p.visible ? { ...p, visible: false } : p));
  };

  const zoomedItem = zoomItemIdx !== null ? activeCategory.items[zoomItemIdx] : null;
  const activeStripItem = activeCategory.items[stripActiveIdx] || activeCategory.items[0];

  return (
    <section
      ref={sectionRef}
      id="gallery"
      className={`gallery-section ring-stage ${isExpanded ? 'is-expanded' : ''}`}
      style={{ '--ring-tint': activeCategory.tint }}
      aria-label="Interactive curved portfolio gallery"
    >
      {/* Reserve slot height so page never jumps when stage switches to position:fixed fullscreen */}
      {isExpanded && <div className="gallery-placeholder" aria-hidden="true" />}

      <div
        className={`gallery-stage-frame ${isExpanded ? 'is-expanded' : ''}`}
        role={isExpanded ? 'dialog' : undefined}
        aria-modal={isExpanded || undefined}
        aria-label={isExpanded ? `${activeCategory.displayTitle} project gallery` : undefined}
      >
        <div className={`gallery-top-caption ${zoomItemIdx !== null ? 'is-dark' : ''}`}>
          {isExpanded ? (
            <>
              <span className="gallery-cat-breadcrumb">{activeCategory.label} / Project gallery</span>
              <span className="gallery-stage-hint">
                {zoomedItem
                  ? `${zoomedItem.year} · ${zoomedItem.title}`
                  : `${activeCategory.label} · ${activeCategory.items.length} works`}
              </span>
            </>
          ) : (
            <p className="gallery-photographer-line">
              <a href="#about" className="gallery-bio-link">
                Kaushal Maran
              </a>{' '}
              is a Mobile &amp; Systems Developer.
            </p>
          )}
        </div>

        <h2 className="gallery-monument" aria-hidden="true">
          {PORTAL_LETTERS.map((ch, i) => (
            <span key={`${ch}-${i}`}>{ch}</span>
          ))}
        </h2>

        {!isExpanded && (
          <div className="ring-pills-float" role="tablist" aria-label="Filter work ring categories">
            {RING_CATEGORIES.map((cat, idx) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIdx}
                className={`ring-cat-pill ${idx === activeIdx ? 'is-active' : ''}`}
                onClick={() => {
                  setActiveIdx(idx);
                  ringApiRef.current?.focusIndex(idx);
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>
        )}

        <div
          ref={mountRef}
          className={`ring-canvas-wrap ${isExpanded ? 'is-dimmed' : ''}`}
          aria-hidden={isExpanded}
        />

        {/* Fullscreen Category Layer (Stream or Accordion Strips matching Ring.css) */}
        {viewMode === 'gallery' && (
          <div className={`cat-gallery-layer is-ready ${zoomItemIdx !== null ? 'is-under-zoom' : ''}`}>
            {layoutMode === 'stream' ? (
              <div ref={streamScrollRef} className="cat-stream-scroll" onScroll={handleStreamScroll}>
                <header className="cat-stream-hero">
                  <span className="eyebrow">{activeCategory.label} · 0{activeIdx + 1}</span>
                  <h3>{activeCategory.displayTitle}</h3>
                  <p>{activeCategory.tagline}</p>
                </header>

                <div className="cat-stream-list">
                  {activeCategory.items.map((item, idx) => (
                    <article
                      key={item.id}
                      className="cat-stream-card"
                      style={{ '--card-i': idx }}
                    >
                      <button
                        type="button"
                        className="cat-stream-media"
                        onClick={() => setZoomItemIdx(idx)}
                        aria-label={`Inspect ${item.title}`}
                      >
                        <div className="cat-stream-frame">
                          <img src={item.image} alt={item.title} />
                        </div>
                      </button>

                      <div className="cat-stream-meta">
                        <div className="cat-stream-meta-left">
                          <span className="mono">{String(idx + 1).padStart(2, '0')}</span>
                          <div>
                            <h4>{item.title}</h4>
                            <p>{item.subtitle}</p>
                          </div>
                        </div>

                        <div className="cat-stream-actions">
                          {item.links[0] && (
                            <a href={item.links[0].url} target="_blank" rel="noreferrer" className="cat-inline-btn">
                              {item.links[0].label} ↗
                            </a>
                          )}
                          <button type="button" className="cat-inline-btn is-primary" onClick={() => setZoomItemIdx(idx)}>
                            Inspect ↗
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ) : (
              <div className="cat-strips-stage" role="group" aria-label={`${activeCategory.label} strip view`}>
                <div className="cat-strips-track">
                  {activeCategory.items.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`cat-strip-slice ${stripActiveIdx === idx ? 'is-active' : ''}`}
                      onMouseEnter={() => setStripActiveIdx(idx)}
                      onFocus={() => setStripActiveIdx(idx)}
                      onClick={() => setZoomItemIdx(idx)}
                      aria-label={`Inspect ${item.title}`}
                    >
                      <img src={item.image} alt={item.title} />
                      <span className="cat-strip-index">{String(idx + 1).padStart(2, '0')}</span>
                    </button>
                  ))}
                </div>
                <div className="cat-strips-footer" aria-live="polite">
                  <span className="mono">
                    {String(stripActiveIdx + 1).padStart(2, '0')} / {String(activeCategory.items.length).padStart(2, '0')}
                  </span>
                  <strong>{activeStripItem?.title}</strong>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Fullscreen Curved Dark Curtain Zoom Layer */}
        <div
          className={`cat-zoom-layer ${zoomItemIdx !== null && zoomedItem ? 'is-open' : ''}`}
          aria-hidden={zoomItemIdx === null}
        >
          <div className="cat-zoom-curtain" onClick={() => setZoomItemIdx(null)} />
          {zoomItemIdx !== null && zoomedItem && (
            <>
              <div className="cat-zoom-progress" aria-hidden="true">
                <span style={{ transform: `scaleX(${(zoomItemIdx + 1) / activeCategory.items.length})` }} />
              </div>
              <div className="cat-zoom-content">
                <div className="cat-zoom-media-wrap" onClick={() => setZoomItemIdx(null)}>
                  <img src={zoomedItem.image} alt={zoomedItem.title} className="cat-zoom-image" />
                </div>
                <div className="cat-zoom-info">
                  <div className="cat-zoom-copy">
                    <span className="cat-zoom-eyebrow">{zoomedItem.role}</span>
                    <strong>{zoomedItem.title}</strong>
                    <p>{zoomedItem.summary}</p>
                    <div className="zoom-badges">
                      {zoomedItem.badges.map((b) => (
                        <span key={b}>{b}</span>
                      ))}
                    </div>
                  </div>
                  <div className="zoom-actions">
                    {zoomedItem.links.map((lnk) => (
                      <a key={lnk.label} href={lnk.url} target="_blank" rel="noreferrer">
                        {lnk.label} ↗
                      </a>
                    ))}
                    <button type="button" onClick={() => setZoomItemIdx(null)}>
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Bottom Floating Dock Capsule */}
        <div className={`ring-dock ${zoomItemIdx !== null ? 'is-dark' : ''}`} role="region" aria-label="Gallery navigation controls">
          {viewMode === 'gallery' && zoomItemIdx === null && (
            <button
              type="button"
              className="dock-circle dock-back"
              onClick={() => {
                setViewMode('ring');
                setZoomItemIdx(null);
              }}
              aria-label="Back to 3D ring"
            >
              ←
            </button>
          )}

          <div className="dock-capsule">
            <span className="dock-thumb" style={{ background: activeCategory.tint }} />
            {zoomItemIdx !== null ? (
              <>
                <div className="dock-label-group">
                  <span className="dock-micro">{activeCategory.label}</span>
                  <strong className="dock-title">
                    {zoomItemIdx + 1} — {activeCategory.items.length}
                  </strong>
                </div>
                <div className="dock-step-group">
                  <button
                    type="button"
                    className="dock-step-btn"
                    aria-label="Previous item"
                    onClick={() => setZoomItemIdx((i) => (i - 1 + activeCategory.items.length) % activeCategory.items.length)}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    className="dock-step-btn"
                    aria-label="Next item"
                    onClick={() => setZoomItemIdx((i) => (i + 1) % activeCategory.items.length)}
                  >
                    →
                  </button>
                </div>
              </>
            ) : viewMode === 'gallery' ? (
              <div className="dock-label-group">
                <span className="dock-micro">{activeCategory.label}</span>
                <strong className="dock-title">{layoutMode === 'stream' ? 'GALLERY' : 'STRIPS'}</strong>
              </div>
            ) : (
              <button
                type="button"
                className="dock-label-btn"
                onClick={openCategory}
                aria-label={`Open ${activeCategory.displayTitle} category`}
              >
                <span className="dock-micro">Category</span>
                <strong className="dock-title">{activeCategory.label}</strong>
              </button>
            )}
          </div>

          {zoomItemIdx !== null ? (
            <button type="button" className="dock-circle dock-close" onClick={() => setZoomItemIdx(null)} aria-label="Close zoomed preview">
              ✕
            </button>
          ) : viewMode === 'gallery' ? (
            <button
              type="button"
              className="dock-circle dock-layout"
              onClick={() => setLayoutMode((m) => (m === 'stream' ? 'strips' : 'stream'))}
              aria-label={layoutMode === 'stream' ? 'Switch to horizontal strips' : 'Switch to gallery grid'}
            >
              {layoutMode === 'stream' ? '▤' : '⊞'}
            </button>
          ) : (
            <button type="button" className="dock-circle dock-open" onClick={openCategory} aria-label={`View ${activeCategory.displayTitle} works`}>
              →
            </button>
          )}
        </div>

        {cursorPill.visible && !isExpanded && (
          <div className="ring-cursor-pill is-visible" style={{ left: `${cursorPill.x}px`, top: `${cursorPill.y}px` }} aria-hidden="true">
            <span>{cursorPill.text}</span>
          </div>
        )}
      </div>
    </section>
  );
}
