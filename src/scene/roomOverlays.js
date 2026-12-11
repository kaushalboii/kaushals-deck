import * as THREE from 'three';
import gsap from 'gsap';
import { BOARD_MESSAGES, EXPLORATIONS, RESUME_PAGES } from '../data/portfolio.js';

function getIST() {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const ist = new Date(utc + 330 * 60000);
  const hh = String(ist.getHours()).padStart(2, '0');
  const mm = String(ist.getMinutes()).padStart(2, '0');
  return { hh, mm, hhmm: `${hh}:${mm}` };
}

function makeRadialSpriteTexture(innerColor, outerColor) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, innerColor);
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Walnut wood grain & satin lacquer sheen on the baked desk surface.
 */
export async function addWalnutFinish(setMesh, renderer) {
  if (!setMesh?.material) return;
  const loader = new THREE.TextureLoader();
  try {
    const [colorTex, finishTex] = await Promise.all([
      loader.loadAsync('./desk/materials/desk-wood-color-phone.jpg'),
      loader.loadAsync('./desk/materials/desk-wood-finish-phone.webp')
    ]);
    colorTex.colorSpace = THREE.SRGBColorSpace;
    colorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    finishTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const mat = setMesh.material;
    const prevCompile = mat.onBeforeCompile.bind(mat);
    const prevKey = mat.customProgramCacheKey();
    const lampUniform = { value: 1 };

    mat.onBeforeCompile = (shader, r) => {
      prevCompile(shader, r);
      shader.uniforms.uWalnutColor = { value: colorTex };
      shader.uniforms.uWalnutFinish = { value: finishTex };
      shader.uniforms.uWalnutLamp = lampUniform;
      shader.vertexShader =
        `varying vec3 vWalnutWorld;\nvarying float vWalnutUp;\n` +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `#include <project_vertex>
           vWalnutWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
           vWalnutUp = transformNormalByInverseViewMatrix(normalMatrix * normal, viewMatrix).y;`
        );
      shader.fragmentShader =
        `uniform sampler2D uWalnutColor;
         uniform sampler2D uWalnutFinish;
         uniform float uWalnutLamp;
         varying vec3 vWalnutWorld;
         varying float vWalnutUp;\n` +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `if (abs(vWalnutWorld.y - 0.75) < 0.012 && vWalnutUp > 0.68
            && abs(vWalnutWorld.x) < 0.877 && vWalnutWorld.z > -0.85 && vWalnutWorld.z < 0.052) {
            vec2 uv = vec2(vWalnutWorld.x * 0.55 + 0.5, -vWalnutWorld.z * 1.06 + 0.08);
            vec3 albedo = texture2D(uWalnutColor, uv).rgb;
            float tone = dot(albedo, vec3(0.2126, 0.7152, 0.0722)) / 0.068;
            vec3 hue = albedo / vec3(0.147, 0.049, 0.014);
            vec3 grain = clamp(mix(vec3(tone), hue, 0.25), 0.28, 2.15);
            outgoingLight *= mix(vec3(1.0), grain, 0.92);
            vec3 finish = texture2D(uWalnutFinish, uv).rgb;
            vec2 fibre = (finish.rg * 2.0 - 1.0) * 0.42;
            vec3 nrm = normalize(vec3(fibre.x, 1.0, -fibre.y));
            vec3 lampVec = vec3(0.91, 1.37, -0.36) - vWalnutWorld;
            vec3 toLamp = lampVec * inversesqrt(max(dot(lampVec, lampVec), 0.0001));
            vec3 eyeVec = cameraPosition - vWalnutWorld;
            vec3 toEye = eyeVec * inversesqrt(max(dot(eyeVec, eyeVec), 0.0001));
            vec3 hSum = toLamp + toEye;
            vec3 halfAngle = hSum * inversesqrt(max(dot(hSum, hSum), 0.0001));
            float ndh = clamp(dot(nrm, halfAngle), 0.0001, 1.0);
            float sheen = pow(ndh, mix(74.0, 9.0, finish.b));
            float lampPool = 1.0 - smoothstep(0.08, 0.57, distance(vWalnutWorld.xz, vec2(0.60, -0.19)));
            outgoingLight += vec3(0.076, 0.045, 0.023) * (sheen * lampPool * uWalnutLamp);
          }
          #include <opaque_fragment>`
        );
    };
    mat.customProgramCacheKey = () => `${prevKey}:walnut`;
    mat.needsUpdate = true;
    return (v) => { lampUniform.value = v; };
  } catch {
    return () => {};
  }
}

/**
 * Blue CRT monitor glow spilling onto the desk & nearby props.
 */
export function addCrtSpill(meshes, screenMesh, screenDir) {
  const source = { value: new THREE.Vector3() };
  const dir = { value: screenDir.clone() };
  const power = { value: 0.65 };

  for (const m of meshes) {
    if (!m?.material) continue;
    const mat = m.material;
    const prevCompile = mat.onBeforeCompile.bind(mat);
    const prevKey = mat.customProgramCacheKey();
    mat.onBeforeCompile = (shader, r) => {
      prevCompile(shader, r);
      shader.uniforms.uDeskScreenSource = source;
      shader.uniforms.uDeskScreenDirection = dir;
      shader.uniforms.uDeskScreenPower = power;
      shader.vertexShader =
        `varying vec3 vDeskWorld;\nvarying vec3 vDeskNormal;\n` +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `#include <project_vertex>
           vDeskWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
           vDeskNormal = transformNormalByInverseViewMatrix(normalMatrix * normal, viewMatrix);`
        );
      shader.fragmentShader =
        `uniform vec3 uDeskScreenSource;
         uniform vec3 uDeskScreenDirection;
         uniform float uDeskScreenPower;
         varying vec3 vDeskWorld;
         varying vec3 vDeskNormal;\n` +
        shader.fragmentShader.replace(
          '#include <envmap_fragment>',
          `#include <envmap_fragment>
           vec3 ray = vDeskWorld - uDeskScreenSource;
           float range2 = max(dot(ray, ray), 0.004);
           vec3 rayDir = ray * inversesqrt(range2);
           float nLen = length(vDeskNormal);
           vec3 nNorm = nLen > 0.0001 ? vDeskNormal / nLen : vec3(0.0, 1.0, 0.0);
           float cone = smoothstep(0.02, 0.65, dot(rayDir, uDeskScreenDirection));
           float inc = max(dot(nNorm, -rayDir), 0.0);
           float falloff = (1.0 - smoothstep(0.12, 0.96, range2)) / (1.0 + 4.0 * range2);
           vec3 resp = sqrt(clamp(diffuseColor.rgb, 0.0, 1.0)) * 0.76 + 0.10;
           vec3 spill = clamp(vec3(0.10, 0.25, 0.64) * resp * (uDeskScreenPower * cone * inc * falloff), 0.0, 0.5);
           outgoingLight += spill;`
        );
    };
    mat.customProgramCacheKey = () => `${prevKey}:crt-spill`;
    mat.needsUpdate = true;
  }

  return (lvl) => {
    if (screenMesh) screenMesh.getWorldPosition(source.value);
    power.value = 0.68 * lvl;
  };
}

/**
 * Toggleable desk lamp pool shader on the baked set & resume.
 */
export function addLampPool(scene, resumeObj, lampObj) {
  const level = { value: 1 };
  const centre = resumeObj ? resumeObj.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(0.6, 0.75, -0.19);
  centre.y = 0.752;

  const targets = [scene.getObjectByName('set'), resumeObj].filter(Boolean);
  for (const obj of targets) {
    obj.traverse((child) => {
      if (!child.isMesh || !child.material) return;
      const mat = child.material;
      const prevCompile = mat.onBeforeCompile.bind(mat);
      const prevKey = mat.customProgramCacheKey();
      mat.onBeforeCompile = (shader, r) => {
        prevCompile(shader, r);
        shader.uniforms.uLampLevel = level;
        shader.uniforms.uLampCentre = { value: centre };
        shader.vertexShader =
          `varying vec3 vLampWorld;\n` +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>\nvLampWorld = (modelMatrix * vec4(position, 1.0)).xyz;`
          );
        shader.fragmentShader =
          `uniform float uLampLevel;\nuniform vec3 uLampCentre;\nvarying vec3 vLampWorld;\n` +
          shader.fragmentShader.replace(
            '#include <color_fragment>',
            `#include <color_fragment>
             vec2 lampOffset = (vLampWorld.xz - uLampCentre.xz) / vec2(0.62, 0.55);
             float poolMask = (1.0 - smoothstep(0.42, 1.0, length(lampOffset)))
               * (1.0 - smoothstep(0.012, 0.04, abs(vLampWorld.y - uLampCentre.y)));
             vec3 poolLight = mix(vec3(0.34, 0.37, 0.46), vec3(1.0), uLampLevel);
             diffuseColor.rgb *= mix(vec3(1.0), poolLight, poolMask);`
          );
      };
      mat.customProgramCacheKey = () => `${prevKey}:lamp-pool`;
      mat.needsUpdate = true;
    });
  }

  let on = true;
  return {
    toggle() {
      on = !on;
      gsap.to(level, { value: on ? 1 : 0, duration: 0.35, overwrite: true });
      lampObj?.traverse((c) => {
        if (c.isMesh && c.material?.color) {
          gsap.to(c.material.color, {
            r: on ? 1 : 0.45,
            g: on ? 1 : 0.45,
            b: on ? 1 : 0.5,
            duration: 0.3,
            overwrite: true
          });
        }
      });
      return on;
    },
    isOn: () => on
  };
}

/**
 * Blue CRT Monitor texture (flipY = false for room-phone.glb MainGlass UV).
 */
export function createCrtMonitorScreen(portraitSourceCanvas) {
  const W = 1024;
  const H = 768;
  const buf = document.createElement('canvas');
  buf.width = W;
  buf.height = H;
  const bctx = buf.getContext('2d');

  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d');

  const texture = new THREE.CanvasTexture(out);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.flipY = false;

  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = 56;
  sampleCanvas.height = 56;
  const sctx = sampleCanvas.getContext('2d');

  const state = {
    title: 'KAUSHAL',
    sub: 'MOBILE & SYSTEMS',
    mode: 'HOME'
  };

  let lastDraw = -1;

  return {
    texture,
    setMode(mode, subOverride) {
      state.mode = mode || 'HOME';
      if (mode === 'HOME') {
        state.title = 'KAUSHAL';
        state.sub = 'MOBILE & SYSTEMS';
      } else {
        state.title = mode;
        state.sub = subOverride || `OPEN ${mode}`;
      }
      lastDraw = -1;
    },
    update(elapsed, power = 1) {
      if (elapsed - lastDraw < 0.08) return;
      lastDraw = elapsed;

      if (power < 0.05) {
        ctx.fillStyle = '#020714';
        ctx.fillRect(0, 0, W, H);
        texture.needsUpdate = true;
        return;
      }

      // Blue CRT base matching the reference monitor glow
      const grad = bctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#1e5bd8');
      grad.addColorStop(1, '#0b2c8f');
      bctx.fillStyle = grad;
      bctx.fillRect(0, 0, W, H);

      if (state.mode === 'ABOUT' && portraitSourceCanvas) {
        sctx.clearRect(0, 0, 56, 56);
        sctx.drawImage(portraitSourceCanvas, 0, 0, 56, 56);
        const px = sctx.getImageData(0, 0, 56, 56).data;
        const sx = 288;
        const sy = 156;
        const step = 8.4;
        for (let y = 0; y < 56; y++) {
          for (let x = 0; x < 56; x++) {
            const p = (y * 56 + x) * 4;
            const a = px[p + 3] / 255;
            if (a < 0.15) continue;
            const lum = (0.299 * px[p] + 0.587 * px[p + 1] + 0.114 * px[p + 2]) / 255;
            const rad = Math.max(0.8, lum * 3.6 * a);
            bctx.fillStyle = `rgba(232, 244, 255, ${0.35 + lum * 0.65})`;
            bctx.beginPath();
            bctx.arc(sx + x * step, sy + y * step, rad, 0, Math.PI * 2);
            bctx.fill();
          }
        }
        bctx.fillStyle = '#e8f0ff';
        bctx.font = '500 32px "Geist Mono", Menlo, monospace';
        bctx.fillText('C:\\> ABOUT  ·  KAUSHAL MARAN M', 60, 90);
        bctx.font = '400 24px "Geist Mono", Menlo, monospace';
        bctx.fillText('WILDARION TECH · VERIFIED GOOGLE PLAY DEV', 60, H - 64);
      } else {
        bctx.fillStyle = '#e8f0ff';
        bctx.font = '500 34px "Geist Mono", Menlo, monospace';
        bctx.fillText(`C:\\> ${state.sub}`, 60, 90);

        let fontSize = 126;
        bctx.font = `500 ${fontSize}px "Geist Mono", Menlo, monospace`;
        const w = bctx.measureText(state.title).width;
        if (w > W - 120) {
          fontSize = Math.max(36, Math.floor(fontSize * ((W - 120) / w)));
          bctx.font = `500 ${fontSize}px "Geist Mono", Menlo, monospace`;
        }
        bctx.fillText(state.title, 60, 400);

        if (Math.floor(elapsed * 2) % 2 === 0) {
          bctx.fillRect(60, 444, 34, 48);
        }
      }

      // Scanlines & vignette
      bctx.fillStyle = 'rgba(0, 10, 40, 0.16)';
      for (let y = 0; y < H; y += 4) bctx.fillRect(0, y, W, 2);

      const vig = bctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.85);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,10,40,0.45)');
      bctx.fillStyle = vig;
      bctx.fillRect(0, 0, W, H);

      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(buf, 0, 0);
      texture.needsUpdate = true;
    }
  };
}

/**
 * Overlays Kaushal's portrait on the desk photo frame + glowing orange ABOUT label.
 */
export function createAboutPhotoOverlay(scene, photoCorners, aboutObj, portraitTexture) {
  const [c0, c1, , c3] = photoCorners.map((c) => new THREE.Vector3(...c));
  const right = c1.clone().sub(c0);
  const up = c3.clone().sub(c0);
  const normal = right.clone().cross(up).normalize();
  const basis = new THREE.Matrix4().makeBasis(right.clone().normalize(), up.clone().normalize(), normal);

  const photoMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(right.length(), up.length()),
    new THREE.MeshBasicMaterial({ map: portraitTexture })
  );
  photoMesh.position.copy(c0).addScaledVector(right, 0.5).addScaledVector(up, 0.5).addScaledVector(normal, 0.0008);
  photoMesh.quaternion.setFromRotationMatrix(basis);
  scene.add(photoMesh);
  if (aboutObj) aboutObj.attach(photoMesh);

  // Orange neon ABOUT tag
  const lw = 0.1;
  const lh = 0.028;
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 168;
  const lctx = canvas.getContext('2d');
  lctx.translate(canvas.width / 2, canvas.height / 2);
  lctx.rotate(THREE.MathUtils.degToRad(-4));
  lctx.font = '600 104px "Geist Mono", monospace';
  lctx.textAlign = 'center';
  lctx.textBaseline = 'middle';
  lctx.fillStyle = '#ff7a1a';
  lctx.shadowColor = '#ff7a1a';
  lctx.shadowBlur = 24;
  lctx.fillText('ABOUT', 0, 0);
  lctx.shadowBlur = 0;
  lctx.fillText('ABOUT', 0, 0);

  const labelTex = new THREE.CanvasTexture(canvas);
  labelTex.colorSpace = THREE.SRGBColorSpace;
  const labelMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(lw, lh),
    new THREE.MeshBasicMaterial({ map: labelTex, transparent: true, depthWrite: false })
  );
  labelMesh.position
    .copy(c0)
    .addScaledVector(right, 0.5)
    .addScaledVector(up.clone().normalize(), -0.007)
    .addScaledVector(normal, 0.0014);
  labelMesh.quaternion.setFromRotationMatrix(basis);
  labelMesh.renderOrder = 2;
  scene.add(labelMesh);
  if (aboutObj) aboutObj.attach(labelMesh);
}

/**
 * Mechanical 2x18 split-flap board positioned on sceneData.board.
 */
export function createSplitFlapOverlay(scene, boardCorners, boardObj, onFlip = () => {}) {
  const COLS = 18;
  const ROWS = 2;
  const CHARSET = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/:.-+&';
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 380;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const [b0, b1, , b3] = boardCorners.map((c) => new THREE.Vector3(...c));
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(b0.distanceTo(b1), b0.distanceTo(b3)),
    new THREE.MeshBasicMaterial({ map: texture })
  );
  mesh.position.set((b0.x + b1.x) / 2, (b0.y + b3.y) / 2, b0.z + 0.004);
  mesh.userData.flicker = true;
  scene.add(mesh);
  if (boardObj) boardObj.attach(mesh);

  const cells = Array.from({ length: COLS * ROWS }, () => ({ char: ' ', target: ' ', delay: 0, flip: 0 }));
  let msgIdx = 0;
  let nextAt = 0.2;
  let dirty = true;

  const pad = (s) => {
    const clean = s.slice(0, COLS);
    const left = Math.max(0, Math.floor((COLS - clean.length) / 2));
    return (' '.repeat(left) + clean).padEnd(COLS).slice(0, COLS);
  };

  const setMsg = (idx) => {
    const { hhmm } = getIST();
    BOARD_MESSAGES[idx % BOARD_MESSAGES.length]
      .map((line) => pad(line.replace('{time}', hhmm)))
      .forEach((line, r) => {
        for (let c = 0; c < COLS; c++) {
          const cell = cells[r * COLS + c];
          cell.target = line[c];
          cell.delay = c * 0.025 + r * 0.07 + Math.random() * 0.07;
        }
      });
  };

  const draw = () => {
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, w, h);
    const cw = (w - 152) / COLS;
    const ch = (h - 24) / ROWS;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${Math.round(ch * 0.72)}px "Geist", "DIN Condensed", sans-serif`;

    cells.forEach((cell, i) => {
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      const x = 8 + col * (cw + 8);
      const y = 8 + row * (ch + 8);
      ctx.fillStyle = '#121418';
      ctx.fillRect(x, y, cw, ch);
      ctx.fillStyle = '#f2e7d2';
      ctx.fillText(cell.char, x + cw / 2, y + ch / 2 + 2);
      ctx.fillStyle = 'rgba(0,0,0,0.85)';
      ctx.fillRect(x, y + ch / 2 - 1.5, cw, 3);
    });
    texture.needsUpdate = true;
  };

  document.fonts?.ready?.then(() => { dirty = true; });

  return {
    skip() {
      nextAt = 0;
    },
    update(elapsed, dt) {
      if (elapsed > nextAt) {
        setMsg(msgIdx);
        msgIdx = (msgIdx + 1) % BOARD_MESSAGES.length;
        nextAt = elapsed + 12;
      }
      let flips = 0;
      for (const cell of cells) {
        if (cell.char !== cell.target) {
          if (cell.delay > 0) cell.delay -= dt;
          else {
            cell.flip += dt;
            if (cell.flip > 0.042) {
              cell.flip = 0;
              cell.char = CHARSET[(CHARSET.indexOf(cell.char) + 1) % CHARSET.length];
              flips++;
            }
          }
        }
      }
      if (flips) onFlip(flips);
      if (flips || dirty) {
        dirty = false;
        draw();
      }
    }
  };
}

/**
 * Live mechanical IST flip clock on the desk.
 */
export function createFlipClock(scene, clockObj) {
  const digits = [-0.0675, 0.0675].map((dx) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 212;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.1125, 0.093),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    mesh.position.set(-0.72 + dx, 0.8205, -0.5195);
    mesh.userData.flicker = true;
    scene.add(mesh);
    if (clockObj) clockObj.attach(mesh);
    return { canvas: c, ctx: c.getContext('2d'), tex, shown: '', next: '', fold: 1, painted: false };
  });

  const drawDigit = (d) => {
    const { ctx, canvas } = d;
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#0c0d10';
    ctx.fillRect(0, 0, w, h);
    ctx.font = '500 150px "Geist", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#efe9dc';

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h / 2);
    ctx.clip();
    ctx.fillText(d.fold < 0.5 ? d.shown : d.next, w / 2, h / 2 + 8);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, h / 2, w, h / 2);
    ctx.clip();
    ctx.fillText(d.fold < 1 ? d.shown : d.next, w / 2, h / 2 + 8);
    ctx.restore();

    if (d.fold > 0 && d.fold < 1) {
      const k = Math.abs(Math.cos(d.fold * Math.PI));
      ctx.fillStyle = '#16181c';
      const flapH = (h / 2) * k;
      ctx.fillRect(0, d.fold < 0.5 ? h / 2 - flapH : h / 2, w, flapH);
    }

    ctx.fillStyle = '#000';
    ctx.fillRect(0, h / 2 - 2, w, 4);
    d.tex.needsUpdate = true;
  };

  return {
    update(dt) {
      const { hh, mm } = getIST();
      const vals = [hh, mm];
      digits.forEach((d, idx) => {
        if (d.next !== vals[idx]) {
          d.shown = d.next || vals[idx];
          d.next = vals[idx];
          d.fold = d.shown === d.next ? 1 : 0;
          d.painted = false;
        }
        if (d.fold < 1) {
          d.fold = Math.min(1, d.fold + dt * 2.5);
          drawDigit(d);
        } else if (!d.painted) {
          d.painted = true;
          drawDigit(d);
        }
      });
    }
  };
}

/**
 * Spinning iridescent CD + PAUSED/PLAYING visualizer on the left audio deck.
 */
export function createPlayerAndDisc(scene, playerObj, origRecordObj) {
  // Iridescent disc
  const dc = document.createElement('canvas');
  dc.width = dc.height = 512;
  const dctx = dc.getContext('2d');
  const conic = dctx.createConicGradient(0, 256, 256);
  ['#cfd6e4', '#f4f6fb', '#9fc0ff', '#d9c6ff', '#ffb3c8', '#fff3c4', '#b8f0e0', '#cfd6e4'].forEach(
    (col, i, arr) => conic.addColorStop(i / (arr.length - 1), col)
  );
  dctx.fillStyle = conic;
  dctx.beginPath();
  dctx.arc(256, 256, 254, 0, Math.PI * 2);
  dctx.fill();
  dctx.strokeStyle = 'rgba(255,255,255,0.06)';
  for (let r = 70; r < 252; r += 3) {
    dctx.beginPath();
    dctx.arc(256, 256, r, 0, Math.PI * 2);
    dctx.stroke();
  }
  dctx.fillStyle = 'rgba(210,220,235,0.55)';
  dctx.beginPath();
  dctx.arc(256, 256, 70, 0, Math.PI * 2);
  dctx.fill();
  dctx.globalCompositeOperation = 'destination-out';
  dctx.beginPath();
  dctx.arc(256, 256, 22, 0, Math.PI * 2);
  dctx.fill();

  const discTex = new THREE.CanvasTexture(dc);
  discTex.colorSpace = THREE.SRGBColorSpace;
  const discMesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.066, 96),
    new THREE.MeshBasicMaterial({ map: discTex, transparent: true, color: '#c9ced8' })
  );
  discMesh.name = 'record';
  discMesh.position.set(-1.08, 0.765, -0.475);
  const backing = new THREE.Mesh(
    new THREE.CircleGeometry(0.071, 64),
    new THREE.MeshBasicMaterial({ color: '#06080d' })
  );
  backing.position.set(-1.08, 0.765, -0.4755);
  scene.add(backing, discMesh);
  if (origRecordObj) origRecordObj.visible = false;

  // PAUSED / PLAYING display
  const pc = document.createElement('canvas');
  pc.width = 768;
  pc.height = 144;
  const pctx = pc.getContext('2d');
  const pTex = new THREE.CanvasTexture(pc);
  pTex.colorSpace = THREE.SRGBColorSpace;
  const pMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.265, 0.05),
    new THREE.MeshBasicMaterial({ map: pTex })
  );
  if (playerObj) {
    pMesh.position.set(playerObj.position.x, 0.657, -0.479);
    scene.add(pMesh);
    playerObj.attach(pMesh);
  }

  let prevPlaying = null;
  let prevBars = -1;

  const updateStatus = (isPlaying, level) => {
    const bars = isPlaying ? Math.min(6, Math.max(1, Math.round(level))) : 0;
    if (prevPlaying === isPlaying && prevBars === bars) return;
    prevPlaying = isPlaying;
    prevBars = bars;

    pctx.fillStyle = '#05070d';
    pctx.fillRect(0, 0, pc.width, pc.height);
    pctx.fillStyle = isPlaying ? '#7fd4ff' : '#8d98b8';
    pctx.beginPath();
    pctx.arc(48, 72, 9, 0, Math.PI * 2);
    pctx.fill();
    pctx.font = '500 62px "Geist Mono", monospace';
    pctx.textBaseline = 'middle';
    pctx.fillText(isPlaying ? 'PLAYING' : 'PAUSED', 84, 75);

    for (let i = 0; i < 6; i++) {
      pctx.globalAlpha = isPlaying && i < bars ? 0.9 : 0.15;
      pctx.fillRect(570 + i * 27, 102 - i * 11, 16, 24 + i * 11);
    }
    pctx.globalAlpha = 1;
    pTex.needsUpdate = true;
  };
  updateStatus(false, 0);

  return { discMesh, updateStatus };
}

/**
 * Glowing 'WORKS 08' counter on the floppy rack.
 */
export function createWorksBadge(scene, projectsObj, count = 8) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 163;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#05070d';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#7fd4ff';
  ctx.beginPath();
  ctx.arc(52, 82, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '600 92px "Geist Mono", monospace';
  ctx.textBaseline = 'middle';
  ctx.fillText('WORKS', 92, 86);
  ctx.fillStyle = '#8d98b8';
  ctx.textAlign = 'right';
  ctx.fillText(String(count).padStart(2, '0'), 730, 86);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const w = 0.15;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, w * (c.height / c.width)),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  mesh.position.set(0.49, 0.77, -0.3955);
  mesh.userData.flicker = true;
  scene.add(mesh);
  if (projectsObj) projectsObj.attach(mesh);
}

/**
 * Floating cyan 'MESSAGE ME' hologram beam above the desk envelope.
 */
export function createMessageHolo(scene, camera, messageHome) {
  const c = document.createElement('canvas');
  c.width = 960;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.font = '600 104px "Geist Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(110, 200, 255, 0.9)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = 'rgb(190, 233, 255)';
  ctx.fillText('MESSAGE ME', c.width / 2, c.height / 2 + 8);
  ctx.shadowBlur = 0;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  for (let y = 0; y < c.height; y += 6) ctx.fillRect(0, y, c.width, 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const w = 0.26;
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(w, (16 / 120) * w),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  const basePos = messageHome.clone().add(new THREE.Vector3(0, 0.042, 0));
  label.position.copy(basePos);
  scene.add(label);

  const padSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeRadialSpriteTexture('rgba(190,235,255,1)', 'rgba(80,170,255,0)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  padSprite.scale.setScalar(0.032);
  padSprite.position.copy(messageHome).add(new THREE.Vector3(0, 0.004, 0));
  scene.add(padSprite);

  return {
    update(elapsed, on = true) {
      label.quaternion.copy(camera.quaternion);
      label.position.y = basePos.y + Math.sin(elapsed * 1.4) * 0.004;
      label.material.opacity = on ? 0.9 : 0;
      padSprite.material.opacity = on ? 0.7 : 0;
    }
  };
}

/**
 * Wall-mounted iPad Exploration screen (live preview + ticker + list).
 */
export function createWallExploreDisplay(scene, sceneData, decorObj) {
  if (!sceneData.explore) return null;

  const makeFace = (corners, name, colorScalar = 1) => {
    const [p0, p1, , p3] = corners.map((c) => new THREE.Vector3(...c));
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = Math.max(32, Math.round(512 * (p0.distanceTo(p3) / p0.distanceTo(p1))));
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false });
    mat.color.setScalar(colorScalar);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(p0.distanceTo(p1), p0.distanceTo(p3)), mat);
    mesh.position.set((p0.x + p1.x) / 2, (p0.y + p3.y) / 2, p0.z + 0.001);
    mesh.name = name;
    scene.add(mesh);
    if (decorObj) decorObj.attach(mesh);
    return { canvas, ctx: canvas.getContext('2d'), tex, mesh };
  };

  const screenFace = makeFace(sceneData.explore, 'exploreScreen', 0.85);
  const titleFace = sceneData.exploreTitle ? makeFace(sceneData.exploreTitle, 'exploreTitle', 1) : null;
  const tickerFace = sceneData.exploreTicker ? makeFace(sceneData.exploreTicker, 'exploreTicker', 0.9) : null;
  const listFace = sceneData.exploreList ? makeFace(sceneData.exploreList, 'exploreList', 0.85) : null;

  const images = EXPLORATIONS.map((item) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = item.src;
    img.onload = () => { dirty = true; };
    return img;
  });

  let index = 0;
  let nextAt = 4.5;
  let dirty = true;

  const drawTitle = () => {
    if (!titleFace) return;
    const { ctx, canvas, tex } = titleFace;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#7fd4ff';
    ctx.font = '500 28px "Geist Mono", monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText('EXPLORATION', 12, canvas.height / 2);
    ctx.textAlign = 'right';
    ctx.fillText(`${String(index + 1).padStart(2, '0')} / ${String(EXPLORATIONS.length).padStart(2, '0')}`, canvas.width - 12, canvas.height / 2);
    ctx.textAlign = 'left';
    tex.needsUpdate = true;
  };

  const drawScreen = () => {
    const { ctx, canvas, tex } = screenFace;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const img = images[index];
    if (img?.complete && img.naturalWidth) {
      const s = Math.min(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
      const dw = img.naturalWidth * s;
      const dh = img.naturalHeight * s;
      ctx.drawImage(img, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
    }
    tex.needsUpdate = true;
  };

  const drawList = () => {
    if (!listFace) return;
    const { ctx, canvas, tex } = listFace;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const cols = 2;
    const gap = 14;
    const cell = (canvas.width - gap) / cols;
    EXPLORATIONS.slice(0, 8).forEach((_, i) => {
      const img = images[i];
      const x = (i % cols) * (cell + gap);
      const y = Math.floor(i / cols) * (cell + gap);
      if (y > canvas.height) return;
      if (img?.complete && img.naturalWidth) {
        ctx.drawImage(img, x, y, cell, cell);
      } else {
        ctx.fillStyle = '#141c2e';
        ctx.fillRect(x, y, cell, cell);
      }
      if (i !== index) {
        ctx.fillStyle = 'rgba(7, 11, 20, 0.52)';
        ctx.fillRect(x, y, cell, cell);
      }
    });
    tex.needsUpdate = true;
  };

  const drawTicker = (elapsed) => {
    if (!tickerFace) return;
    const { ctx, canvas, tex } = tickerFace;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#7fd4ff';
    ctx.font = '500 28px "Geist Mono", monospace';
    ctx.textBaseline = 'middle';
    const label = `${EXPLORATIONS[index].title.toUpperCase()}  •  `;
    const w = ctx.measureText(label).width;
    const offset = (elapsed * 48) % w;
    for (let x = -offset; x < canvas.width; x += w) {
      ctx.fillText(label, x, canvas.height / 2);
    }
    tex.needsUpdate = true;
  };

  return {
    step(delta) {
      index = (index + delta + EXPLORATIONS.length) % EXPLORATIONS.length;
      nextAt = -1;
      dirty = true;
    },
    getIndex: () => index,
    update(elapsed, paused = false) {
      if (nextAt < 0) nextAt = elapsed + 8;
      if (!paused && elapsed > nextAt) {
        index = (index + 1) % EXPLORATIONS.length;
        nextAt = elapsed + 4.5;
        dirty = true;
      }
      if (dirty) {
        dirty = false;
        drawTitle();
        drawScreen();
        drawList();
      }
      drawTicker(elapsed);
    }
  };
}

/**
 * Latte foam + subtle steam puffs on the coffee cup.
 */
export function createLatteSteam(scene, latteObj, homePos) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(100, 85, 8, 128, 128, 128);
  g.addColorStop(0, '#9a6440');
  g.addColorStop(0.8, '#704126');
  g.addColorStop(1, '#442617');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const foam = new THREE.Mesh(
    new THREE.CircleGeometry(0.058, 64),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), polygonOffset: true, polygonOffsetFactor: -2 })
  );
  foam.rotation.x = -Math.PI / 2;
  foam.position.set(-0.44, 0.8406, -0.4);
  if (latteObj?.parent) {
    latteObj.parent.add(foam);
    latteObj.attach(foam);
  }

  const spriteTex = makeRadialSpriteTexture('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)');
  const base = homePos.clone().add(new THREE.Vector3(0, 0.06, 0));
  const puffs = Array.from({ length: 12 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: spriteTex, transparent: true, opacity: 0, depthWrite: false }));
    s.userData = { age: i / 12, speed: 0.6 + Math.random() * 0.4, seed: Math.random() * 10 };
    scene.add(s);
    return s;
  });

  return {
    update(dt, elapsed) {
      for (const p of puffs) {
        p.userData.age = (p.userData.age + dt * 0.35 * p.userData.speed) % 1;
        const a = p.userData.age;
        p.position.set(
          base.x + Math.sin(elapsed * 1.2 + p.userData.seed + a * 4) * 0.012 * a,
          base.y + a * 0.16,
          base.z + Math.cos(elapsed + p.userData.seed) * 0.006 * a
        );
        p.scale.setScalar(0.016 + a * 0.05);
        p.material.opacity = Math.sin(Math.PI * a) * 0.1;
      }
    }
  };
}

/**
 * Hologram emitter halo + vertical light cone.
 */
export function createHoloEmitterGlow(scene, emitterPos) {
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeRadialSpriteTexture('rgba(150,215,255,1)', 'rgba(80,170,255,0)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  sprite.scale.setScalar(0.11);
  sprite.position.copy(emitterPos).add(new THREE.Vector3(0, 0.006, 0));
  scene.add(sprite);

  const cone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.03, 0.16, 64, 1, true),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uStrength: { value: 0.16 } },
      vertexShader: `
        varying float vUp;
        varying float vFacing;
        void main() {
          vUp = uv.y;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vec3 n = normalize(normalMatrix * normal);
          vFacing = abs(dot(n, normalize(-mv.xyz)));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform float uStrength;
        varying float vUp;
        varying float vFacing;
        void main() {
          float height = smoothstep(1.0, 0.0, vUp) * smoothstep(0.0, 0.08, vUp);
          float edge = pow(max(vFacing, 0.0001), 1.6);
          gl_FragColor = vec4(vec3(0.45, 0.78, 1.0), height * edge * uStrength);
        }
      `
    })
  );
  cone.position.copy(emitterPos).add(new THREE.Vector3(0, 0.085, 0));
  scene.add(cone);

  return {
    update(elapsed, on = true) {
      const pulse = 0.85 + 0.15 * Math.sin(elapsed * 1.7);
      sprite.material.opacity = on ? pulse : 0;
      cone.material.uniforms.uStrength.value = on ? 0.16 * pulse : 0;
    }
  };
}

/**
 * City backdrop behind WindowGlass using /desk/view-gen.jpg + passing lit train.
 */
export function createCityBackdrop(scene, eyePos, viewData) {
  const dist = 22;
  const width = 2 * dist * (viewData.sensor / 2 / viewData.lens);
  const height = width / viewData.aspect;
  const photoTex = new THREE.TextureLoader().load('./desk/view-gen.jpg');
  photoTex.colorSpace = THREE.SRGBColorSpace;
  photoTex.anisotropy = 8;

  const mat = new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      tPhoto: { value: photoTex },
      uTime: { value: 0 },
      uCity: { value: 1 }
    },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform sampler2D tPhoto;
      uniform float uTime;
      uniform float uCity;
      varying vec2 vUv;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      void main() {
        vec3 c = pow(max(texture2D(tPhoto, vUv).rgb, vec3(0.0001)), vec3(2.2));
        float lum = dot(c, vec3(0.299, 0.587, 0.114));
        vec2 cell = floor(vUv * vec2(240.0, 160.0));
        float tw = 0.992 + 0.016 * sin(uTime * (0.05 + hash(cell) * 0.05) + hash(cell + 7.0) * 6.28);
        c *= mix(1.0, tw, smoothstep(0.5, 0.85, lum));
        c *= mix(0.05, 1.0, uCity);
        gl_FragColor = vec4(c, 1.0);
      }
    `
  });

  const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  plane.position.set(eyePos.x, eyePos.y + 1.6, eyePos.z - dist);
  plane.renderOrder = -2;
  scene.add(plane);

  return {
    update(elapsed, cityPower = 1) {
      mat.uniforms.uTime.value = elapsed;
      mat.uniforms.uCity.value = cityPower;
    }
  };
}

/**
 * Retro leather & chrome chair in front of the desk.
 */
export function createRetroChair(scene) {
  const chair = new THREE.Group();
  chair.position.set(0.08, 0, 0.42);
  chair.rotation.y = 0.22;

  const shellMat = new THREE.MeshStandardMaterial({ color: '#2b1b12', roughness: 0.55 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: '#1e120c', roughness: 0.6 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#d8dce6', metalness: 0.92, roughness: 0.2 });

  const loader = new THREE.TextureLoader();
  Promise.all([
    loader.loadAsync('./desk/materials/leather-normal.jpg'),
    loader.loadAsync('./desk/materials/leather-rough.jpg')
  ])
    .then(([nrm, rgh]) => {
      for (const t of [nrm, rgh]) {
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(2, 2);
      }
      shellMat.normalMap = cushionMat.normalMap = nrm;
      shellMat.roughnessMap = cushionMat.roughnessMap = rgh;
      shellMat.needsUpdate = cushionMat.needsUpdate = true;
    })
    .catch(() => {});

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.44), shellMat);
  seat.position.set(0, 0.45, 0);
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.035, 0.38), cushionMat);
  cushion.position.set(0, 0.5, -0.01);

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.4, 0.08), shellMat);
  back.position.set(0, 0.72, 0.21);
  back.rotation.x = 0.14;

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.35, 16), chromeMat);
  stem.position.set(0, 0.24, 0);

  chair.add(seat, cushion, back, stem);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, 0.28), chromeMat);
    leg.position.set(Math.sin(a) * 0.14, 0.055, Math.cos(a) * 0.14);
    leg.rotation.y = a;
    chair.add(leg);
  }
  scene.add(chair);
  return chair;
}

/**
 * Stamped RESUME cover sheet on the desk + liftable 2-page 3D paper reader.
 */
export function createResumeStack(scene, camera, resumeObj) {
  const W = 1024;
  const H = 1448;

  const makePaper = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ece4d2';
    ctx.fillRect(0, 0, W, H);
    const vig = ctx.createRadialGradient(W / 2, H * 0.45, W * 0.25, W / 2, H / 2, H * 0.74);
    vig.addColorStop(0, 'rgba(122,90,50,0)');
    vig.addColorStop(1, 'rgba(122,90,50,0.18)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
    return { c, ctx };
  };

  // Cover sheet stamped RESUME
  const cover = makePaper();
  {
    const { ctx } = cover;
    ctx.fillStyle = 'rgba(29, 26, 22, 0.62)';
    ctx.font = '500 28px "Geist Mono", monospace';
    ctx.fillText('FILE  /  M KAUSHAL MARAN', 88, 122);
    ctx.fillText('MOBILE & SYSTEMS ENGINEER', 88, 164);
    ctx.fillStyle = 'rgba(29, 26, 22, 0.22)';
    ctx.fillRect(88, 198, W - 176, 2);

    ctx.save();
    ctx.translate(W / 2, H * 0.44);
    ctx.rotate(-0.14);
    ctx.strokeStyle = '#e2231a';
    ctx.lineWidth = 10;
    ctx.strokeRect(-240, -80, 480, 160);
    ctx.lineWidth = 3;
    ctx.strokeRect(-224, -64, 448, 128);
    ctx.fillStyle = '#e2231a';
    ctx.font = '600 88px "Geist Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RESUME', 0, 4);
    ctx.restore();
  }
  const coverTex = new THREE.CanvasTexture(cover.c);
  coverTex.colorSpace = THREE.SRGBColorSpace;
  coverTex.anisotropy = 8;

  const wrap = (ctx, text, x, y, maxW, lh) => {
    const words = text.split(' ');
    let line = '';
    let cy = y;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, cy);
        line = w;
        cy += lh;
      } else line = test;
    }
    if (line) { ctx.fillText(line, x, cy); cy += lh; }
    return cy;
  };

  const pageTextures = RESUME_PAGES.map((page, pIdx) => {
    const { c, ctx } = makePaper();
    ctx.fillStyle = '#1d1a16';
    ctx.font = '600 26px "Geist Mono", monospace';
    ctx.fillText(page.header, 84, 108);
    ctx.fillStyle = 'rgba(29,26,22,0.65)';
    ctx.font = '500 21px "Geist Mono", monospace';
    ctx.fillText(page.sub, 84, 146);
    ctx.fillText(page.location, 84, 180);
    ctx.fillStyle = 'rgba(29,26,22,0.22)';
    ctx.fillRect(84, 210, W - 168, 2);

    let y = 266;
    for (const sec of page.sections) {
      ctx.fillStyle = '#e2231a';
      ctx.font = '600 22px "Geist Mono", monospace';
      ctx.fillText(`[ ${sec.heading} ]`, 84, y);
      y += 46;
      for (const item of sec.items) {
        ctx.fillStyle = '#1d1a16';
        ctx.font = '600 28px "Geist", sans-serif';
        ctx.fillText(item.role, 84, y);
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(29,26,22,0.58)';
        ctx.font = '500 20px "Geist Mono", monospace';
        ctx.fillText(item.period, W - 84, y);
        ctx.textAlign = 'left';
        y += 38;
        ctx.fillStyle = 'rgba(29,26,22,0.86)';
        ctx.font = '400 24px "Geist", sans-serif';
        for (const pt of item.points) {
          ctx.fillText('•', 88, y);
          y = wrap(ctx, pt, 114, y, W - 202, 34);
          y += 6;
        }
        y += 22;
      }
      y += 14;
    }
    ctx.fillStyle = 'rgba(29,26,22,0.45)';
    ctx.font = '500 20px "Geist Mono", monospace';
    ctx.fillText(`${pIdx + 1} / ${RESUME_PAGES.length}`, W - 84, H - 72);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  });

  // Curved A4 paper geometry (0.21m x 0.297m)
  const geo = new THREE.PlaneGeometry(0.21, 0.297, 16, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const nx = pos.getX(i) / 0.105;
    pos.setZ(i, -0.003 * nx * nx);
  }
  geo.computeVertexNormals();

  const home = resumeObj.position.clone();
  const deskQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, THREE.MathUtils.degToRad(-12), 0, 'YXZ'));

  const group = new THREE.Group();
  group.position.copy(home).add(new THREE.Vector3(0, 0.004, 0));
  group.quaternion.copy(deskQuat);

  const coverMesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: coverTex, side: THREE.DoubleSide }));
  coverMesh.renderOrder = 10;
  group.add(coverMesh);

  const pageMeshes = pageTextures.map((tex, idx) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
    m.position.z = -0.006 * (idx + 1);
    m.visible = false;
    m.renderOrder = 10;
    group.add(m);
    return m;
  });

  scene.add(group);

  let isOpen = false;
  let pageIdx = 0;
  const lift = { p: 0 };
  const targetPos = new THREE.Vector3();

  const syncPages = () => {
    pageMeshes.forEach((m, i) => {
      m.visible = isOpen;
      const active = i === pageIdx;
      gsap.to(m.position, {
        x: active ? 0 : i < pageIdx ? -0.22 : 0.015,
        z: active ? 0.006 : -0.006 * (i + 1),
        duration: 0.38,
        ease: 'power3.out'
      });
      gsap.to(m.rotation, { z: active ? 0 : i < pageIdx ? 0.08 : -0.03, duration: 0.38 });
    });
  };

  return {
    open(onPage) {
      isOpen = true;
      pageIdx = 0;
      coverMesh.visible = false;
      syncPages();
      onPage?.(pageIdx, pageMeshes.length);
      gsap.to(lift, { p: 1, duration: 0.85, ease: 'power3.out' });
    },
    close() {
      isOpen = false;
      gsap.to(lift, {
        p: 0,
        duration: 0.65,
        ease: 'power2.inOut',
        onComplete: () => {
          if (!isOpen) {
            coverMesh.visible = true;
            pageMeshes.forEach((m) => (m.visible = false));
          }
        }
      });
    },
    setPage(idx, onPage) {
      pageIdx = ((idx % pageMeshes.length) + pageMeshes.length) % pageMeshes.length;
      syncPages();
      onPage?.(pageIdx, pageMeshes.length);
    },
    update() {
      const dist = 0.42;
      targetPos.set(0, -0.01, -dist).applyMatrix4(camera.matrixWorld);
      group.position.lerpVectors(home.clone().add(new THREE.Vector3(0, 0.004, 0)), targetPos, lift.p);
      group.position.y += Math.sin(Math.PI * lift.p) * 0.06;
      group.quaternion.slerpQuaternions(deskQuat, camera.quaternion, lift.p);
    }
  };
}
