/**
 * Museum Horizontal Poster Rail & Global Chrome
 * - Smooth vertical-scroll-to-horizontal-rail on desktop (plus zero-threshold deltaX trackpad capture)
 * - Native horizontal scroll-snap sync on mobile (< 768px)
 * - Vernier ruler tick-scrubber with pointer magnification
 * - Plate 01 magnetic orb, ⌘K index, brew copy, WeChat ID copy, Shanghai clock, locale persistence
 */

import { isAnimationFrozen, resolveRequestedPlateIndex } from './verify-params';

export function initMuseumRail(): void {
  const spacer = document.querySelector<HTMLElement>('[data-rail-spacer]');
  const viewport = document.querySelector<HTMLElement>('[data-rail-viewport]');
  const track = document.querySelector<HTMLElement>('[data-rail-track]');
  const plates = Array.from(document.querySelectorAll<HTMLElement>('[data-plate-index]'));
  const ticks = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-ruler-tick]'));
  const counterEl = document.querySelector<HTMLElement>('[data-plate-counter]');

  if (!spacer || !viewport || !track || !plates.length) return;

  const frozen = isAnimationFrozen();
  const isReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isInstant = () => frozen || isReduced();
  const isDesktop = () => window.innerWidth >= 768;

  let maxTranslate = 0;
  let plateOffsets: number[] = [];
  let currentX = 0;
  let targetX = 0;
  let activeIndex = 0;
  let rafId = 0;

  const setActive = (index: number): void => {
    const clamped = Math.max(0, Math.min(plates.length - 1, index));
    if (clamped === activeIndex && counterEl?.textContent) return;
    activeIndex = clamped;
    ticks.forEach((tick, i) => {
      tick.setAttribute('aria-current', i === clamped ? 'true' : 'false');
    });
    if (counterEl) {
      counterEl.textContent = `${String(clamped + 1).padStart(2, '0')} / ${String(plates.length).padStart(2, '0')}`;
    }
  };

  const updatePlateKinematics = (x: number): void => {
    if (!isDesktop() || isReduced()) {
      plates.forEach((plate) => {
        plate.style.setProperty('--plate-scale', '1');
        plate.style.setProperty('--plate-opacity', '1');
        plate.querySelectorAll<HTMLElement>('[data-parallax-depth]').forEach((el) => {
          el.style.setProperty('--px', '0px');
        });
      });
      return;
    }

    const vw = window.innerWidth || 1440;
    const viewCenter = x + vw / 2;

    plates.forEach((plate, idx) => {
      // Keep Plate 01 and peeking Plate 02 crisp at initial opening frame (x ≈ 0)
      if (x < 40 && (idx === 0 || idx === 1)) {
        plate.style.setProperty('--plate-scale', '1');
        plate.style.setProperty('--plate-opacity', '1');
        plate.querySelectorAll<HTMLElement>('[data-parallax-depth]').forEach((el) => {
          el.style.setProperty('--px', '0px');
        });
        return;
      }

      const pCenter = plate.offsetLeft + plate.offsetWidth / 2;
      const norm = Math.max(-1.25, Math.min(1.25, (pCenter - viewCenter) / (vw * 0.65)));
      const absNorm = Math.min(1, Math.abs(norm));

      const scale = 1 - absNorm * 0.02;
      const opacity = 1 - absNorm * 0.2;
      plate.style.setProperty('--plate-scale', scale.toFixed(4));
      plate.style.setProperty('--plate-opacity', opacity.toFixed(3));

      plate.querySelectorAll<HTMLElement>('[data-parallax-depth]').forEach((el) => {
        const depth = Number(el.getAttribute('data-parallax-depth') || '0');
        const shift = -norm * depth * 18;
        el.style.setProperty('--px', `${shift.toFixed(2)}px`);
      });
    });
  };

  const updateActiveFromOffset = (x: number): void => {
    if (!plateOffsets.length) return;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < plateOffsets.length; i++) {
      const d = Math.abs(plateOffsets[i] - x);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    setActive(best);
  };

  const measure = (): void => {
    if (!isDesktop()) {
      spacer.style.height = '';
      track.style.transform = '';
      maxTranslate = 0;
      plateOffsets = plates.map((p) => p.offsetLeft);
      updatePlateKinematics(0);
      return;
    }

    const trackWidth = track.scrollWidth;
    const vw = window.innerWidth;
    maxTranslate = Math.max(0, trackWidth - vw);
    spacer.style.height = `${Math.round(maxTranslate + window.innerHeight)}px`;

    // Plate 0 opens flush left so Plate 02 (Phone 3D) peeks immediately; all other plates center cleanly
    plateOffsets = plates.map((plate, idx) => {
      if (idx === 0) return 0;
      const center = plate.offsetLeft + plate.offsetWidth / 2;
      return Math.max(0, Math.min(maxTranslate, center - vw / 2));
    });

    targetX = Math.max(0, Math.min(maxTranslate, window.scrollY));
    currentX = targetX;
    track.style.transform = `translate3d(${-currentX}px, 0, 0)`;
    updateActiveFromOffset(currentX);
    updatePlateKinematics(currentX);
  };

  const tickLoop = (): void => {
    rafId = 0;
    if (!isDesktop()) return;

    if (isInstant()) {
      currentX = targetX;
    } else {
      const diff = targetX - currentX;
      currentX = Math.abs(diff) < 0.25 ? targetX : currentX + diff * 0.14;
    }

    track.style.transform = `translate3d(${-currentX.toFixed(2)}px, 0, 0)`;
    updateActiveFromOffset(currentX);
    updatePlateKinematics(currentX);

    if (Math.abs(targetX - currentX) >= 0.25) {
      rafId = window.requestAnimationFrame(tickLoop);
    }
  };

  const scheduleTick = (): void => {
    if (!rafId && isDesktop()) {
      rafId = window.requestAnimationFrame(tickLoop);
    }
  };

  const jumpToPlate = (index: number, instant = false): void => {
    const clamped = Math.max(0, Math.min(plates.length - 1, index));
    if (isDesktop()) {
      const offset = plateOffsets[clamped] ?? 0;
      if (instant) {
        targetX = offset;
        currentX = offset;
        window.scrollTo({ top: offset, behavior: 'auto' });
        track.style.transform = `translate3d(${-currentX.toFixed(2)}px, 0, 0)`;
        updateActiveFromOffset(currentX);
        updatePlateKinematics(currentX);
      } else {
        window.scrollTo({
          top: offset,
          behavior: isInstant() ? 'auto' : 'smooth',
        });
      }
    } else {
      const plate = plates[clamped];
      if (plate) {
        if (instant) {
          const left = Math.max(0, plate.offsetLeft + plate.offsetWidth / 2 - viewport.clientWidth / 2);
          viewport.scrollLeft = left;
        } else {
          plate.scrollIntoView({
            behavior: isInstant() ? 'auto' : 'smooth',
            inline: 'center',
            block: 'nearest',
          });
        }
      }
    }
    setActive(clamped);
  };

  // Desktop vertical scroll drives horizontal rail
  window.addEventListener(
    'scroll',
    () => {
      if (!isDesktop()) return;
      targetX = Math.max(0, Math.min(maxTranslate, window.scrollY));
      scheduleTick();
    },
    { passive: true },
  );

  // Capture ALL horizontal trackpad swipes (deltaX) immediately so Chrome never triggers Back/Forward history navigation
  window.addEventListener(
    'wheel',
    (e) => {
      if (!isDesktop()) return;
      if (Math.abs(e.deltaX) > 0 && Math.abs(e.deltaX) >= Math.abs(e.deltaY)) {
        e.preventDefault();
        const nextTop = Math.max(0, Math.min(maxTranslate, window.scrollY + e.deltaX));
        window.scrollTo({ top: nextTop, behavior: 'auto' });
      }
    },
    { passive: false },
  );

  // Mobile native horizontal scroll syncs active ruler tick
  viewport.addEventListener(
    'scroll',
    () => {
      if (isDesktop()) return;
      const center = viewport.scrollLeft + viewport.clientWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      plates.forEach((p, idx) => {
        const pCenter = p.offsetLeft + p.offsetWidth / 2;
        const d = Math.abs(pCenter - center);
        if (d < bestDist) {
          bestDist = d;
          best = idx;
        }
      });
      setActive(best);
    },
    { passive: true },
  );

  // Vernier caliper magnification & floating plaque label on Ruler Scrubber
  const ruler = document.querySelector<HTMLElement>('[data-ruler-scrubber]');
  const rulerTooltip = document.querySelector<HTMLElement>('[data-ruler-tooltip]');
  if (ruler && !isReduced()) {
    ruler.addEventListener('pointermove', (e) => {
      const pointerX = e.clientX;
      let nearestLabel = '';
      let nearestDist = Infinity;
      ticks.forEach((tick) => {
        const rect = tick.getBoundingClientRect();
        const dist = Math.abs(pointerX - (rect.left + rect.width / 2));
        const proximity = Math.max(0, 1 - dist / 46);
        const scale = 1 + proximity * 0.72;
        tick.style.setProperty('--tick-scale', scale.toFixed(3));
        if (dist < nearestDist) {
          nearestDist = dist;
          nearestLabel = tick.getAttribute('data-plate-label') || '';
        }
      });
      if (rulerTooltip && nearestLabel) {
        rulerTooltip.textContent = nearestLabel;
        rulerTooltip.setAttribute('data-visible', 'true');
      }
    });

    ruler.addEventListener('pointerleave', () => {
      ticks.forEach((tick) => tick.style.setProperty('--tick-scale', '1'));
      rulerTooltip?.setAttribute('data-visible', 'false');
    });
  }

  // Gentle pointer magnetic drift on Plate 01 Vermilion Orb
  const introPlate = document.querySelector<HTMLElement>('[data-intro-plate]');
  const introOrb = document.querySelector<HTMLElement>('[data-intro-orb]');
  if (introPlate && introOrb && !isReduced()) {
    let magX = 0;
    let magY = 0;
    let tMagX = 0;
    let tMagY = 0;
    let magRaf = 0;

    const stepMag = () => {
      magRaf = 0;
      magX += (tMagX - magX) * 0.1;
      magY += (tMagY - magY) * 0.1;
      introOrb.style.setProperty('--mag-x', `${magX.toFixed(2)}px`);
      introOrb.style.setProperty('--mag-y', `${magY.toFixed(2)}px`);
      if (Math.abs(tMagX - magX) > 0.15 || Math.abs(tMagY - magY) > 0.15) {
        magRaf = window.requestAnimationFrame(stepMag);
      }
    };

    introPlate.addEventListener('pointermove', (e) => {
      const r = introPlate.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      tMagX = nx * 14;
      tMagY = ny * 12;
      if (!magRaf) magRaf = window.requestAnimationFrame(stepMag);
    });

    introPlate.addEventListener('pointerleave', () => {
      tMagX = 0;
      tMagY = 0;
      if (!magRaf) magRaf = window.requestAnimationFrame(stepMag);
    });
  }

  // Ruler tick clicks & brand reset
  ticks.forEach((tick) => {
    tick.addEventListener('click', () => {
      const idx = Number(tick.getAttribute('data-ruler-tick') || '0');
      jumpToPlate(idx);
    });
  });

  document.querySelectorAll<HTMLElement>('[data-jump-plate]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (window.location.pathname === el.getAttribute('href')) {
        e.preventDefault();
        jumpToPlate(Number(el.getAttribute('data-jump-plate') || '0'));
      }
    });
  });

  // Keyboard navigation (← / → and ⌘K)
  const modal = document.getElementById('museum-index-modal');
  const setModal = (open: boolean): void => {
    if (!modal) return;
    modal.setAttribute('data-open', open ? 'true' : 'false');
    modal.setAttribute('aria-hidden', open ? 'false' : 'true');
  };

  document.querySelectorAll('[data-index-open]').forEach((btn) =>
    btn.addEventListener('click', () => setModal(true)),
  );
  document.querySelectorAll('[data-index-close]').forEach((btn) =>
    btn.addEventListener('click', () => setModal(false)),
  );
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) setModal(false);
  });
  document.querySelectorAll<HTMLButtonElement>('[data-index-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-index-jump') || '0');
      setModal(false);
      jumpToPlate(idx);
    });
  });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      setModal(modal?.getAttribute('data-open') !== 'true');
      return;
    }
    if (e.key === 'Escape' && modal?.getAttribute('data-open') === 'true') {
      setModal(false);
      return;
    }
    if (modal?.getAttribute('data-open') === 'true') return;
    const activeEl = document.activeElement;
    if (
      activeEl &&
      (activeEl.tagName === 'INPUT' ||
        activeEl.tagName === 'TEXTAREA' ||
        (activeEl instanceof HTMLElement && activeEl.isContentEditable) ||
        activeEl.closest('input, textarea, [contenteditable="true"], [contenteditable=""], [data-wordtail-plate]'))
    ) {
      return;
    }

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      jumpToPlate(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      jumpToPlate(activeIndex - 1);
    }
  });

  // Resize observer
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(measure, 80);
  });

  measure();
  setActive(0);

  const requestedPlate = resolveRequestedPlateIndex(plates);
  if (requestedPlate !== null) {
    jumpToPlate(requestedPlate, true);
  }

  // Quiet Shanghai live HH:MM clock on Contact plate
  const clockEl = document.querySelector<HTMLElement>('[data-shanghai-clock]');
  if (clockEl) {
    if (frozen) {
      clockEl.textContent = '09:41';
    } else {
      const fmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Shanghai',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      const tickClock = () => {
        clockEl.textContent = fmt.format(new Date());
      };
      tickClock();
      window.setInterval(tickClock, 15000);
    }
  }

  // CLI Homebrew copy button (quiet inline state flip)
  document.querySelectorAll<HTMLButtonElement>('[data-copy-brew]').forEach((btn) => {
    let resetTimer = 0;
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const cmd = btn.getAttribute('data-copy-brew');
      if (!cmd) return;
      try {
        await navigator.clipboard.writeText(cmd);
        btn.setAttribute('data-copied', 'true');
        btn.textContent = btn.getAttribute('data-label-copied') || 'Copied';
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          btn.setAttribute('data-copied', 'false');
          btn.textContent = btn.getAttribute('data-label-default') || 'brew';
        }, 1500);
      } catch {
        /* ignore clipboard restrictions */
      }
    });
  });

  // Email copy button (assembled client-side to avoid raw scraper harvesting)
  document.querySelectorAll<HTMLButtonElement>('[data-copy-email]').forEach((btn) => {
    const user = btn.getAttribute('data-email-user') || '';
    const domain = btn.getAttribute('data-email-domain') || '';
    const address = user && domain ? `${user}@${domain}` : '';
    const valueEl = btn.querySelector<HTMLElement>('[data-email-value]');
    const hint = btn.querySelector<HTMLElement>('[data-email-hint]');
    if (address && valueEl) {
      valueEl.textContent = address;
    }
    let resetTimer = 0;
    btn.addEventListener('click', async () => {
      if (!address || !hint) return;
      try {
        await navigator.clipboard.writeText(address);
        btn.setAttribute('data-copied', 'true');
        hint.textContent = btn.getAttribute('data-label-copied') || 'Copied';
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          btn.setAttribute('data-copied', 'false');
          hint.textContent = btn.getAttribute('data-label-default') || 'Copy';
        }, 2000);
      } catch {
        /* ignore clipboard restrictions */
      }
    });
  });

  // WeChat Official Account copy button
  document.querySelectorAll<HTMLButtonElement>('[data-copy-wechat]').forEach((btn) => {
    let resetTimer = 0;
    const hint = btn.querySelector<HTMLElement>('[data-wechat-hint]');
    btn.addEventListener('click', async () => {
      const account = btn.getAttribute('data-copy-wechat');
      if (!account || !hint) return;
      try {
        await navigator.clipboard.writeText(account);
        btn.setAttribute('data-copied', 'true');
        hint.textContent = btn.getAttribute('data-label-copied') || 'Copied';
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          btn.setAttribute('data-copied', 'false');
          hint.textContent = btn.getAttribute('data-label-default') || 'Copy ID';
        }, 2000);
      } catch {
        /* ignore clipboard restrictions */
      }
    });
  });

  // Locale switcher remembers choice
  document.querySelectorAll<HTMLAnchorElement>('[data-locale-switch]').forEach((link) => {
    link.addEventListener('click', () => {
      const target = link.getAttribute('data-locale-switch');
      if (target) {
        try {
          localStorage.setItem('popcornnn:locale', target);
        } catch {
          /* ignore */
        }
      }
    });
  });
}
