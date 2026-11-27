import * as THREE from 'three';
import type { ColorOption, IPhoneModel } from '../types/product';

export interface IPhone3DParts {
  root: THREE.Group;
  screenAssembly: THREE.Group;
  chassisMesh: THREE.Mesh;
  rearGlassMesh: THREE.Mesh;
  cameraAssembly: THREE.Group;
  tripleCameraGroup: THREE.Group;
  dualVerticalGroup: THREE.Group;
  dualDiagonalGroup: THREE.Group;
  chassisMaterial: THREE.MeshPhysicalMaterial;
  rearGlassMaterial: THREE.MeshPhysicalMaterial;
  cameraIslandMaterial: THREE.MeshPhysicalMaterial;
  ringMaterial: THREE.MeshPhysicalMaterial;
  screenTexture: THREE.CanvasTexture;
  dispose: () => void;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function createScreenCanvasTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep luxury obsidian gradient wallpaper
    const bg = ctx.createLinearGradient(0, 0, 512, 1080);
    bg.addColorStop(0, '#040507');
    bg.addColorStop(0.45, '#0b1019');
    bg.addColorStop(0.75, '#111622');
    bg.addColorStop(1, '#040507');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 1080);

    // Sculpted titanium light wave ribbons
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const waveGrad = ctx.createRadialGradient(
        256 + (i - 1.5) * 65,
        540 + i * 35,
        20,
        256,
        560,
        360
      );
      waveGrad.addColorStop(0, `rgba(210, 222, 240, ${0.14 - i * 0.025})`);
      waveGrad.addColorStop(0.45, `rgba(110, 128, 154, ${0.09 - i * 0.015})`);
      waveGrad.addColorStop(1, 'rgba(5, 6, 9, 0)');
      ctx.fillStyle = waveGrad;
      ctx.beginPath();
      ctx.ellipse(256 + (i - 1.5) * 40, 540 + i * 28, 220, 340, -0.35 + i * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Subtle specular arc
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(256, 610, 210, Math.PI * 1.05, Math.PI * 1.92);
    ctx.stroke();

    // Lockscreen time
    ctx.fillStyle = 'rgba(245, 245, 247, 0.92)';
    ctx.font = '600 108px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('9:41', 256, 218);

    // Date line
    ctx.fillStyle = 'rgba(212, 212, 216, 0.72)';
    ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('iPLANET STUDIO', 256, 114);

    // Dynamic Island pill
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.roundRect(194, 34, 124, 32, 16);
    ctx.fill();

    // Home indicator bar
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.roundRect(176, 1044, 160, 6, 3);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(maxAnisotropy, 8);
  texture.needsUpdate = true;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
    grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.38)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCameraLensUnit(
  ringMaterial: THREE.Material,
  darkBarrelMat: THREE.Material,
  sapphireMat: THREE.Material,
  radius: number
): THREE.Group {
  const unit = new THREE.Group();

  // LatheGeometry stepped metallic bezel ring
  const points = [
    new THREE.Vector2(radius * 0.78, 0.0),
    new THREE.Vector2(radius, 0.0),
    new THREE.Vector2(radius, 0.045),
    new THREE.Vector2(radius * 0.92, 0.056),
    new THREE.Vector2(radius * 0.74, 0.056),
    new THREE.Vector2(radius * 0.74, 0.015),
  ];
  const ringGeo = new THREE.LatheGeometry(points, 36);
  ringGeo.rotateX(Math.PI / 2);
  const ringMesh = new THREE.Mesh(ringGeo, ringMaterial);
  ringMesh.castShadow = true;
  unit.add(ringMesh);

  // Inner optical barrel
  const barrelGeo = new THREE.CylinderGeometry(radius * 0.73, radius * 0.73, 0.036, 32);
  barrelGeo.rotateX(Math.PI / 2);
  const barrelMesh = new THREE.Mesh(barrelGeo, darkBarrelMat);
  barrelMesh.position.z = 0.022;
  unit.add(barrelMesh);

  // Inner aperture center
  const innerOpticGeo = new THREE.CylinderGeometry(radius * 0.34, radius * 0.38, 0.014, 28);
  innerOpticGeo.rotateX(Math.PI / 2);
  const innerOpticMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1628,
    metalness: 0.25,
    roughness: 0.08,
    clearcoat: 1.0,
    iridescence: 0.7,
    iridescenceIOR: 1.4,
  });
  const innerOptic = new THREE.Mesh(innerOpticGeo, innerOpticMat);
  innerOptic.position.z = 0.036;
  unit.add(innerOptic);

  // Sapphire outer cover glass
  const glassGeo = new THREE.CylinderGeometry(radius * 0.74, radius * 0.74, 0.008, 32);
  glassGeo.rotateX(Math.PI / 2);
  const glassMesh = new THREE.Mesh(glassGeo, sapphireMat);
  glassMesh.position.z = 0.048;
  unit.add(glassMesh);

  return unit;
}

export function buildIPhoneModel(
  initialModel: IPhoneModel,
  initialColor: ColorOption,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): IPhone3DParts {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const phoneW = 1.56;
  const phoneH = 3.24;
  const cornerR = 0.24;
  const bodyDepth = 0.165;

  // Materials
  const chassisMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialColor.frameHex),
    metalness: 0.94,
    roughness: initialColor.finishType === 'titanium' ? 0.24 : 0.2,
    anisotropy: 0.8,
    anisotropyRotation: Math.PI / 2,
    clearcoat: 0.12,
    clearcoatRoughness: 0.2,
  });

  const rearGlassMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialColor.hex),
    metalness: 0.12,
    roughness: 0.38,
    clearcoat: 0.52,
    clearcoatRoughness: 0.14,
  });

  const cameraIslandMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialColor.hex),
    metalness: 0.28,
    roughness: 0.18,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
  });

  const ringMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialColor.frameHex),
    metalness: 0.95,
    roughness: 0.16,
    clearcoat: 0.3,
  });

  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x070709,
    metalness: 0.1,
    roughness: 0.22,
  });

  const darkBarrelMat = new THREE.MeshStandardMaterial({
    color: 0x090a0d,
    metalness: 0.3,
    roughness: 0.45,
  });

  const sapphireMat = new THREE.MeshPhysicalMaterial({
    color: 0x101c2e,
    metalness: 0.05,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: isSoftwareGl ? 0.55 : 0.72,
    ior: 1.77,
    reflectivity: 0.95,
  });

  const screenTexture = createScreenCanvasTexture(maxAnisotropy);
  const screenMat = new THREE.MeshPhysicalMaterial({
    map: screenTexture,
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    emissive: new THREE.Color(0x0a0d14),
    emissiveMap: screenTexture,
    emissiveIntensity: 0.42,
  });

  disposables.push(
    chassisMaterial,
    rearGlassMaterial,
    cameraIslandMaterial,
    ringMaterial,
    bezelMat,
    darkBarrelMat,
    sapphireMat,
    screenMat,
    screenTexture
  );

  // 1. Primary Unibody Frame (ExtrudeGeometry with smooth bevels)
  const chassisShape = createRoundedRectShape(phoneW, phoneH, cornerR);
  const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
    depth: bodyDepth,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.014,
    bevelSegments: 5,
    curveSegments: 24,
  });
  chassisGeo.center();
  chassisGeo.computeVertexNormals();
  disposables.push(chassisGeo);

  const chassisMesh = new THREE.Mesh(chassisGeo, chassisMaterial);
  chassisMesh.castShadow = !isSoftwareGl;
  chassisMesh.receiveShadow = !isSoftwareGl;
  root.add(chassisMesh);

  // 2. Front Screen Assembly (Bezel + OLED Display)
  const screenAssembly = new THREE.Group();
  const bezelShape = createRoundedRectShape(phoneW - 0.04, phoneH - 0.04, cornerR - 0.02);
  const bezelGeo = new THREE.ShapeGeometry(bezelShape, 24);
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.position.z = bodyDepth / 2 + 0.017;
  screenAssembly.add(bezelMesh);

  const displayShape = createRoundedRectShape(phoneW - 0.11, phoneH - 0.11, cornerR - 0.05);
  const displayGeo = new THREE.ShapeGeometry(displayShape, 24);
  // Normalize UVs cleanly for ShapeGeometry
  const posAttr = displayGeo.attributes.position;
  const uvs = new Float32Array(posAttr.count * 2);
  const dw = phoneW - 0.11;
  const dh = phoneH - 0.11;
  for (let i = 0; i < posAttr.count; i++) {
    uvs[i * 2] = (posAttr.getX(i) + dw / 2) / dw;
    uvs[i * 2 + 1] = (posAttr.getY(i) + dh / 2) / dh;
  }
  displayGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  const displayMesh = new THREE.Mesh(displayGeo, screenMat);
  displayMesh.position.z = bodyDepth / 2 + 0.019;
  screenAssembly.add(displayMesh);
  disposables.push(bezelGeo, displayGeo);
  root.add(screenAssembly);

  // 3. Rear Infused Matte Glass Backplate
  const rearShape = createRoundedRectShape(phoneW - 0.05, phoneH - 0.05, cornerR - 0.02);
  const rearGeo = new THREE.ShapeGeometry(rearShape, 24);
  rearGeo.rotateY(Math.PI);
  const rearGlassMesh = new THREE.Mesh(rearGeo, rearGlassMaterial);
  rearGlassMesh.position.z = -(bodyDepth / 2 + 0.017);
  disposables.push(rearGeo);
  root.add(rearGlassMesh);

  // 4. Side Hardware Controls (Action, Volume, Power, Camera Control)
  const sideControlGeo = new THREE.BoxGeometry(0.018, 0.2, 0.044);
  const powerBtnGeo = new THREE.BoxGeometry(0.018, 0.34, 0.044);
  const actionBtnGeo = new THREE.BoxGeometry(0.018, 0.12, 0.042);
  const camCtrlGeo = new THREE.BoxGeometry(0.012, 0.28, 0.042);
  disposables.push(sideControlGeo, powerBtnGeo, actionBtnGeo, camCtrlGeo);

  const leftX = -(phoneW / 2 + 0.016);
  const rightX = phoneW / 2 + 0.016;

  const actionBtn = new THREE.Mesh(actionBtnGeo, chassisMaterial);
  actionBtn.position.set(leftX, 0.72, 0);
  const volUpBtn = new THREE.Mesh(sideControlGeo, chassisMaterial);
  volUpBtn.position.set(leftX, 0.44, 0);
  const volDownBtn = new THREE.Mesh(sideControlGeo, chassisMaterial);
  volDownBtn.position.set(leftX, 0.16, 0);
  const powerBtn = new THREE.Mesh(powerBtnGeo, chassisMaterial);
  powerBtn.position.set(rightX, 0.34, 0);
  const camCtrlBtn = new THREE.Mesh(camCtrlGeo, bezelMat);
  camCtrlBtn.position.set(rightX - 0.004, -0.58, 0);

  chassisMesh.add(actionBtn, volUpBtn, volDownBtn, powerBtn, camCtrlBtn);

  // 5. Bottom USB-C Port & Speaker Grilles (InstancedMesh)
  const usbCollarGeo = new THREE.BoxGeometry(0.28, 0.01, 0.068);
  const usbCollar = new THREE.Mesh(usbCollarGeo, bezelMat);
  usbCollar.position.set(0, -(phoneH / 2 + 0.015), 0);
  chassisMesh.add(usbCollar);
  disposables.push(usbCollarGeo);

  const holeGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.012, 10);
  const holeCount = 10;
  const speakerInstanced = new THREE.InstancedMesh(holeGeo, bezelMat, holeCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 5; i++) {
    dummy.position.set(-0.24 - i * 0.055, -(phoneH / 2 + 0.014), 0);
    dummy.updateMatrix();
    speakerInstanced.setMatrixAt(i, dummy.matrix);

    dummy.position.set(0.24 + i * 0.055, -(phoneH / 2 + 0.014), 0);
    dummy.updateMatrix();
    speakerInstanced.setMatrixAt(i + 5, dummy.matrix);
  }
  speakerInstanced.instanceMatrix.needsUpdate = true;
  speakerInstanced.computeBoundingSphere();
  chassisMesh.add(speakerInstanced);
  disposables.push(holeGeo);

  // 6. Camera Assembly (Switchable between Triple Pro, Dual Vertical, Dual Diagonal)
  const cameraAssembly = new THREE.Group();
  cameraAssembly.position.z = -(bodyDepth / 2 + 0.018);
  cameraAssembly.rotation.y = Math.PI; // Faces rear (+Z in local rotated frame points out back)

  // A) Triple Pro Camera System
  const tripleCameraGroup = new THREE.Group();
  const proIslandShape = createRoundedRectShape(0.68, 0.72, 0.14);
  const proIslandGeo = new THREE.ExtrudeGeometry(proIslandShape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 3,
  });
  const proIslandMesh = new THREE.Mesh(proIslandGeo, cameraIslandMaterial);
  proIslandMesh.position.set(-0.34, 1.04, 0);
  tripleCameraGroup.add(proIslandMesh);
  disposables.push(proIslandGeo);

  const lensRadius = 0.135;
  const lens1 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, lensRadius);
  lens1.position.set(-0.5, 1.22, 0.034);
  const lens2 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, lensRadius);
  lens2.position.set(-0.5, 0.87, 0.034);
  const lens3 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, lensRadius);
  lens3.position.set(-0.18, 1.045, 0.034);

  const flashGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.01, 24);
  flashGeo.rotateX(Math.PI / 2);
  const flashMat = new THREE.MeshStandardMaterial({
    color: 0xf4ecd8,
    roughness: 0.25,
    metalness: 0.1,
  });
  const flashMesh = new THREE.Mesh(flashGeo, flashMat);
  flashMesh.position.set(-0.18, 1.26, 0.036);

  const lidarGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.01, 24);
  lidarGeo.rotateX(Math.PI / 2);
  const lidarMesh = new THREE.Mesh(lidarGeo, bezelMat);
  lidarMesh.position.set(-0.18, 0.83, 0.036);

  tripleCameraGroup.add(lens1, lens2, lens3, flashMesh, lidarMesh);
  disposables.push(flashGeo, flashMat, lidarGeo);

  // B) Dual Vertical Camera System (iPhone 17 / 16)
  const dualVerticalGroup = new THREE.Group();
  const pillIslandShape = createRoundedRectShape(0.34, 0.68, 0.16);
  const pillIslandGeo = new THREE.ExtrudeGeometry(pillIslandShape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 3,
  });
  const pillIslandMesh = new THREE.Mesh(pillIslandGeo, cameraIslandMaterial);
  pillIslandMesh.position.set(-0.46, 1.06, 0);
  dualVerticalGroup.add(pillIslandMesh);
  disposables.push(pillIslandGeo);

  const vLens1 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, 0.125);
  vLens1.position.set(-0.46, 1.21, 0.032);
  const vLens2 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, 0.125);
  vLens2.position.set(-0.46, 0.91, 0.032);
  const vFlash = new THREE.Mesh(flashGeo, flashMat);
  vFlash.position.set(-0.2, 1.06, 0.006);
  dualVerticalGroup.add(vLens1, vLens2, vFlash);

  // C) Dual Diagonal Camera System (iPhone 15)
  const dualDiagonalGroup = new THREE.Group();
  const diagIslandMesh = new THREE.Mesh(proIslandGeo, cameraIslandMaterial);
  diagIslandMesh.position.set(-0.36, 1.06, 0);
  dualDiagonalGroup.add(diagIslandMesh);

  const dLens1 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, 0.125);
  dLens1.position.set(-0.51, 1.21, 0.034);
  const dLens2 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, 0.125);
  dLens2.position.set(-0.21, 0.91, 0.034);
  const dFlash = new THREE.Mesh(flashGeo, flashMat);
  dFlash.position.set(-0.21, 1.21, 0.036);
  dualDiagonalGroup.add(dLens1, dLens2, dFlash);

  cameraAssembly.add(tripleCameraGroup, dualVerticalGroup, dualDiagonalGroup);
  root.add(cameraAssembly);

  // Set initial camera layout visibility
  tripleCameraGroup.visible = initialModel.cameraLayout === 'triple-pro';
  dualVerticalGroup.visible = initialModel.cameraLayout === 'dual-vertical';
  dualDiagonalGroup.visible = initialModel.cameraLayout === 'dual-diagonal';

  // 7. Ground Contact Shadow Plane
  const shadowTex = createContactShadowTexture();
  const shadowGeo = new THREE.PlaneGeometry(3.2, 2.2);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.position.y = -2.02;
  root.add(shadowPlane);
  disposables.push(shadowTex, shadowGeo, shadowMat);

  return {
    root,
    screenAssembly,
    chassisMesh,
    rearGlassMesh,
    cameraAssembly,
    tripleCameraGroup,
    dualVerticalGroup,
    dualDiagonalGroup,
    chassisMaterial,
    rearGlassMaterial,
    cameraIslandMaterial,
    ringMaterial,
    screenTexture,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
