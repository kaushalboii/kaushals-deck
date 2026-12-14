import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { isHomeRoute } from '../context/NavigationContext.jsx';

const vertexShader = `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uFormation;
  uniform float uMorph;
  uniform float uMorph2;
  uniform float uMorph3;
  uniform float uMorph4;
  uniform float uMorph5;
  uniform float uRingMix;
  uniform float uRingRadius;
  uniform vec4 uOutlineRect;
  uniform float uWaveformWidth;
  uniform float uWaveformAmp;
  uniform float uSpiralRadius;
  uniform float uWorkSlide;
  uniform float uTurbulence;
  uniform vec2 uPointer;
  uniform float uGlow;
  uniform float uGlowRadius;
  uniform float uAspect;
  uniform float uIsPortrait;
  uniform float uGlobeScale;
  uniform float uGlobeCentreY;
  uniform float uItalyScale;
  uniform float uItalyCentreY;

  attribute vec3 aOrigin;
  attribute vec3 aGlobe;
  attribute vec3 aItaly;
  attribute float aWaveX;
  attribute float aWaveCurve;
  attribute float aWaveJitter;
  attribute float aIsRung;
  attribute float aRungT;
  attribute float aDelay;
  attribute float aSize;
  attribute float aPhase;
  attribute float aLuma;

  varying float vAlpha;
  varying float vRingShade;

  void main() {
    float ringHash = fract(sin(dot(aOrigin.xy, vec2(12.9898, 78.233))) * 43758.5453);
    const float RING_SLOTS = 20.0;
    float ringSlot = floor(ringHash * RING_SLOTS);

    float ringHash2 = fract(sin(dot(aOrigin.xy, vec2(4.898, 32.233))) * 12345.678);
    float ringParticipate = step(ringHash2, 0.02);

    float ringActive = uRingMix * ringParticipate;

    float slotDelay = (ringSlot / RING_SLOTS) * 0.15;
    float effectiveDelay = mix(aDelay, slotDelay, ringActive);
    float t = clamp((uFormation - effectiveDelay) / max(1.0 - effectiveDelay, 0.001), 0.0, 1.0);

    float easeOut = 1.0 - pow(1.0 - t, 3.0);
    float easeSlowStart = t < 0.5
      ? 4.0 * t * t * t
      : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
    float ease = mix(easeOut, easeSlowStart, ringActive);
    float formEase = mix(ease * (1.0 - uRingMix), ease, ringParticipate);

    float swirl = (1.0 - formEase) * 1.4;
    float c = cos(swirl);
    float s = sin(swirl);
    vec3 origin = vec3(
      aOrigin.x * c - aOrigin.z * s,
      aOrigin.y,
      aOrigin.x * s + aOrigin.z * c
    );

    float jitterAmount = 1.0 + uTurbulence * 3.0;
    float baseAngle = aWaveX * 13.0 + uTime * 0.6 + uWorkSlide * 2.4 + aWaveJitter * 0.12 * jitterAmount;
    float radius = uWaveformAmp * (0.85 + aWaveJitter * 0.15 * jitterAmount);
    vec2 strand0 = vec2(sin(baseAngle), cos(baseAngle)) * radius;
    vec2 strand1 = vec2(sin(baseAngle + 3.14159265), cos(baseAngle + 3.14159265)) * radius;
    vec2 onStrand = mix(strand0, strand1, aWaveCurve);
    vec2 onRung = mix(strand0, strand1, aRungT);
    vec2 yz = mix(onStrand, onRung, aIsRung);
    float slideX = aWaveX * uWaveformWidth - uWorkSlide * uWaveformWidth * 0.15;
    vec3 waveform = vec3(slideX, yz.x, yz.y);

    float spiralSpin = mix(uTime * 0.6, 1.1, smoothstep(0.5, 1.0, uMorph4));
    float tunnelAngle = aWaveX * 13.0 + spiralSpin + aWaveJitter * 0.12 * jitterAmount;
    float tunnelRadius = radius * 1.5;
    vec2 tunnelStrand0 = vec2(sin(tunnelAngle), cos(tunnelAngle)) * tunnelRadius;
    vec2 tunnelStrand1 = vec2(sin(tunnelAngle + 3.14159265), cos(tunnelAngle + 3.14159265)) * tunnelRadius;
    vec2 tunnelOnStrand = mix(tunnelStrand0, tunnelStrand1, aWaveCurve);
    vec2 tunnelOnRung = mix(tunnelStrand0, tunnelStrand1, aRungT);
    vec2 tunnelXY = mix(tunnelOnStrand, tunnelOnRung, aIsRung);
    float tunnelDepth = aWaveX * uSpiralRadius * 2.4;
    vec3 spiral = vec3(tunnelXY.x, tunnelXY.y, tunnelDepth);

    float outlineW = max(uOutlineRect.y - uOutlineRect.x, 0.0001);
    float outlineH = max(uOutlineRect.z - uOutlineRect.w, 0.0001);
    float outlinePerim = 2.0 * (outlineW + outlineH);
    float outlineTopShareRaw = outlineW / outlinePerim;
    float outlineSideShareRaw = outlineH / outlinePerim;
    float outlineTopShare = mix(outlineTopShareRaw, 0.25, 0.5);
    float outlineSideShare = mix(outlineSideShareRaw, 0.25, 0.5);
    float outlineT = fract(aWaveX + 0.5 + outlineTopShare * 0.5);
    vec2 outlineXY;
    if (outlineT < outlineTopShare) {
      float u = outlineT / outlineTopShare;
      outlineXY = vec2(mix(uOutlineRect.x, uOutlineRect.y, u), uOutlineRect.z);
    } else if (outlineT < outlineTopShare + outlineSideShare) {
      float u = (outlineT - outlineTopShare) / outlineSideShare;
      outlineXY = vec2(uOutlineRect.y, mix(uOutlineRect.z, uOutlineRect.w, u));
    } else if (outlineT < outlineTopShare * 2.0 + outlineSideShare) {
      float u = (outlineT - outlineTopShare - outlineSideShare) / outlineTopShare;
      outlineXY = vec2(mix(uOutlineRect.y, uOutlineRect.x, u), uOutlineRect.w);
    } else {
      float u = (outlineT - outlineTopShare * 2.0 - outlineSideShare) / outlineSideShare;
      outlineXY = vec2(uOutlineRect.x, mix(uOutlineRect.w, uOutlineRect.z, u));
    }

    float outlineHashA = fract(sin(outlineT * 127.1 + 7.3) * 43758.5453);
    float outlineHashB = fract(sin(outlineT * 269.5 + 3.7) * 24634.6345);
    float outlineJitterX = outlineHashA * 2.0 - 1.0;
    float outlineJitterY = outlineHashB * 2.0 - 1.0;
    float outlinePad = 0.06 * max(outlineW, outlineH);
    vec3 outline = vec3(
      outlineXY + vec2(outlineJitterX, outlineJitterY) * outlinePad * 0.4,
      outlineJitterX * outlinePad * 0.5
    );

    vec3 globeScaled = vec3(aGlobe.x, aGlobe.y - uGlobeCentreY, aGlobe.z) * uGlobeScale + vec3(0.0, uGlobeCentreY, 0.0);
    vec3 italyScaled = vec3(aItaly.x, aItaly.y - uItalyCentreY, aItaly.z) * uItalyScale + vec3(0.0, uItalyCentreY, 0.0);

    vec3 shape = mix(mix(mix(mix(mix(position, globeScaled, uMorph), italyScaled, uMorph2), waveform, uMorph3), spiral, uMorph4), outline, uMorph5);

    float ringAngle = (ringSlot / RING_SLOTS) * 6.28318530718 + uTime * 1.2;
    vec3 ring = vec3(cos(ringAngle), sin(ringAngle), 0.0) * uRingRadius;
    vec3 target = mix(shape, ring, ringActive);

    float ringWavePhase = (ringSlot / RING_SLOTS) * 6.28318530718;
    float ringPulse = pow(0.5 + 0.5 * sin(uTime * 1.0 - ringWavePhase), 2.0);
    vRingShade = 0.0;
    vec3 formed = mix(origin, target, formEase);
    formed.z += sin(uTime * 0.7 + aPhase) * 0.012 * formEase;

    float bgClamp = uRingMix * (1.0 - ringParticipate);
    formed.z = mix(formed.z, min(formed.z, -uRingRadius * 0.8), bgClamp);

    vec4 mvPosition = modelViewMatrix * vec4(formed, 1.0);
    vec4 clipPosition = projectionMatrix * mvPosition;
    gl_Position = clipPosition;

    vec2 ndc = clipPosition.xy / max(clipPosition.w, 0.001);
    vec2 toPointer = ndc - uPointer;
    toPointer.x *= uAspect;
    float glow = smoothstep(uGlowRadius, 0.0, length(toPointer)) * uGlow * formEase;

    float twinkle = 0.82 + 0.18 * sin(uTime * 1.4 + aPhase * 3.0);

    vAlpha = (0.16 + 0.84 * aLuma) * (1.0 + glow) * twinkle * smoothstep(0.0, 0.12, t);
    float bgBoost = bgClamp;
    vAlpha *= mix(1.0, 1.4, bgBoost);
    float bgCull = step(ringHash2, 0.35);
    vAlpha *= mix(1.0, mix(1.0, bgCull, uIsPortrait), bgBoost);
    vAlpha *= mix(1.0, mix(0.15, 2.2, ringPulse), ringActive);

    float sizeBoost = 1.0 + (1.0 - formEase) * 0.7;
    sizeBoost *= mix(1.0, 1.05, bgBoost);
    float ringSizeBoost = mix(1.0, mix(0.1, 4.5, ringPulse), ringActive);
    gl_PointSize = min(
      uSize * aSize * sizeBoost * ringSizeBoost * uPixelRatio / max(-mvPosition.z, 0.001),
      48.0 * uPixelRatio
    );
  }
`;

const fragmentShader = `
  uniform vec3 uColor;
  uniform float uExposure;

  varying float vAlpha;
  varying float vRingShade;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float flatShade = smoothstep(0.5, 0.05, d);

    float r2 = dot(uv, uv);
    float sphereZ = sqrt(max(0.25 - r2, 0.0)) / 0.5;
    vec3 normal = normalize(vec3(uv * 2.0, sphereZ));
    vec3 lightDir = normalize(vec3(-0.4, 0.55, 0.75));
    float diffuse = max(dot(normal, lightDir), 0.0);
    float sphereShade = flatShade * mix(0.35, 1.6, diffuse);

    float shade = mix(flatShade, sphereShade, vRingShade);

    gl_FragColor =
      vec4(uColor, min(shade * vAlpha * uExposure, 1.0));

    #include <colorspace_fragment>
  }
`;

function parsePPT1(buffer) {
  const view = new DataView(buffer);
  const magic = String.fromCharCode(
    view.getUint8(0),
    view.getUint8(1),
    view.getUint8(2),
    view.getUint8(3)
  );
  if (magic !== 'PPT1') {
    throw new Error(`Portrait format: ${magic}`);
  }
  const count = view.getUint32(4, true);
  const scale = view.getFloat32(8, true);
  const positions = new Float32Array(3 * count);
  const luma = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const off = 12 + 8 * i;
    positions[3 * i] = view.getInt16(off, true) * scale;
    positions[3 * i + 1] = view.getInt16(off + 2, true) * scale;
    positions[3 * i + 2] = view.getInt16(off + 4, true) * scale;
    luma[i] = view.getUint8(off + 6) / 255;
  }

  return { count, positions, luma };
}

export default function ParticleScene({
  className,
  src = './portrait.bin',
  countrySrc = './india.bin',
  color = '#ffffff',
  cameraDistance = 3,
  fill = 0.9,
  widthFill = 0.92,
  bottomOffset = 0,
  horizontalOffset = 0,
  formationDuration = 2.8,
  headTurn = 0.16,
  maxTurn = 0.22,
  idleTurn = 0.12,
  followTime = 0.35,
  settleTime = 1.1,
  exposure = 0.5,
  glow = 2,
  glowRadius = 1,
  mobileRatio = 0.6,
  scrollScale = 0.2,
  scrollScaleDistance = 1,
  scrollRotate = -0.6,
  morphStart = 1,
  morphDistance = 1,
  globeRadius = 0.42,
  globeSpin = 0.06,
  morphStart2 = 2,
  morphDistance2 = 1,
  countryOffset = -0.04,
  morphStart3 = 3,
  morphDistance3 = 1,
  workSlideDistance = 2.5,
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let cleanupFn;
    const ac = new AbortController();

    const loadBin = (url) =>
      fetch(url, { signal: ac.signal }).then((res) => {
        if (!res.ok) throw new Error(`${url}: ${res.status}`);
        return res.arrayBuffer();
      });

    Promise.all([loadBin(src), loadBin(countrySrc)])
      .then(([portraitBuf, countryBuf]) => {
        if (disposed) return;

        const portrait = parsePPT1(portraitBuf);
        const country = parsePPT1(countryBuf);

        let renderer;
        try {
          renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        } catch (err) {
          console.error('WebGL init failed:', err);
          return;
        }

        const rect = container.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) {
          console.error('Container has no dimensions');
          return;
        }

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let { count, positions, luma } = portrait;
        let countryPositions = country.positions;

        let maxY = -Infinity;
        let minY = Infinity;
        let minX = Infinity;
        let maxX = -Infinity;
        for (let i = 0; i < count; i++) {
          const x = positions[3 * i];
          const y = positions[3 * i + 1];
          if (y > maxY) maxY = y;
          if (y < minY) minY = y;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
        }

        const spanY = Math.max(maxY - minY, 0.001);
        const spanX = Math.max(maxX - minX, 0.001);
        const portraitCentreY = (maxY + minY) / 2;

        const isCoarse = window.matchMedia('(pointer: coarse)').matches;
        if (isCoarse && mobileRatio < 1) {
          const step = Math.max(Math.round(1 / mobileRatio), 1);
          const subCount = Math.ceil(count / step);
          const subPos = new Float32Array(3 * subCount);
          const subLuma = new Float32Array(subCount);
          const subCountry = new Float32Array(3 * subCount);
          for (let i = 0; i < subCount; i++) {
            const idx = i * step;
            subPos[3 * i] = positions[3 * idx];
            subPos[3 * i + 1] = positions[3 * idx + 1];
            subPos[3 * i + 2] = positions[3 * idx + 2];
            subLuma[i] = luma[idx];
            subCountry[3 * i] = countryPositions[3 * idx];
            subCountry[3 * i + 1] = countryPositions[3 * idx + 1];
            subCountry[3 * i + 2] = countryPositions[3 * idx + 2];
          }
          count = subCount;
          positions = subPos;
          luma = subLuma;
          countryPositions = subCountry;
        }

        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(rect.width, rect.height, false);
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.display = 'block';
        renderer.domElement.style.position = 'absolute';
        renderer.domElement.style.inset = '0';
        container.appendChild(renderer.domElement);
        container.style.transition = 'opacity 1.2s ease-in-out';
        container.style.opacity = '0';

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, rect.width / rect.height, 0.1, 100);
        camera.position.z = cameraDistance;

        const origins = new Float32Array(3 * count);
        const delays = new Float32Array(count);
        const sizes = new Float32Array(count);
        const phases = new Float32Array(count);
        const tmpVec = new THREE.Vector3();

        for (let i = 0; i < count; i++) {
          tmpVec.set(2 * Math.random() - 1, 2 * Math.random() - 1, 2 * Math.random() - 1);
          if (tmpVec.lengthSq() === 0) tmpVec.set(0, 1, 0);
          tmpVec.normalize().multiplyScalar(2 + 4.5 * Math.random());
          origins[3 * i] = tmpVec.x;
          origins[3 * i + 1] = tmpVec.y;
          origins[3 * i + 2] = tmpVec.z;
          delays[i] = 0.55 * Math.random();
          sizes[i] = 0.5 + 0.35 * luma[i] + 1.4 * Math.pow(Math.random(), 3);
          phases[i] = Math.random() * Math.PI * 2;
        }

        let cMaxY = -Infinity;
        let cMinY = Infinity;
        for (let i = 0; i < count; i++) {
          const y = countryPositions[3 * i + 1];
          if (y > cMaxY) cMaxY = y;
          if (y < cMinY) cMinY = y;
        }
        const countryCentreY = (cMaxY + cMinY) / 2;

        const globes = new Float32Array(3 * count);
        {
          const goldenAngle = Math.PI * (3 - Math.sqrt(5));
          const rad = spanY * globeRadius;
          for (let i = 0; i < count; i++) {
            const y = 1 - (i / Math.max(count - 1, 1)) * 2;
            const r = Math.sqrt(Math.max(1 - y * y, 0));
            const theta = goldenAngle * i;
            globes[3 * i] = Math.cos(theta) * r * rad;
            globes[3 * i + 1] = y * rad + portraitCentreY;
            globes[3 * i + 2] = Math.sin(theta) * r * rad;
          }
        }

        const rungRatio = 1 / 6;
        const waveX = new Float32Array(count);
        const waveCurve = new Float32Array(count);
        const waveJitter = new Float32Array(count);
        const isRung = new Float32Array(count);
        const rungT = new Float32Array(count);
        {
          const indices = new Uint32Array(count);
          for (let i = 0; i < count; i++) indices[i] = i;
          for (let i = count - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = indices[i];
            indices[i] = indices[j];
            indices[j] = tmp;
          }
          const invCount = 1 / Math.max(count - 1, 1);
          const rungMod = Math.round(1 / rungRatio);
          for (let i = 0; i < count; i++) {
            const idx = indices[i];
            waveJitter[idx] = 2 * Math.random() - 1;
            if (i % rungMod === 0) {
              const step = Math.floor(24 * Math.random());
              waveX[idx] = (step + 0.5) / 24 - 0.5 + ((Math.random() - 0.5) / 24) * 0.5;
              isRung[idx] = 1;
              rungT[idx] = Math.random();
            } else {
              waveX[idx] = i * invCount - 0.5 + (Math.random() - 0.5) * invCount;
              waveCurve[idx] = i % 2;
            }
          }
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('aOrigin', new THREE.BufferAttribute(origins, 3));
        geometry.setAttribute('aGlobe', new THREE.BufferAttribute(globes, 3));
        geometry.setAttribute('aItaly', new THREE.BufferAttribute(countryPositions, 3));
        geometry.setAttribute('aWaveX', new THREE.BufferAttribute(waveX, 1));
        geometry.setAttribute('aWaveCurve', new THREE.BufferAttribute(waveCurve, 1));
        geometry.setAttribute('aWaveJitter', new THREE.BufferAttribute(waveJitter, 1));
        geometry.setAttribute('aIsRung', new THREE.BufferAttribute(isRung, 1));
        geometry.setAttribute('aRungT', new THREE.BufferAttribute(rungT, 1));
        geometry.setAttribute('aDelay', new THREE.BufferAttribute(delays, 1));
        geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
        geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
        geometry.setAttribute('aLuma', new THREE.BufferAttribute(luma, 1));

        const material = new THREE.ShaderMaterial({
          vertexShader,
          fragmentShader,
          uniforms: {
            uTime: { value: 0 },
            uSize: { value: 0 },
            uPixelRatio: { value: renderer.getPixelRatio() },
            uFormation: { value: reducedMotion ? 1 : 0 },
            uMorph: { value: 0 },
            uMorph2: { value: 0 },
            uMorph3: { value: 0 },
            uMorph4: { value: 0 },
            uMorph5: { value: 0 },
            uRingMix: { value: 0 },
            uRingRadius: { value: 0.1 * spanX },
            uOutlineRect: { value: new THREE.Vector4(0, 0, 0, 0) },
            uWaveformWidth: { value: 0 },
            uSpiralRadius: { value: 0 },
            uWaveformAmp: { value: 0.12 * spanY },
            uWorkSlide: { value: 0 },
            uTurbulence: { value: 0 },
            uColor: { value: new THREE.Color(color) },
            uExposure: { value: exposure },
            uPointer: { value: new THREE.Vector2(0, 0) },
            uGlow: { value: 0 },
            uGlowRadius: { value: glowRadius },
            uAspect: { value: rect.width / rect.height },
            uIsPortrait: { value: +(rect.width < rect.height) },
            uGlobeScale: { value: rect.width < rect.height ? 0.6 : 1 },
            uGlobeCentreY: { value: portraitCentreY },
            uItalyScale: { value: rect.width < rect.height ? 0.7 : 1 },
            uItalyCentreY: { value: countryCentreY },
          },
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });

        const points = new THREE.Points(geometry, material);
        const pivot = new THREE.Group();
        pivot.add(points);
        scene.add(pivot);

        let lastTime = performance.now();
        let baseScale = 1;
        let frustumHeight = 0;
        let frustumWidth = 0;
        let globeAngle = 0;
        let currentScrollY = isHomeRoute()
          ? window.scrollY
          : window.innerHeight * (morphStart3 + morphDistance3);
        let prevScrollY = currentScrollY;
        let turbulence = 0;
        let frozenContactFocus = 0;
        let frozenBottom = false;
        let lastMountId = -1;

        const lookTarget = new THREE.Vector3(0, 0, 0);
        const rectTopLeft = new THREE.Vector3();
        const rectBottomRight = new THREE.Vector3();
        const smoothPointer = new THREE.Vector2(0, 0);
        const rawPointer = new THREE.Vector2(0, 0);
        let pointerStrength = 0;
        let pointerActive = 0;

        const onPointerMove = (e) => {
          const b = container.getBoundingClientRect();
          const u = (e.clientX - b.left) / b.width;
          const v = (e.clientY - b.top) / b.height;
          if (u < 0 || u > 1 || v < 0 || v > 1) {
            pointerActive = 0;
            return;
          }
          rawPointer.set(2 * u - 1, -(2 * v - 1));
          pointerActive = 1;
        };
        const onPointerLeave = () => {
          pointerActive = 0;
        };

        if (!reducedMotion) {
          window.addEventListener('pointermove', onPointerMove, { passive: true });
          window.addEventListener('pointerleave', onPointerLeave);
        }

        let firstFrameRendered = false;
        let rafId = 0;

        const softClamp = (val, limit) => limit * Math.tanh(val / limit);

        const renderFrame = (now) => {
          const dt = Math.min((now - lastTime) / 1000, 0.02);
          lastTime = now;

          const home = isHomeRoute();
          if (home) currentScrollY = window.scrollY;

          const scrollDelta = Math.abs(currentScrollY - prevScrollY) / Math.max(dt, 0.001);
          prevScrollY = currentScrollY;
          const targetTurb = THREE.MathUtils.clamp(scrollDelta / 2400, 0, 1);
          turbulence += (targetTurb - turbulence) * (1 - Math.exp(-dt / 0.15));
          material.uniforms.uTurbulence.value = turbulence;

          const desiredOpacity = window.__homeLinkLeaving ? '0' : '1';
          if (firstFrameRendered && container.style.opacity !== desiredOpacity) {
            container.style.opacity = desiredOpacity;
          }

          const elapsed = (material.uniforms.uTime.value += dt);
          const followLerp = 1 - Math.exp(-dt / Math.max(followTime, 0.001));
          const settleLerp = 1 - Math.exp(-dt / Math.max(settleTime, 0.001));

          smoothPointer.lerp(rawPointer, followLerp);
          smoothPointer.x = THREE.MathUtils.clamp(smoothPointer.x, -1, 1);
          smoothPointer.y = THREE.MathUtils.clamp(smoothPointer.y, -1, 1);
          pointerStrength +=
            (pointerActive - pointerStrength) *
            (reducedMotion ? 1 : pointerActive > pointerStrength ? followLerp : settleLerp);

          const formation = material.uniforms.uFormation.value;
          const idleX = Math.sin(0.16 * elapsed) * idleTurn;
          const idleY = -(Math.sin(0.11 * elapsed + 1.4) * idleTurn * 0.4);

          const vh = window.innerHeight || 1;
          const scaleT = THREE.MathUtils.clamp(currentScrollY / (vh * scrollScaleDistance), 0, 1);

          const m1Lin = THREE.MathUtils.clamp(
            (currentScrollY / vh - morphStart) / Math.max(morphDistance, 0.001),
            0,
            1
          );
          const m1 = m1Lin * m1Lin * (3 - 2 * m1Lin);
          material.uniforms.uMorph.value = m1;
          const invM1 = 1 - m1;

          const m2Lin = THREE.MathUtils.clamp(
            (currentScrollY / vh - morphStart2) / Math.max(morphDistance2, 0.001),
            0,
            1
          );
          const m2 = m2Lin * m2Lin * (3 - 2 * m2Lin);
          material.uniforms.uMorph2.value = m2;

          const m3Lin = THREE.MathUtils.clamp(
            (currentScrollY / vh - morphStart3) / Math.max(morphDistance3, 0.001),
            0,
            1
          );
          const m3 = m3Lin * m3Lin * (3 - 2 * m3Lin);
          material.uniforms.uMorph3.value = m3;

          document.documentElement.style.setProperty('--portrait-morph', m1.toFixed(4));

          const globeReady =
            THREE.MathUtils.clamp((m1 - 0.85) / 0.15, 0, 1) *
            (1 - THREE.MathUtils.clamp(m2 / 0.15, 0, 1));
          document.documentElement.style.setProperty('--globe-ready', globeReady.toFixed(4));

          const countryReady =
            THREE.MathUtils.clamp((m2 - 0.99) / 0.01, 0, 1) *
            (1 - THREE.MathUtils.clamp((m3 - 0.85) / 0.15, 0, 1));
          document.documentElement.style.setProperty('--country-ready', countryReady.toFixed(4));

          const slideExcess = Math.max(0, currentScrollY / vh - (morphStart3 + morphDistance3));
          const workSlide = THREE.MathUtils.clamp(
            slideExcess / Math.max(workSlideDistance, 0.001),
            0,
            1
          );
          material.uniforms.uWorkSlide.value = workSlide;

          const workReady =
            THREE.MathUtils.clamp((m3 - 0.85) / 0.15, 0, 1) *
            (1 - THREE.MathUtils.clamp((workSlide - 0.85) / 0.15, 0, 1));
          document.documentElement.style.setProperty('--work-ready', workReady.toFixed(4));

          const closingMorph = window.__playgroundClosing ?? 0;
          material.uniforms.uMorph4.value = closingMorph;

          const ringMix = window.__preloaderRingMix ?? 0;
          material.uniforms.uRingMix.value = ringMix;

          const contactFocus = window.__contactFocus ?? 0;
          const mountId = window.__contactMountId ?? 0;
          if (mountId !== lastMountId) {
            lastMountId = mountId;
            frozenContactFocus = 0;
            frozenBottom = false;
          }

          const maxScroll = Math.max(document.documentElement.scrollHeight - vh, 0);
          const atBottom = window.scrollY >= maxScroll - 2;
          if (home) {
            frozenBottom = false;
          } else if (atBottom) {
            if (!frozenBottom) frozenContactFocus = contactFocus;
            frozenBottom = true;
          } else {
            frozenBottom = false;
          }

          const effectiveContact = frozenBottom ? frozenContactFocus : contactFocus;
          const tunnelOrContact = Math.max(closingMorph, effectiveContact);
          const globeActive = m1 * (1 - m2);

          globeAngle = (globeAngle + dt * globeSpin * Math.PI * 2 * globeActive) % (2 * Math.PI);

          pivot.rotation.y =
            (softClamp(THREE.MathUtils.lerp(idleX, smoothPointer.x * headTurn, pointerStrength) * formation, maxTurn) +
              scrollRotate * scaleT * invM1 +
              globeAngle * globeActive) *
            (1 - tunnelOrContact);
          pivot.rotation.x =
            softClamp(
              THREE.MathUtils.lerp(idleY, -smoothPointer.y * headTurn * 0.6, pointerStrength) *
                formation,
              0.6 * maxTurn
            ) *
            (1 - tunnelOrContact);
          pivot.rotation.z = 0.35 * m3 * (1 - tunnelOrContact);

          material.uniforms.uPointer.value.copy(smoothPointer);
          material.uniforms.uGlow.value = glow * pointerStrength;

          if (material.uniforms.uFormation.value < 1) {
            material.uniforms.uFormation.value = Math.min(
              material.uniforms.uFormation.value + dt / formationDuration,
              1
            );
          }
          window.__preloaderFormation = material.uniforms.uFormation.value;

          const totalScale = baseScale * (1 + scaleT * scrollScale * invM1) * (1 + 0.6 * workSlide);
          pivot.scale.set(totalScale, totalScale, totalScale);

          const startY = -frustumHeight / 2 - minY * totalScale + bottomOffset * frustumHeight * scaleT * invM1;
          const morphedY =
            -THREE.MathUtils.lerp(THREE.MathUtils.lerp(portraitCentreY, countryCentreY, m2), 0, m3) *
              totalScale +
            countryOffset * m2 * (1 - m3) * frustumHeight;
          pivot.position.y = THREE.MathUtils.lerp(startY, morphedY, m1);
          pivot.position.x = horizontalOffset * frustumWidth * scaleT * invM1 - 0.22 * m3 * frustumWidth;
          pivot.position.x = THREE.MathUtils.lerp(pivot.position.x, 0, ringMix);
          pivot.position.y = THREE.MathUtils.lerp(pivot.position.y, 0, ringMix);

          const camAngle = (Math.PI / 7) * workSlide * (1 - tunnelOrContact);
          const camDist = cameraDistance * (1 - 0.15 * workSlide);
          camera.position.x = THREE.MathUtils.lerp(Math.sin(camAngle) * camDist, pivot.position.x, tunnelOrContact);
          camera.position.y = THREE.MathUtils.lerp(0, pivot.position.y, tunnelOrContact);
          camera.position.z = Math.cos(camAngle) * camDist;

          lookTarget.set(0, 0, 0).lerp(pivot.position, Math.max(workSlide, tunnelOrContact));
          camera.lookAt(lookTarget);

          material.uniforms.uMorph5.value = effectiveContact;

          const emailRect = window.__contactEmailRect;
          if (emailRect && !frozenBottom && contactFocus > 0.001) {
            const zPlane = pivot.position.z;
            const dist = Math.abs(camera.position.z - zPlane);
            const hWorld = 2 * Math.tan((camera.fov * Math.PI) / 180 / 2) * dist;
            const wWorld = hWorld * camera.aspect;
            const portraitMode = window.innerWidth < window.innerHeight;
            const padX = emailRect.width * (portraitMode ? 0.08 : 0.1);
            const padY = emailRect.height * (portraitMode ? 1 : 1.05);

            const nx0 = (emailRect.left - padX) / window.innerWidth - 0.5;
            const nx1 = (emailRect.left + emailRect.width + padX) / window.innerWidth - 0.5;
            const ny0 = (emailRect.top - padY) / window.innerHeight - 0.5;
            const ny1 = (emailRect.top + emailRect.height + padY) / window.innerHeight - 0.5;

            rectTopLeft.set(camera.position.x + nx0 * wWorld, camera.position.y - ny0 * hWorld, zPlane);
            rectBottomRight.set(camera.position.x + nx1 * wWorld, camera.position.y - ny1 * hWorld, zPlane);

            pivot.updateMatrixWorld();
            pivot.worldToLocal(rectTopLeft);
            pivot.worldToLocal(rectBottomRight);
            material.uniforms.uOutlineRect.value.set(
              rectTopLeft.x,
              rectBottomRight.x,
              rectTopLeft.y,
              rectBottomRight.y
            );
          }

          renderer.render(scene, camera);
          if (!firstFrameRendered) {
            firstFrameRendered = true;
            container.style.opacity = window.__homeLinkLeaving ? '0' : '1';
          }
          rafId = requestAnimationFrame(renderFrame);
        };

        rafId = requestAnimationFrame(renderFrame);

        const onResize = () => {
          const b = container.getBoundingClientRect();
          const hWorld = 2 * Math.tan((camera.fov * Math.PI) / 180 / 2) * cameraDistance;
          const wWorld = hWorld * (b.width / Math.max(b.height, 1));
          const scaleByY = (fill * hWorld) / spanY;
          const scaleByX = (widthFill * wWorld) / spanX;
          const portraitMode = b.width < b.height;

          baseScale = portraitMode ? scaleByY : Math.min(scaleByY, scaleByX);
          frustumHeight = hWorld;
          frustumWidth = wWorld;

          material.uniforms.uWaveformWidth.value = (hWorld / 0.34289780745545134 / baseScale) * 1.15;
          material.uniforms.uSpiralRadius.value = (0.2 * hWorld) / baseScale;
          material.uniforms.uSize.value = THREE.MathUtils.clamp((b.height / 900) * 5.5, 2.4, 7);
          material.uniforms.uAspect.value = b.width / Math.max(b.height, 1);
          material.uniforms.uIsPortrait.value = +portraitMode;
          material.uniforms.uRingRadius.value = 0.07 * spanX;
          material.uniforms.uGlobeScale.value = portraitMode ? 0.6 : 1;
          material.uniforms.uItalyScale.value = portraitMode ? 0.7 : 1;

          camera.aspect = b.width / Math.max(b.height, 1);
          camera.updateProjectionMatrix();
          renderer.setSize(b.width, b.height, false);
        };

        onResize();
        window.addEventListener('resize', onResize);

        cleanupFn = () => {
          cancelAnimationFrame(rafId);
          window.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('pointerleave', onPointerLeave);
          window.removeEventListener('resize', onResize);
          renderer.dispose();
          geometry.dispose();
          material.dispose();
          if (container.contains(renderer.domElement)) {
            container.removeChild(renderer.domElement);
          }
        };
      })
      .catch((err) => {
        if (err.name !== 'AbortError') console.error(err);
      });

    return () => {
      disposed = true;
      ac.abort();
      cleanupFn?.();
    };
  }, [
    src,
    countrySrc,
    color,
    cameraDistance,
    fill,
    widthFill,
    bottomOffset,
    horizontalOffset,
    formationDuration,
    headTurn,
    maxTurn,
    idleTurn,
    followTime,
    settleTime,
    exposure,
    glow,
    glowRadius,
    mobileRatio,
    scrollScale,
    scrollScaleDistance,
    scrollRotate,
    morphStart,
    morphDistance,
    globeRadius,
    globeSpin,
    morphStart2,
    morphDistance2,
    countryOffset,
    morphStart3,
    morphDistance3,
    workSlideDistance,
  ]);

  return <div ref={containerRef} className={className} aria-hidden="true" />;
}
