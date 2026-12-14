import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { getHashPath, useExit } from '../context/NavigationContext.jsx';

const PLANE_ASPECT = 1280 / 720;
const PLANE_OVERSCAN_PCT = -(50 * (1.2 - 1));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothStepValue = (cur, target, factor) => {
  const next = lerp(cur, target, factor);
  return Math.abs(next - target) < 5e-4 ? target : next;
};

function fitCoverTexture(texture, mediaW, mediaH) {
  if (!mediaW || !mediaH) return;
  const mediaAspect = mediaW / mediaH;
  if (mediaAspect > PLANE_ASPECT) {
    const rx = PLANE_ASPECT / mediaAspect;
    texture.repeat.set(rx, 1);
    texture.offset.set((1 - rx) / 2, 0);
  } else {
    const ry = mediaAspect / PLANE_ASPECT;
    texture.repeat.set(1, ry);
    texture.offset.set(0, (1 - ry) / 2);
  }
}

function WaveMediaPlane({ image, video, className, energyRef }) {
  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const glowRef = useRef(null);
  const hoverTargetRef = useRef(0);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const onEnter = () => {
      hoverTargetRef.current = 1;
    };
    const onLeave = () => {
      hoverTargetRef.current = 0;
    };
    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    let unmounted = false;
    let mountedScene = false;
    let teardown = () => {};

    const mountObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        mountObserver.disconnect();
        if (unmounted || mountedScene) return;
        mountedScene = true;

        let rafId = 0;
        const scene = new THREE.Scene();
        const w = PLANE_ASPECT;
        const camera = new THREE.OrthographicCamera(
          (-w / 2) * 1.2,
          (w / 2) * 1.2,
          0.6,
          -0.6,
          0.1,
          10
        );
        camera.position.z = 1;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        const geometry = new THREE.PlaneGeometry(w, 1, 32, 18);
        const basePositions = geometry.attributes.position.array.slice();
        const material = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 });
        const mesh = new THREE.Mesh(geometry, material);
        scene.add(mesh);

        let texture = null;
        let videoEl = null;
        let isVisible = true;

        if (video) {
          videoEl = document.createElement('video');
          videoEl.crossOrigin = 'anonymous';
          videoEl.muted = true;
          videoEl.loop = true;
          videoEl.playsInline = true;
          videoEl.preload = 'auto';
          videoEl.addEventListener(
            'loadeddata',
            () => {
              if (unmounted) return;
              const tex = new THREE.VideoTexture(videoEl);
              tex.colorSpace = THREE.SRGBColorSpace;
              fitCoverTexture(tex, videoEl.videoWidth, videoEl.videoHeight);
              texture = tex;
              material.map = tex;
              material.opacity = 1;
              material.needsUpdate = true;
              if (glowRef.current) glowRef.current.style.opacity = '1';
              if (isVisible) videoEl.play().catch(() => {});
            },
            { once: true }
          );
          videoEl.src = video;
        } else if (image) {
          const loader = new THREE.TextureLoader();
          loader.load(image, (tex) => {
            if (unmounted) {
              tex.dispose();
              return;
            }
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.minFilter = THREE.LinearFilter;
            tex.magFilter = THREE.LinearFilter;
            const img = tex.image;
            fitCoverTexture(tex, img?.naturalWidth || img?.width, img?.naturalHeight || img?.height);
            texture = tex;
            material.map = tex;
            material.opacity = 1;
            material.needsUpdate = true;
            if (glowRef.current) glowRef.current.style.opacity = '1';
          });
        }

        const updateSize = () => {
          const { clientWidth, clientHeight } = container;
          if (clientWidth !== 0 && clientHeight !== 0) {
            renderer.setSize(clientWidth, clientHeight, false);
          }
        };
        updateSize();
        const ro = new ResizeObserver(updateSize);
        ro.observe(container);

        let scrollEnergy = 0;
        let hoverEnergy = 0;
        const startTime = performance.now();

        const tick = () => {
          rafId = requestAnimationFrame(tick);
          if (!isVisible) return;
          const elapsed = (performance.now() - startTime) / 1000;
          scrollEnergy = smoothStepValue(scrollEnergy, energyRef.current, 0.08);
          hoverEnergy = smoothStepValue(hoverEnergy, hoverTargetRef.current, 0.05);

          const amp = lerp(0, 0.06, scrollEnergy) + 0.02 * hoverEnergy;
          mesh.scale.setScalar(1 + 0.025 * scrollEnergy);

          const posAttr = geometry.attributes.position;
          for (let i = 0; i < posAttr.count; i++) {
            const bx = basePositions[3 * i];
            const by = basePositions[3 * i + 1];
            const u = bx / w;
            const v = by / 1;
            const edgeFactor = Math.max(0, (Math.min(Math.hypot(u, v) / 0.7071, 1) - 0.15) / 0.85);
            const dx = edgeFactor * amp * Math.sin(3.2 * v * Math.PI + 0.6 * elapsed);
            const dy = edgeFactor * amp * Math.sin(3.2 * u * Math.PI + 0.6 * elapsed * 1.3 + 1.7);
            posAttr.setX(i, bx + dx);
            posAttr.setY(i, by + dy);
          }
          posAttr.needsUpdate = true;
          renderer.render(scene, camera);
        };
        rafId = requestAnimationFrame(tick);

        const visibilityObserver = new IntersectionObserver(
          ([vEntry]) => {
            isVisible = vEntry.isIntersecting;
            if (videoEl) {
              if (isVisible) videoEl.play().catch(() => {});
              else videoEl.pause();
            }
          },
          { threshold: 0, rootMargin: '50% 0px' }
        );
        visibilityObserver.observe(container);

        teardown = () => {
          cancelAnimationFrame(rafId);
          ro.disconnect();
          visibilityObserver.disconnect();
          texture?.dispose();
          if (videoEl) {
            videoEl.pause();
            videoEl.removeAttribute('src');
            videoEl.load();
          }
          geometry.dispose();
          material.dispose();
          renderer.dispose();
          container.replaceChildren();
        };
      },
      { threshold: 0, rootMargin: '50% 0px' }
    );

    mountObserver.observe(container);
    return () => {
      unmounted = true;
      mountObserver.disconnect();
      teardown();
    };
  }, [image, video, energyRef]);

  return (
    <div ref={wrapRef} className={className} style={{ position: 'relative' }}>
      <div
        ref={glowRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-20%',
          zIndex: -1,
          background:
            'radial-gradient(closest-side, color-mix(in srgb, var(--foreground) 14%, transparent), transparent 70%)',
          opacity: 0,
          transition: 'opacity 0.4s ease',
          pointerEvents: 'none',
        }}
      />
      <div ref={stageRef} style={{ position: 'absolute', inset: `${PLANE_OVERSCAN_PCT}%` }} />
    </div>
  );
}

const getSpeedFactor = (portrait) => (portrait ? 0.6 : 1);
const smootherstep = (e) => e * e * e * (e * (6 * e - 15) + 10);

function computePlaygroundMetrics(count) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const portrait = vw < vh;
  const offset = 0.09 * vw + (portrait ? 0.9 * vh : 0);
  const revealSpan = 2 * vh;
  const tileVw = vw < vh ? 85 : 50;
  const start = -(vw * (count * tileVw + (count - 1) * 12)) / 100 - offset;
  const maxTravel = vw + offset - start;
  const sectionHeight = Math.max(maxTravel / getSpeedFactor(portrait) - revealSpan + vh, vh);
  return { revealSpan, sectionHeight, projects: { start, maxTravel } };
}

export default function Playground({ projects, closingLine, onNavigate }) {
  const { isExiting, startExit } = useExit();
  const sectionRef = useRef(null);
  const kickerRef = useRef(null);
  const closingRef = useRef(null);
  const stageRef = useRef(null);
  const trackRef = useRef(null);
  const energyRef = useRef(0);

  const [mountedStage, setMountedStage] = useState(false);
  const [enteredStage, setEnteredStage] = useState(false);

  useEffect(() => {
    if (!mountedStage) return;
    const t = window.setTimeout(() => setEnteredStage(true), 50);
    return () => window.clearTimeout(t);
  }, [mountedStage]);

  useEffect(() => {
    if (trackRef.current) {
      trackRef.current.dataset.exiting = String(isExiting || !enteredStage);
    }
    if (isExiting) {
      if (kickerRef.current) kickerRef.current.dataset.active = 'false';
      return;
    }
    window.dispatchEvent(new Event('resize'));
  }, [isExiting, enteredStage, mountedStage]);

  const handleProjectClick = (path) => (e) => {
    e.preventDefault();
    startExit();
    window.setTimeout(() => onNavigate(path), 400);
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMountedStage(true);
          obs.disconnect();
        }
      },
      { rootMargin: '200% 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const updateHeight = () => {
      el.style.height = `${computePlaygroundMetrics(projects.length).sectionHeight}px`;
      window.__lenis?.resize();
    };
    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, [projects.length]);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    let scheduled = false;
    let stageActive = false;

    const updateScroll = () => {
      scheduled = false;
      const { revealSpan, projects: metrics } = computePlaygroundMetrics(projects.length);
      const rect = section.getBoundingClientRect();
      const inView = rect.top < revealSpan && rect.bottom > 0;

      if (inView !== stageActive) {
        stageActive = inView;
        stage.dataset.active = String(inView);
      }

      if (!inView) {
        if (kickerRef.current) kickerRef.current.dataset.active = 'false';
        if (closingRef.current) closingRef.current.dataset.active = 'false';
        return;
      }

      const beforeBottom = rect.bottom > 0.6 * window.innerHeight;
      const portrait = window.innerWidth < window.innerHeight;
      const progressDist = Math.min(
        Math.max(revealSpan - rect.top, 0) * getSpeedFactor(portrait),
        metrics.maxTravel
      );
      const easedT = smootherstep(progressDist / metrics.maxTravel);
      const tx = metrics.start + easedT * metrics.maxTravel;
      if (trackRef.current) {
        trackRef.current.style.transform = `translateX(${tx}px)`;
      }

      const norm = progressDist / metrics.maxTravel;
      const closingStart = portrait ? 0.4 : 0.6;
      const closingT = smootherstep(Math.min(Math.max((norm - closingStart) / (1 - closingStart), 0), 1));
      window.__playgroundClosing = closingT;

      const showClosing = beforeBottom && closingT > 0.5;
      const workReady = parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--work-ready')
      );
      if (kickerRef.current) {
        kickerRef.current.dataset.active = String(beforeBottom && !showClosing && !(workReady > 0.15));
      }
      if (closingRef.current) {
        closingRef.current.dataset.active = String(showClosing);
      }
    };

    const onScroll = () => {
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateScroll);
      window.__playgroundClosing = 0;
    };
  }, [mountedStage, projects.length]);

  useEffect(() => {
    if (!mountedStage) return;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let rafId = 0;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const now = performance.now();
      const dt = now - lastT;
      if (dt > 0) {
        const vel = Math.min(Math.abs(window.scrollY - lastY) / dt / 3, 1);
        energyRef.current += (vel - energyRef.current) * 0.1;
      }
      lastY = window.scrollY;
      lastT = now;
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [mountedStage]);

  const ordered = [...projects].reverse();

  return (
    <section ref={sectionRef} className="orbit-playground">
      <div className="orbit-playground__kicker">
        <p ref={kickerRef} className="orbit-playground__kickerLabel t-16" data-active="false">
          Some Selected Works
        </p>
      </div>
      <div className="orbit-playground__closingWrap">
        <p ref={closingRef} className="orbit-playground__closingLine t-30" data-active="false">
          {closingLine}
        </p>
      </div>
      {mountedStage && (
        <div ref={stageRef} className="orbit-playground__stage">
          <div className="orbit-playground__marquee" data-marquee="projects">
            <div ref={trackRef} className="orbit-playground__track">
              {ordered.map((project) => {
                const targetPath = `/projects/${project.slug}`;
                const href = `#${targetPath}`;
                return (
                  <div key={project.slug} className="orbit-playground__tile">
                    <a
                      href={href}
                      className="orbit-playground__tileLink"
                      onClick={handleProjectClick(targetPath)}
                    >
                      <WaveMediaPlane
                        image={project.image}
                        video={project.video}
                        className="orbit-playground__tileMedia"
                        energyRef={energyRef}
                      />
                    </a>
                    <div className="orbit-playground__caption">
                      <a
                        href={href}
                        className="orbit-playground__captionTitle t-30"
                        onClick={handleProjectClick(targetPath)}
                      >
                        {project.title}
                      </a>
                      <span className="orbit-playground__captionMeta">
                        {project.info && (
                          <span className="orbit-playground__captionInfo t-20">{project.info}</span>
                        )}
                        <span className="orbit-playground__captionYear t-20">{project.year}</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
