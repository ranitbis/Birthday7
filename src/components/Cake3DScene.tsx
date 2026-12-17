import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

interface Cake3DSceneProps {
  recipientName: string;
  litCandles: boolean[];
  knifePickedUp: boolean;
  cutActive: boolean;
  onToggleCandle: (index: number) => void;
  onPickUpKnife: () => void;
  onSliceCake: () => void;
  onCutComplete?: () => void;
}

const SLICE_HALF = 0.42;
const SLICE_ARC = SLICE_HALF * 2;
const _dummy = new THREE.Object3D();
const _targetCamPos = new THREE.Vector3(0, 2.62, 6.45);
const _targetCtrl = new THREE.Vector3(0, 1.26, 0.25);

function normalizeAngle(a: number): number {
  let angle = a % (Math.PI * 2);
  if (angle > Math.PI) angle -= Math.PI * 2;
  if (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

function createStripedCandleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#F2A2B8';
  for (let i = -128; i < 256; i += 28) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 14, 0);
    ctx.lineTo(i + 142, 128);
    ctx.lineTo(i + 128, 128);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createCutSpongeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const bands = [
    { h: 0.11, color: '#FAD2DF' },
    { h: 0.06, color: '#FFFDF8' },
    { h: 0.15, color: '#F6DFC4' },
    { h: 0.07, color: '#B81642' },
    { h: 0.06, color: '#FFFBF7' },
    { h: 0.15, color: '#F9C9D9' },
    { h: 0.07, color: '#D11E4C' },
    { h: 0.15, color: '#F6DFC4' },
    { h: 0.07, color: '#FFFDF8' },
    { h: 0.11, color: '#F8CEDE' },
  ];

  let y = 0;
  bands.forEach((b) => {
    const px = b.h * 512;
    ctx.fillStyle = b.color;
    ctx.fillRect(0, y, 512, px + 2);
    y += px;
  });

  ctx.fillStyle = 'rgba(110, 22, 48, 0.07)';
  for (let i = 0; i < 650; i++) {
    ctx.fillRect((i * 89) % 512, (i * 173) % 512, 2.5, 2.5);
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  for (let i = 0; i < 240; i++) {
    ctx.fillRect((i * 131) % 512, (i * 97) % 512, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTopperPlaqueTexture(recipientName: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#FFFDF9');
  grad.addColorStop(0.55, '#FFF5F8');
  grad.addColorStop(1, '#FCE7EF');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#C58B7B';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 484, 228);

  ctx.strokeStyle = '#E6C4BA';
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, 460, 204);

  ctx.fillStyle = '#5E132B';
  ctx.textAlign = 'center';
  ctx.font = '600 36px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Happy Birthday to', 256, 98);

  ctx.fillStyle = '#C81E4A';
  ctx.font = 'italic 700 54px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`My Beloved ${recipientName}`, 256, 168);

  ctx.fillStyle = '#C58B7B';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('♥  ♥  ♥', 256, 208);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 245, 195, 0.98)');
  grad.addColorStop(0.35, 'rgba(255, 175, 85, 0.5)');
  grad.addColorStop(1, 'rgba(255, 120, 60, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 120);
  grad.addColorStop(0, 'rgba(94, 19, 43, 0.42)');
  grad.addColorStop(0.6, 'rgba(94, 19, 43, 0.16)');
  grad.addColorStop(1, 'rgba(94, 19, 43, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDigitOneShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.07, 0);
  s.lineTo(0.07, 0);
  s.lineTo(0.07, 0.05);
  s.lineTo(0.028, 0.05);
  s.lineTo(0.028, 0.34);
  s.lineTo(-0.015, 0.34);
  s.lineTo(-0.085, 0.27);
  s.lineTo(-0.055, 0.235);
  s.lineTo(-0.028, 0.26);
  s.lineTo(-0.028, 0.05);
  s.lineTo(-0.07, 0.05);
  s.closePath();
  return s;
}

function createDigitSixShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.065, 0, 0.098, 0.038, 0.098, 0.098);
  s.bezierCurveTo(0.098, 0.158, 0.058, 0.195, 0.005, 0.195);
  s.bezierCurveTo(-0.018, 0.195, -0.034, 0.186, -0.042, 0.175);
  s.bezierCurveTo(-0.042, 0.238, -0.012, 0.288, 0.045, 0.292);
  s.lineTo(0.082, 0.292);
  s.lineTo(0.082, 0.34);
  s.lineTo(0.032, 0.345);
  s.bezierCurveTo(-0.052, 0.345, -0.102, 0.268, -0.102, 0.135);
  s.bezierCurveTo(-0.102, 0.042, -0.065, 0, 0, 0);

  const hole = new THREE.Path();
  hole.absellipse(0, 0.098, 0.044, 0.048, 0, Math.PI * 2, true, 0);
  s.holes.push(hole);
  return s;
}

function createHeartShape(scale = 1): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, -0.05 * scale);
  s.bezierCurveTo(
    0.05 * scale,
    -0.02 * scale,
    0.08 * scale,
    0.03 * scale,
    0.045 * scale,
    0.065 * scale
  );
  s.bezierCurveTo(
    0.02 * scale,
    0.085 * scale,
    0,
    0.06 * scale,
    0,
    0.04 * scale
  );
  s.bezierCurveTo(
    0,
    0.06 * scale,
    -0.02 * scale,
    0.085 * scale,
    -0.045 * scale,
    0.065 * scale
  );
  s.bezierCurveTo(
    -0.08 * scale,
    0.03 * scale,
    -0.05 * scale,
    -0.02 * scale,
    0,
    -0.05 * scale
  );
  return s;
}

function createVelvetRose(colorHex: number): THREE.Group {
  const rose = new THREE.Group();
  const petalMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.65,
    metalness: 0.04,
  });
  const leafMat = new THREE.MeshStandardMaterial({
    color: '#5C8253',
    roughness: 0.68,
  });

  // Two emerald rose leaves beneath
  for (let l = 0; l < 2; l++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), leafMat);
    leaf.scale.set(1.4, 0.25, 0.65);
    leaf.position.set(l === 0 ? -0.062 : 0.062, 0.008, l === 0 ? 0.02 : -0.02);
    leaf.rotation.y = l === 0 ? 0.45 : -0.45;
    rose.add(leaf);
  }

  // Tight inner rosebud
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), petalMat);
  center.scale.set(0.95, 1.15, 0.95);
  center.position.y = 0.042;
  rose.add(center);

  // Inner ring of 5 cupped petals
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), petalMat);
    petal.scale.set(1.05, 0.9, 0.48);
    petal.position.set(Math.cos(angle) * 0.04, 0.036, Math.sin(angle) * 0.04);
    petal.rotation.y = -angle;
    petal.rotation.x = 0.24;
    rose.add(petal);
  }

  // Outer ring of 7 velvety petals
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2 + 0.25;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), petalMat);
    petal.scale.set(1.2, 0.78, 0.45);
    petal.position.set(Math.cos(angle) * 0.064, 0.024, Math.sin(angle) * 0.064);
    petal.rotation.y = -angle;
    petal.rotation.x = 0.35;
    rose.add(petal);
  }
  return rose;
}

function createStrawberry(): THREE.Group {
  const berry = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: '#D61F45',
    roughness: 0.26,
    metalness: 0.04,
    clearcoat: 0.65,
  });
  const seedMat = new THREE.MeshStandardMaterial({
    color: '#FFE08A',
    roughness: 0.35,
  });
  const leafMat = new THREE.MeshStandardMaterial({
    color: '#4F774B',
    roughness: 0.62,
  });

  const body = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.1, 14), bodyMat);
  body.rotation.x = Math.PI;
  body.position.y = 0.052;
  berry.add(body);

  const topRound = new THREE.Mesh(new THREE.SphereGeometry(0.047, 14, 10), bodyMat);
  topRound.scale.y = 0.68;
  topRound.position.y = 0.085;
  berry.add(topRound);

  // Tiny golden berry seeds
  const seedGeo = new THREE.SphereGeometry(0.0045, 5, 5);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const seed = new THREE.Mesh(seedGeo, seedMat);
    seed.position.set(Math.cos(a) * 0.036, 0.065 + (i % 2) * 0.015, Math.sin(a) * 0.036);
    berry.add(seed);
  }

  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.024, 6), leafMat);
  crown.position.y = 0.112;
  berry.add(crown);

  return berry;
}

function createCutWall(
  radius: number,
  height: number,
  yCenter: number,
  theta: number,
  faceSign: 1 | -1,
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Group {
  const holder = new THREE.Group();
  holder.position.set(0, yCenter, 0);
  holder.rotation.y = theta;
  const geo = track(new THREE.PlaneGeometry(radius, height));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.y = faceSign * (Math.PI / 2);
  mesh.position.z = radius * 0.5;
  mesh.receiveShadow = true;
  holder.add(mesh);
  return holder;
}

export function Cake3DScene({
  recipientName,
  litCandles,
  knifePickedUp,
  cutActive,
  onToggleCandle,
  onPickUpKnife,
  onSliceCake,
  onCutComplete,
}: Cake3DSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const litRef = useRef(litCandles);
  litRef.current = litCandles;

  const knifePickedRef = useRef(knifePickedUp);
  const camTransitionRef = useRef(false);
  if (knifePickedUp && !knifePickedRef.current) {
    camTransitionRef.current = true;
  }
  knifePickedRef.current = knifePickedUp;

  const cutRef = useRef(cutActive);
  cutRef.current = cutActive;

  const onToggleRef = useRef(onToggleCandle);
  onToggleRef.current = onToggleCandle;

  const onPickKnifeRef = useRef(onPickUpKnife);
  onPickKnifeRef.current = onPickUpKnife;

  const onSliceRef = useRef(onSliceCake);
  onSliceRef.current = onSliceCake;

  const onCutCompleteRef = useRef(onCutComplete);
  onCutCompleteRef.current = onCutComplete;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#270813');
    scene.fog = new THREE.FogExp2('#270813', 0.036);

    const aspect = width / height;
    const camera = new THREE.PerspectiveCamera(40, aspect, 0.1, 45);
    camera.position.set(1.05, 2.75, aspect < 0.85 ? 7.8 : 6.45);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0.05, 1.26, 0.22);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.05;
    controls.enablePan = false;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 1.05;
    controls.minDistance = 3.8;
    controls.maxDistance = 9.5;
    controls.minPolarAngle = 0.3;
    controls.maxPolarAngle = Math.PI * 0.47;

    controls.addEventListener('start', () => {
      camTransitionRef.current = false;
    });

    const hemiLight = new THREE.HemisphereLight('#FFD6E4', '#3B0D1D', 0.62);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF0DF', 1.32);
    keyLight.position.set(3.8, 5.8, 4.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -4.0;
    keyLight.shadow.camera.right = 4.0;
    keyLight.shadow.camera.top = 4.0;
    keyLight.shadow.camera.bottom = -4.0;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#F29EB8', 0.82);
    rimLight.position.set(-4.2, 3.4, -3.6);
    scene.add(rimLight);

    const candleLight = new THREE.PointLight('#FFB347', 2.4, 9.0, 1.65);
    candleLight.position.set(0, 2.85, 0.1);
    scene.add(candleLight);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // Tabletop & Contact Shadow
    const floorGeo = track(new THREE.CircleGeometry(9, 48));
    const floorMat = track(
      new THREE.MeshStandardMaterial({
        color: '#3B0D1D',
        roughness: 0.78,
        metalness: 0.12,
      })
    );
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    floor.receiveShadow = true;
    scene.add(floor);

    const shadowTex = track(createContactShadowTexture());
    const contactShadowGeo = track(new THREE.PlaneGeometry(4.4, 4.4));
    const contactShadowMat = track(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0;
    scene.add(contactShadow);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const cakeMainGroup = new THREE.Group();
    const cakeSliceGroup = new THREE.Group();
    rootGroup.add(cakeMainGroup);
    rootGroup.add(cakeSliceGroup);

    // 1. Porcelain Pedestal Stand + Foreground Tasting Plate
    const standPoints = [
      new THREE.Vector2(0.0, 0.02),
      new THREE.Vector2(0.86, 0.02),
      new THREE.Vector2(0.78, 0.08),
      new THREE.Vector2(0.24, 0.16),
      new THREE.Vector2(0.18, 0.34),
      new THREE.Vector2(0.28, 0.44),
      new THREE.Vector2(1.48, 0.48),
      new THREE.Vector2(1.54, 0.54),
      new THREE.Vector2(1.48, 0.56),
      new THREE.Vector2(0.0, 0.56),
    ];
    const standGeo = track(new THREE.LatheGeometry(standPoints, 48));
    const porcelainMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#F8ECE7',
        roughness: 0.28,
        metalness: 0.04,
        clearcoat: 0.45,
        clearcoatRoughness: 0.16,
      })
    );
    const standMesh = new THREE.Mesh(standGeo, porcelainMat);
    standMesh.castShadow = true;
    standMesh.receiveShadow = true;
    cakeMainGroup.add(standMesh);

    const roseGoldMat = track(
      new THREE.MeshStandardMaterial({
        color: '#D89A8B',
        roughness: 0.26,
        metalness: 0.72,
      })
    );
    const standTrim = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.51, 0.024, 12, 48)),
      roseGoldMat
    );
    standTrim.rotation.x = Math.PI / 2;
    standTrim.position.y = 0.52;
    cakeMainGroup.add(standTrim);

    const fairyMat = track(
      new THREE.MeshBasicMaterial({
        color: '#FFE599',
      })
    );
    const fairyGeo = track(new THREE.SphereGeometry(0.022, 8, 8));
    for (let i = 0; i < 20; i++) {
      const a = normalizeAngle((i / 20) * Math.PI * 2);
      const bulb = new THREE.Mesh(fairyGeo, fairyMat);
      bulb.position.set(Math.sin(a) * 1.49, 0.525, Math.cos(a) * 1.49);
      if (Math.abs(a) <= SLICE_HALF) cakeSliceGroup.add(bulb);
      else cakeMainGroup.add(bulb);
    }

    const tastingPlate = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.92, 0.72, 0.06, 36)),
      porcelainMat
    );
    tastingPlate.position.set(0, 0.03, 2.25);
    tastingPlate.receiveShadow = true;
    tastingPlate.castShadow = true;
    rootGroup.add(tastingPlate);

    const plateRim = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.91, 0.015, 10, 36)),
      roseGoldMat
    );
    plateRim.rotation.x = Math.PI / 2;
    plateRim.position.set(0, 0.06, 2.25);
    rootGroup.add(plateRim);

    // Dainty rose-gold dessert fork beside tasting plate
    const forkGroup = new THREE.Group();
    const forkHandle = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.016, 0.022, 0.58, 12)),
      roseGoldMat
    );
    forkHandle.rotation.z = Math.PI / 2;
    forkHandle.position.set(-0.22, 0.02, 0);
    forkGroup.add(forkHandle);
    for (let t = -1; t <= 1; t++) {
      const tine = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.005, 0.005, 0.14, 8)),
        roseGoldMat
      );
      tine.rotation.z = Math.PI / 2;
      tine.position.set(0.14, 0.02, t * 0.02);
      forkGroup.add(tine);
    }
    forkGroup.position.set(-1.12, 0.02, 2.25);
    forkGroup.rotation.y = Math.PI / 2 - 0.18;
    rootGroup.add(forkGroup);

    // Side Knife Stand/Napkin Beside the Cake
    const knifeRestCloth = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.55, 0.02, 1.55)),
      track(
        new THREE.MeshStandardMaterial({
          color: '#FCE7EF',
          roughness: 0.85,
          metalness: 0.02,
        })
      )
    );
    knifeRestCloth.position.set(1.92, 0.01, 0.45);
    knifeRestCloth.rotation.y = 0.15;
    knifeRestCloth.receiveShadow = true;
    rootGroup.add(knifeRestCloth);

    const knifeRestBar = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.026, 0.026, 0.34, 12)),
      roseGoldMat
    );
    knifeRestBar.rotation.z = Math.PI / 2;
    knifeRestBar.position.set(1.92, 0.04, 0.45);
    rootGroup.add(knifeRestBar);

    // Materials (rich saturated patisserie tones without white washout)
    const blushFrostingMat = track(
      new THREE.MeshStandardMaterial({
        color: '#EC8BA8',
        roughness: 0.62,
        metalness: 0.02,
      })
    );
    const creamFrostingMat = track(
      new THREE.MeshStandardMaterial({
        color: '#FFE5EC',
        roughness: 0.58,
        metalness: 0.02,
      })
    );
    const topTierMat = track(
      new THREE.MeshStandardMaterial({
        color: '#F2A2BA',
        roughness: 0.58,
        metalness: 0.03,
      })
    );
    const berryGanacheMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#C81E4A',
        roughness: 0.22,
        metalness: 0.05,
        clearcoat: 0.8,
      })
    );
    const cutSpongeTex = track(createCutSpongeTexture());
    cutSpongeTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const cutSpongeMat = track(
      new THREE.MeshStandardMaterial({
        map: cutSpongeTex,
        roughness: 0.75,
        metalness: 0.0,
      })
    );

    const mainThetaStart = SLICE_HALF;
    const mainThetaLength = Math.PI * 2 - SLICE_ARC;
    const sliceThetaStart = -SLICE_HALF;
    const sliceThetaLength = SLICE_ARC;

    const buildSplitTier = (
      rTop: number,
      rBot: number,
      height: number,
      yCenter: number,
      mat: THREE.Material
    ) => {
      const mainGeo = track(
        new THREE.CylinderGeometry(rTop, rBot, height, 42, 1, false, mainThetaStart, mainThetaLength)
      );
      const mainMesh = new THREE.Mesh(mainGeo, mat);
      mainMesh.position.y = yCenter;
      mainMesh.castShadow = true;
      mainMesh.receiveShadow = true;
      cakeMainGroup.add(mainMesh);

      const midRadius = (rTop + rBot) * 0.495;
      cakeMainGroup.add(createCutWall(midRadius, height, yCenter, SLICE_HALF, -1, cutSpongeMat, track));
      cakeMainGroup.add(createCutWall(midRadius, height, yCenter, -SLICE_HALF, 1, cutSpongeMat, track));

      const sliceGeo = track(
        new THREE.CylinderGeometry(rTop, rBot, height, 14, 1, false, sliceThetaStart, sliceThetaLength)
      );
      const sliceMesh = new THREE.Mesh(sliceGeo, mat);
      sliceMesh.position.y = yCenter;
      sliceMesh.castShadow = true;
      sliceMesh.receiveShadow = true;
      cakeSliceGroup.add(sliceMesh);

      cakeSliceGroup.add(createCutWall(midRadius, height, yCenter, SLICE_HALF, 1, cutSpongeMat, track));
      cakeSliceGroup.add(createCutWall(midRadius, height, yCenter, -SLICE_HALF, -1, cutSpongeMat, track));
    };

    buildSplitTier(1.22, 1.26, 0.68, 0.9, blushFrostingMat);
    buildSplitTier(0.9, 0.94, 0.58, 1.53, creamFrostingMat);
    buildSplitTier(0.62, 0.65, 0.44, 2.04, topTierMat);

    // Garnishes: Double-row piped borders, glossy ganache crown + droplets, 3D heart medallions & cream swirls
    const pearlGeo = track(new THREE.SphereGeometry(0.068, 12, 10));
    for (let i = 0; i < 30; i++) {
      const a = normalizeAngle((i / 30) * Math.PI * 2);
      const m = new THREE.Mesh(pearlGeo, i % 2 === 0 ? creamFrostingMat : blushFrostingMat);
      m.position.set(Math.sin(a) * 1.25, 0.59, Math.cos(a) * 1.25);
      if (Math.abs(a) <= SLICE_HALF) cakeSliceGroup.add(m);
      else cakeMainGroup.add(m);
    }

    // Berry-rose ganache crown ring on bottom tier
    const glazeMain = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.22, 0.045, 10, 42, mainThetaLength)),
      berryGanacheMat
    );
    glazeMain.rotation.x = Math.PI / 2;
    glazeMain.rotation.z = Math.PI / 2 + mainThetaStart;
    glazeMain.position.y = 1.235;
    cakeMainGroup.add(glazeMain);

    const glazeSlice = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.22, 0.045, 10, 14, sliceThetaLength)),
      berryGanacheMat
    );
    glazeSlice.rotation.x = Math.PI / 2;
    glazeSlice.rotation.z = Math.PI / 2 + sliceThetaStart;
    glazeSlice.position.y = 1.235;
    cakeSliceGroup.add(glazeSlice);

    const dripGeo = track(new THREE.CapsuleGeometry(0.036, 0.16, 6, 10));
    const dropletGeo = track(new THREE.SphereGeometry(0.044, 10, 8));
    for (let i = 0; i < 24; i++) {
      const a = normalizeAngle((i / 24) * Math.PI * 2);
      const dropScale = 0.78 + (i % 3) * 0.42;
      const m = new THREE.Mesh(dripGeo, berryGanacheMat);
      const dripY = 1.15 - (i % 3) * 0.042;
      m.position.set(Math.sin(a) * 1.225, dripY, Math.cos(a) * 1.225);
      m.scale.set(1, dropScale, 1);

      const bead = new THREE.Mesh(dropletGeo, berryGanacheMat);
      bead.position.set(Math.sin(a) * 1.225, dripY - 0.1 * dropScale, Math.cos(a) * 1.225);

      if (Math.abs(a) <= SLICE_HALF) {
        cakeSliceGroup.add(m, bead);
      } else {
        cakeMainGroup.add(m, bead);
      }
    }

    const goldDrageeGeo = track(new THREE.SphereGeometry(0.042, 10, 8));
    for (let i = 0; i < 24; i++) {
      const a = normalizeAngle((i / 24) * Math.PI * 2);
      const m = new THREE.Mesh(goldDrageeGeo, i % 2 === 0 ? roseGoldMat : creamFrostingMat);
      m.position.set(Math.sin(a) * 0.94, 1.26, Math.cos(a) * 0.94);
      if (Math.abs(a) <= SLICE_HALF) cakeSliceGroup.add(m);
      else cakeMainGroup.add(m);
    }

    // Sculpted 3D Heart Medallions around middle tier!
    const sideHeartGeo = track(
      new THREE.ExtrudeGeometry(createHeartShape(1.25), {
        depth: 0.032,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 2,
      })
    );
    sideHeartGeo.center();
    for (let i = 0; i < 10; i++) {
      const a = normalizeAngle((i / 10) * Math.PI * 2);
      const heartMesh = new THREE.Mesh(
        sideHeartGeo,
        i % 2 === 0 ? berryGanacheMat : roseGoldMat
      );
      heartMesh.position.set(Math.sin(a) * 0.925, 1.54, Math.cos(a) * 0.925);
      heartMesh.rotation.y = a;
      if (Math.abs(a) <= SLICE_HALF) cakeSliceGroup.add(heartMesh);
      else cakeMainGroup.add(heartMesh);
    }

    // Bottom tier rim velvet roses & seeded strawberries
    for (let i = 0; i < 10; i++) {
      const a = normalizeAngle((i / 10) * Math.PI * 2);
      const item =
        i % 2 === 0
          ? createVelvetRose(i % 4 === 0 ? 0xc81e4a : 0xe87a98)
          : createStrawberry();
      item.position.set(Math.sin(a) * 1.07, 1.24, Math.cos(a) * 1.07);
      item.rotation.y = a;
      if (Math.abs(a) <= SLICE_HALF) cakeSliceGroup.add(item);
      else cakeMainGroup.add(item);
    }

    for (let i = 0; i < 20; i++) {
      const a = normalizeAngle((i / 20) * Math.PI * 2);
      const m = new THREE.Mesh(goldDrageeGeo, creamFrostingMat);
      m.position.set(Math.sin(a) * 0.65, 1.84, Math.cos(a) * 0.65);
      m.scale.setScalar(1.15);
      if (Math.abs(a) <= SLICE_HALF) cakeSliceGroup.add(m);
      else cakeMainGroup.add(m);
    }

    // Piped whipped-cream rosettes around top tier shoulder
    const rosetteGeo = track(new THREE.ConeGeometry(0.068, 0.095, 8));
    const rosetteBeadGeo = track(new THREE.SphereGeometry(0.022, 8, 8));
    for (let i = 0; i < 12; i++) {
      const a = normalizeAngle((i / 12) * Math.PI * 2);
      const swirl = new THREE.Mesh(rosetteGeo, creamFrostingMat);
      swirl.position.set(Math.sin(a) * 0.54, 2.29, Math.cos(a) * 0.54);
      const pearl = new THREE.Mesh(rosetteBeadGeo, roseGoldMat);
      pearl.position.set(Math.sin(a) * 0.54, 2.345, Math.cos(a) * 0.54);
      if (Math.abs(a) <= SLICE_HALF) cakeSliceGroup.add(swirl, pearl);
      else cakeMainGroup.add(swirl, pearl);
    }

    const macaronGeo = track(new THREE.CylinderGeometry(0.075, 0.075, 0.052, 16));
    for (let i = 0; i < 6; i++) {
      const a = normalizeAngle((i / 6) * Math.PI * 2);
      const mac = new THREE.Mesh(macaronGeo, i % 2 === 0 ? roseGoldMat : blushFrostingMat);
      mac.position.set(Math.sin(a) * 0.77, 1.85, Math.cos(a) * 0.77);
      mac.rotation.z = 0.18;
      mac.rotation.y = a;
      if (Math.abs(a) <= SLICE_HALF) cakeSliceGroup.add(mac);
      else cakeMainGroup.add(mac);
    }

    // Twin rose-gold 3D hearts flanking the "16" numerals on top tier
    for (const side of [-0.31, 0.31]) {
      const topHeart = new THREE.Mesh(sideHeartGeo, roseGoldMat);
      topHeart.scale.setScalar(0.82);
      topHeart.position.set(side, 2.34, -0.05);
      cakeMainGroup.add(topHeart);
    }

    // Luxury Topper Plaque ("Happy Birthday to My Wife")
    const plaqueTex = track(createTopperPlaqueTexture(recipientName));
    plaqueTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const plaqueFrameGeo = track(new THREE.BoxGeometry(0.92, 0.45, 0.032));
    const plaqueFaceMat = track(
      new THREE.MeshStandardMaterial({
        map: plaqueTex,
        roughness: 0.26,
        metalness: 0.08,
      })
    );
    const plaqueMesh = new THREE.Mesh(plaqueFrameGeo, [
      roseGoldMat,
      roseGoldMat,
      roseGoldMat,
      roseGoldMat,
      plaqueFaceMat,
      plaqueFaceMat,
    ]);
    plaqueMesh.position.set(0, 2.58, -0.34);
    plaqueMesh.castShadow = true;
    cakeMainGroup.add(plaqueMesh);

    const postGeo = track(new THREE.CylinderGeometry(0.015, 0.015, 0.26, 10));
    const postLeft = new THREE.Mesh(postGeo, roseGoldMat);
    postLeft.position.set(-0.22, 2.32, -0.34);
    const postRight = new THREE.Mesh(postGeo, roseGoldMat);
    postRight.position.set(0.22, 2.32, -0.34);
    cakeMainGroup.add(postLeft, postRight);

    // 4. Rose-Gold Cake Knife (Initially Resting Beside Cake on Table!)
    const knifeGroup = new THREE.Group();
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, 0);
    bladeShape.lineTo(0.88, 0.02);
    bladeShape.quadraticCurveTo(0.98, 0.08, 0.86, 0.14);
    bladeShape.lineTo(0, 0.13);
    bladeShape.closePath();

    const bladeGeo = track(
      new THREE.ExtrudeGeometry(bladeShape, {
        depth: 0.016,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.004,
        bevelSegments: 2,
      })
    );
    const bladeMat = track(
      new THREE.MeshStandardMaterial({
        color: '#F5E4DE',
        roughness: 0.12,
        metalness: 0.96,
      })
    );
    const bladeMesh = new THREE.Mesh(bladeGeo, bladeMat);
    bladeMesh.position.set(-0.92, -0.06, -0.008);
    bladeMesh.castShadow = true;
    knifeGroup.add(bladeMesh);

    const handleMesh = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.038, 0.046, 0.46, 16)),
      porcelainMat
    );
    handleMesh.rotation.z = Math.PI / 2;
    handleMesh.position.set(0.22, 0.01, 0);
    handleMesh.castShadow = true;
    knifeGroup.add(handleMesh);

    const bolster = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 16)),
      roseGoldMat
    );
    bolster.rotation.z = Math.PI / 2;
    bolster.position.set(0.0, 0.01, 0);
    knifeGroup.add(bolster);

    const knifeHitTargets: THREE.Object3D[] = [];
    const knifeHitBox = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.5, 0.35, 0.45)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    knifeHitBox.position.set(-0.22, 0.04, 0);
    knifeHitBox.userData.action = 'knife';
    knifeGroup.add(knifeHitBox);
    knifeHitTargets.push(knifeHitBox);

    // Resting position right beside cake
    knifeGroup.position.set(1.92, 0.1, 0.5);
    knifeGroup.rotation.set(0.08, Math.PI / 2 + 0.15, 0);
    rootGroup.add(knifeGroup);

    // Cake Front Slice Raycast Hit Box (for cutting once knife is in hand)
    const sliceHitTargets: THREE.Object3D[] = [];
    const cakeCutHitBox = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.4, 1.8, 1.4)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    cakeCutHitBox.position.set(0, 1.4, 0.72);
    cakeCutHitBox.userData.action = 'cut';
    rootGroup.add(cakeCutHitBox);
    sliceHitTargets.push(cakeCutHitBox);

    // 5. Glowing "16" Numeral Candles + Surrounding Birthday Candles (16 flames total)
    const candleTex = track(createStripedCandleTexture());
    candleTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const candleMat = track(
      new THREE.MeshStandardMaterial({
        map: candleTex,
        roughness: 0.42,
        metalness: 0.02,
      })
    );
    const num16Mat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#C81E4A',
        roughness: 0.25,
        metalness: 0.12,
        clearcoat: 0.75,
      })
    );
    const wickMat = track(
      new THREE.MeshStandardMaterial({ color: '#2B0814', roughness: 0.9 })
    );
    const outerFlameMat = track(
      new THREE.MeshBasicMaterial({ color: '#FF9800', transparent: true, opacity: 0.95 })
    );
    const innerFlameMat = track(new THREE.MeshBasicMaterial({ color: '#FFF8D6' }));
    const glowTex = track(createGlowTexture());

    const candleHitTargets: THREE.Mesh[] = [];
    const candleRefs: Array<{
      outerFlame: THREE.Mesh;
      innerFlame: THREE.Mesh;
      glowSprite: THREE.Sprite;
      smokeRing: THREE.Mesh;
      smokeBaseY: number;
      smokeProgress: number;
      wasLit: boolean;
    }> = [];

    const candleGeo = track(new THREE.CylinderGeometry(0.028, 0.028, 0.32, 14));
    const wickGeo = track(new THREE.CylinderGeometry(0.006, 0.006, 0.05, 8));
    const flameGeo = track(new THREE.ConeGeometry(0.032, 0.11, 12));
    const innerFlameGeo = track(new THREE.ConeGeometry(0.017, 0.065, 10));
    const hitGeo = track(new THREE.CylinderGeometry(0.11, 0.11, 0.62, 8));
    const hitMat = track(new THREE.MeshBasicMaterial({ visible: false }));
    const smokeGeo = track(new THREE.TorusGeometry(0.028, 0.008, 8, 16));

    const attachFlameAssembly = (
      parent: THREE.Group,
      topY: number,
      idx: number,
      scaleFactor = 1
    ) => {
      const wick = new THREE.Mesh(wickGeo, wickMat);
      wick.position.y = topY + 0.02;
      parent.add(wick);

      const outerFlame = new THREE.Mesh(flameGeo, outerFlameMat);
      outerFlame.position.y = topY + 0.088;
      outerFlame.scale.setScalar(scaleFactor);
      parent.add(outerFlame);

      const innerFlame = new THREE.Mesh(innerFlameGeo, innerFlameMat);
      innerFlame.position.y = topY + 0.072;
      innerFlame.scale.setScalar(scaleFactor);
      parent.add(innerFlame);

      const glowMat = track(
        new THREE.SpriteMaterial({
          map: glowTex,
          blending: THREE.AdditiveBlending,
          transparent: true,
          depthWrite: false,
          opacity: 0.92,
        })
      );
      const glowSprite = new THREE.Sprite(glowMat);
      glowSprite.position.y = topY + 0.088;
      glowSprite.scale.set(0.32 * scaleFactor, 0.32 * scaleFactor, 0.32 * scaleFactor);
      parent.add(glowSprite);

      const smokeMat = track(
        new THREE.MeshBasicMaterial({
          color: '#E6C4BA',
          transparent: true,
          opacity: 0,
        })
      );
      const smokeRing = new THREE.Mesh(smokeGeo, smokeMat);
      smokeRing.rotation.x = Math.PI / 2;
      smokeRing.position.y = topY + 0.06;
      parent.add(smokeRing);

      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.y = topY * 0.65;
      hitMesh.userData.candleIndex = idx;
      parent.add(hitMesh);
      candleHitTargets.push(hitMesh);

      candleRefs.push({
        outerFlame,
        innerFlame,
        glowSprite,
        smokeRing,
        smokeBaseY: topY + 0.06,
        smokeProgress: 1,
        wasLit: true,
      });
    };

    // Index 0..7: 8 Striped Birthday Candles circling the Top Tier
    const topCandleAngles = [-2.15, -1.68, -1.2, -0.68, 0.68, 1.2, 1.68, 2.15];
    topCandleAngles.forEach((angle, idx) => {
      const cx = Math.sin(angle) * 0.44;
      const cz = Math.cos(angle) * 0.42;
      const candleGroup = new THREE.Group();
      candleGroup.position.set(cx, 2.26, cz);

      const wax = new THREE.Mesh(candleGeo, candleMat);
      wax.position.y = 0.16;
      wax.castShadow = true;
      candleGroup.add(wax);

      const holder = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.038, 0.038, 0.022, 12)),
        roseGoldMat
      );
      holder.position.y = 0.01;
      candleGroup.add(holder);

      attachFlameAssembly(candleGroup, 0.32, idx, 0.92);
      cakeMainGroup.add(candleGroup);
    });

    // Index 8..13: 6 Striped Birthday Candles decorating the Middle Tier Shoulder
    const midCandleAngles = [-2.35, -1.55, -0.78, 0.78, 1.55, 2.35];
    midCandleAngles.forEach((angle, idx) => {
      const cx = Math.sin(angle) * 0.78;
      const cz = Math.cos(angle) * 0.78;
      const candleGroup = new THREE.Group();
      candleGroup.position.set(cx, 1.82, cz);

      const wax = new THREE.Mesh(candleGeo, candleMat);
      wax.position.y = 0.16;
      wax.castShadow = true;
      candleGroup.add(wax);

      const holder = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.038, 0.038, 0.022, 12)),
        roseGoldMat
      );
      holder.position.y = 0.01;
      candleGroup.add(holder);

      attachFlameAssembly(candleGroup, 0.32, 8 + idx, 0.92);
      cakeMainGroup.add(candleGroup);
    });

    // Index 14 & 15: Sculpted "16" Birthday Numeral Candles prominently on center top tier!
    const oneGeo = track(
      new THREE.ExtrudeGeometry(createDigitOneShape(), {
        depth: 0.048,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 2,
      })
    );
    oneGeo.translate(0, 0, -0.024);

    const sixGeo = track(
      new THREE.ExtrudeGeometry(createDigitSixShape(), {
        depth: 0.048,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 2,
      })
    );
    sixGeo.translate(0, 0, -0.024);

    const oneGroup = new THREE.Group();
    oneGroup.position.set(-0.13, 2.26, -0.05);
    const oneMesh = new THREE.Mesh(oneGeo, num16Mat);
    oneMesh.position.y = 0.06;
    oneMesh.castShadow = true;
    oneGroup.add(oneMesh);
    const oneStem = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.022, 0.026, 0.07, 12)),
      roseGoldMat
    );
    oneStem.position.y = 0.035;
    oneGroup.add(oneStem);
    attachFlameAssembly(oneGroup, 0.41, 14, 1.15);
    cakeMainGroup.add(oneGroup);

    const sixGroup = new THREE.Group();
    sixGroup.position.set(0.13, 2.26, -0.05);
    const sixMesh = new THREE.Mesh(sixGeo, num16Mat);
    sixMesh.position.y = 0.06;
    sixMesh.castShadow = true;
    sixGroup.add(sixMesh);
    const sixStem = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.022, 0.026, 0.07, 12)),
      roseGoldMat
    );
    sixStem.position.y = 0.035;
    sixGroup.add(sixStem);
    attachFlameAssembly(sixGroup, 0.405, 15, 1.15);
    cakeMainGroup.add(sixGroup);

    // 6. Swirling Rose-Gold Starlight
    const starGeo = track(new THREE.OctahedronGeometry(0.032, 0));
    const starMat = track(new THREE.MeshBasicMaterial({ color: '#FFD6A5' }));
    const starCount = 34;
    const starInstanced = new THREE.InstancedMesh(starGeo, starMat, starCount);
    starInstanced.frustumCulled = false;
    const starData = Array.from({ length: starCount }, (_, i) => ({
      radius: 1.7 + (i % 6) * 0.26,
      speed: 0.24 + (i % 4) * 0.07,
      angle: (i / starCount) * Math.PI * 2,
      yBase: 0.45 + (i % 7) * 0.36,
      phase: i * 0.65,
    }));
    scene.add(starInstanced);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      const dy = e.clientY - downY;

      // Support downward swipe to slice when knife is in hand!
      if (knifePickedRef.current && !cutRef.current && dy > 38 && dist < 240) {
        onSliceRef.current();
        return;
      }

      if (dist > 10) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      // 1. Check candle click
      const candleHits = raycaster.intersectObjects(candleHitTargets, false);
      if (candleHits.length > 0) {
        const idx = candleHits[0].object.userData.candleIndex as number;
        onToggleRef.current(idx);
        return;
      }

      // 2. Check resting knife click
      if (!knifePickedRef.current) {
        const knifeHits = raycaster.intersectObjects(knifeHitTargets, false);
        if (knifeHits.length > 0) {
          onPickKnifeRef.current();
          return;
        }
      }

      // 3. Check front cake click to cut when knife is in hand
      if (knifePickedRef.current && !cutRef.current) {
        const sliceHits = raycaster.intersectObjects(sliceHitTargets, false);
        if (sliceHits.length > 0) {
          onSliceRef.current();
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let cutTime = 0;
    let cutReported = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Rotate cake initially; stop rotation and glide front to camera when knife picked up!
      controls.autoRotate = !isSoftwareGl && !knifePickedRef.current && !cutRef.current;

      if (camTransitionRef.current) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 5, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetCtrl.x, 5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetCtrl.y, 5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetCtrl.z, 5, delta);
        if (camera.position.distanceTo(_targetCamPos) < 0.04) {
          camTransitionRef.current = false;
        }
      }

      controls.update();

      // Knife & Slice State Machine
      if (cutRef.current) {
        cutTime += delta;
        knifeGroup.visible = cutTime < 2.6;

        if (cutTime < 0.95) {
          const p = Math.min(1, cutTime / 0.95);
          const down = Math.sin(p * Math.PI);
          knifeGroup.position.set(0.42, 2.75 - down * 1.45, 0.95);
          knifeGroup.rotation.set(0, -Math.PI / 2 + SLICE_HALF, -0.22 + down * 0.35);
        } else if (cutTime < 1.9) {
          const p = Math.min(1, (cutTime - 0.95) / 0.95);
          const down = Math.sin(p * Math.PI);
          knifeGroup.position.set(-0.42, 2.75 - down * 1.45, 0.95);
          knifeGroup.rotation.set(0, -Math.PI / 2 - SLICE_HALF, -0.22 + down * 0.35);
        } else if (cutTime < 2.6) {
          const p = (cutTime - 1.9) / 0.7;
          knifeGroup.position.set(-0.42 - p * 0.9, 2.75 + p * 0.8, 0.95);
          knifeGroup.rotation.z = -0.35;
        }

        const sliceTargetZ = cutTime > 1.7 ? 1.68 : 0;
        const sliceTargetY = cutTime > 2.25 ? -0.49 : 0;
        cakeSliceGroup.position.z = THREE.MathUtils.damp(
          cakeSliceGroup.position.z,
          sliceTargetZ,
          4.2,
          delta
        );
        cakeSliceGroup.position.y = THREE.MathUtils.damp(
          cakeSliceGroup.position.y,
          sliceTargetY,
          4.2,
          delta
        );

        if (cutTime >= 2.85 && !cutReported) {
          cutReported = true;
          onCutCompleteRef.current?.();
        }
      } else if (knifePickedRef.current) {
        // Knife poised gracefully in front above cake ready to slice!
        cutTime = 0;
        cutReported = false;
        knifeGroup.visible = true;
        const hoverY = 2.78 + Math.sin(elapsed * 2.6) * 0.05;
        knifeGroup.position.x = THREE.MathUtils.damp(knifeGroup.position.x, 0.38, 6, delta);
        knifeGroup.position.y = THREE.MathUtils.damp(knifeGroup.position.y, hoverY, 6, delta);
        knifeGroup.position.z = THREE.MathUtils.damp(knifeGroup.position.z, 1.05, 6, delta);
        knifeGroup.rotation.x = THREE.MathUtils.damp(knifeGroup.rotation.x, 0, 6, delta);
        knifeGroup.rotation.y = THREE.MathUtils.damp(
          knifeGroup.rotation.y,
          -Math.PI / 2 + SLICE_HALF,
          6,
          delta
        );
        knifeGroup.rotation.z = THREE.MathUtils.damp(knifeGroup.rotation.z, -0.18, 6, delta);

        cakeSliceGroup.position.z = THREE.MathUtils.damp(cakeSliceGroup.position.z, 0, 7, delta);
        cakeSliceGroup.position.y = THREE.MathUtils.damp(cakeSliceGroup.position.y, 0, 7, delta);
      } else {
        // Resting peacefully beside the cake
        cutTime = 0;
        cutReported = false;
        knifeGroup.visible = true;
        knifeGroup.position.x = THREE.MathUtils.damp(knifeGroup.position.x, 1.92, 6, delta);
        knifeGroup.position.y = THREE.MathUtils.damp(knifeGroup.position.y, 0.1, 6, delta);
        knifeGroup.position.z = THREE.MathUtils.damp(knifeGroup.position.z, 0.5, 6, delta);
        knifeGroup.rotation.x = THREE.MathUtils.damp(knifeGroup.rotation.x, 0.08, 6, delta);
        knifeGroup.rotation.y = THREE.MathUtils.damp(
          knifeGroup.rotation.y,
          Math.PI / 2 + 0.15,
          6,
          delta
        );
        knifeGroup.rotation.z = THREE.MathUtils.damp(knifeGroup.rotation.z, 0, 6, delta);

        cakeSliceGroup.position.z = THREE.MathUtils.damp(cakeSliceGroup.position.z, 0, 7, delta);
        cakeSliceGroup.position.y = THREE.MathUtils.damp(cakeSliceGroup.position.y, 0, 7, delta);
      }

      const currentLit = litRef.current;
      let litTotal = 0;
      candleRefs.forEach((c, idx) => {
        const isLit = currentLit[idx] ?? false;
        if (isLit) litTotal++;

        if (c.wasLit && !isLit) {
          c.smokeProgress = 0;
        }
        c.wasLit = isLit;

        c.outerFlame.visible = isLit;
        c.innerFlame.visible = isLit;
        c.glowSprite.visible = isLit;

        if (isLit) {
          const flicker = 1 + Math.sin(elapsed * 13 + idx * 1.9) * 0.14;
          const sway = Math.sin(elapsed * 8 + idx * 2.3) * 0.08;
          c.outerFlame.scale.set(0.95, flicker, 0.95);
          c.outerFlame.rotation.z = sway;
          c.innerFlame.scale.set(0.95, flicker * 0.96, 0.95);
          c.glowSprite.material.opacity = 0.74 + Math.sin(elapsed * 11 + idx) * 0.16;
        }

        if (c.smokeProgress < 1) {
          c.smokeProgress = Math.min(1, c.smokeProgress + delta * 0.85);
          c.smokeRing.visible = true;
          c.smokeRing.position.y = c.smokeBaseY + c.smokeProgress * 0.45;
          const s = 1 + c.smokeProgress * 1.9;
          c.smokeRing.scale.set(s, s, s);
          (c.smokeRing.material as THREE.MeshBasicMaterial).opacity =
            (1 - c.smokeProgress) * 0.55;
        } else {
          c.smokeRing.visible = false;
        }
      });

      const targetIntensity =
        litTotal > 0 ? 0.18 * litTotal + Math.sin(elapsed * 12) * 0.2 : 0.28;
      candleLight.intensity = THREE.MathUtils.damp(
        candleLight.intensity,
        targetIntensity,
        8,
        delta
      );

      starData.forEach((st, i) => {
        const a = st.angle + elapsed * st.speed;
        _dummy.position.set(
          Math.cos(a) * st.radius,
          st.yBase + Math.sin(elapsed * 1.6 + st.phase) * 0.14,
          Math.sin(a) * st.radius
        );
        const pulse = 0.75 + Math.sin(elapsed * 3 + st.phase) * 0.35;
        _dummy.scale.setScalar(pulse);
        _dummy.rotation.y = elapsed + st.phase;
        _dummy.updateMatrix();
        starInstanced.setMatrixAt(i, _dummy.matrix);
      });
      starInstanced.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = window.requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [recipientName]);

  if (webglFailed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#270813] text-[#FCE7EF] p-6 text-center">
        <p className="font-display text-3xl font-semibold">
          Happy Birthday to My {recipientName} (16)
        </p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
      aria-label="Interactive 3D birthday cake with 16 candles, side knife, and cake cutting"
    />
  );
}
