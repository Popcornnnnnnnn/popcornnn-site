interface DecodedMcpData {
  header: string;
  contact: string;
  line1: string;
  line2: string;
  badge: string;
}

interface PortRoute {
  host: string;
  stack: string;
  pid: string;
}

interface PresetPhrase {
  key: 'a' | 'b';
  prefix: string;
  ghost: string;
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

interface RadarRipple {
  node: number;
  p: number;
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

const PB_FALLBACK_ROUTES: PortRoute[] = [
  { host: 'popcornnn.localhost', stack: 'Astro 5', pid: 'PID 48210' },
  { host: 'phone3d.localhost', stack: 'Three.js', pid: 'PID 51904' },
  { host: 'watchpost.localhost', stack: 'Python', pid: 'PID 30412' },
  { host: 'wechat-mcp.localhost', stack: 'FastMCP', pid: 'PID 61108' },
];

const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  const statsEl = plate.querySelector<HTMLElement>('[data-mcp-github-stats]');
  if (statsEl) {
    fetch('https://api.github.com/repos/Popcornnnnnnnn/wechat-mcp', {
      headers: { Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(5000),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((repo: unknown) => {
        if (!repo || typeof repo !== 'object') return;
        const data = repo as { stargazers_count?: unknown; forks_count?: unknown };
        if (typeof data.stargazers_count !== 'number') return;
        const stars = data.stargazers_count.toLocaleString();
        const forks = typeof data.forks_count === 'number' ? data.forks_count.toLocaleString() : '0';
        statsEl.textContent = `★ ${stars} · ⑂ ${forks}`;
      })
      .catch(() => {
        /* keep baked-in fallback silently */
      });
  }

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
      updateLens(now, 16);
      draw(now);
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
    const now = performance.now();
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
      draw(performance.now());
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
    if (!visible || prefersReducedMotion()) draw(performance.now());
  };

  new ResizeObserver(handleResize).observe(canvas);
  handleResize();

  watchVisibility(plate, (isVisible) => {
    visible = isVisible;
    if (visible) start();
    else stop();
  });
}

function initWordTail(): void {
  const plate = document.querySelector<HTMLElement>('[data-wordtail-plate]');
  if (!plate) return;
  const inputEl = plate.querySelector<HTMLElement>('[data-wt-input]');
  if (!inputEl) return;
  const inputField = inputEl instanceof HTMLInputElement ? inputEl : null;
  const ghostEl = plate.querySelector<HTMLElement>('[data-wt-ghost]');
  const tabKeyEl = plate.querySelector<HTMLElement>('[data-wt-tab-key]');
  const keycaps = Array.from(plate.querySelectorAll<HTMLElement>('[data-keycap]'));

  const SEED_HEAT: Record<string, number> = {
    tab: 0.65,
    e: 0.42,
    t: 0.36,
    a: 0.3,
    i: 0.26,
    n: 0.24,
    s: 0.22,
    o: 0.2,
    space: 0.34,
  };
  const keycapMap = new Map<string, HTMLElement>();
  keycaps.forEach((keycap) => {
    const name = (keycap.getAttribute('data-keycap') || '').toLowerCase();
    if (name) keycapMap.set(name, keycap);
    keycap.style.setProperty('--heat', String(SEED_HEAT[name] ?? 0));
  });

  const prefixA = plate.getAttribute('data-prefix-a') ?? '';
  const ghostA = plate.getAttribute('data-ghost-a') ?? '';
  const prefixB = plate.getAttribute('data-prefix-b') ?? '';
  const ghostB = plate.getAttribute('data-ghost-b') ?? '';
  const presets: PresetPhrase[] = [];
  if (prefixA) presets.push({ key: 'a', prefix: prefixA, ghost: ghostA });
  if (prefixB) presets.push({ key: 'b', prefix: prefixB, ghost: ghostB });

  const WORD_COMPLETIONS = [
    'local', 'software', 'instant', 'keystroke', 'autocomplete', 'workflow', 'native', 'offline',
    'latency', 'response', 'bilingual', 'keyboard', 'macos', 'swift', 'engine', 'design', 'syntax',
    'system', 'module', 'prompt', 'server', 'client', 'render', 'screen', 'studio', 'spacing',
    'context', 'compute', 'complete', 'completion', 'typing', 'every', 'feels', 'cloud', 'model',
  ];
  const EN_PHRASES = [
    'built for local-first workflows.',
    'with zero cloud round-trips.',
    'at every keystroke.',
    'without calling a model.',
    'and ready offline.',
  ];
  const ZH_PHRASES = ['，本地即时补全。', '，无需联网调用模型。', '，毫秒级响应。', '，中英文自动空格。'];
  const CJK_RE = /[\u3400-\u9fff]/;

  const textHash = (value: string): number => {
    let h = 2166136261;
    for (let i = 0; i < value.length; i++) {
      h ^= value.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };

  const readValue = (): string => (inputField ? inputField.value : inputEl.textContent ?? '');

  const writeValue = (next: string): void => {
    if (inputField) inputField.value = next;
    else inputEl.textContent = next;
  };

  const placeCaretAtEnd = (): void => {
    if (inputField) {
      if (document.activeElement !== inputField) return;
      const len = inputField.value.length;
      try {
        inputField.setSelectionRange(len, len);
      } catch {
        /* ignore */
      }
      return;
    }
    if (document.activeElement !== inputEl && !inputEl.contains(document.activeElement)) return;
    const selection = window.getSelection();
    if (!selection) return;
    const range = document.createRange();
    range.selectNodeContents(inputEl);
    range.collapse(false);
    selection.removeAllRanges();
    selection.addRange(range);
  };

  const matchPreset = (value: string): { preset: PresetPhrase; completion: string } | null => {
    if (!value) return null;
    const lower = value.toLowerCase();
    for (const preset of presets) {
      const full = preset.prefix + preset.ghost;
      if (preset.prefix.toLowerCase().startsWith(lower)) {
        return { preset, completion: full.slice(value.length) };
      }
      if (full.length > value.length && full.toLowerCase().startsWith(lower)) {
        return { preset, completion: full.slice(value.length) };
      }
    }
    return null;
  };

  const fallbackCompletion = (value: string): string => {
    if (!value) return '';
    const lastChar = value.slice(-1);
    const zhContext = CJK_RE.test(value);
    if (CJK_RE.test(lastChar)) return ZH_PHRASES[textHash(value) % ZH_PHRASES.length];
    if (/\s/.test(lastChar)) {
      const pool = zhContext ? ZH_PHRASES : EN_PHRASES;
      return pool[textHash(value) % pool.length];
    }
    const wordMatch = value.match(/([A-Za-z][A-Za-z'-]*)$/);
    if (wordMatch) {
      const token = wordMatch[1];
      const lower = token.toLowerCase();
      const completion = WORD_COMPLETIONS.find((word) => word !== lower && word.startsWith(lower));
      if (completion) return completion.slice(token.length) + ' ';
      return ' ' + EN_PHRASES[textHash(value) % EN_PHRASES.length];
    }
    if (/[.,;:!?]/.test(lastChar)) return '';
    if (zhContext) return ZH_PHRASES[textHash(value) % ZH_PHRASES.length];
    return ' ' + EN_PHRASES[textHash(value) % EN_PHRASES.length];
  };

  let currentGhost = '';

  const updateGhost = (): void => {
    const value = readValue();
    const matched = matchPreset(value);
    currentGhost = matched ? matched.completion : fallbackCompletion(value);
    if (ghostEl) ghostEl.textContent = currentGhost;
  };

  const heatCounts = new Map<string, number>();
  const pressTimers = new WeakMap<HTMLElement, number>();

  const pulseElement = (element: HTMLElement): void => {
    const previousTimer = pressTimers.get(element);
    if (previousTimer) window.clearTimeout(previousTimer);
    element.classList.remove('is-pressed', 'is-lit');
    void element.offsetWidth;
    element.classList.add('is-pressed', 'is-lit');
    pressTimers.set(
      element,
      window.setTimeout(() => element.classList.remove('is-pressed', 'is-lit'), 140),
    );
  };

  const pressKeycap = (rawName: string): void => {
    const name = rawName === ' ' ? 'space' : rawName.toLowerCase();
    const keycap = keycapMap.get(name);
    if (!keycap) return;
    pulseElement(keycap);
    const count = (heatCounts.get(name) ?? 0) + 1;
    heatCounts.set(name, count);
    keycap.style.setProperty('--heat', clamp(0.12 + count * 0.14, 0, 1).toFixed(2));
  };

  const rippleKeyboardRow = (): void => {
    if (prefersReducedMotion()) return;
    const anchor = keycapMap.get('tab') ?? keycapMap.get('space') ?? keycaps[0];
    if (!anchor) return;
    const rowEl = anchor.closest<HTMLElement>('.wt-keyrow') ?? anchor.parentElement;
    const rowKeys = rowEl
      ? Array.from(rowEl.querySelectorAll<HTMLElement>('[data-keycap]'))
      : keycaps;
    rowKeys.forEach((key, index) => {
      key.animate(
        [
          { translate: '0px 0px' },
          { translate: '0px -4px' },
          { translate: '0px 0px' },
        ],
        { duration: 320, delay: index * 28, easing: 'cubic-bezier(0.22, 0.8, 0.24, 1)' },
      );
    });
  };

  const flashCommit = (): void => {
    plate.classList.remove('is-committing');
    void plate.offsetWidth;
    plate.classList.add('is-committing');
    window.setTimeout(() => plate.classList.remove('is-committing'), 240);
    if (ghostEl) {
      ghostEl.classList.add('is-accepted');
      window.setTimeout(() => ghostEl.classList.remove('is-accepted'), 220);
    }
    if (prefersReducedMotion()) return;
    const target: HTMLElement = inputField ?? inputEl;
    target.animate(
      [
        { backgroundColor: 'rgba(255, 68, 0, 0.16)' },
        { backgroundColor: 'rgba(255, 68, 0, 0)' },
      ],
      { duration: 280, easing: 'ease-out' },
    );
  };

  let changeSeq = 0;
  let pendingAdvance = 0;

  const scheduleNextPreset = (used: PresetPhrase): void => {
    if (presets.length < 2) return;
    const next = presets.find((preset) => preset.key !== used.key);
    if (!next) return;
    if (pendingAdvance) window.clearTimeout(pendingAdvance);
    const seq = changeSeq;
    pendingAdvance = window.setTimeout(() => {
      pendingAdvance = 0;
      if (changeSeq !== seq) return;
      writeValue(next.prefix);
      changeSeq += 1;
      updateGhost();
      placeCaretAtEnd();
      if (ghostEl && !prefersReducedMotion()) {
        ghostEl.animate([{ opacity: 0.35 }, { opacity: 1 }], {
          duration: 240,
          easing: 'ease-out',
        });
      }
    }, 1300);
  };

  const commitGhost = (): void => {
    pressKeycap('tab');
    if (tabKeyEl) pulseElement(tabKeyEl);
    rippleKeyboardRow();
    flashCommit();
    const value = readValue();
    const matched = matchPreset(value);
    const completion = matched ? matched.completion : currentGhost;
    if (!completion) return;
    writeValue(value + completion);
    changeSeq += 1;
    currentGhost = '';
    if (ghostEl) ghostEl.textContent = '';
    placeCaretAtEnd();
    if (matched) scheduleNextPreset(matched.preset);
  };

  inputEl.addEventListener('input', () => {
    changeSeq += 1;
    if (pendingAdvance) {
      window.clearTimeout(pendingAdvance);
      pendingAdvance = 0;
    }
    updateGhost();
  });

  inputEl.addEventListener('keydown', (event) => {
    if (event.key === 'Tab' && !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      commitGhost();
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      pressKeycap('enter');
      return;
    }
    if (event.key === ' ') {
      pressKeycap('space');
      return;
    }
    if (event.key.length === 1) {
      pressKeycap(event.key);
    }
  });

  const activateTab = (event: Event): void => {
    event.preventDefault();
    const target = inputField ?? inputEl;
    target.focus({ preventScroll: true });
    commitGhost();
    placeCaretAtEnd();
  };

  const tabTargets = new Set<HTMLElement>();
  if (tabKeyEl) tabTargets.add(tabKeyEl);
  const tabCap = keycapMap.get('tab');
  if (
    tabCap &&
    tabCap !== tabKeyEl &&
    !(tabKeyEl && (tabKeyEl.contains(tabCap) || tabCap.contains(tabKeyEl)))
  ) {
    tabTargets.add(tabCap);
  }
  tabTargets.forEach((target) => target.addEventListener('click', activateTab));

  updateGhost();
}

function initPatchbay(): void {
  const container = document.querySelector<HTMLElement>('[data-patchbay]');
  if (!container) return;

  const portEls = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-port-idx]'));
  if (!portEls.length) return;

  const collect = <T extends Element>(els: T[], attr: string): { el: T; idx: number }[] =>
    els
      .map((el, order) => {
        const parsed = Number.parseInt(el.getAttribute(attr) ?? '', 10);
        return { el, idx: Number.isFinite(parsed) ? parsed : order };
      })
      .sort((a, b) => a.idx - b.idx);

  const ports = collect(portEls, 'data-port-idx');
  const cables = collect(
    Array.from(container.querySelectorAll<SVGPathElement>('path[data-cable-idx]')),
    'data-cable-idx',
  );
  const packets = collect(
    Array.from(container.querySelectorAll<SVGCircleElement>('circle[data-packet-idx]')),
    'data-packet-idx',
  );
  const nodes = collect(
    Array.from(container.querySelectorAll<HTMLElement>('[data-node-idx]')),
    'data-node-idx',
  );

  const portByIdx = new Map<number, HTMLButtonElement>();
  ports.forEach((entry) => portByIdx.set(entry.idx, entry.el));
  const cableByIdx = new Map<number, SVGPathElement>();
  cables.forEach((entry) => cableByIdx.set(entry.idx, entry.el));
  const packetByIdx = new Map<number, SVGCircleElement>();
  packets.forEach((entry) => packetByIdx.set(entry.idx, entry.el));

  const hostEl = container.querySelector<HTMLElement>('[data-pb-host]');
  const stackEl = container.querySelector<HTMLElement>('[data-pb-stack]');
  const pidEl = container.querySelector<HTMLElement>('[data-pb-pid]');

  const routeFor = (idx: number): PortRoute => {
    const port = portByIdx.get(idx);
    const fallback = PB_FALLBACK_ROUTES[idx] ?? PB_FALLBACK_ROUTES[0];
    return {
      host: port?.dataset.host || fallback.host,
      stack: port?.dataset.stack || fallback.stack,
      pid: port?.dataset.pid || fallback.pid,
    };
  };

  const routeIndices = ports.map((entry) => entry.idx);
  const initialAttr = Number.parseInt(container.getAttribute('data-active-idx') ?? '', 10);
  let activeIdx = portByIdx.has(initialAttr) ? initialAttr : routeIndices[0];
  const progress = routeIndices.map((_, slot) => [0.08, 0.32, 0.56, 0.8][slot % 4]);
  const pathLengths = new Map<number, number>();
  let rafId = 0;
  let visible = false;
  let lastTime = 0;

  const getPathLength = (idx: number): number => {
    const cached = pathLengths.get(idx);
    if (cached && cached > 0) return cached;
    const path = cableByIdx.get(idx);
    if (!path) return 0;
    try {
      const len = path.getTotalLength();
      if (Number.isFinite(len) && len > 0) {
        pathLengths.set(idx, len);
        return len;
      }
    } catch {
      /* ignore */
    }
    return 0;
  };

  const placePacket = (slot: number, t: number): void => {
    const idx = routeIndices[slot];
    if (idx === undefined) return;
    const path = cableByIdx.get(idx);
    const packet = packetByIdx.get(idx);
    if (!path || !packet) return;
    const len = getPathLength(idx);
    if (len <= 0) return;
    try {
      const point = path.getPointAtLength(clamp(t, 0, 1) * len);
      packet.setAttribute('cx', point.x.toFixed(2));
      packet.setAttribute('cy', point.y.toFixed(2));
    } catch {
      /* ignore */
    }
  };

  const placeStatic = (): void => {
    routeIndices.forEach((idx, slot) => {
      const t = idx === activeIdx ? 0.55 : 0.22 + slot * 0.2;
      progress[slot] = t;
      placePacket(slot, t);
    });
  };

  const setActive = (idx: number): void => {
    if (!portByIdx.has(idx)) return;
    activeIdx = idx;
    container.setAttribute('data-active-idx', String(idx));
    ports.forEach(({ el, idx: portIdx }) => {
      const on = portIdx === idx;
      el.setAttribute('data-active', on ? 'true' : 'false');
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
      el.style.opacity = on ? '1' : '0.44';
    });
    cables.forEach(({ el, idx: cableIdx }) => {
      const on = cableIdx === idx;
      el.setAttribute('data-active', on ? 'true' : 'false');
      el.style.opacity = on ? '1' : '0.42';
    });
    nodes.forEach(({ el, idx: nodeIdx }) => {
      const on = nodeIdx === idx;
      el.setAttribute('data-active', on ? 'true' : 'false');
      el.style.opacity = on ? '1' : '0.44';
    });
    packets.forEach(({ el, idx: packetIdx }) => {
      const on = packetIdx === idx;
      el.setAttribute('data-active', on ? 'true' : 'false');
      el.style.fill = on ? ACCENT : MUTED;
    });
    const route = routeFor(idx);
    if (hostEl) hostEl.textContent = route.host;
    if (stackEl) stackEl.textContent = route.stack;
    if (pidEl) pidEl.textContent = route.pid;
    if (prefersReducedMotion()) placeStatic();
  };

  const tick = (now: number): void => {
    rafId = 0;
    if (!visible) return;
    if (prefersReducedMotion()) {
      placeStatic();
      return;
    }
    const dt = lastTime > 0 ? Math.min(50, now - lastTime) : 16;
    lastTime = now;
    routeIndices.forEach((idx, slot) => {
      const period = idx === activeIdx ? 1750 : 6400;
      progress[slot] = (progress[slot] + dt / period) % 1;
      placePacket(slot, progress[slot]);
    });
    rafId = requestAnimationFrame(tick);
  };

  const start = (): void => {
    if (prefersReducedMotion()) {
      placeStatic();
      return;
    }
    if (rafId) return;
    lastTime = 0;
    rafId = requestAnimationFrame(tick);
  };

  const stop = (): void => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  };

  ports.forEach(({ el, idx }) => {
    el.addEventListener('pointerenter', () => setActive(idx));
    el.addEventListener('focus', () => setActive(idx));
    el.addEventListener('click', () => setActive(idx));
  });

  setActive(activeIdx);
  placeStatic();

  watchVisibility(container, (isVisible) => {
    visible = isVisible;
    if (visible) start();
    else stop();
  });
}

function initWatchpost(): void {
  const plate = document.querySelector<HTMLElement>('[data-watchpost-plate]');
  if (!plate) return;

  const approveBtn = plate.querySelector<HTMLButtonElement>('[data-watchpost-approve]');
  const stamp = plate.querySelector<HTMLElement>('[data-watchpost-stamp]');

  const applyApproval = (approved: boolean): void => {
    plate.setAttribute('data-approved', approved ? 'true' : 'false');
    if (approveBtn) {
      approveBtn.setAttribute('aria-pressed', approved ? 'true' : 'false');
      const labelDefault = approveBtn.dataset.labelDefault;
      const labelApproved = approveBtn.dataset.labelApproved;
      if (labelDefault && labelApproved) {
        approveBtn.textContent = approved ? labelApproved : labelDefault;
      }
    }
    if (!stamp) return;
    stamp.classList.toggle('is-stamped', approved);
  };

  if (approveBtn) {
    approveBtn.setAttribute(
      'aria-pressed',
      plate.getAttribute('data-approved') === 'true' ? 'true' : 'false',
    );
    approveBtn.addEventListener('click', () => {
      const next = plate.getAttribute('data-approved') !== 'true';
      applyApproval(next);
    });
  }

  const canvas = plate.querySelector<HTMLCanvasElement>('#watchpost-radar-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const PULSE_PERIOD = 2400;
  const PULSE_TRAVEL = 950;
  const RIPPLE_INTERVAL = 430;
  const RIPPLE_TRAVEL = 1150;

  const ripples: RadarRipple[] = [];
  let rippleClock = 0;
  let pulseClock = 160;
  let cssW = 0;
  let cssH = 0;
  let rafId = 0;
  let visible = false;
  let lastTime = 0;
  let rng = 0x5eed1234;

  const nextRandom = (): number => {
    rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
    return rng / 4294967296;
  };

  const paint = (rippleList: { node: number; p: number }[], pulseP: number | null): void => {
    if (cssW <= 0 || cssH <= 0) return;
    const w = cssW;
    const h = cssH;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    const outerR = Math.min(w * 0.34, h * 0.4);
    if (outerR < 12) return;
    const cx = Math.max(outerR + 10, w * 0.4);
    const cy = h * 0.5;
    const shieldR = outerR * 0.52;

    ctx.strokeStyle = 'rgba(17,17,17,0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(w, cy);
    ctx.stroke();

    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    [outerR * 0.34, outerR * 0.67, outerR].forEach((ringR) => {
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, TAU);
      ctx.stroke();
    });

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, shieldR, 0, TAU);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(17,17,17,0.30)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    rippleList.forEach((ripple) => {
      const p = clamp(ripple.p, 0, 1);
      const angle = -Math.PI / 2 + (ripple.node * TAU) / 10;
      const travelR = outerR + (shieldR - outerR) * p;
      const rx = cx + Math.cos(angle) * travelR;
      const ry = cy + Math.sin(angle) * travelR;
      const fade = Math.pow(1 - p, 1.4);
      ctx.beginPath();
      ctx.arc(rx, ry, 2 + p * 5.5, 0, TAU);
      ctx.strokeStyle = `rgba(128,128,134,${(0.52 * fade).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(rx, ry, 1.3, 0, TAU);
      ctx.fillStyle = `rgba(128,128,134,${(0.6 * fade).toFixed(3)})`;
      ctx.fill();
    });

    const CHANNEL_CODES = ['SL', 'FS', 'TG', 'WC', 'DC', 'WA', 'SG', 'IM', 'EM', 'GH'];
    ctx.font = `500 8.5px ${MONO_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 10; i++) {
      const angle = -Math.PI / 2 + (i * TAU) / 10;
      const nx = cx + Math.cos(angle) * outerR;
      const ny = cy + Math.sin(angle) * outerR;
      ctx.beginPath();
      ctx.arc(nx, ny, 3.2, 0, TAU);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.stroke();

      const lx = cx + Math.cos(angle) * (outerR + 15);
      const ly = cy + Math.sin(angle) * (outerR + 15);
      ctx.fillStyle = 'rgba(17,17,17,0.42)';
      ctx.fillText(CHANNEL_CODES[i], lx, ly);
    }

    ctx.fillStyle = 'rgba(17,17,17,0.36)';
    ctx.font = `500 8px ${MONO_FONT}`;
    ctx.fillText('22:00–08:00', cx, cy + shieldR + 11);

    ctx.beginPath();
    ctx.arc(cx, cy, 2.4, 0, TAU);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.stroke();

    if (pulseP !== null) {
      const p = clamp(pulseP, 0, 1);
      const startX = cx;
      const endX = w - 3;
      const px = startX + (endX - startX) * p;
      const trail = Math.max(startX, px - 26);
      const gradient = ctx.createLinearGradient(trail, cy, px, cy);
      gradient.addColorStop(0, 'rgba(255,68,0,0)');
      gradient.addColorStop(1, 'rgba(255,68,0,0.55)');
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(trail, cy);
      ctx.lineTo(px, cy);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(px, cy, 6.2, 0, TAU);
      ctx.fillStyle = 'rgba(255,68,0,0.14)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, cy, 2.6, 0, TAU);
      ctx.fillStyle = ACCENT;
      ctx.fill();
    }
  };

  const paintStatic = (): void => {
    paint(
      [
        { node: 2, p: 0.36 },
        { node: 5, p: 0.6 },
        { node: 8, p: 0.82 },
      ],
      0.62,
    );
  };

  const advance = (dt: number): void => {
    rippleClock += dt;
    while (rippleClock >= RIPPLE_INTERVAL) {
      rippleClock -= RIPPLE_INTERVAL;
      if (ripples.length < 10) {
        ripples.push({ node: Math.floor(nextRandom() * 10), p: 0 });
      }
    }
    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].p += dt / RIPPLE_TRAVEL;
      if (ripples[i].p >= 1) ripples.splice(i, 1);
    }
    pulseClock += dt;
    if (pulseClock >= PULSE_PERIOD) pulseClock %= PULSE_PERIOD;
  };

  const drawDynamic = (): void => {
    const pulseP = pulseClock < PULSE_TRAVEL ? pulseClock / PULSE_TRAVEL : null;
    paint(ripples, pulseP);
  };

  const tick = (now: number): void => {
    rafId = 0;
    if (!visible) return;
    if (prefersReducedMotion()) {
      paintStatic();
      return;
    }
    const dt = lastTime > 0 ? Math.min(50, now - lastTime) : 16;
    lastTime = now;
    advance(dt);
    drawDynamic();
    rafId = requestAnimationFrame(tick);
  };

  const handleResize = (): void => {
    const size = sizeCanvas(canvas, ctx);
    cssW = size.w;
    cssH = size.h;
    if (cssW <= 0 || cssH <= 0) return;
    if (prefersReducedMotion()) paintStatic();
    else drawDynamic();
  };

  new ResizeObserver(handleResize).observe(canvas);
  handleResize();

  watchVisibility(plate, (isVisible) => {
    visible = isVisible;
    if (visible) {
      if (prefersReducedMotion()) {
        paintStatic();
      } else if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  });
}

function extractBriefBullets(contentText: string, summary: string): string[] {
  const bullets: string[] = [];
  if (contentText) {
    const lines = contentText.split('\n');
    for (const raw of lines) {
      const line = raw.trim();
      if (!line.startsWith('- ')) continue;
      const cleaned = line
        .replace(/^- /, '')
        .replace(/\*\*/g, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .trim();
      if (cleaned.length >= 12) {
        bullets.push(cleaned);
        if (bullets.length >= 3) break;
      }
    }
  }
  if (!bullets.length && summary) {
    const cleaned = summary.replace(/^- /, '').replace(/\*\*/g, '').trim();
    if (cleaned) bullets.push(cleaned);
  }
  return bullets;
}

function initBriefStack(): void {
  const feedHolder = document.querySelector<HTMLElement>('[data-brief-feed]');
  const feedUrl = feedHolder?.getAttribute('data-brief-feed') || 'https://brief.popcornnn.xyz/feed.json';
  const stack = document.querySelector<HTMLElement>('[data-brief-stack]');

  if (stack) {
    fetch(feedUrl, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(6000),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: unknown) => {
        if (!data || typeof data !== 'object') return;
        const items = (data as { items?: unknown }).items;
        if (!Array.isArray(items) || !items.length) return;

        for (let idx = 0; idx < Math.min(3, items.length); idx++) {
          const item = items[idx] as Record<string, unknown> | null;
          if (!item || typeof item !== 'object') continue;

          const issueEl = stack.querySelector<HTMLElement>(`[data-sheet-issue="${idx}"]`);
          const titleEl = stack.querySelector<HTMLElement>(`[data-sheet-title="${idx}"]`);
          const dateEl = stack.querySelector<HTMLElement>(`[data-sheet-date="${idx}"]`);
          const linkEl = stack.querySelector<HTMLAnchorElement>(`[data-sheet-link="${idx}"]`);
          const bulletsEl = stack.querySelector<HTMLUListElement>(`[data-sheet-bullets="${idx}"]`);

          const titleValue = typeof item.title === 'string' ? item.title.trim() : '';
          if (titleValue) {
            const match = titleValue.match(/^(Issue\s*№?\s*\d+)\s*[:：]\s*(.+)$/i);
            if (match) {
              if (issueEl) issueEl.textContent = match[1].toUpperCase();
              if (titleEl) titleEl.textContent = match[2].trim();
            } else if (titleEl) {
              titleEl.textContent = titleValue;
            }
          }

          const urlValue = item.url ?? item.link;
          if (typeof urlValue === 'string' && urlValue.startsWith('https://') && linkEl) {
            linkEl.href = urlValue;
          }

          const dateValue = item.date_published ?? item.date;
          if (typeof dateValue === 'string' && dateEl) {
            const cleanDate = dateValue.slice(0, 10);
            dateEl.textContent = cleanDate;
            dateEl.setAttribute('datetime', cleanDate);
          }

          if (bulletsEl) {
            const contentText = typeof item.content_text === 'string' ? item.content_text : '';
            const summary = typeof item.summary === 'string' ? item.summary : '';
            const bullets = extractBriefBullets(contentText, summary);
            if (bullets.length) {
              bulletsEl.innerHTML = '';
              bullets.forEach((text, bi) => {
                const li = document.createElement('li');
                const num = document.createElement('span');
                num.className = 'bs-num';
                num.textContent = String(bi + 1).padStart(2, '0');
                const body = document.createElement('span');
                body.textContent = text;
                li.append(num, body);
                bulletsEl.appendChild(li);
              });
            }
          }
        }
      })
      .catch(() => {
        /* keep baked-in fallback silently */
      });
  }

  if (!stack) return;
  const sheets = Array.from(stack.querySelectorAll<HTMLElement>('[data-brief-sheet]'));
  if (!sheets.length) return;

  const orders = sheets.map((sheet) => {
    const orderAttr = Number.parseInt(sheet.getAttribute('data-order') ?? '', 10);
    if (Number.isFinite(orderAttr)) return orderAttr;
    const sheetAttr = Number.parseInt(sheet.getAttribute('data-brief-sheet') ?? '', 10);
    return Number.isFinite(sheetAttr) ? sheetAttr : 0;
  });
  const count = sheets.length;

  const applyOrders = (): void => {
    sheets.forEach((sheet, i) => sheet.setAttribute('data-order', String(orders[i])));
  };

  const cycle = (): void => {
    for (let i = 0; i < count; i++) {
      orders[i] = (orders[i] + count - 1) % count;
    }
    applyOrders();
  };

  applyOrders();

  const cycleBtn = stack.querySelector<HTMLButtonElement>('[data-brief-cycle]');
  if (cycleBtn) {
    cycleBtn.addEventListener('click', (event) => {
      event.preventDefault();
      cycle();
    });
  }

  stack.querySelectorAll<HTMLButtonElement>('[data-brief-curl]').forEach((curlBtn) => {
    curlBtn.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      cycle();
    });
  });

  sheets.forEach((sheet) => {
    sheet.addEventListener('click', (event) => {
      if ((event.target as HTMLElement).closest('a, button')) return;
      const order = Number.parseInt(sheet.getAttribute('data-order') ?? '0', 10);
      if (order === 0) return;
      event.preventDefault();
      cycle();
    });
  });
}

interface PhotoQuerySpec {
  id: string;
  label: string;
  query: string;
  mode: string;
  latency: string;
  matches: { index: number; score: string; path: string }[];
}

function initPhotoSearch(): void {
  const plate = document.querySelector<HTMLElement>('[data-photosearch-plate]');
  if (!plate) return;

  const rawJson = plate.querySelector<HTMLScriptElement>('#photo-search-queries')?.textContent ?? '[]';
  let queries: PhotoQuerySpec[] = [];
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (Array.isArray(parsed)) queries = parsed as PhotoQuerySpec[];
  } catch {
    queries = [];
  }
  if (!queries.length) return;

  const inputEl = plate.querySelector<HTMLInputElement>('[data-ps-input]');
  const latencyEl = plate.querySelector<HTMLElement>('[data-ps-latency]');
  const scanEl = plate.querySelector<HTMLElement>('[data-ps-scan]');
  const chips = Array.from(plate.querySelectorAll<HTMLButtonElement>('[data-ps-chip]'));
  const frames = Array.from(plate.querySelectorAll<HTMLElement>('[data-ps-frame]'));

  const triggerScan = (): void => {
    if (!scanEl || prefersReducedMotion()) return;
    scanEl.classList.remove('is-scanning');
    void scanEl.offsetWidth;
    scanEl.classList.add('is-scanning');
  };

  const applyMatches = (
    matches: { index: number; score: string; path: string }[],
    latencyText: string,
    activeChipId: string | null,
  ): void => {
    const map = new Map<number, { score: string; path: string }>();
    matches.forEach((m) => map.set(m.index, { score: m.score, path: m.path }));

    frames.forEach((frame, idx) => {
      const hit = map.get(idx);
      frame.setAttribute('data-matched', hit ? 'true' : 'false');
      const badge = frame.querySelector<HTMLElement>('[data-ps-score]');
      if (badge) {
        badge.textContent = hit ? `${hit.score} · ${hit.path}` : '';
      }
    });

    chips.forEach((chip) => {
      const id = chip.getAttribute('data-ps-chip');
      chip.setAttribute('aria-selected', activeChipId !== null && id === activeChipId ? 'true' : 'false');
    });

    if (latencyEl) latencyEl.textContent = latencyText;
    triggerScan();
  };

  const selectPreset = (id: string): void => {
    const spec = queries.find((q) => q.id === id) ?? queries[0];
    if (!spec) return;
    if (inputEl) inputEl.value = spec.query;
    applyMatches(spec.matches, spec.latency, spec.id);
  };

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const id = chip.getAttribute('data-ps-chip') || '';
      selectPreset(id);
    });
  });

  // Clicking any frame directly focuses it as a visual similarity seed
  frames.forEach((frame, idx) => {
    frame.addEventListener('click', () => {
      const matchingPreset = queries.find((q) => q.matches.some((m) => m.index === idx));
      if (matchingPreset) {
        selectPreset(matchingPreset.id);
      }
    });
  });

  if (inputEl) {
    const KEYWORD_RULES: { re: RegExp; queryId: string }[] = [
      { re: /ocr|receipt|gate|text|board|票|小票|文字|登机|机场|书/i, queryId: 'ocr' },
      { re: /rain|night|neon|video|subway|tunnel|雨|夜|视频|地铁|光轨/i, queryId: 'night' },
      { re: /fog|coast|mist|sea|minimal|calm|雾|海|建筑/i, queryId: 'minimal' },
      { re: /sun|gold|warm|desk|coffee|light|日落|暖|桌|咖啡|光/i, queryId: 'sunset' },
    ];
    let debounceTimer = 0;
    inputEl.addEventListener('input', () => {
      window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => {
        const val = inputEl.value.trim();
        if (!val) {
          selectPreset(queries[0].id);
          return;
        }
        const matchedRule = KEYWORD_RULES.find((r) => r.re.test(val));
        const spec = (matchedRule && queries.find((q) => q.id === matchedRule.queryId)) || queries[0];
        applyMatches(spec.matches, spec.latency, matchedRule ? spec.id : null);
      }, 160);
    });
  }
}

let exhibitsInitialized = false;

export function initVisualExhibits(): void {
  if (exhibitsInitialized) return;
  exhibitsInitialized = true;
  initMcpLoupe();
  initPhotoSearch();
  initWordTail();
  initPatchbay();
  initWatchpost();
  initBriefStack();
}
