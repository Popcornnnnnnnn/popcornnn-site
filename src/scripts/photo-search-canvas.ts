/**
 * Plate 05 · Photo Search — Illuminated Optical Contact-Sheet Light-Table
 *
 * Single HiDPI Canvas 2D rendering eight physical photographic prints on an
 * illuminated museum light-table with spring-damper magnetic clustering,
 * pre-baked silver-gelatin grayscale archive prints, OCR / video evidence
 * overlays, optical scanline sweep, pointer magnetism and visual-seed clicks.
 */

interface PhotoMatch {
  index: number;
  score: string;
  path: string;
}

interface PhotoQuerySpec {
  id: string;
  label: string;
  query: string;
  mode: string;
  latency: string;
  matches: PhotoMatch[];
}

interface PhotoFrameItem {
  frameNo: string;
  title: string;
  meta: string;
  kind: string;
  ocrTag?: string;
  isVideo?: boolean;
}

interface CardState {
  idx: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  vScale: number;
  rot: number;
  vRot: number;
  lift: number;
  vLift: number;
  tx: number;
  ty: number;
  tScale: number;
  tRot: number;
  tLift: number;
  matched: boolean;
  match: PhotoMatch | null;
  matchedAt: number;
}

const SPRING_K = 190;
const SPRING_C = 20;
const SCAN_MS = 380;
const MATCH_SCALE = 1.12;
const ARCHIVE_SCALE = 0.78;
const MAX_DT = 0.032;

const MONO_FONT = '"JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace';
const SANS_FONT = '"Plus Jakarta Sans Variable", "Inter Variable", system-ui, sans-serif';

const OCR_RECTS: Record<number, { x0: number; y0: number; x1: number; y1: number }> = {
  1: { x0: 0.37, y0: 0.56, x1: 0.65, y1: 0.69 },
  4: { x0: 0.22, y0: 0.46, x1: 0.78, y1: 0.64 },
  7: { x0: 0.2, y0: 0.62, x1: 0.39, y1: 0.73 },
};

const KEYWORD_RULES: { re: RegExp; queryId: string }[] = [
  { re: /ocr|receipt|gate|text|board|票|小票|文字|登机|机场|书|design/i, queryId: 'ocr' },
  { re: /rain|night|neon|video|subway|tunnel|雨|夜|视频|地铁|光轨/i, queryId: 'night' },
  { re: /fog|coast|mist|sea|minimal|calm|雾|海|建筑/i, queryId: 'minimal' },
  { re: /sun|gold|warm|desk|coffee|light|日落|暖|桌|咖啡|光/i, queryId: 'sunset' },
];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function hash01(n: number, seed: number): number {
  const raw = Math.sin((n + 1) * 127.1 + seed * 311.7) * 43758.5453;
  return raw - Math.floor(raw);
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = t - 1;
  return 1 + c3 * x * x * x + c1 * x * x;
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
): void {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (maxWidth <= 0) return '';
  if (ctx.measureText(text).width <= maxWidth) return text;
  let lo = 0;
  let hi = text.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    const candidate = `${text.slice(0, mid)}…`;
    if (ctx.measureText(candidate).width <= maxWidth) lo = mid;
    else hi = mid - 1;
  }
  return lo > 0 ? `${text.slice(0, lo)}…` : '';
}

function readJsonScript(root: ParentNode, selector: string): unknown {
  const el =
    root.querySelector<HTMLScriptElement>(selector) ??
    document.querySelector<HTMLScriptElement>(selector);
  if (!el || !el.textContent) return null;
  try {
    return JSON.parse(el.textContent) as unknown;
  } catch {
    return null;
  }
}

function bakeGrayscale(img: HTMLImageElement): HTMLCanvasElement {
  const maxDim = 480;
  const longest = Math.max(img.naturalWidth, img.naturalHeight) || 1;
  const scale = Math.min(1, maxDim / longest);
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d');
  if (!g) return canvas;
  g.drawImage(img, 0, 0, w, h);
  try {
    const imageData = g.getImageData(0, 0, w, h);
    const px = imageData.data;
    for (let i = 0; i < px.length; i += 4) {
      const lum = px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114;
      const silver = clamp((lum - 128) * 0.96 + 132, 0, 255);
      px[i] = clamp(silver * 1.02, 0, 255);
      px[i + 1] = clamp(silver, 0, 255);
      px[i + 2] = clamp(silver * 0.96, 0, 255);
    }
    g.putImageData(imageData, 0, 0);
  } catch {
    /* same-origin images are readable; keep drawn fallback otherwise */
  }
  return canvas;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  srcW: number,
  srcH: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
): void {
  if (srcW <= 0 || srcH <= 0 || dw <= 0 || dh <= 0) return;
  const srcAspect = srcW / srcH;
  const dstAspect = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;
  if (srcAspect > dstAspect) {
    sw = srcH * dstAspect;
    sx = (srcW - sw) / 2;
  } else {
    sh = srcW / dstAspect;
    sy = (srcH - sh) / 2;
  }
  ctx.drawImage(source, sx, sy, sw, sh, dx, dy, dw, dh);
}

export function initPhotoSearchLightTable(): void {
  const plate = document.querySelector<HTMLElement>('[data-photosearch-plate]');
  if (!plate) return;

  const canvasCandidate =
    plate.querySelector<HTMLCanvasElement>('#photo-search-canvas') ??
    document.getElementById('photo-search-canvas');
  if (!canvasCandidate || !(canvasCandidate instanceof HTMLCanvasElement)) return;
  const canvasEl: HTMLCanvasElement = canvasCandidate;

  const context = canvasEl.getContext('2d');
  if (!context) return;
  const ctx: CanvasRenderingContext2D = context;

  const rawQueries = readJsonScript(plate, '#photo-search-queries');
  const queries: PhotoQuerySpec[] = Array.isArray(rawQueries)
    ? (rawQueries as PhotoQuerySpec[]).filter(
        (q) => q && typeof q.id === 'string' && Array.isArray(q.matches),
      )
    : [];
  if (!queries.length) return;

  const rawFrames = readJsonScript(plate, '#photo-search-frames');
  const frames: PhotoFrameItem[] = Array.isArray(rawFrames)
    ? (rawFrames as PhotoFrameItem[])
        .filter((f) => f && typeof f === 'object')
        .slice(0, 8)
        .map((f) => ({
          frameNo: String(f.frameNo ?? ''),
          title: String(f.title ?? ''),
          meta: String(f.meta ?? ''),
          kind: String(f.kind ?? ''),
          ocrTag: typeof f.ocrTag === 'string' ? f.ocrTag : undefined,
          isVideo: Boolean(f.isVideo),
        }))
    : [];
  if (!frames.length) return;

  const inputEl = plate.querySelector<HTMLInputElement>('[data-ps-input]');
  const latencyEl = plate.querySelector<HTMLElement>('[data-ps-latency]');
  const chips = Array.from(plate.querySelectorAll<HTMLButtonElement>('[data-ps-chip]'));

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isReduced = motionQuery.matches;

  let W = 0;
  let H = 0;
  let dpr = 1;
  let cardW = 0;
  let cardH = 0;
  let initialized = false;

  const images: (HTMLImageElement | null)[] = new Array<HTMLImageElement | null>(frames.length).fill(null);
  const grays: (HTMLCanvasElement | null)[] = new Array<HTMLCanvasElement | null>(frames.length).fill(null);

  function normalizeMatches(raw: PhotoMatch[], count: number): PhotoMatch[] {
    const result: PhotoMatch[] = [];
    const seen = new Set<number>();
    if (!Array.isArray(raw)) return result;
    for (const m of raw) {
      if (!m || typeof m.index !== 'number' || !Number.isInteger(m.index)) continue;
      if (m.index < 0 || m.index >= count || seen.has(m.index)) continue;
      seen.add(m.index);
      result.push({
        index: m.index,
        score: String(m.score ?? '0.00'),
        path: String(m.path ?? 'VISUAL'),
      });
    }
    return result;
  }

  let currentMatches = normalizeMatches(queries[0].matches, frames.length);
  const initialMap = new Map<number, PhotoMatch>();
  for (const m of currentMatches) initialMap.set(m.index, m);

  const cards: CardState[] = frames.map((_, idx) => {
    const hit = initialMap.get(idx) ?? null;
    const baseScale = hit ? MATCH_SCALE : ARCHIVE_SCALE;
    return {
      idx,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      scale: baseScale,
      vScale: 0,
      rot: 0,
      vRot: 0,
      lift: 0,
      vLift: 0,
      tx: 0,
      ty: 0,
      tScale: baseScale,
      tRot: 0,
      tLift: 0,
      matched: hit !== null,
      match: hit,
      matchedAt: 0,
    };
  });

  let matchedOrder: CardState[] = [];
  let hoverIndex = -1;
  const pointer = { x: 0, y: 0, inside: false };
  let visible = false;
  let firstReveal = false;
  let rafId = 0;
  let lastTick = 0;
  let scanStart = -1;

  function computeDimensions(): void {
    cardW = Math.min(W * 0.18, H * 0.42, 230);
    cardH = cardW * 0.86;
  }

  function computeTargets(): void {
    if (cardW <= 0 || cardH <= 0) return;

    const focusY = H * 0.285;
    const archiveY = H * 0.755;

    matchedOrder = [];
    for (const m of currentMatches) {
      const card = cards[m.index];
      if (card && card.matched && !matchedOrder.includes(card)) matchedOrder.push(card);
    }

    const mc = matchedOrder.length;
    if (mc > 0) {
      const mw = cardW * MATCH_SCALE;
      const gap = cardW * 0.23;
      const total = mc * mw + (mc - 1) * gap;
      const start = W / 2 - total / 2 + mw / 2;
      matchedOrder.forEach((card, j) => {
        card.tx = start + j * (mw + gap);
        card.ty = focusY;
        card.tScale = MATCH_SCALE;
        const deg = (j - (mc - 1) / 2) * 0.95 + (hash01(card.idx, 7) - 0.5) * 0.35;
        card.tRot = (clamp(deg, -1.2, 1.2) * Math.PI) / 180;
        card.tLift = 0;
      });
    }

    const unmatched = cards.filter((c) => !c.matched).sort((a, b) => a.idx - b.idx);
    const k = unmatched.length;
    if (k > 0) {
      const edge = cardW * 0.44;
      const usable = Math.max(1, W - edge * 2);
      const step = usable / k;
      unmatched.forEach((card, j) => {
        const jitterX = (hash01(card.idx, 11) - 0.5) * step * 0.22;
        const jitterY = (hash01(card.idx, 17) - 0.5) * H * 0.09;
        card.tx = clamp(edge + (j + 0.5) * step + jitterX, cardW * 0.45, W - cardW * 0.45);
        card.ty = clamp(archiveY + jitterY, H * 0.66, H * 0.88);
        card.tScale = ARCHIVE_SCALE;
        card.tRot = ((hash01(card.idx, 23) * 2 - 1) * 4 * Math.PI) / 180;
        card.tLift = 0;
      });
    }

    for (const card of cards) {
      if (card.idx === hoverIndex) {
        card.tLift = 1;
        card.tScale += 0.05;
      }
    }
  }

  function snapCards(): void {
    for (const card of cards) {
      card.x = card.tx;
      card.y = card.ty;
      card.scale = card.tScale;
      card.rot = card.tRot;
      card.lift = card.tLift;
      card.vx = 0;
      card.vy = 0;
      card.vScale = 0;
      card.vRot = 0;
      card.vLift = 0;
    }
  }

  function stepSprings(dt: number): void {
    for (const card of cards) {
      card.vx += (SPRING_K * (card.tx - card.x) - SPRING_C * card.vx) * dt;
      card.x += card.vx * dt;
      card.vy += (SPRING_K * (card.ty - card.y) - SPRING_C * card.vy) * dt;
      card.y += card.vy * dt;
      card.vScale += (SPRING_K * (card.tScale - card.scale) - SPRING_C * card.vScale) * dt;
      card.scale += card.vScale * dt;
      card.vRot += (SPRING_K * (card.tRot - card.rot) - SPRING_C * card.vRot) * dt;
      card.rot += card.vRot * dt;
      card.vLift += (SPRING_K * (card.tLift - card.lift) - SPRING_C * card.vLift) * dt;
      card.lift += card.vLift * dt;
    }
  }

  function allSettled(): boolean {
    let maxDelta = 0;
    let maxVel = 0;
    for (const card of cards) {
      maxDelta = Math.max(
        maxDelta,
        Math.abs(card.tx - card.x),
        Math.abs(card.ty - card.y),
        Math.abs(card.tScale - card.scale),
        Math.abs(card.tRot - card.rot),
        Math.abs(card.tLift - card.lift),
      );
      maxVel = Math.max(
        maxVel,
        Math.abs(card.vx),
        Math.abs(card.vy),
        Math.abs(card.vScale),
        Math.abs(card.vRot),
        Math.abs(card.vLift),
      );
    }
    return maxDelta < 0.002 && maxVel < 0.002;
  }

  function hasMatchedVideo(): boolean {
    return cards.some((c) => c.matched && frames[c.idx]?.isVideo === true);
  }

  function needsAnimation(now: number): boolean {
    if (isReduced) return false;
    if (!allSettled()) return true;
    if (scanStart >= 0 && now - scanStart < SCAN_MS) return true;
    if (hasMatchedVideo()) return true;
    return false;
  }

  function drawOrder(): CardState[] {
    return cards.slice().sort((a, b) => {
      const za = (a.matched ? 2 : 0) + (a.idx === hoverIndex ? 1 : 0);
      const zb = (b.matched ? 2 : 0) + (b.idx === hoverIndex ? 1 : 0);
      return za - zb || a.idx - b.idx;
    });
  }

  function hitTest(px: number, py: number): number {
    if (cardW <= 0 || cardH <= 0) return -1;
    const order = drawOrder();
    for (let i = order.length - 1; i >= 0; i--) {
      const card = order[i];
      if (card.scale <= 0.01) continue;
      const liftY = card.lift * cardH * 0.035;
      const dx = px - card.x;
      const dy = py - (card.y - liftY);
      const rot = card.rot + clamp(card.vx * 0.00035, -0.09, 0.09);
      const cos = Math.cos(rot);
      const sin = Math.sin(rot);
      const lx = (dx * cos + dy * sin) / card.scale;
      const ly = (-dx * sin + dy * cos) / card.scale;
      if (Math.abs(lx) <= cardW / 2 && Math.abs(ly) <= cardH / 2) return card.idx;
    }
    return -1;
  }

  function drawBackdrop(): void {
    ctx.fillStyle = '#f6f5f2';
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(
      W * 0.5,
      H * 0.24,
      Math.min(W, H) * 0.03,
      W * 0.5,
      H * 0.24,
      Math.max(W, H) * 0.72,
    );
    glow.addColorStop(0, 'rgba(255,255,255,0.98)');
    glow.addColorStop(0.42, 'rgba(255,255,255,0.62)');
    glow.addColorStop(1, 'rgba(246,245,242,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    const vignette = ctx.createRadialGradient(
      W * 0.5,
      H * 0.48,
      Math.min(W, H) * 0.35,
      W * 0.5,
      H * 0.48,
      Math.max(W, H) * 0.78,
    );
    vignette.addColorStop(0, 'rgba(22,20,17,0)');
    vignette.addColorStop(1, 'rgba(22,20,17,0.075)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);

    const splitY = H * 0.53;
    ctx.save();
    ctx.strokeStyle = 'rgba(10,10,10,0.07)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.moveTo(12, splitY);
    ctx.lineTo(W - 12, splitY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(10,10,10,0.32)';
    ctx.font = `600 8px ${MONO_FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('OPTICAL FOCUS', 22, 7);
    ctx.fillText('ARCHIVE TRAY', 13, splitY + 7);

    ctx.strokeStyle = 'rgba(10,10,10,0.14)';
    ctx.lineWidth = 1;
    const crossMarks: [number, number][] = [
      [8, 8],
      [W - 8, 8],
      [8, H - 8],
      [W - 8, H - 8],
    ];
    for (const [cx, cy] of crossMarks) {
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy);
      ctx.lineTo(cx + 4, cy);
      ctx.moveTo(cx, cy - 4);
      ctx.lineTo(cx, cy + 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawThreads(now: number): void {
    if (matchedOrder.length < 2) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,68,0,0.55)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 4]);
    ctx.lineDashOffset = isReduced ? 0 : -((now / 1000) * 8) % 9;
    ctx.beginPath();
    for (let i = 0; i < matchedOrder.length - 1; i++) {
      const a = matchedOrder[i];
      const b = matchedOrder[i + 1];
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawPlaceholder(x: number, y: number, w: number, h: number, frame: PhotoFrameItem, matched: boolean): void {
    const gradient = ctx.createLinearGradient(x, y, x + w, y + h);
    gradient.addColorStop(0, matched ? '#e9e7e2' : '#e4e2dd');
    gradient.addColorStop(1, matched ? '#d6d4ce' : '#cfcdc7');
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = 'rgba(10,10,10,0.16)';
    ctx.lineWidth = 1;
    const cx = x + w / 2;
    const cy = y + h * 0.46;
    const r = Math.min(w, h) * 0.12;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + w * 0.24, y + h * 0.68);
    ctx.lineTo(x + w * 0.41, y + h * 0.47);
    ctx.lineTo(x + w * 0.55, y + h * 0.62);
    ctx.lineTo(x + w * 0.67, y + h * 0.5);
    ctx.lineTo(x + w * 0.78, y + h * 0.68);
    ctx.stroke();

    ctx.fillStyle = 'rgba(10,10,10,0.34)';
    ctx.font = `600 ${Math.max(6.5, cardW * 0.048)}px ${MONO_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`FRAME ${frame.frameNo}`, cx, y + h * 0.82);
  }

  function drawOcrEvidence(
    card: CardState,
    frame: PhotoFrameItem,
    px: number,
    py: number,
    pw: number,
    ph: number,
  ): void {
    if (!card.matched || !frame.ocrTag) return;
    const rect = OCR_RECTS[card.idx];
    if (!rect) return;
    const bx = px + rect.x0 * pw;
    const by = py + rect.y0 * ph;
    const bw = (rect.x1 - rect.x0) * pw;
    const bh = (rect.y1 - rect.y0) * ph;

    ctx.save();
    ctx.strokeStyle = '#FF4400';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(Math.round(bx) + 0.5, Math.round(by) + 0.5, Math.round(bw), Math.round(bh));

    const fs = Math.max(6.2, cardW * 0.046);
    ctx.font = `700 ${fs}px ${MONO_FONT}`;
    const label = frame.ocrTag;
    const tw = ctx.measureText(label).width;
    const lw = tw + 7;
    const lh = fs + 5;
    let lx = bx;
    let ly = by - lh - 2;
    if (ly < py + 2) {
      ly = by + 2;
      lx = bx + 2;
    }
    lx = clamp(lx, px + 2, px + pw - lw - 2);
    ly = clamp(ly, py + 2, py + ph - lh - 2);

    ctx.fillStyle = 'rgba(255,68,0,0.94)';
    roundedRectPath(ctx, lx, ly, lw, lh, 1.5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + 3.5, ly + lh / 2 + 0.4);
    ctx.restore();
  }

  function drawVideoEvidence(
    card: CardState,
    frame: PhotoFrameItem,
    px: number,
    py: number,
    pw: number,
    ph: number,
    now: number,
  ): void {
    if (!card.matched || !frame.isVideo) return;
    const timeMatch = frame.meta.match(/(\d{1,2}):(\d{2})/);
    const duration = timeMatch ? Math.max(1, Number(timeMatch[1]) * 60 + Number(timeMatch[2])) : 12;
    const timeLabel = timeMatch ? timeMatch[0] : '00:12';

    const stripH = Math.max(11, ph * 0.145);
    const sy = py + ph - stripH;
    ctx.save();
    ctx.fillStyle = 'rgba(8,8,10,0.74)';
    ctx.fillRect(px, sy, pw, stripH);

    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1;
    const tickGap = Math.max(5, pw * 0.06);
    for (let tx = px + 4; tx < px + pw - 4; tx += tickGap) {
      ctx.beginPath();
      ctx.moveTo(tx, sy + stripH * 0.3);
      ctx.lineTo(tx, sy + stripH * 0.58);
      ctx.stroke();
    }

    const lineStart = px + 6;
    const lineEnd = px + pw - 6;
    const lineY = sy + stripH * 0.56;
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.moveTo(lineStart, lineY);
    ctx.lineTo(lineEnd, lineY);
    ctx.stroke();

    const playT = isReduced
      ? 0.32
      : ((now / 1000) % duration) / duration;
    const playX = lineStart + (lineEnd - lineStart) * playT;
    ctx.strokeStyle = '#FF4400';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(lineStart, lineY);
    ctx.lineTo(playX, lineY);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(playX, lineY, Math.max(2.8, ph * 0.028), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FF4400';
    ctx.beginPath();
    ctx.arc(playX, lineY, Math.max(1.6, ph * 0.017), 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    ctx.font = `600 ${Math.max(6.2, ph * 0.072)}px ${MONO_FONT}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(timeLabel, px + pw - 5, sy + stripH * 0.48);
    ctx.restore();
  }

  function drawCard(card: CardState, frame: PhotoFrameItem, now: number): void {
    const matched = card.matched;
    const bank = clamp(card.vx * 0.00035, -0.09, 0.09);
    const rot = card.rot + bank;
    const liftY = card.lift * cardH * 0.035;
    const hw = cardW / 2;
    const hh = cardH / 2;
    const pad = cardW * 0.055;
    const footerH = cardW * 0.125;
    const px = -hw + pad;
    const py = -hh + pad;
    const pw = cardW - pad * 2;
    const ph = cardH - pad * 2 - footerH;

    ctx.save();
    ctx.translate(card.x, card.y - liftY);
    ctx.rotate(rot);
    ctx.scale(card.scale, card.scale);

    let shadowX = 0;
    let shadowY = 9 + card.lift * 6;
    if (pointer.inside && card.lift > 0.01) {
      const dx = pointer.x - card.x;
      const dy = pointer.y - card.y;
      const len = Math.hypot(dx, dy);
      if (len > 0.001) {
        const nx = dx / len;
        const ny = dy / len;
        const reach = 8 + card.lift * 6;
        shadowX = -nx * reach;
        shadowY = 10 + card.lift * 6 - ny * reach;
      }
    }

    ctx.save();
    ctx.shadowColor = matched ? 'rgba(10,10,12,0.18)' : 'rgba(10,10,12,0.10)';
    ctx.shadowBlur = matched ? 18 + card.lift * 14 : 10 + card.lift * 12;
    ctx.shadowOffsetX = shadowX;
    ctx.shadowOffsetY = shadowY;
    ctx.fillStyle = matched ? '#fffefc' : '#fbfaf7';
    roundedRectPath(ctx, -hw, -hh, cardW, cardH, Math.max(2, cardW * 0.016));
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = matched ? 'rgba(10,10,10,0.16)' : 'rgba(10,10,10,0.09)';
    ctx.lineWidth = 1;
    roundedRectPath(ctx, -hw, -hh, cardW, cardH, Math.max(2, cardW * 0.016));
    ctx.stroke();

    ctx.save();
    roundedRectPath(ctx, px, py, pw, ph, 1);
    ctx.clip();

    if (matched) {
      const img = images[card.idx];
      if (img) {
        drawCoverImage(ctx, img, img.naturalWidth, img.naturalHeight, px, py, pw, ph);
      } else {
        drawPlaceholder(px, py, pw, ph, frame, true);
      }
    } else {
      const gray = grays[card.idx];
      if (gray) {
        ctx.globalAlpha = card.lift > 0.4 ? 0.94 : 0.72;
        drawCoverImage(ctx, gray, gray.width, gray.height, px, py, pw, ph);
        ctx.globalAlpha = 1;
      } else {
        drawPlaceholder(px, py, pw, ph, frame, false);
      }
    }

    drawOcrEvidence(card, frame, px, py, pw, ph);
    drawVideoEvidence(card, frame, px, py, pw, ph, now);
    ctx.restore();

    ctx.strokeStyle = 'rgba(10,10,10,0.16)';
    ctx.lineWidth = 1;
    roundedRectPath(ctx, px, py, pw, ph, 1);
    ctx.stroke();

    if (matched) {
      const inset = Math.max(2, cardW * 0.022);
      const x0 = px + inset;
      const y0 = py + inset;
      const x1 = px + pw - inset;
      const y1 = py + ph - inset;
      const arm = Math.max(8, cardW * 0.085);
      ctx.strokeStyle = '#FF4400';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x0, y0 + arm);
      ctx.lineTo(x0, y0);
      ctx.lineTo(x0 + arm, y0);
      ctx.moveTo(x1 - arm, y0);
      ctx.lineTo(x1, y0);
      ctx.lineTo(x1, y0 + arm);
      ctx.moveTo(x0, y1 - arm);
      ctx.lineTo(x0, y1);
      ctx.lineTo(x0 + arm, y1);
      ctx.moveTo(x1 - arm, y1);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x1, y1 - arm);
      ctx.stroke();
    }

    if (matched && card.match) {
      const t = isReduced ? 1 : clamp((now - card.matchedAt) / 240, 0, 1);
      const popScale = 0.55 + 0.45 * easeOutBack(t);
      const alpha = isReduced ? 1 : Math.min(1, t * 1.8);
      const text = `${card.match.score} · ${card.match.path}`;
      const fs = Math.max(7.4, cardW * 0.056);
      ctx.save();
      ctx.font = `700 ${fs}px ${MONO_FONT}`;
      const tw = ctx.measureText(text).width;
      const pillW = tw + 9;
      const pillH = fs + 5.5;
      const pillCx = px + pw - 5 - pillW / 2;
      const pillCy = py + 5 + pillH / 2;
      ctx.translate(pillCx, pillCy);
      ctx.scale(popScale, popScale);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(10,10,10,0.9)';
      roundedRectPath(ctx, -pillW / 2, -pillH / 2, pillW, pillH, 1.5);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 0, 0.4);
      ctx.restore();
    }

    ctx.save();
    const fsNo = Math.max(7.2, cardW * 0.054);
    const footerY = py + ph + footerH * 0.56;
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${fsNo}px ${MONO_FONT}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = matched ? '#57544f' : '#8a8780';
    const noText = frame.frameNo;
    const noW = ctx.measureText(noText).width;
    ctx.fillText(noText, -hw + pad, footerY);
    ctx.font = `500 ${fsNo * 1.12}px ${SANS_FONT}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = matched ? '#141414' : '#6e6b66';
    const titleMax = Math.max(10, cardW - pad * 2 - noW - 6);
    ctx.fillText(fitText(ctx, frame.title, titleMax), hw - pad, footerY + 0.3);
    ctx.restore();

    ctx.restore();
  }

  function drawScanline(now: number): void {
    if (isReduced || scanStart < 0) return;
    const progress = (now - scanStart) / SCAN_MS;
    if (progress < 0 || progress >= 1) return;
    const x = progress * W;
    const trail = Math.min(120, W * 0.18);
    const gradient = ctx.createLinearGradient(x - trail, 0, x, 0);
    gradient.addColorStop(0, 'rgba(255,68,0,0)');
    gradient.addColorStop(0.75, 'rgba(255,68,0,0.10)');
    gradient.addColorStop(1, 'rgba(255,68,0,0.24)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x - trail, 0, trail, H);
    ctx.fillStyle = 'rgba(255,68,0,0.14)';
    ctx.fillRect(x - 4, 0, 8, H);
    ctx.fillStyle = 'rgba(255,68,0,0.86)';
    ctx.fillRect(x - 0.75, 0, 1.5, H);
  }

  function drawScene(now: number): void {
    if (W < 8 || H < 8 || cardW <= 0) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    drawBackdrop();
    drawThreads(now);
    const order = drawOrder();
    for (const card of order) {
      const frame = frames[card.idx];
      if (frame) drawCard(card, frame, now);
    }
    drawScanline(now);
  }

  function tick(now: number): void {
    rafId = 0;
    if (!visible || isReduced) {
      lastTick = 0;
      return;
    }
    const dt =
      lastTick > 0
        ? clamp((now - lastTick) / 1000, 0.001, MAX_DT)
        : 1 / 60;
    lastTick = now;
    stepSprings(dt);
    drawScene(now);
    if (scanStart >= 0 && now - scanStart >= SCAN_MS) scanStart = -1;
    if (needsAnimation(now)) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      lastTick = 0;
    }
  }

  function startLoop(): void {
    if (isReduced || !visible || rafId !== 0) return;
    lastTick = 0;
    rafId = window.requestAnimationFrame(tick);
  }

  function stopLoop(): void {
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastTick = 0;
  }

  function kick(now: number): void {
    if (!visible) return;
    if (isReduced) {
      snapCards();
      drawScene(now);
      return;
    }
    if (rafId === 0) {
      lastTick = 0;
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function updateDom(selectedChipId: string | null, latencyText: string): void {
    chips.forEach((chip) => {
      const id = chip.getAttribute('data-ps-chip');
      chip.setAttribute(
        'aria-selected',
        selectedChipId !== null && id === selectedChipId ? 'true' : 'false',
      );
    });
    if (latencyEl) latencyEl.textContent = latencyText;
  }

  function applyMatches(
    rawMatches: PhotoMatch[],
    latencyText: string,
    selectedChipId: string | null,
    now: number,
  ): void {
    const valid = normalizeMatches(rawMatches, cards.length);
    const map = new Map<number, PhotoMatch>();
    for (const m of valid) map.set(m.index, m);
    currentMatches = valid;
    for (const card of cards) {
      card.matched = map.has(card.idx);
      card.match = map.get(card.idx) ?? null;
      card.matchedAt = now;
    }
    computeTargets();
    updateDom(selectedChipId, latencyText);
    scanStart = isReduced ? -1 : now;
    if (isReduced) {
      snapCards();
      drawScene(now);
    } else {
      kick(now);
    }
  }

  function selectPreset(id: string, syncInput: boolean, now: number): void {
    const spec = queries.find((q) => q.id === id) ?? queries[0];
    if (!spec) return;
    if (syncInput && inputEl) inputEl.value = spec.query;
    applyMatches(spec.matches, spec.latency, spec.id, now);
  }

  function applySeed(index: number, now: number): void {
    const preset =
      queries.find((q) => q.matches.some((m) => m.index === index)) ?? queries[0];
    if (!preset) return;

    const seed: PhotoMatch = { index, score: '1.00', path: 'SEED' };
    const neighbors: PhotoMatch[] = [];
    const used = new Set<number>([index]);

    for (const m of preset.matches) {
      if (neighbors.length >= 2) break;
      if (!used.has(m.index) && m.index >= 0 && m.index < cards.length) {
        used.add(m.index);
        neighbors.push({ index: m.index, score: m.score, path: m.path });
      }
    }

    if (neighbors.length < 2) {
      for (const q of queries) {
        if (neighbors.length >= 2) break;
        for (const m of q.matches) {
          if (neighbors.length >= 2) break;
          if (!used.has(m.index) && m.index >= 0 && m.index < cards.length) {
            used.add(m.index);
            neighbors.push({ index: m.index, score: m.score, path: m.path });
          }
        }
      }
    }

    let fallbackIdx = 0;
    while (neighbors.length < 2 && fallbackIdx < cards.length) {
      if (!used.has(fallbackIdx)) {
        used.add(fallbackIdx);
        neighbors.push({
          index: fallbackIdx,
          score: neighbors.length === 0 ? '0.78' : '0.74',
          path: 'VISUAL',
        });
      }
      fallbackIdx++;
    }

    const matches = [seed, ...neighbors];
    if (inputEl) inputEl.value = preset.query;
    applyMatches(matches, `SEED 1.00 · ${matches.length} HITS`, preset.id, now);
  }

  function resize(): void {
    const rect = canvasEl.getBoundingClientRect();
    W = rect.width;
    H = rect.height;
    if (W < 8 || H < 8) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const bw = Math.max(1, Math.round(W * dpr));
    const bh = Math.max(1, Math.round(H * dpr));
    if (canvasEl.width !== bw || canvasEl.height !== bh) {
      canvasEl.width = bw;
      canvasEl.height = bh;
    }
    computeDimensions();
    computeTargets();
    if (!initialized) {
      initialized = true;
      snapCards();
    } else if (isReduced) {
      snapCards();
    }
    const now = performance.now();
    drawScene(now);
    if (visible && !isReduced && needsAnimation(now)) startLoop();
  }

  canvasEl.style.touchAction = 'manipulation';

  canvasEl.addEventListener('pointermove', (event) => {
    const rect = canvasEl.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.inside = true;
    const hit = hitTest(pointer.x, pointer.y);
    if (hit !== hoverIndex) {
      hoverIndex = hit;
      canvasEl.style.cursor = hit >= 0 ? 'pointer' : 'default';
      computeTargets();
      kick(performance.now());
    } else if (isReduced && hit >= 0) {
      drawScene(performance.now());
    }
  });

  canvasEl.addEventListener('pointerleave', () => {
    pointer.inside = false;
    if (hoverIndex !== -1) {
      hoverIndex = -1;
      canvasEl.style.cursor = 'default';
      computeTargets();
      kick(performance.now());
    }
  });

  canvasEl.addEventListener('click', (event) => {
    const rect = canvasEl.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    const idx = hitTest(px, py);
    if (idx >= 0) {
      event.stopPropagation();
      applySeed(idx, performance.now());
    }
  });

  chips.forEach((chip) => {
    chip.addEventListener('click', (event) => {
      event.preventDefault();
      const id = chip.getAttribute('data-ps-chip') || '';
      selectPreset(id, true, performance.now());
    });
  });

  if (inputEl) {
    let debounceTimer = 0;
    inputEl.addEventListener('input', () => {
      window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => {
        const val = inputEl.value.trim();
        const now = performance.now();
        if (!val) {
          selectPreset(queries[0].id, true, now);
          return;
        }
        const rule = KEYWORD_RULES.find((r) => r.re.test(val));
        const spec = rule ? queries.find((q) => q.id === rule.queryId) : undefined;
        if (spec) {
          applyMatches(spec.matches, spec.latency, spec.id, now);
        } else {
          applyMatches(queries[0].matches, queries[0].latency, null, now);
        }
      }, 150);
    });
  }

  frames.forEach((_, idx) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      images[idx] = img;
      grays[idx] = bakeGrayscale(img);
      if (visible && rafId === 0) drawScene(performance.now());
    };
    img.onerror = () => {
      /* keep clean neutral placeholder card */
    };
    img.src = `/showcase/ps-${String(idx + 1).padStart(2, '0')}.webp`;
  });

  const resizeObserver = new ResizeObserver(() => {
    resize();
  });
  resizeObserver.observe(canvasEl);
  window.addEventListener('resize', resize);

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      const nowVisible = entries.some((entry) => entry.isIntersecting);
      if (nowVisible === visible) return;
      visible = nowVisible;
      if (visible) {
        const now = performance.now();
        if (!firstReveal) {
          firstReveal = true;
          for (const card of cards) {
            if (card.matched) card.matchedAt = now;
          }
          if (!isReduced) scanStart = now;
        }
        if (isReduced) {
          snapCards();
          drawScene(now);
        } else {
          drawScene(now);
          if (needsAnimation(now)) startLoop();
        }
      } else {
        stopLoop();
      }
    },
    { threshold: 0.01 },
  );
  intersectionObserver.observe(canvasEl);

  const onMotionChange = (event: MediaQueryListEvent): void => {
    isReduced = event.matches;
    if (isReduced) {
      stopLoop();
      scanStart = -1;
      snapCards();
      drawScene(performance.now());
    } else if (visible) {
      kick(performance.now());
    }
  };
  motionQuery.addEventListener('change', onMotionChange);

  const onVisibilityChange = (): void => {
    if (document.hidden) {
      stopLoop();
    } else if (visible && !isReduced) {
      if (needsAnimation(performance.now())) startLoop();
      else drawScene(performance.now());
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  resize();
}
