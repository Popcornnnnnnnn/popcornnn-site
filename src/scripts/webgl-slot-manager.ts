/**
 * Viewport-Aware WebGL Context Slot Manager
 * - Strictly guarantees at most `maxSlots` (default 2) active WebGL contexts simultaneously
 *   across all 3D hardware plates (Phone 3D, Earprint AirPods Max, WordTail 3D MacBook).
 * - Uses IntersectionObserver (rootMargin: '250px') to mount plates approaching the viewport.
 * - Evicts the furthest/oldest active slot FIRST (`dispose()` + `forceContextLoss()` + fresh
 *   canvas swap so re-mounting later never inherits a permanently lost WebGL context).
 * - Provides shared cached DRACOLoader and per-renderer PMREM RoomEnvironment helper.
 */

import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface WebGLSlotInstance {
  /** Called whenever visibility or document visibility changes. */
  setVisible: (visible: boolean) => void;
  /** Must cancel rAF, disconnect ResizeObserver, remove canvas listeners, dispose GPU resources, call renderer.dispose() & renderer.forceContextLoss(). */
  dispose: () => void;
}

export interface WebGLSlotRegistration {
  id: string;
  /** Stable container observed by IntersectionObserver (not replaced when canvas swaps). */
  container: HTMLElement;
  /** Resolves the current <canvas> inside container. */
  getCanvas: () => HTMLCanvasElement | null;
  /** Mounts a new Three.js scene onto the given fresh canvas. */
  mount: (canvas: HTMLCanvasElement) => WebGLSlotInstance | null;
}

interface ManagedSlot {
  id: string;
  container: HTMLElement;
  getCanvas: () => HTMLCanvasElement | null;
  mount: (canvas: HTMLCanvasElement) => WebGLSlotInstance | null;
  instance: WebGLSlotInstance | null;
  inViewport: boolean;
  lastActivatedAt: number;
}

let sharedDracoLoader: DRACOLoader | null = null;

/**
 * Shared cached DRACOLoader instance so WASM decoder workers are reused across mounts.
 */
export function getSharedDracoLoader(): DRACOLoader {
  if (!sharedDracoLoader) {
    sharedDracoLoader = new DRACOLoader();
    sharedDracoLoader.setDecoderPath('/draco/');
  }
  return sharedDracoLoader;
}

/**
 * Creates a standardized daylight studio WebGLRenderer configured for Swiss museum plates.
 */
export function createStudioRenderer(
  canvas: HTMLCanvasElement,
  exposure = 1.05,
): THREE.WebGLRenderer | null {
  try {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = exposure;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    return renderer;
  } catch {
    return null;
  }
}

/**
 * Generates a neutral daylight softbox PMREM environment texture tied to the given renderer.
 * Caller MUST dispose the returned texture during slot unmount!
 */
export function createRoomEnvTexture(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmrem.fromScene(roomEnv, 0.04);
  roomEnv.dispose();
  pmrem.dispose();
  return envTarget.texture;
}

/**
 * Recursively disposes all geometries, materials, and texture maps under a Three.js Object3D.
 */
export function disposeThreeObject(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      geometries.add(mesh.geometry);
    }
    const mat = mesh.material;
    if (mat) {
      const matList = Array.isArray(mat) ? mat : [mat];
      for (const m of matList) {
        if (!m) continue;
        materials.add(m);
        for (const value of Object.values(m)) {
          if (value && typeof value === 'object' && (value as THREE.Texture).isTexture) {
            textures.add(value as THREE.Texture);
          }
        }
      }
    }
  });

  for (const tex of textures) {
    tex.dispose();
  }
  for (const mat of materials) {
    mat.dispose();
  }
  for (const geo of geometries) {
    geo.dispose();
  }
}

/**
 * Swaps an evicted canvas with a pristine clone preserving id/class/attributes so subsequent
 * remounts never inherit a force-lost WebGL context on the old DOM node.
 */
function replaceCanvasElement(canvas: HTMLCanvasElement | null): void {
  if (!canvas || !canvas.parentNode) return;
  const fresh = canvas.cloneNode(false) as HTMLCanvasElement;
  fresh.removeAttribute('width');
  fresh.removeAttribute('height');
  canvas.parentNode.replaceChild(fresh, canvas);
}

// Keep the original simulation ticks, including inertia and damping. Only skip
// expensive WebGL draws during slow ambient motion. Reset on interaction.
export function createStudioDrawClock() {
  let nextDraw = 0;
  const interval = 1000 / 30;
  return (now: number, interactive: boolean): boolean => {
    if (interactive) {
      nextDraw = 0;
      return true;
    }
    if (now + 1 < nextDraw) return false;
    nextDraw = (now - nextDraw >= interval ? now : nextDraw) + interval;
    return true;
  };
}

export class ContextSlotManager {
  private readonly maxSlots: number;
  private readonly slots = new Map<string, ManagedSlot>();
  private readonly activeIds: string[] = [];
  private observer: IntersectionObserver | null = null;
  private viewportObserver: IntersectionObserver | null = null;
  private activationClock = 0;
  private docHidden = typeof document !== 'undefined' ? document.hidden : false;
  private visibilityBound = false;

  constructor(maxSlots = 2) {
    this.maxSlots = Math.max(1, maxSlots);
  }

  public getActiveCount(): number {
    return this.activeIds.length;
  }

  public getActiveIds(): readonly string[] {
    return [...this.activeIds];
  }

  public register(reg: WebGLSlotRegistration): () => void {
    if (this.slots.has(reg.id)) {
      this.unregister(reg.id);
    }

    const slot: ManagedSlot = {
      id: reg.id,
      container: reg.container,
      getCanvas: reg.getCanvas,
      mount: reg.mount,
      instance: null,
      inViewport: false,
      lastActivatedAt: 0,
    };

    this.slots.set(reg.id, slot);
    this.ensureObserver();
    this.observer?.observe(reg.container);
    this.viewportObserver?.observe(reg.container);

    return () => {
      this.unregister(reg.id);
    };
  }

  public unregister(id: string): void {
    const slot = this.slots.get(id);
    if (!slot) return;
    this.observer?.unobserve(slot.container);
    this.viewportObserver?.unobserve(slot.container);
    this.evictSlot(slot);
    this.slots.delete(id);
    this.syncDataset();
  }

  private ensureObserver(): void {
    if (this.observer || typeof window === 'undefined') return;

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const slot = this.findSlotByContainer(entry.target as HTMLElement);
          if (!slot) continue;
          if (entry.isIntersecting && !slot.instance) this.activateSlot(slot);
        }
      },
      { rootMargin: '250px', threshold: 0.01 },
    );

    // Warm up models in the margin, but only animate inside the actual viewport.
    this.viewportObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const slot = this.findSlotByContainer(entry.target as HTMLElement);
        if (!slot) continue;
        slot.inViewport = entry.isIntersecting;
        if (slot.instance) slot.instance.setVisible(!this.docHidden && slot.inViewport);
      }
      // Apply exits before choosing an eviction victim on large scroll jumps.
      for (const slot of this.slots.values()) {
        if (slot.inViewport && !slot.instance) this.activateSlot(slot);
      }
    });

    if (!this.visibilityBound && typeof document !== 'undefined') {
      this.visibilityBound = true;
      document.addEventListener('visibilitychange', () => {
        this.docHidden = document.hidden;
        for (const id of this.activeIds) {
          const slot = this.slots.get(id);
          if (slot?.instance) {
            slot.instance.setVisible(!this.docHidden && slot.inViewport);
          }
        }
      });
    }
  }

  private findSlotByContainer(container: HTMLElement): ManagedSlot | undefined {
    for (const slot of this.slots.values()) {
      if (slot.container === container) return slot;
    }
    return undefined;
  }

  private activateSlot(slot: ManagedSlot): void {
    if (slot.instance) return;

    // Enforce strict max active WebGL contexts BEFORE creating the incoming context
    while (this.activeIds.length >= this.maxSlots) {
      if (!slot.inViewport && this.activeIds.every(id => this.slots.get(id)?.inViewport)) return;
      const victim = this.pickEvictionCandidate(slot.id);
      if (!victim) break;
      this.evictSlot(victim);
    }

    const canvas = slot.getCanvas();
    if (!canvas) return;

    const instance = slot.mount(canvas);
    if (!instance) return;

    slot.instance = instance;
    slot.lastActivatedAt = ++this.activationClock;
    if (!this.activeIds.includes(slot.id)) {
      this.activeIds.push(slot.id);
    }
    instance.setVisible(!this.docHidden && slot.inViewport);
    this.syncDataset();
  }

  private pickEvictionCandidate(excludeId: string): ManagedSlot | null {
    const candidates: ManagedSlot[] = [];
    for (const id of this.activeIds) {
      if (id === excludeId) continue;
      const slot = this.slots.get(id);
      if (slot?.instance) {
        candidates.push(slot);
      }
    }
    if (!candidates.length) return null;

    // Prefer evicting non-intersecting (off-screen) slots first
    const offscreen = candidates.filter((s) => !s.inViewport);
    const pool = offscreen.length > 0 ? offscreen : candidates;

    const vw = window.innerWidth || 1440;
    const vh = window.innerHeight || 900;
    const vcx = vw * 0.5;
    const vcy = vh * 0.5;

    const distFromViewportCenter = (slot: ManagedSlot): number => {
      const rect = slot.container.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      return Math.hypot(cx - vcx, cy - vcy);
    };

    pool.sort((a, b) => {
      const distDiff = distFromViewportCenter(b) - distFromViewportCenter(a);
      if (Math.abs(distDiff) > 40) return distDiff;
      return a.lastActivatedAt - b.lastActivatedAt;
    });

    return pool[0] ?? null;
  }

  private evictSlot(slot: ManagedSlot): void {
    if (!slot.instance) return;
    const prevCanvas = slot.getCanvas();
    try {
      slot.instance.setVisible(false);
      slot.instance.dispose();
    } catch {
      /* ensure eviction never throws and always frees slot tracking */
    }
    slot.instance = null;

    const idx = this.activeIds.indexOf(slot.id);
    if (idx !== -1) {
      this.activeIds.splice(idx, 1);
    }

    // Swap in a fresh <canvas> clone so future mount() gets a clean non-lost WebGL context
    replaceCanvasElement(prevCanvas);
    this.syncDataset();
  }

  private syncDataset(): void {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.webglActiveSlots = String(this.activeIds.length);
    }
  }
}

export const webglSlotManager = new ContextSlotManager(2);
