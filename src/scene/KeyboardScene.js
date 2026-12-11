import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { PROFILE, PROJECTS, STACK_GROUPS, BEYOND_ITEMS } from '../data/kaushal.js';
import { SwitchSound } from './sound.js';
import { drawProjectDemo } from './demos.js';

const THEME = {
  bg: '#12110f',
  plate: '#2b2925',
  legend: '#1b1a17',
  soft: '#7a736a',
  keycap: '#f3f0ea',
  accent: '#e2552a'
};

const DESK_Z = -0.5;
const KEY_Z = 0.2;
const STACK_ROW_STEP = 1.28;
const KEY_PITCH = 1.08;
const ROWS = [
  [...Array(13).fill(1), 2],
  [1.5, ...Array(12).fill(1), 1.5],
  [1.75, ...Array(11).fill(1), 2.25],
  [2.25, ...Array(10).fill(1), 2.75],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25]
];
const BOARD_WIDTH = 15 * KEY_PITCH;
const LED_COLOR = new THREE.Color('#ff7436');

const SCREEN_W = 4.3;
const SCREEN_H = 2.72;
const SCREEN_SCALE = 1.55;

const HERO_POS = new THREE.Vector3(0, 13, 0);
const CLOUD_POS = new THREE.Vector3(1.6, -3.5, 5);
const WORK_POS = new THREE.Vector3(0, -20, 0);
const WORK_STEP = 3.3;
const STACK_POS = new THREE.Vector3(16.5, -31, 0);
const CONTACT_POS = new THREE.Vector3(16.5, -58, 0);
const CV_POS = new THREE.Vector3(CONTACT_POS.x - 11.6, CONTACT_POS.y - 1.3, 0);
const CHASSIS_H = ROWS.length * KEY_PITCH + 0.7 + 1;
const CONTACT_TOP = CONTACT_POS.y + CHASSIS_H / 2 + 0.5;

const STD_CAP = { w: 1, h: 1, depth: 0.46, radius: 0.15, taper: 0.1, fillet: 0.075, dish: 0.05 };
const BIG_CAP = { w: 2.5, h: 2.5, depth: 0.72, radius: 0.32, taper: 0.2, fillet: 0.13, dish: 0.1 };
const BIG_Z = 0.3;
const WORK_END = WORK_POS.x + WORK_STEP * (PROJECTS.length - 1);

const T_WORK_START = 2;
const T_STACK = T_WORK_START + PROJECTS.length;
const T_BEYOND = T_STACK + 1;
const T_CONTACT = T_STACK + 2;

const CAM_KEYFRAMES = [
  { f: [HERO_POS.x + 0.6, HERO_POS.y, 0.3], pitch: 25, yaw: 15, fitW: 17.4, frac: 0.58, ax: 0.2, ay: 0.09, fog: [1.6, 5], mFit: 13.5, mFrac: 1, mAx: -0.06, mAy: 0.2 },
  { f: [CLOUD_POS.x, CLOUD_POS.y, CLOUD_POS.z - 1.2], pitch: 24, yaw: -8, fitW: 17, frac: 0.56, ax: 0.2, ay: 0.02, fog: [1.5, 4.2], mFit: 15, mFrac: 1, mAx: 0, mAy: 0.18 },
  ...PROJECTS.map((_, i) => ({
    f: [WORK_POS.x + WORK_STEP * i, WORK_POS.y + 2.5, 1.5],
    pitch: 38,
    yaw: -4 + i * 1.6,
    fitW: 7.4,
    frac: 0.5,
    ax: 0.22,
    ay: 0.02,
    fog: [1.6, 5],
    mFit: 8.6,
    mFrac: 0.96,
    mAx: 0,
    mAy: 0.2
  })),
  { f: [STACK_POS.x - 0.6, STACK_POS.y, 0.3], pitch: 27, yaw: 12, fitW: 13.4, frac: 0.44, ax: 0.2, ay: 0.04, fog: [1.6, 5], mFrac: 0.94, mAx: 0, mAy: 0.2 },
  { f: [16.2, -40.6, 0], pitch: 9, yaw: 0, fitW: 25, frac: 0.7, ax: 0.07, ay: -0.02, fog: [1.8, 6], mFit: 13, mFrac: 1, mAx: 0, mAy: 0.2 },
  { f: [CONTACT_POS.x + 0.6, CONTACT_POS.y, 0.3], pitch: 25, yaw: -13, fitW: 17.4, frac: 0.54, ax: 0.2, ay: -0.14, fog: [1.6, 5], mFit: 13.5, mFrac: 1, mAx: -0.06, mAy: 0.16 }
];

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smoothstep = (e0, e1, x) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;
const hash2 = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

function pushRoundedRing(verts, w, h, r, inset, z, scale = 1) {
  const hw = w / 2 - inset;
  const hh = h / 2 - inset;
  const cr = Math.max(0.03, Math.min(r - inset * 0.6, hw, hh));
  const sx = [1, -1, -1, 1];
  const sy = [1, 1, -1, -1];
  const segs = 6;
  for (let c = 0; c < 4; c++) {
    for (let s = 0; s <= segs; s++) {
      const a = (c + s / segs) * (Math.PI / 2);
      const x = sx[c] * (hw - cr) + Math.cos(a) * cr;
      const y = sy[c] * (hh - cr) + Math.sin(a) * cr;
      verts.push(x * scale, y * scale, z);
    }
  }
}

function buildKeycapGeo(spec) {
  const ringCount = 28;
  const verts = [];
  const indices = [];
  const ao = [];

  const profile = [
    [0, 0, 0.93],
    [spec.taper * 0.12, spec.depth * 0.18, 0.94],
    [spec.taper, spec.depth - spec.fillet, 0.95]
  ];
  for (const deg of [30, 60, 90]) {
    const rad = (deg * Math.PI) / 180;
    profile.push([
      spec.taper + spec.fillet * (1 - Math.cos(rad)),
      spec.depth - spec.fillet + spec.fillet * Math.sin(rad),
      0.95 + (deg / 90) * 0.05
    ]);
  }
  for (const [ins, z, lum] of profile) {
    pushRoundedRing(verts, spec.w, spec.h, spec.radius, ins, z);
    for (let i = 0; i < ringCount; i++) ao.push(lum);
  }

  const topInset = spec.taper + spec.fillet;
  for (const sc of [0.82, 0.62, 0.42, 0.22]) {
    pushRoundedRing(verts, spec.w, spec.h, spec.radius, topInset, spec.depth - spec.dish * (1 - sc * sc), sc);
    for (let i = 0; i < ringCount; i++) ao.push(1);
  }

  const outerRings = profile.length + 4;
  for (let r = 0; r < outerRings - 1; r++) {
    for (let i = 0; i < ringCount; i++) {
      const a = r * ringCount + i;
      const b = r * ringCount + ((i + 1) % ringCount);
      const c = (r + 1) * ringCount + i;
      const d = (r + 1) * ringCount + ((i + 1) % ringCount);
      indices.push(a, b, c, b, d, c);
    }
  }

  const topCenter = verts.length / 3;
  verts.push(0, 0, spec.depth - spec.dish);
  ao.push(1);
  for (let i = 0; i < ringCount; i++) {
    indices.push((outerRings - 1) * ringCount + i, (outerRings - 1) * ringCount + ((i + 1) % ringCount), topCenter);
  }

  const uvStop = verts.length / 3;
  const wall = Math.min(0.09, spec.w * 0.08);
  const innerStart = verts.length / 3;
  pushRoundedRing(verts, spec.w, spec.h, spec.radius, 0, 0);
  pushRoundedRing(verts, spec.w, spec.h, spec.radius, wall, 0);
  pushRoundedRing(verts, spec.w, spec.h, spec.radius, wall + spec.taper * 0.7, spec.depth * 0.7);
  for (let i = 0; i < 84; i++) ao.push(i < 56 ? 0.86 : 0.7);

  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < ringCount; i++) {
      const a = innerStart + r * ringCount + i;
      const b = innerStart + r * ringCount + ((i + 1) % ringCount);
      const c = innerStart + (r + 1) * ringCount + i;
      const d = innerStart + (r + 1) * ringCount + ((i + 1) % ringCount);
      indices.push(a, c, b, b, c, d);
    }
  }

  const innerCenter = verts.length / 3;
  verts.push(0, 0, spec.depth * 0.7);
  ao.push(0.7);
  for (let i = 0; i < ringCount; i++) {
    indices.push(innerStart + 56 + i, innerCenter, innerStart + 56 + ((i + 1) % ringCount));
  }

  const vCount = verts.length / 3;
  const uvs = new Float32Array(vCount * 2);
  const colors = new Float32Array(vCount * 3);
  for (let i = 0; i < vCount; i++) {
    if (i < uvStop) {
      uvs[i * 2] = verts[i * 3] / spec.w + 0.5;
      uvs[i * 2 + 1] = verts[i * 3 + 1] / spec.h + 0.5;
    } else {
      uvs[i * 2] = 0.004;
      uvs[i * 2 + 1] = 0.004;
    }
    colors[i * 3] = colors[i * 3 + 1] = colors[i * 3 + 2] = ao[i];
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

function makeKeycapTexture(spec, bg, paint, aniso = 8) {
  const pxPerUnit = Math.round(Math.min(256, 1024 / Math.max(spec.w, spec.h)));
  const c = document.createElement('canvas');
  c.width = Math.round(spec.w * pxPerUnit);
  c.height = Math.round(spec.h * pxPerUnit);
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  paint(ctx, pxPerUnit, c.width, c.height);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;
  return tex;
}

function drawEnterGlyph(ctx, cx, cy, unit, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = unit * 0.13;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const lx = cx - unit * 0.42;
  const rx = cx + unit * 0.42;
  const ty = cy - unit * 0.32;
  const by = cy + unit * 0.16;
  ctx.beginPath();
  ctx.moveTo(rx, ty);
  ctx.lineTo(rx, by);
  ctx.lineTo(lx, by);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(lx + unit * 0.24, by - unit * 0.22);
  ctx.lineTo(lx, by);
  ctx.lineTo(lx + unit * 0.24, by + unit * 0.22);
  ctx.stroke();
  ctx.restore();
}

function makeFlatLabelMesh(text, font, color, height) {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  ctx.font = `89.6px ${font}`;
  const w = Math.ceil(ctx.measureText(text).width) + 8;
  c.width = w;
  c.height = 128;
  ctx.font = `89.6px ${font}`;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 4, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const worldW = (w / 128) * height;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(worldW, height),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  mesh.userData.width = worldW;
  return mesh;
}

export class KeyboardScene {
  constructor(canvas, hooks) {
    this.canvas = canvas;
    this.hooks = hooks;
    this.sound = new SwitchSound();

    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
    this.sun = new THREE.DirectionalLight(0xffffff, 2.2);
    this.cursorLight = new THREE.PointLight(0xfff0dc, 0, 9, 2);
    this.glow = new THREE.PointLight(THEME.accent, 0, 6, 2);
    this.enterGlow = new THREE.PointLight(THEME.accent, 0, 7, 2);
    this.fog = new THREE.Fog(THEME.bg, 10, 100);
    this.hemi = new THREE.HemisphereLight(0xfff4e6, 0x4a443c, 0.95);
    this.deskMat = new THREE.ShadowMaterial({ opacity: 0.55 });

    this.keys = [];
    this.pickables = [];
    this.accent = null;
    this.ray = new THREE.Raycaster();
    this.ptr = null;
    this.mx = 0;
    this.my = 0;
    this.smx = 0;
    this.smy = 0;
    this.hover = null;
    this.hoverPoint = new THREE.Vector3();
    this.rowHover = -1;
    this.tech = null;
    this.tapTech = null;
    this.litProject = -1;
    this.glows = null;
    this.screens = [];
    this.boardCount = 0;
    this.intro = 0;
    this.col = new THREE.Color();
    this.portrait = -1;
    this.waveButtons = [];
    this.waveHits = [];
    this.wavePress = 0;
    this.wavePressV = 0;
    this.overWaveBtn = false;
    this.introLights = 0.7;
    this.held = true;
    this.camIntro = 1;
    this.introDone = false;
    this.v3 = new THREE.Vector3();
    this.anchors = [[0, 0]];
    this.beyondRange = null;
    this.aboutRange = null;
    this.sortNow = 0;
    this.sortShown = -1;
    this.beyondNow = 0;
    this.beyondEase = 0;
    this.frameDt = 1 / 60;
    this.beyondShown = -1;
    this.tags = [];
    this.T = 0;
    this.active = 0;
    this.bursted = false;
    this.focus = new THREE.Vector3();
    this.glowX = 0;
    this.W = 0;
    this.H = 0;
    this.raf = 0;
    this.last = performance.now();
    this.slow = 0;
    this.lowQuality = false;
    this.reduced = Boolean(hooks?.reducedMotion);
    this.disposed = false;

    this.tp = new THREE.Vector3();
    this.tq = new THREE.Quaternion();
    this.q1 = new THREE.Quaternion();
    this.v1 = new THREE.Vector3();
    this.v2 = new THREE.Vector3();
    this.ident = new THREE.Quaternion();

    const renderer = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }));
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setClearColor(0, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const pmrem = new THREE.PMREMGenerator(renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.1;
    pmrem.dispose();

    this.scene.fog = this.fog;
    this.scene.add(this.hemi);

    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.radius = 5;
    this.sun.shadow.blurSamples = 16;
    this.sun.shadow.bias = -6e-4;
    this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun, this.sun.target, this.cursorLight, this.glow, this.enterGlow);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), this.deskMat);
    floor.position.z = DESK_Z;
    floor.receiveShadow = true;
    this.scene.add(floor);

    this.build();

    addEventListener('pointermove', this.onMove, { passive: true });
    addEventListener('keydown', this.onKey);
    canvas.addEventListener('pointerdown', this.onDown);
    canvas.addEventListener('click', this.onClick);
    this.ro = new ResizeObserver(() => this.measure());
    this.ro.observe(document.body);
    this.measure();
    this.T = this.timeline();
    this.planIntro();
    this.raf = requestAnimationFrame(this.tick);
  }

  build() {
    const aniso = this.renderer.capabilities.getMaxAnisotropy();
    const plateMat = new THREE.MeshStandardMaterial({ color: THEME.plate, roughness: 0.7, metalness: 0.1 });
    const stemPositions = [];
    const glowSlots = [];

    const addPlate = (x, y, w, h) => {
      const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.5, 5, 0.2), plateMat);
      mesh.position.set(x, y, -0.25);
      mesh.castShadow = mesh.receiveShadow = true;
      this.scene.add(mesh);
    };

    const makeCapMat = (tex) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.66, vertexColors: true });
    const addGlowSlot = (x, y, w) => glowSlots.push({ x, y, w }) - 1;

    const spawnKey = (kind, idx, spec, geo, mat, home, legend, row = 0) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = mesh.receiveShadow = true;
      const k = {
        kind,
        i: idx,
        mesh,
        mat,
        legend,
        row,
        home,
        travel: spec.depth * 0.6,
        pos: home.clone(),
        vel: new THREE.Vector3(),
        quat: new THREE.Quaternion(),
        ang: new THREE.Vector3(),
        scale: 1,
        press: 0,
        pressV: 0,
        pulse: 0,
        flip: -1,
        due: -1,
        shown: true,
        named: true,
        typed: false,
        lit: 0,
        tint: 1,
        gi: -1,
        giB: -1,
        spawn: 0,
        heavy: spec.w > 1.6,
        say: false,
        drop: false
      };
      mesh.userData.key = k;
      this.scene.add(mesh);
      this.keys.push(k);
      this.pickables.push(mesh);
      return k;
    };

    // Map Kaushal's name rows onto the 61-key board
    const [row1Chars, row2Chars] = PROFILE.nameRows;
    const row2Letters = row2Chars.filter((c) => c !== '↵');
    const nameMap = new Map();
    row1Chars.forEach((ch, idx) => nameMap.set(`1:${12 - row1Chars.length + idx}`, { ch, order: idx }));
    row2Letters.forEach((ch, idx) => nameMap.set(`2:${11 - row2Letters.length + idx}`, { ch, order: row1Chars.length + idx }));
    nameMap.set(`2:${ROWS[2].length - 1}`, { ch: '↵', order: row1Chars.length + row2Letters.length });

    const layout = [];
    ROWS.forEach((row, r) => {
      let ux = 0;
      row.forEach((w, c) => {
        layout.push({ ux, row: r, w, name: nameMap.get(`${r}:${c}`) });
        ux += w;
      });
    });
    layout.sort((a, b) => (a.name ? a.name.order : 100) - (b.name ? b.name.order : 100));
    this.boardCount = layout.length;

    const blankMat = new THREE.MeshStandardMaterial({ color: 0x3d3a34, roughness: 0.6, vertexColors: true });
    const geoCache = new Map();

    layout.forEach((cell, idx) => {
      const spec = { ...STD_CAP, w: cell.w * KEY_PITCH - 0.08 };
      if (!geoCache.has(cell.w)) geoCache.set(cell.w, buildKeycapGeo(spec));

      const x = (cell.ux + cell.w / 2) * KEY_PITCH - BOARD_WIDTH / 2;
      const y = ((ROWS.length - 1) / 2 - cell.row) * KEY_PITCH;
      const ch = cell.name?.ch ?? '';
      const isEnter = ch === '↵';

      const mat = cell.name
        ? makeCapMat(
            makeKeycapTexture(
              spec,
              isEnter ? THEME.accent : THEME.keycap,
              (ctx, unit, cw, chPx) => {
                if (isEnter) return drawEnterGlyph(ctx, cw / 2, chPx / 2, unit * 0.5, THEME.keycap);
                ctx.fillStyle = THEME.legend;
                ctx.font = `700 ${unit * 0.47}px "Familjen Grotesk", sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(ch, cw / 2, chPx / 2 + unit * 0.03);
              },
              aniso
            )
          )
        : blankMat;

      const home = new THREE.Vector3(HERO_POS.x + x, HERO_POS.y + y, KEY_Z);
      const k = spawnKey('name', idx, spec, geoCache.get(cell.w), mat, home, ch);
      k.named = Boolean(cell.name);
      k.homeB = new THREE.Vector3(CONTACT_POS.x + x, CONTACT_POS.y + y, KEY_Z);
      stemPositions.push({ p: home, s: 1 }, { p: k.homeB, s: 1 });

      if (cell.name) {
        k.gi = addGlowSlot(home.x, home.y, spec.w);
        k.giB = addGlowSlot(k.homeB.x, k.homeB.y, spec.w);
        k.tint = 0.3;
      } else {
        k.typed = true;
      }
      if (isEnter) this.accent = k;

      k.cloud = new THREE.Vector3(
        CLOUD_POS.x + (hash2(idx, 1) - 0.5) * 19,
        CLOUD_POS.y + (hash2(idx, 2) - 0.5) * 10,
        CLOUD_POS.z - 2.6 + hash2(idx, 3) * 4.4
      );
      k.cloudQ = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(hash2(idx, 4) * 5, hash2(idx, 5) * 5, hash2(idx, 6) * 3)
      );
      k.sorted = new THREE.Vector3(CLOUD_POS.x + home.x - HERO_POS.x, CLOUD_POS.y + home.y - HERO_POS.y, CLOUD_POS.z - 1.4);
      k.cloudAxis = new THREE.Vector3(hash2(idx, 7) - 0.5, hash2(idx, 8) - 0.5, hash2(idx, 9) - 0.5).normalize();
    });

    // Scatter targets on desk for about/beyond sections
    const presetRest = [
      [1.4, -14.9], [6.3, -15.2], [11.9, -14.8], [15.6, -15.1],
      [3.9, -23.2], [9.5, -23], [14.1, -23.5], [20.6, -24.6],
      [23.6, -27.2], [26.4, -31.4], [26.8, -35.2]
    ];
    const blockedZone = (x, y) =>
      (x > -3.2 && x < WORK_END + 3 && y > -24.4 && y < -13.8) ||
      (x > 8.4 && x < 24.6 && y > -36.6 && y < -26.4) ||
      (x < 8.4 && y > -40 && y < -25) ||
      (x > 3 && x < 29.5 && y > -47.5 && y < -35.5) ||
      (x < -6.5 && y > -22.5 && y < -12.5);

    this.keys.forEach((k, idx) => {
      let rx = 0;
      let ry = 0;
      if (idx < presetRest.length) {
        [rx, ry] = presetRest[idx];
      } else {
        let tries = 0;
        do {
          rx = -11 + hash2(idx, 40 + tries) * 44;
          ry = -13 - hash2(idx, 60 + tries) * 31;
        } while (blockedZone(rx, ry) && ++tries < 30);
      }
      const flipped = idx === 3 || idx === 7 || (idx >= presetRest.length && hash2(idx, 12) < 0.22);
      k.rest = new THREE.Vector3(rx, ry, DESK_Z + (flipped ? STD_CAP.depth : 0));
      k.restQ = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(flipped ? Math.PI : 0, 0, (hash2(idx, 11) - 0.5) * 2.4)
      );
    });

    // Chassis plates + KM-61 badges + tactile WAVE 3D push-button on top bezel
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x171614, roughness: 0.45, metalness: 0.3 });
    const waveBtnMat = new THREE.MeshStandardMaterial({ color: THEME.accent, roughness: 0.42, metalness: 0.1 });

    for (const anchor of [HERO_POS, CONTACT_POS]) {
      addPlate(anchor.x, anchor.y + 0.5, 16.9, CHASSIS_H);
      const topY = anchor.y + (ROWS.length * KEY_PITCH) / 2 + 0.6;
      const badge = makeFlatLabelMesh(PROFILE.badge, '"DM Mono", monospace', '#8f887c', 0.3);
      badge.position.set(anchor.x - BOARD_WIDTH / 2 + 0.2 + badge.userData.width / 2, topY, 0.004);

      const lx = anchor.x + BOARD_WIDTH / 2 - 1.35;
      const wLbl = makeFlatLabelMesh('wave', '"DM Mono", monospace', '#8f887c', 0.24);
      wLbl.position.set(lx - 0.72 - wLbl.userData.width / 2, topY, 0.004);

      const housing = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.54, 0.14, 3, 0.06), metalMat);
      housing.position.set(lx, topY, 0.07);
      housing.castShadow = true;

      const cap = new THREE.Mesh(new RoundedBoxGeometry(0.74, 0.38, 0.2, 3, 0.06), waveBtnMat);
      cap.position.set(lx, topY, 0.2);
      cap.castShadow = true;

      const hit = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 0.9), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.set(lx, topY, 0.4);
      this.scene.add(badge, wLbl, housing, cap, hit);
      this.waveButtons.push(cap);
      this.waveHits.push(hit);
    }

    // Large GitHub / CV keycap near Contact keyboard
    const bigGeo = buildKeycapGeo(BIG_CAP);
    const makeBigTex = (kicker, label) =>
      makeKeycapTexture(
        BIG_CAP,
        THEME.keycap,
        (ctx, unit, cw, chPx) => {
          const pad = (BIG_CAP.taper + BIG_CAP.fillet + 0.2) * unit;
          ctx.fillStyle = THEME.soft;
          ctx.font = `500 ${unit * 0.17}px "DM Mono", monospace`;
          ctx.textBaseline = 'top';
          ctx.fillText(kicker, pad, pad);
          const words = label.split(' ');
          let fs = unit * 0.44;
          ctx.font = `700 ${fs}px "Familjen Grotesk", sans-serif`;
          fs *= Math.min(1, (cw - pad * 2) / Math.max(...words.map((w) => ctx.measureText(w).width)));
          ctx.font = `700 ${fs}px "Familjen Grotesk", sans-serif`;
          ctx.fillStyle = THEME.legend;
          ctx.textBaseline = 'alphabetic';
          words.forEach((w, idx) => ctx.fillText(w, pad, chPx - pad - (words.length - 1 - idx) * fs * 0.98 - fs * 0.08));
        },
        aniso
      );

    const cvPos = new THREE.Vector3(CV_POS.x, CV_POS.y, BIG_Z);
    spawnKey('cv', 0, BIG_CAP, bigGeo, makeCapMat(makeBigTex('github', 'CODE')), cvPos, 'CV');
    stemPositions.push({ p: cvPos, s: 2.1 });
    addPlate(CV_POS.x, CV_POS.y, 3.5, 3.5);

    // Braided orange coiled cable + Beyond Code floating tags
    const stackBottom = STACK_POS.y - (STACK_GROUPS.length * STACK_ROW_STEP + 0.5) / 2;
    const cablePts = [
      [STACK_POS.x, stackBottom + 0.1],
      [STACK_POS.x, stackBottom - 1.5],
      [11.2, -37.6],
      [20.8, -40.2],
      [12.4, -42.8],
      [19.2, -45],
      [CONTACT_POS.x, CONTACT_TOP + 1.3],
      [CONTACT_POS.x, CONTACT_TOP - 0.1]
    ];
    const curve = new THREE.CatmullRomCurve3(
      cablePts.map(([x, y]) => new THREE.Vector3(x, y, -0.35)),
      false,
      'catmullrom',
      0.5
    );
    const cableC = document.createElement('canvas');
    cableC.width = cableC.height = 32;
    const cctx = cableC.getContext('2d');
    cctx.fillStyle = THEME.accent;
    cctx.fillRect(0, 0, 32, 32);
    cctx.strokeStyle = 'rgba(40,12,4,0.55)';
    cctx.lineWidth = 4;
    for (let i = -32; i < 64; i += 16) {
      cctx.beginPath();
      cctx.moveTo(i, 0);
      cctx.lineTo(i + 32, 32);
      cctx.moveTo(i + 32, 0);
      cctx.lineTo(i, 32);
      cctx.stroke();
    }
    const cableTex = new THREE.CanvasTexture(cableC);
    cableTex.colorSpace = THREE.SRGBColorSpace;
    cableTex.wrapS = cableTex.wrapT = THREE.RepeatWrapping;
    cableTex.repeat.set(110, 3);
    const cableMesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 320, 0.15, 10),
      new THREE.MeshStandardMaterial({ map: cableTex, roughness: 0.75 })
    );
    cableMesh.castShadow = cableMesh.receiveShadow = true;
    this.scene.add(cableMesh);

    for (const [ex, ey] of [cablePts[0], cablePts[cablePts.length - 1]]) {
      const cap = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.8, 0.36, 3, 0.08), metalMat);
      cap.position.set(ex, ey, -0.3);
      cap.castShadow = true;
      this.scene.add(cap);
    }

    const tagAnchors = [2, 3, 4, 5].map((i) => cablePts[i]);
    BEYOND_ITEMS.slice(0, tagAnchors.length).forEach((item, idx) => {
      const [ax, ay] = tagAnchors[idx];
      const side = ax < STACK_POS.x ? -1 : 1;
      const tw = 6.6;
      const th = 1.7;
      const tc = document.createElement('canvas');
      tc.width = tw * 150;
      tc.height = th * 150;
      const tctx = tc.getContext('2d');
      tctx.fillStyle = THEME.keycap;
      tctx.beginPath();
      tctx.roundRect(0, 0, tc.width, tc.height, 33);
      tctx.fill();
      tctx.fillStyle = THEME.bg;
      tctx.beginPath();
      tctx.arc(side < 0 ? tc.width - 60 : 60, tc.height / 2, 19.5, 0, Math.PI * 2);
      tctx.fill();

      const tx = side < 0 ? 52.5 : 127.5;
      let fs = 75;
      tctx.font = `600 ${fs}px "Familjen Grotesk", sans-serif`;
      fs *= Math.min(1, (tc.width - 180) / tctx.measureText(item.title).width);
      tctx.font = `600 ${fs}px "Familjen Grotesk", sans-serif`;
      tctx.fillStyle = THEME.legend;
      tctx.textBaseline = 'alphabetic';
      tctx.fillText(item.title, tx, 120);
      tctx.fillStyle = '#6b655c';
      tctx.font = '400 42px "DM Mono", monospace';
      tctx.fillText(item.meta, tx, 195);

      const tTex = new THREE.CanvasTexture(tc);
      tTex.colorSpace = THREE.SRGBColorSpace;
      tTex.anisotropy = aniso;
      const tMat = new THREE.MeshStandardMaterial({
        map: tTex,
        transparent: true,
        alphaTest: 0.5,
        roughness: 0.8,
        emissive: THEME.accent,
        emissiveIntensity: 0
      });
      const tMesh = new THREE.Mesh(new THREE.PlaneGeometry(tw, th), tMat);
      tMesh.position.set(ax + side * 3.85, ay, -0.47);
      tMesh.rotation.z = (hash2(idx, 71) - 0.5) * 0.14;
      tMesh.receiveShadow = true;
      this.tags.push({
        mat: tMat,
        mesh: tMesh,
        base: tMesh.position.clone(),
        focus: new THREE.Vector3(ax + side * (tw / 2 - 0.4), ay, 0),
        on: 0
      });

      const clip = new THREE.Mesh(new THREE.BoxGeometry(1, 0.07, 0.04), metalMat);
      clip.position.set(ax + side * 0.5, ay, -0.44);
      this.scene.add(tMesh, clip);
    });

    // 8 Project Keycaps + Hinged Live Demo Screens
    PROJECTS.forEach((proj, idx) => {
      const capTex = makeKeycapTexture(
        BIG_CAP,
        THEME.keycap,
        (ctx, unit, cw, chPx) => {
          const pad = (BIG_CAP.taper + BIG_CAP.fillet + 0.2) * unit;
          ctx.fillStyle = THEME.soft;
          ctx.font = `500 ${unit * 0.17}px "DM Mono", monospace`;
          ctx.textBaseline = 'top';
          ctx.fillText(proj.num, pad, pad);
          const words = proj.title.split(' ');
          let fs = unit * 0.4;
          ctx.font = `700 ${fs}px "Familjen Grotesk", sans-serif`;
          fs *= Math.min(1, (cw - pad * 2) / Math.max(...words.map((w) => ctx.measureText(w).width)));
          ctx.font = `700 ${fs}px "Familjen Grotesk", sans-serif`;
          ctx.fillStyle = THEME.legend;
          ctx.textBaseline = 'alphabetic';
          words.forEach((w, wi) => ctx.fillText(w, pad, chPx - pad - (words.length - 1 - wi) * fs * 0.98 - fs * 0.08));
        },
        aniso
      );
      const pos = new THREE.Vector3(WORK_POS.x + WORK_STEP * idx, WORK_POS.y, BIG_Z);
      spawnKey('project', idx, BIG_CAP, bigGeo, makeCapMat(capTex), pos, proj.title);
      stemPositions.push({ p: pos, s: 2.1 });

      const sc = document.createElement('canvas');
      sc.width = 1024;
      sc.height = 648;
      const sctx = sc.getContext('2d');
      sctx.setTransform(2, 0, 0, 2, 0, 0);
      drawProjectDemo(proj.demo, sctx, 512, 324, 0, true);
      const sTex = new THREE.CanvasTexture(sc);
      sTex.colorSpace = THREE.SRGBColorSpace;
      sTex.anisotropy = aniso;

      const sMat = new THREE.MeshBasicMaterial({ map: sTex, toneMapped: false, fog: false, color: 0 });
      const pivot = new THREE.Group();
      pivot.position.set(pos.x, WORK_POS.y + 2.15, -0.48);
      pivot.visible = false;

      const bezel = new THREE.Mesh(new RoundedBoxGeometry(SCREEN_W, SCREEN_H, 0.12, 3, 0.05), plateMat);
      bezel.position.set(0, SCREEN_H / 2, 0.06);
      bezel.castShadow = true;
      const face = new THREE.Mesh(new THREE.PlaneGeometry(4.14, 2.56), sMat);
      face.position.set(0, SCREEN_H / 2, 0.123);
      pivot.add(bezel, face);
      this.scene.add(pivot);
      this.screens.push({ pivot, face: sMat, tex: sTex, ctx: sctx, open: 0, vel: 0, since: 0 });
    });
    addPlate((WORK_POS.x + WORK_END) / 2, WORK_POS.y, WORK_END - WORK_POS.x + 3.6, 3.7);

    // Stack Keycap Rows
    const gap = 0.28;
    const stackPlateW = 13.25;
    const leftX = STACK_POS.x - stackPlateW / 2;
    let stackIdx = 0;

    STACK_GROUPS.forEach((group, rIdx) => {
      const y = STACK_POS.y + ((STACK_GROUPS.length - 1) / 2 - rIdx) * STACK_ROW_STEP;
      const weights = group.items.map((item) => item.length + 3.4);
      const totalW = weights.reduce((a, b) => a + b, 0);
      const avail = 9.6 - gap * (group.items.length - 1);
      let curX = leftX + 2.9 + 0.375;

      group.items.forEach((item, iIdx) => {
        const kw = (weights[iIdx] / totalW) * avail;
        const spec = { ...STD_CAP, w: kw };
        const tex = makeKeycapTexture(
          spec,
          THEME.keycap,
          (ctx, unit, cw, chPx) => {
            let fs = unit * 0.34;
            ctx.font = `600 ${fs}px "Familjen Grotesk", sans-serif`;
            const maxW = cw - unit * 0.52;
            const tw = ctx.measureText(item).width;
            if (tw > maxW) fs *= maxW / tw;
            ctx.font = `600 ${fs}px "Familjen Grotesk", sans-serif`;
            ctx.fillStyle = THEME.legend;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(item, cw / 2, chPx / 2 + unit * 0.02);
          },
          aniso
        );
        const pos = new THREE.Vector3(curX + kw / 2, y, KEY_Z);
        const k = spawnKey('stack', stackIdx++, spec, buildKeycapGeo(spec), makeCapMat(tex), pos, item, rIdx);
        k.gi = addGlowSlot(pos.x, pos.y, kw);
        k.shown = this.reduced;
        if (!this.reduced) k.pos.z += 7;
        stemPositions.push({ p: pos, s: 1 });
        curX += kw + gap;
      });

      const lbl = makeFlatLabelMesh(group.label, '"DM Mono", monospace', '#8f887c', 0.34);
      lbl.position.set(leftX + 0.55 + lbl.userData.width / 2, y, 0.004);
      this.scene.add(lbl);
    });
    addPlate(STACK_POS.x, STACK_POS.y, stackPlateW, STACK_GROUPS.length * STACK_ROW_STEP + 0.5);

    // Switch Housings & Orange Stems under keys
    const housings = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.62, 0.62, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x171614, roughness: 0.5 }),
      stemPositions.length
    );
    const stems = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.22, 0.22, 0.16),
      new THREE.MeshStandardMaterial({ color: THEME.accent, roughness: 0.45 }),
      stemPositions.length
    );
    const m4 = new THREE.Matrix4();
    stemPositions.forEach(({ p, s }, i) => {
      m4.makeScale(s, s, 1).setPosition(p.x, p.y, 0.1);
      housings.setMatrixAt(i, m4);
      m4.makeScale(s, s, 1).setPosition(p.x, p.y, 0.27);
      stems.setMatrixAt(i, m4);
    });
    housings.castShadow = housings.receiveShadow = true;
    this.scene.add(housings, stems);

    // Soft under-key LED Glow Sprites
    const gc = document.createElement('canvas');
    gc.width = gc.height = 128;
    const gctx = gc.getContext('2d');
    const rg = gctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    rg.addColorStop(0, 'rgba(255,255,255,1)');
    rg.addColorStop(0.45, 'rgba(255,255,255,0.5)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    gctx.fillStyle = rg;
    gctx.fillRect(0, 0, 128, 128);

    this.glows = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(gc),
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        toneMapped: false
      }),
      glowSlots.length
    );
    glowSlots.forEach(({ x, y, w }, i) => {
      m4.makeScale(w + 1.15, 2.15, 1).setPosition(x, y, 0.012);
      this.glows.setMatrixAt(i, m4);
      this.glows.setColorAt(i, this.col.setScalar(0));
    });
    this.glows.frustumCulled = false;
    this.scene.add(this.glows);
  }

  measure() {
    const vh = innerHeight;
    const getRect = (id) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: r.top + scrollY, h: r.height };
    };
    const centerOf = (id) => {
      const r = getRect(id);
      return r ? r.top + r.h / 2 - vh / 2 : 0;
    };

    const work = getRect('work');
    const about = getRect('about');
    const longAbout = Boolean(about && about.h > vh * 1.5);
    this.aboutRange = longAbout ? [about.top, about.top + about.h - vh] : null;

    const beyond = getRect('beyond');
    const longBeyond = Boolean(beyond && this.W >= 900 && beyond.h > vh * 1.5);
    this.beyondRange = longBeyond ? [beyond.top, beyond.top + beyond.h - vh] : null;

    const beyondAnchors = longBeyond
      ? [[beyond.top, T_BEYOND], [beyond.top + beyond.h - vh, T_BEYOND]]
      : [[centerOf('beyond'), T_BEYOND]];

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    const list = [
      [0, 0],
      ...(longAbout ? [[about.top, 1], [about.top + about.h - vh, 1]] : [[centerOf('about'), 1]]),
      [work ? work.top : 0, T_WORK_START],
      [work ? work.top + work.h - vh : 0, T_STACK - 1],
      [centerOf('stack'), T_STACK],
      ...beyondAnchors,
      [maxScroll, T_CONTACT]
    ];
    for (let i = 1; i < list.length; i++) {
      list[i][0] = Math.min(maxScroll, Math.max(list[i][0], list[i - 1][0] + 1));
    }
    this.anchors = list;
  }

  timeline() {
    const y = scrollY;
    const a = this.anchors;
    if (y <= a[0][0]) return a[0][1];
    for (let i = 1; i < a.length; i++) {
      if (y <= a[i][0]) return lerp(a[i - 1][1], a[i][1], (y - a[i - 1][0]) / (a[i][0] - a[i - 1][0]));
    }
    return a[a.length - 1][1];
  }

  scrollToProject(idx) {
    const a = this.anchors;
    const top = lerp(a[3][0], a[4][0], idx / Math.max(1, PROJECTS.length - 1));
    scrollTo({ top, behavior: this.reduced ? 'auto' : 'smooth' });
  }

  setStackRowHover(idx) {
    this.rowHover = idx;
  }

  setProjectHighlight(idx) {
    this.litProject = idx;
  }

  setTheme(isLight) {
    this.fog.color.set(isLight ? '#dcd6cb' : THEME.bg);
    this.deskMat.opacity = isLight ? 0.22 : 0.55;
    this.hemi.intensity = isLight ? 1.25 : 0.95;
    this.hemi.groundColor.set(isLight ? 0xc9c1b3 : 0x4a443c);
  }

  setReducedMotion(reduced) {
    const next = Boolean(reduced);
    if (this.reduced === next) return;
    this.reduced = next;
    if (next) {
      if (!this.held) this.skipIntro();
      for (const k of this.keys) {
        k.flip = -1;
        k.vel.set(0, 0, 0);
        k.ang.set(0, 0, 0);
      }
    }
  }

  triggerWave() {
    this.wavePressV = -8;
    this.sound.key('big', 0.4);
    const activeKeys = this.keys.filter((k) => this.interactive(k));
    if (!activeKeys.length) return;
    const minX = Math.min(...activeKeys.map((k) => k.pos.x));
    const maxX = Math.max(...activeKeys.map((k) => k.pos.x), minX + 1);
    activeKeys.forEach((k) => {
      const norm = (k.pos.x - minX) / (maxX - minX);
      k.due = norm * 0.42;
      if (k.kind === 'name' && !this.reduced) {
        k.say = true;
      }
    });
  }

  planIntro() {
    if (this.reduced || this.T > 0.08) return;
    const nameKeys = this.keys.filter((k) => k.kind === 'name');
    const maxDist = Math.max(...nameKeys.map((k) => k.home.distanceTo(this.accent.home)));
    for (const k of nameKeys) {
      k.spawn =
        k === this.accent
          ? 0.55
          : 1.25 + (k.home.distanceTo(this.accent.home) / maxDist) * 2.3 + hash2(k.i, 51) * 0.16;
      k.mesh.visible = false;
    }
    this.introLights = 3.9;
    this.camIntro = 0;
  }

  start() {
    this.held = false;
  }

  skipIntro() {
    this.held = false;
    for (const k of this.keys) {
      if (k.spawn <= 0) continue;
      k.spawn = 0;
      k.drop = false;
      k.pos.copy(k.home);
      k.vel.set(0, 0, 0);
    }
    this.intro = Math.max(this.intro, 99);
    this.camIntro = 1;
  }

  pan(vec) {
    return THREE.MathUtils.clamp(this.v3.copy(vec).project(this.cam).x, -1, 1);
  }

  onMove = (e) => {
    this.mx = e.clientX / innerWidth - 0.5;
    this.my = e.clientY / innerHeight - 0.5;
    if (e.pointerType !== 'touch') {
      this.ptr = (this.ptr ?? new THREE.Vector2()).set(this.mx * 2, -this.my * 2);
      if (this.portrait > 0) {
        document.documentElement.style.setProperty('--cx', `${e.clientX}px`);
        document.documentElement.style.setProperty('--cy', `${e.clientY}px`);
      }
    }
  };

  pick() {
    if (!this.ptr) return null;
    this.ray.setFromCamera(this.ptr, this.cam);
    this.overWaveBtn = this.ray.intersectObjects(this.waveHits, false).length > 0;
    if (this.overWaveBtn) return null;
    const hit = this.ray.intersectObjects(this.pickables, false)[0];
    if (!hit) return null;
    this.hoverPoint.copy(hit.point);
    const k = hit.object.userData.key;
    return this.interactive(k) ? k : null;
  }

  interactive(k) {
    if (k.kind === 'name') return this.T < 0.1 || this.T > T_CONTACT - 0.15;
    if (k.kind === 'stack') return k.shown;
    return true;
  }

  onDown = (e) => {
    this.ptr = (this.ptr ?? new THREE.Vector2()).set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    const k = this.pick();
    if (e.pointerType === 'touch') {
      this.tapTech = k?.kind === 'stack' && this.tapTech !== k.legend ? k.legend : null;
    }
    if (k) {
      if (k.kind === 'name' && !(k === this.accent && this.T > T_STACK)) {
        if (k.flip < 0 && !this.reduced) k.flip = 0;
        else k.pulse = 0.14;
        this.sound.key(k.heavy ? 'big' : 'press', this.pan(k.pos));
      } else {
        k.pulse = 0.16;
        k.say = true;
      }
      if (e.pointerType === 'touch') setTimeout(() => (this.ptr = null), 250);
    }
  };

  onClick = (e) => {
    this.ptr = (this.ptr ?? new THREE.Vector2()).set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    const k = this.pick();
    if (this.overWaveBtn) {
      this.triggerWave();
    } else if (k) {
      if (k.kind === 'cv') this.hooks.openCv();
      else if (k.kind === 'project') {
        if (k.i === this.active) this.hooks.openProject(k.i);
        else this.scrollToProject(k.i);
      } else if (k === this.accent && this.T > T_CONTACT - 0.15) {
        this.hooks.openMail();
      }
    }
  };

  onKey = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    const atTop = this.T < 0.1;
    const atEnd = this.T > T_CONTACT - 0.15;
    if (e.key === 'Enter') {
      if (e.target?.closest?.('a,button,input,textarea')) return;
      if (atTop || atEnd) {
        this.accent.pulse = 0.18;
        this.accent.say = true;
      }
      if (atEnd) this.hooks.openMail();
      return;
    }
    if (!(atTop || atEnd) || e.key.length !== 1) return;
    const ch = e.key.toUpperCase();
    const matches = this.keys.filter((k) => k.kind === 'name' && k.named && k.legend === ch);
    const pick = matches.find((k) => k.pulse <= 0) ?? matches[0];
    if (pick) {
      pick.pulse = 0.16;
      pick.say = true;
    }
  };

  tick = (now) => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.tick);
    const rawDt = (now - this.last) / 1000;
    this.last = now;
    const dt = Math.min(rawDt, 1 / 30);
    this.frameDt = dt;
    const elapsed = now / 1000;

    if (this.W !== innerWidth || this.H !== innerHeight) {
      this.W = innerWidth;
      this.H = innerHeight;
      this.renderer.setSize(this.W, this.H, false);
      this.measure();
    }

    const targetT = this.timeline();
    this.T = this.reduced ? targetT : this.T + (targetT - this.T) * (1 - Math.exp(-dt * 4.6));
    const T = this.T;

    const projIdx = Math.round(Math.min(PROJECTS.length - 1, Math.max(0, targetT - T_WORK_START)));
    if (projIdx !== this.active) {
      this.active = projIdx;
      this.hooks.onProject(projIdx);
      if (targetT > 1.6 && targetT < T_STACK - 0.6) {
        this.keys.filter((k) => k.kind === 'project')[projIdx].pulse = 0.14;
      }
    }

    this.smx += (this.mx - this.smx) * (1 - Math.exp(-dt * 5));
    this.smy += (this.my - this.smy) * (1 - Math.exp(-dt * 5));

    if (this.aboutRange) {
      const [top, end] = this.aboutRange;
      const s = smoothstep(0.18, 0.78, THREE.MathUtils.clamp((scrollY - top) / Math.max(1, end - top), 0, 1));
      this.sortNow = this.reduced ? s : this.sortNow + (s - this.sortNow) * (1 - Math.exp(-dt * 5));
      const shown = Math.round(this.sortNow * 20) / 20;
      if (shown !== this.sortShown) {
        this.sortShown = shown;
        this.hooks.onSort?.(shown);
      }
    }

    if (!this.held && this.camIntro < 1) {
      this.camIntro = this.reduced || T > 0.08 ? 1 : Math.min(1, this.camIntro + dt / 5.2);
    }
    if (!this.introDone && this.camIntro >= 1 && !this.held) {
      this.introDone = true;
      this.hooks.onIntroDone();
    }

    this.updateCamera(T);

    const hovered = this.pick();
    if (hovered !== this.hover) {
      this.hover = hovered;
      this.canvas.style.cursor = hovered ? 'pointer' : '';
    }
    if (this.overWaveBtn) this.canvas.style.cursor = 'pointer';
    else if (!hovered && this.canvas.style.cursor) this.canvas.style.cursor = '';

    const tech = hovered?.kind === 'stack' ? hovered.legend : this.tapTech;
    if (tech !== this.tech) {
      this.tech = tech;
      this.hooks.onTech(tech);
    }

    this.updateKeys(T, elapsed, dt);
    this.updateLights(T, elapsed, dt);
    this.updateBacklight(T, elapsed, dt);
    this.updateScreens(T, elapsed, dt);

    const port = Math.round(smoothstep(0.5, 0.95, T) * (1 - smoothstep(1.12, 1.55, T)) * 100) / 100;
    if (port !== this.portrait) {
      this.portrait = port;
      document.documentElement.style.setProperty('--portrait', String(port));
    }
    if (port > 0 && !this.reduced) {
      document.documentElement.style.setProperty('--shift', `${(this.smx * 14).toFixed(1)}px`);
    }

    this.renderer.render(this.scene, this.cam);
  };

  updateCamera(T) {
    this.followTags();
    const idx = Math.min(CAM_KEYFRAMES.length - 2, Math.floor(T));
    const a = CAM_KEYFRAMES[idx];
    const b = CAM_KEYFRAMES[idx + 1];
    const u = smoothstep(0.14, 0.86, T - idx);
    const mobile = this.W < 900;

    const getVal = (kf, prop) =>
      mobile ? (prop === 'fitW' ? kf.mFit ?? kf.fitW : prop === 'frac' ? kf.mFrac : prop === 'ax' ? kf.mAx : kf.mAy) : kf[prop];
    const introInv = 1 - smoothstep(0, 1, this.camIntro);
    const mixVal = (prop) => {
      const val = lerp(getVal(a, prop), getVal(b, prop), u);
      return prop === 'ax' || prop === 'ay' ? val * (1 - introInv) : val;
    };

    const look = this.focus.set(lerp(a.f[0], b.f[0], u), lerp(a.f[1], b.f[1], u), lerp(a.f[2], b.f[2], u));
    const par = +!this.reduced;
    const pitch = THREE.MathUtils.degToRad(lerp(a.pitch, b.pitch, u) + this.smy * 5 * par + introInv * 32);
    const yaw = THREE.MathUtils.degToRad(lerp(a.yaw, b.yaw, u) + this.smx * 9 * par - introInv * 38);

    const cam = this.cam;
    const aspect = this.W / Math.max(1, this.H);
    const tanY = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const fitW = mixVal('fitW');
    const dist = Math.max(fitW / (2 * tanY * aspect * mixVal('frac')), (fitW * 0.5) / (2 * tanY * (mobile ? 0.34 : 0.62))) * lerp(1, 0.5, introInv);

    cam.position.set(
      look.x + Math.sin(yaw) * Math.cos(pitch) * dist,
      look.y - Math.sin(pitch) * dist,
      look.z + Math.cos(yaw) * Math.cos(pitch) * dist
    );
    cam.up.set(0, 1, 0);
    cam.lookAt(look);
    cam.aspect = aspect;
    cam.setViewOffset(this.W, this.H, -mixVal('ax') * this.W, mixVal('ay') * this.H, this.W, this.H);
    cam.updateMatrixWorld();

    this.fog.near = dist * lerp(a.fog[0], b.fog[0], u);
    this.fog.far = dist * lerp(a.fog[1], b.fog[1], u);

    const sr = Math.max(7, fitW * 0.8);
    const sc = this.sun.shadow.camera;
    if (sc.right !== sr) {
      sc.left = sc.bottom = -sr;
      sc.right = sc.top = sr;
      sc.near = 1;
      sc.far = 60;
      sc.updateProjectionMatrix();
    }
    this.sun.target.position.copy(look);
    this.sun.position.set(look.x - 6, look.y + 8, look.z + 16);
  }

  updateKeys(T, elapsed, dt) {
    const { tp, tq, q1, v1, v2 } = this;
    const red = this.reduced;
    const burst = T > 0.12;

    if (burst && !this.bursted && !red) {
      for (const k of this.keys) {
        if (k.kind !== 'name') continue;
        v1.set(k.home.x - HERO_POS.x, k.home.y - HERO_POS.y, 0.001).normalize().multiplyScalar(2 + hash2(k.i, 21) * 4);
        k.vel.add(v1).setZ(k.vel.z + 5 + hash2(k.i, 22) * 6);
        k.ang.set(hash2(k.i, 23) - 0.5, hash2(k.i, 24) - 0.5, hash2(k.i, 25) - 0.5).multiplyScalar(14);
        if (k === this.accent) {
          k.vel.multiplyScalar(0.35);
          k.ang.multiplyScalar(0.4);
        }
      }
    }
    this.bursted = burst;

    let sIdx = 0;
    const stackTotal = this.keys.reduce((acc, k) => acc + +(k.kind === 'stack'), 0);

    for (const k of this.keys) {
      let stiff = 170;
      let damp = 0.75;
      tq.identity();

      if (k.spawn > 0) {
        if (!this.held) k.spawn -= dt;
        if (k.spawn > 0 && T < 0.08) continue;
        k.spawn = 0;
        k.pos.copy(k.home).setZ(k.home.z + 9);
        k.vel.set(0, 0, -10);
        k.drop = T < 0.08;
      }

      if (k.kind === 'name') {
        const uCloud = smoothstep(0.12, 0.72, T);
        const uRest = smoothstep(1.2, 1.95, T);
        const stagger = (k.i / this.boardCount) * 0.3;
        const uHomeB = smoothstep(T_CONTACT - 0.95 + stagger, T_CONTACT - 0.45 + stagger, T);
        const bob = red ? 0 : Math.sin(elapsed * 0.9 + k.i * 1.7) * 0.14;
        const sort = this.sortNow;

        v1.copy(k.cloud).setZ(k.cloud.z + bob * (1 - sort)).lerp(k.sorted, sort);
        tp.copy(k.home).lerp(v1, uCloud).lerp(k.rest, uRest).lerp(k.homeB, uHomeB);
        tp.z += Math.sin(Math.PI * uRest) * 2.6 + Math.sin(Math.PI * uHomeB) * 3.6;

        if (red) {
          q1.copy(k.cloudQ);
        } else if (k === this.accent) {
          q1.setFromAxisAngle(k.cloudAxis, Math.sin(elapsed * 0.5) * 0.16).multiply(k.cloudQ);
        } else {
          q1.setFromAxisAngle(k.cloudAxis, elapsed * 0.22 + k.i).multiply(k.cloudQ);
        }
        q1.slerp(this.ident, sort);
        tq.slerp(q1, uCloud).slerp(k.restQ, uRest).slerp(this.ident, uHomeB);

        const inCloud = uCloud * (1 - uRest);
        const inRest = uRest * (1 - uHomeB);
        stiff = 170 * (1 - uCloud) + lerp(k === this.accent ? 34 : 12, 70, sort) * inCloud + 26 * inRest + lerp(26, 150, smoothstep(0.6, 1, uHomeB)) * uHomeB;
        damp = 0.75 * (1 - uCloud) + lerp(k === this.accent ? 0.7 : 0.42, 0.72, sort) * inCloud + 0.9 * inRest + 0.62 * uHomeB;

        if (inCloud > 0.5 && sort < 0.3 && this.ptr && !red) {
          const ray = this.ray.ray;
          v1.copy(k.pos).sub(ray.origin);
          const proj = v1.dot(ray.direction);
          v2.copy(ray.direction).multiplyScalar(proj).sub(v1).negate();
          const dist = v2.length();
          if (dist < 1.5 && dist > 0.001) {
            k.vel.addScaledVector(v2, ((1.5 - dist) / dist) * 22 * dt);
          }
        }
      } else if (k.kind !== 'stack') {
        tp.copy(k.home);
        if (k.kind === 'project' && k.i === this.active && T > 1.5 && T < T_STACK - 0.5) tp.z += 0.4;
        if (k === this.hover) {
          tp.z += 0.2;
          v1.copy(this.hoverPoint).sub(k.pos);
          tq.setFromEuler(new THREE.Euler(THREE.MathUtils.clamp(v1.y, -1.2, 1.2) * -0.12, THREE.MathUtils.clamp(v1.x, -1.2, 1.2) * 0.12, 0));
        }
        stiff = 130;
        damp = 0.5;
      } else {
        const show = red || T > T_STACK - 0.72 + (sIdx / stackTotal) * 0.5;
        if (show !== k.shown) {
          k.shown = show;
          if (show) k.due = 0.3;
        }
        sIdx++;
        tp.copy(k.home);
        if (!k.shown) tp.z += 7;
        stiff = 150;
        damp = 0.62;
      }

      if (red) {
        k.pos.copy(tp);
        k.quat.copy(tq);
        k.scale = 1;
      } else {
        const c = 2 * Math.sqrt(stiff) * damp;
        v1.copy(tp).sub(k.pos).multiplyScalar(stiff).addScaledVector(k.vel, -c);
        k.vel.addScaledVector(v1, dt);
        k.pos.addScaledVector(k.vel, dt);

        const floorZ = k.kind === 'name' && T > 0.12 && T < T_CONTACT - 0.25 ? DESK_Z : k.home.z - 0.1;
        if (k.pos.z < floorZ) {
          k.pos.z = floorZ;
          if (k.vel.z < 0) k.vel.z *= -0.3;
        }

        q1.copy(k.quat).invert().premultiply(tq);
        if (q1.w < 0) q1.set(-q1.x, -q1.y, -q1.z, -q1.w);
        const s = Math.sqrt(Math.max(0, 1 - q1.w * q1.w));
        if (s > 1e-5) {
          const ang = 2 * Math.acos(Math.min(1, q1.w));
          v1.set(q1.x, q1.y, q1.z).multiplyScalar((ang / s) * stiff * 0.8);
        } else v1.set(0, 0, 0);
        v1.addScaledVector(k.ang, -c * 0.9);
        k.ang.addScaledVector(v1, dt);
        const aLen = k.ang.length();
        if (aLen > 1e-5) {
          q1.setFromAxisAngle(v1.copy(k.ang).divideScalar(aLen), aLen * dt);
          k.quat.premultiply(q1).normalize();
        }
        k.scale += (1 - k.scale) * (1 - Math.exp(-dt * 12));
      }

      if (k.due >= 0) {
        k.due -= dt;
        if (k.due < 0) k.pulse = 0.12;
      }

      const isHov = k === this.hover && k.kind !== 'project' && k.kind !== 'cv';
      const isRow = k.kind === 'stack' && k.row === this.rowHover && k.shown;
      const targetPress = isHov || isRow || k.pulse > 0 ? 1 : 0;
      if (k.pulse > 0) k.pulse -= dt;

      const prevPress = k.press;
      if (red) k.press = targetPress;
      else {
        k.pressV += ((targetPress - k.press) * 400 - k.pressV * 22) * dt;
        k.press += k.pressV * dt;
      }

      if (k.drop && (k.pos.z <= k.home.z + 0.12 || T > 0.08)) {
        if (T <= 0.08) this.sound.land(k.heavy, this.pan(k.pos));
        k.drop = false;
      }
      if (prevPress < 0.55 && k.press >= 0.55) {
        if (k.say) this.sound.key(k.heavy ? 'big' : 'press', this.pan(k.pos));
        else if (isHov) this.sound.brush(this.pan(k.pos));
        k.say = false;
      }

      let travel = -THREE.MathUtils.clamp(k.press, -0.3, 1.2) * k.travel * 0.6;
      q1.copy(k.quat);
      if (k.flip >= 0) {
        k.flip += dt / 0.72;
        if (k.flip >= 1) {
          k.flip = -1;
          k.pulse = 0.08;
        } else {
          const f = k.flip;
          travel += Math.sin(Math.PI * f) * 1.7;
          const eased = f * f * (3 - 2 * f);
          q1.multiply(this.tq.setFromAxisAngle(v1.set(1, 0, 0), eased * Math.PI * 2));
        }
      }

      v1.set(0, 0, 1).applyQuaternion(k.quat);
      k.mesh.position.copy(k.pos).addScaledVector(v1, travel);
      k.mesh.quaternion.copy(q1);
      k.mesh.scale.setScalar(k.scale);
      k.mesh.visible = k.kind !== 'stack' || k.shown || k.pos.z - k.home.z < 6;
    }
  }

  updateLights(T, elapsed, dt) {
    if (this.ptr && !this.reduced) {
      const ray = this.ray.ray;
      const t = (this.focus.z + 1.7 - ray.origin.z) / ray.direction.z;
      if (t > 0) this.cursorLight.position.copy(ray.origin).addScaledVector(ray.direction, t);
      this.cursorLight.intensity += (5 - this.cursorLight.intensity) * (1 - Math.exp(-dt * 6));
    } else {
      this.cursorLight.intensity = 0;
    }

    const workOn = smoothstep(1.45, T_WORK_START, T) * (1 - smoothstep(T_STACK - 1, T_STACK - 0.45, T));
    this.glowX += (WORK_POS.x + WORK_STEP * this.active - this.glowX) * (1 - Math.exp(-dt * 7));
    this.glow.position.set(this.glowX, WORK_POS.y - 0.2, 0.42);
    this.glow.intensity = workOn * 9;

    const endOn = smoothstep(T_CONTACT - 0.3, T_CONTACT - 0.02, T);
    const pulse = this.reduced ? 0.7 : 0.6 + 0.4 * Math.sin(elapsed * 2.6);
    this.accent.mat.emissive.set(THEME.accent);
    this.accent.mat.emissiveIntensity = endOn * 0.32 * pulse;
    this.enterGlow.position.copy(this.accent.mesh.position).add(this.v1.set(0, -0.2, 1.1));
    this.enterGlow.intensity = endOn * 7 * pulse;
  }

  updateBacklight(T, elapsed, dt) {
    if (!this.reduced && !this.held) this.intro += dt;
    const k = 1 - Math.exp(-dt * 9);
    const hiUses = this.litProject >= 0 ? PROJECTS[this.litProject].uses : null;
    const endGlow = smoothstep(T_CONTACT - 0.5, T_CONTACT - 0.05, T) * 0.9;

    for (const key of this.keys) {
      if (key.gi < 0) continue;
      let lit = 0;
      let tint = 1;
      if (key.kind === 'name') {
        if (!key.typed && (this.reduced || T > 0.08 || this.intro > this.introLights + key.i * 0.1)) {
          key.typed = true;
          if (!this.reduced && T <= 0.08) key.pulse = 0.12;
        }
        lit = key.typed ? 0.8 + 0.12 * Math.sin(elapsed * 1.7 + key.i) : 0;
        tint = key.typed ? 1 : 0.3;
        this.glows.setColorAt(key.giB, this.col.copy(LED_COLOR).multiplyScalar(endGlow));
      } else {
        const wave = this.reduced ? 0.32 : 0.3 + 0.24 * Math.sin(elapsed * 1.3 - key.home.x * 0.55 + key.row * 0.8);
        if (hiUses) {
          const match = hiUses.includes(key.legend);
          lit = match ? 1.25 : 0.02;
          tint = match ? 1 : 0.34;
        } else {
          lit = this.tech ? (key.legend === this.tech ? 1.3 : wave * 0.45) : wave;
        }
        if (!key.shown) lit = 0;
      }
      key.lit += (lit - key.lit) * k;
      key.tint += (tint - key.tint) * k;
      this.glows.setColorAt(key.gi, this.col.copy(LED_COLOR).multiplyScalar(key.lit));
      key.mat.color.setScalar(key.tint);
    }

    if (this.glows.instanceColor) this.glows.instanceColor.needsUpdate = true;
    const wForce = -this.wavePress * 260 - this.wavePressV * 18;
    this.wavePressV += wForce * dt;
    this.wavePress += this.wavePressV * dt;
    const hoverOff = this.overWaveBtn ? 0.02 : 0;
    for (const btn of this.waveButtons) btn.position.z = 0.2 + hoverOff + this.wavePress * 0.06;
  }

  followTags() {
    const count = this.tags.length;
    const kf = CAM_KEYFRAMES[T_BEYOND];
    if (!this.beyondRange || !count) {
      kf.f = [16.2, -40.6, 0];
      kf.fitW = 25;
      kf.pitch = 9;
      kf.ax = 0.07;
      this.beyondNow = -1;
      return;
    }
    const [top, end] = this.beyondRange;
    const raw = THREE.MathUtils.clamp((scrollY - top) / Math.max(1, end - top), 0, 1) * (count - 1);
    this.beyondEase =
      this.reduced || Math.abs(this.T - T_BEYOND) > 0.6
        ? raw
        : this.beyondEase + (raw - this.beyondEase) * (1 - Math.exp(-this.frameDt * 4.6));
    const idx = Math.floor(Math.min(this.beyondEase, count - 1.001));
    const u = smoothstep(0.14, 0.86, this.beyondEase - idx);
    this.beyondNow = idx + u;
    const f0 = this.tags[idx].focus;
    const f1 = this.tags[Math.min(count - 1, idx + 1)].focus;
    const arc = Math.sin(Math.PI * u);
    kf.f = [lerp(f0.x, f1.x, u), lerp(f0.y, f1.y, u), 0];
    kf.fitW = 15 + arc * 3;
    kf.pitch = 16 + arc * 5;
    kf.ax = 0.16;
    const shown = Math.round(this.beyondNow);
    if (shown !== this.beyondShown) {
      this.beyondShown = shown;
      this.hooks.onBeyond?.(shown);
    }
  }

  updateScreens(T, elapsed, dt) {
    const tagZone = 1 - smoothstep(0.35, 0.8, Math.abs(T - T_BEYOND));
    this.tags.forEach((tag, i) => {
      const on = this.beyondNow < 0 ? tagZone : tagZone * Math.max(0, 1 - Math.abs(this.beyondNow - i) * 1.6);
      tag.on += (on - tag.on) * (this.reduced ? 1 : 1 - Math.exp(-dt * 6));
      tag.mat.color.setScalar(0.45 + 0.55 * Math.max(tag.on, +(this.beyondNow < 0)));
      tag.mat.emissiveIntensity = tag.on * 0.06;
      tag.mesh.position.z = tag.base.z + tag.on * 0.25;
      tag.mesh.scale.setScalar(1 + tag.on * 0.06);
    });

    const workOn = T > 1.62 && T < T_STACK - 0.55;
    this.screens.forEach((sc, i) => {
      const want = workOn && i === this.active ? 1 : 0;
      if (want && sc.open < 0.02 && sc.vel <= 0) sc.since = elapsed;
      if (this.reduced) sc.open = want;
      else {
        sc.vel += ((want - sc.open) * 70 - sc.vel * 12) * dt;
        sc.open = Math.max(0, sc.open + sc.vel * dt);
      }
      sc.pivot.rotation.x = 0.3 + sc.open * 0.62;
      sc.pivot.scale.setScalar(Math.max(0.001, sc.open * SCREEN_SCALE));
      sc.pivot.visible = sc.open > 0.02;
      sc.face.color.setScalar(Math.min(1, sc.open * 1.3));
      if (sc.open > 0.05 && want) {
        sc.ctx.setTransform(2, 0, 0, 2, 0, 0);
        drawProjectDemo(PROJECTS[i].demo, sc.ctx, 512, 324, elapsed - sc.since, this.reduced);
        sc.tex.needsUpdate = true;
      }
    });
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    removeEventListener('pointermove', this.onMove);
    removeEventListener('keydown', this.onKey);
    this.canvas.removeEventListener('pointerdown', this.onDown);
    this.canvas.removeEventListener('click', this.onClick);
    this.ro.disconnect();
    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
      for (const m of mats) {
        m.map?.dispose();
        m.dispose();
      }
    });
    this.renderer.dispose();
  }
}
