import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RING_CATEGORIES } from '../data/studioData.js';
import { renderCategoryCoverCanvas, renderProjectPosterDataUrl } from '../utils/artwork.js';

export function CategoryRing({ motion }) {
  const mountRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [viewMode, setViewMode] = useState('ring'); // 'ring' | 'gallery'
  const [layoutMode, setLayoutMode] = useState('stream'); // 'stream' | 'strips'
  const [zoomItemIdx, setZoomItemIdx] = useState(null);
  const [cursorPill, setCursorPill] = useState({ visible: false, text: 'VIEW', x: 0, y: 0 });

  const activeCategory = RING_CATEGORIES[activeIdx];
  const posters = useMemo(() => {
    const map = {};
    for (const cat of RING_CATEGORIES) {
      map[cat.id] = cat.items.map((item) => renderProjectPosterDataUrl(item));
    }
    return map;
  }, []);

  const ringApiRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let raf = 0;
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 440);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    camera.position.set(0, 0.25, 10.6);

    const ringGroup = new THREE.Group();
    ringGroup.rotation.x = 0.06;
    scene.add(ringGroup);

    const count = RING_CATEGORIES.length;
    const radius = 3.15;
    const meshes = [];
    const disposables = [];

    const amb = new THREE.AmbientLight(0xffffff, 1.8);
    scene.add(amb);

    RING_CATEGORIES.forEach((cat, idx) => {
      const coverCanvas = renderCategoryCoverCanvas(cat);
      const tex = new THREE.CanvasTexture(coverCanvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      disposables.push(tex);

      const cardW = 2.45;
      const cardH = 2.95;
      const geo = new THREE.PlaneGeometry(cardW, cardH, 16, 16);
      // Slight architectural cylindrical curve
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i);
        const curve = -Math.pow(px / cardW, 2) * 0.18;
        pos.setZ(i, curve);
      }
      geo.computeVertexNormals();
      disposables.push(geo);

      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.98,
        side: THREE.FrontSide,
      });
      disposables.push(mat);

      const angle = (idx / count) * Math.PI * 2;
      const card = new THREE.Mesh(geo, mat);
      card.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
      card.rotation.y = angle;
      card.userData = { index: idx };

      // Matte tinted architectural backplate so side-angled cards never show mirrored text
      const backGeo = new THREE.PlaneGeometry(cardW, cardH, 16, 16);
      const backPos = backGeo.attributes.position;
      for (let i = 0; i < backPos.count; i++) {
        const px = backPos.getX(i);
        backPos.setZ(i, -Math.pow(px / cardW, 2) * 0.18 - 0.015);
      }
      const backMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(cat.tint),
        transparent: true,
        opacity: 0.92,
        side: THREE.BackSide,
      });
      disposables.push(backGeo, backMat);
      card.add(new THREE.Mesh(backGeo, backMat));

      ringGroup.add(card);
      meshes.push(card);
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);

    let targetRot = 0;
    let currentRot = 0;
    let dragging = false;
    let dragStartX = 0;
    let dragDistance = 0;
    let startRot = 0;
    let lastReportIdx = 0;

    ringApiRef.current = {
      focusIndex(idx) {
        const step = (Math.PI * 2) / count;
        const rawTarget = -idx * step;
        // Pick nearest equivalent angle
        const diff = Math.atan2(Math.sin(rawTarget - targetRot), Math.cos(rawTarget - targetRot));
        targetRot += diff;
      },
      step(dir) {
        const step = (Math.PI * 2) / count;
        targetRot -= dir * step;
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
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (dragging) {
        const dx = e.clientX - dragStartX;
        dragDistance = Math.max(dragDistance, Math.abs(dx));
        targetRot = startRot + dx * 0.0065;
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
          setZoomItemIdx(null);
        }
      }
    };

    const onResize = () => {
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 440);
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 13.5 : 10.6;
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
      const t = clock.getElapsedTime();
      if (!dragging && motion) {
        // Gentle idle drift when in ring view
        targetRot += 0.00075;
      }
      currentRot += (targetRot - currentRot) * (motion ? 0.085 : 0.35);
      ringGroup.rotation.y = currentRot;

      meshes.forEach((m, idx) => {
        const angle = (idx / count) * Math.PI * 2 + currentRot;
        const depth = Math.cos(angle);
        const s = 0.88 + Math.max(0, (depth + 1) * 0.5) * 0.16;
        m.scale.setScalar(s);
        m.position.y = motion ? Math.sin(t * 1.1 + idx * 1.8) * 0.06 : 0;
        m.material.opacity = 0.55 + Math.max(0, (depth + 1) * 0.5) * 0.45;
      });

      // Compute closest front card
      let frontIdx = 0;
      let maxZ = -Infinity;
      meshes.forEach((m, idx) => {
        const angle = (idx / count) * Math.PI * 2 + currentRot;
        const z = Math.cos(angle);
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
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose?.());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [motion]);

  useEffect(() => {
    const onKey = (e) => {
      if (zoomItemIdx !== null) {
        if (e.key === 'Escape') setZoomItemIdx(null);
        else if (e.key === 'ArrowRight') {
          setZoomItemIdx((i) => (i + 1) % activeCategory.items.length);
        } else if (e.key === 'ArrowLeft') {
          setZoomItemIdx((i) => (i - 1 + activeCategory.items.length) % activeCategory.items.length);
        }
      } else if (viewMode === 'gallery' && e.key === 'Escape') {
        setViewMode('ring');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [viewMode, zoomItemIdx, activeCategory]);

  const zoomedItem = zoomItemIdx !== null ? activeCategory.items[zoomItemIdx] : null;
  const zoomedPoster = zoomItemIdx !== null ? posters[activeCategory.id]?.[zoomItemIdx] : null;

  return (
    <section
      id="gallery"
      className="ring-stage"
      style={{ '--ring-tint': activeCategory.tint }}
      aria-label="Interactive work categories ring"
    >
      <div className="ring-header-bar">
        <div className="ring-eyebrow">
          <span>SELECTED WORK ARCHIVE</span>
          <strong>
            {String(activeIdx + 1).padStart(2, '0')} / {String(RING_CATEGORIES.length).padStart(2, '0')} — {activeCategory.displayTitle}
          </strong>
        </div>
        <div className="ring-cat-pills" role="tablist" aria-label="Filter work ring categories">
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
      </div>

      {/* 3D Ring Canvas */}
      <div
        ref={mountRef}
        className={`ring-canvas-wrap ${viewMode === 'gallery' ? 'is-dimmed' : ''}`}
        aria-hidden={viewMode === 'gallery'}
      />

      {/* Category Gallery / Strips Drawer */}
      {viewMode === 'gallery' && (
        <div className="ring-gallery-sheet" role="region" aria-label={`${activeCategory.displayTitle} gallery`}>
          <div className="ring-gallery-head">
            <div>
              <span className="eyebrow">{activeCategory.label}</span>
              <h2>{activeCategory.displayTitle}</h2>
              <p>{activeCategory.tagline}</p>
            </div>
            <button
              type="button"
              className="studio-chip-btn"
              onClick={() => {
                setViewMode('ring');
                setZoomItemIdx(null);
              }}
            >
              ← Back to 3D ring
            </button>
          </div>

          <div className={`ring-items-grid ${layoutMode === 'strips' ? 'is-strips' : ''}`}>
            {activeCategory.items.map((item, idx) => (
              <article
                key={item.id}
                className="ring-item-card"
                onClick={() => setZoomItemIdx(idx)}
              >
                <div className="ring-item-thumb">
                  <img src={posters[activeCategory.id][idx]} alt={item.title} loading="lazy" />
                  <span className="ring-zoom-badge">ZOOM ↗</span>
                </div>
                <div className="ring-item-meta">
                  <span className="ring-item-year">{item.year}</span>
                  <h3>{item.title}</h3>
                  <p>{item.subtitle}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Zoomed Item Lightbox */}
      {zoomedItem && (
        <div
          className="ring-zoom-modal"
          role="dialog"
          aria-modal="true"
          aria-label={zoomedItem.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomItemIdx(null);
          }}
        >
          <div className="ring-zoom-dialog">
            <img src={zoomedPoster} alt={zoomedItem.title} className="cat-zoom-image" />
            <div className="build-preview-caption">
              <div>
                <span className="eyebrow">{zoomedItem.role}</span>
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
        </div>
      )}

      {/* Floating Dock Capsule */}
      <div className={`ring-dock ${zoomItemIdx !== null ? 'is-dark' : ''}`} role="region" aria-label="Gallery navigation controls">
        {viewMode === 'gallery' && zoomItemIdx === null && (
          <button
            type="button"
            className="dock-circle dock-back"
            onClick={() => setViewMode('ring')}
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
                  onClick={() =>
                    setZoomItemIdx((i) => (i - 1 + activeCategory.items.length) % activeCategory.items.length)
                  }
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
              onClick={() => setViewMode('gallery')}
              aria-label={`Open ${activeCategory.displayTitle} category`}
            >
              <span className="dock-micro">Category</span>
              <strong className="dock-title">{activeCategory.label}</strong>
            </button>
          )}
        </div>

        {zoomItemIdx !== null ? (
          <button
            type="button"
            className="dock-circle dock-close"
            onClick={() => setZoomItemIdx(null)}
            aria-label="Close zoomed preview"
          >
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
          <button
            type="button"
            className="dock-circle dock-open"
            onClick={() => setViewMode('gallery')}
            aria-label={`View ${activeCategory.displayTitle} works`}
          >
            →
          </button>
        )}
      </div>

      {/* Hover cursor pill */}
      {cursorPill.visible && viewMode === 'ring' && (
        <div
          className="ring-cursor-pill is-visible"
          style={{ left: `${cursorPill.x}px`, top: `${cursorPill.y}px` }}
          aria-hidden="true"
        >
          <span>{cursorPill.text}</span>
        </div>
      )}
    </section>
  );
}
