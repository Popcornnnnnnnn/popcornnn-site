/**
 * Daylight Studio 3D iPhone Plate (for Plate 03 · Phone 3D UI Studio)
 * - Clean neutral studio softbox PMREM lighting (zero neon, zero additive glow)
 * - Real soft floor contact shadow
 * - Bright live high-DPI Elastic Tray UI screen texture over the iPhone display
 * - Smooth damped drag-to-tilt + gentle pointer parallax
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function createSoftContactShadow(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(10, 10, 12, 0.24)');
  grad.addColorStop(0.45, 'rgba(10, 10, 12, 0.1)');
  grad.addColorStop(1, 'rgba(10, 10, 12, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createPhoneScreenTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 1108;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Clip screen canvas to realistic rounded iPhone display corners (transparent outside)
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, 72);
  ctx.clip();

  // Crisp bright editorial light-mode phone UI wallpaper
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#f7f6f2');
  bg.addColorStop(0.55, '#ecebe6');
  bg.addColorStop(1, '#e1dfd9');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural signal-orange orb accent
  const orb = ctx.createRadialGradient(w * 0.72, h * 0.3, 12, w * 0.72, h * 0.3, 195);
  orb.addColorStop(0, 'rgba(255, 68, 0, 0.92)');
  orb.addColorStop(0.68, 'rgba(255, 68, 0, 0.85)');
  orb.addColorStop(0.7, 'rgba(255, 68, 0, 0)');
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, w, h);

  // Dynamic Island pill
  ctx.fillStyle = '#0d0d0e';
  ctx.beginPath();
  ctx.roundRect(w / 2 - 66, 28, 132, 34, 17);
  ctx.fill();

  // Status bar time
  ctx.fillStyle = '#111112';
  ctx.font = '600 24px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
  ctx.fillText('9:41', 42, 54);

  // Clean app title
  ctx.fillStyle = '#111112';
  ctx.font = '600 44px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
  ctx.fillText('Elastic Tray', 42, 168);

  ctx.fillStyle = '#555555';
  ctx.font = '500 22px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('120 HZ · RAPIER 3D', 42, 206);

  // Stacked tactile Swiss UI cards inside the screen
  const drawCard = (y: number, title: string, value: string, accent = false) => {
    ctx.fillStyle = accent ? '#111112' : '#ffffff';
    ctx.beginPath();
    ctx.roundRect(36, y, w - 72, 146, 26);
    ctx.fill();

    ctx.fillStyle = accent ? 'rgba(255,255,255,0.58)' : '#7a7a7a';
    ctx.font = '500 18px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(title, 64, y + 48);

    ctx.fillStyle = accent ? '#ffffff' : '#111112';
    ctx.font = '600 38px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
    ctx.fillText(value, 64, y + 106);
  };

  drawCard(470, 'GRAVITY VECTOR', '6DoF ARKit', false);
  drawCard(638, 'PAIRING', 'WebRTC QR', false);
  drawCard(806, 'PHYSICS ENGINE', 'Rapier WASM', true);

  // Bottom elastic dock pill
  ctx.fillStyle = '#111112';
  ctx.beginPath();
  ctx.roundRect(w / 2 - 76, h - 42, 152, 8, 4);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function initPhonePlate3D(): void {
  const canvas = document.getElementById('phone3d-plate-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;

  const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();

  // Pure neutral daylight softbox IBL (zero neon colors)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.9;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 30);
  camera.position.set(0, 0.1, 5.95);

  // Studio 3-point softbox lighting so both front screen & rear titanium cameras gleam cleanly on 360° spin
  const keyLight = new THREE.DirectionalLight(0xfffdf8, 1.85);
  keyLight.position.set(3.5, 5.5, 4.5);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xf3f5f8, 0.85);
  fillLight.position.set(-4, 2, 3);
  scene.add(fillLight);

  const rearRimLight = new THREE.DirectionalLight(0xffffff, 1.35);
  rearRimLight.position.set(-2.5, 3.8, -5.0);
  scene.add(rearRimLight);

  // Soft floor contact shadow plane
  const shadowMat = new THREE.MeshBasicMaterial({
    map: createSoftContactShadow(),
    transparent: true,
    depthWrite: false,
  });
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.2), shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(0, -1.16, 0);
  scene.add(shadowPlane);

  const pivot = new THREE.Group();
  pivot.position.y = 0.08;
  scene.add(pivot);

  const screenTex = createPhoneScreenTexture();

  const draco = new DRACOLoader();
  draco.setDecoderPath('/draco/');
  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);

  loader.load(
    '/models/iphone-17-pro.glb',
    (gltf) => {
      const root = gltf.scene;
      const box = new THREE.Box3().setFromObject(root);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = 2.02 / maxDim;

      root.scale.setScalar(scale);
      root.position.sub(center.multiplyScalar(scale));

      // Attach a bright live UI screen plane fitted accurately inside the front display bezel
      const scaledSize = size.clone().multiplyScalar(scale);
      const screenW = scaledSize.x * 0.885;
      const screenH = scaledSize.y * 0.935;
      const screenZ = scaledSize.z * 0.5 + 0.004;

      const screenMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(screenW, screenH),
        new THREE.MeshPhysicalMaterial({
          map: screenTex,
          transparent: true,
          alphaTest: 0.02,
          roughness: 0.14,
          metalness: 0.0,
          clearcoat: 1.0,
          clearcoatRoughness: 0.08,
        }),
      );
      screenMesh.position.set(0, 0, screenZ);

      pivot.add(root);
      pivot.add(screenMesh);
      pivot.rotation.set(-0.06, -0.26, 0.03);
      renderOnce();
    },
    undefined,
    () => {
      /* graceful silent fallback if model fails */
    },
  );

  // Full 360° free model inspection with smooth flick inertia (never snaps back on hover)
  const DEFAULT_Y = -0.26;
  const DEFAULT_X = -0.06;
  let targetRotY = DEFAULT_Y;
  let targetRotX = DEFAULT_X;
  let rotY = DEFAULT_Y;
  let rotX = DEFAULT_X;
  let velY = 0;
  let velX = 0;
  let dragging = false;
  let userHasInteracted = false;
  let lastX = 0;
  let lastY = 0;
  let visible = true;

  canvas.style.touchAction = 'none';

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    userHasInteracted = true;
    velY = 0;
    velX = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    e.stopPropagation();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    const stepY = dx * 0.012;
    const stepX = dy * 0.009;
    targetRotY += stepY;
    targetRotX = Math.max(-1.15, Math.min(1.15, targetRotX + stepX));
    velY = stepY * 0.72;
    velX = stepX * 0.55;
  });

  const endDrag = () => {
    dragging = false;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  const resetView = () => {
    velY = 0;
    velX = 0;
    userHasInteracted = false;
    // Normalize targetRotY to nearest equivalent angle so reset takes the shortest path
    const turns = Math.round((rotY - DEFAULT_Y) / (Math.PI * 2));
    targetRotY = DEFAULT_Y + turns * Math.PI * 2;
    targetRotX = DEFAULT_X;
  };

  canvas.addEventListener('dblclick', resetView);
  document.querySelector('[data-phone3d-reset]')?.addEventListener('click', resetView);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
    renderOnce();
  };

  const renderOnce = () => {
    renderer.render(scene, camera);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries.some((e) => e.isIntersecting);
    },
    { threshold: 0.05 },
  );
  io.observe(canvas);

  resize();

  if (isReduced) {
    renderOnce();
    return;
  }

  let t = 0;
  const animate = () => {
    window.requestAnimationFrame(animate);
    if (!visible) return;
    t += 0.012;

    if (!dragging) {
      if (Math.abs(velY) > 0.0004 || Math.abs(velX) > 0.0004) {
        targetRotY += velY;
        targetRotX = Math.max(-1.15, Math.min(1.15, targetRotX + velX));
        velY *= 0.94;
        velX *= 0.9;
      } else if (!userHasInteracted) {
        // Gentle slow studio showcase rotation before user grabs it
        targetRotY += 0.0032;
      }
    }

    rotY += (targetRotY - rotY) * (dragging ? 0.28 : 0.12);
    rotX += (targetRotX - rotX) * (dragging ? 0.28 : 0.12);
    pivot.rotation.y = rotY;
    pivot.rotation.x = rotX;
    pivot.position.y = 0.08 + Math.sin(t) * 0.032;
    const s = 1 - (pivot.position.y - 0.08) * 0.45;
    shadowPlane.scale.set(s, s, 1);
    renderer.render(scene, camera);
  };
  animate();
}
