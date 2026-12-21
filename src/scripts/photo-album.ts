/**
 * Plate 05 · Photo Search — macOS Apple Photos Album Wall & Lightbox Viewer
 *
 * - Full-color 4×3 album grid of 12 real 35mm film photographs
 * - Translucent floating search bar + segmented scope filter
 * - Real getBoundingClientRect() FLIP damped-spring reflow on query/chip changes
 * - In-plate Apple Photos Lightbox viewer with calibrated Vision OCR vermilion
 *   bounding boxes, 12-thumbnail interactive filmstrip scrubber, and keyboard nav
 */

import { isAnimationFrozen } from './verify-params';

export interface PhotoAlbumOcrBox {
  label: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface PhotoAlbumFrame {
  id: string;
  src: string;
  title: string;
  date: string;
  lens: string;
  meta: string;
  keywords: string;
  isVideo?: boolean;
  duration?: string;
  ocrBox?: PhotoAlbumOcrBox;
  baseScore: string;
}

export interface PhotoAlbumMatch {
  index: number;
  score: string;
  path: 'VISUAL' | 'OCR' | 'VIDEO' | 'HYBRID';
}

export interface PhotoAlbumScope {
  id: string;
  label: string;
  query: string;
  latency: string;
  matches: PhotoAlbumMatch[];
}

export interface PhotoAlbumData {
  locale: 'en' | 'zh';
  albumTitle: string;
  albumSubtitle: string;
  placeholder: string;
  engineBadge: string;
  cosineLabel: string;
  indexedLabel: string;
  ocrPrefix: string;
  videoPrefix: string;
  closeLabel: string;
  clearLabel: string;
  hitUnit: string;
  noHitsLabel: string;
  scopes: PhotoAlbumScope[];
  frames: PhotoAlbumFrame[];
}

interface TileSpring {
  el: HTMLButtonElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  active: boolean;
}

const SPRING_K = 240;
const SPRING_C = 24;
const MAX_DT = 0.032;

const SCOPE_FALLBACK_RULES: { re: RegExp; scopeId: string }[] = [
  {
    re: /ocr|text|receipt|gate|board|book|monograph|design|48|b14|票|小票|文字|登机|机场|专著|书店|金额/i,
    scopeId: 'ocr',
  },
  {
    re: /video|mov|rain|night|neon|subway|train|tunnel|droplet|雨|夜|视频|地铁|列车|车窗|霓虹|光轨/i,
    scopeId: 'night',
  },
  {
    re: /minimal|fog|mist|coast|sea|snow|winter|pine|gallery|concrete|bench|极简|雾|海|雪|松|冬|美术馆|混凝土/i,
    scopeId: 'minimal',
  },
  {
    re: /gold|sun|sunset|warm|desk|coffee|light|skylight|shadow|日落|暖|阳光|书桌|咖啡|天光|午后/i,
    scopeId: 'golden',
  },
];

function readAlbumData(plate: HTMLElement): PhotoAlbumData | null {
  const scriptEl =
    plate.querySelector<HTMLScriptElement>('#photo-album-data') ??
    document.querySelector<HTMLScriptElement>('#photo-album-data');
  if (!scriptEl?.textContent) return null;
  try {
    const parsed = JSON.parse(scriptEl.textContent) as PhotoAlbumData;
    if (!parsed || !Array.isArray(parsed.frames) || !Array.isArray(parsed.scopes)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function escapeText(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });
}

function formatLatency(ms: number, hits: number, data: PhotoAlbumData): string {
  if (hits <= 0) return `${ms} ms · ${data.noHitsLabel}`;
  if (data.locale === 'zh') {
    return `${ms} ms · 命中 ${hits} 项`;
  }
  return `${ms} ms · ${hits} ${data.hitUnit}`;
}

function computeFreeTextMatches(
  rawQuery: string,
  data: PhotoAlbumData,
): { matches: PhotoAlbumMatch[]; latency: string; matchedScopeId: string | null } {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    const allScope = data.scopes.find((s) => s.id === 'all');
    return {
      matches: [],
      latency: allScope?.latency ?? data.albumSubtitle,
      matchedScopeId: 'all',
    };
  }

  const lower = trimmed.toLowerCase();

  // Exact match to a preset scope query or label
  const exactScope = data.scopes.find(
    (s) =>
      s.id !== 'all' &&
      (s.query.toLowerCase() === lower || s.label.toLowerCase() === lower),
  );
  if (exactScope) {
    return {
      matches: exactScope.matches,
      latency: exactScope.latency,
      matchedScopeId: exactScope.id,
    };
  }

  const tokens = lower
    .split(/[\s,，、·/]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);

  const scored: { index: number; rawScore: number; path: PhotoAlbumMatch['path'] }[] = [];

  data.frames.forEach((frame, index) => {
    const ocrLabel = (frame.ocrBox?.label ?? '').toLowerCase();
    const titleLower = frame.title.toLowerCase();
    const haystack = `${titleLower} ${frame.keywords.toLowerCase()} ${ocrLabel} ${frame.lens.toLowerCase()} ${frame.date.toLowerCase()}`;

    let score = 0;
    let isOcrHit = false;
    let isVideoHit = false;

    for (const token of tokens) {
      if (ocrLabel && ocrLabel.includes(token)) {
        score += 3.2;
        isOcrHit = true;
      } else if (titleLower.includes(token)) {
        score += 2.4;
      } else if (haystack.includes(token)) {
        score += 1.6;
      }
      if (frame.isVideo && /video|mov|rain|night|neon|train|subway|雨|夜|视频|地铁|车窗/.test(token)) {
        isVideoHit = true;
      }
      if (frame.ocrBox && /ocr|text|receipt|gate|monograph|design|小票|文字|登机|书/.test(token)) {
        isOcrHit = true;
      }
    }

    if (score > 0) {
      const path: PhotoAlbumMatch['path'] = isOcrHit
        ? 'OCR'
        : isVideoHit
          ? 'VIDEO'
          : frame.ocrBox && score > 2.6
            ? 'HYBRID'
            : 'VISUAL';
      scored.push({ index, rawScore: score, path });
    }
  });

  if (scored.length > 0) {
    scored.sort((a, b) => b.rawScore - a.rawScore || a.index - b.index);
    const top = scored.slice(0, 6);
    const maxRaw = top[0].rawScore || 1;
    const matches: PhotoAlbumMatch[] = top.map((item, rank) => {
      const normalized = 0.96 - rank * 0.032 - (1 - item.rawScore / maxRaw) * 0.06;
      const clamped = Math.max(0.76, Math.min(0.98, normalized));
      return {
        index: item.index,
        score: clamped.toFixed(2),
        path: item.path,
      };
    });
    const leadPath = matches[0].path;
    const ms =
      leadPath === 'OCR'
        ? 6 + (trimmed.length % 3)
        : leadPath === 'VIDEO'
          ? 16 + (trimmed.length % 4)
          : 11 + (trimmed.length % 5);
    return {
      matches,
      latency: formatLatency(ms, matches.length, data),
      matchedScopeId: null,
    };
  }

  // Fallback to semantic bucket if query contains broader thematic cue
  for (const rule of SCOPE_FALLBACK_RULES) {
    if (rule.re.test(trimmed)) {
      const scope = data.scopes.find((s) => s.id === rule.scopeId);
      if (scope) {
        return {
          matches: scope.matches,
          latency: scope.latency,
          matchedScopeId: scope.id,
        };
      }
    }
  }

  return {
    matches: [],
    latency: formatLatency(9, 0, data),
    matchedScopeId: null,
  };
}

export function initPhotoAlbum(): void {
  const plate = document.querySelector<HTMLElement>('[data-photo-album-plate]');
  if (!plate) return;

  const data = readAlbumData(plate);
  if (!data || data.frames.length === 0) return;

  const wall = plate.querySelector<HTMLElement>('[data-pa-wall]');
  const inputEl = plate.querySelector<HTMLInputElement>('[data-pa-input]');
  const clearBtn = plate.querySelector<HTMLButtonElement>('[data-pa-clear]');
  const latencyEl = plate.querySelector<HTMLElement>('[data-pa-latency]');
  const scopeBtns = Array.from(plate.querySelectorAll<HTMLButtonElement>('[data-pa-scope]'));
  const tilesByIndex = new Map<number, HTMLButtonElement>();

  plate.querySelectorAll<HTMLButtonElement>('[data-pa-tile]').forEach((tile) => {
    const idx = Number(tile.dataset.frameIndex);
    if (!Number.isNaN(idx)) {
      tilesByIndex.set(idx, tile);
    }
  });

  if (!wall || tilesByIndex.size === 0) return;

  // Lightbox elements
  const lightbox = plate.querySelector<HTMLElement>('[data-pa-lightbox]');
  const lbImg = plate.querySelector<HTMLImageElement>('[data-pa-lb-img]');
  const lbTitle = plate.querySelector<HTMLElement>('[data-pa-lb-title]');
  const lbSub = plate.querySelector<HTMLElement>('[data-pa-lb-sub]');
  const lbPill = plate.querySelector<HTMLElement>('[data-pa-lb-pill]');
  const lbOcr = plate.querySelector<HTMLElement>('[data-pa-lb-ocr]');
  const lbOcrTag = plate.querySelector<HTMLElement>('[data-pa-lb-ocr-tag]');
  const lbVideo = plate.querySelector<HTMLElement>('[data-pa-lb-video]');
  const lbStrip = plate.querySelector<HTMLElement>('[data-pa-lb-strip]');
  const lbMeta = plate.querySelector<HTMLElement>('[data-pa-lb-meta]');
  const lbCount = plate.querySelector<HTMLElement>('[data-pa-lb-count]');
  const lbClose = plate.querySelector<HTMLButtonElement>('[data-pa-lb-close]');
  const lbPrev = plate.querySelector<HTMLButtonElement>('[data-pa-lb-prev]');
  const lbNext = plate.querySelector<HTMLButtonElement>('[data-pa-lb-next]');

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isReduced = motionQuery.matches || isAnimationFrozen();
  motionQuery.addEventListener?.('change', (ev) => {
    isReduced = ev.matches || isAnimationFrozen();
  });

  // Active state
  let activeScopeId: string | null = 'all';
  let activeMatches = new Map<number, PhotoAlbumMatch>();
  let isFiltered = false;
  let currentOrder: number[] = data.frames.map((_, i) => i);
  let lightboxOpen = false;
  let lightboxFrameIndex = 0;
  let closeTimer = 0;
  let inputDebounce = 0;

  // Spring physics per tile for real FLIP reflow
  const springs = new Map<number, TileSpring>();
  tilesByIndex.forEach((el, idx) => {
    springs.set(idx, { el, x: 0, y: 0, vx: 0, vy: 0, active: false });
  });

  let springRaf = 0;
  let lastFrameTime = 0;

  const stepSprings = (now: number): void => {
    springRaf = 0;
    const dt = lastFrameTime ? Math.min(MAX_DT, (now - lastFrameTime) / 1000) : 0.016;
    lastFrameTime = now;

    let anyActive = false;
    springs.forEach((s) => {
      if (!s.active) return;
      const ax = -SPRING_K * s.x - SPRING_C * s.vx;
      const ay = -SPRING_K * s.y - SPRING_C * s.vy;
      s.vx += ax * dt;
      s.vy += ay * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      if (
        Math.abs(s.x) < 0.25 &&
        Math.abs(s.y) < 0.25 &&
        Math.abs(s.vx) < 0.8 &&
        Math.abs(s.vy) < 0.8
      ) {
        s.x = 0;
        s.y = 0;
        s.vx = 0;
        s.vy = 0;
        s.active = false;
        s.el.style.transform = '';
      } else {
        s.el.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0)`;
        anyActive = true;
      }
    });

    if (anyActive) {
      springRaf = window.requestAnimationFrame(stepSprings);
    } else {
      lastFrameTime = 0;
    }
  };

  const syncClearButton = (): void => {
    if (!clearBtn || !inputEl) return;
    clearBtn.hidden = inputEl.value.trim().length === 0;
  };

  const syncScopeButtons = (selectedId: string | null): void => {
    scopeBtns.forEach((btn) => {
      const id = btn.dataset.paScope ?? '';
      btn.setAttribute('aria-selected', selectedId === id ? 'true' : 'false');
    });
  };

  // Build 12-thumbnail interactive filmstrip once
  const stripThumbs: HTMLButtonElement[] = [];
  if (lbStrip) {
    lbStrip.textContent = '';
    data.frames.forEach((frame, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pa-lb-thumb';
      btn.dataset.thumbIndex = String(idx);
      btn.setAttribute('aria-label', frame.title);
      btn.setAttribute('aria-current', 'false');

      const img = document.createElement('img');
      img.src = frame.src;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      btn.appendChild(img);

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        renderLightboxFrame(idx);
      });

      lbStrip.appendChild(btn);
      stripThumbs.push(btn);
    });
  }

  const syncStripHits = (): void => {
    stripThumbs.forEach((btn, idx) => {
      btn.dataset.hit = isFiltered && activeMatches.has(idx) ? 'true' : 'false';
    });
  };

  const applyFilterWithFlip = (
    matches: PhotoAlbumMatch[],
    latencyText: string,
    selectedScopeId: string | null,
    filtered: boolean,
  ): void => {
    activeScopeId = selectedScopeId;
    isFiltered = filtered;
    activeMatches = new Map<number, PhotoAlbumMatch>();
    matches.forEach((m) => {
      if (m.index >= 0 && m.index < data.frames.length) {
        activeMatches.set(m.index, m);
      }
    });

    syncScopeButtons(selectedScopeId);
    if (latencyEl) {
      latencyEl.textContent = latencyText;
      latencyEl.dataset.filtered = filtered ? 'true' : 'false';
    }

    // Build target order: matched frames first (in score order), then remaining chronologically
    const matchedIndices: number[] = [];
    matches.forEach((m) => {
      if (
        m.index >= 0 &&
        m.index < data.frames.length &&
        !matchedIndices.includes(m.index)
      ) {
        matchedIndices.push(m.index);
      }
    });

    const nextOrder: number[] = [...matchedIndices];
    for (let i = 0; i < data.frames.length; i++) {
      if (!nextOrder.includes(i)) nextOrder.push(i);
    }

    // 1. FIRST — Measure current screen positions (compensating for plate rail scale)
    const wallRect = wall.getBoundingClientRect();
    const scaleX = wall.offsetWidth > 0 ? wallRect.width / wall.offsetWidth : 1;
    const scaleY = wall.offsetHeight > 0 ? wallRect.height / wall.offsetHeight : 1;

    const firstRects = new Map<number, DOMRect>();
    if (!isReduced) {
      tilesByIndex.forEach((el, idx) => {
        firstRects.set(idx, el.getBoundingClientRect());
      });
    }

    // 2. LAST — Reorder DOM nodes & update visual match states
    const orderChanged =
      nextOrder.length !== currentOrder.length ||
      nextOrder.some((v, i) => v !== currentOrder[i]);

    if (orderChanged) {
      const frag = document.createDocumentFragment();
      nextOrder.forEach((idx) => {
        const tile = tilesByIndex.get(idx);
        if (tile) frag.appendChild(tile);
      });
      wall.appendChild(frag);
      currentOrder = nextOrder;
    }

    tilesByIndex.forEach((tile, idx) => {
      const match = activeMatches.get(idx);
      const scoreTextEl = tile.querySelector<HTMLElement>('[data-pa-score-text]');
      if (!filtered) {
        tile.dataset.match = 'all';
        if (scoreTextEl) scoreTextEl.textContent = '';
      } else if (match) {
        tile.dataset.match = 'true';
        if (scoreTextEl) scoreTextEl.textContent = `${match.score} · ${match.path}`;
      } else {
        tile.dataset.match = 'false';
        if (scoreTextEl) scoreTextEl.textContent = '';
      }
    });

    syncStripHits();

    // 3. INVERT + 4. PLAY — Spring animate tiles from old rect to new rect
    if (!isReduced && orderChanged) {
      // Temporarily clear transform to read clean layout "Last" rect
      springs.forEach((s) => {
        s.el.style.transform = '';
      });

      let needsAnim = false;
      tilesByIndex.forEach((el, idx) => {
        const first = firstRects.get(idx);
        const spring = springs.get(idx);
        if (!first || !spring) return;
        const last = el.getBoundingClientRect();
        const dx = (first.left - last.left) / (scaleX || 1);
        const dy = (first.top - last.top) / (scaleY || 1);

        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
          spring.x = dx;
          spring.y = dy;
          spring.active = true;
          el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
          needsAnim = true;
        } else {
          spring.x = 0;
          spring.y = 0;
          spring.vx = 0;
          spring.vy = 0;
          spring.active = false;
        }
      });

      if (needsAnim && !springRaf) {
        lastFrameTime = 0;
        springRaf = window.requestAnimationFrame(stepSprings);
      }
    }

    // Keep lightbox metadata synced if open
    if (lightboxOpen) {
      renderLightboxFrame(lightboxFrameIndex);
    }
  };

  const selectScope = (scopeId: string): void => {
    const scope = data.scopes.find((s) => s.id === scopeId);
    if (!scope) return;
    if (inputEl) {
      inputEl.value = scope.id === 'all' ? '' : scope.query;
    }
    syncClearButton();
    applyFilterWithFlip(
      scope.id === 'all' ? [] : scope.matches,
      scope.latency,
      scope.id,
      scope.id !== 'all',
    );
  };

  // ---------------- Interactive Apple Photos Lightbox ----------------
  const renderLightboxFrame = (frameIndex: number): void => {
    const clamped =
      ((frameIndex % data.frames.length) + data.frames.length) % data.frames.length;
    lightboxFrameIndex = clamped;
    const frame = data.frames[clamped];
    const match = activeMatches.get(clamped);

    if (lbImg) {
      lbImg.src = frame.src;
      lbImg.alt = frame.title;
    }
    if (lbTitle) {
      lbTitle.textContent = frame.title;
    }
    if (lbSub) {
      lbSub.textContent = `${frame.date} · ${frame.lens}`;
    }
    if (lbPill) {
      if (match) {
        lbPill.hidden = false;
        lbPill.textContent = `${match.path} · ${match.score}`;
      } else if (frame.ocrBox) {
        lbPill.hidden = false;
        lbPill.textContent = `${data.ocrPrefix} · ${frame.ocrBox.label}`;
      } else {
        lbPill.hidden = true;
      }
    }

    // Calibrated Vision OCR vermilion bounding box
    if (lbOcr && lbOcrTag) {
      if (frame.ocrBox) {
        const { x0, y0, x1, y1, label } = frame.ocrBox;
        lbOcr.hidden = false;
        lbOcr.style.left = `${(x0 * 100).toFixed(2)}%`;
        lbOcr.style.top = `${(y0 * 100).toFixed(2)}%`;
        lbOcr.style.width = `${((x1 - x0) * 100).toFixed(2)}%`;
        lbOcr.style.height = `${((y1 - y0) * 100).toFixed(2)}%`;
        lbOcrTag.textContent = `${data.ocrPrefix} · ${label}`;
      } else {
        lbOcr.hidden = true;
      }
    }

    // Video keyframe indicator
    if (lbVideo) {
      if (frame.isVideo && frame.duration) {
        lbVideo.hidden = false;
        lbVideo.textContent = `▶ ${frame.duration} · ${data.videoPrefix}`;
      } else {
        lbVideo.hidden = true;
      }
    }

    // Sleek metadata footer
    if (lbMeta) {
      const cosineScore = match?.score ?? frame.baseScore;
      lbMeta.innerHTML = `${escapeText(frame.meta)} · <span class="pa-lb-meta-accent">${escapeText(data.cosineLabel)} ${escapeText(cosineScore)}</span>`;
    }

    if (lbCount) {
      lbCount.textContent = `${String(clamped + 1).padStart(2, '0')} / ${String(data.frames.length).padStart(2, '0')}`;
    }

    // Highlight active thumbnail in filmstrip scrubber (scroll strip directly without affecting rail scrollY)
    stripThumbs.forEach((btn, idx) => {
      const isCurrent = idx === clamped;
      btn.setAttribute('aria-current', isCurrent ? 'true' : 'false');
      if (isCurrent && lbStrip) {
        const targetLeft = btn.offsetLeft - (lbStrip.clientWidth - btn.offsetWidth) / 2;
        lbStrip.scrollTo({
          left: Math.max(0, targetLeft),
          behavior: isReduced ? 'auto' : 'smooth',
        });
      }
    });
  };

  const openLightbox = (frameIndex: number): void => {
    if (!lightbox) return;
    window.clearTimeout(closeTimer);
    lightboxOpen = true;
    lightbox.hidden = false;
    lightbox.setAttribute('aria-hidden', 'false');
    renderLightboxFrame(frameIndex);
    window.requestAnimationFrame(() => {
      if (lightboxOpen) {
        lightbox.dataset.open = 'true';
      }
    });
  };

  const closeLightbox = (): void => {
    if (!lightbox || !lightboxOpen) return;
    lightboxOpen = false;
    lightbox.dataset.open = 'false';
    lightbox.setAttribute('aria-hidden', 'true');
    const returnTile = tilesByIndex.get(lightboxFrameIndex);
    if (isReduced) {
      lightbox.hidden = true;
    } else {
      closeTimer = window.setTimeout(() => {
        if (!lightboxOpen) lightbox.hidden = true;
      }, 240);
    }
    returnTile?.focus({ preventScroll: true });
  };

  const stepLightbox = (delta: number): void => {
    const pos = currentOrder.indexOf(lightboxFrameIndex);
    const basePos = pos === -1 ? 0 : pos;
    const nextPos = (basePos + delta + currentOrder.length) % currentOrder.length;
    renderLightboxFrame(currentOrder[nextPos]);
  };

  // ---------------- Event Wiring ----------------
  scopeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.paScope;
      if (!id) return;
      if (id === activeScopeId && id !== 'all') {
        selectScope('all');
        return;
      }
      selectScope(id);
    });
  });

  if (inputEl) {
    inputEl.addEventListener('input', () => {
      syncClearButton();
      window.clearTimeout(inputDebounce);
      inputDebounce = window.setTimeout(() => {
        const val = inputEl.value;
        const result = computeFreeTextMatches(val, data);
        applyFilterWithFlip(
          result.matches,
          result.latency,
          result.matchedScopeId,
          val.trim().length > 0,
        );
      }, 85);
    });

    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (inputEl.value.trim().length > 0) {
          selectScope('all');
        } else {
          inputEl.blur();
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.stopPropagation();
      }
    });
  }

  clearBtn?.addEventListener('click', () => {
    selectScope('all');
    inputEl?.focus();
  });

  tilesByIndex.forEach((tile, idx) => {
    tile.addEventListener('click', () => {
      openLightbox(idx);
    });
  });

  lbClose?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeLightbox();
  });

  lbPrev?.addEventListener('click', (e) => {
    e.stopPropagation();
    stepLightbox(-1);
  });

  lbNext?.addEventListener('click', (e) => {
    e.stopPropagation();
    stepLightbox(1);
  });

  lightbox?.addEventListener('click', (e) => {
    const target = e.target;
    if (
      target === lightbox ||
      (target instanceof HTMLElement &&
        (target.classList.contains('pa-lb-stage-wrap') ||
          target.classList.contains('pa-lb-stage')))
    ) {
      closeLightbox();
    }
  });

  document.addEventListener(
    'keydown',
    (e) => {
      if (!lightboxOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        stepLightbox(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        stepLightbox(1);
      }
    },
    true,
  );

  // Initialize cleanly on 'all'
  syncClearButton();
  syncScopeButtons('all');
  syncStripHits();
}
