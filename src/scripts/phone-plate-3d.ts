/**
 * Daylight Studio 3D iPhone Plate (for Plate 02 · Phone 3D UI Studio)
 * - Clean neutral studio softbox PMREM lighting (zero neon, zero additive glow)
 * - Real soft floor contact shadow
 * - Three crisp Swiss daylight screen UI presets on the rounded display
 * - Smooth damped 360° free inertia drag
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

function drawDaylightBackground(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#f7f6f2');
  bg.addColorStop(0.55, '#ecebe6');
  bg.addColorStop(1, '#e1dfd9');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
}

function drawScreenChrome(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  // Dynamic Island pill
  ctx.fillStyle = '#0d0d0e';
  ctx.beginPath();
  ctx.roundRect(w / 2 - 66, 28, 132, 34, 17);
  ctx.fill();

  // Status bar time
  ctx.fillStyle = '#111112';
  ctx.font = '600 24px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
  ctx.fillText('9:41', 42, 54);

  // Bottom home indicator pill
  ctx.fillStyle = '#111112';
  ctx.beginPath();
  ctx.roundRect(w / 2 - 76, h - 42, 152, 8, 4);
  ctx.fill();
}

function drawScreenCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  value: string,
  accent = false,
): void {
  ctx.fillStyle = accent ? '#111112' : '#ffffff';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 26);
  ctx.fill();

  const compact = w < 300;
  ctx.fillStyle = accent ? 'rgba(255,255,255,0.58)' : '#7a7a7a';
  ctx.font = `500 ${compact ? 15 : 18}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.fillText(title, x + 28, y + (compact ? 44 : 48));

  ctx.fillStyle = accent ? '#ffffff' : '#111112';
  ctx.font = `600 ${compact ? 30 : 38}px -apple-system, BlinkMacSystemFont, Inter, sans-serif`;
  ctx.fillText(value, x + 28, y + (compact ? 96 : 106));
}

function drawElasticTray(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, 72);
  ctx.clip();

  drawDaylightBackground(ctx, w, h);

  // Subtle architectural signal-orange orb accent
  const orb = ctx.createRadialGradient(w * 0.72, h * 0.3, 12, w * 0.72, h * 0.3, 195);
  orb.addColorStop(0, 'rgba(255, 68, 0, 0.92)');
  orb.addColorStop(0.68, 'rgba(255, 68, 0, 0.85)');
  orb.addColorStop(0.7, 'rgba(255, 68, 0, 0)');
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#111112';
  ctx.font = '600 44px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
  ctx.fillText('Elastic Tray', 42, 168);

  ctx.fillStyle = '#555555';
  ctx.font = '500 22px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('120 HZ · RAPIER 3D', 42, 206);

  drawScreenCard(ctx, 36, 470, w - 72, 146, 'GRAVITY VECTOR', '6DoF ARKit', false);
  drawScreenCard(ctx, 36, 638, w - 72, 146, 'PAIRING', 'WebRTC QR', false);
  drawScreenCard(ctx, 36, 806, w - 72, 146, 'PHYSICS ENGINE', 'Rapier WASM', true);

  drawScreenChrome(ctx, w, h);
  ctx.restore();
}

function drawSpatialGrid(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, 72);
  ctx.clip();

  drawDaylightBackground(ctx, w, h);

  ctx.fillStyle = '#111112';
  ctx.font = '600 44px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
  ctx.fillText('Spatial Grid', 42, 168);

  ctx.fillStyle = '#555555';
  ctx.font = '500 22px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('6DOF · ARKIT TRACKING', 42, 206);

  ctx.fillStyle = '#ff4400';
  ctx.beginPath();
  ctx.arc(w - 64, 150, 13, 0, Math.PI * 2);
  ctx.fill();

  // Grid panel
  const px = 36;
  const py = 260;
  const pw = w - 72;
  const ph = 360;
  const cx = px + pw / 2;
  const cy = py + ph / 2;

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 26);
  ctx.fill();
  ctx.strokeStyle = 'rgba(17, 17, 18, 0.09)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 26);
  ctx.clip();

  ctx.strokeStyle = 'rgba(17, 17, 18, 0.08)';
  ctx.lineWidth = 1.5;
  for (let x = px + 44; x < px + pw; x += 44) {
    ctx.beginPath();
    ctx.moveTo(x, py);
    ctx.lineTo(x, py + ph);
    ctx.stroke();
  }
  for (let y = py + 40; y < py + ph; y += 44) {
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px + pw, y);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(255, 68, 0, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, py);
  ctx.lineTo(cx, py + ph);
  ctx.moveTo(px, cy);
  ctx.lineTo(px + pw, cy);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 68, 0, 0.18)';
  ctx.lineWidth = 2;
  for (const r of [58, 82]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = '#ff4400';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 36, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ff4400';
  ctx.beginPath();
  ctx.arc(cx, cy, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#7a7a7a';
  ctx.font = '500 16px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('X +0.02', px + 22, py + ph - 20);
  ctx.fillText('Z -0.14', px + pw - 102, py + ph - 20);
  ctx.restore();

  drawScreenCard(ctx, 36, 646, 212, 140, 'YAW', '+24.8°', false);
  drawScreenCard(ctx, 264, 646, 212, 140, 'PITCH', '-4.2°', true);
  drawScreenCard(ctx, 36, 812, w - 72, 146, 'ANCHORS', '12 · LOCKED', false);

  drawScreenChrome(ctx, w, h);
  ctx.restore();
}

function drawSwissChronograph(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, 72);
  ctx.clip();

  drawDaylightBackground(ctx, w, h);

  ctx.fillStyle = '#111112';
  ctx.font = '600 44px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
  ctx.fillText('Chronograph', 42, 168);

  ctx.fillStyle = '#555555';
  ctx.font = '500 22px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('SWISS · 120 HZ', 42, 206);

  // Chronograph dial
  const cx = w / 2;
  const cy = 470;
  const r = 164;

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#111112';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(17, 17, 18, 0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 18, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const major = i % 5 === 0;
    const inner = r - (major ? 40 : 28);
    const outer = r - 20;
    ctx.strokeStyle = i === 0 && major ? '#ff4400' : major ? '#111112' : 'rgba(17, 17, 18, 0.4)';
    ctx.lineWidth = major ? 5 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    ctx.stroke();
  }

  // Secondary hand
  const subAngle = -Math.PI * 0.72;
  ctx.strokeStyle = '#111112';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(subAngle) * (r - 78), cy + Math.sin(subAngle) * (r - 78));
  ctx.stroke();

  // Signal-orange sweep hand (42.18 s)
  const sweepAngle = (42.18 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#ff4400';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - Math.cos(sweepAngle) * 28, cy - Math.sin(sweepAngle) * 28);
  ctx.lineTo(cx + Math.cos(sweepAngle) * (r - 40), cy + Math.sin(sweepAngle) * (r - 40));
  ctx.stroke();
  ctx.lineCap = 'butt';

  ctx.fillStyle = '#111112';
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff4400';
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7a7a7a';
  ctx.font = '500 18px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('ELAPSED · LAP 03', cx, 704);

  ctx.fillStyle = '#111112';
  ctx.font = '600 60px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('00:42.18', cx, 772);
  ctx.textAlign = 'start';

  drawScreenCard(ctx, 36, 812, 212, 146, 'LAP', '03', false);
  drawScreenCard(ctx, 264, 812, 212, 146, 'SPLIT', '12.4s', true);

  drawScreenChrome(ctx, w, h);
  ctx.restore();
}

interface ScreenPreset {
  id: string;
  label: string;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
}

const SCREEN_PRESETS: readonly ScreenPreset[] = [
  { id: 'elastic-tray', label: 'Elastic Tray', draw: drawElasticTray },
  { id: 'spatial-grid', label: '6DoF Spatial Grid', draw: drawSpatialGrid },
  { id: 'swiss-chronograph', label: 'Swiss Chronograph', draw: drawSwissChronograph },
];

function createPhoneScreenTexture(initialPreset: number): {
  texture: THREE.CanvasTexture;
  setPreset: (index: number) => number;
} {
  const w = 512;
  const h = 1108;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const setPreset = (index: number): number => {
    const normalized =
      ((index % SCREEN_PRESETS.length) + SCREEN_PRESETS.length) % SCREEN_PRESETS.length;
    ctx.clearRect(0, 0, w, h);
    SCREEN_PRESETS[normalized].draw(ctx, w, h);
    texture.needsUpdate = true;
    return normalized;
  };

  setPreset(initialPreset);
  return { texture, setPreset };
}

export function initPhonePlate3D(): void {
  const initialCanvas = document.getElementById('phone3d-plate-canvas') as HTMLCanvasElement | null;
  if (!initialCanvas) return;

  const container =
    initialCanvas.closest<HTMLElement>('[data-phone3d-plate]') ?? initialCanvas.parentElement;
  if (!container) return;

  const isReduced =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches || isAnimationFrozen();

  // Persistent inspection state preserved across WebGL slot evictions & remounts
  const DEFAULT_Y = -0.26;
  const DEFAULT_X = -0.06;
  let presetIndex = 0;
  let targetRotY = DEFAULT_Y;
  let targetRotX = DEFAULT_X;
  let rotY = DEFAULT_Y;
  let rotX = DEFAULT_X;
  let velY = 0;
  let velX = 0;
  let userHasInteracted = false;
  let t = 0;

  let activeResetHandler: (() => void) | null = null;
  let activeScreenHandler: ((index: number) => void) | null = null;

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

  document.querySelector('[data-phone3d-reset]')?.addEventListener('click', triggerReset);
  document.querySelector('[data-phone3d-screen]')?.addEventListener('click', () => {
    presetIndex = (presetIndex + 1) % SCREEN_PRESETS.length;
    activeScreenHandler?.(presetIndex);
  });

  const mountPhoneScene = (canvas: HTMLCanvasElement): WebGLSlotInstance | null => {
    const renderer = createStudioRenderer(canvas, 1.05);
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
    scene.environmentIntensity = 0.9;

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
    const shadowTex = createSoftContactShadow();
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.2), shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -1.16, 0);
    scene.add(shadowPlane);

    const pivot = new THREE.Group();
    pivot.position.y = 0.08;
    pivot.rotation.z = 0.03;
    scene.add(pivot);

    const screen = createPhoneScreenTexture(presetIndex);

    const applyPose = (phase: number): void => {
      pivot.rotation.y = rotY;
      pivot.rotation.x = rotX;
      pivot.position.y = 0.08 + Math.sin(phase) * 0.032;
      const s = 1 - (pivot.position.y - 0.08) * 0.45;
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
      '/models/iphone-17-pro.glb',
      (gltf) => {
        if (disposed) {
          disposeThreeObject(gltf.scene);
          return;
        }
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
            map: screen.texture,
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
      targetRotX = Math.max(-1.15, Math.min(1.15, targetRotX + stepX));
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

    activeScreenHandler = (nextPreset: number) => {
      screen.setPreset(nextPreset);
      renderOnce();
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
        activeScreenHandler = null;
        screen.texture.dispose();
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
    id: 'phone-plate-3d',
    container,
    getCanvas: () => container.querySelector<HTMLCanvasElement>('#phone3d-plate-canvas'),
    mount: mountPhoneScene,
  });
}
