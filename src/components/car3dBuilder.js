import * as THREE from 'three';

const PAINT_MAP = [
  { name: 'Black Sapphire', hex: '#14171c', metalness: 0.78, roughness: 0.22 },
  { name: 'Crimson Red', hex: '#b50f1e', metalness: 0.72, roughness: 0.2 },
  { name: 'Stealth Grey', hex: '#3e444e', metalness: 0.75, roughness: 0.24 },
  { name: 'Arctic Pearl', hex: '#d7dbe0', metalness: 0.55, roughness: 0.22 },
  { name: 'Kovai Gold', hex: '#e5a910', metalness: 0.68, roughness: 0.22 },
];

export const PAINT_SWATCHES = PAINT_MAP;

export function inferInitialPaintHex(colour = '') {
  const c = colour.toLowerCase();
  if (c.includes('red') || c.includes('crimson') || c.includes('hyacinth') || c.includes('ruby')) {
    return '#b50f1e';
  }
  if (c.includes('grey') || c.includes('gray') || c.includes('silver') || c.includes('titan')) {
    return '#3e444e';
  }
  if (c.includes('white') || c.includes('pearl') && !c.includes('black')) {
    return '#d7dbe0';
  }
  if (c.includes('yellow') || c.includes('gold')) {
    return '#e5a910';
  }
  return '#14171c';
}

export function buildStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#09090d');

  // Overhead studio softbox strips for crisp clearcoat reflections
  const stripMatWhite = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.2, 3.4) });
  const stripMatWarm = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.2, 2.1) });
  const stripMatRed = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.22, 0.32) });

  const mainSoftbox = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.2), stripMatWhite);
  mainSoftbox.position.set(0, 6.5, 0);
  mainSoftbox.rotation.x = Math.PI / 2;
  envScene.add(mainSoftbox);

  const sideLeft = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.4), stripMatWarm);
  sideLeft.position.set(-7, 2.4, 0);
  sideLeft.rotation.y = Math.PI / 2;
  envScene.add(sideLeft);

  const sideRight = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.4), stripMatRed);
  sideRight.position.set(7, 2.2, 0);
  sideRight.rotation.y = -Math.PI / 2;
  envScene.add(sideRight);

  const frontStrip = new THREE.Mesh(new THREE.PlaneGeometry(8, 0.9), stripMatWhite);
  frontStrip.position.set(0, 3.5, 8);
  frontStrip.rotation.y = Math.PI;
  envScene.add(frontStrip);

  const backStrip = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.1), stripMatRed);
  backStrip.position.set(0, 2.5, -8);
  envScene.add(backStrip);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

function createWheel(radius, width, isSport) {
  const wheelGroup = new THREE.Group();

  const tireMat = new THREE.MeshStandardMaterial({
    color: '#111114',
    roughness: 0.88,
    metalness: 0.08,
  });
  const alloyMat = new THREE.MeshStandardMaterial({
    color: isSport ? '#cfd3da' : '#b8bec7',
    roughness: 0.24,
    metalness: 0.9,
  });
  const darkRimMat = new THREE.MeshStandardMaterial({
    color: '#1b1c22',
    roughness: 0.35,
    metalness: 0.85,
  });
  const discMat = new THREE.MeshStandardMaterial({
    color: '#767b85',
    roughness: 0.42,
    metalness: 0.85,
  });
  const caliperMat = new THREE.MeshStandardMaterial({
    color: '#e11d2e',
    roughness: 0.28,
    metalness: 0.55,
    emissive: '#4d060d',
    emissiveIntensity: 0.45,
  });

  // Tire outer cylinder
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 32), tireMat);
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;
  wheelGroup.add(tire);

  // Subtle sidewall bevel rings
  const rimRadius = radius * 0.68;
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(rimRadius, rimRadius, width + 0.015, 28),
    darkRimMat
  );
  barrel.rotation.z = Math.PI / 2;
  wheelGroup.add(barrel);

  // Outer lip
  const lip = new THREE.Mesh(new THREE.TorusGeometry(rimRadius * 0.98, 0.022, 10, 32), alloyMat);
  lip.rotation.y = Math.PI / 2;
  lip.position.x = width * 0.49;
  wheelGroup.add(lip);

  const lipInner = lip.clone();
  lipInner.position.x = -width * 0.49;
  wheelGroup.add(lipInner);

  // Brake disc
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(rimRadius * 0.72, rimRadius * 0.72, width * 0.4, 24),
    discMat
  );
  disc.rotation.z = Math.PI / 2;
  wheelGroup.add(disc);

  // Red M-Sport brake caliper
  const caliper = new THREE.Mesh(new THREE.BoxGeometry(width * 0.52, rimRadius * 0.42, rimRadius * 0.26), caliperMat);
  caliper.position.set(0, rimRadius * 0.16, rimRadius * 0.56);
  wheelGroup.add(caliper);

  // Multi-spoke alloy face (Y-spoke inspired)
  const spokeCount = isSport ? 10 : 8;
  for (let i = 0; i < spokeCount; i++) {
    const angle = (i / spokeCount) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.032, rimRadius * 0.9, 0.034), alloyMat);
    spoke.position.set(
      width * 0.46,
      Math.cos(angle) * (rimRadius * 0.44),
      Math.sin(angle) * (rimRadius * 0.44)
    );
    spoke.rotation.x = angle;
    wheelGroup.add(spoke);
  }

  // Center hub cap with tiny crimson/brand accent
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(rimRadius * 0.2, rimRadius * 0.2, width * 0.08, 18),
    alloyMat
  );
  hub.rotation.z = Math.PI / 2;
  hub.position.x = width * 0.49;
  wheelGroup.add(hub);

  const badgeRing = new THREE.Mesh(
    new THREE.TorusGeometry(rimRadius * 0.11, 0.01, 8, 18),
    caliperMat
  );
  badgeRing.rotation.y = Math.PI / 2;
  badgeRing.position.x = width * 0.53;
  wheelGroup.add(badgeRing);

  return wheelGroup;
}

function createExtrudedBody(profilePoints, width, bevelSize = 0.12) {
  const shape = new THREE.Shape();
  shape.moveTo(profilePoints[0][0], profilePoints[0][1]);
  for (let i = 1; i < profilePoints.length; i++) {
    shape.lineTo(profilePoints[i][0], profilePoints[i][1]);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize: bevelSize,
    bevelSegments: 5,
    curveSegments: 16,
  });
  // Center along Z, then rotate so car length runs along Z (+Z = front)
  geo.center();
  geo.rotateY(-Math.PI / 2);
  return geo;
}

export function buildCarModel({ isBmw = false, isSuv = false, paintHex = '#14171c' }) {
  const carGroup = new THREE.Group();

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(paintHex),
    metalness: 0.78,
    roughness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    reflectivity: 1.0,
  });

  const trimBlackMat = new THREE.MeshStandardMaterial({
    color: '#0e0f13',
    roughness: 0.45,
    metalness: 0.6,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: '#d4d8df',
    roughness: 0.18,
    metalness: 0.96,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#0b0e14',
    roughness: 0.08,
    metalness: 0.2,
    transmission: 0.28,
    transparent: true,
    opacity: 0.92,
    clearcoat: 1.0,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#dceeff',
    emissiveIntensity: 3.4,
    roughness: 0.1,
  });

  const drlMat = new THREE.MeshStandardMaterial({
    color: '#eaf4ff',
    emissive: isBmw ? '#7cc4ff' : '#ffffff',
    emissiveIntensity: 3.8,
    roughness: 0.1,
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: '#ff1f34',
    emissive: '#e11d2e',
    emissiveIntensity: 3.6,
    roughness: 0.15,
  });

  const lengthScale = isSuv ? 1.02 : 1.05;
  const widthBody = isSuv ? 1.72 : 1.66;

  // Lower body silhouette (profile coords: x = front(+)/rear(-), y = height)
  const lowerProfile = isSuv
    ? [
        [-2.18, 0.34],
        [2.16, 0.34],
        [2.26, 0.64],
        [2.18, 1.02],
        [1.18, 1.06],
        [-2.14, 1.08],
        [-2.24, 0.72],
      ]
    : [
        [-2.24, 0.24],
        [2.22, 0.22],
        [2.34, 0.44],
        [2.26, 0.74],
        [1.06, 0.84],
        [-1.98, 0.88],
        [-2.32, 0.66],
      ];

  const lowerGeo = createExtrudedBody(lowerProfile, widthBody, 0.13);
  const lowerMesh = new THREE.Mesh(lowerGeo, paintMat);
  lowerMesh.position.y = isSuv ? 0.78 : 0.62;
  lowerMesh.scale.z = lengthScale;
  lowerMesh.castShadow = true;
  lowerMesh.receiveShadow = true;
  carGroup.add(lowerMesh);

  // Sculpted cabin greenhouse
  const cabinProfile = isSuv
    ? [
        [-1.95, 0.0],
        [1.05, 0.0],
        [0.45, 0.64],
        [-1.65, 0.64],
      ]
    : [
        [-1.56, 0.0],
        [0.98, 0.0],
        [0.24, 0.5],
        [-0.96, 0.5],
      ];

  const cabinGeo = createExtrudedBody(cabinProfile, widthBody * 0.82, 0.09);
  const cabinMesh = new THREE.Mesh(cabinGeo, glassMat);
  cabinMesh.position.set(0, isSuv ? 1.37 : 1.13, isSuv ? -0.35 : -0.18);
  cabinMesh.castShadow = true;
  carGroup.add(cabinMesh);

  // Roof cap panel in body paint
  const roofCap = new THREE.Mesh(
    new THREE.BoxGeometry(widthBody * 0.78, 0.06, isSuv ? 2.15 : 1.35),
    paintMat
  );
  roofCap.position.set(0, isSuv ? 1.76 : 1.44, isSuv ? -0.58 : -0.36);
  roofCap.castShadow = true;
  carGroup.add(roofCap);

  // Sport side skirts & rear diffuser
  const skirtLeft = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 2.7), trimBlackMat);
  skirtLeft.position.set(-widthBody * 0.56, isSuv ? 0.36 : 0.26, 0);
  carGroup.add(skirtLeft);
  const skirtRight = skirtLeft.clone();
  skirtRight.position.x = widthBody * 0.56;
  carGroup.add(skirtRight);

  const frontSplitter = new THREE.Mesh(new THREE.BoxGeometry(widthBody * 0.96, 0.06, 0.36), trimBlackMat);
  frontSplitter.position.set(0, isSuv ? 0.35 : 0.24, isSuv ? 2.26 : 2.34);
  carGroup.add(frontSplitter);

  const rearDiffuser = new THREE.Mesh(new THREE.BoxGeometry(widthBody * 0.94, 0.16, 0.16), trimBlackMat);
  rearDiffuser.position.set(0, isSuv ? 0.4 : 0.3, isSuv ? -2.28 : -2.35);
  carGroup.add(rearDiffuser);

  // Dual chrome exhaust tips
  const exhaustGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.18, 20);
  exhaustGeo.rotateX(Math.PI / 2);
  [-0.58, 0.58].forEach((xPos) => {
    const tip = new THREE.Mesh(exhaustGeo, chromeMat);
    tip.position.set(xPos, isSuv ? 0.38 : 0.29, isSuv ? -2.36 : -2.42);
    carGroup.add(tip);
  });

  // Front grille (BMW gets iconic twin kidney grilles!)
  const frontZ = isSuv ? 2.37 : 2.45;
  const grilleY = isSuv ? 0.78 : 0.58;
  if (isBmw) {
    [-0.23, 0.23].forEach((xPos) => {
      const kidneyFrame = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.24, 0.06), chromeMat);
      kidneyFrame.position.set(xPos, grilleY, frontZ - 0.01);
      carGroup.add(kidneyFrame);

      const kidneyInner = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.19, 0.07), trimBlackMat);
      kidneyInner.position.set(xPos, grilleY, frontZ);
      carGroup.add(kidneyInner);

      // Vertical kidney slats
      for (let s = -2; s <= 2; s++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.17, 0.08), chromeMat);
        slat.position.set(xPos + s * 0.055, grilleY, frontZ + 0.005);
        carGroup.add(slat);
      }
    });

    // BMW roundel hood badge (blue/white stylized ring)
    const roundelOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.058, 0.058, 0.014, 24),
      chromeMat
    );
    roundelOuter.position.set(0, 0.85, 2.26);
    roundelOuter.rotation.x = 0.25;
    carGroup.add(roundelOuter);

    const roundelInner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.044, 0.018, 24),
      new THREE.MeshStandardMaterial({ color: '#1c69d4', roughness: 0.2, metalness: 0.4 })
    );
    roundelInner.position.set(0, 0.852, 2.26);
    roundelInner.rotation.x = 0.25;
    carGroup.add(roundelInner);
  } else {
    const mainGrille = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.06), trimBlackMat);
    mainGrille.position.set(0, grilleY, frontZ);
    carGroup.add(mainGrille);
    const grilleBar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.025, 0.07), chromeMat);
    grilleBar.position.set(0, grilleY + 0.04, frontZ + 0.01);
    carGroup.add(grilleBar);
  }

  // Headlights + BMW quad angel-eye DRL halos
  const hlY = isSuv ? 0.86 : 0.64;
  [-0.64, 0.64].forEach((xPos) => {
    const hlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.1), trimBlackMat);
    hlHousing.position.set(xPos, hlY, frontZ - 0.04);
    carGroup.add(hlHousing);

    const hlLens = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.05), headlightMat);
    hlLens.position.set(xPos, hlY, frontZ + 0.01);
    carGroup.add(hlLens);

    if (isBmw) {
      [-0.09, 0.09].forEach((dx) => {
        const angelEye = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 8, 20), drlMat);
        angelEye.position.set(xPos + dx, hlY, frontZ + 0.038);
        carGroup.add(angelEye);
      });
    } else {
      const drlStrip = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.018, 0.04), drlMat);
      drlStrip.position.set(xPos, hlY + 0.04, frontZ + 0.02);
      carGroup.add(drlStrip);
    }
  });

  // Crimson LED Taillights
  const rearZ = isSuv ? -2.35 : -2.42;
  const tlY = isSuv ? 1.02 : 0.78;
  [-0.62, 0.62].forEach((xPos) => {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.09, 0.07), taillightMat);
    tail.position.set(xPos, tlY, rearZ);
    carGroup.add(tail);
  });
  // Connecting subtle crimson light bar
  const centerTail = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, isSuv ? 0.04 : 0.022, 0.04),
    taillightMat
  );
  centerTail.position.set(0, tlY, rearZ - 0.01);
  carGroup.add(centerTail);

  // Subtle boot lip spoiler for sedans
  if (!isSuv) {
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(widthBody * 0.76, 0.045, 0.14), trimBlackMat);
    spoiler.position.set(0, 0.99, -2.26);
    carGroup.add(spoiler);
  } else {
    // Roof rails for SUVs
    [-0.6, 0.6].forEach((xPos) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.95), chromeMat);
      rail.position.set(xPos, 1.82, -0.58);
      carGroup.add(rail);
    });
  }

  // Side mirrors
  [-widthBody * 0.57, widthBody * 0.57].forEach((xPos) => {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.16), paintMat);
    mirror.position.set(xPos, isSuv ? 1.18 : 0.96, isSuv ? 0.58 : 0.62);
    carGroup.add(mirror);
  });

  // Wheels + dark wheel well arches
  const wheelRadius = isSuv ? 0.41 : 0.355;
  const wheelWidth = isSuv ? 0.28 : 0.26;
  const wheelX = widthBody * 0.53;
  const frontAxleZ = isSuv ? 1.4 : 1.42;
  const rearAxleZ = isSuv ? -1.4 : -1.42;

  const wheelPositions = [
    [wheelX, wheelRadius, frontAxleZ],
    [-wheelX, wheelRadius, frontAxleZ],
    [wheelX, wheelRadius, rearAxleZ],
    [-wheelX, wheelRadius, rearAxleZ],
  ];

  const wheels = [];
  wheelPositions.forEach(([x, y, z]) => {
    const w = createWheel(wheelRadius, wheelWidth, isBmw || !isSuv);
    w.position.set(x, y, z);
    if (x < 0) w.rotation.y = Math.PI;
    carGroup.add(w);
    wheels.push(w);
  });

  // Subtle front headlight floor beams
  const leftSpot = new THREE.SpotLight('#e6f2ff', 8, 9, Math.PI / 6, 0.55, 1.2);
  leftSpot.position.set(-0.62, hlY, frontZ);
  leftSpot.target.position.set(-0.8, 0, frontZ + 6);
  carGroup.add(leftSpot);
  carGroup.add(leftSpot.target);

  const rightSpot = new THREE.SpotLight('#e6f2ff', 8, 9, Math.PI / 6, 0.55, 1.2);
  rightSpot.position.set(0.62, hlY, frontZ);
  rightSpot.target.position.set(0.8, 0, frontZ + 6);
  carGroup.add(rightSpot);
  carGroup.add(rightSpot.target);

  return {
    carGroup,
    paintMat,
    headlightMat,
    drlMat,
    taillightMat,
    lights: [leftSpot, rightSpot],
    wheels,
  };
}

export function buildTurntableStage() {
  const stage = new THREE.Group();

  // Dark obsidian reflective studio floor
  const floorGeo = new THREE.CircleGeometry(18, 64);
  const floorMat = new THREE.MeshStandardMaterial({
    color: '#07070a',
    roughness: 0.28,
    metalness: 0.65,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  stage.add(floor);

  // Elevated rotating circular podium
  const podium = new THREE.Mesh(
    new THREE.CylinderGeometry(3.35, 3.55, 0.08, 64),
    new THREE.MeshStandardMaterial({
      color: '#101016',
      roughness: 0.22,
      metalness: 0.78,
    })
  );
  podium.position.y = -0.04;
  podium.receiveShadow = true;
  stage.add(podium);

  // Glowing crimson LED apex ring around podium
  const ringMat = new THREE.MeshStandardMaterial({
    color: '#ff2e43',
    emissive: '#e11d2e',
    emissiveIntensity: 2.8,
    roughness: 0.2,
  });
  const ledRing = new THREE.Mesh(new THREE.TorusGeometry(3.42, 0.025, 12, 96), ringMat);
  ledRing.rotation.x = Math.PI / 2;
  ledRing.position.y = 0.005;
  stage.add(ledRing);

  // Outer faint radial accent ring
  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(4.65, 0.012, 8, 96),
    new THREE.MeshBasicMaterial({ color: '#e11d2e', transparent: true, opacity: 0.26 })
  );
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.y = 0.002;
  stage.add(outerRing);

  return stage;
}
