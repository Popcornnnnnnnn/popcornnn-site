import { isAnimationFrozen } from './verify-params';

export interface BriefDispatch {
  kicker: string;
  summary: string;
  detailTitle: string;
  detailBody: string;
  sourceLabel: string;
  sourceUrl: string;
}

export interface BriefIssue {
  issue: string;
  shortNum: string;
  date: string;
  title: string;
  leadSummary: string;
  dispatches: BriefDispatch[];
  url: string;
}

interface ParsedSection {
  heading: string;
  paragraphs: string[];
  primaryLabel: string;
  primaryUrl: string;
  tokens: Set<string>;
  bigrams: Set<string>;
  headingLower: string;
}

interface Vec2 {
  x: number;
  y: number;
}

const FEED_TIMEOUT_MS = 6000;
const MAX_ISSUES = 3;
const MAX_DISPATCHES = 3;
const COMMIT_PROGRESS_THRESHOLD = 0.28;
const FLICK_COMMIT_VELOCITY = 1.15;
const DRAG_ENGAGE_PX = 6;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches || isAnimationFrozen();

const stripMarkdown = (input: string): string =>
  input
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\u3000+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const truncateAtSentence = (text: string, maxChars: number): string => {
  const clean = text.trim();
  if (clean.length <= maxChars) return clean;
  const slice = clean.slice(0, maxChars);
  const stopIdx = Math.max(
    slice.lastIndexOf('。'),
    slice.lastIndexOf('！'),
    slice.lastIndexOf('？'),
    slice.lastIndexOf('. '),
  );
  if (stopIdx >= Math.floor(maxChars * 0.5)) {
    return slice.slice(0, stopIdx + 1).trim();
  }
  return `${slice.replace(/[，,、；;：:\s]+$/, '')}…`;
};

const extractHostLabel = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'brief.popcornnn.xyz';
  }
};

const stripIssuePrefix = (
  rawTitle: string,
  fallbackIndex: number,
): { issue: string; shortNum: string; title: string } => {
  const match = rawTitle.match(/^(Issue\s*№?\s*(\d+))\s*[:：]\s*(.+)$/i);
  if (match) {
    const num = match[2]!.padStart(3, '0');
    return {
      issue: `ISSUE № ${num}`,
      shortNum: `№ ${num}`,
      title: match[3]!.trim(),
    };
  }
  const numMatch = rawTitle.match(/№\s*(\d+)/);
  if (numMatch) {
    const num = numMatch[1]!.padStart(3, '0');
    return {
      issue: `ISSUE № ${num}`,
      shortNum: `№ ${num}`,
      title: rawTitle.trim(),
    };
  }
  return {
    issue: `ISSUE № ${String(fallbackIndex + 1).padStart(2, '0')}`,
    shortNum: `#${fallbackIndex + 1}`,
    title: rawTitle.trim(),
  };
};

const extractMatchFeatures = (text: string): { tokens: Set<string>; bigrams: Set<string> } => {
  const lower = text.toLowerCase();
  const tokens = new Set<string>();
  const latinMatches = lower.match(/[a-z0-9][a-z0-9.+-]{1,}/g);
  if (latinMatches) {
    for (const tok of latinMatches) {
      if (tok.length >= 2) tokens.add(tok);
    }
  }
  const bigrams = new Set<string>();
  const cjkChunks = text.match(/[\u4e00-\u9fff]{2,}/g);
  if (cjkChunks) {
    for (const chunk of cjkChunks) {
      for (let i = 0; i < chunk.length - 1; i++) {
        bigrams.add(chunk.slice(i, i + 2));
      }
    }
  }
  return { tokens, bigrams };
};

const parseDeepSections = (contentText: string): ParsedSection[] => {
  const sections: ParsedSection[] = [];
  if (!contentText) return sections;

  const lines = contentText.split('\n');
  let currentHeading = '';
  let currentLines: string[] = [];

  const flush = (): void => {
    if (!currentHeading) return;
    const rawBlock = currentLines.join('\n');
    const linkMatch = rawBlock.match(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/);
    const primaryUrl = linkMatch?.[2] ?? '';
    const primaryLabel = linkMatch?.[1] ? stripMarkdown(linkMatch[1]) : '';

    const paragraphs: string[] = [];
    for (const rawLine of currentLines) {
      const trimmed = rawLine.trim();
      if (!trimmed || trimmed.startsWith('![')) continue;
      if (trimmed.startsWith('## ')) break;
      const cleaned = stripMarkdown(trimmed.replace(/^- /, ''));
      if (cleaned.length >= 16) paragraphs.push(cleaned);
    }

    const combined = `${currentHeading} ${paragraphs.slice(0, 3).join(' ')}`;
    const features = extractMatchFeatures(combined);
    sections.push({
      heading: stripMarkdown(currentHeading),
      paragraphs,
      primaryLabel: primaryLabel || (primaryUrl ? extractHostLabel(primaryUrl) : ''),
      primaryUrl,
      tokens: features.tokens,
      bigrams: features.bigrams,
      headingLower: currentHeading.toLowerCase(),
    });
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith('### ')) {
      flush();
      currentHeading = trimmed.slice(4).trim();
      currentLines = [];
    } else if (trimmed.startsWith('## ')) {
      flush();
      currentHeading = '';
      currentLines = [];
    } else if (currentHeading) {
      currentLines.push(rawLine);
    }
  }
  flush();

  return sections;
};

const parseRawQuickBullets = (
  contentText: string,
  summary: string,
): { kicker: string; summary: string; raw: string }[] => {
  const result: { kicker: string; summary: string; raw: string }[] = [];

  if (contentText) {
    const lines = contentText.split('\n');
    let inQuickScan = false;
    let foundQuickHeader = false;

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (trimmed.startsWith('## ')) {
        if (/90\s*秒|速览|brief|summary/i.test(trimmed)) {
          inQuickScan = true;
          foundQuickHeader = true;
          continue;
        }
        if (inQuickScan) break;
      }
      if (foundQuickHeader && !inQuickScan) continue;
      if (!trimmed.startsWith('- ')) continue;

      const body = trimmed.slice(2).trim();
      const boldMatch = body.match(/^\*\*([^*]+)\*\*\s*(.*)$/);
      if (boldMatch) {
        const kicker = stripMarkdown(boldMatch[1]!);
        const rest = stripMarkdown(boldMatch[2]!).replace(/^[，,、；;：:。.\s]+/, '');
        if (kicker.length >= 4) {
          result.push({
            kicker,
            summary: rest || kicker,
            raw: `${kicker} ${rest}`,
          });
        }
      } else {
        const clean = stripMarkdown(body);
        if (clean.length >= 12) {
          result.push({ kicker: '', summary: clean, raw: clean });
        }
      }
      if (result.length >= MAX_DISPATCHES) break;
    }
  }

  if (!result.length && summary) {
    const clean = stripMarkdown(summary.replace(/^- /, ''));
    if (clean) result.push({ kicker: '', summary: clean, raw: clean });
  }

  return result;
};

const buildDispatchesFromFeedItem = (
  contentText: string,
  summary: string,
  issueUrl: string,
  isZh: boolean,
): { dispatches: BriefDispatch[]; leadSummary: string } => {
  const quickBullets = parseRawQuickBullets(contentText, summary);
  const sections = parseDeepSections(contentText);
  const usedSections = new Set<number>();

  // Pull a genuine narrative lead paragraph from the top story so the left deck never repeats bullet #1 verbatim
  const leadParagraph = sections[0]?.paragraphs[0] ?? '';
  const rawSummary = stripMarkdown(summary.replace(/^- /, ''));
  const leadCandidate =
    leadParagraph.length >= 24
      ? leadParagraph
      : rawSummary.length >= 22
        ? rawSummary
        : '';

  const dispatches = quickBullets.slice(0, MAX_DISPATCHES).map((bullet, idx) => {
    const features = extractMatchFeatures(bullet.raw);
    let bestIdx = -1;
    let bestScore = 0;

    for (let s = 0; s < sections.length; s++) {
      if (usedSections.has(s)) continue;
      const sec = sections[s]!;
      let score = 0;
      for (const tok of features.tokens) {
        if (sec.tokens.has(tok)) {
          score += sec.headingLower.includes(tok) ? 8 : 5;
        }
      }
      for (const bg of features.bigrams) {
        if (sec.bigrams.has(bg)) {
          score += sec.heading.includes(bg) ? 4 : 2;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestIdx = s;
      }
    }

    if (bestIdx === -1 || bestScore < 4) {
      const fallbackIdx = sections.findIndex((_, s) => !usedSections.has(s));
      bestIdx = fallbackIdx !== -1 ? fallbackIdx : idx;
    }

    const matched = sections[bestIdx];
    if (matched) usedSections.add(bestIdx);

    let detailBody = '';
    if (matched && matched.paragraphs.length) {
      // Avoid repeating the left lead paragraph if dispatch #1 matched section #0 and a 2nd paragraph exists
      const skipFirst = bestIdx === 0 && leadParagraph.length >= 24 && matched.paragraphs.length > 1;
      const first = matched.paragraphs[skipFirst ? 1 : 0]!;
      const second = matched.paragraphs[skipFirst ? 2 : 1] ?? '';
      const combined = first.length < 88 && second ? `${first} ${second}` : first;
      detailBody = truncateAtSentence(combined, 170);
    } else {
      detailBody = isZh
        ? `${bullet.summary} 点击下方链接阅读完整本期全文与原始信源注释。`
        : `${bullet.summary} Open the full issue for primary-source links and editorial notes.`;
    }

    const sourceUrl =
      matched?.primaryUrl && matched.primaryUrl.startsWith('https://')
        ? matched.primaryUrl
        : issueUrl;
    const sourceLabel =
      matched?.primaryLabel ||
      (sourceUrl ? extractHostLabel(sourceUrl) : 'brief.popcornnn.xyz');

    return {
      kicker: bullet.kicker,
      summary: bullet.summary,
      detailTitle: matched?.heading || bullet.kicker || (isZh ? '深度摘录' : 'Editorial Context'),
      detailBody,
      sourceLabel,
      sourceUrl,
    };
  });

  return {
    dispatches,
    leadSummary: truncateAtSentence(
      leadCandidate || dispatches[0]?.detailBody || dispatches[0]?.summary || '',
      132,
    ),
  };
};

const readFallbackIssues = (isZh: boolean): BriefIssue[] => {
  const script = document.getElementById('brief-fallback-issues');
  if (!script) return [];
  try {
    const parsed: unknown = JSON.parse(script.textContent ?? '[]');
    if (!Array.isArray(parsed)) return [];
    const issues: BriefIssue[] = [];

    parsed.slice(0, MAX_ISSUES).forEach((entry, idx) => {
      if (!entry || typeof entry !== 'object') return;
      const rec = entry as Record<string, unknown>;
      const rawTitle = typeof rec.title === 'string' ? rec.title.trim() : '';
      if (!rawTitle) return;

      const prefix = stripIssuePrefix(rawTitle, idx);
      const explicitIssue =
        typeof rec.issue === 'string' && rec.issue.trim() ? rec.issue.trim() : '';
      const issueLabel = explicitIssue || prefix.issue;
      const numMatch = issueLabel.match(/№\s*\d+/);
      const shortNum = numMatch ? numMatch[0] : prefix.shortNum;
      const url =
        typeof rec.url === 'string' && rec.url.startsWith('https://')
          ? rec.url
          : 'https://brief.popcornnn.xyz/';

      let dispatches: BriefDispatch[] = [];
      if (Array.isArray(rec.dispatches) && rec.dispatches.length) {
        dispatches = rec.dispatches
          .filter((d): d is Record<string, unknown> => Boolean(d && typeof d === 'object'))
          .slice(0, MAX_DISPATCHES)
          .map((d) => ({
            kicker: typeof d.kicker === 'string' ? d.kicker : '',
            summary: typeof d.summary === 'string' ? d.summary : '',
            detailTitle: typeof d.detailTitle === 'string' ? d.detailTitle : prefix.title,
            detailBody: typeof d.detailBody === 'string' ? d.detailBody : '',
            sourceLabel:
              typeof d.sourceLabel === 'string' ? d.sourceLabel : extractHostLabel(url),
            sourceUrl:
              typeof d.sourceUrl === 'string' && d.sourceUrl.startsWith('https://')
                ? d.sourceUrl
                : url,
          }));
      } else if (Array.isArray(rec.bullets)) {
        const bullets = rec.bullets
          .filter((b): b is string => typeof b === 'string' && b.trim().length > 0)
          .slice(0, MAX_DISPATCHES);
        dispatches = bullets.map((b) => {
          const splitMatch = b.match(/^([^。！？.!?]+[。！？.!?])\s*(.+)$/);
          const kicker = splitMatch ? splitMatch[1]!.trim() : '';
          const body = splitMatch ? splitMatch[2]!.trim() : b.trim();
          return {
            kicker,
            summary: body,
            detailTitle: kicker || prefix.title,
            detailBody: isZh
              ? `${b} 已锚定原始发布链接与修订提交，完整上下文见本期归档页。`
              : `${b} Primary source pinned at morning compilation; open the issue archive for full citations.`,
            sourceLabel: extractHostLabel(url),
            sourceUrl: url,
          };
        });
      }

      if (!dispatches.length) {
        dispatches.push({
          kicker: '',
          summary: prefix.title,
          detailTitle: prefix.title,
          detailBody: isZh
            ? '本期晨报已归档至 brief.popcornnn.xyz，包含完整一手信源与编校摘录。'
            : 'Full edition archived at brief.popcornnn.xyz with commit-pinned primary sources.',
          sourceLabel: extractHostLabel(url),
          sourceUrl: url,
        });
      }

      const explicitLead =
        typeof rec.summary === 'string' && rec.summary.trim()
          ? stripMarkdown(rec.summary)
          : '';
      const leadSummary =
        explicitLead ||
        (dispatches[0]
          ? dispatches[0].kicker
            ? `${dispatches[0].kicker} ${dispatches[0].summary}`
            : dispatches[0].summary
          : prefix.title);

      issues.push({
        issue: issueLabel,
        shortNum,
        date: typeof rec.date === 'string' ? rec.date.slice(0, 10) : '',
        title: prefix.title,
        leadSummary: truncateAtSentence(leadSummary, 128),
        dispatches,
        url,
      });
    });

    return issues;
  } catch {
    return [];
  }
};

/* ---------------- Curved Paper-Curl Geometry Helpers ---------------- */

interface SplitResult {
  keepPoly: Vec2[];
  peelPoly: Vec2[];
  foldA: Vec2 | null;
  foldB: Vec2 | null;
}

const clipRectAgainstFold = (
  w: number,
  h: number,
  mid: Vec2,
  normal: Vec2,
): SplitResult => {
  const rect: Vec2[] = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ];

  const signedDist = (p: Vec2): number =>
    (p.x - mid.x) * normal.x + (p.y - mid.y) * normal.y;

  const clipHalf = (keepNegative: boolean): { poly: Vec2[]; crossings: Vec2[] } => {
    const out: Vec2[] = [];
    const crossings: Vec2[] = [];
    for (let i = 0; i < rect.length; i++) {
      const curr = rect[i]!;
      const next = rect[(i + 1) % rect.length]!;
      const dCurr = signedDist(curr);
      const dNext = signedDist(next);
      const inCurr = keepNegative ? dCurr <= 1e-6 : dCurr >= -1e-6;

      if (inCurr) out.push(curr);

      if ((dCurr < 0 && dNext > 0) || (dCurr > 0 && dNext < 0)) {
        const t = dCurr / (dCurr - dNext);
        const ix: Vec2 = {
          x: curr.x + (next.x - curr.x) * t,
          y: curr.y + (next.y - curr.y) * t,
        };
        out.push(ix);
        crossings.push(ix);
      } else if (Math.abs(dCurr) <= 1e-6) {
        crossings.push(curr);
      }
    }
    return { poly: out, crossings };
  };

  const neg = clipHalf(true);
  const pos = clipHalf(false);

  const uniqueCrossings: Vec2[] = [];
  for (const pt of neg.crossings) {
    if (!uniqueCrossings.some((u) => Math.hypot(u.x - pt.x, u.y - pt.y) < 0.5)) {
      uniqueCrossings.push(pt);
    }
  }

  return {
    keepPoly: neg.poly,
    peelPoly: pos.poly,
    foldA: uniqueCrossings[0] ?? null,
    foldB: uniqueCrossings[1] ?? null,
  };
};

const reflectPoint = (p: Vec2, mid: Vec2, normal: Vec2): Vec2 => {
  const proj = (p.x - mid.x) * normal.x + (p.y - mid.y) * normal.y;
  return {
    x: p.x - 2 * proj * normal.x,
    y: p.y - 2 * proj * normal.y,
  };
};

const traceCurvedPolygon = (
  ctx: CanvasRenderingContext2D,
  poly: Vec2[],
  foldA: Vec2 | null,
  foldB: Vec2 | null,
  bowCtrl: Vec2 | null,
): void => {
  if (poly.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(poly[0]!.x, poly[0]!.y);

  for (let i = 0; i < poly.length; i++) {
    const curr = poly[i]!;
    const next = poly[(i + 1) % poly.length]!;
    const isFoldEdge =
      foldA &&
      foldB &&
      bowCtrl &&
      ((Math.hypot(curr.x - foldA.x, curr.y - foldA.y) < 1.2 &&
        Math.hypot(next.x - foldB.x, next.y - foldB.y) < 1.2) ||
        (Math.hypot(curr.x - foldB.x, curr.y - foldB.y) < 1.2 &&
          Math.hypot(next.x - foldA.x, next.y - foldA.y) < 1.2));

    if (isFoldEdge && bowCtrl) {
      ctx.quadraticCurveTo(bowCtrl.x, bowCtrl.y, next.x, next.y);
    } else {
      ctx.lineTo(next.x, next.y);
    }
  }
  ctx.closePath();
};

const wrapSimpleLines = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] => {
  const tokens = text.trim().match(/[A-Za-z0-9._%+-]+|\s+|./gu) ?? [];
  const lines: string[] = [];
  let current = '';

  for (const token of tokens) {
    if (!current && /^\s+$/.test(token)) continue;
    const candidate = current + token;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current.trimEnd());
      if (lines.length >= maxLines) {
        let last = lines[maxLines - 1]!;
        while (last.length > 2 && ctx.measureText(`${last}…`).width > maxWidth) {
          last = last.slice(0, -1).trimEnd();
        }
        lines[maxLines - 1] = `${last}…`;
        return lines;
      }
      current = /^\s+$/.test(token) ? '' : token;
    }
  }

  if (current.trim()) lines.push(current.trimEnd());
  return lines.slice(0, maxLines);
};

/* ---------------- Main Controller: initDailyBriefAB ---------------- */

let initialized = false;

export function initDailyBriefAB(): void {
  if (initialized) return;
  const root = document.querySelector<HTMLElement>('[data-brief-ab-root]');
  if (!root) return;
  initialized = true;

  const isZh =
    root.getAttribute('data-locale') === 'zh' ||
    document.documentElement.lang.toLowerCase().startsWith('zh');

  const issues = readFallbackIssues(isZh);
  if (!issues.length) return;

  let currentIndex = 0;
  let activeMode: 'full' | '90s' =
    root.getAttribute('data-db-mode') === '90s' ? '90s' : 'full';
  let expandedDispatchIndex = activeMode === 'full' ? 0 : -1;
  let isLiveHydrated = false;
  let isVisible = true;

  // --- Editorial DOM references ---
  const issuePillsWrap = root.querySelector<HTMLElement>('[data-db-issue-pills]');
  const modeBtns = root.querySelectorAll<HTMLButtonElement>('[data-db-mode-btn]');
  const editorialEl = root.querySelector<HTMLElement>('[data-db-editorial]');
  const dateEl = root.querySelector<HTMLElement>('[data-db-date]');
  const liveDot = root.querySelector<HTMLElement>('[data-db-live-dot]');
  const issueLabelEl = root.querySelector<HTMLElement>('[data-db-issue-label]');
  const headlineEl = root.querySelector<HTMLElement>('[data-db-headline]');
  const leadSummaryEl = root.querySelector<HTMLElement>('[data-db-lead-summary]');
  const dispatchesList = root.querySelector<HTMLOListElement>('[data-db-dispatches]');
  const readLink = root.querySelector<HTMLAnchorElement>('[data-db-read-link]');

  // --- Curved Corner Overlay DOM references ---
  const curlCanvas = root.querySelector<HTMLCanvasElement>('#brief-curl-overlay');
  const cornerHandle = root.querySelector<HTMLButtonElement>('[data-db-corner-handle]');

  // ================= Measured-Height Dispatch Accordion =================

  const collapseDrawer = (item: HTMLLIElement, immediate = false): void => {
    const trigger = item.querySelector<HTMLButtonElement>('.db-dispatch__trigger');
    const drawer = item.querySelector<HTMLElement>('[data-db-drawer]');
    item.setAttribute('data-expanded', 'false');
    trigger?.setAttribute('aria-expanded', 'false');
    if (!drawer) return;

    if (immediate || prefersReducedMotion()) {
      drawer.style.height = '0px';
      return;
    }

    drawer.style.height = `${drawer.scrollHeight}px`;
    void drawer.offsetHeight;
    drawer.style.height = '0px';
  };

  const expandDrawer = (item: HTMLLIElement, immediate = false): void => {
    const trigger = item.querySelector<HTMLButtonElement>('.db-dispatch__trigger');
    const drawer = item.querySelector<HTMLElement>('[data-db-drawer]');
    const inner = item.querySelector<HTMLElement>('.db-dispatch__drawer-inner');
    item.setAttribute('data-expanded', 'true');
    trigger?.setAttribute('aria-expanded', 'true');
    if (!drawer || !inner) return;

    if (immediate || prefersReducedMotion()) {
      drawer.style.height = 'auto';
      return;
    }

    drawer.style.height = '0px';
    void drawer.offsetHeight;
    drawer.style.height = `${inner.scrollHeight}px`;

    const onEnd = (event: TransitionEvent): void => {
      if (event.propertyName !== 'height') return;
      drawer.removeEventListener('transitionend', onEnd);
      if (item.getAttribute('data-expanded') === 'true') {
        drawer.style.height = 'auto';
      }
    };
    drawer.addEventListener('transitionend', onEnd);
  };

  const toggleDispatch = (idx: number): void => {
    if (!dispatchesList) return;
    const items = Array.from(dispatchesList.querySelectorAll<HTMLLIElement>('[data-db-dispatch]'));
    const clicked = items[idx];
    if (!clicked) return;

    const wasOpen = expandedDispatchIndex === idx;
    items.forEach((li, i) => {
      if (i !== idx && li.getAttribute('data-expanded') === 'true') {
        collapseDrawer(li);
      }
    });

    if (wasOpen) {
      expandedDispatchIndex = -1;
      collapseDrawer(clicked);
    } else {
      expandedDispatchIndex = idx;
      expandDrawer(clicked);
    }
  };

  // ================= Issue Pills & Unified Broadsheet Render =================

  const renderIssuePills = (): void => {
    if (!issuePillsWrap) return;
    issuePillsWrap.innerHTML = '';
    issues.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.className = 'db-issue-pill';
      btn.setAttribute('data-db-issue-idx', String(idx));
      btn.setAttribute('aria-selected', idx === currentIndex ? 'true' : 'false');
      btn.textContent = item.shortNum;
      btn.addEventListener('click', () => {
        if (idx === currentIndex) return;
        selectIssueWithCrossfade(idx);
      });
      issuePillsWrap.appendChild(btn);
    });
  };

  const renderBroadsheet = (): void => {
    const issue = issues[currentIndex];
    if (!issue) return;

    // Expand lead dispatch #01 by default in Full mode so the right column is richly composed with zero vertical voids
    const defaultOpenIdx = activeMode === 'full' ? 0 : -1;
    expandedDispatchIndex = defaultOpenIdx;

    if (dateEl) {
      dateEl.textContent = issue.date;
      dateEl.setAttribute('datetime', issue.date);
    }
    if (issueLabelEl) {
      issueLabelEl.textContent = isLiveHydrated
        ? `${issue.issue} · ${isZh ? '实时' : 'LIVE'}`
        : issue.issue;
    }
    if (headlineEl) {
      headlineEl.textContent = issue.title;
    }
    if (leadSummaryEl) {
      leadSummaryEl.textContent = issue.leadSummary;
    }
    if (readLink && issue.url) {
      readLink.href = issue.url;
    }

    if (issuePillsWrap) {
      issuePillsWrap.querySelectorAll<HTMLButtonElement>('[data-db-issue-idx]').forEach((btn) => {
        const idx = Number.parseInt(btn.getAttribute('data-db-issue-idx') ?? '', 10);
        btn.setAttribute('aria-selected', idx === currentIndex ? 'true' : 'false');
      });
    }

    const nextIssue = issues[(currentIndex + 1) % issues.length];
    if (cornerHandle && nextIssue) {
      const label = isZh
        ? `翻阅下期 ${nextIssue.shortNum}`
        : `Flip to next issue ${nextIssue.shortNum}`;
      cornerHandle.setAttribute('aria-label', label);
      cornerHandle.title = label;
    }

    if (!dispatchesList) return;
    dispatchesList.innerHTML = '';

    issue.dispatches.forEach((dispatch, idx) => {
      const isExpanded = idx === defaultOpenIdx;
      const li = document.createElement('li');
      li.className = 'db-dispatch';
      li.setAttribute('data-db-dispatch', String(idx));
      li.setAttribute('data-expanded', isExpanded ? 'true' : 'false');

      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'db-dispatch__trigger';
      trigger.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');

      const numSpan = document.createElement('span');
      numSpan.className = 'db-dispatch__num';
      numSpan.textContent = String(idx + 1).padStart(2, '0');

      const copySpan = document.createElement('span');
      copySpan.className = 'db-dispatch__copy';

      if (dispatch.kicker) {
        const kickerSpan = document.createElement('span');
        kickerSpan.className = 'db-dispatch__kicker';
        kickerSpan.textContent = dispatch.kicker;
        copySpan.appendChild(kickerSpan);
      }

      const summarySpan = document.createElement('span');
      summarySpan.className = 'db-dispatch__summary';
      summarySpan.textContent = dispatch.summary;
      copySpan.appendChild(summarySpan);

      const chevron = document.createElement('span');
      chevron.className = 'db-dispatch__chevron';
      chevron.setAttribute('aria-hidden', 'true');
      chevron.textContent = '+';

      trigger.append(numSpan, copySpan, chevron);
      trigger.addEventListener('click', () => toggleDispatch(idx));

      const drawer = document.createElement('div');
      drawer.className = 'db-dispatch__drawer';
      drawer.setAttribute('data-db-drawer', '');
      drawer.style.height = isExpanded ? 'auto' : '0px';

      const inner = document.createElement('div');
      inner.className = 'db-dispatch__drawer-inner';

      const box = document.createElement('div');
      box.className = 'db-excerpt-box';

      const title = document.createElement('p');
      title.className = 'db-excerpt-title';
      title.textContent = dispatch.detailTitle;

      const body = document.createElement('p');
      body.className = 'db-excerpt-body';
      body.textContent = dispatch.detailBody;

      const sourceLink = document.createElement('a');
      sourceLink.className = 'db-excerpt-source';
      sourceLink.href = dispatch.sourceUrl || issue.url;
      sourceLink.target = '_blank';
      sourceLink.rel = 'noopener noreferrer';
      sourceLink.textContent = isZh
        ? `一手信源：${dispatch.sourceLabel} ↗`
        : `Source: ${dispatch.sourceLabel} ↗`;

      box.append(title, body, sourceLink);
      inner.appendChild(box);
      drawer.appendChild(inner);
      li.append(trigger, drawer);
      dispatchesList.appendChild(li);
    });
  };

  let swapTimer = 0;
  const selectIssueWithCrossfade = (nextIdx: number): void => {
    const normalized = ((nextIdx % issues.length) + issues.length) % issues.length;
    if (normalized === currentIndex) return;

    if (!editorialEl || prefersReducedMotion()) {
      currentIndex = normalized;
      renderBroadsheet();
      drawCornerCurl();
      return;
    }

    if (swapTimer) window.clearTimeout(swapTimer);
    editorialEl.setAttribute('data-swapping', 'true');
    swapTimer = window.setTimeout(() => {
      swapTimer = 0;
      currentIndex = normalized;
      renderBroadsheet();
      drawCornerCurl();
      requestAnimationFrame(() => {
        editorialEl.setAttribute('data-swapping', 'false');
      });
    }, 130);
  };

  // ================= 90s / Full Reading Mode Switch =================

  const setReadingMode = (mode: 'full' | '90s'): void => {
    if (mode === activeMode) return;
    activeMode = mode;
    root.setAttribute('data-db-mode', mode);
    modeBtns.forEach((btn) => {
      btn.setAttribute(
        'aria-pressed',
        btn.getAttribute('data-db-mode-btn') === mode ? 'true' : 'false',
      );
    });

    if (!dispatchesList) return;
    const items = Array.from(dispatchesList.querySelectorAll<HTMLLIElement>('[data-db-dispatch]'));
    if (mode === '90s') {
      items.forEach((li) => collapseDrawer(li, true));
      expandedDispatchIndex = -1;
    } else if (items[0]) {
      items.forEach((li, i) => {
        if (i === 0) expandDrawer(li, true);
        else collapseDrawer(li, true);
      });
      expandedDispatchIndex = 0;
    }
  };

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-db-mode-btn');
      if (mode === '90s' || mode === 'full') setReadingMode(mode);
    });
  });

  // ================= Subtle Interactive Curved Paper-Curl Corner (Canvas 2D Overlay) =================

  let plateW = 0;
  let plateH = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let tipX = 0;
  let tipY = 0;
  let targetX = 0;
  let targetY = 0;
  let velX = 0;
  let velY = 0;
  let rafId = 0;
  let lastTs = 0;
  let curlMode: 'idle' | 'hover' | 'drag' | 'commit' | 'settle' = 'idle';

  let commitElapsed = 0;
  let commitDuration = 0.5;
  let commitStart: Vec2 = { x: 0, y: 0 };
  let commitCtrl: Vec2 = { x: 0, y: 0 };
  let commitEnd: Vec2 = { x: 0, y: 0 };

  let pointerDown = false;
  let pointerId = -1;
  let dragEngaged = false;
  let downClientX = 0;
  let downClientY = 0;
  let dragSamples: { t: number; progress: number }[] = [];

  const getIdleTip = (): Vec2 => ({
    x: plateW - clamp(plateW * 0.052, 26, 40),
    y: plateH - clamp(plateH * 0.068, 22, 36),
  });

  const getHoverTip = (): Vec2 => ({
    x: plateW - clamp(plateW * 0.135, 66, 102),
    y: plateH - clamp(plateH * 0.165, 58, 92),
  });

  const computeDragProgress = (x: number, y: number): number => {
    const denom = plateW * plateW + plateH * plateH;
    if (denom <= 0) return 0;
    return clamp(((plateW - x) * plateW + (plateH - y) * plateH) / denom, 0, 1);
  };

  const constrainTip = (rawX: number, rawY: number): Vec2 => {
    let x = Math.min(rawX, plateW - 4);
    let y = Math.min(rawY, plateH - 4);

    // Keep left spine intact while dragging
    const distB = Math.hypot(x, y - plateH);
    if (distB > plateW && distB > 0.001) {
      const s = plateW / distB;
      x *= s;
      y = plateH + (y - plateH) * s;
    }

    const diag = Math.hypot(plateW, plateH);
    const distT = Math.hypot(x, y);
    if (distT > diag && distT > 0.001) {
      const s = diag / distT;
      x *= s;
      y *= s;
    }

    return {
      x: clamp(x, -plateW * 0.25, plateW - 4),
      y: clamp(y, -plateH * 0.2, plateH - 4),
    };
  };

  const drawCornerCurl = (): void => {
    if (!curlCanvas || plateW <= 10 || plateH <= 10) return;
    const ctx = curlCanvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, plateW, plateH);

    const cx = plateW;
    const cy = plateH;
    const vx = cx - tipX;
    const vy = cy - tipY;
    const dist = Math.hypot(vx, vy);

    if (dist < 2.5) {
      ctx.restore();
      return;
    }

    const nx = vx / dist;
    const ny = vy / dist;
    const mid: Vec2 = { x: (cx + tipX) * 0.5, y: (cy + tipY) * 0.5 };
    const normal: Vec2 = { x: nx, y: ny };
    const split = clipRectAgainstFold(plateW, plateH, mid, normal);

    if (split.peelPoly.length < 3 || !split.foldA || !split.foldB) {
      ctx.restore();
      return;
    }

    const foldLen = Math.hypot(
      split.foldB.x - split.foldA.x,
      split.foldB.y - split.foldA.y,
    );
    const bowAmp = clamp(Math.min(dist * 0.022, foldLen * 0.028), 0, 8);
    const foldMid: Vec2 = {
      x: (split.foldA.x + split.foldB.x) * 0.5,
      y: (split.foldA.y + split.foldB.y) * 0.5,
    };
    const bowCtrl: Vec2 = {
      x: foldMid.x - nx * bowAmp,
      y: foldMid.y - ny * bowAmp,
    };

    const nextIssue = issues[(currentIndex + 1) % issues.length];
    const progress = computeDragProgress(tipX, tipY);
    const cs = getComputedStyle(root);
    const monoFont = cs.getPropertyValue('--font-mono').trim() || 'JetBrains Mono, monospace';
    const serifFont = cs.getPropertyValue('--font-serif').trim() || 'Fraunces, Georgia, serif';

    // 1. Exposed next-issue archival surface tucked underneath the lifted corner
    ctx.save();
    traceCurvedPolygon(ctx, split.peelPoly, split.foldA, split.foldB, bowCtrl);
    ctx.clip();

    const underGrad = ctx.createLinearGradient(mid.x, mid.y, cx, cy);
    underGrad.addColorStop(0, '#ebe6da');
    underGrad.addColorStop(0.55, '#f5f2e9');
    underGrad.addColorStop(1, '#faf8f2');
    ctx.fillStyle = underGrad;
    ctx.fillRect(0, 0, plateW, plateH);

    // Subtle crisp preview of the next real issue revealed as the corner opens
    if (nextIssue) {
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = '#ff4400';
      ctx.font = `700 ${dist > 90 ? 10.5 : 9}px ${monoFont}`;
      ctx.fillText(
        dist > 82 ? `NEXT · ${nextIssue.shortNum}` : nextIssue.shortNum,
        plateW - 12,
        plateH - 11,
      );

      if (dist > 105) {
        ctx.fillStyle = '#525252';
        ctx.font = `500 9.5px ${monoFont}`;
        ctx.fillText(nextIssue.date, plateW - 12, plateH - 27);
      }

      if (dist > 170) {
        const previewW = clamp(plateW * 0.42, 160, 290);
        ctx.fillStyle = '#0a0a0a';
        ctx.font = `600 15px ${serifFont}`;
        const lines = wrapSimpleLines(ctx, nextIssue.title, previewW, 2);
        lines.reverse().forEach((ln, li) => {
          ctx.fillText(ln, plateW - 14, plateH - 46 - li * 20);
        });
      }
    }

    // Soft cast shadow falling from the curved fold onto the exposed next sheet underneath
    const underShadowSpan = clamp(dist * 0.32, 14, 78);
    const castGrad = ctx.createLinearGradient(
      mid.x - nx * 2,
      mid.y - ny * 2,
      mid.x + nx * underShadowSpan,
      mid.y + ny * underShadowSpan,
    );
    const castAlpha = clamp(0.24 - progress * 0.08, 0.12, 0.24);
    castGrad.addColorStop(0, `rgba(12, 10, 6, ${castAlpha.toFixed(3)})`);
    castGrad.addColorStop(0.32, `rgba(12, 10, 6, ${(castAlpha * 0.38).toFixed(3)})`);
    castGrad.addColorStop(1, 'rgba(12, 10, 6, 0)');
    ctx.fillStyle = castGrad;
    ctx.fillRect(0, 0, plateW, plateH);
    ctx.restore();

    // 2. Reflected & cylindrically shaded back-side of the curled paper corner
    const flapPoly = split.peelPoly.map((pt) => reflectPoint(pt, mid, normal));
    let maxFlapDepth = 1;
    for (const pt of flapPoly) {
      const depth = -((pt.x - mid.x) * nx + (pt.y - mid.y) * ny);
      if (depth > maxFlapDepth) maxFlapDepth = depth;
    }

    // 2A: Soft curved drop shadow thrown by the lifted paper flap onto the broadsheet
    ctx.save();
    traceCurvedPolygon(ctx, flapPoly, split.foldA, split.foldB, bowCtrl);
    ctx.shadowColor = `rgba(14, 11, 7, ${clamp(0.16 + progress * 0.12, 0.16, 0.27).toFixed(3)})`;
    ctx.shadowBlur = clamp(10 + dist * 0.055, 10, 30);
    ctx.shadowOffsetX = -nx * clamp(dist * 0.025, 2.5, 11);
    ctx.shadowOffsetY = -ny * clamp(dist * 0.025, 2.5, 11) + 2;
    ctx.fillStyle = '#efece3';
    ctx.fill();
    ctx.restore();

    // 2B: Warm reverse uncoated stock + cylindrical highlight ridge gradient
    ctx.save();
    traceCurvedPolygon(ctx, flapPoly, split.foldA, split.foldB, bowCtrl);
    ctx.clip();

    ctx.fillStyle = '#efece3';
    ctx.fillRect(-plateW, -plateH, plateW * 3, plateH * 3);

    const cylGrad = ctx.createLinearGradient(
      mid.x,
      mid.y,
      mid.x - nx * maxFlapDepth,
      mid.y - ny * maxFlapDepth,
    );
    cylGrad.addColorStop(0, 'rgba(15, 12, 8, 0.19)');
    cylGrad.addColorStop(0.09, 'rgba(15, 12, 8, 0.05)');
    cylGrad.addColorStop(0.24, 'rgba(255, 253, 248, 0.72)');
    cylGrad.addColorStop(0.46, 'rgba(255, 252, 245, 0.15)');
    cylGrad.addColorStop(0.84, 'rgba(239, 236, 227, 0.02)');
    cylGrad.addColorStop(1, 'rgba(15, 12, 8, 0.08)');
    ctx.fillStyle = cylGrad;
    ctx.fillRect(-plateW, -plateH, plateW * 3, plateH * 3);
    ctx.restore();

    // 2C: Delicate hairline edge rim along the curled paper flap
    ctx.save();
    traceCurvedPolygon(ctx, flapPoly, split.foldA, split.foldB, bowCtrl);
    ctx.strokeStyle = 'rgba(10, 10, 10, 0.13)';
    ctx.lineWidth = 0.85;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  };

  const stopCurlLoop = (): void => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastTs = 0;
  };

  const scheduleCurlLoop = (): void => {
    if (rafId || !isVisible) return;
    lastTs = 0;
    rafId = requestAnimationFrame(tickCurl);
  };

  const startCurlAdvance = (): void => {
    if (prefersReducedMotion()) {
      stopCurlLoop();
      currentIndex = (currentIndex + 1) % issues.length;
      renderBroadsheet();
      const idle = getIdleTip();
      tipX = idle.x;
      tipY = idle.y;
      targetX = idle.x;
      targetY = idle.y;
      velX = 0;
      velY = 0;
      curlMode = 'idle';
      drawCornerCurl();
      return;
    }

    commitElapsed = 0;
    const progress = computeDragProgress(tipX, tipY);
    commitDuration = clamp(0.52 - progress * 0.2, 0.28, 0.52);
    commitStart = { x: tipX, y: tipY };
    commitCtrl = {
      x: Math.min(tipX - plateW * 0.24, plateW * 0.16),
      y: Math.min(tipY - plateH * 0.3, plateH * 0.1),
    };
    commitEnd = {
      x: -plateW * 1.15,
      y: -plateH * 1.15,
    };
    curlMode = 'commit';
    velX = 0;
    velY = 0;
    scheduleCurlLoop();
  };

  const tickCurl = (now: number): void => {
    rafId = 0;
    if (!isVisible) return;

    const dt = Math.min(40, lastTs ? now - lastTs : 16) / 1000;
    lastTs = now;

    if (curlMode === 'commit') {
      commitElapsed += dt;
      const rawT = clamp(commitElapsed / commitDuration, 0, 1);
      const t = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
      const omt = 1 - t;
      tipX = omt * omt * commitStart.x + 2 * omt * t * commitCtrl.x + t * t * commitEnd.x;
      tipY = omt * omt * commitStart.y + 2 * omt * t * commitCtrl.y + t * t * commitEnd.y;

      // Crossfade the underlying broadsheet seamlessly right as the curved paper sweeps past center
      if (rawT >= 0.45 && editorialEl && editorialEl.getAttribute('data-swapping') !== 'true') {
        editorialEl.setAttribute('data-swapping', 'true');
      }

      drawCornerCurl();

      if (rawT >= 1) {
        currentIndex = (currentIndex + 1) % issues.length;
        renderBroadsheet();
        requestAnimationFrame(() => {
          editorialEl?.setAttribute('data-swapping', 'false');
        });
        const idle = getIdleTip();
        tipX = plateW - 4;
        tipY = plateH - 4;
        targetX = idle.x;
        targetY = idle.y;
        velX = 0;
        velY = 0;
        curlMode = 'settle';
        scheduleCurlLoop();
        return;
      }

      rafId = requestAnimationFrame(tickCurl);
      return;
    }

    if (curlMode === 'drag') {
      const follow = 1 - Math.exp(-26 * dt);
      tipX = lerp(tipX, targetX, follow);
      tipY = lerp(tipY, targetY, follow);
      drawCornerCurl();
      if (Math.hypot(targetX - tipX, targetY - tipY) > 0.25 || dragEngaged) {
        rafId = requestAnimationFrame(tickCurl);
      }
      return;
    }

    const stiffness = curlMode === 'hover' ? 155 : 185;
    const damping = curlMode === 'hover' ? 20 : 22;
    const ax = stiffness * (targetX - tipX) - damping * velX;
    const ay = stiffness * (targetY - tipY) - damping * velY;
    velX += ax * dt;
    velY += ay * dt;
    tipX += velX * dt;
    tipY += velY * dt;

    if (tipX > plateW - 2) {
      tipX = plateW - 2;
      velX *= -0.25;
    }
    if (tipY > plateH - 2) {
      tipY = plateH - 2;
      velY *= -0.25;
    }

    drawCornerCurl();

    if (Math.hypot(targetX - tipX, targetY - tipY) < 0.25 && Math.hypot(velX, velY) < 0.6) {
      tipX = targetX;
      tipY = targetY;
      velX = 0;
      velY = 0;
      if (curlMode === 'settle') curlMode = 'idle';
      drawCornerCurl();
      return; // Zero idle rAF once settled
    }

    rafId = requestAnimationFrame(tickCurl);
  };

  const resizeCurlOverlay = (): void => {
    if (!curlCanvas) return;
    const rect = root.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    plateW = rect.width;
    plateH = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    curlCanvas.width = Math.round(plateW * dpr);
    curlCanvas.height = Math.round(plateH * dpr);

    if (curlMode !== 'drag' && curlMode !== 'commit') {
      const idle = getIdleTip();
      tipX = idle.x;
      tipY = idle.y;
      targetX = idle.x;
      targetY = idle.y;
    }
    drawCornerCurl();
  };

  if (cornerHandle) {
    cornerHandle.addEventListener('pointerenter', () => {
      if (dragEngaged || curlMode === 'commit' || prefersReducedMotion()) return;
      const hover = getHoverTip();
      targetX = hover.x;
      targetY = hover.y;
      curlMode = 'hover';
      scheduleCurlLoop();
    });

    cornerHandle.addEventListener('pointerleave', () => {
      if (dragEngaged || curlMode === 'commit') return;
      const idle = getIdleTip();
      targetX = idle.x;
      targetY = idle.y;
      curlMode = 'settle';
      scheduleCurlLoop();
    });

    cornerHandle.addEventListener('pointerdown', (event) => {
      if (curlMode === 'commit') return;
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      event.stopPropagation();

      pointerDown = true;
      pointerId = event.pointerId;
      dragEngaged = false;
      downClientX = event.clientX;
      downClientY = event.clientY;
      dragSamples = [{ t: performance.now(), progress: computeDragProgress(tipX, tipY) }];
      try {
        cornerHandle.setPointerCapture(event.pointerId);
      } catch {
        /* ignore */
      }
    });

    cornerHandle.addEventListener('pointermove', (event) => {
      if (!pointerDown || event.pointerId !== pointerId) return;
      const dx = event.clientX - downClientX;
      const dy = event.clientY - downClientY;

      if (!dragEngaged) {
        if (Math.hypot(dx, dy) < DRAG_ENGAGE_PX) return;
        dragEngaged = true;
        curlMode = 'drag';
        cornerHandle.setAttribute('data-dragging', 'true');
      }

      event.stopPropagation();
      const rect = root.getBoundingClientRect();
      const clamped = constrainTip(event.clientX - rect.left, event.clientY - rect.top);
      targetX = clamped.x;
      targetY = clamped.y;

      const now = performance.now();
      dragSamples.push({ t: now, progress: computeDragProgress(clamped.x, clamped.y) });
      while (dragSamples.length > 2 && now - dragSamples[0]!.t > 120) {
        dragSamples.shift();
      }
      scheduleCurlLoop();
    });

    const endCornerPointer = (event: PointerEvent): void => {
      if (!pointerDown || event.pointerId !== pointerId) return;
      pointerDown = false;
      pointerId = -1;
      try {
        cornerHandle.releasePointerCapture(event.pointerId);
      } catch {
        /* ignore */
      }

      if (!dragEngaged) {
        // Click on the curved dog-ear corner smoothly turns to the next real issue!
        startCurlAdvance();
        return;
      }

      dragEngaged = false;
      cornerHandle.setAttribute('data-dragging', 'false');

      const now = performance.now();
      const progress = computeDragProgress(targetX, targetY);
      dragSamples.push({ t: now, progress });
      let velocity = 0;
      const first = dragSamples[0];
      if (first && now - first.t > 16) {
        velocity = (progress - first.progress) / ((now - first.t) / 1000);
      }

      if (progress >= COMMIT_PROGRESS_THRESHOLD || velocity >= FLICK_COMMIT_VELOCITY) {
        startCurlAdvance();
      } else {
        const idle = getIdleTip();
        targetX = idle.x;
        targetY = idle.y;
        curlMode = 'settle';
        scheduleCurlLoop();
      }
    };

    cornerHandle.addEventListener('pointerup', endCornerPointer);
    cornerHandle.addEventListener('pointercancel', endCornerPointer);
    cornerHandle.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (curlMode !== 'commit') startCurlAdvance();
      }
    });
  }

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => resizeCurlOverlay());
    ro.observe(root);
  }

  // ================= IntersectionObserver Guard =================

  if (typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (!isVisible) {
          stopCurlLoop();
        } else {
          if (plateW <= 10) resizeCurlOverlay();
          else drawCornerCurl();
          if (curlMode !== 'idle') scheduleCurlLoop();
        }
      },
      { threshold: 0.01 },
    );
    io.observe(root);
  }

  // ================= Single Live Feed Fetch (ZH Only; EN renders static English sample) =================

  const feedUrl = root.getAttribute('data-brief-feed');

  if (isZh && feedUrl) {
    fetch(feedUrl, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(FEED_TIMEOUT_MS),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: unknown) => {
        if (!data || typeof data !== 'object') return;
        const items = (data as { items?: unknown }).items;
        if (!Array.isArray(items)) return;

        const hydrated: BriefIssue[] = [];
        for (let i = 0; i < Math.min(MAX_ISSUES, items.length); i++) {
          const rawItem = items[i];
          if (!rawItem || typeof rawItem !== 'object') continue;
          const rec = rawItem as Record<string, unknown>;
          const rawTitle = typeof rec.title === 'string' ? rec.title.trim() : '';
          if (!rawTitle) continue;

          const prefix = stripIssuePrefix(rawTitle, i);
          const contentText = typeof rec.content_text === 'string' ? rec.content_text : '';
          const summary = typeof rec.summary === 'string' ? rec.summary : '';
          const rawUrl = rec.url ?? rec.link;
          const url =
            typeof rawUrl === 'string' && rawUrl.startsWith('https://')
              ? rawUrl
              : 'https://brief.popcornnn.xyz/';
          const date =
            typeof rec.date_published === 'string' ? rec.date_published.slice(0, 10) : '';

          const built = buildDispatchesFromFeedItem(contentText, summary, url, isZh);
          if (!built.dispatches.length) continue;

          hydrated.push({
            issue: prefix.issue,
            shortNum: prefix.shortNum,
            date,
            title: prefix.title,
            leadSummary: built.leadSummary,
            dispatches: built.dispatches,
            url,
          });
        }

        if (!hydrated.length) return;
        issues.length = 0;
        issues.push(...hydrated);
        isLiveHydrated = true;
        if (currentIndex >= issues.length) currentIndex = 0;
        liveDot?.setAttribute('data-live', 'true');

        renderIssuePills();
        renderBroadsheet();
        drawCornerCurl();
      })
      .catch(() => {
        /* retain baked-in fallback silently */
      });
  }

  // Initial synchronous render
  renderIssuePills();
  renderBroadsheet();
  resizeCurlOverlay();
}
