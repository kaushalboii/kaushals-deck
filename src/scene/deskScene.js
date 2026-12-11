import * as THREE from 'three';
import gsap from 'gsap';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { createPortraitTexture } from './textures.js';
import { createHoloMonogram } from './holo.js';
import {
  addWalnutFinish,
  addCrtSpill,
  addLampPool,
  createCrtMonitorScreen,
  createAboutPhotoOverlay,
  createSplitFlapOverlay,
  createFlipClock,
  createPlayerAndDisc,
  createWorksBadge,
  createMessageHolo,
  createWallExploreDisplay,
  createLatteSteam,
  createHoloEmitterGlow,
  createCityBackdrop,
  createRetroChair,
  createResumeStack
} from './roomOverlays.js';
import { soundEngine } from '../audio/sound.js';
import { WORKS_ITEMS } from '../data/portfolio.js';

const VignetteGrainShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uPower: { value: 1.0 }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uPower;
    varying vec2 vUv;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      if (!(c.r >= 0.0 && c.r <= 64.0)) c.r = 0.0;
      if (!(c.g >= 0.0 && c.g <= 64.0)) c.g = 0.0;
      if (!(c.b >= 0.0 && c.b <= 64.0)) c.b = 0.0;
      float n = hash(vUv * 1000.0 + fract(uTime * 7.0) * 100.0) - 0.5;
      float luma = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      float grain = mix(0.0008, 0.0035, smoothstep(0.01, 0.18, luma));
      c.rgb *= 1.0 + 0.15 * (1.0 - smoothstep(0.0, 0.24, luma));
      c.rgb += n * grain;
      float v = 1.0 - smoothstep(0.35, 1.15, length(vUv - 0.5));
      c.rgb *= mix(0.86, 1.0, v);
      c.rgb *= uPower;
      gl_FragColor = c;
    }
  `
};

const PROP_META = {
  projects: { label: 'Works', action: 'projects' },
  pc: { label: 'Works', action: 'projects' },
  about: { label: 'About', action: 'about' },
  message: { label: 'Message', action: 'message' },
  messageFlap: { label: 'Message', action: 'message' },
  resume: { label: 'Resume', action: 'resume' },
  player: { label: 'Music player', action: 'music' },
  record: { label: 'Music player', action: 'music' },
  board: { label: 'Status board', noHover: true },
  lamp: { label: 'Lamp', lamp: true },
  latte: { label: 'Latte', noHover: true },
  dontpress: { label: "Don't press", press: true },
  dontpressCap: { label: "Don't press", press: true },
  dontpressHit: { label: "Don't press", press: true },
  clock: { label: 'Vellore & Chennai, IST', clock: true },
  decor: { label: 'Exploration', action: 'decor' },
  decorHit: { label: 'Exploration', action: 'decor' },
  exploreBack: { label: 'Previous', step: -1 },
  exploreNext: { label: 'Next', step: 1 },
  plant: { label: 'Plant', noHover: true },
  holoP: { label: 'Kaushal Core', action: 'holo' }
};

export function createDeskScene(canvas, callbacks = {}) {
  const forcedTime = new URLSearchParams(location.search).get('time');
  const istHour = (new Date().getUTCHours() + 5.5) % 24;
  const isDay =
    forcedTime === 'day' ||
    forcedTime === 'sunset' ||
    (forcedTime !== 'night' && istHour >= 6 && istHour < 18);

  document.documentElement.dataset.time = isDay ? 'sunset' : 'night';

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#05070d');
  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.02, 200);
  scene.add(camera);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    isDay ? 0.26 : 0.32,
    0.4,
    0.85
  );
  composer.addPass(bloomPass);
  const finishPass = new ShaderPass(VignetteGrainShader);
  composer.addPass(finishPass);
  composer.addPass(new OutputPass());

  const { texture: portraitTex, sourceCanvas: portraitSource } = createPortraitTexture();
  const crtMonitor = createCrtMonitorScreen(portraitSource);
  const holoMonogram = createHoloMonogram();

  const props = {};
  let sceneData = null;
  let splitFlap = null;
  let flipClock = null;
  let playerDisc = null;
  let msgHolo = null;
  let wallExplore = null;
  let latteSteam = null;
  let emitterGlow = null;
  let cityBackdrop = null;
  let chairCtrl = null;
  let lampCtrl = null;
  let resumeCtrl = null;
  let updateWalnut = () => {};
  let updateCrtSpill = () => {};

  const camHome = { pos: new THREE.Vector3(-0.25, 1.4, 1.65), look: new THREE.Vector3(-0.2, 1.03, -0.5), lens: 25, sensor: 36 };
  let dollyBack = 0.65;
  let shiftX = 0;

  const computeDollyBack = () => {
    const isNarrow = camera.aspect < 1.2;
    const keys = isNarrow
      ? ['pc', 'about', 'message', 'resume', 'projects', 'player', 'board', 'dontpress', 'clock', 'decor', 'plant', 'latte']
      : ['pc', 'about', 'message', 'resume', 'projects', 'player', 'board', 'dontpress', 'clock', 'decor'];
    const fwd = camHome.look.clone().sub(camHome.pos).normalize();
    const up = new THREE.Vector3(0, 1, 0);
    const right = fwd.clone().cross(up).normalize();
    const camUp = right.clone().cross(fwd);
    const tanHalfY = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const limY = tanHalfY * 0.84;
    const limX = tanHalfY * Math.min(camera.aspect, 2.4) * (isNarrow ? 0.96 : 0.92);
    const box = new THREE.Box3();
    const pt = new THREE.Vector3();

    let back = 0;
    let count = 0;
    const origin = camHome.pos.clone();
    for (const k of keys) {
      if (!props[k]?.obj) continue;
      count++;
      box.setFromObject(props[k].obj);
      for (let i = 0; i < 8; i++) {
        pt.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(origin);
        const m = pt.dot(fwd);
        const h = Math.abs(pt.dot(right));
        const v = Math.abs(pt.dot(camUp));
        back = Math.max(back, h / limX - m, v / limY - m);
      }
    }
    if (count > 0) {
      dollyBack = back;
    }
    shiftX = 0;
    if (isNarrow && count > 0) {
      const fullBox = new THREE.Box3();
      for (const k of keys) if (props[k]?.obj) fullBox.expandByObject(props[k].obj);
      shiftX = fullBox.getCenter(new THREE.Vector3()).x - camHome.look.x;
    }
  };

  const getHomePosAndLook = () => {
    const fwd = camHome.look.clone().sub(camHome.pos).normalize();
    const pos = camHome.pos.clone().addScaledVector(fwd, -dollyBack);
    const look = camHome.look.clone();
    pos.x += shiftX;
    look.x += shiftX;
    return { pos, look };
  };
  const camCurrent = {
    pos: camHome.pos.clone(),
    look: camHome.look.clone(),
    driftX: 0,
    driftY: 0,
    targetDriftX: 0,
    targetDriftY: 0,
    yaw: 0,
    targetYaw: 0,
    power: 1.0
  };

  let currentMode = 'home';
  let blackoutActive = false;
  let hoveredProp = null;
  let isDragging = false;
  let dragMoved = false;
  let dragStart = { x: 0, y: 0, yaw: 0 };

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const clock = new THREE.Clock();

  const updateSize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    const baseTan = camHome.sensor / 2 / camHome.lens;
    let fovRad;
    if (camera.aspect >= 16 / 9) {
      fovRad = 2 * Math.atan(baseTan / Math.min(camera.aspect, 2.4));
    } else if (camera.aspect >= 1.2) {
      fovRad = 2 * Math.atan(baseTan / (16 / 9));
    } else {
      fovRad = 2 * Math.atan((baseTan / (16 / 9)) * 1.25);
    }
    camera.fov = THREE.MathUtils.radToDeg(fovRad);
    camera.updateProjectionMatrix();
    computeDollyBack();
    if (currentMode === 'home') {
      const home = getHomePosAndLook();
      camCurrent.pos.copy(home.pos);
      camCurrent.look.copy(home.look);
    }
    holoMonogram.material.uniforms.uScale.value =
      (h * renderer.getPixelRatio()) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  };
  updateSize();
  window.addEventListener('resize', updateSize);

  const loadRoom = async () => {
    const res = await fetch('./desk/scene.json');
    sceneData = await res.json();

    camHome.pos.set(...sceneData.camera.pos);
    camHome.look.set(...sceneData.camera.look);
    camHome.lens = sceneData.camera.lens;
    camHome.sensor = sceneData.camera.sensor;
    camCurrent.pos.copy(camHome.pos);
    camCurrent.look.copy(camHome.look);
    updateSize();

    const dracoLoader = new DRACOLoader().setDecoderPath('./draco/');
    const gltfLoader = new GLTFLoader().setDRACOLoader(dracoLoader);
    const gltf = await gltfLoader.loadAsync('./desk/room-phone.glb', (evt) => {
      if (evt.total) callbacks.onProgress?.(evt.loaded / evt.total);
    });

    let mainGlass = null;
    let windowGlass = null;

    gltf.scene.traverse((obj) => {
      if (!obj.isMesh) return;
      if (obj.name === 'MainGlass') {
        obj.material = new THREE.MeshBasicMaterial({ map: crtMonitor.texture });
        mainGlass = obj;
        return;
      }
      if (obj.name === 'WindowGlass') {
        windowGlass = obj;
        obj.visible = false;
        return;
      }
      const map = obj.material?.map;
      if (map) map.anisotropy = renderer.capabilities.getMaxAnisotropy();
      obj.material = new THREE.MeshBasicMaterial({ map });
    });

    scene.add(gltf.scene);
    gltf.scene.updateMatrixWorld(true);

    // Map interactive props
    for (const key of Object.keys(PROP_META)) {
      const obj = gltf.scene.getObjectByName(key);
      if (obj) {
        obj.traverse((c) => (c.userData.propName = key));
        props[key] = { obj, home: obj.position.clone() };
      }
    }

    // Hide original 'P' mesh from holoP and mount Kaushal's glowing 'K' point-cloud hologram above emitter
    const origHoloMesh = gltf.scene.getObjectByName('holoP');
    if (origHoloMesh) origHoloMesh.visible = false;

    const emitterPos = new THREE.Vector3(...(sceneData.holoEmitter || [0.78, 0.8125, -0.56]));
    const holoGroup = new THREE.Group();
    holoGroup.position.copy(emitterPos).add(new THREE.Vector3(0, 0.17, 0));
    holoMonogram.scale.setScalar(1.22);
    holoGroup.add(holoMonogram);
    scene.add(holoGroup);
    props.holoP = { obj: holoGroup, home: holoGroup.position.clone() };
    emitterGlow = createHoloEmitterGlow(scene, emitterPos);

    // Invisible hitbox for wall exploration board
    const decorHit = new THREE.Mesh(
      new THREE.PlaneGeometry(1.12, 0.72),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    decorHit.position.set(-0.98, 1.09, -0.7);
    decorHit.userData.propName = 'decor';
    scene.add(decorHit);
    props.decorHit = { obj: decorHit };

    // Invisible larger hitbox for red button
    if (props.dontpressCap) {
      const dpHit = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 16, 12),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      dpHit.position.copy(props.dontpressCap.obj.getWorldPosition(new THREE.Vector3()));
      dpHit.userData.propName = 'dontpress';
      scene.add(dpHit);
      props.dontpressHit = { obj: dpHit };
    }

    // Apply Kaushal-customized overlays & baked shaders
    const setMesh = gltf.scene.getObjectByName('set');
    updateWalnut = await addWalnutFinish(setMesh, renderer);

    if (mainGlass && sceneData.screen) {
      const [s0, s1, , s3] = sceneData.screen.map((p) => new THREE.Vector3(...p));
      const dir = s1.clone().sub(s0).cross(s3.clone().sub(s0)).normalize();
      if (dir.dot(camHome.pos.clone().sub(s0)) < 0) dir.negate();
      updateCrtSpill(
        [setMesh, ...['pc', 'latte', 'about', 'message', 'messageFlap', 'resume', 'dontpress', 'dontpressCap'].map((k) => props[k]?.obj)].filter(Boolean),
        mainGlass,
        dir
      );
    }

    if (props.lamp && props.resume) lampCtrl = addLampPool(scene, props.resume.obj, props.lamp.obj);
    if (sceneData.photo && props.about) createAboutPhotoOverlay(scene, sceneData.photo, props.about.obj, portraitTex);
    if (sceneData.board) splitFlap = createSplitFlapOverlay(scene, sceneData.board, props.board?.obj, (n) => soundEngine.playFlapClick(n));
    if (props.clock) flipClock = createFlipClock(scene, props.clock.obj);
    if (props.player) playerDisc = createPlayerAndDisc(scene, props.player.obj, props.record?.obj);
    if (props.projects) createWorksBadge(scene, props.projects.obj, WORKS_ITEMS.length);
    if (props.message) msgHolo = createMessageHolo(scene, camera, props.message.home);
    if (props.latte) latteSteam = createLatteSteam(scene, props.latte.obj, props.latte.home);
    if (props.resume) resumeCtrl = createResumeStack(scene, camera, props.resume.obj);
    wallExplore = createWallExploreDisplay(scene, sceneData, props.decor?.obj);

    if (windowGlass) {
      const viewData = await fetch('./desk/view.json').then((r) => r.json());
      cityBackdrop = createCityBackdrop(scene, camHome.pos, viewData);
    }

    chairCtrl = createRetroChair(scene);

    computeDollyBack();
    const home = getHomePosAndLook();
    camCurrent.pos.copy(home.pos);
    camCurrent.look.copy(home.look);

    await renderer.compileAsync(scene, camera);
    callbacks.onReady?.();
  };

  loadRoom().catch((err) => {
    console.error('Failed to load 3D desk room:', err);
    callbacks.onReady?.();
  });

  // Camera focus targets matching scene.json room geometry
  const views = {
    home: () => getHomePosAndLook(),
    about: () => ({ pos: new THREE.Vector3(-0.22, 1.06, 0.68), look: new THREE.Vector3(-0.14, 0.96, -0.35) }),
    projects: () => ({ pos: new THREE.Vector3(0.06, 1.16, 0.68), look: new THREE.Vector3(0.04, 1.12, -0.40) }),
    resume: () => ({ pos: new THREE.Vector3(0.46, 1.14, 0.42), look: new THREE.Vector3(0.58, 0.80, -0.18) }),
    decor: () => ({ pos: new THREE.Vector3(-0.80, 1.15, 0.05), look: new THREE.Vector3(-0.80, 1.15, -0.80) }),
    message: () => ({ pos: new THREE.Vector3(-0.56, 1.08, 0.56), look: new THREE.Vector3(-0.68, 0.77, -0.12) })
  };

  const focusView = (mode) => {
    currentMode = mode || 'home';
    const target = (views[currentMode] || views.home)();
    gsap.to(camCurrent.pos, { x: target.pos.x, y: target.pos.y, z: target.pos.z, duration: 1.05, ease: 'power3.inOut' });
    gsap.to(camCurrent.look, { x: target.look.x, y: target.look.y, z: target.look.z, duration: 1.05, ease: 'power3.inOut' });
    if (currentMode === 'home') camCurrent.targetYaw = 0;

    const crtModeMap = { home: 'HOME', about: 'ABOUT', projects: 'WORKS', resume: 'RESUME', decor: 'EXPLORATION', message: 'MESSAGE' };
    crtMonitor.setMode(crtModeMap[currentMode] || 'HOME');
  };

  const triggerBlackout = () => {
    if (blackoutActive) return;
    blackoutActive = true;
    soundEngine.playPropFoley('dontpress');
    callbacks.onTip?.('POWER OVERLOAD // REBOOTING...');

    const cap = props.dontpressCap?.obj;
    if (cap) {
      const baseY = props.dontpressCap.home.y;
      gsap.timeline().to(cap.position, { y: baseY - 0.008, duration: 0.08 }).to(cap.position, { y: baseY, duration: 0.25, ease: 'back.out(2)' });
    }

    gsap
      .timeline()
      .to(camCurrent, { power: 0.03, duration: 0.12 })
      .to(camCurrent, { power: 0.3, duration: 0.07 })
      .to(camCurrent, { power: 0.02, duration: 1.5 })
      .add(() => {
        soundEngine.playPowerRestore();
        splitFlap?.skip();
      })
      .to(camCurrent, {
        power: 1.0,
        duration: 0.65,
        ease: 'power2.out',
        onComplete: () => {
          blackoutActive = false;
          callbacks.onTip?.('');
        }
      });
  };

  const pickProp = (cx, cy) => {
    const rect = canvas.getBoundingClientRect();
    ndc.x = ((cx - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((cy - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(Object.values(props).map((p) => p.obj), true);
    for (const h of hits) {
      const k = h.object.userData?.propName;
      if (k && PROP_META[k]) return k;
    }
    return null;
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (callbacks.isBlocked?.()) return;
    isDragging = true;
    dragMoved = false;
    dragStart = { x: e.clientX, y: e.clientY, yaw: camCurrent.targetYaw };
  });

  window.addEventListener('pointermove', (e) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    camCurrent.targetDriftX = nx * (currentMode === 'home' ? 0.05 : 0.015);
    camCurrent.targetDriftY = -ny * (currentMode === 'home' ? 0.025 : 0.008);

    if (isDragging) {
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      if (Math.hypot(dx, dy) > 6) dragMoved = true;
      camCurrent.targetYaw = THREE.MathUtils.clamp(dragStart.yaw + dx * 0.0018, -0.35, 0.35);
    }

    if (callbacks.isBlocked?.()) {
      canvas.style.cursor = 'default';
      return;
    }

    const found = pickProp(e.clientX, e.clientY);
    if (found !== hoveredProp) {
      hoveredProp = found;
      const meta = found ? PROP_META[found] : null;
      if (meta && !meta.noHover) {
        canvas.style.cursor = 'pointer';
        callbacks.onTip?.(meta.label);
        soundEngine.playPropFoley(found, true);
      } else {
        canvas.style.cursor = isDragging ? 'grabbing' : 'grab';
        callbacks.onTip?.(meta?.clock ? meta.label : '');
      }
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    if (dragMoved || callbacks.isBlocked?.()) return;

    const hit = pickProp(e.clientX, e.clientY);
    if (!hit) return;
    const meta = PROP_META[hit];
    if (!meta) return;

    if (meta.action) {
      soundEngine.playPropFoley(hit);
      callbacks.onAction?.(meta.action);
    } else if (meta.step) {
      wallExplore?.step(meta.step);
      soundEngine.playPropFoley(hit);
    } else if (meta.lamp) {
      const isOn = lampCtrl?.toggle();
      updateWalnut(isOn ? 1 : 0);
      soundEngine.playPropFoley('lamp');
    } else if (meta.press) {
      triggerBlackout();
    } else if (hit === 'clock') {
      soundEngine.playPropFoley('clock');
      callbacks.onTip?.(meta.label);
    } else if (hit === 'board') {
      splitFlap?.skip();
    } else if (hit === 'latte' || hit === 'plant') {
      soundEngine.playPropFoley(hit);
    }
  });

  let rafId = 0;
  const animate = () => {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    camCurrent.driftX = THREE.MathUtils.lerp(camCurrent.driftX, camCurrent.targetDriftX, 0.08);
    camCurrent.driftY = THREE.MathUtils.lerp(camCurrent.driftY, camCurrent.targetDriftY, 0.08);
    camCurrent.yaw = THREE.MathUtils.lerp(camCurrent.yaw, camCurrent.targetYaw, 0.1);

    camera.position.set(
      camCurrent.pos.x + camCurrent.driftX,
      camCurrent.pos.y + camCurrent.driftY,
      camCurrent.pos.z
    );
    const look = camCurrent.look.clone();
    if (Math.abs(camCurrent.yaw) > 0.0001) {
      look.sub(camera.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), camCurrent.yaw).add(camera.position);
    }
    camera.lookAt(look);
    camera.updateMatrixWorld();

    crtMonitor.update(elapsed, camCurrent.power);
    splitFlap?.update(elapsed, dt);
    flipClock?.update(dt);
    latteSteam?.update(dt, elapsed);
    wallExplore?.update(elapsed, currentMode === 'decor');
    emitterGlow?.update(elapsed, camCurrent.power > 0.2);
    msgHolo?.update(elapsed, camCurrent.power > 0.2);
    cityBackdrop?.update(elapsed, camCurrent.power);
    resumeCtrl?.update();
    updateCrtSpill(camCurrent.power);

    if (playerDisc) {
      if (soundEngine.isPlaying) playerDisc.discMesh.rotation.z -= dt * 2.1;
      playerDisc.updateStatus(soundEngine.isPlaying, soundEngine.volumeLevel);
    }

    if (chairCtrl) {
      chairCtrl.visible = camera.aspect >= 1.2 || camera.position.z > 1.3;
    }

    holoMonogram.material.uniforms.uTime.value = elapsed;
    holoMonogram.rotation.y = elapsed * 0.45;
    holoMonogram.material.uniforms.uOpacity.value = camCurrent.power;
    holoMonogram.material.uniforms.uPulse.value = THREE.MathUtils.lerp(
      holoMonogram.material.uniforms.uPulse.value,
      hoveredProp === 'holoP' ? 0.85 : 0,
      0.1
    );

    finishPass.uniforms.uTime.value = elapsed;
    finishPass.uniforms.uPower.value = camCurrent.power;

    composer.render();
  };
  animate();

  return {
    focusView,
    openResumeReader(open) {
      if (open) resumeCtrl?.open(callbacks.onResumePage);
      else resumeCtrl?.close();
    },
    setResumePage(idx) {
      soundEngine.playPropFoley('resume');
      resumeCtrl?.setPage(idx, callbacks.onResumePage);
    },
    stepWallExploration(delta) {
      wallExplore?.step(delta);
    },
    dispose() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateSize);
      renderer.dispose();
    }
  };
}
