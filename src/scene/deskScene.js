import * as THREE from 'three';
import gsap from 'gsap';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { buildDeskRoom } from './props.js';
import { soundEngine } from '../audio/sound.js';

const VignetteGrainShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uPower: { value: 1.0 }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uPower;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      float n = hash(vUv * 960.0 + fract(uTime * 7.0) * 100.0) - 0.5;
      float luma = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      float grain = mix(0.002, 0.008, smoothstep(0.01, 0.2, luma));
      c.rgb += n * grain;
      float v = 1.0 - smoothstep(0.38, 1.15, length(vUv - 0.5));
      c.rgb *= mix(0.84, 1.0, v);
      c.rgb *= uPower;
      gl_FragColor = c;
    }
  `
};

export function createDeskScene(canvas, callbacks = {}) {
  const forcedTime = new URLSearchParams(location.search).get('time');
  const istHour = (new Date().getUTCHours() + 5.5) % 24;
  const isDay =
    forcedTime === 'day' ||
    forcedTime === 'sunset' ||
    (forcedTime !== 'night' && istHour >= 6 && istHour < 18);

  document.documentElement.dataset.time = isDay ? 'sunset' : 'night';

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#05070d');
  scene.fog = new THREE.FogExp2('#05070d', 0.14);

  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.04, 30);

  // Camera home & focused view presets
  const views = {
    home: {
      pos: new THREE.Vector3(-0.18, 1.38, 1.48),
      look: new THREE.Vector3(-0.14, 1.04, -0.45)
    },
    about: {
      pos: new THREE.Vector3(-0.22, 1.05, 0.52),
      look: new THREE.Vector3(-0.14, 0.94, -0.35)
    },
    projects: {
      pos: new THREE.Vector3(0.08, 1.12, 0.54),
      look: new THREE.Vector3(0.06, 1.04, -0.46)
    },
    resume: {
      pos: new THREE.Vector3(0.46, 1.24, 0.55),
      look: new THREE.Vector3(0.54, 0.82, -0.15)
    },
    decor: {
      pos: new THREE.Vector3(-0.98, 1.16, 0.02),
      look: new THREE.Vector3(-0.98, 1.15, -0.82)
    },
    message: {
      pos: new THREE.Vector3(-0.56, 1.16, 0.58),
      look: new THREE.Vector3(-0.66, 0.78, -0.12)
    }
  };

  const camState = {
    pos: views.home.pos.clone(),
    look: views.home.look.clone(),
    driftX: 0,
    driftY: 0,
    targetDriftX: 0,
    targetDriftY: 0,
    power: 1.0
  };

  // Postprocessing pipeline
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    isDay ? 0.32 : 0.42,
    0.45,
    0.72
  );
  composer.addPass(bloomPass);
  const finishPass = new ShaderPass(VignetteGrainShader);
  composer.addPass(finishPass);
  composer.addPass(new OutputPass());

  const room = buildDeskRoom(scene, isDay, (flips) => soundEngine.playFlapClick(flips));

  // State
  let currentMode = 'home';
  let lampOn = true;
  let powerBlackout = false;
  let resumePageIndex = 0;
  let resumeOpen = false;
  let explorationIndex = 0;
  let plantSway = 0;
  let hoveredProp = null;
  let isDragging = false;
  let dragMoved = false;
  let pointerDownXY = { x: 0, y: 0 };

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const clock = new THREE.Clock();

  const updateCameraSize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    // Widen FOV slightly on narrow portrait phones so full desk stays framed
    camera.fov = camera.aspect < 1.0 ? 52 : camera.aspect < 1.3 ? 44 : 38;
    camera.updateProjectionMatrix();
    room.holoMonogram.material.uniforms.uScale.value =
      (h * renderer.getPixelRatio()) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  };
  updateCameraSize();
  window.addEventListener('resize', updateCameraSize);

  const focusView = (modeName, duration = 1.05) => {
    const preset = views[modeName] || views.home;
    currentMode = modeName;

    gsap.to(camState.pos, {
      x: preset.pos.x,
      y: preset.pos.y,
      z: preset.pos.z,
      duration,
      ease: 'power3.out'
    });
    gsap.to(camState.look, {
      x: preset.look.x,
      y: preset.look.y,
      z: preset.look.z,
      duration,
      ease: 'power3.out'
    });

    // Update CRT screen mode
    const crtModeMap = {
      home: 'HOME',
      about: 'ABOUT',
      projects: 'WORKS',
      resume: 'RESUME',
      decor: 'EXPLORE',
      message: 'MAIL'
    };
    room.crtScreen.setMode(crtModeMap[modeName] || 'HOME');
  };

  const openResumeReader = (open) => {
    resumeOpen = open;
    if (open) {
      resumePageIndex = 0;
      room.resumeReader.visible = true;
      room.resumeReader.position.set(0.58, 0.78, -0.15);
      room.resumeReader.rotation.set(-Math.PI / 2, 0, -0.2);

      // Compute position right in front of the resume camera
      const targetPos = new THREE.Vector3(0, 0, -0.68).applyMatrix4(camera.matrixWorld);
      gsap.to(room.resumeReader.position, {
        x: views.resume.pos.x + (views.resume.look.x - views.resume.pos.x) * 0.62,
        y: views.resume.pos.y + (views.resume.look.y - views.resume.pos.y) * 0.62,
        z: views.resume.pos.z + (views.resume.look.z - views.resume.pos.z) * 0.62,
        duration: 0.85,
        ease: 'power3.out'
      });
      gsap.to(room.resumeReader.rotation, {
        x: -0.42,
        y: 0.14,
        z: 0,
        duration: 0.85,
        ease: 'power3.out'
      });
      syncResumePages();
    } else {
      gsap.to(room.resumeReader.position, {
        x: 0.58,
        y: 0.76,
        z: -0.15,
        duration: 0.55,
        ease: 'power2.in',
        onComplete: () => {
          if (!resumeOpen) room.resumeReader.visible = false;
        }
      });
      gsap.to(room.resumeReader.rotation, {
        x: -Math.PI / 2,
        y: 0,
        z: -0.22,
        duration: 0.55
      });
    }
  };

  const syncResumePages = () => {
    room.readerPages.forEach((mesh, idx) => {
      const isActive = idx === resumePageIndex;
      gsap.to(mesh.position, {
        x: isActive ? 0 : idx < resumePageIndex ? -0.34 : 0.025,
        z: isActive ? 0.008 : -0.006,
        duration: 0.45,
        ease: 'power3.out'
      });
      gsap.to(mesh.rotation, {
        z: isActive ? 0 : idx < resumePageIndex ? 0.12 : -0.04,
        duration: 0.45,
        ease: 'power3.out'
      });
    });
    callbacks.onResumePage?.(resumePageIndex, room.readerPages.length);
  };

  const setResumePage = (idx) => {
    const count = room.readerPages.length;
    resumePageIndex = ((idx % count) + count) % count;
    soundEngine.playPropFoley('resume');
    syncResumePages();
  };

  const stepWallExploration = (delta) => {
    const len = room.explorationTextures.length;
    explorationIndex = (explorationIndex + delta + len) % len;
    room.ipadScreenMat.map = room.explorationTextures[explorationIndex];
    room.ipadScreenMat.needsUpdate = true;
    soundEngine.playPropFoley('exploreNext');
  };

  const triggerLamp = () => {
    lampOn = !lampOn;
    soundEngine.playPropFoley('lamp');
    gsap.to(room.lampSpot, { intensity: lampOn ? 3.4 : 0, duration: 0.15 });
    gsap.to(room.bulbMat, { emissiveIntensity: lampOn ? 2.2 : 0.05, duration: 0.15 });
  };

  const triggerBlackoutEasterEgg = () => {
    if (powerBlackout) return;
    powerBlackout = true;
    soundEngine.playPropFoley('dontpress');
    callbacks.onTip?.('POWER OVERLOAD // REBOOTING DESK...');

    // Physical button push
    const cap = room.props.dontpress.cap;
    gsap.timeline()
      .to(cap.position, { y: 0.023, duration: 0.08 })
      .to(cap.position, { y: 0.032, duration: 0.25, ease: 'back.out(2)' });

    gsap.timeline()
      .to(camState, { power: 0.04, duration: 0.12 })
      .to(camState, { power: 0.35, duration: 0.07 })
      .to(camState, { power: 0.02, duration: 0.15 })
      .to(camState, { power: 0.02, duration: 1.45 })
      .add(() => {
        soundEngine.playPowerRestore();
        room.splitFlap.skip();
      })
      .to(camState, {
        power: 1.0,
        duration: 0.65,
        ease: 'power2.out',
        onComplete: () => {
          powerBlackout = false;
          callbacks.onTip?.('');
        }
      });
  };

  // --- Pointer / Raycast Interaction ---
  const propRoots = Object.values(room.props).map((p) => p.obj);

  const pickProp = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(propRoots, true);
    for (const hit of hits) {
      const propName = hit.object.userData?.propName;
      if (propName && room.props[propName]) {
        return propName;
      }
    }
    return null;
  };

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    dragMoved = false;
    pointerDownXY = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener('pointermove', (e) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;

    if (isDragging) {
      const dx = e.clientX - pointerDownXY.x;
      const dy = e.clientY - pointerDownXY.y;
      if (Math.hypot(dx, dy) > 6) dragMoved = true;
      camState.targetDriftX = THREE.MathUtils.clamp(-dx * 0.0009, -0.18, 0.18);
      camState.targetDriftY = THREE.MathUtils.clamp(dy * 0.0006, -0.1, 0.1);
    } else if (currentMode === 'home') {
      camState.targetDriftX = nx * 0.065;
      camState.targetDriftY = -ny * 0.035;
    } else {
      camState.targetDriftX = nx * 0.015;
      camState.targetDriftY = -ny * 0.01;
    }

    if (callbacks.isBlocked?.()) {
      canvas.style.cursor = 'default';
      return;
    }

    const found = pickProp(e.clientX, e.clientY);
    if (found !== hoveredProp) {
      hoveredProp = found;
      const info = found ? room.props[found] : null;
      if (info && !info.noHover) {
        canvas.style.cursor = 'pointer';
        callbacks.onTip?.(info.label);
        soundEngine.playPropFoley(found, true);
        if (found === 'message' && info.flap) {
          gsap.to(info.flap.rotation, { x: -0.45, duration: 0.25 });
        }
      } else {
        canvas.style.cursor = isDragging ? 'grabbing' : 'grab';
        callbacks.onTip?.(info?.noHover && info?.clock ? info.label : '');
        if (room.props.message?.flap) {
          gsap.to(room.props.message.flap.rotation, { x: 0, duration: 0.25 });
        }
      }
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    if (dragMoved || callbacks.isBlocked?.()) return;

    const hit = pickProp(e.clientX, e.clientY);
    if (!hit) return;

    switch (hit) {
      case 'pc':
      case 'projects':
        soundEngine.playPropFoley(hit);
        callbacks.onAction?.('projects');
        break;
      case 'about':
        soundEngine.playPropFoley('about');
        callbacks.onAction?.('about');
        break;
      case 'resume':
        soundEngine.playPropFoley('resume');
        callbacks.onAction?.('resume');
        break;
      case 'decor':
        soundEngine.playPropFoley('decor');
        callbacks.onAction?.('decor');
        break;
      case 'exploreBack':
        stepWallExploration(-1);
        break;
      case 'exploreNext':
        stepWallExploration(1);
        break;
      case 'message':
        soundEngine.playPropFoley('message');
        callbacks.onAction?.('message');
        break;
      case 'player':
      case 'record':
        soundEngine.playPropFoley('player');
        callbacks.onAction?.('music');
        break;
      case 'holoP':
        soundEngine.playPropFoley('holoP');
        callbacks.onAction?.('holo');
        break;
      case 'lamp':
        triggerLamp();
        break;
      case 'dontpress':
        triggerBlackoutEasterEgg();
        break;
      case 'latte':
        soundEngine.playPropFoley('latte');
        break;
      case 'clock':
        soundEngine.playPropFoley('clock');
        callbacks.onTip?.(room.props.clock.label);
        break;
      case 'plant':
        soundEngine.playPropFoley('plant');
        plantSway = 1.0;
        break;
      case 'board':
        room.splitFlap.skip();
        break;
      default:
        break;
    }
  });

  // --- Animation Loop ---
  let rafId = 0;
  const animate = () => {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    // Smooth pointer drift
    camState.driftX = THREE.MathUtils.lerp(camState.driftX, camState.targetDriftX, 0.08);
    camState.driftY = THREE.MathUtils.lerp(camState.driftY, camState.targetDriftY, 0.08);

    camera.position.set(
      camState.pos.x + camState.driftX,
      camState.pos.y + camState.driftY,
      camState.pos.z
    );
    camera.lookAt(camState.look);

    // Update dynamic textures & shaders
    room.splitFlap.update(elapsed, dt);
    room.crtScreen.update(elapsed, dt, camState.power);
    room.cityWindow.update(elapsed);
    room.clockTex.update();

    // Holo monogram rotation & pulse
    room.holoMonogram.material.uniforms.uTime.value = elapsed;
    room.holoMonogram.rotation.y = elapsed * 0.45;
    const pulseTarget = hoveredProp === 'holoP' ? 0.85 : 0.0;
    room.holoMonogram.material.uniforms.uPulse.value = THREE.MathUtils.lerp(
      room.holoMonogram.material.uniforms.uPulse.value,
      pulseTarget,
      0.1
    );

    // Spin vinyl record when music plays
    if (soundEngine.isPlaying) {
      room.props.record.obj.rotation.y -= dt * 1.85;
    }

    // Coffee steam particles
    room.props.latte.puffs.forEach((p, idx) => {
      const t = (elapsed * 0.28 + p.userData.phase) % 1;
      p.position.set(
        Math.sin(elapsed * 1.4 + idx) * 0.008,
        0.09 + t * 0.11,
        Math.cos(elapsed * 1.1 + idx) * 0.006
      );
      p.scale.setScalar(0.6 + t * 1.4);
      p.material.opacity = Math.sin(t * Math.PI) * 0.16;
    });

    // Plant sway decay
    if (plantSway > 0.001) {
      plantSway *= 0.94;
      room.props.plant.foliage.rotation.z = Math.sin(elapsed * 14) * 0.08 * plantSway;
    }

    // Power blackout dimming
    finishPass.uniforms.uTime.value = elapsed;
    finishPass.uniforms.uPower.value = camState.power;
    room.crtSpill.intensity = (powerBlackout ? 0.1 : 0.85) * camState.power;
    room.holoLight.intensity = 0.65 * camState.power;

    composer.render();
  };
  animate();

  return {
    focusView,
    openResumeReader,
    setResumePage,
    stepWallExploration,
    dispose() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateCameraSize);
      renderer.dispose();
    }
  };
}
