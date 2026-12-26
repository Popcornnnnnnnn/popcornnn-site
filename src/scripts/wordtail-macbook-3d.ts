/**
 * WordTail — Modern Apple Silicon MacBook Pro 16" (M3, 2024) Draco GLB Specimen (Plate 06)
 * - Model: "macbook pro M3 16 inch 2024" by jackbaeten (CC-BY-4.0, Sketchfab), Draco GLB (613 KB)
 * - Modern flat CNC Silver Aluminum unibody slab, NO Touch Bar, black anodized keyboard well,
 *   laser-drilled speaker grilles, massive Force Touch trackpad, and 16" Liquid Retina XDR notch display
 * - Live 1280×800 Retina LCD CanvasTexture (`toneMapped: false`) mapped directly onto the GLB screen
 *   mesh (`Object_123` / `sfCQkHOWyrsLmor`) with modern macOS camera-notch menu bar framing
 * - Static GLB keycaps (`Object_58` / `WnHKXHhScfUbJQi`) hidden cleanly and replaced with 78 individual
 *   3D chamfered MacBook Pro keycaps (full-height Esc + F1–F12 + Touch ID top row + 64 ANSI keys)
 *   seated flush inside the black anodized well with crisp 2048×1024 etched legends & independent
 *   per-key spring-damper physics (`y'' = -k*(y-target) - c*v`)
 * - Dual input: raycast pointer click on ANY 3D keycap + real physical keyboard keydown/keyup
 * - Tab commits ghost completion with left-to-right 3D keycap wave ripple & 1.5s bilingual cycle
 * - Subtle synthesized Web Audio aluminum scissor/thock click (±8% jitter, silent until interaction)
 * - Full 360° free drag inertia inspection + shortest-path Reset (`dblclick` / `[data-wordtail-reset]`)
 * - Managed by ContextSlotManager (strictly ≤ 2 active WebGL contexts site-wide)
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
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

/* -------------------------------------------------------------------------- */
/*  78-Key Modern Apple Silicon MacBook Pro 6-Row ANSI Layout (15.0u / row)   */
/* -------------------------------------------------------------------------- */

interface KeyDef {
  code: string;
  label: string;
  shiftLabel?: string;
  char?: string;
  shiftChar?: string;
  width: number; // in ANSI key units (each row sums to 15.0u)
  row: number;
  kind:
    | 'fnkey'
    | 'touchid'
    | 'char'
    | 'tab'
    | 'backspace'
    | 'enter'
    | 'space'
    | 'caps'
    | 'shift'
    | 'mod'
    | 'arrow';
  align?: 'center' | 'left' | 'right';
}

const KEY_ROWS: readonly (readonly Omit<KeyDef, 'row'>[])[] = [
  // Row 0: Full-height physical Function Row (NO Touch Bar! 14 keys = 15.0u)
  [
    { code: 'Escape', label: 'esc', width: 1.5, kind: 'fnkey', align: 'left' },
    { code: 'F1', label: 'F1', width: 1.0, kind: 'fnkey' },
    { code: 'F2', label: 'F2', width: 1.0, kind: 'fnkey' },
    { code: 'F3', label: 'F3', width: 1.0, kind: 'fnkey' },
    { code: 'F4', label: 'F4', width: 1.0, kind: 'fnkey' },
    { code: 'F5', label: 'F5', width: 1.0, kind: 'fnkey' },
    { code: 'F6', label: 'F6', width: 1.0, kind: 'fnkey' },
    { code: 'F7', label: 'F7', width: 1.0, kind: 'fnkey' },
    { code: 'F8', label: 'F8', width: 1.0, kind: 'fnkey' },
    { code: 'F9', label: 'F9', width: 1.0, kind: 'fnkey' },
    { code: 'F10', label: 'F10', width: 1.0, kind: 'fnkey' },
    { code: 'F11', label: 'F11', width: 1.0, kind: 'fnkey' },
    { code: 'F12', label: 'F12', width: 1.0, kind: 'fnkey' },
    { code: 'TouchID', label: '○', width: 1.5, kind: 'touchid' },
  ],
  // Row 1: Number row (14 keys = 15.0u)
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
  // Row 2: QWERTY row (14 keys = 15.0u)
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
  // Row 3: ASDF row (13 keys = 15.0u)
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
  // Row 4: ZXCV row (12 keys = 15.0u)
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
  // Row 5: Bottom modifier + arrow row (11 keys = 15.0u)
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
CHAR_TO_KEY_INDEX.set(' ', CODE_TO_KEY_INDEX.get('Space') ?? 71);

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
/*  Studio Contact Shadow & 78-Key Laser-Etched Legend Atlas (16×8, 2048×1024)*/
/* -------------------------------------------------------------------------- */

function createMacBookContactShadow(): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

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

  drawSoftRect(72, 98, w - 144, h - 190, 36, 48, 'rgba(10, 10, 12, 0.16)');
  drawSoftRect(98, 124, w - 196, h - 240, 24, 16, 'rgba(10, 10, 12, 0.25)');

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const ATLAS_COLS = 16;
const ATLAS_ROWS = 8;

/**
 * Generates a crisp 16×8 power-of-two (2048×1024, 128px square cells) etched legend atlas for all
 * 78 keys (including full-height Esc, F1–F12, and concave Touch ID sensor ring).
 */
function createKeycapLegendAtlas(): THREE.CanvasTexture {
  const cell = 128;
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_COLS * cell; // 2048
  canvas.height = ATLAS_ROWS * cell; // 1024
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ALL_KEYS.forEach((key, index) => {
    const col = index % ATLAS_COLS;
    const row = Math.floor(index / ATLAS_COLS);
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

    ctx.translate(cx, cy);
    ctx.scale(1 / aspectCap, 1);
    ctx.textBaseline = 'middle';

    if (key.kind === 'touchid') {
      // Iconic MacBook Pro circular concave Touch ID sensor ring
      ctx.strokeStyle = 'rgba(215, 220, 228, 0.52)';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(14, 15, 18, 0.72)';
      ctx.beginPath();
      ctx.arc(0, 0, 31, 0, Math.PI * 2);
      ctx.fill();
    } else if (key.kind === 'fnkey') {
      ctx.font = '500 28px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
      ctx.fillStyle = 'rgba(232, 235, 240, 0.84)';
      if (key.align === 'left') {
        ctx.textAlign = 'left';
        ctx.fillText(key.label, -cell * 0.42 * aspectCap + 10, 4);
      } else {
        ctx.textAlign = 'center';
        ctx.fillText(key.label, 0, 4);
      }
    } else if (key.kind === 'tab') {
      ctx.font = '600 32px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(244, 245, 248, 0.94)';
      ctx.fillText('Tab', -cell * 0.42 * aspectCap + 8, 2);
      ctx.fillStyle = '#ff541a';
      ctx.textAlign = 'right';
      ctx.fillText('⇥', cell * 0.42 * aspectCap - 8, 2);
    } else if (key.kind === 'enter') {
      ctx.font = '500 28px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(236, 238, 242, 0.88)';
      ctx.fillText('return', cell * 0.42 * aspectCap - 10, 4);
    } else if (key.kind === 'caps') {
      ctx.font = '500 28px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(232, 234, 238, 0.84)';
      ctx.fillText('caps', -cell * 0.42 * aspectCap + 10, 4);
    } else if (key.kind === 'backspace') {
      ctx.font = '500 36px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(232, 234, 238, 0.88)';
      ctx.fillText('⌫', cell * 0.42 * aspectCap - 10, 2);
    } else if (key.kind === 'shift') {
      ctx.font = '500 36px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
      ctx.textAlign = key.align === 'right' ? 'right' : 'left';
      ctx.fillStyle = 'rgba(232, 234, 238, 0.86)';
      const edgeX =
        key.align === 'right'
          ? cell * 0.42 * aspectCap - 12
          : -cell * 0.42 * aspectCap + 12;
      ctx.fillText('⇧', edgeX, 2);
    } else if (key.kind === 'mod') {
      ctx.font = '500 32px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(225, 228, 234, 0.82)';
      ctx.fillText(key.label, 0, 2);
    } else if (key.kind === 'arrow') {
      ctx.font = '500 24px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(225, 228, 234, 0.8)';
      ctx.fillText(key.label, 0, 2);
    } else if (key.shiftLabel) {
      ctx.textAlign = 'center';
      ctx.font = '500 26px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
      ctx.fillStyle = 'rgba(205, 210, 218, 0.68)';
      ctx.fillText(key.shiftLabel, 0, -24);
      ctx.font = '500 36px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
      ctx.fillStyle = 'rgba(244, 245, 248, 0.94)';
      ctx.fillText(key.label, 0, 22);
    } else {
      ctx.textAlign = 'center';
      ctx.font = '500 44px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
      ctx.fillStyle = 'rgba(246, 247, 250, 0.95)';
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
/*  Live 1280×800 macOS Writing Window LCD Screen Renderer (Notch-Framed!)    */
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

  // Subtle architectural grid lines
  ctx.strokeStyle = 'rgba(10, 10, 10, 0.032)';
  ctx.lineWidth = 1;
  for (let x = 64; x < W; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 44);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 108; y < H; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // 2) Modern Apple Silicon macOS Menu Bar + Centered Camera Notch
  const barH = 44;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.fillRect(0, 0, W, barH);
  ctx.fillStyle = 'rgba(10, 10, 10, 0.09)';
  ctx.fillRect(0, barH - 1, W, 1);

  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0a0a0a';
  ctx.font = '700 20px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
  ctx.fillText('', 26, barH * 0.5);

  ctx.font = '600 17px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
  ctx.fillText('WordTail', 60, barH * 0.5);

  ctx.fillStyle = '#525252';
  ctx.font = '400 16px -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif';
  const menus =
    state.locale === 'zh' ? ['文件', '编辑', '补全', '词典'] : ['File', 'Edit', 'Complete', 'Dictionary'];
  let mx = 156;
  for (const m of menus) {
    ctx.fillText(m, mx, barH * 0.5);
    mx += ctx.measureText(m).width + 24;
  }

  // Iconic Apple Silicon MacBook Pro Display Notch centered cleanly in the menu bar
  const notchW = 190;
  const notchH = 44;
  const notchX = (W - notchW) * 0.5;
  ctx.fillStyle = '#090a0c';
  ctx.beginPath();
  ctx.roundRect(notchX, 0, notchW, notchH, [0, 0, 13, 13]);
  ctx.fill();

  // Subtle 1080p FaceTime camera lens glint inside notch
  ctx.fillStyle = '#151c26';
  ctx.beginPath();
  ctx.arc(W * 0.5, 22, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f4562';
  ctx.beginPath();
  ctx.arc(W * 0.5 - 1.5, 20.5, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0a0a0a';
  ctx.font = '500 15px "JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(state.capsLock ? 'CAPS · 09:41' : '09:41', W - 26, barH * 0.5);

  ctx.fillStyle = '#ff4400';
  ctx.beginPath();
  ctx.arc(W - (state.capsLock ? 154 : 96), barH * 0.5, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'left';

  // 3) Minimalist macOS Writing Window
  const winX = 64;
  const winY = 74;
  const winW = W - 128;
  const winH = H - 114;

  ctx.save();
  ctx.shadowColor = 'rgba(10, 10, 12, 0.14)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(winX, winY, winW, winH, 18);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(10, 10, 10, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(winX, winY, winW, winH, 18);
  ctx.stroke();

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
  ctx.fillStyle = '#484848';
  ctx.font = '500 17px -apple-system, BlinkMacSystemFont, "Inter Variable", "PingFang SC", sans-serif';
  ctx.fillText(
    state.locale === 'zh' ? '随笔 — WordTail.md' : 'Draft — WordTail.md',
    winX + 114,
    tlY,
  );

  // High-contrast status pill: "3 MS · ZERO LLM · TAB ⇥"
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
  const startY = winY + tbH + 64;

  ctx.fillStyle = '#666666';
  ctx.font = '600 15px "JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(
    state.locale === 'zh' ? '行内幽灵补全 · 本地词库实时匹配' : 'INLINE GHOST AUTOCOMPLETE · LOCAL TRIE ENGINE',
    textX,
    startY,
  );

  ctx.fillStyle = '#ff4400';
  ctx.fillRect(textX, startY + 22, 44, 3.5);

  const fontSize = state.locale === 'zh' ? 45 : 46;
  const lineH = 68;
  const bodyFont = `500 ${fontSize}px -apple-system, BlinkMacSystemFont, "Inter Variable", "PingFang SC", "Hiragino Sans GB", sans-serif`;
  ctx.font = bodyFont;
  ctx.textBaseline = 'alphabetic';

  const bodyTopY = startY + 94;
  const maxLines = 4;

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

  if (state.commitFlash) {
    ctx.fillStyle = 'rgba(255, 68, 0, 0.09)';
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

  lines.forEach((line, lIdx) => {
    const ly = bodyTopY + lIdx * lineH;
    for (const run of line) {
      ctx.fillStyle = run.kind === 'prefix' ? '#0a0a0a' : 'rgba(10, 10, 10, 0.46)';
      ctx.fillText(run.text, textX + run.x, ly);
    }
  });

  if (state.caretVisible) {
    const cy = bodyTopY + caretLine * lineH;
    ctx.fillStyle = '#ff4400';
    ctx.beginPath();
    ctx.roundRect(textX + caretX + 1, cy - fontSize * 0.84, 4, fontSize * 1.06, 2);
    ctx.fill();
  }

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
    ctx.fillStyle = 'rgba(255, 68, 0, 0.12)';
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, ch, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 68, 0, 0.55)';
    ctx.lineWidth = 1.4;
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
  ctx.fillStyle = '#686868';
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
/*  GLB Material Tuning (MacBook Pro M3 16" Space Silver Studio Finish)       */
/* -------------------------------------------------------------------------- */

const SILVER_UNIBODY_MATS = new Set(['lmwqsejxpsebdlk', 'crqixvlpahjzhjc', 'lpqxzqhagceszdu']);
const TRACKPAD_MATS = new Set(['iydjfxmhelnmtbd', 'yywbgwvcyzvooaa']);
const KEYBOARD_WELL_MATS = new Set(['ejobpwhgfzvfaoz']);
const STATIC_KEYCAPS_MATS = new Set(['wnhkxhhscfubjqi']);
const SCREEN_MATS = new Set(['sfcqkhowyrslmor']);

function configureMacBookM3Scene(root: THREE.Object3D, lcdMat: THREE.MeshBasicMaterial): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;

    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const firstMatName = (mats[0]?.name || '').toLowerCase();

    // 1) Hide the static untextured keycaps mesh (`Object_58` / `WnHKXHhScfUbJQi`)
    //    so our 78 interactive spring-physics keycaps seat cleanly with zero z-fighting!
    if (mesh.name === 'Object_58' || STATIC_KEYCAPS_MATS.has(firstMatName)) {
      mesh.visible = false;
      return;
    }

    // 2) Bind our live high-contrast Retina LCD CanvasTexture (`toneMapped: false`)
    //    directly onto the real M3 16" display mesh (`Object_123` / `sfCQkHOWyrsLmor`)
    if (mesh.name === 'Object_123' || SCREEN_MATS.has(firstMatName)) {
      mesh.material = lcdMat;
      return;
    }

    // 3) Tune Space Silver CNC aluminum, Force Touch trackpad & black anodized keyboard well
    for (const mat of mats) {
      const std = mat as THREE.MeshStandardMaterial;
      if (!std || !std.isMeshStandardMaterial) continue;
      const name = (std.name || '').toLowerCase();

      if (SILVER_UNIBODY_MATS.has(name)) {
        std.color.setHex(0xd6dae0);
        std.metalness = 0.9;
        std.roughness = 0.27;
        std.envMapIntensity = 1.15;
        std.needsUpdate = true;
      } else if (TRACKPAD_MATS.has(name)) {
        std.color.setHex(0xc8ced6);
        std.metalness = 0.76;
        std.roughness = 0.2;
        std.envMapIntensity = 1.1;
        std.needsUpdate = true;
      } else if (KEYBOARD_WELL_MATS.has(name)) {
        // Iconic M-series deep black anodized recessed keyboard well
        std.color.setHex(0x0c0d10);
        std.metalness = 0.24;
        std.roughness = 0.65;
        std.envMapIntensity = 0.75;
        std.needsUpdate = true;
      } else if (name === 'ndsmuudkliqgfdu') {
        std.metalness = 0.68;
        std.roughness = 0.36;
        std.envMapIntensity = 1.05;
        std.needsUpdate = true;
      } else {
        std.envMapIntensity = 0.95;
        std.needsUpdate = true;
      }
    }
  });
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

  const isReduced =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches || isAnimationFrozen();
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

  // Default 3/4 elevated studio inspection pose with smooth 360° flick inertia
  const DEFAULT_YAW = 0.2;
  const DEFAULT_PITCH = 0.0;
  let targetYaw = DEFAULT_YAW;
  let targetPitch = DEFAULT_PITCH;
  let yaw = DEFAULT_YAW;
  let pitch = DEFAULT_PITCH;
  let velYaw = 0;
  let velPitch = 0;

  const audio = new TactileKeyAudio();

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
      statusEl.textContent = locale === 'zh' ? '点击键盘或直接打字' : 'Click keys or type live';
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

    const tabIdx = CODE_TO_KEY_INDEX.get('Tab') ?? 28;
    if (playAudio) audio.playClick({ wide: true, volume: 0.95 });
    mountedActions?.triggerKey(tabIdx, { volume: 0 });

    if (!ghostText) {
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

    // Left-to-right wave ripple across the completed word's 3D keys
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

    if (keyIndices.length < 4 && mountedActions) {
      const sorted = mountedActions.getSortedAlphaKeys();
      const step = Math.max(1, Math.floor(sorted.length / 12));
      for (let i = 0; i < sorted.length && keyIndices.length < 12; i += step) {
        keyIndices.push(sorted[i]);
      }
    }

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

    if (def.kind === 'fnkey' && def.code === 'Escape') {
      // Pressing Esc cleanly dismisses ghost suggestion (authentic WordTail behavior!)
      if (ghostText) {
        ghostText = '';
        mountedActions?.markScreenDirty();
      }
      return;
    }

    if (
      def.kind === 'fnkey' ||
      def.kind === 'touchid' ||
      def.kind === 'shift' ||
      def.kind === 'mod' ||
      def.kind === 'arrow'
    ) {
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
        if (ghostText.startsWith(' ')) {
          ghostText = ghostText.slice(1);
        }
        mountedActions?.markScreenDirty();
      }
      return;
    }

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

  const triggerResetView = (): void => {
    velYaw = 0;
    velPitch = 0;
    const turns = Math.round((yaw - DEFAULT_YAW) / (Math.PI * 2));
    targetYaw = DEFAULT_YAW + turns * Math.PI * 2;
    targetPitch = DEFAULT_PITCH;
    if (isReduced) {
      yaw = targetYaw;
      pitch = targetPitch;
    }
    mountedActions?.resetView();
  };

  tabBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    audio.unlock();
    plate.focus({ preventScroll: true });
    commitGhostCompletion(true);
  });

  resetBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    triggerResetView();
  });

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
      if (
        e.key === ' ' ||
        e.key === 'Backspace' ||
        e.key === 'Enter' ||
        e.key === 'Escape' ||
        e.key.startsWith('Arrow')
      ) {
        e.preventDefault();
      }
      e.stopPropagation();
      mountedActions?.triggerKey(mappedIdx, { hold: true });
      const printable = e.key.length === 1 ? e.key : undefined;
      applyKeyInput(mappedIdx, { charOverride: printable, fromPhysical: true });
    } else if (e.key.length === 1 && !e.isComposing) {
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
    const renderer = createStudioRenderer(canvas, 1.06);
    if (!renderer) return null;

    let disposed = false;
    let visible = false;
    let rafId = 0;
    const shouldDraw = createStudioDrawClock();
    let lastTime = performance.now();
    let caretVisible = true;
    let lastCaretToggle = performance.now();
    let screenDirty = true;
    let hoveredKeyIndex = -1;
    let renderedHoverIndex = -1;

    // Scene & Pure Neutral Daylight Studio Softbox IBL
    const scene = new THREE.Scene();
    const envTex = createRoomEnvTexture(renderer);
    scene.environment = envTex;
    scene.environmentIntensity = 0.94;

    const camera = new THREE.PerspectiveCamera(30, 1.31, 0.1, 40);
    const updateCameraProjection = (aspect: number): void => {
      const safeAspect = Math.max(0.58, aspect);
      const baseDist = 7.85;
      const dist = safeAspect < 1.24 ? baseDist * (1.24 / safeAspect) : baseDist;
      const elev = 0.41; // ~23.5° elevated 3/4 studio angle
      camera.position.set(0, dist * Math.sin(elev), dist * Math.cos(elev));
      camera.lookAt(0, 0.02, 0);
      camera.aspect = safeAspect;
      camera.updateProjectionMatrix();
    };
    updateCameraProjection(1.31);

    // 3-Point Neutral Architectural Softbox Lights (front & rear aluminum gleam on 360° spin)
    const keyLight = new THREE.DirectionalLight(0xfffdf8, 1.85);
    keyLight.position.set(3.8, 6.2, 4.6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf3f5f9, 0.95);
    fillLight.position.set(-4.4, 3.0, 3.4);
    scene.add(fillLight);

    const rearRimLight = new THREE.DirectionalLight(0xffffff, 1.4);
    rearRimLight.position.set(-2.4, 4.2, -5.2);
    scene.add(rearRimLight);

    // Root Orbit Pivot (lifted slightly so front aluminum corner & floor shadow clear bottom chrome)
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.14, 0);
    scene.add(pivot);

    // Baked Soft Studio Floor Contact Shadow (seated beneath GLB base once loaded)
    const shadowTex = createMacBookContactShadow();
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.25, 3.2), shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -0.92, 0.08);
    pivot.add(shadowPlane);

    // Live 1280×800 Retina LCD CanvasTexture (`toneMapped: false`, dirty-flagged redraw only!)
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

    const keycapRestMat = new THREE.MeshStandardMaterial({
      color: 0x191a1e,
      metalness: 0.14,
      roughness: 0.42,
      envMapIntensity: 0.85,
    });

    const legendAtlas = createKeycapLegendAtlas();
    const legendMat = new THREE.MeshBasicMaterial({
      map: legendAtlas,
      transparent: true,
      depthWrite: false,
    });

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

    // Per-key runtime arrays (populated once M3 GLB mounts)
    const keys: KeyCapRuntime[] = [];
    const keyHitMeshes: THREE.Mesh[] = [];
    let sortedAlphaKeys: number[] = [];
    const tabKeyIdx = CODE_TO_KEY_INDEX.get('Tab') ?? 28;

    // Spring-damper physical constants in M3 GLB cm coordinates (~35.48cm wide chassis)
    const KEY_TRAVEL = 0.14; // ~1.4mm physical travel in cm units
    const SPRING_K = 540;
    const SPRING_C = 28;

    const buildInteractiveKeyboardM3 = (parent: THREE.Object3D): void => {
      // Exact millimeter pocket of hidden `Object_58` inside macbook-pro.glb (cm space):
      // X: [-13.621, +13.615] (W=27.236), Z: [-9.610, +1.228] (D=10.838, center -4.191),
      // black anodized well floor Y=+0.245..+0.339, original keycap top Y=+0.349
      const innerW = 27.18;
      const innerD = 10.78;
      const centerZ = -4.19;
      const unitW = innerW / 15.0; // ~1.812 cm
      const rowStepZ = innerD / 6.0; // ~1.797 cm (6 full-height rows!)
      const keyGap = 0.22;
      const keyH = 0.17;
      const keyRestY = 0.345; // Top sits at +0.43cm, proud of well floor (+0.339) by ~0.9mm

      const geoCache = new Map<string, RoundedBoxGeometry>();
      const getKeyGeo = (w: number, d: number): RoundedBoxGeometry => {
        const cacheKey = `${w.toFixed(3)}x${d.toFixed(3)}`;
        let geo = geoCache.get(cacheKey);
        if (!geo) {
          geo = new RoundedBoxGeometry(w, keyH, d, 2, 0.055);
          geoCache.set(cacheKey, geo);
        }
        return geo;
      };

      const keyGroupRoot = new THREE.Group();
      parent.add(keyGroupRoot);

      const cellU = 1 / ATLAS_COLS;
      const cellV = 1 / ATLAS_ROWS;
      const uvPadU = 0.002;
      const uvPadV = 0.004;

      let flatIdx = 0;
      KEY_ROWS.forEach((rowDefs, rowIdx) => {
        let cursorU = 0;
        const zPos = centerZ - innerD * 0.5 + (rowIdx + 0.5) * rowStepZ;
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

          if (def.label) {
            const aspectCap = def.width > 1.1 ? Math.min(def.width, 2.2) : 1.0;
            const quadH = keyD * 0.84;
            const quadW = Math.min(keyW * 0.9, quadH * aspectCap);

            const lGeo = new THREE.PlaneGeometry(quadW, quadH);
            const col = flatIdx % ATLAS_COLS;
            const row = Math.floor(flatIdx / ATLAS_COLS);
            const u0 = col * cellU + uvPadU;
            const u1 = (col + 1) * cellU - uvPadU;
            const v1 = 1 - row * cellV - uvPadV;
            const v0 = 1 - (row + 1) * cellV + uvPadV;

            const uvAttr = lGeo.attributes.uv as THREE.BufferAttribute;
            uvAttr.setXY(0, u0, v1);
            uvAttr.setXY(1, u1, v1);
            uvAttr.setXY(2, u0, v0);
            uvAttr.setXY(3, u1, v0);
            uvAttr.needsUpdate = true;

            const legendMesh = new THREE.Mesh(lGeo, legendMat);
            legendMesh.rotation.x = -Math.PI / 2;
            legendMesh.position.y = keyH * 0.5 + 0.008;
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

      sortedAlphaKeys = keys
        .map((k, idx) => ({ idx, x: k.xPos, kind: k.def.kind }))
        .filter((k) => k.kind === 'char')
        .sort((a, b) => a.x - b.x)
        .map((k) => k.idx);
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

    const triggerKey = (
      idx: number,
      options?: { hold?: boolean; volume?: number; fromWave?: boolean },
    ): void => {
      const k = keys[idx];
      if (!k) return;
      k.targetY = -KEY_TRAVEL;
      k.vy -= options?.fromWave ? 2.4 : 3.2;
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

    let pointerDown = false;
    let didDrag = false;

    const stepPhysics = (dt: number, now: number): void => {
      if (!didDrag) {
        if (Math.abs(velYaw) > 0.0003 || Math.abs(velPitch) > 0.0003) {
          targetYaw += velYaw;
          targetPitch = Math.max(-0.55, Math.min(0.62, targetPitch + velPitch));
          velYaw *= 0.93;
          velPitch *= 0.89;
        }
      }

      const lerpAlpha = Math.min(1, dt * (didDrag ? 18 : 10));
      yaw += (targetYaw - yaw) * lerpAlpha;
      pitch += (targetPitch - pitch) * lerpAlpha;

      const tabPulse = ghostText ? 0.16 + Math.sin(now * 0.0042) * 0.09 : 0;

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
          Math.abs(k.y - k.targetY) > 0.0005 || Math.abs(k.vy) > 0.003;
        if (isMoving) {
          for (let s = 0; s < 2; s++) {
            const acc = -SPRING_K * (k.y - k.targetY) - SPRING_C * k.vy;
            k.vy += acc * subDt;
            k.y += k.vy * subDt;
          }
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

        if (k.glow > 0.004) {
          k.glow *= Math.exp(-dt * 6.8);
        } else {
          k.glow = 0;
        }

        const hoverBoost = i === hoveredKeyIndex ? 0.16 : 0;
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

      if (now - lastCaretToggle >= 530) {
        caretVisible = !caretVisible;
        lastCaretToggle = now;
        screenDirty = true;
      }

      stepPhysics(dt, now);
      const active = pointerDown || screenDirty || hoveredKeyIndex !== renderedHoverIndex ||
        Math.abs(targetYaw - yaw) > 0.001 ||
        Math.abs(targetPitch - pitch) > 0.001 || keys.some(k => k.glow || k.physicallyHeld);
      if (shouldDraw(now, active)) {
        renderOnce();
        renderedHoverIndex = hoveredKeyIndex;
      }

      if (visible && !disposed) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const startLoop = (): void => {
      if (disposed || isReduced || !visible || rafId !== 0) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(animate);
    };

    // Load the modern Apple Silicon MacBook Pro 16" (M3, 2024) Draco GLB (NO Touch Bar!)
    const loader = new GLTFLoader();
    loader.setDRACOLoader(getSharedDracoLoader());
    loader.load(
      '/models/macbook-pro.glb',
      (gltf) => {
        if (disposed) {
          disposeThreeObject(gltf.scene);
          return;
        }

        const root = gltf.scene;
        configureMacBookM3Scene(root, lcdMat);
        buildInteractiveKeyboardM3(root);

        // Normalize real 16" M3 MacBook Pro GLB to crisp studio scale & center inside pivot
        root.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const targetWidth = 3.04;
        const scale = targetWidth / (size.x || 1);

        root.scale.setScalar(scale);
        root.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

        // Seat soft studio floor contact shadow cleanly beneath the flat unibody base
        const baseBottomY = (box.min.y - center.y) * scale;
        shadowPlane.position.set(0, baseBottomY - 0.025, 0.22);

        pivot.add(root);
        plate.dataset.modelLoaded = 'true';
        screenDirty = true;
        renderOnce();
        if (visible && !isReduced) {
          startLoop();
        }
      },
      undefined,
      () => {
        plate.dataset.modelLoaded = 'error';
        /* graceful silent fallback if model fails */
      },
    );

    /* ---------------------------------------------------------------------- */
    /*  Raycast 3D Keycap Click + Full 360° Free Inertia Drag                 */
    /* ---------------------------------------------------------------------- */

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const hitTestKeycap = (clientX: number, clientY: number): number => {
      if (!keyHitMeshes.length) return -1;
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
      velYaw = 0;
      velPitch = 0;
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
        const stepYaw = dx * 0.011;
        const stepPitch = dy * 0.008;
        targetYaw += stepYaw;
        targetPitch = Math.max(-0.55, Math.min(0.62, targetPitch + stepPitch));
        velYaw = stepYaw * 0.65;
        velPitch = stepPitch * 0.48;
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
      const hit = hitTestKeycap(e.clientX, e.clientY);
      if (hit >= 0) return;
      triggerResetView();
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

        for (const k of keys) {
          k.activeMat.dispose();
        }
        keycapRestMat.dispose();
        legendMat.dispose();
        legendAtlas.dispose();
        lcdMat.dispose();
        lcdTexture.dispose();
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
