/**
 * Daylight Studio 3D AirPods Max Plate (for Plate 03 · Earprint)
 * - Clean neutral studio softbox PMREM lighting (zero neon, zero additive glow)
 * - Baked soft floor contact shadow that scales inversely with idle float
 * - Full 360° free inertia drag with graceful idle showcase spin
 * - Managed by ContextSlotManager (max 2 active WebGL contexts site-wide)
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  createRoomEnvTexture,
  createStudioRenderer,
  createStudioDrawClock,
  disposeThreeObject,
  getSharedDracoLoader,
  webglSlotManager,
  type WebGLSlotInstance,
} from './webgl-slot-manager';
import { isAnimationFrozen } from './verify-params';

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
  const initialCanvas = document.getElementById('earprint-3d-canvas') as HTMLCanvasElement | null;
  if (!initialCanvas) return;

  const container =
    initialCanvas.closest<HTMLElement>('[data-earprint-plate]') ?? initialCanvas.parentElement;
  if (!container) return;

  const isReduced =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches || isAnimationFrozen();

  // Persistent inspection state preserved across WebGL slot evictions & remounts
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
  let userHasInteracted = false;
  let t = 0;

  let activeResetHandler: (() => void) | null = null;

  const triggerReset = (): void => {
    velY = 0;
    velX = 0;
    userHasInteracted = false;
    const turns = Math.round((rotY - DEFAULT_Y) / (Math.PI * 2));
    targetRotY = DEFAULT_Y + turns * Math.PI * 2;
    targetRotX = DEFAULT_X;
    if (isReduced) {
      rotY = targetRotY;
      rotX = targetRotX;
    }
    activeResetHandler?.();
  };

  document.querySelector('[data-earprint-reset]')?.addEventListener('click', triggerReset);

  const mountEarprintScene = (canvas: HTMLCanvasElement): WebGLSlotInstance | null => {
    const renderer = createStudioRenderer(canvas, 1.08);
    if (!renderer) return null;

    let disposed = false;
    let visible = false;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let rafId = 0;
    const shouldDraw = createStudioDrawClock();

    const scene = new THREE.Scene();

    // Pure neutral daylight softbox IBL (zero neon colors)
    const envTex = createRoomEnvTexture(renderer);
    scene.environment = envTex;
    scene.environmentIntensity = 0.95;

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
    const shadowTex = createSoftContactShadow();
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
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

    const applyPose = (phase: number): void => {
      pivot.rotation.y = rotY;
      pivot.rotation.x = rotX;
      pivot.position.y = PIVOT_BASE_Y + Math.sin(phase) * FLOAT_AMPLITUDE;
      const s = 1 - (pivot.position.y - PIVOT_BASE_Y) * 0.45;
      shadowPlane.scale.set(s, s, 1);
    };

    const renderOnce = (): void => {
      if (disposed) return;
      applyPose(isReduced ? 0 : t);
      renderer.render(scene, camera);
    };

    const stopLoop = (): void => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const animate = (now: number): void => {
      rafId = 0;
      if (disposed || !visible || isReduced) return;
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
      const active = dragging || Math.abs(velY) > 0.0004 || Math.abs(velX) > 0.0004 ||
        Math.abs(targetRotY - rotY) > 0.03 || Math.abs(targetRotX - rotX) > 0.001;
      if (shouldDraw(now, active)) renderOnce();

      if (visible && !disposed) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const startLoop = (): void => {
      if (disposed || isReduced || !visible || rafId !== 0) return;
      rafId = window.requestAnimationFrame(animate);
    };

    const loader = new GLTFLoader();
    loader.setDRACOLoader(getSharedDracoLoader());
    loader.load(
      '/models/airpods-max.glb',
      (gltf) => {
        if (disposed) {
          disposeThreeObject(gltf.scene);
          return;
        }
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
        container.dataset.modelLoaded = 'true';
        renderOnce();
      },
      undefined,
      () => {
        container.dataset.modelLoaded = 'error';
        /* graceful silent fallback if model fails */
      },
    );

    canvas.style.touchAction = 'none';

    const onPointerDown = (e: PointerEvent): void => {
      dragging = true;
      userHasInteracted = true;
      velY = 0;
      velX = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
      startLoop();
      e.stopPropagation();
    };

    const onPointerMove = (e: PointerEvent): void => {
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
    };

    const endDrag = (): void => {
      dragging = false;
    };

    const onDblClick = (): void => {
      triggerReset();
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('dblclick', onDblClick);

    activeResetHandler = () => {
      if (isReduced) {
        renderOnce();
      } else {
        startLoop();
      }
    };

    const resize = (): void => {
      if (disposed) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderOnce();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    return {
      setVisible(nextVisible: boolean) {
        if (disposed) return;
        visible = nextVisible;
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
      dispose() {
        if (disposed) return;
        disposed = true;
        visible = false;
        dragging = false;
        stopLoop();
        ro.disconnect();
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', endDrag);
        canvas.removeEventListener('pointercancel', endDrag);
        canvas.removeEventListener('dblclick', onDblClick);
        activeResetHandler = null;
        shadowTex.dispose();
        scene.environment = null;
        envTex.dispose();
        disposeThreeObject(scene);
        renderer.dispose();
        renderer.forceContextLoss();
      },
    };
  };

  webglSlotManager.register({
    id: 'earprint-plate-3d',
    container,
    getCanvas: () => container.querySelector<HTMLCanvasElement>('#earprint-3d-canvas'),
    mount: mountEarprintScene,
  });
}
