interface BriefIssue {
  issue: string;
  date: string;
  title: string;
  bullets: string[];
  url: string;
}

const FEED_TIMEOUT = 6000;
const MAX_ISSUES = 3;
const MAX_BULLETS = 3;
const DRAG_ENGAGE_PX = 6;
const PEEL_COMMIT_THRESHOLD = 0.48;
const FLICK_VELOCITY = 1.8;
const HOVER_TEASE_FOLD = 0.09;
const FOLD_TRAVEL_RATIO = 0.52;

const PEEL_SPRING = { stiffness: 190, damping: 24 };
const SETTLE_SPRING = { stiffness: 150, damping: 13 };
const TEASE_SPRING = { stiffness: 120, damping: 18 };

const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const stripIssuePrefix = (rawTitle: string): { issue: string; title: string } => {
  const match = rawTitle.match(/^(Issue\s*№?\s*\d+)\s*[:：]\s*(.+)$/i);
  if (match) return { issue: match[1].toUpperCase(), title: match[2].trim() };
  return { issue: '', title: rawTitle.trim() };
};

const extractBullets = (contentText: string, summary: string): string[] => {
  const bullets: string[] = [];
  if (contentText) {
    for (const raw of contentText.split('\n')) {
      const line = raw.trim();
      if (!line.startsWith('- ')) continue;
      const cleaned = line
        .replace(/^- /, '')
        .replace(/\*\*/g, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .trim();
      if (cleaned.length >= 12) {
        bullets.push(cleaned);
        if (bullets.length >= MAX_BULLETS) break;
      }
    }
  }
  if (!bullets.length && summary) {
    const cleaned = summary.replace(/^- /, '').replace(/\*\*/g, '').trim();
    if (cleaned) bullets.push(cleaned);
  }
  return bullets;
};

const readFallbackIssues = (): BriefIssue[] => {
  const script = document.getElementById('brief-fallback-issues');
  if (!script) return [];
  try {
    const parsed: unknown = JSON.parse(script.textContent ?? '[]');
    if (!Array.isArray(parsed)) return [];
    const issues: BriefIssue[] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue;
      const rec = entry as Record<string, unknown>;
      const rawTitle = typeof rec.title === 'string' ? rec.title.trim() : '';
      if (!rawTitle) continue;
      const prefix = stripIssuePrefix(rawTitle);
      const issueLabel =
        typeof rec.issue === 'string' && rec.issue.trim() ? rec.issue.trim() : prefix.issue;
      const bullets = Array.isArray(rec.bullets)
        ? rec.bullets
            .filter((bullet): bullet is string => typeof bullet === 'string')
            .slice(0, MAX_BULLETS)
        : [];
      issues.push({
        issue: issueLabel || 'ISSUE',
        date: typeof rec.date === 'string' ? rec.date.slice(0, 10) : '',
        title: prefix.title,
        bullets,
        url: typeof rec.url === 'string' && rec.url.startsWith('https://') ? rec.url : '',
      });
    }
    return issues;
  } catch {
    return [];
  }
};

let foldInitialized = false;

export function initDailyBriefFold(): void {
  if (foldInitialized) return;
  const root = document.querySelector<HTMLElement>('[data-brief-fold-root]');
  if (!root) return;
  const stage = root.querySelector<HTMLElement>('[data-brief-stage]');
  const currentSlot = root.querySelector<HTMLElement>('[data-brief-current]');
  const underSlot = root.querySelector<HTMLElement>('[data-brief-under]');
  const flap = root.querySelector<HTMLElement>('[data-brief-flap]');
  if (!stage || !currentSlot || !underSlot || !flap) return;

  const slotToIssue = (slot: HTMLElement): BriefIssue | null => {
    const issue = slot.querySelector<HTMLElement>('[data-bf-issue]')?.textContent?.trim() ?? '';
    const title = slot.querySelector<HTMLElement>('[data-bf-title]')?.textContent?.trim() ?? '';
    if (!issue && !title) return null;
    const bullets = Array.from(
      slot.querySelectorAll<HTMLLIElement>('[data-bf-bullets] li'),
    )
      .map((li) => li.textContent?.trim() ?? '')
      .filter(Boolean)
      .slice(0, MAX_BULLETS);
    return {
      issue,
      date: slot.querySelector<HTMLElement>('[data-bf-date]')?.textContent?.trim() ?? '',
      title,
      bullets,
      url: slot.querySelector<HTMLAnchorElement>('[data-bf-link]')?.getAttribute('href') ?? '',
    };
  };

  const issues = readFallbackIssues();
  if (!issues.length) {
    const issue = slotToIssue(currentSlot);
    if (issue) issues.push(issue);
  }
  if (!issues.length) return;
  foldInitialized = true;

  let currentIndex = 0;
  let fold = 0;
  let foldVelocity = 0;
  let animating = false;
  let animationTarget = 0;
  let springStiffness = PEEL_SPRING.stiffness;
  let springDamping = PEEL_SPRING.damping;
  let onComplete: (() => void) | null = null;
  let rafId = 0;
  let lastFrameTime = 0;
  let pointerDown = false;
  let engaged = false;
  let dragging = false;
  let lastEngageTime = 0;
  let startX = 0;
  let startY = 0;
  let stageHeight = 1;
  let dragSamples: { t: number; f: number }[] = [];

  const renderBullets = (list: HTMLUListElement, bullets: string[]): void => {
    list.innerHTML = '';
    const source = bullets.length ? bullets.slice(0, MAX_BULLETS) : [''];
    source.forEach((text, index) => {
      const li = document.createElement('li');
      const num = document.createElement('span');
      num.className = 'bs-num';
      num.textContent = String(index + 1).padStart(2, '0');
      const body = document.createElement('span');
      body.textContent = text;
      li.append(num, body);
      list.appendChild(li);
    });
  }

  const renderIssue = (slot: HTMLElement, issue: BriefIssue): void => {
    const fill = (selector: string, value: string): void => {
      const el = slot.querySelector<HTMLElement>(selector);
      if (el) el.textContent = value;
    };
    fill('[data-bf-issue]', issue.issue);
    fill('[data-bf-title]', issue.title);
    const dateEl = slot.querySelector<HTMLElement>('[data-bf-date]');
    if (dateEl) {
      dateEl.textContent = issue.date;
      dateEl.setAttribute('datetime', issue.date);
    }
    const bulletsEl = slot.querySelector<HTMLUListElement>('[data-bf-bullets]');
    if (bulletsEl) renderBullets(bulletsEl, issue.bullets);
    const linkEl = slot.querySelector<HTMLAnchorElement>('[data-bf-link]');
    if (linkEl && issue.url) linkEl.href = issue.url;
  }

  const renderAll = (): void => {
    const current = issues[currentIndex]!;
    const next = issues[(currentIndex + 1) % issues.length]!;
    renderIssue(currentSlot, current);
    renderIssue(underSlot, next);

    const currentBullets = currentSlot.querySelector<HTMLUListElement>('[data-bf-bullets]');
    const flapBullets = root.querySelector<HTMLUListElement>('[data-bf-flap-bullets]');
    if (flapBullets && currentBullets) flapBullets.innerHTML = currentBullets.innerHTML;
    const currentLink = currentSlot.querySelector<HTMLAnchorElement>('[data-bf-link]');
    const flapLink = root.querySelector<HTMLAnchorElement>('[data-bf-flap-link]');
    if (flapLink && currentLink) flapLink.href = currentLink.href;
    root.querySelectorAll<HTMLElement>('[data-bf-under-issue]').forEach((el) => {
      el.textContent = next.issue;
    });
    root.querySelectorAll<HTMLElement>('[data-bf-under-title]').forEach((el) => {
      el.textContent = next.title;
    });

    root.querySelectorAll<HTMLElement>('[data-bf-dot]').forEach((dot) => {
      const idx = Number.parseInt(dot.getAttribute('data-bf-dot') ?? '', 10);
      dot.setAttribute('aria-current', idx === currentIndex ? 'true' : 'false');
    });
  }

  const setFoldVisuals = (value: number): void => {
    stage.style.setProperty('--fold', value.toFixed(4));
    stage.style.setProperty('--peel-shadow', clamp(value, 0, 1).toFixed(4));
  }

  const startSpring = (
    target: number,
    stiffness: number,
    damping: number,
    done: (() => void) | null,
  ): void => {
    animationTarget = target;
    springStiffness = stiffness;
    springDamping = damping;
    onComplete = done;
    animating = true;
    if (!rafId) {
      lastFrameTime = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  const tick = (now: number): void => {
    rafId = 0;
    const dt = Math.min(48, lastFrameTime ? now - lastFrameTime : 16) / 1000;
    lastFrameTime = now;
    const accel = springStiffness * (animationTarget - fold) - springDamping * foldVelocity;
    foldVelocity += accel * dt;
    fold += foldVelocity * dt;
    if (fold < -0.1) {
      fold = -0.1;
      foldVelocity *= -0.35;
    }
    if (Math.abs(animationTarget - fold) < 0.0015 && Math.abs(foldVelocity) < 0.02) {
      fold = animationTarget;
      foldVelocity = 0;
      setFoldVisuals(fold);
      animating = false;
      lastFrameTime = 0;
      const done = onComplete;
      onComplete = null;
      done?.();
      return;
    }
    setFoldVisuals(fold);
    rafId = requestAnimationFrame(tick);
  }

  const cancelAnimation = (): void => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    animating = false;
    onComplete = null;
    lastFrameTime = 0;
  }

  const advanceIndex = (steps: number): void => {
    currentIndex = (currentIndex + steps) % issues.length;
    renderAll();
  }

  const commitPeel = (after?: () => void): void => {
    if (dragging) return;
    if (prefersReducedMotion()) {
      cancelAnimation();
      fold = 0;
      foldVelocity = 0;
      setFoldVisuals(0);
      advanceIndex(1);
      after?.();
      return;
    }
    cancelAnimation();
    startSpring(1, PEEL_SPRING.stiffness, PEEL_SPRING.damping, () => {
      advanceIndex(1);
      fold = 0;
      foldVelocity = 0;
      setFoldVisuals(0);
      after?.();
    });
  }

  const settleBack = (): void => {
    if (prefersReducedMotion()) {
      cancelAnimation();
      fold = 0;
      foldVelocity = 0;
      setFoldVisuals(0);
      return;
    }
    startSpring(0, SETTLE_SPRING.stiffness, SETTLE_SPRING.damping, null);
  }

  const busyPeeling = (): boolean => animating && animationTarget === 1;

  // Hydrate from the live feed on top of the baked-in fallback markup.
  const feedUrl =
    root.getAttribute('data-brief-feed') || 'https://brief.popcornnn.xyz/feed.json';
  fetch(feedUrl, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(FEED_TIMEOUT),
  })
    .then((res) => (res.ok ? res.json() : null))
    .then((data: unknown) => {
      if (!data || typeof data !== 'object') return;
      const items = (data as { items?: unknown }).items;
      if (!Array.isArray(items)) return;
      const hydrated: BriefIssue[] = [];
      for (let i = 0; i < Math.min(MAX_ISSUES, items.length); i++) {
        const item = items[i];
        if (!item || typeof item !== 'object') continue;
        const rec = item as Record<string, unknown>;
        const rawTitle = typeof rec.title === 'string' ? rec.title.trim() : '';
        if (!rawTitle) continue;
        const prefix = stripIssuePrefix(rawTitle);
        const contentText = typeof rec.content_text === 'string' ? rec.content_text : '';
        const summary = typeof rec.summary === 'string' ? rec.summary : '';
        const urlValue = rec.url ?? rec.link;
        hydrated.push({
          issue: prefix.issue || rawTitle.slice(0, 24),
          date:
            typeof rec.date_published === 'string' ? rec.date_published.slice(0, 10) : '',
          title: prefix.title,
          bullets: extractBullets(contentText, summary),
          url: typeof urlValue === 'string' && urlValue.startsWith('https://') ? urlValue : '',
        });
      }
      if (!hydrated.length) return;
      issues.length = 0;
      issues.push(...hydrated);
      if (currentIndex >= issues.length) currentIndex = 0;
      renderAll();
    })
    .catch(() => {
      /* keep baked-in fallback silently */
    });

  // --- Drag-to-peel on the folding flap (vertical only; horizontal stays with the rail) ---
  flap.style.touchAction = 'pan-x';

  flap.addEventListener('pointerdown', (event) => {
    if (event.target instanceof Element && event.target.closest('a, button')) return;
    if (prefersReducedMotion()) return;
    pointerDown = true;
    engaged = false;
    startX = event.clientX;
    startY = event.clientY;
    stageHeight = stage.getBoundingClientRect().height || 1;
    dragSamples = [{ t: performance.now(), f: fold }];
    try {
      flap.setPointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
  });

  flap.addEventListener('pointermove', (event) => {
    if (!pointerDown) return;
    const dy = startY - event.clientY;
    const dx = event.clientX - startX;
    if (!engaged) {
      if (!(dy > DRAG_ENGAGE_PX && Math.abs(dy) > Math.abs(dx))) return;
      engaged = true;
      dragging = true;
      lastEngageTime = performance.now();
      stage.setAttribute('data-dragging', 'true');
      cancelAnimation();
    }
    fold = clamp(dy / (stageHeight * FOLD_TRAVEL_RATIO), 0, 1);
    foldVelocity = 0;
    setFoldVisuals(fold);
    const now = performance.now();
    dragSamples.push({ t: now, f: fold });
    while (dragSamples.length > 2 && now - dragSamples[0]!.t > 120) dragSamples.shift();
  });

  const endDrag = (event: PointerEvent): void => {
    if (!pointerDown) return;
    pointerDown = false;
    try {
      flap.releasePointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
    if (!engaged) return;
    engaged = false;
    dragging = false;
    stage.setAttribute('data-dragging', 'false');
    const now = performance.now();
    dragSamples.push({ t: now, f: fold });
    let flick = 0;
    const first = dragSamples[0];
    const span = first ? now - first.t : 0;
    if (first && span > 16) flick = (fold - first.f) / (span / 1000);
    if (fold >= PEEL_COMMIT_THRESHOLD || flick > FLICK_VELOCITY) commitPeel();
    else settleBack();
  };
  flap.addEventListener('pointerup', endDrag);
  flap.addEventListener('pointercancel', endDrag);

  // --- Dog-ear curl: hover tease + click-to-peel ---
  const curl = root.querySelector<HTMLElement>('[data-brief-curl]');
  curl?.addEventListener('pointerenter', () => {
    if (dragging || pointerDown || busyPeeling() || prefersReducedMotion()) return;
    if (animating) cancelAnimation();
    startSpring(HOVER_TEASE_FOLD, TEASE_SPRING.stiffness, TEASE_SPRING.damping, null);
  });
  curl?.addEventListener('pointerleave', () => {
    if (dragging || pointerDown || busyPeeling()) return;
    if (animating) cancelAnimation();
    startSpring(0, TEASE_SPRING.stiffness, TEASE_SPRING.damping, null);
  });
  curl?.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (performance.now() - lastEngageTime < 300) return;
    commitPeel();
  });

  // --- Controls outside the fold ---
  const cycleBtn = root.querySelector<HTMLButtonElement>('[data-brief-cycle]');
  cycleBtn?.addEventListener('click', (event) => {
    event.preventDefault();
    if (busyPeeling()) return;
    commitPeel();
  });

  const modeBtn = root.querySelector<HTMLButtonElement>('[data-brief-90s]');
  if (modeBtn) {
    modeBtn.setAttribute(
      'aria-pressed',
      root.getAttribute('data-mode') === '90s' ? 'true' : 'false',
    );
    modeBtn.addEventListener('click', () => {
      const wasOn = root.getAttribute('data-mode') === '90s';
      if (wasOn) root.removeAttribute('data-mode');
      else root.setAttribute('data-mode', '90s');
      modeBtn.setAttribute('aria-pressed', wasOn ? 'false' : 'true');
    });
  }

  root.querySelectorAll<HTMLButtonElement>('[data-bf-dot]').forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number.parseInt(dot.getAttribute('data-bf-dot') ?? '', 10);
      if (!Number.isFinite(idx)) return;
      const target = ((idx % issues.length) + issues.length) % issues.length;
      const steps = (target - currentIndex + issues.length) % issues.length;
      if (!steps || busyPeeling()) return;
      if (prefersReducedMotion()) {
        advanceIndex(steps);
        return;
      }
      let remaining = steps;
      const step = (): void => {
        remaining -= 1;
        if (remaining > 0) commitPeel(step);
      };
      commitPeel(step);
    });
  });

  stage.setAttribute('data-dragging', 'false');
  setFoldVisuals(0);
  renderAll();
}
