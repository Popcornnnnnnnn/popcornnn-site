import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

type ArtifactId = 'airpods' | 'iphone' | 'prism' | 'brief';
type SfxCue = 'tick' | 'click' | 'whoosh';

interface HeroArtifactCopy {
  id: ArtifactId;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  href: string;
  targetSection?: string;
}

interface BriefData {
  date: string;
  title: string;
  summary: string;
  url: string;
}

interface StageData {
  locale: string;
  artifacts: HeroArtifactCopy[];
  fallbackBrief: BriefData;
  labels: {
    clickToInspect: string;
    resetCamera: string;
  };
}

interface LayoutSpec {
  position: [number, number, number];
  rotation: [number, number, number];
  size: number;
  proxyRadius: number;
  focusDistance: number;
  floatAmplitude: number;
  floatSpeed: number;
  phase: number;
}

const ARTIFACT_LAYOUTS: Record<ArtifactId, LayoutSpec> = {
  airpods: {
    position: [-4.15, 1.0, 0.35],
    rotation: [0.04, -0.55, -0.07],
    size: 2.35,
    proxyRadius: 1.35,
    focusDistance: 5.0,
    floatAmplitude: 0.16,
    floatSpeed: 0.62,
    phase: 0.4,
  },
  iphone: {
    position: [4.1, 0.95, 0.15],
    rotation: [0.05, -0.38, 0.05],
    size: 2.6,
    proxyRadius: 1.35,
    focusDistance: 5.4,
    floatAmplitude: 0.15,
    floatSpeed: 0.54,
    phase: 1.7,
  },
  prism: {
    position: [0.1, 0.5, -0.75],
    rotation: [0.22, 0.45, 0.04],
    size: 2.3,
    proxyRadius: 1.62,
    focusDistance: 5.6,
    floatAmplitude: 0.18,
    floatSpeed: 0.46,
    phase: 2.9,
  },
  brief: {
    position: [-0.45, -1.92, 1.15],
    rotation: [-0.14, 0.26, 0.03],
    size: 2.7,
    proxyRadius: 1.55,
    focusDistance: 5.5,
    floatAmplitude: 0.13,
    floatSpeed: 0.5,
    phase: 4.1,
  },
};

const ARTIFACT_IDS: ArtifactId[] = ['airpods', 'iphone', 'prism', 'brief'];

interface SpinNode {
  object: THREE.Object3D;
  axis: THREE.Vector3;
  speed: number;
}

interface ArtifactRuntime {
  id: ArtifactId;
  copy: HeroArtifactCopy;
  root: THREE.Group;
  content: THREE.Group;
  basePosition: THREE.Vector3;
  baseRotation: THREE.Euler;
  offset: THREE.Vector3;
  velocity: THREE.Vector3;
  targetOffset: THREE.Vector3;
  halo: THREE.Sprite;
  haloMaterial: THREE.SpriteMaterial;
  proxy: THREE.Mesh;
  spinNodes: SpinNode[];
  placeholder: THREE.Object3D | null;
  modelObject: THREE.Object3D | null;
  phase: number;
  floatAmplitude: number;
  floatSpeed: number;
  focusDistance: number;
  hoverAmount: number;
  haloOpacity: number;
  swayAmount: number;
}

function emitSfx(cue: SfxCue): void {
  window.dispatchEvent(new CustomEvent('popcornnn:sfx', { detail: { cue } }));
}

function isArtifactId(value: string | undefined): value is ArtifactId {
  return value === 'airpods' || value === 'iphone' || value === 'prism' || value === 'brief';
}

function createGlowTexture(): THREE.CanvasTexture {
  const size = 256;
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = size;
  glowCanvas.height = size;
  const context = glowCanvas.getContext('2d');
  if (context) {
    const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    gradient.addColorStop(0.22, 'rgba(143, 184, 255, 0.56)');
    gradient.addColorStop(0.55, 'rgba(37, 75, 255, 0.18)');
    gradient.addColorStop(1, 'rgba(37, 75, 255, 0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(glowCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function normalizeModel(model: THREE.Object3D, targetSize: number): THREE.Group {
  const holder = new THREE.Group();
  holder.add(model);
  const bounds = new THREE.Box3().setFromObject(model);
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());
  model.position.sub(center);
  const largest = Math.max(size.x, size.y, size.z) || 1;
  holder.scale.setScalar(targetSize / largest);
  return holder;
}

function createPlaceholderModel(id: ArtifactId, size: number): THREE.Object3D {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({
    color: 0x1c2642,
    roughness: 0.28,
    metalness: 0.82,
    envMapIntensity: 1.3,
  });
  if (id === 'airpods') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.1, 18, 56, Math.PI), material);
    band.position.y = 0.18;
    band.rotation.z = 0;
    group.add(band);
    for (const dir of [-1, 1]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.68, 28), material);
      cup.position.set(dir * 0.62, -0.12, 0);
      group.add(cup);
    }
  } else {
    const body = new THREE.Mesh(new THREE.BoxGeometry(size * 0.48, size, size * 0.12, 2, 4, 1), material);
    group.add(body);
  }
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });
  return group;
}

function createPrismAssembly(): {
  group: THREE.Group;
  spinNodes: SpinNode[];
  uniforms: { uTime: { value: number } };
} {
  const group = new THREE.Group();

  const coreGeometry = new THREE.IcosahedronGeometry(1.04, 0);
  const coreMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x0c1630,
    roughness: 0.12,
    metalness: 0.55,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    transmission: 0.22,
    thickness: 0.6,
    ior: 1.75,
    flatShading: true,
    envMapIntensity: 1.7,
  });
  const core = new THREE.Mesh(coreGeometry, coreMaterial);
  core.castShadow = true;
  core.receiveShadow = true;
  group.add(core);

  const innerCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.48, 0),
    new THREE.MeshBasicMaterial({
      color: 0x4f70ff,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  group.add(innerCore);

  const uniforms: { uTime: { value: number } } = { uTime: { value: 0 } };
  const fresnelMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime: uniforms.uTime,
      uCobalt: { value: new THREE.Color(0x254bff) },
      uIce: { value: new THREE.Color(0x8fb8ff) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      varying vec3 vLocalPosition;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewPosition = -mvPosition.xyz;
        vLocalPosition = position;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uCobalt;
      uniform vec3 uIce;
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      varying vec3 vLocalPosition;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vViewPosition);
        float fresnel = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.35);
        float pulse = 0.88 + 0.12 * sin(uTime * 1.4 + vLocalPosition.y * 2.2 + vLocalPosition.x * 1.6);
        float scan = 0.5 + 0.5 * sin(vLocalPosition.y * 6.0 - uTime * 1.6);
        vec3 color = mix(uCobalt, uIce, clamp(fresnel * 0.85 + scan * 0.12, 0.0, 1.0));
        float alpha = clamp(0.06 + fresnel * 0.95, 0.0, 1.0) * pulse;
        gl_FragColor = vec4(color * (0.65 + fresnel * 0.95), alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const fresnelShell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.075, 0), fresnelMaterial);
  group.add(fresnelShell);

  const cageGeometry = new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.42, 1));
  const cage = new THREE.LineSegments(
    cageGeometry,
    new THREE.LineBasicMaterial({
      color: 0x4f70ff,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  group.add(cage);

  const ringGroup = new THREE.Group();
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0x8fb8ff,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.006, 6, 120), ringMaterial);
  ringA.rotation.x = Math.PI / 2.3;
  ringA.rotation.y = 0.35;
  ringGroup.add(ringA);
  const ringB = new THREE.Mesh(
    new THREE.TorusGeometry(1.78, 0.0045, 6, 120),
    new THREE.MeshBasicMaterial({
      color: 0x254bff,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  ringB.rotation.x = Math.PI / 2.7;
  ringB.rotation.z = 1.15;
  ringGroup.add(ringB);
  group.add(ringGroup);

  const spinNodes: SpinNode[] = [
    { object: core, axis: new THREE.Vector3(0.35, 1, 0.12).normalize(), speed: 0.22 },
    { object: fresnelShell, axis: new THREE.Vector3(0.35, 1, 0.12).normalize(), speed: 0.22 },
    { object: innerCore, axis: new THREE.Vector3(0.5, -1, 0.2).normalize(), speed: -0.42 },
    { object: cage, axis: new THREE.Vector3(-0.15, 1, 0.18).normalize(), speed: -0.12 },
    { object: ringGroup, axis: new THREE.Vector3(0.1, 1, -0.08).normalize(), speed: 0.08 },
  ];

  return { group, spinNodes, uniforms };
}

function wrapCanvasLines(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const hasCjk = /[\u3040-\u30ff\u3400-\u9fff]/.test(text);
  const tokens = hasCjk ? Array.from(text) : text.split(/\s+/).filter(Boolean);
  const joiner = hasCjk ? '' : ' ';
  const lines: string[] = [];
  let current = '';
  let consumed = 0;

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i] ?? '';
    const candidate = current ? `${current}${joiner}${token}` : token;
    if (context.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = token;
      consumed = i;
      if (lines.length === maxLines) break;
    } else {
      current = candidate;
    }
  }

  if (lines.length < maxLines && current) {
    lines.push(current);
    consumed = tokens.length;
  }

  if (lines.length === maxLines && consumed < tokens.length) {
    let last = lines[maxLines - 1] ?? '';
    while (last.length > 1 && context.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1);
    }
    lines[maxLines - 1] = `${last.trimEnd()}…`;
  }

  return lines;
}

function drawBriefSheet(context: CanvasRenderingContext2D, brief: BriefData): void {
  const width = context.canvas.width;
  const height = context.canvas.height;
  const margin = 68;
  const contentWidth = width - margin * 2;

  context.save();
  context.fillStyle = '#f2eee4';
  context.fillRect(0, 0, width, height);

  // Subtle fold shading
  const fold = context.createLinearGradient(0, 0, width, 0);
  fold.addColorStop(0, 'rgba(11, 13, 18, 0.045)');
  fold.addColorStop(0.5, 'rgba(255, 255, 255, 0.16)');
  fold.addColorStop(1, 'rgba(11, 13, 18, 0.055)');
  context.fillStyle = fold;
  context.fillRect(0, 0, width, height);

  context.textBaseline = 'alphabetic';

  // Top meta strip
  context.fillStyle = '#254bff';
  context.font = '600 23px "JetBrains Mono Variable", "Courier New", monospace';
  context.fillText('LOCAL-FIRST · DAWN WIRE', margin, 74);
  context.fillStyle = '#3c4252';
  context.textAlign = 'right';
  context.fillText(brief.date.toUpperCase(), width - margin, 74);
  context.textAlign = 'left';

  context.fillStyle = '#0b0d12';
  context.fillRect(margin, 94, contentWidth, 4);

  // Masthead
  context.fillStyle = '#0b0d12';
  context.font = '700 138px "Fraunces Variable", "Times New Roman", Georgia, serif';
  context.textAlign = 'center';
  context.fillText('DAILY BRIEF', width / 2, 238);
  context.textAlign = 'left';

  context.fillRect(margin, 266, contentWidth, 2);
  context.fillStyle = '#687083';
  context.font = '500 21px "JetBrains Mono Variable", "Courier New", monospace';
  context.fillText('VERIFIED PRIMARY SOURCES · SHANGHAI · EDITION 001', margin, 300);
  context.fillRect(margin, 320, contentWidth, 2);

  // Cobalt kicker bar
  context.fillStyle = '#254bff';
  context.fillRect(margin, 352, 208, 38);
  context.fillStyle = '#ffffff';
  context.font = '600 19px "JetBrains Mono Variable", "Courier New", monospace';
  context.fillText('TODAY’S HEADLINE', margin + 16, 378);

  // Headline
  context.fillStyle = '#0b0d12';
  context.font = '700 76px "Fraunces Variable", "Times New Roman", Georgia, serif';
  const headlineLines = wrapCanvasLines(context, brief.title, contentWidth, 4);
  let y = 492;
  for (const line of headlineLines) {
    context.fillText(line, margin, y);
    y += 88;
  }

  // Summary
  context.fillStyle = '#254bff';
  context.fillRect(margin, y - 30, 80, 4);
  context.fillStyle = '#3c4252';
  context.font = '400 30px "Inter Variable", Inter, -apple-system, sans-serif';
  const summaryLines = wrapCanvasLines(context, brief.summary, contentWidth, 5);
  y += 32;
  for (const line of summaryLines) {
    context.fillText(line, margin, y);
    y += 44;
  }

  // Three editorial columns of body texture
  const colTop = Math.max(y + 34, 980);
  const gutter = 34;
  const colWidth = (contentWidth - gutter * 2) / 3;
  const colTitles = ['AI ENGINEERING', 'SECURITY', 'OPEN SOURCE'];
  context.fillStyle = '#0b0d12';
  context.fillRect(margin, colTop, contentWidth, 2);

  for (let col = 0; col < 3; col += 1) {
    const colX = margin + col * (colWidth + gutter);
    context.fillStyle = '#254bff';
    context.font = '600 20px "JetBrains Mono Variable", "Courier New", monospace';
    context.fillText(colTitles[col] ?? '', colX, colTop + 42);
    context.fillStyle = 'rgba(11, 13, 18, 0.22)';
    let lineY = colTop + 76;
    let row = 0;
    while (lineY < height - 128) {
      const ratio = 0.62 + ((row * 37 + col * 17) % 36) / 100;
      context.fillRect(colX, lineY, colWidth * ratio, 8);
      lineY += 26;
      row += 1;
      if (row % 7 === 0) {
        context.fillStyle = 'rgba(11, 13, 18, 0.12)';
        context.fillRect(colX, lineY - 8, colWidth, 4);
        context.fillStyle = 'rgba(11, 13, 18, 0.22)';
        lineY += 16;
      }
    }
  }

  // Footer
  context.fillStyle = '#0b0d12';
  context.fillRect(margin, height - 92, contentWidth, 2);
  context.fillStyle = '#0b0d12';
  context.font = '600 22px "JetBrains Mono Variable", "Courier New", monospace';
  context.fillText('BRIEF.POPCORNNN.XYZ', margin, height - 46);
  context.textAlign = 'right';
  context.fillStyle = '#254bff';
  context.fillText('ZERO TRACKERS · 100% LOCAL', width - margin, height - 46);
  context.textAlign = 'left';

  context.restore();
}

function extractBriefUpdate(detail: unknown): Partial<BriefData> | null {
  if (typeof detail === 'string' && detail.trim()) {
    return { title: detail.trim() };
  }
  if (!detail || typeof detail !== 'object') return null;
  const record = detail as Record<string, unknown>;
  const nestedCandidate = record.brief ?? record.issue ?? record.item ?? record.latest;
  const nested =
    nestedCandidate && typeof nestedCandidate === 'object'
      ? (nestedCandidate as Record<string, unknown>)
      : null;
  const pick = (keys: string[]): string | undefined => {
    for (const key of keys) {
      const fromSource = nested ? nested[key] : undefined;
      const value = fromSource ?? record[key];
      if (typeof value === 'string' && value.trim()) return value.trim();
    }
    return undefined;
  };
  const title = pick(['title']);
  const date = pick(['date', 'date_published', 'datePublished', 'published']);
  const summary = pick(['summary', 'description']);
  const url = pick(['url', 'link']);
  if (!title && !date && !summary && !url) return null;
  const result: Partial<BriefData> = {};
  if (title) result.title = title;
  if (date) result.date = date.slice(0, 10);
  if (summary) result.summary = summary;
  if (url) result.url = url;
  return result;
}

function disposeMaterial(material: THREE.Material, textures: Set<THREE.Texture>): void {
  const materialRecord = material as unknown as Record<string, unknown>;
  for (const value of Object.values(materialRecord)) {
    if (value && typeof value === 'object' && (value as THREE.Texture).isTexture) {
      const texture = value as THREE.Texture;
      if (!textures.has(texture)) {
        textures.add(texture);
        texture.dispose();
      }
    }
  }
  material.dispose();
}

function disposeObject3D(root: THREE.Object3D): void {
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry && typeof mesh.geometry.dispose === 'function') {
      mesh.geometry.dispose();
    }
    const material = mesh.material;
    if (Array.isArray(material)) {
      for (const item of material) materials.add(item);
    } else if (material) {
      materials.add(material);
    }
  });
  for (const material of materials) {
    disposeMaterial(material, textures);
  }
}

function initHeroStage(): void {
  const frame = document.getElementById('hero-webgl-frame');
  const dataScript = document.getElementById('hero-stage-data');
  if (!frame || frame.dataset.heroStageReady === 'true') return;

  let stageData: StageData;
  try {
    stageData = JSON.parse(dataScript?.textContent ?? '') as StageData;
  } catch {
    return;
  }
  if (!stageData || !Array.isArray(stageData.artifacts)) return;

  const canvas = document.getElementById('hero-stage-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;

  frame.dataset.heroStageReady = 'true';

  const fallbackEl = document.getElementById('hero-stage-fallback');
  const loaderEl = document.getElementById('hero-stage-loader');
  const hoverBadge = document.getElementById('hero-hover-badge');
  const hoverTitle = hoverBadge?.querySelector<HTMLElement>('[data-hover="title"]') ?? null;
  const inspector = document.getElementById('hero-inspector');
  const inspectorBadge = inspector?.querySelector<HTMLElement>('[data-inspector="badge"]') ?? null;
  const inspectorTitle = inspector?.querySelector<HTMLElement>('[data-inspector="title"]') ?? null;
  const inspectorSubtitle = inspector?.querySelector<HTMLElement>('[data-inspector="subtitle"]') ?? null;
  const inspectorCta = inspector?.querySelector<HTMLAnchorElement>('[data-inspector="cta"]') ?? null;
  const inspectorReset = inspector?.querySelector<HTMLButtonElement>('[data-inspector="reset"]') ?? null;
  const pillButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('.artifact-pill[data-artifact-id]'),
  );

  const copies = new Map<ArtifactId, HeroArtifactCopy>();
  for (const artifact of stageData.artifacts) {
    if (isArtifactId(artifact.id)) copies.set(artifact.id, artifact);
  }

  let selectedId: ArtifactId | null = null;
  let hoveredId: ArtifactId | null = null;

  const updatePills = (): void => {
    for (const button of pillButtons) {
      const id = button.dataset.artifactId;
      button.setAttribute('aria-pressed', String(isArtifactId(id) && id === selectedId));
    }
  };

  const updateHoverBadge = (id: ArtifactId | null): void => {
    if (!hoverBadge || !hoverTitle) return;
    if (id) {
      const copy = copies.get(id);
      hoverTitle.textContent = copy?.title ?? '';
      hoverBadge.classList.add('is-visible');
      hoverBadge.setAttribute('aria-hidden', 'false');
    } else {
      hoverBadge.classList.remove('is-visible');
      hoverBadge.setAttribute('aria-hidden', 'true');
    }
  };

  const openInspector = (copy: HeroArtifactCopy): void => {
    if (inspectorBadge) inspectorBadge.textContent = copy.badge;
    if (inspectorTitle) inspectorTitle.textContent = copy.title;
    if (inspectorSubtitle) inspectorSubtitle.textContent = copy.subtitle;
    if (inspectorCta) {
      inspectorCta.textContent = copy.ctaLabel;
      inspectorCta.setAttribute('href', copy.href);
      if (/^https?:\/\//i.test(copy.href)) {
        inspectorCta.setAttribute('target', '_blank');
        inspectorCta.setAttribute('rel', 'noopener noreferrer');
      } else {
        inspectorCta.removeAttribute('target');
        inspectorCta.removeAttribute('rel');
      }
    }
    if (inspectorReset) inspectorReset.textContent = stageData.labels.resetCamera;
    inspector?.classList.add('is-open');
    inspector?.setAttribute('aria-hidden', 'false');
    frame.classList.add('is-inspecting');
    frame.dataset.selected = copy.id;
  };

  const closeInspector = (): void => {
    inspector?.classList.remove('is-open');
    inspector?.setAttribute('aria-hidden', 'true');
    frame.classList.remove('is-inspecting');
    delete frame.dataset.selected;
  };

  const enableFallback = (): void => {
    frame.classList.add('is-fallback');
    if (fallbackEl) fallbackEl.hidden = false;
    if (loaderEl) loaderEl.hidden = true;
  };

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = reducedMotionQuery.matches;
  const isNarrowViewport = (): boolean => window.matchMedia('(max-width: 47.99rem)').matches;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    enableFallback();
    return;
  }

  renderer.setClearColor(0x08090d, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x08090d);
  scene.fog = new THREE.FogExp2(0x08090d, 0.017);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  const DEFAULT_CAMERA_POSITION = new THREE.Vector3(0, 0.25, 12.2);
  const DEFAULT_CAMERA_LOOK = new THREE.Vector3(0, -0.05, 0);
  camera.position.copy(DEFAULT_CAMERA_POSITION);
  camera.lookAt(DEFAULT_CAMERA_LOOK);

  // Procedural PMREM studio environment with cobalt / ice bounce panels
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const cobaltPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color().setRGB(0.08, 0.22, 2.4),
      side: THREE.DoubleSide,
    }),
  );
  cobaltPanel.position.set(-9, 2, -4);
  cobaltPanel.lookAt(0, 1, 0);
  envScene.add(cobaltPanel);
  const icePanel = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 8),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color().setRGB(0.7, 1.2, 2.1),
      side: THREE.DoubleSide,
    }),
  );
  icePanel.position.set(8, 0, 5);
  icePanel.lookAt(0, 1, 0);
  envScene.add(icePanel);
  let environmentTexture: THREE.Texture | null = null;
  try {
    environmentTexture = pmrem.fromScene(envScene, 0.04).texture;
    scene.environment = environmentTexture;
  } catch {
    scene.environment = null;
  }
  disposeObject3D(cobaltPanel);
  disposeObject3D(icePanel);
  envScene.dispose();
  pmrem.dispose();

  // Studio lighting
  const hemisphere = new THREE.HemisphereLight(0x8fb8ff, 0x08090d, 0.55);
  scene.add(hemisphere);

  const keyLight = new THREE.DirectionalLight(0xffffff, 3.1);
  keyLight.position.set(5.5, 7.5, 6.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 28;
  keyLight.shadow.camera.left = -9;
  keyLight.shadow.camera.right = 9;
  keyLight.shadow.camera.top = 8;
  keyLight.shadow.camera.bottom = -8;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const cobaltRim = new THREE.PointLight(0x254bff, 110, 34, 2);
  cobaltRim.position.set(-6.5, 2.5, -3.5);
  scene.add(cobaltRim);

  const cobaltRimB = new THREE.PointLight(0x4f70ff, 52, 26, 2);
  cobaltRimB.position.set(5.5, -1.5, -4);
  scene.add(cobaltRimB);

  const iceFill = new THREE.PointLight(0x8fb8ff, 46, 26, 2);
  iceFill.position.set(5.8, -1.8, 4.2);
  scene.add(iceFill);

  const warmKey = new THREE.PointLight(0xffe7d2, 18, 20, 2);
  warmKey.position.set(-3.5, 4.2, 4.5);
  scene.add(warmKey);

  const world = new THREE.Group();
  scene.add(world);
  let worldScale = 1;

  const glowTexture = createGlowTexture();

  // Backdrop atmosphere, depth rings and particles
  const backdropGlowMaterial = new THREE.MeshBasicMaterial({
    map: glowTexture,
    color: 0x254bff,
    transparent: true,
    opacity: 0.2,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const backdropGlow = new THREE.Mesh(new THREE.PlaneGeometry(19, 11.5), backdropGlowMaterial);
  backdropGlow.position.set(0, 0.5, -6);
  scene.add(backdropGlow);

  const ringGroup = new THREE.Group();
  ringGroup.position.set(0, 0.3, -4.4);
  const ringSpecs = [
    { radius: 2.45, color: 0x254bff, opacity: 0.3, z: 0.7 },
    { radius: 4.05, color: 0x8fb8ff, opacity: 0.17, z: 0 },
    { radius: 5.85, color: 0x254bff, opacity: 0.13, z: -0.9 },
  ];
  for (const spec of ringSpecs) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(spec.radius, spec.radius + 0.018, 128),
      new THREE.MeshBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: spec.opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    ring.position.z = spec.z;
    ringGroup.add(ring);
  }
  scene.add(ringGroup);

  const particleCount = 170;
  const particlePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 21;
    particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 11;
    particlePositions[i * 3 + 2] = -7 + Math.random() * 8.5;
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particleMaterial = new THREE.PointsMaterial({
    color: 0x8fb8ff,
    size: 0.05,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const particles = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particles);

  const proxyMaterial = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
    colorWrite: false,
  });

  const artifacts: ArtifactRuntime[] = [];
  const artifactsById = new Map<ArtifactId, ArtifactRuntime>();
  const pickables: THREE.Object3D[] = [];
  let prismUniforms: { uTime: { value: number } } | null = null;
  let briefTexture: THREE.CanvasTexture | null = null;

  const createBriefBoard = (): { mesh: THREE.Mesh; texture: THREE.CanvasTexture } => {
    const boardCanvas = document.createElement('canvas');
    boardCanvas.width = 1024;
    boardCanvas.height = 1400;
    const context = boardCanvas.getContext('2d');
    const initialBrief: BriefData = { ...stageData.fallbackBrief };
    if (context) drawBriefSheet(context, initialBrief);

    const texture = new THREE.CanvasTexture(boardCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const width = 2.16;
    const height = 2.76;
    const geometry = new THREE.PlaneGeometry(width, height, 28, 24);
    const position = geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < position.count; i += 1) {
      const x = position.getX(i);
      const y = position.getY(i);
      const nx = x / (width / 2);
      const z = -0.34 * nx * nx + 0.045 * Math.sin((y / height) * Math.PI * 3) * nx;
      position.setZ(i, z);
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();

    const material = new THREE.MeshStandardMaterial({
      map: texture,
      emissive: 0xffffff,
      emissiveMap: texture,
      emissiveIntensity: 0.22,
      roughness: 0.52,
      metalness: 0.16,
      envMapIntensity: 0.9,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return { mesh, texture };
  };

  for (const id of ARTIFACT_IDS) {
    const copy = copies.get(id);
    if (!copy) continue;
    const layout = ARTIFACT_LAYOUTS[id];

    const root = new THREE.Group();
    root.position.set(...layout.position);
    const content = new THREE.Group();
    content.rotation.set(...layout.rotation);
    root.add(content);
    world.add(root);

    const haloMaterial = new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0x6f8cff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloRadius = id === 'prism' ? 3.6 : 3.0;
    const halo = new THREE.Sprite(haloMaterial);
    halo.scale.setScalar(haloRadius);
    halo.position.set(0, 0, -0.55);
    root.add(halo);

    const proxyGeometry = new THREE.SphereGeometry(layout.proxyRadius, 14, 10);
    const proxy = new THREE.Mesh(proxyGeometry, proxyMaterial);
    proxy.userData.artifactId = id;
    content.add(proxy);
    pickables.push(proxy);

    const runtime: ArtifactRuntime = {
      id,
      copy,
      root,
      content,
      basePosition: root.position.clone(),
      baseRotation: content.rotation.clone(),
      offset: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      targetOffset: new THREE.Vector3(),
      halo,
      haloMaterial,
      proxy,
      spinNodes: [],
      placeholder: null,
      modelObject: null,
      phase: layout.phase,
      floatAmplitude: layout.floatAmplitude,
      floatSpeed: layout.floatSpeed,
      focusDistance: layout.focusDistance,
      hoverAmount: 0,
      haloOpacity: 0,
      swayAmount: 0.24,
    };

    if (id === 'prism') {
      const prism = createPrismAssembly();
      content.add(prism.group);
      runtime.spinNodes = prism.spinNodes;
      prismUniforms = prism.uniforms;
    } else if (id === 'brief') {
      const brief = createBriefBoard();
      briefTexture = brief.texture;
      content.add(brief.mesh);
    } else {
      if (id === 'iphone') {
        const glowPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(3.7, 4.7),
          new THREE.MeshBasicMaterial({
            map: glowTexture,
            color: 0x254bff,
            transparent: true,
            opacity: 0.5,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          }),
        );
        glowPlane.position.set(0, 0, -0.75);
        content.add(glowPlane);
      }
      const placeholder = createPlaceholderModel(id, layout.size);
      content.add(placeholder);
      runtime.placeholder = placeholder;
    }

    artifacts.push(runtime);
    artifactsById.set(id, runtime);
  }

  // Brief live updates
  let briefData: BriefData = { ...stageData.fallbackBrief };
  const redrawBrief = (): void => {
    if (!briefTexture) return;
    const canvasEl = briefTexture.image as HTMLCanvasElement | undefined;
    const context = canvasEl?.getContext('2d');
    if (context) {
      drawBriefSheet(context, briefData);
      briefTexture.needsUpdate = true;
      if (reducedMotion) renderStatic();
    }
  };
  if ('fonts' in document && document.fonts?.ready) {
    void document.fonts.ready.then(() => redrawBrief());
  }

  // GLB loading
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('/draco/');
  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);
  let pendingModels = 2;
  const settleLoader = (): void => {
    pendingModels = Math.max(0, pendingModels - 1);
    if (pendingModels === 0 && loaderEl) loaderEl.hidden = true;
  };

  const loadModel = (url: string, artifact: ArtifactRuntime): void => {
    gltfLoader.load(
      url,
      (gltf) => {
        const model = gltf.scene;
        model.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            for (const material of materials) {
              if (!material) continue;
              const standard = material as THREE.MeshStandardMaterial;
              if (typeof standard.envMapIntensity === 'number') {
                standard.envMapIntensity = 1.45;
              }
              if (standard.transparent && typeof standard.opacity === 'number') {
                standard.opacity = Math.min(1, Math.max(0.72, standard.opacity));
              }
              standard.needsUpdate = true;
            }
          }
        });
        const holder = normalizeModel(model, ARTIFACT_LAYOUTS[artifact.id].size);
        if (artifact.placeholder) {
          artifact.content.remove(artifact.placeholder);
          disposeObject3D(artifact.placeholder);
          artifact.placeholder = null;
        }
        artifact.content.add(holder);
        artifact.modelObject = holder;
        settleLoader();
        if (reducedMotion) renderStatic();
      },
      undefined,
      () => {
        settleLoader();
        if (reducedMotion) renderStatic();
      },
    );
  };

  const airpods = artifactsById.get('airpods');
  if (airpods) loadModel('/models/airpods-max.glb', airpods);
  const iphone = artifactsById.get('iphone');
  if (iphone) loadModel('/models/iphone-17-pro.glb', iphone);
  if (!airpods) pendingModels -= 1;
  if (!iphone) pendingModels -= 1;
  if (pendingModels <= 0 && loaderEl) loaderEl.hidden = true;

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const pointerPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const pointerWorld = new THREE.Vector3();
  const tempVecA = new THREE.Vector3();
  const tempWorldPos = new THREE.Vector3();
  const tempQuat = new THREE.Quaternion();

  const pointer = {
    inside: false,
    targetX: 0,
    targetY: 0,
    smoothX: 0,
    smoothY: 0,
    ndcX: 0,
    ndcY: 0,
  };

  const cameraPos = DEFAULT_CAMERA_POSITION.clone();
  const cameraLook = DEFAULT_CAMERA_LOOK.clone();
  const cameraGoalPos = DEFAULT_CAMERA_POSITION.clone();
  const cameraGoalLook = DEFAULT_CAMERA_LOOK.clone();

  const setHovered = (id: ArtifactId | null): void => {
    if (id === hoveredId) return;
    hoveredId = id;
    canvas.classList.toggle('is-hovering', Boolean(id));
    updateHoverBadge(id);
    if (id) emitSfx('tick');
    if (reducedMotion) {
      applyHaloTargets(true);
      renderStatic();
    }
  };

  const resetView = (): void => {
    if (!selectedId) return;
    selectedId = null;
    closeInspector();
    updatePills();
    cameraGoalPos.copy(DEFAULT_CAMERA_POSITION);
    cameraGoalLook.copy(DEFAULT_CAMERA_LOOK);
    emitSfx('whoosh');
    if (reducedMotion) {
      snapCamera();
      applyHaloTargets(true);
      renderStatic();
    }
  };

  const selectArtifact = (id: ArtifactId): void => {
    const runtime = artifactsById.get(id);
    if (!runtime) return;
    selectedId = id;
    openInspector(runtime.copy);
    updatePills();
    emitSfx('click');
    computeCameraGoal(id);
    if (reducedMotion) {
      snapCamera();
      applyHaloTargets(true);
      renderStatic();
    }
  };

  const pickArtifact = (clientX: number, clientY: number): ArtifactId | null => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(pickables, false);
    if (!hits.length) return null;
    const id = (hits[0]?.object.userData as { artifactId?: string } | undefined)?.artifactId;
    return isArtifactId(id) ? id : null;
  };

  const updatePointer = (clientX: number, clientY: number): void => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    pointer.ndcX = THREE.MathUtils.clamp(nx, -1, 1);
    pointer.ndcY = THREE.MathUtils.clamp(ny, -1, 1);
    pointer.targetX = pointer.ndcX;
    pointer.targetY = pointer.ndcY;
    pointer.inside = true;
  };

  const computeCameraGoal = (id: ArtifactId | null): void => {
    if (id) {
      const runtime = artifactsById.get(id);
      if (!runtime) return;
      runtime.root.getWorldPosition(tempWorldPos);
      cameraGoalLook.set(tempWorldPos.x, tempWorldPos.y, tempWorldPos.z);
      const focusFactor = 0.64 + 0.36 * worldScale;
      const distance = runtime.focusDistance * focusFactor;
      cameraGoalPos.set(
        tempWorldPos.x + pointer.smoothX * 0.32,
        tempWorldPos.y + 0.12 + pointer.smoothY * 0.24,
        tempWorldPos.z + distance,
      );
    } else {
      cameraGoalPos.set(
        DEFAULT_CAMERA_POSITION.x + pointer.smoothX * 0.85,
        DEFAULT_CAMERA_POSITION.y + pointer.smoothY * 0.55,
        DEFAULT_CAMERA_POSITION.z,
      );
      cameraGoalLook.set(
        DEFAULT_CAMERA_LOOK.x + pointer.smoothX * 0.35,
        DEFAULT_CAMERA_LOOK.y + pointer.smoothY * 0.22,
        DEFAULT_CAMERA_LOOK.z,
      );
    }
  };

  const snapCamera = (): void => {
    computeCameraGoal(selectedId);
    cameraPos.copy(cameraGoalPos);
    cameraLook.copy(cameraGoalLook);
    camera.position.copy(cameraPos);
    camera.lookAt(cameraLook);
  };

  const snapHalo = (runtime: ArtifactRuntime): number => {
    if (selectedId === runtime.id) return 0.42;
    if (hoveredId === runtime.id) return 0.62;
    return 0.045;
  };

  const applyHaloTargets = (immediate: boolean): void => {
    for (const runtime of artifacts) {
      const target = snapHalo(runtime);
      if (immediate) {
        runtime.haloOpacity = target;
        runtime.haloMaterial.opacity = target;
      }
    }
  };

  const renderStatic = (): void => {
    camera.position.copy(cameraPos);
    camera.lookAt(cameraLook);
    renderer.render(scene, camera);
  };

  const resize = (): void => {
    const rect = frame.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));
    const narrow = isNarrowViewport();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, narrow ? 1.5 : 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * DEFAULT_CAMERA_POSITION.z;
    const halfWidth = halfHeight * camera.aspect;
    worldScale = THREE.MathUtils.clamp((halfWidth - 0.7) / 5.3, 0.34, 1);
    world.scale.setScalar(worldScale);

    if (reducedMotion) {
      if (selectedId) snapCamera();
      renderStatic();
    }
  };

  const resizeObserver = new ResizeObserver(() => {
    resize();
    if (!reducedMotion && !rafId) renderStatic();
  });
  resizeObserver.observe(frame);
  resize();

  // Event listeners
  const listeners = new AbortController();
  const { signal } = listeners;
  let pointerDownX = 0;
  let pointerDownY = 0;

  canvas.addEventListener(
    'pointermove',
    (event) => {
      updatePointer(event.clientX, event.clientY);
      if (event.pointerType === 'touch') return;
      const hit = pickArtifact(event.clientX, event.clientY);
      setHovered(hit);
    },
    { passive: true, signal },
  );

  canvas.addEventListener(
    'pointerleave',
    () => {
      pointer.inside = false;
      pointer.targetX = 0;
      pointer.targetY = 0;
      setHovered(null);
    },
    { signal },
  );

  canvas.addEventListener('pointercancel', () => {
    pointer.inside = false;
    pointer.targetX = 0;
    pointer.targetY = 0;
    setHovered(null);
  }, { signal });

  canvas.addEventListener(
    'pointerdown',
    (event) => {
      pointerDownX = event.clientX;
      pointerDownY = event.clientY;
      if (event.pointerType === 'touch') updatePointer(event.clientX, event.clientY);
    },
    { passive: true, signal },
  );

  canvas.addEventListener(
    'click',
    (event) => {
      if (Math.hypot(event.clientX - pointerDownX, event.clientY - pointerDownY) > 14) return;
      const hit = pickArtifact(event.clientX, event.clientY);
      if (hit) selectArtifact(hit);
    },
    { signal },
  );

  for (const button of pillButtons) {
    button.addEventListener(
      'click',
      () => {
        const id = button.dataset.artifactId;
        if (isArtifactId(id)) selectArtifact(id);
      },
      { signal },
    );
  }

  inspectorReset?.addEventListener('click', resetView, { signal });

  window.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && selectedId) {
        event.preventDefault();
        resetView();
      }
    },
    { signal },
  );

  window.addEventListener(
    'popcornnn:brief-updated',
    (event) => {
      const update = extractBriefUpdate((event as CustomEvent<unknown>).detail);
      if (!update) return;
      briefData = { ...briefData, ...update };
      redrawBrief();
    },
    { signal },
  );

  reducedMotionQuery.addEventListener(
    'change',
    (event) => {
      reducedMotion = event.matches;
      lastFrameTime = performance.now();
      if (reducedMotion) {
        stopLoop();
        snapCamera();
        applyHaloTargets(true);
        renderStatic();
      } else {
        startLoopIfVisible();
      }
    },
    { signal },
  );

  // Animation loop
  let rafId = 0;
  let elapsed = 0;
  let lastFrameTime = performance.now();
  let isVisible = true;

  const springStep = (runtime: ArtifactRuntime, dt: number): void => {
    const stiffness = 48;
    const damping = 9.2;
    const steps = Math.max(1, Math.ceil(dt / 0.016));
    const stepDt = dt / steps;
    for (let step = 0; step < steps; step += 1) {
      tempVecA.copy(runtime.targetOffset).sub(runtime.offset).multiplyScalar(stiffness);
      tempVecA.addScaledVector(runtime.velocity, -damping);
      runtime.velocity.addScaledVector(tempVecA, stepDt);
      runtime.offset.addScaledVector(runtime.velocity, stepDt);
    }
  };

  const updateScene = (dt: number): void => {
    const time = elapsed;

    // Smooth pointer parallax
    const parallaxBlend = 1 - Math.exp(-dt * 5.5);
    pointer.smoothX += (pointer.targetX - pointer.smoothX) * parallaxBlend;
    pointer.smoothY += (pointer.targetY - pointer.smoothY) * parallaxBlend;

    // Compute repulsion target for the nearest artifact
    let nearest: ArtifactRuntime | null = null;
    let nearestDist = Infinity;
    if (pointer.inside && !selectedId) {
      pointerNdc.x = pointer.ndcX;
      pointerNdc.y = pointer.ndcY;
      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(pointerPlane, pointerWorld)) {
        for (const runtime of artifacts) {
          runtime.root.getWorldPosition(tempWorldPos);
          const dx = tempWorldPos.x - pointerWorld.x;
          const dy = tempWorldPos.y - pointerWorld.y;
          const dist = Math.hypot(dx, dy);
          if (dist < nearestDist) {
            nearestDist = dist;
            nearest = runtime;
          }
        }
      }
    }

    const repelRadius = 3.1;
    for (const runtime of artifacts) {
      runtime.targetOffset.set(0, 0, 0);
      if (nearest === runtime && nearestDist < repelRadius) {
        runtime.root.getWorldPosition(tempWorldPos);
        const dx = tempWorldPos.x - pointerWorld.x;
        const dy = tempWorldPos.y - pointerWorld.y;
        const dist = Math.max(0.001, Math.hypot(dx, dy));
        const strength = (1 - dist / repelRadius) * 0.58;
        runtime.targetOffset.set((dx / dist) * strength, (dy / dist) * strength, 0);
      }
      springStep(runtime, dt);

      const hoverTarget = hoveredId === runtime.id ? 1 : 0;
      runtime.hoverAmount += (hoverTarget - runtime.hoverAmount) * (1 - Math.exp(-dt * 9));

      const bobY = Math.sin(time * runtime.floatSpeed + runtime.phase) * runtime.floatAmplitude;
      const swayX = Math.cos(time * runtime.floatSpeed * 0.72 + runtime.phase) * runtime.floatAmplitude * 0.34;
      const sway = Math.sin(time * runtime.floatSpeed * 0.58 + runtime.phase) * runtime.swayAmount;
      runtime.content.position.set(
        runtime.offset.x + swayX,
        runtime.offset.y + bobY,
        runtime.offset.z,
      );
      runtime.content.rotation.set(
        runtime.baseRotation.x + runtime.offset.y * 0.08 + pointer.smoothY * 0.06,
        runtime.baseRotation.y + sway + runtime.offset.x * 0.12 + pointer.smoothX * 0.14,
        runtime.baseRotation.z - runtime.offset.x * 0.1,
      );
      const scaleBoost = 1 + runtime.hoverAmount * 0.035 + (selectedId === runtime.id ? 0.02 : 0);
      runtime.content.scale.setScalar(scaleBoost);

      const proximity =
        nearest === runtime && nearestDist < repelRadius ? 1 - nearestDist / repelRadius : 0;
      const haloGoal =
        selectedId === runtime.id
          ? 0.42
          : hoveredId === runtime.id
            ? 0.64
            : proximity > 0
              ? 0.14 + proximity * 0.3
              : 0.045;
      runtime.haloOpacity += (haloGoal - runtime.haloOpacity) * (1 - Math.exp(-dt * 8));
      runtime.haloMaterial.opacity = runtime.haloOpacity;
      const haloPulse =
        haloGoal > 0.1 ? 1 + Math.sin(time * 2.1 + runtime.phase) * 0.035 : 1;
      runtime.halo.scale.setScalar((runtime.id === 'prism' ? 3.6 : 3.0) * haloPulse);

      for (const spin of runtime.spinNodes) {
        tempQuat.setFromAxisAngle(spin.axis, spin.speed * dt);
        spin.object.quaternion.premultiply(tempQuat);
      }
    }

    if (prismUniforms) prismUniforms.uTime.value = time;

    // Camera flight
    computeCameraGoal(selectedId);
    if (selectedId) {
      const runtime = artifactsById.get(selectedId);
      if (runtime) {
        runtime.content.getWorldPosition(tempWorldPos);
        cameraGoalLook.lerp(tempWorldPos, 0.18);
      }
    }
    const cameraBlend = 1 - Math.exp(-dt * (selectedId ? 3.4 : 4.2));
    cameraPos.lerp(cameraGoalPos, cameraBlend);
    cameraLook.lerp(cameraGoalLook, cameraBlend);
    camera.position.copy(cameraPos);
    camera.lookAt(cameraLook);

    // Living background
    particles.rotation.y += dt * 0.014;
    particles.rotation.x = Math.sin(time * 0.07) * 0.03;
    ringGroup.rotation.z += dt * 0.022;
    const ringPulse = 1 + Math.sin(time * 0.5) * 0.012;
    ringGroup.scale.setScalar(ringPulse);
    backdropGlowMaterial.opacity = 0.18 + Math.sin(time * 0.6) * 0.025;
  };

  const renderFrame = (now: number): void => {
    const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
    lastFrameTime = now;
    elapsed += dt;
    updateScene(dt);
    renderer.render(scene, camera);
  };

  const tick = (now: number): void => {
    if (!isVisible || reducedMotion) {
      rafId = 0;
      return;
    }
    renderFrame(now);
    rafId = requestAnimationFrame(tick);
  };

  const startLoopIfVisible = (): void => {
    if (reducedMotion || !isVisible || rafId || document.hidden) return;
    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(tick);
  };

  const stopLoop = (): void => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      isVisible = Boolean(entry?.isIntersecting);
      if (isVisible) {
        startLoopIfVisible();
      } else {
        stopLoop();
      }
    },
    { threshold: 0.02 },
  );
  intersectionObserver.observe(frame);

  const onVisibilityChange = (): void => {
    if (document.hidden) {
      stopLoop();
    } else {
      lastFrameTime = performance.now();
      startLoopIfVisible();
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange, { signal });

  // Global pointer parallax tracking while within stage, even when over overlays
  window.addEventListener(
    'pointermove',
    (event) => {
      if (!pointer.inside) return;
      if (event.target instanceof Node && frame.contains(event.target)) {
        updatePointer(event.clientX, event.clientY);
      }
    },
    { passive: true, signal },
  );

  // First paint
  applyHaloTargets(true);
  renderStatic();
  if (!reducedMotion) startLoopIfVisible();

  // Cleanup
  let disposed = false;
  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    stopLoop();
    listeners.abort();
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    window.removeEventListener('pagehide', dispose);
    dracoLoader.dispose();
    disposeObject3D(scene);
    if (briefTexture) briefTexture.dispose();
    environmentTexture?.dispose();
    renderer.dispose();
  };
  window.addEventListener('pagehide', dispose);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHeroStage, { once: true });
} else {
  initHeroStage();
}
