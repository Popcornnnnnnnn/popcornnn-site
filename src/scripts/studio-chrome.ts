type SfxCue = 'tick' | 'click' | 'whoosh' | 'success';

interface SoundEngine {
  toggle: () => boolean;
  setEnabled: (next: boolean) => void;
  play: (cue: SfxCue) => void;
}

interface ToastOptions {
  message: string;
  variant: string;
  duration: number;
}

let booted = false;

function reducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function eventField(detail: unknown, key: string): string {
  if (typeof detail === 'string') return detail;
  if (detail && typeof detail === 'object') {
    const value = (detail as Record<string, unknown>)[key];
    if (typeof value === 'string') return value;
  }
  return '';
}

function readCue(detail: unknown): SfxCue | null {
  const cue = eventField(detail, 'cue');
  if (cue === 'tick' || cue === 'click' || cue === 'whoosh' || cue === 'success') {
    return cue;
  }
  return null;
}

function createSoundEngine(onChange: (on: boolean) => void): SoundEngine {
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let noiseBuffer: AudioBuffer | null = null;
  let enabled = false;

  const ensureContext = (): AudioContext | null => {
    if (ctx) return ctx;
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    const context = new Ctor();
    const gain = context.createGain();
    gain.gain.value = 0.9;
    gain.connect(context.destination);
    ctx = context;
    master = gain;
    return context;
  };

  const getNoise = (context: AudioContext): AudioBuffer => {
    if (noiseBuffer) return noiseBuffer;
    const length = Math.max(1, Math.floor(context.sampleRate));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buffer;
    return buffer;
  };

  const playTone = (
    context: AudioContext,
    type: OscillatorType,
    fromHz: number,
    toHz: number,
    start: number,
    duration: number,
    peak: number,
  ): void => {
    if (!master) return;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(fromHz, start);
    if (toHz !== fromHz) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, toHz), start + duration);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + Math.min(0.004, duration * 0.3));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  };

  const playNoise = (
    context: AudioContext,
    filterType: BiquadFilterType,
    fromHz: number,
    toHz: number,
    q: number,
    start: number,
    duration: number,
    peak: number,
  ): void => {
    if (!master) return;
    const src = context.createBufferSource();
    src.buffer = getNoise(context);
    const filter = context.createBiquadFilter();
    filter.type = filterType;
    filter.Q.setValueAtTime(q, start);
    filter.frequency.setValueAtTime(fromHz, start);
    if (toHz !== fromHz) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, toHz), start + duration);
    }
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + Math.min(0.012, duration * 0.35));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(start, Math.random() * 0.25, duration + 0.03);
  };

  const play = (cue: SfxCue): void => {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const context = ctx;
    const now = context.currentTime + 0.006;
    if (cue === 'tick') {
      playTone(context, 'sine', 1760, 1280, now, 0.022, 0.028);
      playNoise(context, 'bandpass', 4200, 4200, 4.6, now, 0.012, 0.018);
    } else if (cue === 'click') {
      playNoise(context, 'bandpass', 2800, 2800, 2.2, now, 0.018, 0.04);
      playTone(context, 'triangle', 420, 118, now, 0.042, 0.04);
    } else if (cue === 'whoosh') {
      playNoise(context, 'bandpass', 280, 1900, 1.1, now, 0.24, 0.045);
      playTone(context, 'sine', 240, 520, now, 0.22, 0.018);
    } else if (cue === 'success') {
      const notes = [523.25, 659.25, 783.99, 987.77];
      notes.forEach((freq, index) => {
        const start = now + index * 0.045;
        playTone(context, 'sine', freq, freq, start, 0.3, 0.026);
        playTone(context, 'triangle', freq * 2, freq * 2, start, 0.14, 0.008);
      });
    }
  };

  const setEnabled = (next: boolean): void => {
    if (!next) {
      enabled = false;
      onChange(false);
      return;
    }
    const context = ensureContext();
    if (!context) {
      enabled = false;
      onChange(false);
      return;
    }
    const unlock = (): void => {
      enabled = true;
      onChange(true);
      play('tick');
    };
    if (context.state === 'suspended') {
      context
        .resume()
        .then(unlock)
        .catch(() => {
          enabled = false;
          onChange(false);
        });
    } else {
      unlock();
    }
  };

  return {
    toggle: () => {
      setEnabled(!enabled);
      return enabled;
    },
    setEnabled,
    play,
  };
}

function initSound(): void {
  const toggles = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-sound-toggle]'));

  const sync = (on: boolean): void => {
    toggles.forEach((btn) => {
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      const label = on
        ? (btn.getAttribute('data-label-on') ?? '')
        : (btn.getAttribute('data-label-off') ?? '');
      const labelEl = btn.querySelector<HTMLElement>('[data-sound-label]');
      if (labelEl) labelEl.textContent = label;
      if (label) btn.setAttribute('aria-label', label);
    });
  };

  const engine = createSoundEngine(sync);
  sync(false);

  toggles.forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.toggle();
    });
  });

  window.addEventListener('popcornnn:sfx', (event) => {
    const cue = readCue((event as CustomEvent<unknown>).detail);
    if (cue) engine.play(cue);
  });
}

function parseToast(detail: unknown): ToastOptions | null {
  if (typeof detail === 'string') {
    const message = detail.trim();
    return message ? { message, variant: 'success', duration: 2600 } : null;
  }
  if (!detail || typeof detail !== 'object') return null;
  const record = detail as Record<string, unknown>;
  const rawMessage = record.message ?? record.text ?? record.title;
  if (typeof rawMessage !== 'string' || !rawMessage.trim()) return null;
  const variant = typeof record.variant === 'string' ? record.variant : 'success';
  const rawDuration = record.duration;
  const duration =
    typeof rawDuration === 'number' && Number.isFinite(rawDuration)
      ? Math.max(800, rawDuration)
      : 2600;
  return { message: rawMessage.trim(), variant, duration };
}

function initToasts(): void {
  const dock = document.getElementById('studio-toast-dock');
  if (!dock) return;

  const dismiss = (toast: HTMLElement): void => {
    if (toast.dataset.leaving === 'true') return;
    toast.dataset.leaving = 'true';
    toast.classList.add('is-leaving');
    window.setTimeout(() => toast.remove(), reducedMotion() ? 20 : 320);
  };

  window.addEventListener('popcornnn:toast', (event) => {
    const options = parseToast((event as CustomEvent<unknown>).detail);
    if (!options) return;

    const toast = document.createElement('button');
    toast.type = 'button';
    toast.className = 'toast-pill';
    toast.dataset.variant = options.variant;
    toast.setAttribute('aria-label', options.message);

    const icon = document.createElement('span');
    icon.className = 'toast-pill__icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML =
      options.variant === 'success'
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><path d="M12 7.6v.1"/></svg>';

    const text = document.createElement('span');
    text.className = 'toast-pill__text';
    text.textContent = options.message;

    const timer = document.createElement('span');
    timer.className = 'toast-pill__timer';
    timer.setAttribute('aria-hidden', 'true');
    timer.style.animationDuration = `${options.duration}ms`;

    toast.append(icon, text, timer);
    dock.append(toast);

    while (dock.children.length > 4) {
      const oldest = dock.firstElementChild;
      if (oldest) oldest.remove();
      else break;
    }

    requestAnimationFrame(() => toast.classList.add('is-visible'));
    window.setTimeout(() => dismiss(toast), options.duration);
    toast.addEventListener('click', () => dismiss(toast));
  });
}

function initOdometers(): void {
  const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-odometer]'));
  if (!elements.length) return;

  const readTarget = (el: HTMLElement): number => {
    const value = Number(el.getAttribute('data-odometer') ?? '0');
    return Number.isFinite(value) ? value : 0;
  };

  if (reducedMotion()) {
    elements.forEach((el) => {
      el.textContent = String(readTarget(el));
    });
    return;
  }

  const animate = (el: HTMLElement): void => {
    if (el.dataset.odometerRunning === 'true') return;
    el.dataset.odometerRunning = 'true';
    const target = readTarget(el);
    const start = performance.now();
    const duration = 900;
    const step = (now: number): void => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = String(target);
        el.dataset.odometerRunning = 'false';
      }
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  };

  if (!('IntersectionObserver' in window)) {
    elements.forEach(animate);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animate(entry.target as HTMLElement);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.4 },
  );

  elements.forEach((el) => observer.observe(el));
}

function initShanghaiClock(): void {
  const clocks = Array.from(document.querySelectorAll<HTMLElement>('[data-shanghai-clock]'));
  if (!clocks.length) return;

  let formatter: Intl.DateTimeFormat;
  try {
    formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Shanghai',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  } catch {
    formatter = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  }

  const update = (): void => {
    const value = formatter.format(new Date());
    clocks.forEach((el) => {
      if (el.textContent !== value) el.textContent = value;
    });
  };

  update();
  window.setInterval(update, 1000);
}

function initHeaderPolarity(): void {
  const header = document.getElementById('studio-header');
  const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-header-theme]'));
  if (!header || !sections.length) return;

  const inBand = new Set<HTMLElement>();
  let observer: IntersectionObserver | null = null;

  const apply = (): void => {
    const probeY = Math.max(32, header.getBoundingClientRect().height * 0.65);
    let current: HTMLElement | null = null;
    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) {
        current = section;
        break;
      }
    }
    if (!current) {
      sections.forEach((section) => {
        if (inBand.has(section)) current = section;
      });
    }
    const theme = current
      ? (current as HTMLElement).getAttribute('data-header-theme')
      : null;
    if ((theme === 'dark' || theme === 'light') && header.getAttribute('data-theme') !== theme) {
      header.setAttribute('data-theme', theme);
    }
  };

  let scrollRaf = 0;
  const onScroll = (): void => {
    if (scrollRaf) return;
    scrollRaf = window.requestAnimationFrame(() => {
      scrollRaf = 0;
      apply();
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  const build = (): void => {
    if (observer) observer.disconnect();
    inBand.clear();
    const bandTop = 56;
    const bandBottom = 64;
    const bottomMargin = Math.max(0, window.innerHeight - bandBottom);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) inBand.add(entry.target as HTMLElement);
          else inBand.delete(entry.target as HTMLElement);
        });
        apply();
      },
      {
        root: null,
        rootMargin: `-${bandTop}px 0px -${bottomMargin}px 0px`,
        threshold: 0,
      },
    );
    sections.forEach((section) => io.observe(section));
    observer = io;
    apply();
  };

  build();

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(build, 140);
  });
}

function initLedger(): void {
  const section = document.getElementById('utilities');
  if (!section) return;

  const rows = Array.from(section.querySelectorAll<HTMLElement>('[data-ledger-row]'));
  if (!rows.length) return;
  const filters = Array.from(section.querySelectorAll<HTMLButtonElement>('[data-ledger-filter]'));
  const layers = Array.from(section.querySelectorAll<HTMLElement>('[data-specimen-layer]'));
  const codes = Array.from(section.querySelectorAll<HTMLElement>('[data-specimen-code]'));
  const indexEl = section.querySelector<HTMLElement>('[data-specimen-index]');
  const nameEl = section.querySelector<HTMLElement>('[data-specimen-name]');
  const panel = section.querySelector<HTMLElement>('[data-ledger-specimen]');

  const initialRow = rows.find((row) => row.classList.contains('is-active')) ?? rows[0];
  let activeId = initialRow.dataset.toolId ?? '';

  const selectRow = (row: HTMLElement, force = false): void => {
    const id = row.dataset.toolId;
    if (!id) return;
    if (!force && id === activeId) return;
    activeId = id;
    rows.forEach((item) => item.classList.toggle('is-active', item === row));
    layers.forEach((layer) =>
      layer.classList.toggle('is-active', layer.dataset.specimenLayer === id),
    );
    codes.forEach((code) => code.classList.toggle('is-active', code.dataset.specimenCode === id));
    if (indexEl) indexEl.textContent = row.dataset.index ?? '';
    if (nameEl) nameEl.textContent = row.dataset.name ?? '';
    if (panel && !reducedMotion()) {
      panel.classList.remove('is-dissolving');
      void panel.offsetWidth;
      panel.classList.add('is-dissolving');
    }
  };

  rows.forEach((row) => {
    row.addEventListener('mouseenter', () => selectRow(row));
    row.addEventListener('focus', () => selectRow(row));
    row.addEventListener('click', (event) => {
      const target = event.target;
      if (target instanceof Element && target.closest('[data-copy-cmd], a')) return;
      selectRow(row);
    });
  });

  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filterId = btn.dataset.ledgerFilter ?? 'all';
      filters.forEach((filterBtn) => {
        filterBtn.setAttribute('aria-pressed', filterBtn === btn ? 'true' : 'false');
      });
      let firstVisible: HTMLElement | null = null;
      rows.forEach((row) => {
        const visible = filterId === 'all' || row.dataset.ledgerCategory === filterId;
        row.hidden = !visible;
        if (visible && !firstVisible) firstVisible = row;
      });
      const current = rows.find((row) => row.classList.contains('is-active'));
      if ((!current || current.hidden) && firstVisible) {
        selectRow(firstVisible, true);
      }
      window.dispatchEvent(new CustomEvent('popcornnn:sfx', { detail: { cue: 'tick' } }));
    });
  });
}

function fallbackCopy(text: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    area.style.pointerEvents = 'none';
    document.body.appendChild(area);
    area.select();
    try {
      const ok = document.execCommand('copy');
      area.remove();
      if (ok) resolve();
      else reject(new Error('copy failed'));
    } catch (error) {
      area.remove();
      reject(error);
    }
  });
}

function copyText(text: string): Promise<void> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  return fallbackCopy(text);
}

function initCopyCommands(): void {
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const btn = target.closest<HTMLButtonElement>('[data-copy-cmd]');
    if (!btn) return;
    const cmd = btn.getAttribute('data-copy-cmd') ?? '';
    if (!cmd) return;
    const toastText = btn.getAttribute('data-copy-toast') || cmd;

    const markCopied = (): void => {
      btn.classList.add('is-copied');
      window.setTimeout(() => btn.classList.remove('is-copied'), 1500);
      window.dispatchEvent(new CustomEvent('popcornnn:sfx', { detail: { cue: 'success' } }));
      window.dispatchEvent(
        new CustomEvent('popcornnn:toast', {
          detail: { message: toastText, variant: 'success', duration: 2600 },
        }),
      );
    };

    const markFailed = (): void => {
      window.dispatchEvent(
        new CustomEvent('popcornnn:toast', {
          detail: { message: cmd, variant: 'info', duration: 2600 },
        }),
      );
    };

    copyText(cmd).then(markCopied, markFailed);
  });
}

function initBackToTop(): void {
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (!target.closest('[data-back-to-top]')) return;
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
    window.dispatchEvent(new CustomEvent('popcornnn:sfx', { detail: { cue: 'whoosh' } }));
  });
}

function initCrosshairCursor(): void {
  const cursor = document.getElementById('studio-cursor');
  const ring = cursor?.querySelector<HTMLElement>('.studio-cursor__ring');
  const dot = cursor?.querySelector<HTMLElement>('.studio-cursor__dot');
  if (!cursor || !ring || !dot) return;

  const fineQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  let enabled = false;
  let raf = 0;
  let lastTime = 0;
  let tx = 0;
  let ty = 0;
  let rx = 0;
  let ry = 0;
  let dx = 0;
  let dy = 0;

  const tick = (now: number): void => {
    raf = 0;
    const dt = Math.min(48, Math.max(8, now - lastTime || 16.667));
    lastTime = now;
    const ringK = 1 - Math.pow(1 - 0.16, dt / 16.667);
    const dotK = 1 - Math.pow(1 - 0.55, dt / 16.667);
    rx += (tx - rx) * ringK;
    ry += (ty - ry) * ringK;
    dx += (tx - dx) * dotK;
    dy += (ty - dy) * dotK;
    ring.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;
    dot.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
    const busy =
      Math.abs(tx - rx) > 0.08 ||
      Math.abs(ty - ry) > 0.08 ||
      Math.abs(tx - dx) > 0.08 ||
      Math.abs(ty - dy) > 0.08;
    if (busy) raf = requestAnimationFrame(tick);
  };

  const wake = (): void => {
    if (!raf && enabled) {
      lastTime = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };

  const syncEnabled = (): void => {
    enabled = fineQuery.matches && !reduceQuery.matches;
    document.documentElement.classList.toggle('has-studio-cursor', enabled);
    if (!enabled) {
      cursor.classList.remove('is-visible', 'is-hover', 'is-inspect');
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }
  };

  window.addEventListener(
    'pointermove',
    (event: PointerEvent) => {
      if (!enabled) return;
      tx = event.clientX;
      ty = event.clientY;
      const first = !cursor.classList.contains('is-visible');
      if (first) {
        rx = tx;
        ry = ty;
        dx = tx;
        dy = ty;
        cursor.classList.add('is-visible');
      }
      const el = event.target instanceof Element ? event.target : null;
      const interactive = el ? el.closest('a, button, [role="button"]') : null;
      const inspect = el ? el.closest('[data-cursor="inspect"]') : null;
      cursor.classList.toggle('is-hover', Boolean(interactive));
      cursor.classList.toggle('is-inspect', Boolean(inspect));
      wake();
    },
    { passive: true },
  );

  document.addEventListener('pointerleave', () => {
    cursor.classList.remove('is-visible');
  });

  syncEnabled();
  fineQuery.addEventListener('change', syncEnabled);
  reduceQuery.addEventListener('change', syncEnabled);
}

export function initStudioChrome(): void {
  if (booted || typeof window === 'undefined') return;
  booted = true;

  initSound();
  initToasts();
  initOdometers();
  initShanghaiClock();
  initHeaderPolarity();
  initLedger();
  initCopyCommands();
  initBackToTop();
  initCrosshairCursor();
}
