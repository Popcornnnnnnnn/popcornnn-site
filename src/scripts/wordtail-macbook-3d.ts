/**
 * WordTail — Procedural 3D Anodized Aluminum Unibody MacBook (Plate 06)
 * - Brushed anodized silver aluminum unibody base (RoundedBoxGeometry, metalness 0.88, roughness 0.34)
 * - Recessed dark-anodized keyboard well, speaker micro-grilles, Force Touch trackpad indent,
 *   satin-black clutch hinge, ~106° open display lid with thin black glass bezel & webcam lens
 * - Live 1280×800 LCD Screen CanvasTexture (minimalist macOS writing window, blinking #FF4400 caret,
 *   translucent ghost completion, 3 ms · ZERO LLM · TAB ⇥ pill) — redrawn ONLY when dirty!
 * - 64 individual 3D chamfered keycaps (14+14+13+12+11 exact ANSI layout) with 1024×1024 crisp
 *   etched legend atlas and independent per-key spring-damper physics (y'' = -k*(y-target) - c*v)
 * - Dual input: 3D raycast pointer click on any keycap + live physical keyboard keydown/keyup
 * - Tab commits ghost completion with left-to-right 3D keycap wave ripple, then queues next phrase
 * - Subtle synthesized Web Audio scissor/thock aluminum click (±8% jitter, silent until interaction)
 * - Managed by ContextSlotManager (max 2 active WebGL contexts site-wide)
 */

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createRoomEnvTexture,
  createStudioRenderer,
  disposeThreeObject,
  webglSlotManager,
  type WebGLSlotInstance,
} from './webgl-slot-manager';

/* -------------------------------------------------------------------------- */
/*  64-Key ANSI MacBook Layout Definition (exact 15.0u per row, 64 keys)      */
/* -------------------------------------------------------------------------- */

interface KeyDef {
  code: string;
  label: string;
  shiftLabel?: string;
  char?: string;
  shiftChar?: string;
  width: number; // in ANSI key units (each row sums to 15.0u)
  row: number;
  kind: 'char' | 'tab' | 'backspace' | 'enter' | 'space' | 'caps' | 'shift' | 'mod' | 'arrow';
  align?: 'center' | 'left' | 'right';
}

const KEY_ROWS: readonly (readonly Omit<KeyDef, 'row'>[])[] = [
  // Row 0: 14 keys = 15.0u
  [
    { code: 'Backquote', label: '`', shiftLabel: '~', char: '`', shiftChar: '~', width: 1, kind: 'char' },
    { code: 'Digit1', label: '1', shiftLabel: '!', char: '1', shiftChar: '!', width: 1, kind: 'char' },
    { code: 'Digit2', label: '2', shiftLabel: '@', char: '2', shiftChar: '@', width: 1, kind: 'char' },
    { code: 'Digit3', label: '3', shiftLabel: '#', char: '3', shiftChar: '#', width: 1, kind: 'char' },
    { code: 'Digit4', label: '4', shiftLabel: '$', char: '4', shiftChar: '$', width: 1, kind: 'char' },
    { code: 'Digit5', label: '5', shiftLabel: '%', char: '5', shiftChar: '%', width: 1, kind: 'char' },
    { code: 'Digit6', label: '6', shiftLabel: '^', char: '6', shiftChar: '^', width: 1, kind: 'char' },
    { code: 'Digit7', label: '7', shiftLabel: '&', char: '7', shiftChar: '&', width: 1, kind: 'char' },
    { code: 'Digit8', label: '8', shiftLabel: '*', char: '8', shiftChar: '*', width: 1, kind: 'char' },
    { code: 'Digit9', label: '9', shiftLabel: '(', char: '9', shiftChar: '(', width: 1, kind: 'char' },
    { code: 'Digit0', label: '0', shiftLabel: ')', char: '0', shiftChar: ')', width: 1, kind: 'char' },
    { code: 'Minus', label: '-', shiftLabel: '_', char: '-', shiftChar: '_', width: 1, kind: 'char' },
    { code: 'Equal', label: '=', shiftLabel: '+', char: '=', shiftChar: '+', width: 1, kind: 'char' },
    { code: 'Backspace', label: '⌫', width: 2.0, kind: 'backspace', align: 'right' },
  ],
  // Row 1: 14 keys = 15.0u
  [
    { code: 'Tab', label: 'Tab ⇥', width: 1.5, kind: 'tab', align: 'left' },
    { code: 'KeyQ', label: 'Q', char: 'q', shiftChar: 'Q', width: 1, kind: 'char' },
    { code: 'KeyW', label: 'W', char: 'w', shiftChar: 'W', width: 1, kind: 'char' },
    { code: 'KeyE', label: 'E', char: 'e', shiftChar: 'E', width: 1, kind: 'char' },
    { code: 'KeyR', label: 'R', char: 'r', shiftChar: 'R', width: 1, kind: 'char' },
    { code: 'KeyT', label: 'T', char: 't', shiftChar: 'T', width: 1, kind: 'char' },
    { code: 'KeyY', label: 'Y', char: 'y', shiftChar: 'Y', width: 1, kind: 'char' },
    { code: 'KeyU', label: 'U', char: 'u', shiftChar: 'U', width: 1, kind: 'char' },
    { code: 'KeyI', label: 'I', char: 'i', shiftChar: 'I', width: 1, kind: 'char' },
    { code: 'KeyO', label: 'O', char: 'o', shiftChar: 'O', width: 1, kind: 'char' },
    { code: 'KeyP', label: 'P', char: 'p', shiftChar: 'P', width: 1, kind: 'char' },
    { code: 'BracketLeft', label: '[', shiftLabel: '{', char: '[', shiftChar: '{', width: 1, kind: 'char' },
    { code: 'BracketRight', label: ']', shiftLabel: '}', char: ']', shiftChar: '}', width: 1, kind: 'char' },
    { code: 'Backslash', label: '\\', shiftLabel: '|', char: '\\', shiftChar: '|', width: 1.5, kind: 'char' },
  ],
  // Row 2: 13 keys = 15.0u
  [
    { code: 'CapsLock', label: 'Caps', width: 1.75, kind: 'caps', align: 'left' },
    { code: 'KeyA', label: 'A', char: 'a', shiftChar: 'A', width: 1, kind: 'char' },
    { code: 'KeyS', label: 'S', char: 's', shiftChar: 'S', width: 1, kind: 'char' },
    { code: 'KeyD', label: 'D', char: 'd', shiftChar: 'D', width: 1, kind: 'char' },
    { code: 'KeyF', label: 'F', char: 'f', shiftChar: 'F', width: 1, kind: 'char' },
    { code: 'KeyG', label: 'G', char: 'g', shiftChar: 'G', width: 1, kind: 'char' },
    { code: 'KeyH', label: 'H', char: 'h', shiftChar: 'H', width: 1, kind: 'char' },
    { code: 'KeyJ', label: 'J', char: 'j', shiftChar: 'J', width: 1, kind: 'char' },
    { code: 'KeyK', label: 'K', char: 'k', shiftChar: 'K', width: 1, kind: 'char' },
    { code: 'KeyL', label: 'L', char: 'l', shiftChar: 'L', width: 1, kind: 'char' },
    { code: 'Semicolon', label: ';', shiftLabel: ':', char: ';', shiftChar: ':', width: 1, kind: 'char' },
    { code: 'Quote', label: "'", shiftLabel: '"', char: "'", shiftChar: '"', width: 1, kind: 'char' },
    { code: 'Enter', label: 'return ↵', width: 2.25, kind: 'enter', align: 'right' },
  ],
  // Row 3: 12 keys = 15.0u
  [
    { code: 'ShiftLeft', label: '⇧', width: 2.25, kind: 'shift', align: 'left' },
    { code: 'KeyZ', label: 'Z', char: 'z', shiftChar: 'Z', width: 1, kind: 'char' },
    { code: 'KeyX', label: 'X', char: 'x', shiftChar: 'X', width: 1, kind: 'char' },
    { code: 'KeyC', label: 'C', char: 'c', shiftChar: 'C', width: 1, kind: 'char' },
    { code: 'KeyV', label: 'V', char: 'v', shiftChar: 'V', width: 1, kind: 'char' },
    { code: 'KeyB', label: 'B', char: 'b', shiftChar: 'B', width: 1, kind: 'char' },
    { code: 'KeyN', label: 'N', char: 'n', shiftChar: 'N', width: 1, kind: 'char' },
    { code: 'KeyM', label: 'M', char: 'm', shiftChar: 'M', width: 1, kind: 'char' },
    { code: 'Comma', label: ',', shiftLabel: '<', char: ',', shiftChar: '<', width: 1, kind: 'char' },
    { code: 'Period', label: '.', shiftLabel: '>', char: '.', shiftChar: '>', width: 1, kind: 'char' },
    { code: 'Slash', label: '/', shiftLabel: '?', char: '/', shiftChar: '?', width: 1, kind: 'char' },
    { code: 'ShiftRight', label: '⇧', width: 2.75, kind: 'shift', align: 'right' },
  ],
  // Row 4: 11 keys = 15.0u
  [
    { code: 'Fn', label: 'fn', width: 1.0, kind: 'mod', align: 'left' },
    { code: 'ControlLeft', label: '⌃', width: 1.0, kind: 'mod' },
    { code: 'AltLeft', label: '⌥', width: 1.0, kind: 'mod' },
    { code: 'MetaLeft', label: '⌘', width: 1.25, kind: 'mod', align: 'right' },
    { code: 'Space', label: '', width: 5.0, kind: 'space' },
    { code: 'MetaRight', label: '⌘', width: 1.25, kind: 'mod', align: 'left' },
    { code: 'AltRight', label: '⌥', width: 1.0, kind: 'mod' },
    { code: 'ArrowLeft', label: '◀', width: 0.875, kind: 'arrow' },
    { code: 'ArrowUp', label: '▲', width: 0.875, kind: 'arrow' },
    { code: 'ArrowDown', label: '▼', width: 0.875, kind: 'arrow' },
    { code: 'ArrowRight', label: '▶', width: 0.875, kind: 'arrow' },
  ],
];

const ALL_KEYS: readonly KeyDef[] = KEY_ROWS.flatMap((row, rowIdx) =>
  row.map((k) => ({ ...k, row: rowIdx })),
);

const CODE_TO_KEY_INDEX = new Map<string, number>();
const CHAR_TO_KEY_INDEX = new Map<string, number>();

ALL_KEYS.forEach((k, idx) => {
  CODE_TO_KEY_INDEX.set(k.code, idx);
  if (k.char) CHAR_TO_KEY_INDEX.set(k.char.toLowerCase(), idx);
  if (k.shiftChar) CHAR_TO_KEY_INDEX.set(k.shiftChar.toLowerCase(), idx);
});
CHAR_TO_KEY_INDEX.set(' ', CODE_TO_KEY_INDEX.get('Space') ?? 57);

/* -------------------------------------------------------------------------- */
/*  Subtle Synthesized Web Audio Aluminum Scissor / Thock Click               */
/* -------------------------------------------------------------------------- */

class TactileKeyAudio {
  private ctx: AudioContext | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private unlocked = false;

  public unlock(): void {
    this.unlocked = true;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      try {
        this.ctx = new AudioCtor();
        this.buildNoiseBuffer();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
  }

  private buildNoiseBuffer(): void {
    if (!this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const len = Math.floor(sampleRate * 0.032);
    const buf = this.ctx.createBuffer(1, len, sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.exp((-i / len) * 6.5);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    this.noiseBuf = buf;
  }

  public playClick(options?: { wide?: boolean; volume?: number }): void {
    if (!this.unlocked || !this.ctx || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const jitter = 0.92 + Math.random() * 0.16; // ±8% organic pitch jitter
    const wideScale = options?.wide ? 0.82 : 1.0;
    const vol = (options?.volume ?? 1.0) * 0.85;

    // 1) Crisp filtered scissor-switch snap
    if (this.noiseBuf) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2550 * jitter * wideScale, now);
      filter.Q.setValueAtTime(2.4, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.055 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.02);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
      src.stop(now + 0.025);
    }

    // 2) Muted aluminum unibody thock body
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(235 * jitter * wideScale, now);
    osc.frequency.exponentialRampToValueAtTime(88 * jitter * wideScale, now + 0.028);

    const thockGain = this.ctx.createGain();
    thockGain.gain.setValueAtTime(0.068 * vol, now);
    thockGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.032);

    osc.connect(thockGain);
    thockGain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.035);
  }
}

/* -------------------------------------------------------------------------- */
/*  Procedural Studio Textures (Anodized Aluminum, Shadow, Grilles, Key Atlas)*/
/* -------------------------------------------------------------------------- */

function createBrushedAluminumTextures(): {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 256;

  // Fine bead-blasted anodized aluminum micro-grain (MacBook signature texture)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(size, size);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);

  let seed = 1337;
  const rand = (): number => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y++) {
    const rowStreak = (rand() - 0.5) * 10;
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const micro = (rand() - 0.5) * 18 + rowStreak * 0.35;
      const bVal = Math.max(0, Math.min(255, Math.round(128 + micro)));
      bImg.data[idx] = bVal;
      bImg.data[idx + 1] = bVal;
      bImg.data[idx + 2] = bVal;
      bImg.data[idx + 3] = 255;

      // Keep roughness tight around 0.34 (approx 86..102 in 0..255)
      const rVal = Math.max(72, Math.min(116, Math.round(92 + micro * 0.6)));
      rImg.data[idx] = rVal;
      rImg.data[idx + 1] = rVal;
      rImg.data[idx + 2] = rVal;
      rImg.data[idx + 3] = 255;
    }
  }
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(6, 4);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(6, 4);

  return { bumpMap, roughnessMap };
}

function createSpeakerGrilleTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(20, 22, 26, 0.42)';
  const cols = 7;
  const rows = 44;
  const padX = 16;
  const padY = 18;
  const stepX = (w - padX * 2) / (cols - 1);
  const stepY = (h - padY * 2) / (rows - 1);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = padX + c * stepX + (r % 2 === 1 ? stepX * 0.25 : -stepX * 0.25);
      const cy = padY + r * stepY;
      ctx.beginPath();
      ctx.arc(cx, cy, 2.35, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createMacBookContactShadow(): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  // Use off-canvas shadowBlur casting (100% browser-universal, zero Safari ctx.filter quirks)
  const drawSoftRect = (
    x: number,
    y: number,
    rw: number,
    rh: number,
    r: number,
    blur: number,
    color: string,
  ): void => {
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 1000;
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.roundRect(x, y - 1000, rw, rh, r);
    ctx.fill();
    ctx.restore();
  };

  // Soft wide ambient studio table shadow
  drawSoftRect(76, 98, w - 152, h - 190, 34, 48, 'rgba(10, 10, 12, 0.17)');
  // Tight grounded contact occlusion directly beneath the aluminum unibody base
  drawSoftRect(98, 122, w - 196, h - 238, 22, 16, 'rgba(10, 10, 12, 0.25)');

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a crisp 8×8 (64-cell) 1024×1024 etched keycap legend texture atlas.
 * Wide keys pre-scale X by 1 / aspectCap so legends stay razor-sharp with zero horizontal distortion.
 */
function createKeycapLegendAtlas(): THREE.CanvasTexture {
  const size = 1024;
  const cell = size / 8; // 128px per keycap cell
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  ALL_KEYS.forEach((key, index) => {
    const col = index % 8;
    const row = Math.floor(index / 8);
    const ox = col * cell;
    const oy = row * cell;

    if (!key.label) return; // Spacebar stays authentic minimalist matte

    const aspectCap = key.width > 1.1 ? Math.min(key.width, 2.2) : 1.0;

    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, cell, cell);
    ctx.clip();

    const cx = ox + cell * 0.5;
    const cy = oy + cell * 0.5;

    // Pre-compensate horizontal scale for wide key quads so glyphs render at true 1:1 aspect
    ctx.translate(cx, cy);
    ctx.scale(1 / aspectCap, 1);

    ctx.textBaseline = 'middle';

    if (key.kind === 'tab') {
      // Iconic vermilion Tab accent so visitors immediately discover the Tab commit key!
      ctx.font = '600 32px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(244, 245, 248, 0.92)';
      ctx.fillText('Tab', -cell * 0.42 * aspectCap + 8, 2);
      ctx.fillStyle = '#ff541a';
      ctx.textAlign = 'right';
      ctx.fillText('⇥', cell * 0.42 * aspectCap - 8, 2);
    } else if (key.kind === 'enter') {
      ctx.font = '500 28px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(236, 238, 242, 0.86)';
      ctx.fillText('return', cell * 0.42 * aspectCap - 10, 4);
    } else if (key.kind === 'caps') {
      ctx.font = '500 28px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(232, 234, 238, 0.82)';
      ctx.fillText('caps', -cell * 0.42 * aspectCap + 10, 4);
    } else if (key.kind === 'backspace') {
      ctx.font = '500 36px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(232, 234, 238, 0.86)';
      ctx.fillText('⌫', cell * 0.42 * aspectCap - 10, 2);
    } else if (key.kind === 'shift') {
      ctx.font = '500 36px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
      ctx.textAlign = key.align === 'right' ? 'right' : 'left';
      ctx.fillStyle = 'rgba(232, 234, 238, 0.84)';
      const edgeX =
        key.align === 'right'
          ? cell * 0.42 * aspectCap - 12
          : -cell * 0.42 * aspectCap + 12;
      ctx.fillText('⇧', edgeX, 2);
    } else if (key.kind === 'mod') {
      ctx.font = '500 32px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(225, 228, 234, 0.8)';
      ctx.fillText(key.label, 0, 2);
    } else if (key.kind === 'arrow') {
      ctx.font = '500 24px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(225, 228, 234, 0.78)';
      ctx.fillText(key.label, 0, 2);
    } else if (key.shiftLabel) {
      // Dual-legend keycap (number & punctuation keys)
      ctx.textAlign = 'center';
      ctx.font = '500 26px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
      ctx.fillStyle = 'rgba(205, 210, 218, 0.65)';
      ctx.fillText(key.shiftLabel, 0, -24);
      ctx.font = '500 36px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
      ctx.fillStyle = 'rgba(244, 245, 248, 0.92)';
      ctx.fillText(key.label, 0, 22);
    } else {
      // Crisp centered single alpha legend (MacBook Air/Pro San Francisco style)
      ctx.textAlign = 'center';
      ctx.font = '500 44px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
      ctx.fillStyle = 'rgba(246, 247, 250, 0.93)';
      ctx.fillText(key.label, 0, 2);
    }

    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/* -------------------------------------------------------------------------- */
/*  Live 1280×800 macOS Writing Window LCD Screen Renderer (Dirty-Flag Only)  */
/* -------------------------------------------------------------------------- */

interface LcdScreenState {
  prefix: string;
  ghost: string;
  badge: string;
  locale: 'en' | 'zh';
  caretVisible: boolean;
  commitFlash: boolean;
  lastLatencyMs: string;
  committedCount: number;
  capsLock: boolean;
}

function tokenizeBilingual(text: string): string[] {
  // Split into Latin words, spaces, newlines, or individual CJK/punctuation tokens for clean wrap
  const tokens: string[] = [];
  const regex = /\n|[A-Za-z0-9'_+-]+|\s+|./gu;
  let match: RegExpExecArray | null = regex.exec(text);
  while (match !== null) {
    tokens.push(match[0]);
    match = regex.exec(text);
  }
  return tokens;
}

function drawMacBookLcdScreen(ctx: CanvasRenderingContext2D, state: LcdScreenState): void {
  const W = 1280;
  const H = 800;

  // 1) Calm Swiss studio macOS desktop backdrop
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#f3f2ee');
  bg.addColorStop(0.5, '#eae8e2');
  bg.addColorStop(1, '#e1dfd8');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural grid lines on desktop wallpaper
  ctx.strokeStyle = 'rgba(10, 10, 10, 0.032)';
  ctx.lineWidth = 1;
  for (let x = 64; x < W; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 42);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 104; y < H; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // 2) Authentic macOS Menu Bar
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.fillRect(0, 0, W, 42);
  ctx.fillStyle = 'rgba(10, 10, 10, 0.08)';
  ctx.fillRect(0, 41, W, 1);

  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0a0a0a';
  ctx.font = '700 20px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
  ctx.fillText('', 26, 21);

  ctx.font = '600 17px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
  ctx.fillText('WordTail', 60, 21);

  ctx.fillStyle = '#525252';
  ctx.font = '400 16px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
  const menus = state.locale === 'zh' ? ['文件', '编辑', '补全', '词典'] : ['File', 'Edit', 'Complete', 'Dictionary'];
  let mx = 156;
  for (const m of menus) {
    ctx.fillText(m, mx, 21);
    mx += ctx.measureText(m).width + 26;
  }

  // Right menu bar WordTail live dot + status
  ctx.textAlign = 'right';
  ctx.fillStyle = '#0a0a0a';
  ctx.font = '500 15px "JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(state.capsLock ? 'CAPS · 09:41' : '09:41', W - 26, 21);

  ctx.fillStyle = '#ff4400';
  ctx.beginPath();
  ctx.arc(W - (state.capsLock ? 154 : 96), 21, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'left';

  // 3) Minimalist macOS Writing Window
  const winX = 68;
  const winY = 74;
  const winW = W - 136;
  const winH = H - 116;

  // Soft elevation shadow
  ctx.save();
  ctx.shadowColor = 'rgba(10, 10, 12, 0.14)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(winX, winY, winW, winH, 18);
  ctx.fill();
  ctx.restore();

  // Window crisp 1px border
  ctx.strokeStyle = 'rgba(10, 10, 10, 0.11)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(winX, winY, winW, winH, 18);
  ctx.stroke();

  // Titlebar area
  const tbH = 62;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(winX, winY, winW, winH, 18);
  ctx.clip();

  ctx.fillStyle = '#fafaf8';
  ctx.fillRect(winX, winY, winW, tbH);
  ctx.fillStyle = 'rgba(10, 10, 10, 0.08)';
  ctx.fillRect(winX, winY + tbH, winW, 1);

  // macOS traffic lights
  const tlY = winY + tbH * 0.5;
  const tlColors = ['#ff5f57', '#febc2e', '#28c840'];
  tlColors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(winX + 30 + i * 24, tlY, 7.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Document title
  ctx.fillStyle = '#525252';
  ctx.font = '500 17px -apple-system, BlinkMacSystemFont, "Inter Variable", "PingFang SC", sans-serif';
  ctx.fillText(
    state.locale === 'zh' ? '随笔 — WordTail.md' : 'Draft — WordTail.md',
    winX + 114,
    tlY,
  );

  // Right status pill: "3 ms · ZERO LLM · TAB ⇥"
  const pillText = `${state.badge.toUpperCase()} · TAB ⇥`;
  ctx.font = '600 16px "JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace';
  const pillTextW = ctx.measureText(pillText).width;
  const pillW = pillTextW + 46;
  const pillH = 34;
  const pillX = winX + winW - pillW - 22;
  const pillY = tlY - pillH * 0.5;

  ctx.fillStyle = state.commitFlash ? '#ff4400' : '#111113';
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, 17);
  ctx.fill();

  ctx.fillStyle = state.commitFlash ? '#ffffff' : '#ff4400';
  ctx.beginPath();
  ctx.arc(pillX + 18, tlY, 4.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.fillText(pillText, pillX + 31, tlY + 0.5);

  // 4) Editorial Writing Surface
  const padX = 64;
  const textX = winX + padX;
  const textMaxW = winW - padX * 2;
  const startY = winY + tbH + 66;

  // Section kicker
  ctx.fillStyle = '#666666';
  ctx.font = '600 15px "JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(
    state.locale === 'zh' ? '行内幽灵补全 · 本地词库实时匹配' : 'INLINE GHOST AUTOCOMPLETE · LOCAL TRIE ENGINE',
    textX,
    startY,
  );

  // Subtle vermilion accent rule under kicker
  ctx.fillStyle = '#ff4400';
  ctx.fillRect(textX, startY + 22, 44, 3.5);

  // Flowing multi-line prefix + blinking vermilion caret + translucent ghost completion
  const fontSize = state.locale === 'zh' ? 45 : 46;
  const lineH = 68;
  const bodyFont = `500 ${fontSize}px -apple-system, BlinkMacSystemFont, "Inter Variable", "PingFang SC", "Hiragino Sans GB", sans-serif`;
  ctx.font = bodyFont;
  ctx.textBaseline = 'alphabetic';

  const bodyTopY = startY + 94;
  const maxLines = 4;

  // Build wrapped lines while tracking exact caret coordinates
  interface StyledRun {
    text: string;
    kind: 'prefix' | 'ghost';
    x: number;
    w: number;
  }
  const lines: StyledRun[][] = [[]];
  let curLineIdx = 0;
  let curX = 0;

  let caretLine = 0;
  let caretX = 0;

  const pushTokens = (text: string, kind: 'prefix' | 'ghost') => {
    const tokens = tokenizeBilingual(text);
    for (const tok of tokens) {
      if (tok === '\n') {
        if (curLineIdx < maxLines - 1) {
          curLineIdx++;
          lines.push([]);
          curX = 0;
        }
        continue;
      }
      const w = ctx.measureText(tok).width;
      if (curX > 0 && curX + w > textMaxW && curLineIdx < maxLines - 1) {
        // Trim leading space on wrapped line
        if (/^\s+$/.test(tok)) continue;
        curLineIdx++;
        lines.push([]);
        curX = 0;
      }
      lines[curLineIdx].push({ text: tok, kind, x: curX, w });
      curX += w;
    }
  };

  pushTokens(state.prefix, 'prefix');
  caretLine = curLineIdx;
  caretX = curX;

  if (state.ghost) {
    pushTokens(state.ghost, 'ghost');
  }

  // Draw optional subtle commit highlight behind prefix when Tab just committed
  if (state.commitFlash) {
    ctx.fillStyle = 'rgba(255, 68, 0, 0.08)';
    lines.forEach((line, lIdx) => {
      if (!line.length) return;
      const last = line[line.length - 1];
      const lineW = last.x + last.w;
      const ly = bodyTopY + lIdx * lineH;
      ctx.beginPath();
      ctx.roundRect(textX - 6, ly - fontSize * 0.92, lineW + 12, fontSize * 1.24, 8);
      ctx.fill();
    });
  }

  // Draw styled text runs
  lines.forEach((line, lIdx) => {
    const ly = bodyTopY + lIdx * lineH;
    for (const run of line) {
      ctx.fillStyle = run.kind === 'prefix' ? '#0a0a0a' : 'rgba(10, 10, 10, 0.46)';
      ctx.fillText(run.text, textX + run.x, ly);
    }
  });

  // Draw blinking vermilion #FF4400 caret right after typed prefix
  if (state.caretVisible) {
    const cy = bodyTopY + caretLine * lineH;
    ctx.fillStyle = '#ff4400';
    ctx.beginPath();
    ctx.roundRect(textX + caretX + 1, cy - fontSize * 0.84, 4, fontSize * 1.06, 2);
    ctx.fill();
  }

  // Draw inline "Tab ⇥" micro-chip right after ghost completion when ghost is present
  if (state.ghost && lines[curLineIdx]) {
    const chipLabel = 'Tab ⇥';
    ctx.font = '600 17px "JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace';
    const cw = ctx.measureText(chipLabel).width + 22;
    const ch = 32;
    let cx = textX + curX + 14;
    let cy = bodyTopY + curLineIdx * lineH - 25;
    if (cx + cw > textX + textMaxW && curLineIdx < maxLines - 1) {
      cx = textX;
      cy += lineH;
    }
    ctx.fillStyle = 'rgba(255, 68, 0, 0.1)';
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, ch, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 68, 0, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#ff4400';
    ctx.textBaseline = 'middle';
    ctx.fillText(chipLabel, cx + 11, cy + ch * 0.5 + 0.5);
  }

  // 5) Clean Window Footer Telemetry Strip
  const footH = 54;
  const footY = winY + winH - footH;
  ctx.fillStyle = '#fafaf8';
  ctx.fillRect(winX, footY, winW, footH);
  ctx.fillStyle = 'rgba(10, 10, 10, 0.08)';
  ctx.fillRect(winX, footY, winW, 1);

  ctx.textBaseline = 'middle';
  ctx.font = '500 15px "JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = '#737373';
  const leftMeta =
    state.locale === 'zh'
      ? `SWIFT 原生 · 零云端调用 · 已采纳 ${state.committedCount} 次`
      : `MACOS SWIFT · ZERO CLOUD · ${state.committedCount} COMMITS`;
  ctx.fillText(leftMeta, winX + 30, footY + footH * 0.5);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0a0a0a';
  ctx.fillText(
    `${state.lastLatencyMs} · ${state.prefix.length} CHARS`,
    winX + winW - 30,
    footY + footH * 0.5,
  );
  ctx.textAlign = 'left';

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/*  Per-Key Spring Runtime State                                              */
/* -------------------------------------------------------------------------- */

interface KeyCapRuntime {
  def: KeyDef;
  group: THREE.Group;
  bodyMesh: THREE.Mesh;
  activeMat: THREE.MeshStandardMaterial;
  restY: number;
  y: number;
  vy: number;
  targetY: number;
  holdTimer: number;
  physicallyHeld: boolean;
  glow: number;
  xPos: number;
  isUsingActiveMat: boolean;
}

/* -------------------------------------------------------------------------- */
/*  Main Initializer                                                          */
/* -------------------------------------------------------------------------- */

export function initWordTailMacBook3D(): void {
  const plate = document.querySelector<HTMLElement>('[data-wordtail-plate]');
  if (!plate) return;

  const initialCanvas = plate.querySelector<HTMLCanvasElement>('#wordtail-3d-canvas');
  if (!initialCanvas) return;

  const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const locale: 'en' | 'zh' =
    document.documentElement.dataset.locale === 'zh' || document.documentElement.lang.startsWith('zh')
      ? 'zh'
      : 'en';

  const phraseA = {
    prefix: plate.dataset.prefixA || 'Local software should feel ',
    ghost: plate.dataset.ghostA || 'instant at every keystroke.',
  };
  const phraseB = {
    prefix: plate.dataset.prefixB || 'Zero cloud latency, ',
    ghost: plate.dataset.ghostB || 'bilingual CJK spacing built in.',
  };
  const badgeText = plate.dataset.badge || (locale === 'zh' ? '3 ms · 零 LLM' : '3 ms · ZERO LLM');

  const statusEl = plate.querySelector<HTMLElement>('[data-wordtail-status]');
  const tabBtn = plate.querySelector<HTMLButtonElement>('[data-wordtail-tab]');
  const resetBtn = plate.querySelector<HTMLButtonElement>('[data-wordtail-reset]');

  // Persistent state across WebGL slot evictions & remounts
  let phraseIdx = 0;
  let typedText = phraseA.prefix;
  let ghostText = phraseA.ghost;
  let committedCount = 0;
  let lastLatencyMs = '2.4 ms';
  let capsLock = false;
  let shiftHeld = false;
  let commitFlash = false;
  let nextPhraseTimer = 0;
  let flashClearTimer = 0;
  const rippleTimers: number[] = [];

  // Default 3/4 elevated studio orbit yaw & pitch
  const DEFAULT_YAW = 0.22;
  const DEFAULT_PITCH = 0.0;
  let targetYaw = DEFAULT_YAW;
  let targetPitch = DEFAULT_PITCH;
  let yaw = DEFAULT_YAW;
  let pitch = DEFAULT_PITCH;

  const audio = new TactileKeyAudio();

  // Active mounted scene hooks (rebound on mount, cleared on unmount)
  let mountedActions: {
    triggerKey: (idx: number, options?: { hold?: boolean; volume?: number; fromWave?: boolean }) => void;
    releaseKey: (idx: number) => void;
    releaseAllKeys: () => void;
    markScreenDirty: () => void;
    wakeLoop: () => void;
    resetView: () => void;
    getSortedAlphaKeys: () => number[];
    sortLeftToRight: (indices: number[]) => number[];
  } | null = null;

  const clearRippleTimers = (): void => {
    while (rippleTimers.length) {
      window.clearTimeout(rippleTimers.pop()!);
    }
  };

  const cancelNextPhraseTimer = (): void => {
    if (nextPhraseTimer) {
      window.clearTimeout(nextPhraseTimer);
      nextPhraseTimer = 0;
    }
  };

  const setStatusLabel = (focused: boolean): void => {
    plate.dataset.focused = focused ? 'true' : 'false';
    if (!statusEl) return;
    if (focused) {
      statusEl.textContent =
        locale === 'zh' ? '键盘已就绪 · 直接输入或按 Tab' : 'Keyboard active · Type or press Tab';
    } else {
      statusEl.textContent =
        locale === 'zh' ? '点击键盘或直接打字' : 'Click keys or type live';
    }
  };

  const loadPhrase = (index: number): void => {
    phraseIdx = index % 2;
    const p = phraseIdx === 0 ? phraseA : phraseB;
    typedText = p.prefix;
    ghostText = p.ghost;
    commitFlash = false;
    mountedActions?.markScreenDirty();
    mountedActions?.wakeLoop();
  };

  const randomLatency = (): string => {
    const ms = (1.8 + Math.random() * 1.4).toFixed(1);
    return `${ms} ms`;
  };

  const commitGhostCompletion = (playAudio: boolean): void => {
    cancelNextPhraseTimer();
    clearRippleTimers();

    const tabIdx = CODE_TO_KEY_INDEX.get('Tab') ?? 14;
    if (playAudio) audio.playClick({ wide: true, volume: 0.95 });
    mountedActions?.triggerKey(tabIdx, { volume: 0 });

    if (!ghostText) {
      // If user already committed or typed custom text without ghost, load the next demo phrase
      loadPhrase(phraseIdx + 1);
      return;
    }

    const committedChunk = ghostText;
    typedText += committedChunk;
    ghostText = '';
    committedCount += 1;
    lastLatencyMs = randomLatency();
    commitFlash = true;
    mountedActions?.markScreenDirty();
    mountedActions?.wakeLoop();

    if (flashClearTimer) window.clearTimeout(flashClearTimer);
    flashClearTimer = window.setTimeout(() => {
      commitFlash = false;
      mountedActions?.markScreenDirty();
    }, 320);

    // Left-to-right wave ripple across the completed word's 3D keys!
    const keyIndices: number[] = [];
    const seenRecent = new Set<number>();
    const chars = Array.from(committedChunk);
    const hasLatin = /[a-z0-9]/i.test(committedChunk);

    if (hasLatin) {
      for (const ch of chars) {
        const idx = CHAR_TO_KEY_INDEX.get(ch.toLowerCase());
        if (idx !== undefined && !seenRecent.has(idx)) {
          keyIndices.push(idx);
          seenRecent.add(idx);
          if (keyIndices.length >= 16) break;
        }
      }
    }

    // For CJK phrases (or fallback), sweep cleanly left-to-right across alpha keys
    if (keyIndices.length < 4 && mountedActions) {
      const sorted = mountedActions.getSortedAlphaKeys();
      const step = Math.max(1, Math.floor(sorted.length / 12));
      for (let i = 0; i < sorted.length && keyIndices.length < 12; i += step) {
        keyIndices.push(sorted[i]);
      }
    }

    // Sort indices left-to-right by their physical 3D keyboard X coordinate for an unmistakable wave!
    const orderedKeys = mountedActions ? mountedActions.sortLeftToRight(keyIndices) : keyIndices;
    const stepMs = Math.min(36, Math.max(22, Math.floor(460 / Math.max(1, orderedKeys.length))));
    orderedKeys.forEach((kIdx, i) => {
      const tid = window.setTimeout(() => {
        if (playAudio && i % 2 === 0) {
          audio.playClick({ volume: 0.32 });
        }
        mountedActions?.triggerKey(kIdx, { fromWave: true });
      }, 45 + i * stepMs);
      rippleTimers.push(tid);
    });

    // Queue next bilingual phrase after 1.5s
    nextPhraseTimer = window.setTimeout(() => {
      nextPhraseTimer = 0;
      loadPhrase(phraseIdx + 1);
    }, 1500);
  };

  const applyKeyInput = (
    keyIndex: number,
    options: { charOverride?: string; fromPhysical?: boolean } = {},
  ): void => {
    const def = ALL_KEYS[keyIndex];
    if (!def) return;

    if (def.kind === 'tab') {
      commitGhostCompletion(true);
      return;
    }

    const isWide = def.width >= 1.75;
    audio.playClick({ wide: isWide });

    if (def.kind === 'caps') {
      capsLock = !capsLock;
      mountedActions?.markScreenDirty();
      return;
    }

    if (def.kind === 'shift' || def.kind === 'mod' || def.kind === 'arrow') {
      return;
    }

    cancelNextPhraseTimer();
    commitFlash = false;
    lastLatencyMs = randomLatency();

    if (def.kind === 'backspace') {
      if (typedText.length > 0) {
        const chars = Array.from(typedText);
        chars.pop();
        typedText = chars.join('');
      }
      if (typedText.length === 0) {
        const cur = phraseIdx === 0 ? phraseA : phraseB;
        ghostText = cur.ghost;
      }
      mountedActions?.markScreenDirty();
      return;
    }

    if (def.kind === 'enter') {
      const lineCount = typedText.split('\n').length;
      if (lineCount < 3) {
        typedText += '\n';
        ghostText = '';
        mountedActions?.markScreenDirty();
      }
      return;
    }

    if (def.kind === 'space') {
      if (typedText.length < 120) {
        typedText += ' ';
        // If ghost starts with matching char, consume it smoothly
        if (ghostText.startsWith(' ')) {
          ghostText = ghostText.slice(1);
        }
        mountedActions?.markScreenDirty();
      }
      return;
    }

    // Printable character
    let outChar = options.charOverride;
    if (!outChar) {
      const upper = shiftHeld !== capsLock;
      outChar = upper && def.shiftChar ? def.shiftChar : (def.char ?? '');
    }
    if (!outChar) return;

    if (typedText.length < 120) {
      typedText += outChar;
      if (ghostText.length > 0 && ghostText[0].toLowerCase() === outChar.toLowerCase()) {
        ghostText = ghostText.slice(1);
      } else {
        // Dynamically suggest a clean offline completion once user types a fresh word
        const lower = typedText.toLowerCase();
        if (lower.endsWith('local')) ghostText = '-first software feels instant.';
        else if (lower.endsWith('word')) ghostText = 'tail completes in 3 ms.';
        else if (lower.endsWith('zero')) ghostText = ' cloud latency, zero LLM.';
        else if (lower.endsWith('swift')) ghostText = ' native on macOS.';
        else if (ghostText.length > 0 && !options.fromPhysical) {
          ghostText = '';
        }
      }
      mountedActions?.markScreenDirty();
    }
  };

  // Wire outer plate buttons once
  tabBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    audio.unlock();
    plate.focus({ preventScroll: true });
    commitGhostCompletion(true);
  });

  resetBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    targetYaw = DEFAULT_YAW;
    targetPitch = DEFAULT_PITCH;
    if (isReduced) {
      yaw = DEFAULT_YAW;
      pitch = DEFAULT_PITCH;
    }
    mountedActions?.resetView();
  });

  // Physical keyboard input when plate is focused
  plate.addEventListener('focusin', () => setStatusLabel(true));
  plate.addEventListener('focusout', (e) => {
    const nextTarget = e.relatedTarget as Node | null;
    if (!nextTarget || !plate.contains(nextTarget)) {
      setStatusLabel(false);
      shiftHeld = false;
      mountedActions?.releaseAllKeys();
    }
  });

  plate.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    audio.unlock();

    if (e.key === 'Shift') {
      shiftHeld = true;
    }

    const mappedIdx =
      CODE_TO_KEY_INDEX.get(e.code) ??
      (e.key.length === 1 ? CHAR_TO_KEY_INDEX.get(e.key.toLowerCase()) : undefined);

    if (e.key === 'Tab') {
      e.preventDefault();
      e.stopPropagation();
      commitGhostCompletion(true);
      return;
    }

    if (mappedIdx !== undefined) {
      // Prevent page scroll or browser back navigation while typing on the 3D MacBook
      if (
        e.key === ' ' ||
        e.key === 'Backspace' ||
        e.key === 'Enter' ||
        e.key.startsWith('Arrow')
      ) {
        e.preventDefault();
      }
      e.stopPropagation();
      mountedActions?.triggerKey(mappedIdx, { hold: true });
      const printable = e.key.length === 1 ? e.key : undefined;
      applyKeyInput(mappedIdx, { charOverride: printable, fromPhysical: true });
    } else if (e.key.length === 1 && !e.isComposing) {
      // Support CJK / IME or non-ASCII characters typed directly onto the MacBook screen!
      e.stopPropagation();
      const sorted = mountedActions?.getSortedAlphaKeys();
      if (sorted && sorted.length > 0) {
        const pick = sorted[typedText.length % sorted.length];
        mountedActions?.triggerKey(pick);
      }
      audio.playClick();
      cancelNextPhraseTimer();
      if (typedText.length < 120) {
        typedText += e.key;
        lastLatencyMs = randomLatency();
        mountedActions?.markScreenDirty();
      }
    }
  });

  plate.addEventListener('keyup', (e: KeyboardEvent) => {
    if (e.key === 'Shift') {
      shiftHeld = false;
    }
    const mappedIdx = CODE_TO_KEY_INDEX.get(e.code);
    if (mappedIdx !== undefined) {
      mountedActions?.releaseKey(mappedIdx);
    }
  });

  /* ------------------------------------------------------------------------ */
  /*  WebGL Slot Mount / Unmount Factory                                      */
  /* ------------------------------------------------------------------------ */

  const mountMacBookScene = (canvas: HTMLCanvasElement): WebGLSlotInstance | null => {
    const renderer = createStudioRenderer(canvas, 1.04);
    if (!renderer) return null;

    let disposed = false;
    let visible = false;
    let rafId = 0;
    let lastTime = performance.now();
    let caretVisible = true;
    let lastCaretToggle = performance.now();
    let screenDirty = true;
    let hoveredKeyIndex = -1;

    // Scene & Studio Daylight PMREM Softbox IBL
    const scene = new THREE.Scene();
    const envTex = createRoomEnvTexture(renderer);
    scene.environment = envTex;
    scene.environmentIntensity = 0.88;

    const camera = new THREE.PerspectiveCamera(30, 1.31, 0.1, 40);
    const updateCameraProjection = (aspect: number): void => {
      const safeAspect = Math.max(0.58, aspect);
      const baseDist = 6.95;
      const dist = safeAspect < 1.24 ? baseDist * (1.24 / safeAspect) : baseDist;
      const elev = 0.415; // ~23.8° studio elevated 3/4 view
      camera.position.set(0, dist * Math.sin(elev), dist * Math.cos(elev));
      camera.lookAt(0, 0.08, 0);
      camera.aspect = safeAspect;
      camera.updateProjectionMatrix();
    };
    updateCameraProjection(1.31);

    // 3-Point Neutral Architectural Studio Softbox Lights
    const keyLight = new THREE.DirectionalLight(0xfffdf8, 1.75);
    keyLight.position.set(3.8, 6.2, 4.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf2f5fa, 0.95);
    fillLight.position.set(-4.5, 3.2, 3.2);
    scene.add(fillLight);

    const rearRimLight = new THREE.DirectionalLight(0xffffff, 1.25);
    rearRimLight.position.set(-2.0, 4.2, -5.0);
    scene.add(rearRimLight);

    // Root Orbit Pivot
    const pivot = new THREE.Group();
    scene.add(pivot);

    // MacBook Structural Group (shifted slightly upward so chassis clears bottom stage hint & controls)
    const macbook = new THREE.Group();
    macbook.position.set(0, -0.65, 0.24);
    pivot.add(macbook);

    // Shared procedural anodized aluminum textures
    const { bumpMap: aluBump, roughnessMap: aluRough } = createBrushedAluminumTextures();

    const aluminumMat = new THREE.MeshStandardMaterial({
      color: 0xd8dce1,
      metalness: 0.88,
      roughness: 0.34,
      roughnessMap: aluRough,
      bumpMap: aluBump,
      bumpScale: 0.0018,
      envMapIntensity: 1.05,
    });

    const darkAnodizedMat = new THREE.MeshStandardMaterial({
      color: 0x151619,
      metalness: 0.42,
      roughness: 0.56,
      envMapIntensity: 0.7,
    });

    const trackpadMat = new THREE.MeshStandardMaterial({
      color: 0xcfd4da,
      metalness: 0.72,
      roughness: 0.22,
      roughnessMap: aluRough,
      envMapIntensity: 1.1,
    });

    const rubberFootMat = new THREE.MeshStandardMaterial({
      color: 0x1d1e22,
      metalness: 0.05,
      roughness: 0.85,
    });

    // 1) Baked Soft Studio Floor Contact Shadow
    const shadowTex = createMacBookContactShadow();
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.25), shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -0.072, -0.04);
    macbook.add(shadowPlane);

    // 2) Anodized Aluminum Unibody Base
    const BASE_W = 3.12;
    const BASE_H = 0.115;
    const BASE_D = 2.16;
    const BASE_TOP_Y = BASE_H * 0.5;

    const baseGeo = new RoundedBoxGeometry(BASE_W, BASE_H, BASE_D, 5, 0.036);
    const baseMesh = new THREE.Mesh(baseGeo, aluminumMat);
    macbook.add(baseMesh);

    // 4 rubber feet tucked underneath the corners
    const footGeo = new THREE.CylinderGeometry(0.085, 0.095, 0.018, 20);
    const footOffsets: [number, number][] = [
      [-1.28, -0.82],
      [1.28, -0.82],
      [-1.28, 0.82],
      [1.28, 0.82],
    ];
    for (const [fx, fz] of footOffsets) {
      const foot = new THREE.Mesh(footGeo, rubberFootMat);
      foot.position.set(fx, -BASE_H * 0.5 - 0.005, fz);
      macbook.add(foot);
    }

    // Subtle front thumb opening scoop at front center lip
    const notchMat = new THREE.MeshStandardMaterial({
      color: 0xa5abb4,
      metalness: 0.82,
      roughness: 0.42,
    });
    const frontNotch = new THREE.Mesh(
      new RoundedBoxGeometry(0.46, 0.028, 0.038, 3, 0.012),
      notchMat,
    );
    frontNotch.position.set(0, BASE_TOP_Y - 0.016, BASE_D * 0.5 - 0.012);
    macbook.add(frontNotch);

    // Left & Right Micro-Perforated Speaker Grilles
    const speakerTex = createSpeakerGrilleTexture();
    const speakerMat = new THREE.MeshBasicMaterial({
      map: speakerTex,
      transparent: true,
      depthWrite: false,
    });
    const speakerGeo = new THREE.PlaneGeometry(0.145, 0.96);
    for (const side of [-1, 1]) {
      const grille = new THREE.Mesh(speakerGeo, speakerMat);
      grille.rotation.x = -Math.PI / 2;
      grille.position.set(side * 1.445, BASE_TOP_Y + 0.0012, -0.24);
      macbook.add(grille);
    }

    // 3) Recessed Dark-Anodized Keyboard Well
    const WELL_W = 2.68;
    const WELL_D = 0.99;
    const WELL_Z = -0.24;

    // Subtle machined inner bevel border around keyboard well (strictly non-coplanar layers)
    const wellRim = new THREE.Mesh(
      new RoundedBoxGeometry(WELL_W + 0.036, 0.006, WELL_D + 0.036, 3, 0.003),
      new THREE.MeshStandardMaterial({
        color: 0xb0b6bf,
        metalness: 0.84,
        roughness: 0.38,
      }),
    );
    wellRim.position.set(0, BASE_TOP_Y + 0.0015, WELL_Z);
    macbook.add(wellRim);

    const wellFloor = new THREE.Mesh(
      new RoundedBoxGeometry(WELL_W, 0.006, WELL_D, 2, 0.003),
      darkAnodizedMat,
    );
    wellFloor.position.set(0, BASE_TOP_Y + 0.003, WELL_Z);
    macbook.add(wellFloor);

    // 4) Precision Force Touch Trackpad Indent
    const TP_W = 1.08;
    const TP_D = 0.65;
    const TP_Z = 0.645;

    const trackpadBorder = new THREE.Mesh(
      new RoundedBoxGeometry(TP_W + 0.018, 0.003, TP_D + 0.018, 2, 0.0015),
      new THREE.MeshStandardMaterial({
        color: 0x9fa5ae,
        metalness: 0.78,
        roughness: 0.42,
      }),
    );
    trackpadBorder.position.set(0, BASE_TOP_Y + 0.0002, TP_Z);
    macbook.add(trackpadBorder);

    const trackpadSurface = new THREE.Mesh(
      new RoundedBoxGeometry(TP_W, 0.003, TP_D, 2, 0.0015),
      trackpadMat,
    );
    trackpadSurface.position.set(0, BASE_TOP_Y + 0.001, TP_Z);
    macbook.add(trackpadSurface);

    // 5) Satin-Black Clutch Hinge Cylinder
    const hingeClutch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 2.18, 20),
      new THREE.MeshStandardMaterial({
        color: 0x18191d,
        metalness: 0.48,
        roughness: 0.36,
      }),
    );
    hingeClutch.rotation.z = Math.PI / 2;
    hingeClutch.position.set(0, BASE_TOP_Y + 0.01, -BASE_D * 0.5 + 0.075);
    macbook.add(hingeClutch);

    // 6) Open Display Lid (~106° open interior angle => tilted back 16° from vertical)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, BASE_TOP_Y + 0.014, -BASE_D * 0.5 + 0.07);
    lidPivot.rotation.x = -THREE.MathUtils.degToRad(16); // 90° + 16° = 106° open angle
    macbook.add(lidPivot);

    const LID_W = 3.12;
    const LID_H = 2.04;
    const LID_T = 0.056;

    const lidShell = new THREE.Mesh(
      new RoundedBoxGeometry(LID_W, LID_H, LID_T, 4, 0.022),
      aluminumMat,
    );
    lidShell.position.set(0, LID_H * 0.5 + 0.01, 0);
    lidPivot.add(lidShell);

    // Glossy Thin Black Glass Display Bezel
    const bezelMat = new THREE.MeshPhysicalMaterial({
      color: 0x090a0c,
      metalness: 0.08,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });
    const bezelMesh = new THREE.Mesh(new THREE.PlaneGeometry(LID_W - 0.07, LID_H - 0.065), bezelMat);
    bezelMesh.position.set(0, LID_H * 0.5 + 0.01, LID_T * 0.5 + 0.0012);
    lidPivot.add(bezelMesh);

    // Subtle MacBook Camera Notch & Optical Lens Dot
    const notchTab = new THREE.Mesh(
      new THREE.PlaneGeometry(0.28, 0.055),
      new THREE.MeshBasicMaterial({ color: 0x090a0c }),
    );
    notchTab.position.set(0, LID_H - 0.05, LID_T * 0.5 + 0.0035);
    lidPivot.add(notchTab);

    const camLens = new THREE.Mesh(
      new THREE.CircleGeometry(0.012, 16),
      new THREE.MeshBasicMaterial({ color: 0x1e2c3d }),
    );
    camLens.position.set(0, LID_H - 0.048, LID_T * 0.5 + 0.0042);
    lidPivot.add(camLens);

    // 7) Live 1280×800 LCD Screen (CanvasTexture, updated ONLY when dirty!)
    const lcdCanvas = document.createElement('canvas');
    lcdCanvas.width = 1280;
    lcdCanvas.height = 800;
    const lcdCtx = lcdCanvas.getContext('2d')!;

    const lcdTexture = new THREE.CanvasTexture(lcdCanvas);
    lcdTexture.colorSpace = THREE.SRGBColorSpace;
    lcdTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    lcdTexture.minFilter = THREE.LinearMipmapLinearFilter;

    const lcdMat = new THREE.MeshBasicMaterial({
      map: lcdTexture,
      toneMapped: false,
    });

    // Exact 16:10 display ratio (2.90 / 1.8125 = 1.6)
    const lcdMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.8125), lcdMat);
    lcdMesh.position.set(0, LID_H * 0.5 + 0.032, LID_T * 0.5 + 0.0024);
    lidPivot.add(lcdMesh);

    const redrawLcdIfDirty = (): void => {
      if (!screenDirty) return;
      screenDirty = false;
      drawMacBookLcdScreen(lcdCtx, {
        prefix: typedText,
        ghost: ghostText,
        badge: badgeText,
        locale,
        caretVisible: isReduced ? true : caretVisible,
        commitFlash,
        lastLatencyMs,
        committedCount,
        capsLock,
      });
      lcdTexture.needsUpdate = true;
    };

    // 8) 64 Individual 3D Chamfered Keycaps with Etched Legend Atlas & Spring Physics
    const keycapRestMat = new THREE.MeshStandardMaterial({
      color: 0x1b1c20,
      metalness: 0.14,
      roughness: 0.44,
      envMapIntensity: 0.85,
    });

    const legendAtlas = createKeycapLegendAtlas();
    const legendMat = new THREE.MeshBasicMaterial({
      map: legendAtlas,
      transparent: true,
      depthWrite: false,
    });

    const innerW = WELL_W - 0.06; // 2.62
    const innerD = WELL_D - 0.055; // 0.935
    const unitW = innerW / 15.0; // ~0.17467
    const rowStepZ = innerD / 5.0; // ~0.187
    const keyGap = 0.022;
    const keyH = 0.034;
    const keyRestY = BASE_TOP_Y + 0.024;

    // Cache RoundedBoxGeometry by rounded width so all 64 keys share ~9 exact isotropic geometries
    const geoCache = new Map<string, RoundedBoxGeometry>();
    const getKeyGeo = (w: number, d: number): RoundedBoxGeometry => {
      const key = `${w.toFixed(4)}x${d.toFixed(4)}`;
      let geo = geoCache.get(key);
      if (!geo) {
        geo = new RoundedBoxGeometry(w, keyH, d, 2, 0.0085);
        geoCache.set(key, geo);
      }
      return geo;
    };

    const keys: KeyCapRuntime[] = [];
    const keyHitMeshes: THREE.Mesh[] = [];
    const keyGroupRoot = new THREE.Group();
    macbook.add(keyGroupRoot);

    const atlasCell = 1 / 8;
    const uvPad = 0.004;

    let flatIdx = 0;
    KEY_ROWS.forEach((rowDefs, rowIdx) => {
      let cursorU = 0;
      const zPos = WELL_Z - innerD * 0.5 + (rowIdx + 0.5) * rowStepZ;
      const keyD = rowStepZ - keyGap;

      for (const partial of rowDefs) {
        const def = ALL_KEYS[flatIdx];
        const keyW = partial.width * unitW - keyGap;
        const xPos = -innerW * 0.5 + (cursorU + partial.width * 0.5) * unitW;
        cursorU += partial.width;

        const kGroup = new THREE.Group();
        kGroup.position.set(xPos, keyRestY, zPos);

        const activeMat = keycapRestMat.clone();
        const bodyMesh = new THREE.Mesh(getKeyGeo(keyW, keyD), keycapRestMat);
        bodyMesh.userData.keyIndex = flatIdx;
        kGroup.add(bodyMesh);
        keyHitMeshes.push(bodyMesh);

        // Etched legend plane mapped to this key's 128×128 cell in the 8×8 atlas
        if (def.label) {
          const aspectCap = def.width > 1.1 ? Math.min(def.width, 2.2) : 1.0;
          const quadH = keyD * 0.84;
          const quadW = Math.min(keyW * 0.9, quadH * aspectCap);

          const lGeo = new THREE.PlaneGeometry(quadW, quadH);
          const col = flatIdx % 8;
          const row = Math.floor(flatIdx / 8);
          const u0 = col * atlasCell + uvPad;
          const u1 = (col + 1) * atlasCell - uvPad;
          const v1 = 1 - row * atlasCell - uvPad;
          const v0 = 1 - (row + 1) * atlasCell + uvPad;

          const uvAttr = lGeo.attributes.uv as THREE.BufferAttribute;
          // PlaneGeometry vertex order: 0 top-left, 1 top-right, 2 bottom-left, 3 bottom-right
          uvAttr.setXY(0, u0, v1);
          uvAttr.setXY(1, u1, v1);
          uvAttr.setXY(2, u0, v0);
          uvAttr.setXY(3, u1, v0);
          uvAttr.needsUpdate = true;

          const legendMesh = new THREE.Mesh(lGeo, legendMat);
          legendMesh.rotation.x = -Math.PI / 2;
          legendMesh.position.y = keyH * 0.5 + 0.0011;
          kGroup.add(legendMesh);
        }

        keyGroupRoot.add(kGroup);
        keys.push({
          def,
          group: kGroup,
          bodyMesh,
          activeMat,
          restY: keyRestY,
          y: 0,
          vy: 0,
          targetY: 0,
          holdTimer: 0,
          physicallyHeld: false,
          glow: 0,
          xPos,
          isUsingActiveMat: false,
        });

        flatIdx++;
      }
    });

    // Pre-sort alpha key indices left-to-right for CJK wave ripples
    const sortedAlphaKeys = keys
      .map((k, idx) => ({ idx, x: k.xPos, kind: k.def.kind }))
      .filter((k) => k.kind === 'char')
      .sort((a, b) => a.x - b.x)
      .map((k) => k.idx);

    const tabKeyIdx = CODE_TO_KEY_INDEX.get('Tab') ?? 14;

    // Spring-damper physical constants (crisp aluminum scissor feel)
    const KEY_TRAVEL = 0.022;
    const SPRING_K = 540;
    const SPRING_C = 28;

    const triggerKey = (
      idx: number,
      options?: { hold?: boolean; volume?: number; fromWave?: boolean },
    ): void => {
      const k = keys[idx];
      if (!k) return;
      k.targetY = -KEY_TRAVEL;
      k.vy -= options?.fromWave ? 0.36 : 0.48;
      k.glow = options?.fromWave ? 0.88 : 1.0;
      if (options?.hold) {
        k.physicallyHeld = true;
      } else {
        k.holdTimer = options?.fromWave ? 0.075 : 0.095;
      }
      if (isReduced) {
        k.y = 0;
        k.targetY = 0;
        k.group.position.y = k.restY;
        renderOnce();
      } else {
        startLoop();
      }
    };

    const releaseKey = (idx: number): void => {
      const k = keys[idx];
      if (!k) return;
      k.physicallyHeld = false;
      if (k.holdTimer <= 0) {
        k.targetY = 0;
      }
    };

    const releaseAllKeys = (): void => {
      for (const k of keys) {
        k.physicallyHeld = false;
        if (k.holdTimer <= 0) {
          k.targetY = 0;
        }
      }
    };

    const applyPose = (): void => {
      pivot.rotation.y = yaw;
      pivot.rotation.x = pitch;
    };

    const renderOnce = (): void => {
      if (disposed) return;
      redrawLcdIfDirty();
      applyPose();
      renderer.render(scene, camera);
    };

    const stopLoop = (): void => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const stepPhysics = (dt: number, now: number): void => {
      // Smooth orbit tilt interpolation
      yaw += (targetYaw - yaw) * Math.min(1, dt * 11);
      pitch += (targetPitch - pitch) * Math.min(1, dt * 11);

      // Gentle breathing vermilion cue on Tab key when ghost text is ready
      const tabPulse = ghostText ? 0.16 + Math.sin(now * 0.0042) * 0.09 : 0;

      // Sub-step spring-damper twice for unconditional stability
      const subDt = dt * 0.5;
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];

        if (k.holdTimer > 0) {
          k.holdTimer -= dt;
          if (k.holdTimer <= 0 && !k.physicallyHeld) {
            k.targetY = 0;
          }
        }

        const isMoving =
          Math.abs(k.y - k.targetY) > 0.00008 || Math.abs(k.vy) > 0.0005;
        if (isMoving) {
          for (let s = 0; s < 2; s++) {
            const acc = -SPRING_K * (k.y - k.targetY) - SPRING_C * k.vy;
            k.vy += acc * subDt;
            k.y += k.vy * subDt;
          }
          // Clamp mechanical bottom-out travel
          if (k.y < -KEY_TRAVEL * 1.2) {
            k.y = -KEY_TRAVEL * 1.2;
            k.vy *= -0.15;
          }
          k.group.position.y = k.restY + k.y;
        } else if (k.y !== k.targetY) {
          k.y = k.targetY;
          k.vy = 0;
          k.group.position.y = k.restY + k.y;
        }

        // Decay vermilion press glow
        if (k.glow > 0.004) {
          k.glow *= Math.exp(-dt * 6.8);
        } else {
          k.glow = 0;
        }

        const hoverBoost = i === hoveredKeyIndex ? 0.14 : 0;
        const tabCue = i === tabKeyIdx ? tabPulse : 0;
        const effectiveGlow = Math.max(k.glow, hoverBoost, tabCue);

        if (effectiveGlow > 0.01) {
          if (!k.isUsingActiveMat) {
            k.bodyMesh.material = k.activeMat;
            k.isUsingActiveMat = true;
          }
          k.activeMat.emissive.setRGB(
            effectiveGlow * 1.0,
            effectiveGlow * 0.267,
            effectiveGlow * 0.02,
          );
          k.activeMat.emissiveIntensity = 0.85;
        } else if (k.isUsingActiveMat) {
          k.bodyMesh.material = keycapRestMat;
          k.isUsingActiveMat = false;
        }
      }
    };

    const animate = (now: number): void => {
      rafId = 0;
      if (disposed || !visible || isReduced) return;

      const dt = Math.min(0.033, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Caret blink every 530ms — marks screenDirty ONLY on toggle (zero per-frame waste!)
      if (now - lastCaretToggle >= 530) {
        caretVisible = !caretVisible;
        lastCaretToggle = now;
        screenDirty = true;
      }

      stepPhysics(dt, now);
      redrawLcdIfDirty();
      applyPose();
      renderer.render(scene, camera);

      if (visible && !disposed) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const startLoop = (): void => {
      if (disposed || isReduced || !visible || rafId !== 0) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(animate);
    };

    /* ---------------------------------------------------------------------- */
    /*  Raycast 3D Keycap Click + Subtle Camera Orbit Drag                    */
    /* ---------------------------------------------------------------------- */

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const hitTestKeycap = (clientX: number, clientY: number): number => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return -1;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(keyHitMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.keyIndex;
        return typeof idx === 'number' ? idx : -1;
      }
      return -1;
    };

    let pointerDown = false;
    let didDrag = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let pressedKeyIndex = -1;

    canvas.style.touchAction = 'none';

    const onPointerDown = (e: PointerEvent): void => {
      if (e.button !== 0) return;
      audio.unlock();
      plate.focus({ preventScroll: true });

      pointerDown = true;
      didDrag = false;
      downX = e.clientX;
      downY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;

      pressedKeyIndex = hitTestKeycap(e.clientX, e.clientY);
      if (pressedKeyIndex >= 0) {
        triggerKey(pressedKeyIndex, { hold: true });
      }

      canvas.setPointerCapture(e.pointerId);
      startLoop();
      e.stopPropagation();
    };

    const onPointerMove = (e: PointerEvent): void => {
      if (!pointerDown) {
        const hit = hitTestKeycap(e.clientX, e.clientY);
        if (hit !== hoveredKeyIndex) {
          hoveredKeyIndex = hit;
          canvas.style.cursor = hit >= 0 ? 'pointer' : 'grab';
        }
        return;
      }

      const totalDist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (!didDrag && totalDist > 6) {
        didDrag = true;
        canvas.style.cursor = 'grabbing';
        if (pressedKeyIndex >= 0) {
          releaseKey(pressedKeyIndex);
          pressedKeyIndex = -1;
        }
      }

      if (didDrag) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        targetYaw = Math.max(-0.82, Math.min(0.82, targetYaw + dx * 0.0085));
        targetPitch = Math.max(-0.34, Math.min(0.36, targetPitch + dy * 0.0065));
        if (isReduced) {
          yaw = targetYaw;
          pitch = targetPitch;
          renderOnce();
        }
      }

      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerUp = (): void => {
      if (!pointerDown) return;
      pointerDown = false;

      if (!didDrag && pressedKeyIndex >= 0) {
        const idx = pressedKeyIndex;
        releaseKey(idx);
        applyKeyInput(idx);
      } else if (pressedKeyIndex >= 0) {
        releaseKey(pressedKeyIndex);
      }
      pressedKeyIndex = -1;
      didDrag = false;
      canvas.style.cursor = hoveredKeyIndex >= 0 ? 'pointer' : 'grab';
    };

    const onPointerLeave = (): void => {
      hoveredKeyIndex = -1;
      if (!pointerDown) {
        canvas.style.cursor = 'grab';
      }
    };

    const onDblClick = (e: MouseEvent): void => {
      // Only reset camera on double-click outside keys (or anywhere on chassis)
      const hit = hitTestKeycap(e.clientX, e.clientY);
      if (hit >= 0) return;
      targetYaw = DEFAULT_YAW;
      targetPitch = DEFAULT_PITCH;
      if (isReduced) {
        yaw = DEFAULT_YAW;
        pitch = DEFAULT_PITCH;
        renderOnce();
      } else {
        startLoop();
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('dblclick', onDblClick);

    const resize = (): void => {
      if (disposed) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      renderer.setSize(rect.width, rect.height, false);
      updateCameraProjection(rect.width / rect.height);
      renderOnce();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Expose live hooks to outer plate/keyboard handlers
    mountedActions = {
      triggerKey,
      releaseKey,
      releaseAllKeys,
      markScreenDirty() {
        screenDirty = true;
        caretVisible = true;
        lastCaretToggle = performance.now();
        if (isReduced) {
          renderOnce();
        }
      },
      wakeLoop: startLoop,
      resetView() {
        if (isReduced) {
          renderOnce();
        } else {
          startLoop();
        }
      },
      getSortedAlphaKeys: () => sortedAlphaKeys,
      sortLeftToRight: (indices: number[]) =>
        [...indices].sort((a, b) => (keys[a]?.xPos ?? 0) - (keys[b]?.xPos ?? 0)),
    };

    // Initial LCD draw & crisp frame
    redrawLcdIfDirty();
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
        stopLoop();
        ro.disconnect();
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', onPointerUp);
        canvas.removeEventListener('pointercancel', onPointerUp);
        canvas.removeEventListener('pointerleave', onPointerLeave);
        canvas.removeEventListener('dblclick', onDblClick);
        mountedActions = null;

        // Dispose all per-key active highlight materials explicitly (some aren't attached to a mesh at dispose time)
        for (const k of keys) {
          k.activeMat.dispose();
        }
        keycapRestMat.dispose();
        legendMat.dispose();
        legendAtlas.dispose();
        lcdTexture.dispose();
        aluBump.dispose();
        aluRough.dispose();
        speakerTex.dispose();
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
    id: 'wordtail-macbook-3d',
    container: plate,
    getCanvas: () => plate.querySelector<HTMLCanvasElement>('#wordtail-3d-canvas'),
    mount: mountMacBookScene,
  });
}
