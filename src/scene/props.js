import * as THREE from 'three';
import {
  createPortraitTexture,
  createSplitFlapBoard,
  createCrtScreenTexture,
  createResumeTextures,
  createCityWindowTexture,
  createClockTexture
} from './textures.js';
import { createHoloMonogram } from './holo.js';
import { EXPLORATIONS } from '../data/portfolio.js';

function tagProp(obj, propName) {
  obj.userData.propName = propName;
  obj.traverse((child) => {
    child.userData.propName = propName;
  });
  return obj;
}

export function buildDeskRoom(scene, isDay, onFlapSound) {
  const texLoader = new THREE.TextureLoader();

  // --- Materials ---
  const wallMat = new THREE.MeshStandardMaterial({
    color: isDay ? '#121724' : '#090d16',
    roughness: 0.92,
    metalness: 0.05
  });

  const oakColor = texLoader.load('./textures/oak/oak-color.webp');
  oakColor.colorSpace = THREE.SRGBColorSpace;
  oakColor.wrapS = oakColor.wrapT = THREE.RepeatWrapping;
  oakColor.repeat.set(2, 1.2);

  const oakNormal = texLoader.load('./textures/oak/oak-normal.webp');
  oakNormal.wrapS = oakNormal.wrapT = THREE.RepeatWrapping;
  oakNormal.repeat.set(2, 1.2);

  const oakRough = texLoader.load('./textures/oak/oak-rough.webp');
  oakRough.wrapS = oakRough.wrapT = THREE.RepeatWrapping;
  oakRough.repeat.set(2, 1.2);

  const deskWoodMat = new THREE.MeshStandardMaterial({
    map: oakColor,
    normalMap: oakNormal,
    roughnessMap: oakRough,
    color: isDay ? '#7c5c44' : '#584130',
    roughness: 0.52,
    metalness: 0.08
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#171c26',
    roughness: 0.42,
    metalness: 0.72
  });

  const brushedSteelMat = new THREE.MeshStandardMaterial({
    color: '#9aa7bc',
    roughness: 0.3,
    metalness: 0.85
  });

  const darkMatteMat = new THREE.MeshStandardMaterial({
    color: '#10141d',
    roughness: 0.85,
    metalness: 0.1
  });

  const creamPlasticMat = new THREE.MeshStandardMaterial({
    color: '#c4bfb4',
    roughness: 0.55,
    metalness: 0.06
  });

  // --- Room Enclosure ---
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.6, 0.12), wallMat);
  backWall.position.set(0, 1.6, -0.92);
  backWall.receiveShadow = true;
  scene.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.6, 4.0), wallMat);
  leftWall.position.set(-2.15, 1.6, 0.9);
  leftWall.receiveShadow = true;
  scene.add(leftWall);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), darkMatteMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 0.5);
  scene.add(floor);

  // --- Desk Surface (top at y = 0.75) ---
  const deskGroup = new THREE.Group();
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.045, 1.05), deskWoodMat);
  deskTop.position.set(-0.15, 0.7275, -0.35);
  deskTop.receiveShadow = true;
  deskTop.castShadow = true;
  deskGroup.add(deskTop);

  // Desk legs
  const legGeo = new THREE.BoxGeometry(0.05, 0.72, 0.82);
  const legL = new THREE.Mesh(legGeo, darkMetalMat);
  legL.position.set(-1.35, 0.36, -0.35);
  const legR = new THREE.Mesh(legGeo, darkMetalMat);
  legR.position.set(1.05, 0.36, -0.35);
  deskGroup.add(legL, legR);

  // Desk mat
  const deskMat = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.005, 0.44),
    new THREE.MeshStandardMaterial({ color: '#0d111a', roughness: 0.9, metalness: 0.04 })
  );
  deskMat.position.set(0.0, 0.7525, -0.22);
  deskMat.receiveShadow = true;
  deskGroup.add(deskMat);
  scene.add(deskGroup);

  // --- Loft Window (Right-Back) ---
  const cityWindow = createCityWindowTexture(isDay);
  const windowGroup = new THREE.Group();
  windowGroup.position.set(1.62, 1.52, -0.78);
  windowGroup.rotation.y = -0.32;

  const windowBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 1.55),
    new THREE.MeshBasicMaterial({ map: cityWindow.texture })
  );
  windowBackdrop.position.z = -0.06;
  windowGroup.add(windowBackdrop);

  const frameThick = 0.045;
  const frameMat = darkMetalMat;
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.54, frameThick, 0.08), frameMat);
  topBar.position.y = 0.78;
  const botBar = new THREE.Mesh(new THREE.BoxGeometry(1.54, frameThick, 0.08), frameMat);
  botBar.position.y = -0.78;
  const leftBar = new THREE.Mesh(new THREE.BoxGeometry(frameThick, 1.6, 0.08), frameMat);
  leftBar.position.x = -0.75;
  const rightBar = new THREE.Mesh(new THREE.BoxGeometry(frameThick, 1.6, 0.08), frameMat);
  rightBar.position.x = 0.75;
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.024, 1.55, 0.05), frameMat);
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.024, 0.05), frameMat);
  mullionH.position.y = 0.14;
  windowGroup.add(topBar, botBar, leftBar, rightBar, mullionV, mullionH);

  const windowGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 1.55),
    new THREE.MeshPhysicalMaterial({
      color: '#a8d4ff',
      transparent: true,
      opacity: 0.09,
      roughness: 0.12,
      metalness: 0.1
    })
  );
  windowGlass.name = 'WindowGlass';
  windowGroup.add(windowGlass);
  scene.add(windowGroup);

  // --- Lighting ---
  const ambient = new THREE.AmbientLight(isDay ? '#4c4466' : '#1b2642', isDay ? 1.05 : 0.85);
  scene.add(ambient);

  const windowLight = new THREE.DirectionalLight(isDay ? '#ff9d66' : '#5f8cff', isDay ? 1.85 : 1.15);
  windowLight.position.set(2.4, 2.2, 0.4);
  windowLight.castShadow = true;
  windowLight.shadow.mapSize.set(1024, 1024);
  scene.add(windowLight);

  const rimLight = new THREE.PointLight('#7fd4ff', 1.1, 3.2);
  rimLight.position.set(-0.9, 1.75, -0.3);
  scene.add(rimLight);

  const props = {};

  // --- 1. Portrait & CRT Texture Setup ---
  const { texture: portraitTex, sourceCanvas: portraitSource } = createPortraitTexture();
  const crtScreen = createCrtScreenTexture(portraitSource);

  // --- 2. Retro CRT Monitor (pc) ---
  const pcGroup = new THREE.Group();
  pcGroup.position.set(0.0, 0.75, -0.46);

  // Riser stand
  const riser = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.05, 0.34), darkMetalMat);
  riser.position.set(0, 0.025, 0);
  riser.castShadow = true;
  pcGroup.add(riser);

  // Monitor base & neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.07, 16), creamPlasticMat);
  neck.position.set(0, 0.08, 0.02);
  pcGroup.add(neck);

  // CRT Bezel & Deep Rear Chassis
  const monitorFront = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.41, 0.12), creamPlasticMat);
  monitorFront.position.set(0, 0.31, 0.04);
  monitorFront.castShadow = true;
  pcGroup.add(monitorFront);

  const monitorBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.33, 0.24), creamPlasticMat);
  monitorBack.position.set(0, 0.31, -0.12);
  monitorBack.castShadow = true;
  pcGroup.add(monitorBack);

  const screenRecess = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.34, 0.02), darkMatteMat);
  screenRecess.position.set(0, 0.315, 0.095);
  pcGroup.add(screenRecess);

  const crtMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.44, 0.32),
    new THREE.MeshBasicMaterial({ map: crtScreen.texture })
  );
  crtMesh.position.set(0, 0.315, 0.107);
  crtMesh.name = 'MainGlass';
  pcGroup.add(crtMesh);

  // CRT Power LED
  const powerLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.006, 8, 8),
    new THREE.MeshBasicMaterial({ color: '#7fd4ff' })
  );
  powerLed.position.set(0.21, 0.135, 0.102);
  pcGroup.add(powerLed);

  // CRT spill light onto desk
  const crtSpill = new THREE.PointLight('#6ec8ff', 0.85, 1.25);
  crtSpill.position.set(0, 0.31, 0.28);
  pcGroup.add(crtSpill);

  // Mechanical 65% Keyboard + Mouse
  const kbBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.018, 0.13), darkMetalMat);
  kbBase.position.set(-0.04, 0.012, 0.24);
  kbBase.rotation.x = 0.08;
  kbBase.castShadow = true;
  pcGroup.add(kbBase);

  const keyRowMat = new THREE.MeshStandardMaterial({ color: '#222836', roughness: 0.55 });
  const accentKeyMat = new THREE.MeshStandardMaterial({
    color: '#7fd4ff',
    emissive: '#1e5d80',
    emissiveIntensity: 0.45,
    roughness: 0.4
  });
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 12; c++) {
      const isEsc = r === 0 && c === 0;
      const isEnter = r === 2 && c === 11;
      const key = new THREE.Mesh(
        new THREE.BoxGeometry(0.022, 0.008, 0.022),
        isEsc || isEnter ? accentKeyMat : keyRowMat
      );
      key.position.set(-0.18 + c * 0.026, 0.023, 0.20 + r * 0.026);
      key.rotation.x = 0.08;
      pcGroup.add(key);
    }
  }

  const mouse = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.036, 6, 12), darkMetalMat);
  mouse.rotation.x = Math.PI / 2;
  mouse.scale.set(1, 1, 0.65);
  mouse.position.set(0.24, 0.016, 0.24);
  pcGroup.add(mouse);

  tagProp(pcGroup, 'pc');
  scene.add(pcGroup);
  props.pc = { obj: pcGroup, label: 'Workstation', action: 'works' };

  // --- 3. Floppy Disk Rack (projects) ---
  const projectsGroup = new THREE.Group();
  projectsGroup.position.set(0.46, 0.75, -0.46);
  projectsGroup.rotation.y = -0.25;

  const rackBase = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.022, 0.14), darkMetalMat);
  rackBase.position.y = 0.011;
  rackBase.castShadow = true;
  projectsGroup.add(rackBase);

  const diskColors = ['#e2231a', '#7fd4ff', '#f59e0b', '#22c55e', '#c04be8', '#38bdf8'];
  diskColors.forEach((col, idx) => {
    const disk = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.095, 0.098, 0.007),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.45, metalness: 0.12 })
    );
    const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.032, 0.0085), brushedSteelMat);
    shutter.position.set(0.008, 0.03, 0);
    const label = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, 0.044, 0.008),
      new THREE.MeshStandardMaterial({ color: '#ece4d2', roughness: 0.8 })
    );
    label.position.set(0, -0.018, 0);
    disk.add(body, shutter, label);
    disk.position.set(0, 0.062, -0.048 + idx * 0.019);
    disk.rotation.x = -0.14;
    projectsGroup.add(disk);
  });

  tagProp(projectsGroup, 'projects');
  scene.add(projectsGroup);
  props.projects = { obj: projectsGroup, label: 'Works', panel: 'projects' };

  // --- 4. Framed Portrait (about) ---
  const aboutGroup = new THREE.Group();
  aboutGroup.position.set(-0.34, 0.75, -0.26);
  aboutGroup.rotation.set(-0.14, 0.34, 0);

  const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.185, 0.016), darkMetalMat);
  frameOuter.position.y = 0.094;
  frameOuter.castShadow = true;
  aboutGroup.add(frameOuter);

  const frameTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.132, 0.167, 0.018),
    new THREE.MeshStandardMaterial({ color: '#c8a66a', roughness: 0.35, metalness: 0.78 })
  );
  frameTrim.position.y = 0.094;
  aboutGroup.add(frameTrim);

  const photoPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.122, 0.156),
    new THREE.MeshBasicMaterial({ map: portraitTex })
  );
  photoPlane.position.set(0, 0.094, 0.011);
  aboutGroup.add(photoPlane);

  const kickstand = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.11, 0.008), darkMetalMat);
  kickstand.position.set(0, 0.056, -0.032);
  kickstand.rotation.x = 0.48;
  aboutGroup.add(kickstand);

  tagProp(aboutGroup, 'about');
  scene.add(aboutGroup);
  props.about = { obj: aboutGroup, label: 'About', about: true };

  // --- 5. Split-Flap Departure Board (board) ---
  const splitFlap = createSplitFlapBoard(onFlapSound);
  const boardGroup = new THREE.Group();
  boardGroup.position.set(-0.96, 1.62, -0.82);

  const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.24, 0.045), darkMetalMat);
  boardFrame.castShadow = true;
  const boardFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.02, 0.19),
    new THREE.MeshBasicMaterial({ map: splitFlap.texture })
  );
  boardFace.position.z = 0.025;
  boardGroup.add(boardFrame, boardFace);

  tagProp(boardGroup, 'board');
  scene.add(boardGroup);
  props.board = { obj: boardGroup, label: 'Status Board', board: true, noHover: true };

  // --- 6. Wall Exploration Pegboard & iPad Display (decor, exploreBack, exploreNext) ---
  const decorGroup = new THREE.Group();
  decorGroup.position.set(-0.96, 1.15, -0.82);

  // Perforated dark pegboard backing
  const pegboard = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.56, 0.024),
    new THREE.MeshStandardMaterial({ color: '#141923', roughness: 0.78, metalness: 0.25 })
  );
  decorGroup.add(pegboard);

  // iPad Aluminum Chassis
  const ipadBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.40, 0.018), darkMetalMat);
  ipadBody.position.set(-0.04, 0, 0.022);
  decorGroup.add(ipadBody);

  // iPad Live Preview Screen (cycles exploration images)
  const explorationTextures = EXPLORATIONS.map((item) => {
    const t = texLoader.load(item.src);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });
  const ipadScreenMat = new THREE.MeshBasicMaterial({ map: explorationTextures[0] });
  const ipadScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.36), ipadScreenMat);
  ipadScreen.position.set(-0.04, 0, 0.033);
  decorGroup.add(ipadScreen);

  tagProp(decorGroup, 'decor');
  scene.add(decorGroup);
  props.decor = { obj: decorGroup, label: 'Exploration', pegboard: true };

  // Physical < and > wall buttons next to the iPad
  const makeWallBtn = (x, name, label, step) => {
    const btn = new THREE.Group();
    btn.position.set(x, 1.15, -0.78);
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.042, 0.022), darkMetalMat);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.012, 16),
      new THREE.MeshStandardMaterial({ color: '#7fd4ff', emissive: '#7fd4ff', emissiveIntensity: 0.35 })
    );
    cap.rotation.x = Math.PI / 2;
    cap.position.z = 0.012;
    btn.add(housing, cap);
    tagProp(btn, name);
    scene.add(btn);
    props[name] = { obj: btn, label, step };
  };
  makeWallBtn(-0.62, 'exploreBack', 'Previous', -1);
  makeWallBtn(-0.56, 'exploreNext', 'Next', 1);

  // --- 7. Paper Resume Stack (resume) + Liftable Sheets ---
  const { coverTex, pageTextures } = createResumeTextures();
  const resumeDeskGroup = new THREE.Group();
  resumeDeskGroup.position.set(0.58, 0.753, -0.15);
  resumeDeskGroup.rotation.y = -0.22;

  const stackBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.21, 0.008, 0.28),
    new THREE.MeshStandardMaterial({ color: '#dfd5c0', roughness: 0.9 })
  );
  stackBase.position.y = 0.004;
  const coverSheet = new THREE.Mesh(
    new THREE.PlaneGeometry(0.21, 0.28),
    new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.85 })
  );
  coverSheet.rotation.x = -Math.PI / 2;
  coverSheet.position.y = 0.009;
  resumeDeskGroup.add(stackBase, coverSheet);

  tagProp(resumeDeskGroup, 'resume');
  scene.add(resumeDeskGroup);
  props.resume = { obj: resumeDeskGroup, label: 'Resume', read: true };

  // Liftable 3D paper sheets (shown in front of camera when reading Resume)
  const resumeReader = new THREE.Group();
  resumeReader.visible = false;
  const sheetGeo = new THREE.PlaneGeometry(0.32, 0.425, 12, 1);
  // Subtle natural page curvature
  const posAttr = sheetGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const nx = posAttr.getX(i) / 0.16;
    posAttr.setZ(i, -0.004 * nx * nx);
  }
  sheetGeo.computeVertexNormals();

  const readerPages = pageTextures.map((tex, idx) => {
    const m = new THREE.Mesh(
      sheetGeo,
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
    );
    m.position.z = -idx * 0.004;
    m.rotation.z = idx === 0 ? 0 : -0.04;
    resumeReader.add(m);
    return m;
  });
  scene.add(resumeReader);

  // --- 8. Vinyl Record Player (player / record) ---
  const playerGroup = new THREE.Group();
  playerGroup.position.set(-1.05, 0.75, -0.54);
  playerGroup.rotation.y = 0.18;

  const ttPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.036, 0.28), darkMetalMat);
  ttPlinth.position.y = 0.018;
  ttPlinth.castShadow = true;
  playerGroup.add(ttPlinth);

  const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.115, 0.012, 32), brushedSteelMat);
  platter.position.set(-0.025, 0.04, 0);
  playerGroup.add(platter);

  const recordGroup = new THREE.Group();
  recordGroup.position.set(-0.025, 0.048, 0);
  const vinylDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.106, 0.106, 0.003, 36),
    new THREE.MeshStandardMaterial({ color: '#090b10', roughness: 0.25, metalness: 0.35 })
  );
  const vinylGroove = new THREE.Mesh(
    new THREE.RingGeometry(0.048, 0.098, 36),
    new THREE.MeshStandardMaterial({ color: '#141923', roughness: 0.35, metalness: 0.5, side: THREE.DoubleSide })
  );
  vinylGroove.rotation.x = -Math.PI / 2;
  vinylGroove.position.y = 0.002;
  const vinylLabel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.034, 0.034, 0.0035, 24),
    new THREE.MeshStandardMaterial({ color: '#e2231a', roughness: 0.5 })
  );
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.014, 12), brushedSteelMat);
  spindle.position.y = 0.005;
  recordGroup.add(vinylDisc, vinylGroove, vinylLabel, spindle);
  tagProp(recordGroup, 'record');
  playerGroup.add(recordGroup);

  // Tonearm
  const armPivot = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.022, 16), brushedSteelMat);
  armPivot.position.set(0.12, 0.048, -0.09);
  const armRod = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.16, 8), brushedSteelMat);
  armRod.rotation.x = Math.PI / 2;
  armRod.rotation.z = 0.22;
  armRod.position.set(0.10, 0.056, -0.015);
  playerGroup.add(armPivot, armRod);

  tagProp(playerGroup, 'player');
  scene.add(playerGroup);
  props.player = { obj: playerGroup, label: 'Music player', music: true };
  props.record = { obj: recordGroup, label: 'Music player', music: true };

  // --- 9. Architect Desk Lamp (lamp) ---
  const lampGroup = new THREE.Group();
  lampGroup.position.set(0.92, 0.75, -0.48);

  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.018, 24), darkMetalMat);
  lampBase.position.y = 0.009;
  const lampStem1 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 10), darkMetalMat);
  lampStem1.position.set(0.01, 0.17, 0);
  lampStem1.rotation.z = -0.18;
  const lampStem2 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 10), darkMetalMat);
  lampStem2.position.set(-0.08, 0.40, 0.08);
  lampStem2.rotation.z = 0.85;
  lampStem2.rotation.y = -0.4;

  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.075, 0.11, 24, 1, true),
    new THREE.MeshStandardMaterial({ color: '#1b202b', roughness: 0.35, metalness: 0.75, side: THREE.DoubleSide })
  );
  lampShade.position.set(-0.20, 0.44, 0.15);
  lampShade.rotation.z = 0.55;
  lampShade.rotation.x = 0.25;

  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#ffe3b3',
    emissive: '#ffaa55',
    emissiveIntensity: 2.2
  });
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 16), bulbMat);
  lampBulb.position.set(-0.20, 0.41, 0.15);

  const lampSpot = new THREE.SpotLight('#ffb56b', 3.4, 2.5, Math.PI / 3.4, 0.55, 1.4);
  lampSpot.position.set(-0.20, 0.41, 0.15);
  lampSpot.target.position.set(0.56, 0.75, -0.16);
  lampSpot.castShadow = true;

  lampGroup.add(lampBase, lampStem1, lampStem2, lampShade, lampBulb, lampSpot, lampSpot.target);
  tagProp(lampGroup, 'lamp');
  scene.add(lampGroup);
  props.lamp = { obj: lampGroup, label: 'Lamp', lamp: true, spot: lampSpot, bulbMat };

  // --- 10. Latte Mug + Steam Particles (latte) ---
  const latteGroup = new THREE.Group();
  latteGroup.position.set(-0.56, 0.75, -0.35);

  const mugBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.036, 0.085, 24),
    new THREE.MeshStandardMaterial({ color: '#242936', roughness: 0.45 })
  );
  mugBody.position.y = 0.043;
  mugBody.castShadow = true;
  const coffeeTop = new THREE.Mesh(
    new THREE.CircleGeometry(0.038, 24),
    new THREE.MeshStandardMaterial({ color: '#4a2b14', roughness: 0.2 })
  );
  coffeeTop.rotation.x = -Math.PI / 2;
  coffeeTop.position.y = 0.083;
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.022, 0.0055, 10, 20, Math.PI),
    new THREE.MeshStandardMaterial({ color: '#242936', roughness: 0.45 })
  );
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.042, 0.045, 0);
  latteGroup.add(mugBody, coffeeTop, handle);

  const steamPuffs = Array.from({ length: 8 }, (_, i) => {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.012, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#d8e6f8', transparent: true, opacity: 0.18, depthWrite: false })
    );
    puff.userData.phase = i / 8;
    latteGroup.add(puff);
    return puff;
  });

  tagProp(latteGroup, 'latte');
  scene.add(latteGroup);
  props.latte = { obj: latteGroup, label: 'Coffee', steam: true, noHover: true, puffs: steamPuffs };

  // --- 11. Wax-Sealed Envelope (message / messageFlap) ---
  const msgGroup = new THREE.Group();
  msgGroup.position.set(-0.68, 0.754, -0.10);
  msgGroup.rotation.y = 0.28;

  const envBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.005, 0.105),
    new THREE.MeshStandardMaterial({ color: '#ece4d2', roughness: 0.85 })
  );
  const flapGroup = new THREE.Group();
  flapGroup.position.set(0, 0.003, -0.052);
  const flapGeo = new THREE.ConeGeometry(0.075, 0.055, 4);
  const flapMesh = new THREE.Mesh(
    flapGeo,
    new THREE.MeshStandardMaterial({ color: '#e2dac6', roughness: 0.85 })
  );
  flapMesh.scale.set(1.45, 1, 0.06);
  flapMesh.rotation.x = Math.PI / 2;
  flapMesh.position.set(0, 0, 0.028);
  const waxSeal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.004, 16),
    new THREE.MeshStandardMaterial({ color: '#c8221a', roughness: 0.45 })
  );
  waxSeal.position.set(0, 0.003, 0.052);
  flapGroup.add(flapMesh, waxSeal);
  msgGroup.add(envBody, flapGroup);

  tagProp(msgGroup, 'message');
  scene.add(msgGroup);
  props.message = { obj: msgGroup, label: 'Message', message: true, flap: flapGroup };

  // --- 12. Red "DON'T PRESS" Emergency Button (dontpress / dontpressCap) ---
  const dpGroup = new THREE.Group();
  dpGroup.position.set(0.32, 0.75, -0.10);
  dpGroup.rotation.y = -0.18;

  const dpBox = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.028, 0.095), darkMetalMat);
  dpBox.position.y = 0.014;
  dpBox.castShadow = true;
  const dpCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.036, 0.01, 24),
    new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.45 })
  );
  dpCollar.position.y = 0.03;
  const dpCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.027, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({
      color: '#e2231a',
      emissive: '#6e0c08',
      emissiveIntensity: 0.65,
      roughness: 0.25
    })
  );
  dpCap.position.y = 0.032;
  dpGroup.add(dpBox, dpCollar, dpCap);

  tagProp(dpGroup, 'dontpress');
  scene.add(dpGroup);
  props.dontpress = { obj: dpGroup, label: "Don't press", press: true, cap: dpCap };

  // --- 13. Digital IST Desk Clock (clock) ---
  const clockTex = createClockTexture();
  const clockGroup = new THREE.Group();
  clockGroup.position.set(-0.70, 0.75, -0.54);
  clockGroup.rotation.y = 0.22;

  const clockBody = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.062, 0.055), darkMetalMat);
  clockBody.position.y = 0.031;
  clockBody.castShadow = true;
  const clockFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.132, 0.048),
    new THREE.MeshBasicMaterial({ map: clockTex.texture })
  );
  clockFace.position.set(0, 0.032, 0.0285);
  clockGroup.add(clockBody, clockFace);

  tagProp(clockGroup, 'clock');
  scene.add(clockGroup);
  props.clock = { obj: clockGroup, label: 'Vellore, IST (GMT+5:30)', clock: true };

  // --- 14. Hologram Emitter & 3D 'K' Monogram (holoP) ---
  const holoEmitterGroup = new THREE.Group();
  holoEmitterGroup.position.set(0.75, 0.75, -0.44);

  const emitterPad = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.014, 24), darkMetalMat);
  emitterPad.position.y = 0.007;
  const emitterRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.045, 0.003, 10, 32),
    new THREE.MeshBasicMaterial({ color: '#7fd4ff' })
  );
  emitterRing.rotation.x = Math.PI / 2;
  emitterRing.position.y = 0.016;
  holoEmitterGroup.add(emitterPad, emitterRing);

  const holoMonogram = createHoloMonogram();
  holoMonogram.position.set(0, 0.135, 0);
  holoEmitterGroup.add(holoMonogram);

  const holoLight = new THREE.PointLight('#7fd4ff', 0.65, 0.8);
  holoLight.position.set(0, 0.12, 0);
  holoEmitterGroup.add(holoLight);

  tagProp(holoEmitterGroup, 'holoP');
  scene.add(holoEmitterGroup);
  props.holoP = { obj: holoEmitterGroup, label: 'Wildarion Core', holo: true, monogram: holoMonogram };

  // --- 15. Potted Desk Plant (plant) ---
  const plantGroup = new THREE.Group();
  plantGroup.position.set(-1.32, 0.75, -0.52);

  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.048, 0.11, 20),
    new THREE.MeshStandardMaterial({ color: '#272c38', roughness: 0.78 })
  );
  pot.position.y = 0.055;
  pot.castShadow = true;
  plantGroup.add(pot);

  const foliageGroup = new THREE.Group();
  foliageGroup.position.y = 0.11;
  const leafMat = new THREE.MeshStandardMaterial({ color: '#1e523a', roughness: 0.65, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), leafMat);
    leaf.scale.set(0.7, 1.8, 0.25);
    const tilt = 0.35 + (i % 3) * 0.22;
    leaf.position.set(Math.cos(angle) * 0.045, 0.055 + (i % 2) * 0.025, Math.sin(angle) * 0.045);
    leaf.rotation.set(tilt * Math.sin(angle), angle, -tilt * Math.cos(angle));
    foliageGroup.add(leaf);
  }
  plantGroup.add(foliageGroup);

  tagProp(plantGroup, 'plant');
  scene.add(plantGroup);
  props.plant = { obj: plantGroup, label: 'Plant', rustle: true, noHover: true, foliage: foliageGroup };

  return {
    props,
    crtScreen,
    splitFlap,
    cityWindow,
    clockTex,
    holoMonogram,
    ipadScreenMat,
    explorationTextures,
    resumeReader,
    readerPages,
    lampSpot,
    bulbMat,
    crtSpill,
    holoLight,
    ambient,
    windowLight
  };
}
