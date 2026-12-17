/**
 * Daylight Studio 3D AirPods Max Plate (for Plate 03 · Earprint)
 * - Clean neutral studio softbox PMREM lighting (zero neon, zero additive glow)
 * - Baked soft floor contact shadow that scales inversely with idle float
 * - Full 360° free inertia drag with graceful idle showcase spin
 * - Frame loop actually cancelled via IntersectionObserver when off-screen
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
  const grad = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(10, 10, 12, 0.26)');
  grad.addColorStop(0.45, 'rgba(10, 10, 12, 0.11)');
  grad.addColorStop(1, 'rgba(10, 10, 12, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function tuneAirpodsMaterials(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of materials) {
      const std = mat as THREE.MeshStandardMaterial;
      if (!std || !std.isMeshStandardMaterial) continue;
      if (std.metalness > 0.5) {
        if (std.roughnessMap) {
          std.roughness = Math.min(std.roughness, 0.75);
        } else if (std.roughness > 0.45) {
          std.roughness = std.map ? 0.4 : 0.3;
        }
        std.envMapIntensity = 1.3;
        std.needsUpdate = true;
      } else if (std.metalness > 0.25 && std.roughness > 0.6) {
        std.roughness = std.roughnessMap ? Math.min(std.roughness, 0.8) : 0.58;
        std.envMapIntensity = 1.15;
        std.needsUpdate = true;
      }
    }
  });
}

export function initEarprintPlate3D(): void {
  const canvas = document.getElementById('earprint-3d-canvas') as HTMLCanvasElement | null;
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
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();

  // Pure neutral daylight softbox IBL (zero neon colors)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.95;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 30);
  camera.position.set(0, 0.06, 5.95);

  // Neutral studio 3-point softbox lighting so front and rear both catch clean white highlights
  const keyLight = new THREE.DirectionalLight(0xfffdf8, 1.9);
  keyLight.position.set(3.6, 5.2, 4.8);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xf3f5f8, 0.9);
  fillLight.position.set(-4.2, 2.0, 3.4);
  scene.add(fillLight);

  const rearRimLight = new THREE.DirectionalLight(0xffffff, 1.45);
  rearRimLight.position.set(-2.6, 3.6, -5.2);
  scene.add(rearRimLight);

  // Baked soft floor contact shadow plane
  const shadowMat = new THREE.MeshBasicMaterial({
    map: createSoftContactShadow(),
    transparent: true,
    depthWrite: false,
  });
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 1.35), shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(0, -1.0, 0);
  scene.add(shadowPlane);

  const PIVOT_BASE_Y = 0.06;
  const FLOAT_AMPLITUDE = 0.03;
  const pivot = new THREE.Group();
  pivot.position.y = PIVOT_BASE_Y;
  scene.add(pivot);

  const draco = new DRACOLoader();
  draco.setDecoderPath('/draco/');
  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);

  loader.load(
    '/models/airpods-max.glb',
    (gltf) => {
      const root = gltf.scene;
      tuneAirpodsMaterials(root);

      const box = new THREE.Box3().setFromObject(root);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());

      // Fit the AirPods Max to roughly 62% of the viewport height with clean centering
      const visibleHeight =
        2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
      const targetHeight = visibleHeight * 0.62;
      const scale = targetHeight / (size.y || 1);

      root.scale.setScalar(scale);
      root.position.sub(center.multiplyScalar(scale));

      shadowPlane.position.y = PIVOT_BASE_Y - targetHeight * 0.5 - 0.14;

      pivot.add(root);
      renderOnce();
    },
    undefined,
    () => {
      /* graceful silent fallback if model fails */
    },
  );

  // Full 360° free model inspection with smooth flick inertia (never snaps back on hover)
  const DEFAULT_Y = -0.32;
  const DEFAULT_X = -0.05;
  const MIN_X = -1.0;
  const MAX_X = 1.0;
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
  let visible = false;
  let rafId = 0;
  let t = 0;

  const applyPose = (phase: number) => {
    pivot.rotation.y = rotY;
    pivot.rotation.x = rotX;
    pivot.position.y = PIVOT_BASE_Y + Math.sin(phase) * FLOAT_AMPLITUDE;
    const s = 1 - (pivot.position.y - PIVOT_BASE_Y) * 0.45;
    shadowPlane.scale.set(s, s, 1);
  };

  const renderOnce = () => {
    applyPose(isReduced ? 0 : t);
    renderer.render(scene, camera);
  };

  canvas.style.touchAction = 'none';

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    userHasInteracted = true;
    velY = 0;
    velX = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    startLoop();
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
    targetRotX = Math.max(MIN_X, Math.min(MAX_X, targetRotX + stepX));
    velY = stepY * 0.72;
    velX = stepX * 0.55;
    if (isReduced) {
      rotY = targetRotY;
      rotX = targetRotX;
      renderOnce();
    }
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
    if (isReduced) {
      rotY = targetRotY;
      rotX = targetRotX;
      renderOnce();
    }
  };

  canvas.addEventListener('dblclick', resetView);
  document.querySelector('[data-earprint-reset]')?.addEventListener('click', resetView);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
    renderOnce();
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const animate = () => {
    rafId = 0;
    if (!visible || isReduced) return;
    t += 0.012;

    if (!dragging) {
      if (Math.abs(velY) > 0.0004 || Math.abs(velX) > 0.0004) {
        targetRotY += velY;
        targetRotX = Math.max(MIN_X, Math.min(MAX_X, targetRotX + velX));
        velY *= 0.94;
        velX *= 0.9;
      } else if (!userHasInteracted) {
        // Gentle slow studio showcase rotation before user grabs it
        targetRotY += 0.0028;
      }
    }

    rotY += (targetRotY - rotY) * (dragging ? 0.28 : 0.12);
    rotX += (targetRotX - rotX) * (dragging ? 0.28 : 0.12);
    applyPose(t);
    renderer.render(scene, camera);

    if (visible) rafId = window.requestAnimationFrame(animate);
  };

  const startLoop = () => {
    if (isReduced || !visible || rafId !== 0) return;
    rafId = window.requestAnimationFrame(animate);
  };

  const stopLoop = () => {
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) {
        if (isReduced) {
          renderOnce();
        } else {
          startLoop();
        }
      } else {
        stopLoop();
      }
    },
    { rootMargin: '200px', threshold: 0.01 },
  );
  io.observe(canvas);

  resize();
}
