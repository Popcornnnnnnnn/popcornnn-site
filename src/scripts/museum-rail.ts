/**
 * Museum Horizontal Poster Rail & Micro-Interactions
 * - Smooth vertical-scroll-to-horizontal-rail on desktop (plus native trackpad deltaX & arrow keys)
 * - Native horizontal scroll-snap sync on mobile (< 768px)
 * - Minimalist Ruler Tick-Scrubber with active plate expanding rectangle
 * - Live Daily Brief hydration, Earprint clean flip, WordTail Tab completion, Port Tools inspect, brew copy, ⌘K Index
 */

export function initMuseumRail(): void {
  const spacer = document.querySelector<HTMLElement>('[data-rail-spacer]');
  const viewport = document.querySelector<HTMLElement>('[data-rail-viewport]');
  const track = document.querySelector<HTMLElement>('[data-rail-track]');
  const plates = Array.from(document.querySelectorAll<HTMLElement>('[data-plate-index]'));
  const ticks = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-ruler-tick]'));
  const counterEl = document.querySelector<HTMLElement>('[data-plate-counter]');

  if (!spacer || !viewport || !track || !plates.length) return;

  const isReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

    plates.forEach((plate) => {
      const pCenter = plate.offsetLeft + plate.offsetWidth / 2;
      const norm = Math.max(-1.25, Math.min(1.25, (pCenter - viewCenter) / (vw * 0.65)));
      const absNorm = Math.min(1, Math.abs(norm));

      // Subtle museum focus breathing: active center plate = 1.0, neighbors recede gently
      const scale = 1 - absNorm * 0.022;
      const opacity = 1 - absNorm * 0.24;
      plate.style.setProperty('--plate-scale', scale.toFixed(4));
      plate.style.setProperty('--plate-opacity', opacity.toFixed(3));

      // Subtle intra-plate gallery window parallax
      plate.querySelectorAll<HTMLElement>('[data-parallax-depth]').forEach((el) => {
        const depth = Number(el.getAttribute('data-parallax-depth') || '0');
        const shift = -norm * depth * 18;
        el.style.setProperty('--px', `${shift.toFixed(2)}px`);
      });
    });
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

    // Center-aligned target scroll position for each plate
    plateOffsets = plates.map((plate) => {
      const center = plate.offsetLeft + plate.offsetWidth / 2;
      return Math.max(0, Math.min(maxTranslate, center - vw / 2));
    });

    targetX = Math.max(0, Math.min(maxTranslate, window.scrollY));
    currentX = targetX;
    track.style.transform = `translate3d(${-currentX}px, 0, 0)`;
    updateActiveFromOffset(currentX);
    updatePlateKinematics(currentX);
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

  const tickLoop = (): void => {
    rafId = 0;
    if (!isDesktop()) return;

    if (isReduced()) {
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

  const jumpToPlate = (index: number): void => {
    const clamped = Math.max(0, Math.min(plates.length - 1, index));
    if (isDesktop()) {
      const offset = plateOffsets[clamped] ?? 0;
      window.scrollTo({
        top: offset,
        behavior: isReduced() ? 'auto' : 'smooth',
      });
    } else {
      const plate = plates[clamped];
      if (plate) {
        plate.scrollIntoView({
          behavior: isReduced() ? 'auto' : 'smooth',
          inline: 'center',
          block: 'nearest',
        });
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
    if (document.activeElement?.closest('[data-wordtail-plate]')) return;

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

  // ---------------- Plate Micro-Interactions ----------------

  // 1. Earprint 3D tilting & 180° flipping graded slab
  const earprintPlate = document.querySelector<HTMLElement>('[data-earprint-plate]');
  const earprintBtn = document.querySelector<HTMLButtonElement>('[data-earprint-toggle]');
  const earprintSlab = document.querySelector<HTMLElement>('[data-earprint-slab]');
  if (earprintPlate && earprintBtn) {
    const toggleEarprint = () => {
      const flipped = earprintPlate.getAttribute('data-flipped') === 'true';
      const next = !flipped;
      earprintSlab?.classList.remove('is-tilting');
      earprintPlate.setAttribute('data-flipped', String(next));
      earprintBtn.textContent = next
        ? earprintBtn.getAttribute('data-label-front') || 'Front'
        : earprintBtn.getAttribute('data-label-flip') || 'Flip';
    };
    earprintPlate.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('[data-stop-flip]')) return;
      toggleEarprint();
    });
    earprintPlate.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleEarprint();
      }
    });

    if (earprintSlab && !isReduced()) {
      earprintPlate.addEventListener('pointermove', (e) => {
        const rect = earprintSlab.getBoundingClientRect();
        const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
        const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
        earprintSlab.classList.add('is-tilting');
        earprintSlab.style.setProperty('--tilt-y', `${(nx * 14).toFixed(2)}deg`);
        earprintSlab.style.setProperty('--tilt-x', `${(-ny * 11).toFixed(2)}deg`);
        earprintSlab.style.setProperty('--glare-x', `${((nx * 0.5 + 0.5) * 100).toFixed(1)}%`);
        earprintSlab.style.setProperty('--glare-y', `${((ny * 0.5 + 0.5) * 100).toFixed(1)}%`);
        earprintSlab.style.setProperty('--glare-o', '1');
      });

      earprintPlate.addEventListener('pointerleave', () => {
        earprintSlab.classList.remove('is-tilting');
        earprintSlab.style.setProperty('--tilt-y', '0deg');
        earprintSlab.style.setProperty('--tilt-x', '0deg');
        earprintSlab.style.setProperty('--glare-o', '0');
      });
    }

    // Earprint finish switcher (Deep Purple / Holo / Gold)
    const finishBtns = Array.from(earprintPlate.querySelectorAll<HTMLButtonElement>('[data-finish-btn]'));
    const finishLabel = earprintPlate.querySelector<HTMLElement>('[data-finish-label]');
    const finishNames: Record<string, string> = {
      purple: 'DEEP PURPLE · 400H+',
      holo: 'HOLO · 2000H+',
      gold: 'GOLD · EPIC',
    };
    finishBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const f = btn.getAttribute('data-finish-btn') || 'purple';
        earprintPlate.setAttribute('data-finish', f);
        finishBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
        if (finishLabel) finishLabel.textContent = finishNames[f] || finishNames.purple;
      });
    });
  }

  // 1b. WeChat MCP interactive tool tabs + live GitHub Stars/Forks hydration
  const mcpPlate = document.querySelector<HTMLElement>('[data-mcp-plate]');
  if (mcpPlate) {
    const mcpTabs = Array.from(mcpPlate.querySelectorAll<HTMLButtonElement>('[data-mcp-tab]'));
    const mcpCall = mcpPlate.querySelector<HTMLElement>('[data-mcp-call]');
    const mcpResult = mcpPlate.querySelector<HTMLElement>('[data-mcp-result]');
    const mcpLatency = mcpPlate.querySelector<HTMLElement>('[data-mcp-latency]');
    mcpTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        mcpTabs.forEach((t) => t.setAttribute('aria-selected', t === tab ? 'true' : 'false'));
        if (mcpCall) mcpCall.textContent = tab.getAttribute('data-call') || '';
        if (mcpResult) mcpResult.textContent = tab.getAttribute('data-result') || '';
        if (mcpLatency) mcpLatency.textContent = tab.getAttribute('data-latency') || '';
      });
    });

    const statsEl = mcpPlate.querySelector<HTMLElement>('[data-mcp-github-stats]');
    if (statsEl) {
      fetch('https://api.github.com/repos/Popcornnnnnnnn/wechat-mcp', {
        headers: { Accept: 'application/vnd.github+json' },
        signal: AbortSignal.timeout(5000),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((repo) => {
          if (!repo || typeof repo.stargazers_count !== 'number') return;
          const stars = repo.stargazers_count.toLocaleString();
          const forks = typeof repo.forks_count === 'number' ? repo.forks_count.toLocaleString() : '0';
          statsEl.textContent = `★ ${stars} · ⑂ ${forks}`;
        })
        .catch(() => {
          /* keep fallback silently */
        });
    }
  }

  // 2. Daily Brief live JSON hydration (cleanly separates Issue № into masthead)
  const briefLink = document.getElementById('brief-plate-link') as HTMLAnchorElement | null;
  const briefTitle = document.getElementById('brief-plate-title');
  const briefDate = document.getElementById('brief-plate-date');
  const briefIssue = document.getElementById('brief-plate-issue');
  const feedUrl = briefLink?.getAttribute('data-brief-feed');
  if (feedUrl && briefLink && briefTitle && briefDate) {
    fetch(feedUrl, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(6000) })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const latest = Array.isArray(data?.items) ? data.items[0] : null;
        if (!latest || typeof latest.title !== 'string') return;
        const rawTitle = latest.title.trim();
        const match = rawTitle.match(/^(Issue\s*№?\s*\d+)\s*[:：]\s*(.+)$/i);
        if (match) {
          if (briefIssue) briefIssue.textContent = match[1].toUpperCase();
          briefTitle.textContent = match[2].trim();
        } else {
          briefTitle.textContent = rawTitle;
        }
        if (typeof latest.url === 'string' && latest.url.startsWith('https://')) {
          briefLink.href = latest.url;
        }
        if (typeof latest.date_published === 'string') {
          const cleanDate = latest.date_published.slice(0, 10);
          briefDate.textContent = cleanDate;
          briefDate.setAttribute('datetime', cleanDate);
        }
      })
      .catch(() => {
        /* keep baked-in fallback silently */
      });
  }

  // 2b. Quiet Shanghai live HH:MM clock on Plate 10 Contact
  const clockEl = document.querySelector<HTMLElement>('[data-shanghai-clock]');
  if (clockEl) {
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

  // 3. WordTail live Tab / click ghost-text completion
  const wtPlate = document.querySelector<HTMLElement>('[data-wordtail-plate]');
  const wtPrefix = wtPlate?.querySelector<HTMLElement>('[data-wt-prefix]');
  const wtGhost = wtPlate?.querySelector<HTMLElement>('[data-wt-ghost]');
  if (wtPlate && wtPrefix && wtGhost) {
    const pairs = [
      {
        prefix: wtPlate.getAttribute('data-prefix-a') || '',
        ghost: wtPlate.getAttribute('data-ghost-a') || '',
      },
      {
        prefix: wtPlate.getAttribute('data-prefix-b') || '',
        ghost: wtPlate.getAttribute('data-ghost-b') || '',
      },
    ];
    let step = 0;
    let accepted = false;
    let timer = 0;

    const triggerWordTail = () => {
      window.clearTimeout(timer);
      if (!accepted) {
        accepted = true;
        wtGhost.classList.add('is-accepted');
        timer = window.setTimeout(() => {
          step = (step + 1) % pairs.length;
          accepted = false;
          wtGhost.classList.remove('is-accepted');
          wtPrefix.textContent = pairs[step].prefix;
          wtGhost.textContent = pairs[step].ghost;
        }, 1250);
      } else {
        step = (step + 1) % pairs.length;
        accepted = false;
        wtGhost.classList.remove('is-accepted');
        wtPrefix.textContent = pairs[step].prefix;
        wtGhost.textContent = pairs[step].ghost;
      }
    };

    wtPlate.addEventListener('click', triggerWordTail);
    wtPlate.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerWordTail();
      }
    });
  }

  // 4. Port Tools row click toggle (Stack <-> PID)
  const portRows = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-port-row]'));
  portRows.forEach((row) => {
    row.addEventListener('click', () => {
      portRows.forEach((other) => {
        const isCurrent = other === row;
        other.setAttribute('aria-expanded', isCurrent ? 'true' : 'false');
        const meta = other.querySelector<HTMLElement>('[data-port-meta]');
        if (meta) {
          meta.textContent = isCurrent
            ? other.getAttribute('data-pid') || ''
            : other.getAttribute('data-stack') || '';
        }
      });
    });
  });

  // 4b. Watchpost draft-first triage toggle
  const wpPlate = document.querySelector<HTMLElement>('[data-watchpost-plate]');
  const wpBtn = document.querySelector<HTMLButtonElement>('[data-watchpost-approve]');
  if (wpPlate && wpBtn) {
    wpBtn.addEventListener('click', () => {
      const next = wpPlate.getAttribute('data-approved') !== 'true';
      wpPlate.setAttribute('data-approved', String(next));
      wpBtn.setAttribute('data-active', String(next));
      wpBtn.textContent = next
        ? wpBtn.getAttribute('data-label-approved') || 'Approved ✓'
        : wpBtn.getAttribute('data-label-default') || 'Approve draft';
    });
  }

  // 5. CLI Homebrew copy button (quiet inline state flip)
  document.querySelectorAll<HTMLButtonElement>('[data-copy-brew]').forEach((btn) => {
    let resetTimer = 0;
    btn.addEventListener('click', async () => {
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

  // 5b. WeChat Official Account copy button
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

  // 6. Locale switcher remembers choice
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
