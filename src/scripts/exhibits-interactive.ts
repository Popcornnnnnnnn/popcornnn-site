type SfxCue = 'click' | 'tick' | 'success';

interface WordTailSample {
  id: string;
  app: string;
  prefix: string;
  ghost: string;
  nextPrefix: string;
  nextGhost: string;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isZh = (): boolean => {
  const root = document.documentElement;
  const locale = (root.dataset.locale ?? '').toLowerCase();
  return locale === 'zh' || (root.lang ?? '').toLowerCase().startsWith('zh');
};

function sfx(cue: SfxCue): void {
  window.dispatchEvent(new CustomEvent('popcornnn:sfx', { detail: { cue } }));
}

function toast(message: string): void {
  window.dispatchEvent(new CustomEvent('popcornnn:toast', { detail: { message } }));
}

/* -------------------------------------------------------------------------
   1. Sticky Rauno-style Ruler Tick Scrubber
   ------------------------------------------------------------------------- */
function initRuler(root: HTMLElement): void {
  const ruler = root.querySelector<HTMLElement>('[data-ruler]');
  const ticksWrap = root.querySelector<HTMLElement>('[data-ruler-ticks]');
  const ticks = Array.from(root.querySelectorAll<HTMLElement>('[data-ruler-tick]'));
  const progressEl = root.querySelector<HTMLElement>('[data-ruler-progress]');
  const currentEl = root.querySelector<HTMLElement>('[data-ruler-current]');
  const pills = Array.from(root.querySelectorAll<HTMLAnchorElement>('[data-ruler-pill]'));
  const panelSteps = Array.from(root.querySelectorAll<HTMLElement>('[data-exhibit-step]')).filter(
    (el) => Number(el.dataset.exhibitStep) <= 3,
  );
  const systemsEl = root.querySelector<HTMLElement>('#exhibit-systems');
  if (!ruler || !ticksWrap || !ticks.length || !currentEl || !panelSteps.length) return;

  let activeStep = -1;
  let activeTick = -1;
  let rafId = 0;

  const update = (): void => {
    rafId = 0;

    const viewportH = window.innerHeight || document.documentElement.clientHeight;
    const threshold = Math.min(viewportH * 0.42, 520);

    let stepNumber = 1;
    const systemsRect = systemsEl?.getBoundingClientRect();

    if (systemsRect && systemsRect.top <= threshold) {
      const span = Math.max(1, systemsRect.height * 0.7);
      const gridProgress = clamp((threshold - systemsRect.top) / span, 0, 1);
      stepNumber = 4 + Math.min(4, Math.floor(gridProgress * 5));
    } else {
      let matched = false;
      for (const stepEl of panelSteps) {
        const value = Number(stepEl.dataset.exhibitStep);
        if (!Number.isFinite(value)) continue;
        if (stepEl.getBoundingClientRect().top <= threshold) {
          stepNumber = value;
          matched = true;
        }
      }
      if (!matched) {
        stepNumber = Number(panelSteps[0]?.dataset.exhibitStep ?? 1) || 1;
      }
    }
    const clampedStep = clamp(Math.round(stepNumber), 1, 8);

    if (clampedStep !== activeStep) {
      activeStep = clampedStep;
      currentEl.textContent = String(clampedStep).padStart(2, '0');
      pills.forEach((pill) => {
        const pillStep = pill.dataset.pillStep;
        const isActive =
          pillStep === 'systems' ? clampedStep >= 4 : Number(pillStep) === clampedStep;
        pill.classList.toggle('is-active', isActive);
        if (isActive) {
          pill.setAttribute('aria-current', 'location');
        } else {
          pill.removeAttribute('aria-current');
        }
      });
    }

    const sectionRect = root.getBoundingClientRect();
    const scrollable = Math.max(1, sectionRect.height - viewportH);
    const progress = clamp(-sectionRect.top / scrollable, 0, 1);
    const tickIndex = Math.round(progress * (ticks.length - 1));

    if (tickIndex !== activeTick) {
      activeTick = tickIndex;
      ticks.forEach((tick, index) => {
        tick.classList.toggle('is-passed', index < tickIndex);
        tick.classList.toggle('is-active', index === tickIndex);
      });
    }

    ticksWrap.style.setProperty('--scroll-progress', progress.toFixed(4));
    if (progressEl) {
      progressEl.style.width = `${(progress * 100).toFixed(2)}%`;
    }
  };

  const requestUpdate = (): void => {
    if (rafId) return;
    rafId = window.requestAnimationFrame(update);
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  window.addEventListener('load', requestUpdate, { once: true });

  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(requestUpdate);
    observer.observe(root);
  }

  pills.forEach((pill) => {
    pill.addEventListener('click', (event) => {
      const href = pill.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      const target = document.querySelector<HTMLElement>(href);
      if (!target) return;
      event.preventDefault();
      sfx('click');
      target.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
      try {
        window.history.replaceState(null, '', href);
      } catch {
        /* ignore history restrictions */
      }
    });
  });

  update();
}

/* -------------------------------------------------------------------------
   2. Earprint Holographic 3D Collectible Card
   ------------------------------------------------------------------------- */
function initHoloCard(root: HTMLElement): void {
  const stage = root.querySelector<HTMLElement>('[data-holo-stage]');
  const card = root.querySelector<HTMLElement>('[data-holo-card]');
  const flipBtn = root.querySelector<HTMLButtonElement>('[data-holo-flip]');
  const flipLabel = root.querySelector<HTMLElement>('[data-holo-flip-label]');
  const frontFace = root.querySelector<HTMLElement>('[data-holo-front]');
  const backFace = root.querySelector<HTMLElement>('[data-holo-back]');
  const finishBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-holo-finish]'));
  const finishLabel = root.querySelector<HTMLElement>('[data-holo-finish-label]');
  const sideLabel = root.querySelector<HTMLElement>('[data-holo-side-label]');
  if (!stage || !card) return;

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = reducedQuery.matches;
  let flipped = false;

  const applyFlipState = (): void => {
    card.classList.toggle('is-flipped', flipped);
    card.setAttribute('aria-pressed', flipped ? 'true' : 'false');

    const labelBack = flipBtn?.dataset.labelFlip ?? '';
    const labelReturn = flipBtn?.dataset.labelReturn ?? '';
    const activeLabel = flipped ? labelReturn : labelBack;
    if (activeLabel) {
      card.setAttribute('aria-label', activeLabel);
    }
    if (flipBtn) {
      flipBtn.setAttribute('aria-pressed', flipped ? 'true' : 'false');
    }
    if (flipLabel && activeLabel) {
      flipLabel.textContent = activeLabel;
    }
    frontFace?.setAttribute('aria-hidden', flipped ? 'true' : 'false');
    backFace?.setAttribute('aria-hidden', flipped ? 'false' : 'true');
    if (sideLabel) {
      sideLabel.textContent = flipped
        ? (stage.dataset.sideBack ?? '')
        : (stage.dataset.sideFront ?? '');
    }
  };

  const toggleFlip = (): void => {
    flipped = !flipped;
    applyFlipState();
    sfx('click');
  };

  card.addEventListener('click', toggleFlip);
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleFlip();
    }
  });
  flipBtn?.addEventListener('click', toggleFlip);

  finishBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const finish = btn.dataset.holoFinish;
      if (!finish) return;
      stage.dataset.finish = finish;
      finishBtns.forEach((other) => {
        other.setAttribute('aria-pressed', other === btn ? 'true' : 'false');
      });
      if (finishLabel) {
        finishLabel.textContent = btn.textContent?.trim() ?? finish;
      }
      sfx('tick');
    });
  });

  const spring = {
    tx: 0,
    ty: 0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    mxT: 50,
    myT: 42,
    mx: 50,
    my: 42,
    raf: 0,
  };

  const applyTilt = (): void => {
    const maxDeg = 11;
    const rx = -spring.y * maxDeg;
    const ry = spring.x * maxDeg;
    stage.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    stage.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
    stage.style.setProperty('--gx', spring.x.toFixed(3));
    stage.style.setProperty('--gy', spring.y.toFixed(3));
    stage.style.setProperty('--mx', `${spring.mx.toFixed(2)}%`);
    stage.style.setProperty('--my', `${spring.my.toFixed(2)}%`);
  };

  const tick = (): void => {
    spring.raf = 0;
    const stiffness = 0.16;
    const damping = 0.72;

    spring.vx = (spring.vx + (spring.tx - spring.x) * stiffness) * damping;
    spring.vy = (spring.vy + (spring.ty - spring.y) * stiffness) * damping;
    spring.x += spring.vx;
    spring.y += spring.vy;

    spring.mx += (spring.mxT - spring.mx) * 0.24;
    spring.my += (spring.myT - spring.my) * 0.24;

    const settled =
      Math.abs(spring.vx) < 0.0008 &&
      Math.abs(spring.vy) < 0.0008 &&
      Math.abs(spring.tx - spring.x) < 0.0008 &&
      Math.abs(spring.ty - spring.y) < 0.0008 &&
      Math.abs(spring.mxT - spring.mx) < 0.05 &&
      Math.abs(spring.myT - spring.my) < 0.05;

    if (settled) {
      spring.x = spring.tx;
      spring.y = spring.ty;
      spring.mx = spring.mxT;
      spring.my = spring.myT;
      spring.vx = 0;
      spring.vy = 0;
      applyTilt();
      return;
    }

    applyTilt();
    spring.raf = window.requestAnimationFrame(tick);
  };

  const startSpring = (): void => {
    if (reduced) return;
    if (!spring.raf) {
      spring.raf = window.requestAnimationFrame(tick);
    }
  };

  const resetTilt = (): void => {
    spring.tx = 0;
    spring.ty = 0;
    spring.mxT = 50;
    spring.myT = 42;
    if (reduced) {
      spring.x = 0;
      spring.y = 0;
      spring.vx = 0;
      spring.vy = 0;
      spring.mx = 50;
      spring.my = 42;
      applyTilt();
      return;
    }
    startSpring();
  };

  stage.addEventListener('pointermove', (event) => {
    if (reduced || event.pointerType === 'touch') return;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (event.clientX - rect.left) / rect.width;
    const ny = (event.clientY - rect.top) / rect.height;
    const clampedNx = clamp(nx, -0.25, 1.25);
    const clampedNy = clamp(ny, -0.25, 1.25);
    spring.tx = clamp((clampedNx - 0.5) * 2, -1, 1);
    spring.ty = clamp((clampedNy - 0.5) * 2, -1, 1);
    spring.mxT = clamp(clampedNx * 100, 0, 100);
    spring.myT = clamp(clampedNy * 100, 0, 100);
    startSpring();
  });

  stage.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'touch') return;
    resetTilt();
  });

  stage.addEventListener('pointercancel', resetTilt);

  reducedQuery.addEventListener('change', (event) => {
    reduced = event.matches;
    if (reduced) {
      if (spring.raf) {
        window.cancelAnimationFrame(spring.raf);
        spring.raf = 0;
      }
      spring.tx = 0;
      spring.ty = 0;
      spring.x = 0;
      spring.y = 0;
      spring.vx = 0;
      spring.vy = 0;
      spring.mxT = 50;
      spring.myT = 42;
      spring.mx = 50;
      spring.my = 42;
    }
    applyTilt();
  });

  applyFlipState();
  applyTilt();
}

/* -------------------------------------------------------------------------
   3. Phone 3D UI Studio Stage
   ------------------------------------------------------------------------- */
function initPhoneStage(root: HTMLElement): void {
  const stage = root.querySelector<HTMLElement>('[data-phone-stage]');
  const scene = root.querySelector<HTMLElement>('[data-phone-scene]');
  const readout = root.querySelector<HTMLElement>('[data-phone-readout]');
  const modeBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-phone-mode]'));
  if (!stage || !scene) return;

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = reducedQuery.matches;
  let mode: 'tray' | 'tilt' = 'tray';

  const state = {
    tx: 0,
    ty: 0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    trayTarget: 0.2,
    tray: 0.2,
    trayVel: 0,
    raf: 0,
  };

  const apply = (): void => {
    if (reduced) {
      stage.style.setProperty('--px', '0');
      stage.style.setProperty('--py', '0');
      stage.style.setProperty('--tray-expand', '1');
      if (readout) readout.textContent = 'X +0.0° · Y +0.0°';
      return;
    }
    stage.style.setProperty('--px', state.x.toFixed(3));
    stage.style.setProperty('--py', state.y.toFixed(3));
    stage.style.setProperty('--tray-expand', state.tray.toFixed(3));
    if (readout) {
      const rx = -state.y * (mode === 'tilt' ? 12 : 7);
      const ry = state.x * (mode === 'tilt' ? 16 : 10);
      readout.textContent = `X ${rx >= 0 ? '+' : ''}${rx.toFixed(1)}° · Y ${ry >= 0 ? '+' : ''}${ry.toFixed(1)}°`;
    }
  };

  const tick = (): void => {
    state.raf = 0;
    const k = 0.14;
    const d = 0.76;
    state.vx = (state.vx + (state.tx - state.x) * k) * d;
    state.vy = (state.vy + (state.ty - state.y) * k) * d;
    state.x += state.vx;
    state.y += state.vy;

    const kt = 0.16;
    const dt = 0.74;
    state.trayVel = (state.trayVel + (state.trayTarget - state.tray) * kt) * dt;
    state.tray += state.trayVel;

    apply();

    const settled =
      Math.abs(state.vx) < 0.001 &&
      Math.abs(state.vy) < 0.001 &&
      Math.abs(state.tx - state.x) < 0.001 &&
      Math.abs(state.ty - state.y) < 0.001 &&
      Math.abs(state.trayVel) < 0.001 &&
      Math.abs(state.trayTarget - state.tray) < 0.001;

    if (settled) {
      state.x = state.tx;
      state.y = state.ty;
      state.tray = state.trayTarget;
      state.vx = 0;
      state.vy = 0;
      state.trayVel = 0;
      apply();
      return;
    }

    state.raf = window.requestAnimationFrame(tick);
  };

  const startLoop = (): void => {
    if (reduced) {
      apply();
      return;
    }
    if (!state.raf) {
      state.raf = window.requestAnimationFrame(tick);
    }
  };

  const handlePointer = (event: PointerEvent): void => {
    if (reduced) return;
    const rect = scene.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
    const ny = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
    const gain = mode === 'tilt' ? 1 : 0.82;
    state.tx = clamp(nx * gain, -1, 1);
    state.ty = clamp(ny * gain, -1, 1);
    if (mode === 'tray') {
      const vertical = (ny + 1) / 2;
      state.trayTarget = 0.35 + vertical * 0.65;
    } else {
      state.trayTarget = 0.35;
    }
    startLoop();
  };

  const releasePointer = (event: PointerEvent): void => {
    if (reduced) return;
    if (event.pointerType === 'touch' && event.type === 'pointerleave') return;
    state.tx = 0;
    state.ty = 0;
    state.trayTarget = 0.2;
    startLoop();
  };

  scene.addEventListener('pointermove', handlePointer);
  scene.addEventListener('pointerdown', (event) => {
    if (reduced) return;
    handlePointer(event);
    if (mode === 'tray') {
      state.trayTarget = Math.max(state.trayTarget, 0.85);
      startLoop();
    }
    if (event.pointerType === 'touch' && mode === 'tilt') {
      try {
        scene.setPointerCapture(event.pointerId);
      } catch {
        /* ignore capture failures */
      }
    }
  });
  scene.addEventListener('pointerleave', releasePointer);
  scene.addEventListener('pointercancel', releasePointer);
  scene.addEventListener('pointerup', releasePointer);

  scene.addEventListener('keydown', (event) => {
    if (reduced) return;
    const step = 0.18;
    let handled = true;

    switch (event.key) {
      case 'ArrowLeft':
        state.tx = clamp(state.tx - step, -1, 1);
        break;
      case 'ArrowRight':
        state.tx = clamp(state.tx + step, -1, 1);
        break;
      case 'ArrowUp':
        state.ty = clamp(state.ty - step, -1, 1);
        if (mode === 'tray') {
          state.trayTarget = clamp(state.trayTarget + 0.14, 0.2, 1);
        }
        break;
      case 'ArrowDown':
        state.ty = clamp(state.ty + step, -1, 1);
        if (mode === 'tray') {
          state.trayTarget = clamp(state.trayTarget - 0.14, 0.2, 1);
        }
        break;
      case ' ':
      case 'Enter':
        if (mode === 'tray') {
          state.trayTarget = state.trayTarget > 0.65 ? 0.25 : 1;
        }
        break;
      default:
        handled = false;
    }

    if (!handled) return;
    event.preventDefault();
    startLoop();
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextMode = btn.dataset.phoneMode;
      if (nextMode !== 'tray' && nextMode !== 'tilt') return;
      mode = nextMode;
      stage.dataset.mode = mode;
      modeBtns.forEach((other) => {
        other.setAttribute('aria-pressed', other === btn ? 'true' : 'false');
      });

      if (reduced) {
        apply();
        sfx('click');
        return;
      }

      if (mode === 'tilt') {
        state.tx = 0.55;
        state.ty = -0.3;
        state.trayTarget = 0.3;
      } else {
        state.tx = 0;
        state.ty = 0.12;
        state.trayTarget = 1;
      }
      startLoop();
      sfx('click');
    });
  });

  reducedQuery.addEventListener('change', (event) => {
    reduced = event.matches;
    if (reduced) {
      if (state.raf) {
        window.cancelAnimationFrame(state.raf);
        state.raf = 0;
      }
      state.x = 0;
      state.y = 0;
      state.vx = 0;
      state.vy = 0;
      state.tray = 1;
      state.trayVel = 0;
    }
    apply();
  });

  apply();
}

/* -------------------------------------------------------------------------
   4. Daily Brief Live Wire Hydration
   ------------------------------------------------------------------------- */
function initBriefCard(root: HTMLElement): void {
  const card = root.querySelector<HTMLElement>('[data-brief-card]');
  if (!card) return;
  const feedUrl = card.dataset.feedUrl;
  if (!feedUrl || typeof fetch !== 'function') return;

  const titleEl = card.querySelector<HTMLElement>('[data-brief-title]');
  const dateEl = card.querySelector<HTMLElement>('[data-brief-date]');
  const summaryEl = card.querySelector<HTMLElement>('[data-brief-summary]');
  const linkEl = card.querySelector<HTMLAnchorElement>('[data-brief-link]');
  const statusEl = card.querySelector<HTMLElement>('[data-brief-status]');
  const syncedLabel = card.dataset.syncedLabel ?? '';

  const cleanText = (value: string): string =>
    value
      .replace(/<[^>]*>/g, ' ')
      .replace(/[#*`>_]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

  const cleanSummary = (value: string): string => {
    const cleaned = cleanText(value).replace(/^[-–•]\s*/, '');
    return cleaned.length > 240 ? `${cleaned.slice(0, 237).trimEnd()}…` : cleaned;
  };

  const applyBrief = (payload: { title: string; date: string; summary: string; url: string }): void => {
    if (titleEl) titleEl.textContent = payload.title;
    if (dateEl) dateEl.textContent = payload.date;
    if (summaryEl) summaryEl.textContent = payload.summary;
    if (linkEl) linkEl.href = payload.url;
    if (statusEl && syncedLabel) statusEl.textContent = syncedLabel;
    card.classList.add('is-synced');
    window.dispatchEvent(
      new CustomEvent('popcornnn:brief-updated', {
        detail: {
          title: payload.title,
          date: payload.date,
          summary: payload.summary,
          url: payload.url,
        },
      }),
    );
  };

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 6500);

  const load = async (): Promise<void> => {
    try {
      const response = await fetch(feedUrl, {
        headers: { Accept: 'application/feed+json, application/json' },
        signal: controller.signal,
      });
      if (!response.ok) return;

      const data: unknown = await response.json();
      if (!data || typeof data !== 'object') return;
      const record = data as Record<string, unknown>;
      const items = Array.isArray(record.items) ? record.items : [];
      const nearItem = items[0];
      if (!nearItem || typeof nearItem !== 'object') return;
      const item = nearItem as Record<string, unknown>;

      const resolveString = (...candidates: unknown[]): string => {
        for (const candidate of candidates) {
          if (typeof candidate === 'string' && candidate.trim()) {
            return candidate.trim();
          }
        }
        return '';
      };

      const nestedBrief =
        item._daily_brief && typeof item._daily_brief === 'object'
          ? (item._daily_brief as Record<string, unknown>)
          : null;

      const title = resolveString(item.title);
      const rawDate = resolveString(
        item.date_published,
        item.date,
        nestedBrief?.date,
      );
      const date = rawDate ? rawDate.slice(0, 10) : '';
      const summary = cleanSummary(
        resolveString(item.summary, item.content_text, record.description),
      );
      const rawUrl = resolveString(item.url, item.link, record.home_page_url);
      const fallbackUrl = linkEl?.href ?? feedUrl;
      const safeUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : fallbackUrl;

      if (!title) return;

      applyBrief({
        title,
        date: date || (dateEl?.textContent ?? ''),
        summary: summary || (summaryEl?.textContent ?? ''),
        url: safeUrl,
      });
    } catch {
      /* keep the baked-in fallback silently */
    } finally {
      window.clearTimeout(timeout);
    }
  };

  void load();
}

/* -------------------------------------------------------------------------
   5. WordTail Ghost-Text Autocomplete Sandbox
   ------------------------------------------------------------------------- */
function initWordTail(root: HTMLElement): void {
  const demo = root.querySelector<HTMLElement>('[data-wordtail-demo]');
  if (!demo) return;

  const dataEl = root.querySelector<HTMLElement>('[data-wordtail-samples]');
  let samples: WordTailSample[] = [];

  try {
    const parsed: unknown = JSON.parse(dataEl?.textContent ?? '[]');
    if (Array.isArray(parsed)) {
      samples = parsed
        .filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === 'object')
        .map((entry) => ({
          id: String(entry.id ?? ''),
          app: typeof entry.app === 'string' ? entry.app : '',
          prefix: typeof entry.prefix === 'string' ? entry.prefix : '',
          ghost: typeof entry.ghost === 'string' ? entry.ghost : '',
          nextPrefix: typeof entry.nextPrefix === 'string' ? entry.nextPrefix : '',
          nextGhost: typeof entry.nextGhost === 'string' ? entry.nextGhost : '',
        }))
        .filter((sample) => sample.prefix || sample.ghost);
    }
  } catch {
    samples = [];
  }

  if (!samples.length) return;

  const appEl = demo.querySelector<HTMLElement>('[data-wt-app]');
  const editor = demo.querySelector<HTMLElement>('[data-wt-editor]');
  const committedEl = demo.querySelector<HTMLElement>('[data-wt-committed]');
  const ghostEl = demo.querySelector<HTMLElement>('[data-wt-ghost]');
  const acceptBtn = demo.querySelector<HTMLButtonElement>('[data-wt-accept]');
  const nextBtn = demo.querySelector<HTMLButtonElement>('[data-wt-next]');

  let sampleIndex = 0;
  let isNextPhrase = false;
  let nextTimer = 0;
  let flashTimer = 0;

  const render = (): void => {
    const sample = samples[sampleIndex];
    if (!sample) return;
    if (appEl) appEl.textContent = sample.app;
    if (committedEl) {
      committedEl.textContent = isNextPhrase ? sample.nextPrefix : sample.prefix;
    }
    if (ghostEl) {
      ghostEl.textContent = isNextPhrase ? sample.nextGhost : sample.ghost;
    }
  };

  const flashEditor = (): void => {
    if (!editor || prefersReducedMotion()) return;
    editor.classList.remove('is-flashing');
    void editor.offsetWidth;
    editor.classList.add('is-flashing');
    window.clearTimeout(flashTimer);
    flashTimer = window.setTimeout(() => editor.classList.remove('is-flashing'), 460);
  };

  const advancePhrase = (): void => {
    const sample = samples[sampleIndex];
    if (!sample) return;
    window.clearTimeout(nextTimer);

    const base = isNextPhrase ? sample.nextPrefix : sample.prefix;
    const ghost = isNextPhrase ? sample.nextGhost : sample.ghost;

    if (committedEl) committedEl.textContent = `${base}${ghost}`;
    if (ghostEl) ghostEl.textContent = '';

    flashEditor();
    sfx('success');

    const commit = (): void => {
      if (isNextPhrase) {
        isNextPhrase = false;
        sampleIndex = (sampleIndex + 1) % samples.length;
      } else {
        isNextPhrase = true;
      }
      render();
    };

    if (prefersReducedMotion()) {
      commit();
    } else {
      nextTimer = window.setTimeout(commit, 260);
    }
  };

  const nextSample = (): void => {
    window.clearTimeout(nextTimer);
    window.clearTimeout(flashTimer);
    editor?.classList.remove('is-flashing');
    sampleIndex = (sampleIndex + 1) % samples.length;
    isNextPhrase = false;
    render();
    sfx('tick');
  };

  acceptBtn?.addEventListener('click', advancePhrase);
  nextBtn?.addEventListener('click', nextSample);

  editor?.addEventListener('keydown', (event) => {
    if (event.key === 'Tab' && !event.shiftKey) {
      event.preventDefault();
      advancePhrase();
    }
  });

  render();
}

/* -------------------------------------------------------------------------
   6. Port Tools Localhost Socket Inspector
   ------------------------------------------------------------------------- */
function initPortTools(root: HTMLElement): void {
  const demo = root.querySelector<HTMLElement>('[data-port-demo]');
  if (!demo) return;

  const rows = Array.from(demo.querySelectorAll<HTMLElement>('[data-port-row]'));

  const setRowOpen = (row: HTMLElement, open: boolean): void => {
    const trigger = row.querySelector<HTMLButtonElement>('[data-port-trigger]');
    const drawer = row.querySelector<HTMLElement>('[data-port-drawer]');
    if (!trigger || !drawer) return;
    row.dataset.open = open ? 'true' : 'false';
    trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawer.hidden = !open;
  };

  rows.forEach((row) => {
    const trigger = row.querySelector<HTMLButtonElement>('[data-port-trigger]');
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      const willOpen = row.dataset.open !== 'true';
      rows.forEach((other) => {
        if (other !== row) setRowOpen(other, false);
      });
      setRowOpen(row, willOpen);
      sfx('click');
    });
  });

  demo.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const pingBtn = target.closest<HTMLButtonElement>('[data-port-ping]');
    const copyBtn = target.closest<HTMLButtonElement>('[data-port-copy]');
    if (!pingBtn && !copyBtn) return;

    const drawer = (pingBtn ?? copyBtn)?.closest<HTMLElement>('[data-port-drawer]');
    if (!drawer) return;

    const port = drawer.dataset.port ?? '';
    const project = drawer.dataset.project ?? '';
    const branch = drawer.dataset.branch ?? '';
    const resultEl = drawer.querySelector<HTMLElement>('[data-port-result]');
    const zh = isZh();

    if (pingBtn) {
      const elapsed = (0.4 + Math.random() * 1.1).toFixed(1);
      if (resultEl) {
        resultEl.classList.add('is-pong');
        resultEl.textContent = zh
          ? `pong · 127.0.0.1:${port} 响应 ${elapsed} ms · ${branch}`
          : `pong · 127.0.0.1:${port} in ${elapsed} ms · ${branch}`;
      }
      sfx('success');
      toast(
        zh
          ? `:${port} 端口存活 · ${project} (${elapsed} ms)`
          : `:${port} socket alive · ${project} (${elapsed} ms)`,
      );
    }

    if (copyBtn) {
      const url = copyBtn.dataset.copyUrl ?? `http://localhost:${port}`;
      const commitCopy = (): void => {
        if (resultEl) {
          resultEl.classList.remove('is-pong');
          resultEl.textContent = zh ? `已复制 ${url}` : `copied ${url}`;
        }
        sfx('success');
        toast(zh ? `已复制 ${url}` : `Copied ${url}`);
      };

      if (navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText(url)
          .then(commitCopy)
          .catch(commitCopy);
      } else {
        try {
          const field = document.createElement('textarea');
          field.value = url;
          field.setAttribute('readonly', '');
          field.style.position = 'fixed';
          field.style.opacity = '0';
          document.body.appendChild(field);
          field.select();
          document.execCommand('copy');
          field.remove();
        } catch {
          /* ignore clipboard failures */
        }
        commitCopy();
      }
    }
  });
}

/* -------------------------------------------------------------------------
   7. Cursor-Spotlight Beam Showcase Grid
   ------------------------------------------------------------------------- */
function initBeamSpotlight(root: HTMLElement): void {
  const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-beam-card]'));

  cards.forEach((card) => {
    const handleMove = (event: PointerEvent): void => {
      if (event.pointerType === 'touch') return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      card.style.setProperty('--mx', `${x.toFixed(1)}px`);
      card.style.setProperty('--my', `${y.toFixed(1)}px`);

      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const distance = Math.hypot(x - cx, y - cy);
      const maxDistance = Math.hypot(cx, cy) || 1;
      const proximity = clamp(1 - distance / maxDistance + 0.35, 0, 1);
      card.style.setProperty('--prox', proximity.toFixed(3));
    };

    const handleLeave = (): void => {
      card.style.removeProperty('--prox');
      card.style.removeProperty('--mx');
      card.style.removeProperty('--my');
    };

    card.addEventListener('pointerenter', handleMove);
    card.addEventListener('pointermove', handleMove);
    card.addEventListener('pointerleave', handleLeave);
    card.addEventListener('pointercancel', handleLeave);
  });
}

function initExhibitsInteractive(): void {
  const root = document.getElementById('exhibits');
  if (!root || root.dataset.exhibitsInit === 'true') return;
  root.dataset.exhibitsInit = 'true';

  initRuler(root);
  initHoloCard(root);
  initPhoneStage(root);
  initBriefCard(root);
  initWordTail(root);
  initPortTools(root);
  initBeamSpotlight(root);

  root.querySelectorAll<HTMLAnchorElement>('[data-sfx-link]').forEach((link) => {
    link.addEventListener('click', () => sfx('click'));
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initExhibitsInteractive, { once: true });
} else {
  initExhibitsInteractive();
}
