import { isAnimationFrozen } from './verify-params';

interface DecodedMcpData {
  header: string;
  contact: string;
  line1: string;
  line2: string;
  badge: string;
}

interface CipherCell {
  col: number;
  row: number;
  x: number;
  y: number;
  text: string;
  b1: string;
  b2: string;
  shimmer: boolean;
}

const TAU = Math.PI * 2;
const ACCENT = '#ff4400';
const HAIRLINE = '#d8d8d8';
const INK = '#111111';
const MUTED = '#c7c7cc';
const LED_GREEN = '#16a34a';
const MONO_FONT = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
const SANS_FONT = '"Inter", "Space Grotesk", system-ui, sans-serif';

const MCP_FALLBACK_DECODED: DecodedMcpData = {
  header: 'DECRYPTED · LOCAL SQLITE (18ms)',
  contact: 'Dossier · Alex (3 shared groups)',
  line1: '142 msgs indexed · 2 open loops',
  line2: '3 recalled msgs preserved · 0 cloud',
  badge: 'FTS5 + VISION OCR',
};

const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches || isAnimationFrozen();

const getClockNow = (): number => (isAnimationFrozen() ? 0 : performance.now());

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const hashInt = (a: number, b: number, seed: number): number => {
  let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 1, 668265263) ^ Math.imul(seed + 1, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return h >>> 0;
};

const toHexByte = (value: number): string =>
  (value & 0xff).toString(16).toUpperCase().padStart(2, '0');

const sizeCanvas = (
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
): { w: number; h: number } => {
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(0, Math.round(rect.width));
  const h = Math.max(0, Math.round(rect.height));
  if (w === 0 || h === 0) return { w: 0, h: 0 };
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const bw = Math.round(w * dpr);
  const bh = Math.round(h * dpr);
  if (canvas.width !== bw || canvas.height !== bh) {
    canvas.width = bw;
    canvas.height = bh;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w, h };
};

const watchVisibility = (target: Element, onChange: (visible: boolean) => void): void => {
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[entries.length - 1];
      if (!entry) return;
      onChange(entry.isIntersecting);
    },
    { root: null, rootMargin: '0px', threshold: 0.01 },
  );
  observer.observe(target);
};

const parseMcpDecoded = (raw: string): DecodedMcpData => {
  if (!raw.trim()) return MCP_FALLBACK_DECODED;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return MCP_FALLBACK_DECODED;
    const source = parsed as Record<string, unknown>;
    const pick = (key: keyof DecodedMcpData): string =>
      typeof source[key] === 'string' ? (source[key] as string) : MCP_FALLBACK_DECODED[key];
    return {
      header: pick('header'),
      contact: pick('contact'),
      line1: pick('line1'),
      line2: pick('line2'),
      badge: pick('badge'),
    };
  } catch {
    return MCP_FALLBACK_DECODED;
  }
};

function initMcpLoupe(): void {
  const plate = document.querySelector<HTMLElement>('[data-mcp-plate]');
  if (!plate) return;

  const canvas = plate.querySelector<HTMLCanvasElement>('#mcp-loupe-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const decoded = parseMcpDecoded(document.getElementById('mcp-decoded-data')?.textContent ?? '');

  let cssW = 0;
  let cssH = 0;
  let radius = 88;
  let cells: CipherCell[] = [];
  let lensX = 0;
  let lensY = 0;
  let targetX = 0;
  let targetY = 0;
  let hasLens = false;
  let pointerActive = false;
  let pointerType: 'mouse' | 'touch' | 'pen' = 'mouse';
  let lastPointerTime = 0;
  let rafId = 0;
  let visible = false;
  let lastFrame = 0;

  const rebuildCells = (): void => {
    cells = [];
    if (cssW <= 0 || cssH <= 0) return;
    const cellW = 68;
    const cellH = 20;
    const padX = 18;
    const padY = 18;
    const cols = Math.ceil((cssW - padX) / cellW);
    const rows = Math.ceil((cssH - padY) / cellH);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const b0 = toHexByte(hashInt(col, row, 1));
        const b1 = toHexByte(hashInt(col, row, 2));
        const b2 = toHexByte(hashInt(col, row, 3));
        cells.push({
          col,
          row,
          x: padX + col * cellW,
          y: padY + row * cellH + cellH / 2,
          text: `${b0} ${b1} ${b2}`,
          b1,
          b2,
          shimmer: hashInt(col, row, 99) % 100 < 2,
        });
      }
    }
  };

  const drawDecodedLayer = (w: number, h: number): void => {
    const padX = Math.max(24, Math.min(48, w * 0.07));
    const bw = Math.max(220, w - padX * 2);
    const bx = (w - bw) / 2;
    const cy = h / 2;
    const top = cy - 88;

    // Subtle full-bleed decrypted Swiss technical dot-grid so lens never shows empty space
    ctx.fillStyle = 'rgba(17,17,17,0.06)';
    for (let gx = 16; gx < w; gx += 20) {
      for (let gy = 16; gy < h; gy += 20) {
        ctx.fillRect(gx, gy, 1.2, 1.2);
      }
    }

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    // Upper full-bleed SQLite telemetry strip (visible when lens sweeps high)
    ctx.font = `500 9.5px ${MONO_FONT}`;
    ctx.fillStyle = 'rgba(17,17,17,0.44)';
    ctx.fillText('PRAGMA cipher_page_size = 4096   ·   SQLITE3 WAL   ·   0 CLOUD', padX, Math.max(22, top - 44), bw);
    ctx.strokeStyle = 'rgba(17,17,17,0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, Math.max(34, top - 30));
    ctx.lineTo(w - padX, Math.max(34, top - 30));
    ctx.stroke();

    // Primary center decrypted dossier header
    ctx.beginPath();
    ctx.arc(bx + 4, top + 11, 2.8, 0, TAU);
    ctx.fillStyle = LED_GREEN;
    ctx.fill();

    ctx.font = `600 10.5px ${MONO_FONT}`;
    ctx.fillStyle = INK;
    ctx.fillText(decoded.header, bx + 15, top + 11, Math.max(40, bw - 15));

    ctx.strokeStyle = HAIRLINE;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx + 0.5, top + 27.5);
    ctx.lineTo(bx + bw + 0.5, top + 27.5);
    ctx.stroke();

    // 3-node social relationship mini-graph
    const n1x = bx + 10;
    const n1y = top + 64;
    const n2x = bx + 32;
    const n2y = top + 46;
    const n3x = bx + 54;
    const n3y = top + 64;

    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(n1x, n1y);
    ctx.lineTo(n2x, n2y);
    ctx.lineTo(n3x, n3y);
    ctx.moveTo(n1x, n1y);
    ctx.lineTo(n3x, n3y);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(n1x, n1y, 3.2, 0, TAU);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(n3x, n3y, 3.2, 0, TAU);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(n2x, n2y, 8.5, 0, TAU);
    ctx.fillStyle = 'rgba(255,68,0,0.16)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(n2x, n2y, 3.8, 0, TAU);
    ctx.fillStyle = ACCENT;
    ctx.fill();

    ctx.font = `600 15px ${SANS_FONT}`;
    ctx.fillStyle = INK;
    ctx.fillText(decoded.contact, bx + 72, top + 57, Math.max(60, bw - 76));

    ctx.font = `13.5px ${SANS_FONT}`;
    ctx.fillStyle = 'rgba(17,17,17,0.88)';
    ctx.fillText(decoded.line1, bx, top + 104, bw);
    ctx.fillText(decoded.line2, bx, top + 128, bw);

    ctx.font = `600 10px ${MONO_FONT}`;
    const badgeW = Math.min(bw, ctx.measureText(decoded.badge).width + 18);
    const pillY = top + 150;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, pillY + 0.5, badgeW, 22);
    ctx.fillStyle = INK;
    ctx.fillText(decoded.badge, bx + 9, pillY + 12, Math.max(30, badgeW - 16));

    // Lower decrypted table index strip (visible when lens sweeps low)
    const botY = Math.min(h - 22, top + 206);
    ctx.strokeStyle = 'rgba(17,17,17,0.08)';
    ctx.beginPath();
    ctx.moveTo(padX, botY - 14);
    ctx.lineTo(w - padX, botY - 14);
    ctx.stroke();
    ctx.font = `500 9.5px ${MONO_FONT}`;
    ctx.fillStyle = 'rgba(17,17,17,0.44)';
    ctx.fillText('MSG_0.DB  ·  FTS5 INDEXED  ·  ANTI-RECALL VAULT OK', padX, botY, bw);
  };

  const draw = (now: number): void => {
    if (cssW <= 0 || cssH <= 0) return;
    const w = cssW;
    const h = cssH;
    const shimmerStep = Math.floor(now / 1100);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    ctx.font = `11px ${MONO_FONT}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    for (const cell of cells) {
      let text = cell.text;
      if (cell.shimmer) {
        const byte0 = toHexByte(hashInt(cell.col, cell.row, shimmerStep));
        text = `${byte0} ${cell.b1} ${cell.b2}`;
        ctx.fillStyle = '#b6b6bf';
      } else {
        ctx.fillStyle = MUTED;
      }
      ctx.fillText(text, cell.x, cell.y);
    }

    const R = radius;

    ctx.save();
    ctx.beginPath();
    ctx.arc(lensX, lensY, R, 0, TAU);
    ctx.clip();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(lensX - R - 1, lensY - R - 1, R * 2 + 2, R * 2 + 2);
    drawDecodedLayer(w, h);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(lensX, lensY, R, 0, TAU);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(lensX, lensY, Math.max(6, R - 9), -2.42, -1.74);
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.stroke();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'butt';
    for (let i = 0; i < 4; i++) {
      const angle = i * (TAU / 4);
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      ctx.beginPath();
      ctx.moveTo(lensX + cosA * (R - 3), lensY + sinA * (R - 3));
      ctx.lineTo(lensX + cosA * (R + 5), lensY + sinA * (R + 5));
      ctx.stroke();
    }

    const rimAngle = -Math.PI / 4;
    ctx.beginPath();
    ctx.arc(lensX + Math.cos(rimAngle) * R, lensY + Math.sin(rimAngle) * R, 2.6, 0, TAU);
    ctx.fillStyle = ACCENT;
    ctx.fill();
    ctx.restore();
  };

  const updateLens = (now: number, dt: number): void => {
    const R = radius;
    if (pointerActive && pointerType !== 'mouse' && now - lastPointerTime > 4500) {
      pointerActive = false;
    }
    let tx: number;
    let ty: number;
    if (pointerActive) {
      tx = clamp(targetX, R + 2, cssW - R - 2);
      ty = clamp(targetY, R + 2, cssH - R - 2);
    } else {
      const t = now / 1000;
      const a = t * 0.52;
      const marginX = Math.max(0, cssW / 2 - R - 16);
      const marginY = Math.max(0, cssH / 2 - R - 16);
      tx = cssW / 2 + Math.sin(a) * marginX * 0.44;
      ty = cssH / 2 + Math.sin(a * 2) * marginY * 0.24;
    }
    if (!hasLens) {
      lensX = tx;
      lensY = ty;
      hasLens = true;
      return;
    }
    const k = 1 - Math.exp(-dt / 95);
    lensX += (tx - lensX) * k;
    lensY += (ty - lensY) * k;
  };

  const tick = (now: number): void => {
    rafId = 0;
    if (!visible) return;
    if (prefersReducedMotion()) {
      const sample = isAnimationFrozen() ? 0 : now;
      updateLens(sample, 16);
      draw(sample);
      return;
    }
    const dt = lastFrame > 0 ? Math.min(50, now - lastFrame) : 16;
    lastFrame = now;
    updateLens(now, dt);
    draw(now);
    rafId = requestAnimationFrame(tick);
  };

  const renderStatic = (): void => {
    if (cssW <= 0 || cssH <= 0) return;
    const now = getClockNow();
    updateLens(now, 16);
    draw(now);
  };

  const start = (): void => {
    if (prefersReducedMotion()) {
      renderStatic();
      return;
    }
    if (rafId) return;
    lastFrame = 0;
    rafId = requestAnimationFrame(tick);
  };

  const stop = (): void => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  };

  const onPointer = (event: PointerEvent): void => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0 || cssW <= 0 || cssH <= 0) return;
    targetX = ((event.clientX - rect.left) / rect.width) * cssW;
    targetY = ((event.clientY - rect.top) / rect.height) * cssH;
    pointerType = event.pointerType === 'touch' ? 'touch' : event.pointerType === 'pen' ? 'pen' : 'mouse';
    pointerActive = true;
    lastPointerTime = performance.now();
    if (prefersReducedMotion()) {
      const R = radius;
      lensX = clamp(targetX, R + 2, cssW - R - 2);
      lensY = clamp(targetY, R + 2, cssH - R - 2);
      hasLens = true;
      draw(getClockNow());
    }
  };

  canvas.addEventListener('pointermove', onPointer);
  canvas.addEventListener('pointerdown', onPointer);
  canvas.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') onPointer(event);
  });
  canvas.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') pointerActive = false;
  });

  const handleResize = (): void => {
    const size = sizeCanvas(canvas, ctx);
    cssW = size.w;
    cssH = size.h;
    radius = Math.min(108, cssW * 0.22);
    rebuildCells();
    if (cssW <= 0 || cssH <= 0) return;
    if (!hasLens) {
      lensX = cssW / 2;
      lensY = cssH / 2;
      hasLens = true;
    }
    lensX = clamp(lensX, radius + 2, cssW - radius - 2);
    lensY = clamp(lensY, radius + 2, cssH - radius - 2);
    if (!visible || prefersReducedMotion()) draw(getClockNow());
  };

  new ResizeObserver(handleResize).observe(canvas);
  handleResize();

  watchVisibility(plate, (isVisible) => {
    visible = isVisible;
    if (visible) start();
    else stop();
  });
}

let exhibitsInitialized = false;

export function initVisualExhibits(): void {
  if (exhibitsInitialized) return;
  exhibitsInitialized = true;
  initMcpLoupe();
}
