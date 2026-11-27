import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import type { ColorOption, IPhoneModel, NotchStyleType } from '../types/product';

export interface IPhone3DParts {
  root: THREE.Group;
  screenAssembly: THREE.Group;
  chassisMesh: THREE.Mesh;
  rearGlassMesh: THREE.Mesh;
  cameraAssembly: THREE.Group;
  chassisMaterial: THREE.MeshStandardMaterial;
  rearGlassMaterial: THREE.MeshStandardMaterial;
  appleLogoMaterial: THREE.MeshStandardMaterial;
  cameraIslandMaterial: THREE.MeshStandardMaterial;
  ringMaterial: THREE.MeshStandardMaterial;
  bodyDepth: number;
  dispose: () => void;
}

const APPLE_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
  <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9z"/>
  <path d="M256.6 105.7c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/>
</svg>`;

export function computeAppleLogoColor(hex: string): THREE.Color {
  const base = new THREE.Color(hex);
  const lum = base.r * 0.299 + base.g * 0.587 + base.b * 0.114;
  const target = new THREE.Color(lum < 0.32 ? '#c4cbd6' : '#525864');
  return base.clone().lerp(target, 0.38);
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

function createScreenCanvasTexture(
  model: IPhoneModel,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep studio gradient wallpaper tailored subtly by era
    const bg = ctx.createLinearGradient(0, 0, 512, 1080);
    bg.addColorStop(0, '#040507');
    bg.addColorStop(0.45, model.isPro ? '#0d1320' : '#101522');
    bg.addColorStop(0.78, model.series === '18' ? '#1c1118' : '#131926');
    bg.addColorStop(1, '#040507');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 1080);

    // Sculpted metallic wave ribbons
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
      const tint = model.series === '18' ? '210, 170, 185' : '210, 222, 240';
      waveGrad.addColorStop(0, `rgba(${tint}, ${0.15 - i * 0.025})`);
      waveGrad.addColorStop(0.45, `rgba(110, 128, 154, ${0.09 - i * 0.015})`);
      waveGrad.addColorStop(1, 'rgba(5, 6, 9, 0)');
      ctx.fillStyle = waveGrad;
      ctx.beginPath();
      ctx.ellipse(
        256 + (i - 1.5) * 40,
        540 + i * 28,
        220,
        340,
        -0.35 + i * 0.14,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.restore();

    // Specular arc
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(256, 610, 210, Math.PI * 1.05, Math.PI * 1.92);
    ctx.stroke();

    // Lockscreen time & model label
    ctx.fillStyle = 'rgba(212, 212, 216, 0.72)';
    ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(model.name.toUpperCase(), 256, 122);

    ctx.fillStyle = 'rgba(245, 245, 247, 0.94)';
    ctx.font = '600 108px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('9:41', 256, 224);

    // Authentic generation-specific notch, Dynamic Island, or Duo punch-hole
    ctx.fillStyle = '#000000';
    const notchStyle: NotchStyleType = model.notchStyle;
    if (notchStyle === 'compact-island') {
      ctx.beginPath();
      ctx.roundRect(210, 32, 92, 28, 14);
      ctx.fill();
    } else if (notchStyle === 'dynamic-island') {
      ctx.beginPath();
      ctx.roundRect(194, 34, 124, 32, 16);
      ctx.fill();
    } else if (notchStyle === 'punch-hole') {
      // iPhone Duo top-right corner punch-hole front lens
      ctx.beginPath();
      ctx.arc(434, 62, 19, 0, Math.PI * 2);
      ctx.fill();
    } else if (notchStyle === 'narrow-notch') {
      ctx.beginPath();
      ctx.roundRect(174, -8, 164, 52, 18);
      ctx.fill();
    } else {
      // wide-notch (iPhone 11 / 12)
      ctx.beginPath();
      ctx.roundRect(138, -8, 236, 54, 20);
      ctx.fill();
    }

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
  radius: number,
  disposables: { dispose: () => void }[]
): THREE.Group {
  const unit = new THREE.Group();

  const points = [
    new THREE.Vector2(radius * 0.78, 0.0),
    new THREE.Vector2(radius, 0.0),
    new THREE.Vector2(radius, 0.045),
    new THREE.Vector2(radius * 0.92, 0.056),
    new THREE.Vector2(radius * 0.74, 0.056),
    new THREE.Vector2(radius * 0.74, 0.015),
  ];
  const ringGeo = new THREE.LatheGeometry(points, 32);
  ringGeo.rotateX(Math.PI / 2);
  const ringMesh = new THREE.Mesh(ringGeo, ringMaterial);
  unit.add(ringMesh);

  const barrelGeo = new THREE.CylinderGeometry(radius * 0.73, radius * 0.73, 0.036, 28);
  barrelGeo.rotateX(Math.PI / 2);
  const barrelMesh = new THREE.Mesh(barrelGeo, darkBarrelMat);
  barrelMesh.position.z = 0.022;
  unit.add(barrelMesh);

  const innerOpticGeo = new THREE.CylinderGeometry(radius * 0.34, radius * 0.38, 0.014, 24);
  innerOpticGeo.rotateX(Math.PI / 2);
  const innerOpticMat = new THREE.MeshStandardMaterial({
    color: 0x0b1628,
    metalness: 0.45,
    roughness: 0.08,
  });
  const innerOptic = new THREE.Mesh(innerOpticGeo, innerOpticMat);
  innerOptic.position.z = 0.036;
  unit.add(innerOptic);

  const glassGeo = new THREE.CylinderGeometry(radius * 0.74, radius * 0.74, 0.008, 28);
  glassGeo.rotateX(Math.PI / 2);
  const glassMesh = new THREE.Mesh(glassGeo, sapphireMat);
  glassMesh.position.z = 0.048;
  unit.add(glassMesh);

  disposables.push(ringGeo, barrelGeo, innerOpticGeo, innerOpticMat, glassGeo);
  return unit;
}

export function buildIPhoneModel(
  model: IPhoneModel,
  color: ColorOption,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): IPhone3DParts {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const phoneW = model.dimensions3D.w;
  const phoneH = model.dimensions3D.h;
  const bodyDepth = model.dimensions3D.d;
  const cornerR = model.edgeProfile === 'rounded' ? 0.27 : 0.23;

  // Materials tuned for realistic PBR reflections & smooth 60fps
  const chassisMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color.frameHex),
    metalness: 0.92,
    roughness: color.finishType === 'titanium' ? 0.24 : 0.2,
    envMapIntensity: 1.15,
  });

  const rearGlassMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color.hex),
    metalness: model.isPro ? 0.16 : 0.08,
    roughness: model.isPro || model.series === '15' ? 0.34 : 0.14, // Glossy glass on 11–14 & 16, matte on 15 & Pro
    envMapIntensity: 1.15,
  });

  const appleLogoMaterial = new THREE.MeshStandardMaterial({
    color: computeAppleLogoColor(color.hex),
    metalness: 0.94,
    roughness: 0.08,
    envMapIntensity: 1.4,
    side: THREE.DoubleSide,
  });

  const cameraIslandMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(model.cameraLayout === 'full-width-plateau' ? color.frameHex : color.hex),
    metalness: model.cameraLayout === 'full-width-plateau' ? 0.84 : 0.24,
    roughness: model.cameraLayout === 'full-width-plateau' ? 0.22 : 0.22,
    envMapIntensity: 1.2,
  });

  const ringMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color.frameHex),
    metalness: 0.94,
    roughness: 0.16,
    envMapIntensity: 1.2,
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

  const sapphireMat = new THREE.MeshStandardMaterial({
    color: 0x101c2e,
    metalness: 0.15,
    roughness: 0.05,
    envMapIntensity: 1.4,
    transparent: true,
    opacity: isSoftwareGl ? 0.55 : 0.72,
  });

  const screenTexture = createScreenCanvasTexture(model, maxAnisotropy);
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTexture,
    roughness: 0.08,
    metalness: 0.08,
    envMapIntensity: 1.15,
    emissive: new THREE.Color(0x0a0d14),
    emissiveMap: screenTexture,
    emissiveIntensity: 0.45,
  });

  disposables.push(
    chassisMaterial,
    rearGlassMaterial,
    appleLogoMaterial,
    cameraIslandMaterial,
    ringMaterial,
    bezelMat,
    darkBarrelMat,
    sapphireMat,
    screenMat,
    screenTexture
  );

  // 1. Primary Unibody Frame (Edge profile varies by generation: rounded vs flat vs contoured)
  const isRounded = model.edgeProfile === 'rounded';
  const bevelThick = isRounded ? 0.044 : model.edgeProfile === 'contoured' ? 0.02 : 0.008;
  const bevelSize = isRounded ? 0.036 : model.edgeProfile === 'contoured' ? 0.015 : 0.006;

  const chassisShape = createRoundedRectShape(phoneW, phoneH, cornerR);
  const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
    depth: Math.max(0.06, bodyDepth - bevelThick * 1.4),
    bevelEnabled: true,
    bevelThickness: bevelThick,
    bevelSize: bevelSize,
    bevelSegments: isRounded ? 6 : 3,
    curveSegments: 18,
  });
  chassisGeo.center();
  chassisGeo.computeVertexNormals();
  disposables.push(chassisGeo);

  const chassisMesh = new THREE.Mesh(chassisGeo, chassisMaterial);
  root.add(chassisMesh);

  const halfFaceZ = bodyDepth / 2 + 0.008;

  // 2. Front Screen Assembly (Bezel thickness matches generation)
  const screenAssembly = new THREE.Group();
  const bezelInset = model.series === '11' ? 0.065 : model.isPro ? 0.035 : 0.045;
  const displayInset = model.series === '11' ? 0.145 : model.isPro ? 0.085 : 0.11;

  const bezelShape = createRoundedRectShape(phoneW - bezelInset, phoneH - bezelInset, cornerR - 0.02);
  const bezelGeo = new THREE.ShapeGeometry(bezelShape, 20);
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.position.z = halfFaceZ;
  screenAssembly.add(bezelMesh);

  const dw = phoneW - displayInset;
  const dh = phoneH - displayInset;
  const displayShape = createRoundedRectShape(dw, dh, cornerR - 0.045);
  const displayGeo = new THREE.ShapeGeometry(displayShape, 20);
  const posAttr = displayGeo.attributes.position;
  const uvs = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    uvs[i * 2] = (posAttr.getX(i) + dw / 2) / dw;
    uvs[i * 2 + 1] = (posAttr.getY(i) + dh / 2) / dh;
  }
  displayGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  const displayMesh = new THREE.Mesh(displayGeo, screenMat);
  displayMesh.position.z = halfFaceZ + 0.002;
  screenAssembly.add(displayMesh);
  disposables.push(bezelGeo, displayGeo);
  root.add(screenAssembly);

  // 3. Rear Glass Panel + Embedded Mirror-Finish Apple Emblem
  const rearShape = createRoundedRectShape(phoneW - 0.05, phoneH - 0.05, cornerR - 0.02);
  const rearGeo = new THREE.ShapeGeometry(rearShape, 20);
  rearGeo.rotateY(Math.PI);
  const rearGlassMesh = new THREE.Mesh(rearGeo, rearGlassMaterial);
  rearGlassMesh.position.z = -halfFaceZ;
  disposables.push(rearGeo);

  // Build crisp Apple silhouette via SVGLoader and place centered on back glass
  const svgLoader = new SVGLoader();
  const svgData = svgLoader.parse(APPLE_LOGO_SVG);
  const appleLogoGroup = new THREE.Group();
  const logoScale = (phoneW * 0.215) / 384;
  for (const path of svgData.paths) {
    const shapes = SVGLoader.createShapes(path);
    for (const shape of shapes) {
      const logoGeo = new THREE.ShapeGeometry(shape, 18);
      logoGeo.translate(-192, -256, 0);
      logoGeo.scale(logoScale, -logoScale, 1);
      logoGeo.computeVertexNormals();
      const logoMesh = new THREE.Mesh(logoGeo, appleLogoMaterial);
      appleLogoGroup.add(logoMesh);
      disposables.push(logoGeo);
    }
  }
  const logoOffsetY = model.cameraLayout === 'full-width-plateau' ? -0.14 : 0;
  appleLogoGroup.position.set(0, logoOffsetY, -0.0022);
  appleLogoGroup.rotation.y = Math.PI;
  rearGlassMesh.add(appleLogoGroup);

  root.add(rearGlassMesh);

  // 4. Side Hardware Controls (Generation-specific)
  const sideControlGeo = new THREE.BoxGeometry(0.018, 0.2, 0.044);
  const powerBtnGeo = new THREE.BoxGeometry(0.018, 0.34, 0.044);
  const actionBtnGeo = new THREE.BoxGeometry(0.018, 0.12, 0.042);
  const camCtrlGeo = new THREE.BoxGeometry(0.012, 0.28, 0.042);
  disposables.push(sideControlGeo, powerBtnGeo, actionBtnGeo, camCtrlGeo);

  const leftX = -(phoneW / 2 + bevelSize);
  const rightX = phoneW / 2 + bevelSize;

  const actionBtn = new THREE.Mesh(actionBtnGeo, chassisMaterial);
  actionBtn.position.set(leftX, phoneH * 0.22, 0);
  const volUpBtn = new THREE.Mesh(sideControlGeo, chassisMaterial);
  volUpBtn.position.set(leftX, phoneH * 0.135, 0);
  const volDownBtn = new THREE.Mesh(sideControlGeo, chassisMaterial);
  volDownBtn.position.set(leftX, phoneH * 0.05, 0);
  const powerBtn = new THREE.Mesh(powerBtnGeo, chassisMaterial);
  powerBtn.position.set(rightX, phoneH * 0.1, 0);
  chassisMesh.add(actionBtn, volUpBtn, volDownBtn, powerBtn);

  // Camera Control button introduced on iPhone 16 / 17 / 18 / Duo
  const hasCamControl = ['16', '17', '18', 'duo'].includes(model.series);
  if (hasCamControl) {
    const camCtrlBtn = new THREE.Mesh(camCtrlGeo, bezelMat);
    camCtrlBtn.position.set(rightX - 0.004, -phoneH * 0.18, 0);
    chassisMesh.add(camCtrlBtn);
  }

  // Polished mirror-finish Titanium spine hinge & dual-half seam for foldable iPhone Duo
  if (model.isFoldable) {
    const hingeGeo = new THREE.CylinderGeometry(bodyDepth * 0.56, bodyDepth * 0.56, phoneH - 0.12, 20);
    const hingeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color.frameHex),
      metalness: 0.98,
      roughness: 0.08,
      envMapIntensity: 1.4,
    });
    const hingeMesh = new THREE.Mesh(hingeGeo, hingeMat);
    hingeMesh.position.set(leftX - 0.012, 0, 0);
    chassisMesh.add(hingeMesh);

    const seamGeo = new THREE.BoxGeometry(phoneW + 0.025, phoneH + 0.01, 0.012);
    const seamMesh = new THREE.Mesh(seamGeo, bezelMat);
    seamMesh.position.set(0, 0, 0);
    chassisMesh.add(seamMesh);
    disposables.push(hingeGeo, hingeMat, seamGeo);
  }

  // 5. Bottom Port (USB-C on 15–18 & Duo, Lightning on 11–14) & Speaker Grilles
  const portWidth = ['15', '16', '17', '18', 'duo'].includes(model.series) ? 0.27 : 0.22;
  const portCollarGeo = new THREE.BoxGeometry(portWidth, 0.01, 0.064);
  const portCollar = new THREE.Mesh(portCollarGeo, bezelMat);
  portCollar.position.set(0, -(phoneH / 2 + bevelSize), 0);
  chassisMesh.add(portCollar);
  disposables.push(portCollarGeo);

  const holeGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.012, 10);
  const speakerInstanced = new THREE.InstancedMesh(holeGeo, bezelMat, 10);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 5; i++) {
    dummy.position.set(-0.23 - i * 0.052, -(phoneH / 2 + bevelSize - 0.001), 0);
    dummy.updateMatrix();
    speakerInstanced.setMatrixAt(i, dummy.matrix);

    dummy.position.set(0.23 + i * 0.052, -(phoneH / 2 + bevelSize - 0.001), 0);
    dummy.updateMatrix();
    speakerInstanced.setMatrixAt(i + 5, dummy.matrix);
  }
  speakerInstanced.instanceMatrix.needsUpdate = true;
  speakerInstanced.computeBoundingSphere();
  chassisMesh.add(speakerInstanced);
  disposables.push(holeGeo);

  // 6. Generation-Accurate Camera Assembly
  const cameraAssembly = new THREE.Group();
  cameraAssembly.position.z = -(halfFaceZ + 0.001);
  cameraAssembly.rotation.y = Math.PI;

  const flashGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.01, 20);
  flashGeo.rotateX(Math.PI / 2);
  const flashMat = new THREE.MeshStandardMaterial({
    color: 0xf4ecd8,
    roughness: 0.25,
    metalness: 0.1,
  });
  const lidarGeo = new THREE.CylinderGeometry(0.046, 0.046, 0.01, 20);
  lidarGeo.rotateX(Math.PI / 2);
  disposables.push(flashGeo, flashMat, lidarGeo);

  const topAnchorY = phoneH / 2 - 0.5;
  const leftAnchorX = -(phoneW / 2 - 0.43);

  if (model.cameraLayout === 'full-width-plateau') {
    // Signature iPhone 17 Pro / 17 Pro Max / 18 Pro Max full-width horizontal plateau
    const plateauW = phoneW - 0.2;
    const plateauH = 0.72;
    const plateauShape = createRoundedRectShape(plateauW, plateauH, 0.16);
    const plateauGeo = new THREE.ExtrudeGeometry(plateauShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 3,
    });
    const plateauMesh = new THREE.Mesh(plateauGeo, cameraIslandMaterial);
    plateauMesh.position.set(0, phoneH / 2 - plateauH / 2 - 0.12, 0);
    cameraAssembly.add(plateauMesh);
    disposables.push(plateauGeo);

    const cy = phoneH / 2 - plateauH / 2 - 0.12;
    const lx = -(plateauW / 2 - 0.22);
    const lens1 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, 0.138, disposables);
    lens1.position.set(lx, cy + 0.175, 0.042);
    const lens2 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, 0.132, disposables);
    lens2.position.set(lx, cy - 0.175, 0.042);
    const lens3 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, 0.132, disposables);
    lens3.position.set(lx + 0.31, cy, 0.042);

    const flash = new THREE.Mesh(flashGeo, flashMat);
    flash.position.set(plateauW / 2 - 0.17, cy + 0.16, 0.042);
    const lidar = new THREE.Mesh(lidarGeo, bezelMat);
    lidar.position.set(plateauW / 2 - 0.17, cy - 0.16, 0.042);

    cameraAssembly.add(lens1, lens2, lens3, flash, lidar);
  } else if (model.cameraLayout === 'triple-square') {
    // Classic Pro Triple Square Bump (iPhone 16 Pro Max)
    const sqShape = createRoundedRectShape(0.68, 0.7, 0.14);
    const sqGeo = new THREE.ExtrudeGeometry(sqShape, {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 3,
    });
    const sqMesh = new THREE.Mesh(sqGeo, cameraIslandMaterial);
    sqMesh.position.set(leftAnchorX, topAnchorY, 0);
    cameraAssembly.add(sqMesh);
    disposables.push(sqGeo);

    const lens1 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, 0.132, disposables);
    lens1.position.set(leftAnchorX - 0.16, topAnchorY + 0.17, 0.034);
    const lens2 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, 0.132, disposables);
    lens2.position.set(leftAnchorX - 0.16, topAnchorY - 0.17, 0.034);
    const lens3 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, 0.132, disposables);
    lens3.position.set(leftAnchorX + 0.16, topAnchorY, 0.034);

    const flash = new THREE.Mesh(flashGeo, flashMat);
    flash.position.set(leftAnchorX + 0.16, topAnchorY + 0.21, 0.036);
    const lidar = new THREE.Mesh(lidarGeo, bezelMat);
    lidar.position.set(leftAnchorX + 0.16, topAnchorY - 0.21, 0.036);
    cameraAssembly.add(lens1, lens2, lens3, flash, lidar);
  } else if (model.cameraLayout === 'dual-horizontal-bar') {
    // iPhone Duo horizontal dual-camera plateau bar
    const barW = phoneW * 0.72;
    const barH = 0.42;
    const barShape = createRoundedRectShape(barW, barH, 0.2);
    const barGeo = new THREE.ExtrudeGeometry(barShape, {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.009,
      bevelSize: 0.009,
      bevelSegments: 3,
    });
    const by = phoneH / 2 - 0.36;
    const bx = -(phoneW - barW) / 2 + 0.12;
    const barMesh = new THREE.Mesh(barGeo, cameraIslandMaterial);
    barMesh.position.set(bx, by, 0);
    cameraAssembly.add(barMesh);
    disposables.push(barGeo);

    const l1 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, 0.138, disposables);
    l1.position.set(bx - barW * 0.26, by, 0.038);
    const l2 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, 0.138, disposables);
    l2.position.set(bx + barW * 0.06, by, 0.038);
    const flash = new THREE.Mesh(flashGeo, flashMat);
    flash.position.set(bx + barW * 0.34, by, 0.038);
    cameraAssembly.add(l1, l2, flash);
  } else if (model.cameraLayout === 'dual-vertical-pill') {
    // iPhone 16 / 17 pill-shaped vertical dual camera
    const pillShape = createRoundedRectShape(0.34, 0.66, 0.16);
    const pillGeo = new THREE.ExtrudeGeometry(pillShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 3,
    });
    const px = -(phoneW / 2 - 0.28);
    const py = phoneH / 2 - 0.48;
    const pillMesh = new THREE.Mesh(pillGeo, cameraIslandMaterial);
    pillMesh.position.set(px, py, 0);
    cameraAssembly.add(pillMesh);
    disposables.push(pillGeo);

    const l1 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, 0.12, disposables);
    l1.position.set(px, py + 0.15, 0.032);
    const l2 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, 0.12, disposables);
    l2.position.set(px, py - 0.15, 0.032);
    const flash = new THREE.Mesh(flashGeo, flashMat);
    flash.position.set(px + 0.26, py, 0.006);
    cameraAssembly.add(l1, l2, flash);
  } else if (model.cameraLayout === 'dual-vertical-square') {
    // iPhone 11 / 12 square island with vertical dual lenses
    const sqShape = createRoundedRectShape(0.6, 0.62, 0.14);
    const sqGeo = new THREE.ExtrudeGeometry(sqShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.007,
      bevelSize: 0.007,
      bevelSegments: 3,
    });
    const sqMesh = new THREE.Mesh(sqGeo, cameraIslandMaterial);
    sqMesh.position.set(leftAnchorX, topAnchorY, 0);
    cameraAssembly.add(sqMesh);
    disposables.push(sqGeo);

    const l1 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, 0.118, disposables);
    l1.position.set(leftAnchorX - 0.13, topAnchorY + 0.14, 0.028);
    const l2 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, 0.118, disposables);
    l2.position.set(leftAnchorX - 0.13, topAnchorY - 0.14, 0.028);
    const flash = new THREE.Mesh(flashGeo, flashMat);
    flash.position.set(leftAnchorX + 0.14, topAnchorY, 0.028);
    cameraAssembly.add(l1, l2, flash);
  } else {
    // dual-diagonal: iPhone 13 / 14 / 15 square island with diagonal lenses
    const sqShape = createRoundedRectShape(0.64, 0.66, 0.14);
    const sqGeo = new THREE.ExtrudeGeometry(sqShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 3,
    });
    const sqMesh = new THREE.Mesh(sqGeo, cameraIslandMaterial);
    sqMesh.position.set(leftAnchorX, topAnchorY, 0);
    cameraAssembly.add(sqMesh);
    disposables.push(sqGeo);

    const l1 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, 0.125, disposables);
    l1.position.set(leftAnchorX - 0.14, topAnchorY + 0.15, 0.032);
    const l2 = createCameraLensUnit(ringMaterial, darkBarrelMat, sapphireMat, 0.125, disposables);
    l2.position.set(leftAnchorX + 0.14, topAnchorY - 0.15, 0.032);
    const flash = new THREE.Mesh(flashGeo, flashMat);
    flash.position.set(leftAnchorX + 0.14, topAnchorY + 0.15, 0.032);
    cameraAssembly.add(l1, l2, flash);
  }

  root.add(cameraAssembly);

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
  shadowPlane.position.y = -(phoneH / 2 + 0.38);
  root.add(shadowPlane);
  disposables.push(shadowTex, shadowGeo, shadowMat);

  return {
    root,
    screenAssembly,
    chassisMesh,
    rearGlassMesh,
    cameraAssembly,
    chassisMaterial,
    rearGlassMaterial,
    appleLogoMaterial,
    cameraIslandMaterial,
    ringMaterial,
    bodyDepth,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
