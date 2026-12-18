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
const COMMIT_PROGRESS_THRESHOLD = 0.42;
const FLICK_COMMIT_VELOCITY = 1.35;
const DRAG_ENGAGE_PX = 6;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  if (stopIdx >= Math.floor(maxChars * 0.52)) {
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
        const rest = stripMarkdown(boldMatch[2]!);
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
): BriefDispatch[] => {
  const quickBullets = parseRawQuickBullets(contentText, summary);
  const sections = parseDeepSections(contentText);
  const usedSections = new Set<number>();

  return quickBullets.slice(0, MAX_DISPATCHES).map((bullet, idx) => {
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
      const first = matched.paragraphs[0]!;
      const second = matched.paragraphs[1] ?? '';
      const combined =
        first.length < 95 && second ? `${first} ${second}` : first;
      detailBody = truncateAtSentence(combined, 185);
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

      issues.push({
        issue: issueLabel,
        shortNum,
        date: typeof rec.date === 'string' ? rec.date.slice(0, 10) : '',
        title: prefix.title,
        dispatches,
        url,
      });
    });

    return issues;
  } catch {
    return [];
  }
};

/* ---------------- Canvas 2D Broadsheet Renderer & Diagonal Curved Page-Curl Engine ---------------- */

const CLOSING_PUNCTUATION = new Set([
  '，',
  '。',
  '、',
  '；',
  '：',
  '！',
  '？',
  '）',
  '》',
  '」',
  '】',
  '”',
  '’',
  ',',
  '.',
  ';',
  ':',
  '!',
  '?',
  ')',
  ']',
]);

const tokenizeForWrap = (text: string): string[] => {
  const tokens: string[] = [];
  const regex = /[A-Za-z0-9._%+-]+|\s+|./gu;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    tokens.push(match[0]);
  }
  return tokens;
};

const wrapTextLines = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] => {
  const tokens = tokenizeForWrap(text.trim());
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]!;
    if (!current && /^\s+$/.test(token)) continue;
    const candidate = current + token;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else if (CLOSING_PUNCTUATION.has(token) && ctx.measureText(candidate).width <= maxWidth + 10) {
      current = candidate;
    } else {
      lines.push(current.trimEnd());
      if (lines.length >= maxLines) {
        const last = lines[maxLines - 1]!;
        let clipped = last;
        while (clipped.length > 2 && ctx.measureText(`${clipped}…`).width > maxWidth) {
          clipped = clipped.slice(0, -1).trimEnd();
        }
        lines[maxLines - 1] = `${clipped}…`;
        return lines;
      }
      current = /^\s+$/.test(token) ? '' : token;
    }
  }

  if (current.trim()) lines.push(current.trimEnd());
  return lines.slice(0, maxLines);
};

const drawTrackedCenteredText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  y: number,
  tracking: number,
): void => {
  const chars = Array.from(text);
  let totalWidth = 0;
  const widths: number[] = [];
  for (let i = 0; i < chars.length; i++) {
    const w = ctx.measureText(chars[i]!).width;
    widths.push(w);
    totalWidth += w + (i < chars.length - 1 ? tracking : 0);
  }
  let cursor = centerX - totalWidth * 0.5;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i]!, cursor, y);
    cursor += widths[i]! + tracking;
  }
};

const createPaperGrainPattern = (
  ctx: CanvasRenderingContext2D,
): CanvasPattern | null => {
  const tile = document.createElement('canvas');
  tile.width = 64;
  tile.height = 64;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;
  const img = tctx.createImageData(64, 64);
  const data = img.data;
  let seed = 1337;
  for (let i = 0; i < data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = (seed & 0xff) > 128 ? 255 : 24;
    data[i] = v;
    data[i + 1] = v - 4;
    data[i + 2] = v - 12;
    data[i + 3] = 6;
  }
  tctx.putImageData(img, 0, 0);
  return ctx.createPattern(tile, 'repeat');
};

interface SheetFonts {
  sans: string;
  serif: string;
  mono: string;
}

const renderBroadsheetToCanvas = (
  target: HTMLCanvasElement,
  issue: BriefIssue,
  w: number,
  h: number,
  dpr: number,
  fonts: SheetFonts,
  isZh: boolean,
  isNextUnderlay: boolean,
): void => {
  target.width = Math.max(1, Math.round(w * dpr));
  target.height = Math.max(1, Math.round(h * dpr));
  const ctx = target.getContext('2d');
  if (!ctx) return;

  ctx.save();
  ctx.scale(dpr, dpr);

  // Warm archival uncoated broadsheet stock
  const paperGrad = ctx.createLinearGradient(0, 0, 0, h);
  paperGrad.addColorStop(0, isNextUnderlay ? '#f8f5ee' : '#fbf9f3');
  paperGrad.addColorStop(1, isNextUnderlay ? '#f3efe5' : '#f7f4eb');
  ctx.fillStyle = paperGrad;
  ctx.fillRect(0, 0, w, h);

  const grain = createPaperGrainPattern(ctx);
  if (grain) {
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, w, h);
  }

  // Subtle inset border
  ctx.strokeStyle = 'rgba(10, 10, 10, 0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

  const padX = clamp(w * 0.044, 14, 30);
  const padTop = clamp(h * 0.052, 14, 24);
  const padBottom = clamp(h * 0.05, 14, 22);
  const innerW = w - padX * 2;
  const compact = w < 480;

  // --- Iconic Double-Rule Masthead ---
  const mastY = padTop + 11;
  ctx.textBaseline = 'middle';

  // Vermilion dot + issue label on left
  ctx.fillStyle = '#ff4400';
  ctx.beginPath();
  ctx.arc(padX + 3, mastY, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#404040';
  ctx.font = `600 ${compact ? 9.5 : 10.5}px ${fonts.mono}`;
  ctx.textAlign = 'left';
  ctx.fillText(issue.issue, padX + 11, mastY + 0.5);

  // Centered tracked serif masthead title
  if (!compact) {
    ctx.fillStyle = '#0a0a0a';
    ctx.font = `600 14px ${fonts.serif}`;
    drawTrackedCenteredText(ctx, 'THE DAILY BRIEF', w * 0.5, mastY, 2.4);
  }

  // Right date
  ctx.fillStyle = '#525252';
  ctx.font = `500 ${compact ? 9.5 : 10.5}px ${fonts.mono}`;
  ctx.textAlign = 'right';
  ctx.fillText(issue.date, w - padX, mastY + 0.5);

  // Iconic double rule
  const ruleY = mastY + 14;
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(padX, ruleY, innerW, 2);
  ctx.fillStyle = 'rgba(10, 10, 10, 0.25)';
  ctx.fillRect(padX, ruleY + 4.5, innerW, 0.9);

  // --- Content Region ---
  const bodyTop = ruleY + (compact ? 16 : 22);
  const footY = h - padBottom - 8;
  const bodyBottom = footY - 14;

  if (compact) {
    // Stacked narrow canvas layout for mobile
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#0a0a0a';
    ctx.font = `600 16px ${fonts.serif}`;
    const headLines = wrapTextLines(ctx, issue.title, innerW, 3);
    let cy = bodyTop;
    for (const line of headLines) {
      ctx.fillText(line, padX, cy);
      cy += 22;
    }

    cy += 8;
    ctx.fillStyle = 'rgba(10, 10, 10, 0.12)';
    ctx.fillRect(padX, cy, innerW, 1);
    cy += 11;

    const slotH = (bodyBottom - cy) / Math.max(1, issue.dispatches.length);
    issue.dispatches.forEach((d, idx) => {
      const y = cy + idx * slotH;
      if (y > bodyBottom - 20) return;
      ctx.fillStyle = '#ff4400';
      ctx.font = `700 9.5px ${fonts.mono}`;
      ctx.fillText(String(idx + 1).padStart(2, '0'), padX, y + 2);

      const textX = padX + 22;
      const textW = innerW - 22;
      ctx.fillStyle = '#1f1f1f';
      ctx.font = `500 11.5px ${fonts.sans}`;
      const combined = d.kicker ? `${d.kicker} ${d.summary}` : d.summary;
      const lines = wrapTextLines(ctx, combined, textW, 2);
      lines.forEach((ln, li) => {
        ctx.fillText(ln, textX, y + li * 16);
      });
    });
  } else {
    // Classic 2-Column Swiss Broadsheet Canvas Layout
    const leftW = Math.round(innerW * 0.36);
    const colGap = 22;
    const divX = padX + leftW + colGap * 0.5;
    const rightX = padX + leftW + colGap;
    const rightW = innerW - leftW - colGap;

    // Vertical column rule
    ctx.fillStyle = 'rgba(10, 10, 10, 0.12)';
    ctx.fillRect(divX, bodyTop, 1, bodyBottom - bodyTop);

    // Left column: Kicker + Bold Fraunces Headline + Editorial Seal
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#ff4400';
    ctx.font = `700 9.5px ${fonts.mono}`;
    ctx.fillText(
      isZh ? '上海早报 · 90 秒速览' : 'SHANGHAI · 90S DISPATCH',
      padX,
      bodyTop,
    );

    const headSize = clamp(w * 0.032, 19, 23);
    const headLineH = Math.round(headSize * (isZh ? 1.36 : 1.24));
    ctx.fillStyle = '#0a0a0a';
    ctx.font = `600 ${headSize}px ${fonts.serif}`;
    const headLines = wrapTextLines(ctx, issue.title, leftW, 5);
    headLines.forEach((line, li) => {
      ctx.fillText(line, padX, bodyTop + 20 + li * headLineH);
    });

    // Editorial provenance block near bottom of left column
    const sealY = bodyBottom - 44;
    ctx.fillStyle = 'rgba(10, 10, 10, 0.1)';
    ctx.fillRect(padX, sealY, leftW, 1);

    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(padX + 3, sealY + 15, 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#525252';
    ctx.font = `500 9.5px ${fonts.mono}`;
    ctx.fillText(
      isZh ? '提交锁定 · 一手信源' : 'COMMIT-PINNED · PRIMARY',
      padX + 11,
      sealY + 10.5,
    );

    ctx.fillStyle = '#8a8a8a';
    ctx.font = `400 10.5px ${fonts.sans}`;
    const deckLines = wrapTextLines(
      ctx,
      isZh ? '拖拽右下角或点击翻页检视往期真实报刊' : 'Drag the lower-right corner to peel this broadsheet.',
      leftW,
      2,
    );
    deckLines.forEach((ln, li) => {
      ctx.fillText(ln, padX, sealY + 25 + li * 14);
    });

    // Right column: 3 Live Numbered Dispatches
    const count = Math.max(1, issue.dispatches.length);
    const rowH = (bodyBottom - bodyTop) / count;

    issue.dispatches.forEach((d, idx) => {
      const rowTop = bodyTop + idx * rowH;

      if (idx > 0) {
        ctx.fillStyle = 'rgba(10, 10, 10, 0.09)';
        ctx.fillRect(rightX, rowTop - 6, rightW, 1);
      }

      // Vermilion mono index
      ctx.fillStyle = '#ff4400';
      ctx.font = `700 10.5px ${fonts.mono}`;
      ctx.fillText(String(idx + 1).padStart(2, '0'), rightX, rowTop + 3);

      const copyX = rightX + 26;
      const copyW = rightW - 26;
      let textY = rowTop + 1;

      if (d.kicker) {
        ctx.fillStyle = '#0a0a0a';
        ctx.font = `600 13px ${fonts.sans}`;
        const kLines = wrapTextLines(ctx, d.kicker, copyW, 1);
        ctx.fillText(kLines[0] ?? '', copyX, textY);
        textY += 19;
      }

      ctx.fillStyle = '#4a4a4a';
      ctx.font = `400 12px ${fonts.sans}`;
      const maxSummaryLines = d.kicker ? 2 : 3;
      const sLines = wrapTextLines(ctx, d.summary, copyW, maxSummaryLines);
      sLines.forEach((ln, li) => {
        ctx.fillText(ln, copyX, textY + li * 17.5);
      });
    });
  }

  // --- Bottom Colophon Rule ---
  ctx.fillStyle = 'rgba(10, 10, 10, 0.14)';
  ctx.fillRect(padX, footY - 9, innerW, 1);

  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#737373';
  ctx.font = `500 9.5px ${fonts.mono}`;
  ctx.textAlign = 'left';
  ctx.fillText('RSS · JSON · brief.popcornnn.xyz', padX, footY + 4);

  if (isNextUnderlay) {
    // Tantalizing vermilion next-issue preview stamp peeking cleanly in the bottom-right corner
    ctx.fillStyle = '#ff4400';
    ctx.font = `700 10px ${fonts.mono}`;
    ctx.textAlign = 'right';
    ctx.fillText(`NEXT · ${issue.shortNum}`, w - padX, footY + 4);
  } else {
    ctx.fillStyle = '#a09b90';
    ctx.font = `500 9.5px ${fonts.mono}`;
    ctx.textAlign = 'right';
    ctx.fillText(issue.shortNum, w - padX - 28, footY + 4);
  }

  ctx.restore();
};

/* ---------------- Exact Sutherland-Hodgman Half-Plane Clipping ---------------- */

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
    const n = rect.length;
    for (let i = 0; i < n; i++) {
      const curr = rect[i]!;
      const next = rect[(i + 1) % n]!;
      const dCurr = signedDist(curr);
      const dNext = signedDist(next);
      const inCurr = keepNegative ? dCurr <= 1e-6 : dCurr >= -1e-6;
      const inNext = keepNegative ? dNext <= 1e-6 : dNext >= -1e-6;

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

      void inNext;
    }
    return { poly: out, crossings };
  };

  const neg = clipHalf(true);
  const pos = clipHalf(false);

  // Deduplicate crossings to get clean fold endpoints A and B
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
  let activeVariant: 'a' | 'b' =
    root.getAttribute('data-db-variant') === 'b' ? 'b' : 'a';
  let activeMode: 'full' | '90s' =
    root.getAttribute('data-db-mode') === '90s' ? '90s' : 'full';
  let expandedDispatchIndex = -1;
  let isLiveHydrated = false;
  let isVisible = true;

  // --- Shared DOM references ---
  const switchBtns = root.querySelectorAll<HTMLButtonElement>('[data-db-switch]');
  const panelA = root.querySelector<HTMLElement>('[data-db-panel="a"]');
  const panelB = root.querySelector<HTMLElement>('[data-db-panel="b"]');
  const liveDot = root.querySelector<HTMLElement>('[data-db-live-dot]');
  const feedStatus = root.querySelector<HTMLElement>('[data-db-feed-status]');

  // --- Variant A DOM references ---
  const issuePillsWrap = root.querySelector<HTMLElement>('[data-db-issue-pills]');
  const modeBtns = root.querySelectorAll<HTMLButtonElement>('[data-db-mode-btn]');
  const editorialEl = root.querySelector<HTMLElement>('[data-db-editorial]');
  const dateEl = root.querySelector<HTMLElement>('[data-db-date]');
  const issueLabelEl = root.querySelector<HTMLElement>('[data-db-issue-label]');
  const headlineEl = root.querySelector<HTMLElement>('[data-db-headline]');
  const dispatchesList = root.querySelector<HTMLOListElement>('[data-db-dispatches]');
  const readLinkA = root.querySelector<HTMLAnchorElement>('[data-db-read-link]');

  // --- Variant B DOM references ---
  const curlStage = root.querySelector<HTMLElement>('[data-db-curl-stage]');
  const curlCanvas = root.querySelector<HTMLCanvasElement>('#brief-curl-canvas');
  const nextBtnB = root.querySelector<HTMLButtonElement>('[data-db-next]');
  const readLinkB = root.querySelector<HTMLAnchorElement>('[data-db-b-read-link]');
  const curlDots = root.querySelectorAll<HTMLButtonElement>('[data-db-curl-dot]');

  // ================= VARIANT A: Accordion & Editorial Rendering =================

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

    const currentHeight = drawer.scrollHeight;
    drawer.style.height = `${currentHeight}px`;
    void drawer.offsetHeight;
    drawer.style.height = '0px';
  };

  const expandDrawer = (item: HTMLLIElement): void => {
    const trigger = item.querySelector<HTMLButtonElement>('.db-dispatch__trigger');
    const drawer = item.querySelector<HTMLElement>('[data-db-drawer]');
    const inner = item.querySelector<HTMLElement>('.db-dispatch__drawer-inner');
    item.setAttribute('data-expanded', 'true');
    trigger?.setAttribute('aria-expanded', 'true');
    if (!drawer || !inner) return;

    if (prefersReducedMotion()) {
      drawer.style.height = 'auto';
      return;
    }

    drawer.style.height = '0px';
    void drawer.offsetHeight;
    const targetHeight = inner.scrollHeight;
    drawer.style.height = `${targetHeight}px`;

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

  const renderVariantA = (): void => {
    const issue = issues[currentIndex];
    if (!issue) return;

    expandedDispatchIndex = -1;

    if (dateEl) {
      dateEl.textContent = issue.date;
      dateEl.setAttribute('datetime', issue.date);
    }
    if (issueLabelEl) {
      issueLabelEl.textContent = issue.issue;
    }
    if (headlineEl) {
      headlineEl.textContent = issue.title;
    }
    if (readLinkA && issue.url) {
      readLinkA.href = issue.url;
    }
    if (feedStatus) {
      feedStatus.textContent = isLiveHydrated
        ? `${isZh ? '实时' : 'LIVE'} · ${issue.shortNum}`
        : issue.shortNum;
    }

    if (issuePillsWrap) {
      issuePillsWrap.querySelectorAll<HTMLButtonElement>('[data-db-issue-idx]').forEach((btn) => {
        const idx = Number.parseInt(btn.getAttribute('data-db-issue-idx') ?? '', 10);
        btn.setAttribute('aria-selected', idx === currentIndex ? 'true' : 'false');
      });
    }

    if (!dispatchesList) return;
    dispatchesList.innerHTML = '';

    issue.dispatches.forEach((dispatch, idx) => {
      const li = document.createElement('li');
      li.className = 'db-dispatch';
      li.setAttribute('data-db-dispatch', String(idx));
      li.setAttribute('data-expanded', 'false');

      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'db-dispatch__trigger';
      trigger.setAttribute('aria-expanded', 'false');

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
      renderVariantA();
      syncVariantBState(true);
      return;
    }

    if (swapTimer) window.clearTimeout(swapTimer);
    editorialEl.setAttribute('data-swapping', 'true');
    swapTimer = window.setTimeout(() => {
      swapTimer = 0;
      currentIndex = normalized;
      renderVariantA();
      syncVariantBState(true);
      requestAnimationFrame(() => {
        editorialEl.setAttribute('data-swapping', 'false');
      });
    }, 135);
  };

  // ================= VARIANT B: True Curved Canvas 2D Physical Page Curl =================

  const currentPageCanvas = document.createElement('canvas');
  const nextPageCanvas = document.createElement('canvas');

  let stageW = 0;
  let stageH = 0;
  let sheetX = 12;
  let sheetY = 8;
  let sheetW = 680;
  let sheetH = 440;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let pagesBaked = false;

  // Curl corner tip state (in sheet-local coords)
  let tipX = 640;
  let tipY = 404;
  let velX = 0;
  let velY = 0;
  let targetX = 640;
  let targetY = 404;

  // Animation & gesture state
  let rafId = 0;
  let lastTs = 0;
  let modeB: 'idle' | 'hover' | 'drag' | 'commit' | 'settle' = 'idle';
  let commitElapsed = 0;
  let commitDuration = 0.56;
  let commitStart: Vec2 = { x: 0, y: 0 };
  let commitCtrl: Vec2 = { x: 0, y: 0 };
  let commitEnd: Vec2 = { x: 0, y: 0 };
  let commitPendingSteps = 1;

  // Pointer tracking for horizontal scroll safeguard
  let pointerDown = false;
  let pointerId = -1;
  let dragEngaged = false;
  let downClientX = 0;
  let downClientY = 0;
  let downLocalX = 0;
  let downLocalY = 0;
  let startedInCurlZone = false;
  let dragSamples: { t: number; progress: number }[] = [];

  const getIdleTip = (): Vec2 => ({
    x: sheetW - clamp(sheetW * 0.056, 26, 44),
    y: sheetH - clamp(sheetH * 0.08, 22, 38),
  });

  const getHoverTip = (): Vec2 => ({
    x: sheetW - clamp(sheetW * 0.14, 62, 102),
    y: sheetH - clamp(sheetH * 0.17, 52, 84),
  });

  const getFonts = (): SheetFonts => {
    const cs = getComputedStyle(root);
    return {
      sans: cs.getPropertyValue('--font-sans').trim() || 'Inter, system-ui, sans-serif',
      serif: cs.getPropertyValue('--font-serif').trim() || 'Fraunces, Georgia, serif',
      mono: cs.getPropertyValue('--font-mono').trim() || 'JetBrains Mono, monospace',
    };
  };

  const constrainTipToSpine = (rawX: number, rawY: number): Vec2 => {
    // Clamp slightly inside corner so fold axis is always non-degenerate
    let x = Math.min(rawX, sheetW - 4);
    let y = Math.min(rawY, sheetH - 4);

    // Bottom spine anchor at (0, sheetH): distance <= sheetW
    const dxB = x;
    const dyB = y - sheetH;
    const distB = Math.hypot(dxB, dyB);
    if (distB > sheetW && distB > 0.001) {
      const s = sheetW / distB;
      x = dxB * s;
      y = sheetH + dyB * s;
    }

    // Top spine anchor at (0, 0): distance <= diagonal
    const diag = Math.hypot(sheetW, sheetH);
    const distT = Math.hypot(x, y);
    if (distT > diag && distT > 0.001) {
      const s = diag / distT;
      x *= s;
      y *= s;
    }

    return {
      x: clamp(x, -sheetW * 0.35, sheetW - 4),
      y: clamp(y, -sheetH * 0.25, sheetH - 4),
    };
  };

  const computeDragProgress = (x: number, y: number): number => {
    const denom = sheetW * sheetW + sheetH * sheetH;
    if (denom <= 0) return 0;
    const proj = ((sheetW - x) * sheetW + (sheetH - y) * sheetH) / denom;
    return clamp(proj, 0, 1);
  };

  const bakeBroadsheetPages = (): void => {
    if (sheetW <= 10 || sheetH <= 10) return;
    const current = issues[currentIndex];
    const next = issues[(currentIndex + 1) % issues.length];
    if (!current || !next) return;

    const fonts = getFonts();
    renderBroadsheetToCanvas(currentPageCanvas, current, sheetW, sheetH, dpr, fonts, isZh, false);
    renderBroadsheetToCanvas(nextPageCanvas, next, sheetW, sheetH, dpr, fonts, isZh, true);
    pagesBaked = true;
  };

  const syncVariantBChrome = (): void => {
    const current = issues[currentIndex];
    if (readLinkB && current?.url) readLinkB.href = current.url;
    curlDots.forEach((dot) => {
      const idx = Number.parseInt(dot.getAttribute('data-db-curl-dot') ?? '', 10);
      dot.setAttribute('aria-current', idx === currentIndex ? 'true' : 'false');
    });
  };

  const drawCurlFrame = (): void => {
    if (!curlCanvas || stageW <= 0 || stageH <= 0 || !pagesBaked) return;
    const ctx = curlCanvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, stageW, stageH);

    // Translate to sheet origin
    ctx.translate(sheetX, sheetY);

    // Layer 0A: Grounded paper stack elevation shadow on warm studio mat
    ctx.save();
    ctx.shadowColor = 'rgba(15, 12, 8, 0.16)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 9;
    ctx.fillStyle = '#f5f2ea';
    ctx.fillRect(0, 0, sheetW, sheetH);
    ctx.restore();

    // Layer 0B: Subtle stacked-sheet bottom lip
    ctx.fillStyle = '#e7e2d7';
    ctx.fillRect(2, sheetH, sheetW - 4, 2.5);

    // Layer 0C: Full-bleed NEXT REAL ISSUE underneath
    ctx.drawImage(nextPageCanvas, 0, 0, sheetW, sheetH);

    // Compute diagonal fold axis (perpendicular bisector between corner C and tip P)
    const cx = sheetW;
    const cy = sheetH;
    const vx = cx - tipX;
    const vy = cy - tipY;
    const dist = Math.hypot(vx, vy);

    if (dist < 2.5) {
      // Flat resting state (no curl)
      ctx.drawImage(currentPageCanvas, 0, 0, sheetW, sheetH);
      ctx.restore();
      return;
    }

    const nx = vx / dist;
    const ny = vy / dist;
    const mid: Vec2 = { x: (cx + tipX) * 0.5, y: (cy + tipY) * 0.5 };
    const normal: Vec2 = { x: nx, y: ny };

    const split = clipRectAgainstFold(sheetW, sheetH, mid, normal);

    // If current sheet is completely peeled off, only next issue remains!
    if (split.keepPoly.length < 3 || !split.foldA || !split.foldB) {
      ctx.restore();
      return;
    }

    const foldLen = Math.hypot(
      split.foldB.x - split.foldA.x,
      split.foldB.y - split.foldA.y,
    );
    // Subtle cylindrical curvature bow along the fold ridge
    const bowAmp = clamp(Math.min(dist * 0.022, foldLen * 0.028), 0, 8.5);
    const foldMid: Vec2 = {
      x: (split.foldA.x + split.foldB.x) * 0.5,
      y: (split.foldA.y + split.foldB.y) * 0.5,
    };
    const bowCtrl: Vec2 = {
      x: foldMid.x - nx * bowAmp,
      y: foldMid.y - ny * bowAmp,
    };

    const curlProgress = computeDragProgress(tipX, tipY);

    // Layer 1: Realistic soft drop shadow cast by the curled sheet onto the exposed NEXT ISSUE
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, sheetW, sheetH);
    ctx.clip();

    const underShadowSpan = clamp(dist * 0.34, 18, 92);
    const underGrad = ctx.createLinearGradient(
      mid.x - nx * 4,
      mid.y - ny * 4,
      mid.x + nx * underShadowSpan,
      mid.y + ny * underShadowSpan,
    );
    const underAlpha = clamp(0.24 - curlProgress * 0.08, 0.12, 0.25);
    underGrad.addColorStop(0, `rgba(12, 10, 6, ${underAlpha.toFixed(3)})`);
    underGrad.addColorStop(0.28, `rgba(12, 10, 6, ${(underAlpha * 0.42).toFixed(3)})`);
    underGrad.addColorStop(1, 'rgba(12, 10, 6, 0)');
    ctx.fillStyle = underGrad;
    ctx.fillRect(0, 0, sheetW, sheetH);
    ctx.restore();

    // Layer 2: Clipped CURRENT ISSUE on the unpeeled side of the curved fold axis
    ctx.save();
    traceCurvedPolygon(ctx, split.keepPoly, split.foldA, split.foldB, bowCtrl);
    ctx.clip();
    ctx.drawImage(currentPageCanvas, 0, 0, sheetW, sheetH);

    // Subtle bending shade on the current page approaching the lifted fold ridge
    const bendSpan = clamp(dist * 0.16, 12, 42);
    const bendGrad = ctx.createLinearGradient(
      mid.x - nx * bendSpan,
      mid.y - ny * bendSpan,
      mid.x + nx * 2,
      mid.y + ny * 2,
    );
    bendGrad.addColorStop(0, 'rgba(15, 12, 8, 0)');
    bendGrad.addColorStop(0.75, 'rgba(15, 12, 8, 0.045)');
    bendGrad.addColorStop(1, 'rgba(15, 12, 8, 0.14)');
    ctx.fillStyle = bendGrad;
    ctx.fillRect(0, 0, sheetW, sheetH);
    ctx.restore();

    // Layer 3: Reflected & Cylindrically Shaded BACK-SIDE of the Curled Paper Flap
    if (split.peelPoly.length >= 3) {
      const flapPoly = split.peelPoly.map((pt) => reflectPoint(pt, mid, normal));

      // Compute maximum perpendicular extent of the flap away from fold line (along -normal)
      let maxFlapDepth = 1;
      for (const pt of flapPoly) {
        const depth = -((pt.x - mid.x) * nx + (pt.y - mid.y) * ny);
        if (depth > maxFlapDepth) maxFlapDepth = depth;
      }

      // 3A: Soft elevated drop shadow cast by the curled flap onto the current sheet beneath it
      ctx.save();
      traceCurvedPolygon(ctx, flapPoly, split.foldA, split.foldB, bowCtrl);
      ctx.shadowColor = `rgba(14, 11, 7, ${clamp(0.16 + curlProgress * 0.12, 0.16, 0.28).toFixed(3)})`;
      ctx.shadowBlur = clamp(12 + dist * 0.05, 12, 34);
      ctx.shadowOffsetX = -nx * clamp(dist * 0.025, 3, 12);
      ctx.shadowOffsetY = -ny * clamp(dist * 0.025, 3, 12) + 3;
      ctx.fillStyle = '#efece3';
      ctx.fill();
      ctx.restore();

      // 3B: Reverse uncoated stock + mirrored ink bleed-through + cylindrical specular highlight
      ctx.save();
      traceCurvedPolygon(ctx, flapPoly, split.foldA, split.foldB, bowCtrl);
      ctx.clip();

      // Warm uncoated archival reverse paper stock
      ctx.fillStyle = '#efece3';
      ctx.fillRect(-sheetW, -sheetH, sheetW * 3, sheetH * 3);

      // Subtle mirrored newsprint bleed-through via exact 2D reflection matrix across (mid, normal)
      ctx.save();
      const dotMN = mid.x * nx + mid.y * ny;
      const a = 1 - 2 * nx * nx;
      const b = -2 * nx * ny;
      const c = -2 * nx * ny;
      const d = 1 - 2 * ny * ny;
      const e = 2 * dotMN * nx;
      const f = 2 * dotMN * ny;
      ctx.transform(a, b, c, d, e, f);
      ctx.globalAlpha = 0.11;
      ctx.drawImage(currentPageCanvas, 0, 0, sheetW, sheetH);
      ctx.restore();

      // Smooth cylindrical light-to-shadow gradient:
      // deep crease tuck -> luminous sunlit paper ridge -> warm reverse stock -> soft edge shadow
      const cylGrad = ctx.createLinearGradient(
        mid.x,
        mid.y,
        mid.x - nx * maxFlapDepth,
        mid.y - ny * maxFlapDepth,
      );
      cylGrad.addColorStop(0, 'rgba(15, 12, 8, 0.20)');
      cylGrad.addColorStop(0.08, 'rgba(15, 12, 8, 0.06)');
      cylGrad.addColorStop(0.22, 'rgba(255, 253, 248, 0.68)');
      cylGrad.addColorStop(0.42, 'rgba(255, 252, 245, 0.16)');
      cylGrad.addColorStop(0.82, 'rgba(239, 236, 227, 0.02)');
      cylGrad.addColorStop(1, 'rgba(15, 12, 8, 0.09)');
      ctx.fillStyle = cylGrad;
      ctx.fillRect(-sheetW, -sheetH, sheetW * 3, sheetH * 3);

      ctx.restore();

      // 3C: Crisp hairline paper edge rim along the curled flap
      ctx.save();
      traceCurvedPolygon(ctx, flapPoly, split.foldA, split.foldB, bowCtrl);
      ctx.strokeStyle = 'rgba(10, 10, 10, 0.13)';
      ctx.lineWidth = 0.85;
      ctx.stroke();
      ctx.restore();
    }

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
    if (rafId || activeVariant !== 'b' || !isVisible) return;
    lastTs = 0;
    rafId = requestAnimationFrame(tickCurl);
  };

  const advanceIssueFromCurl = (steps = 1): void => {
    currentIndex = (currentIndex + steps + issues.length) % issues.length;
    renderVariantA();
    syncVariantBChrome();
    bakeBroadsheetPages();
  };

  const startCommitTurn = (steps = 1): void => {
    if (prefersReducedMotion()) {
      stopCurlLoop();
      advanceIssueFromCurl(steps);
      const idle = getIdleTip();
      tipX = idle.x;
      tipY = idle.y;
      targetX = idle.x;
      targetY = idle.y;
      velX = 0;
      velY = 0;
      modeB = 'idle';
      drawCurlFrame();
      return;
    }

    commitPendingSteps = steps;
    commitElapsed = 0;
    const progress = computeDragProgress(tipX, tipY);
    commitDuration = clamp(0.58 - progress * 0.24, 0.3, 0.58);
    commitStart = { x: tipX, y: tipY };
    // Graceful diagonal arc lifting upward-left before sweeping cleanly off top-left corner
    commitCtrl = {
      x: Math.min(tipX - sheetW * 0.25, sheetW * 0.15),
      y: Math.min(tipY - sheetH * 0.34, sheetH * 0.08),
    };
    commitEnd = {
      x: -sheetW * 1.15,
      y: -sheetH * 1.15,
    };
    modeB = 'commit';
    velX = 0;
    velY = 0;
    scheduleCurlLoop();
  };

  const tickCurl = (now: number): void => {
    rafId = 0;
    if (activeVariant !== 'b' || !isVisible) return;

    const dt = Math.min(40, lastTs ? now - lastTs : 16) / 1000;
    lastTs = now;

    if (modeB === 'commit') {
      commitElapsed += dt;
      const rawT = clamp(commitElapsed / commitDuration, 0, 1);
      // Smooth cubic ease-in-out
      const t = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
      const omt = 1 - t;
      tipX = omt * omt * commitStart.x + 2 * omt * t * commitCtrl.x + t * t * commitEnd.x;
      tipY = omt * omt * commitStart.y + 2 * omt * t * commitCtrl.y + t * t * commitEnd.y;
      drawCurlFrame();

      if (rawT >= 1) {
        const remaining = commitPendingSteps - 1;
        advanceIssueFromCurl(1);
        const idle = getIdleTip();
        if (remaining > 0) {
          tipX = idle.x;
          tipY = idle.y;
          startCommitTurn(remaining);
          return;
        }
        // Gentle damped settle into fresh sheet's subtle idle corner curl
        tipX = sheetW - 4;
        tipY = sheetH - 4;
        targetX = idle.x;
        targetY = idle.y;
        velX = 0;
        velY = 0;
        modeB = 'settle';
        scheduleCurlLoop();
        return;
      }

      rafId = requestAnimationFrame(tickCurl);
      return;
    }

    if (modeB === 'drag') {
      // Responsive critically-damped pointer tracking during active drag
      const follow = 1 - Math.exp(-26 * dt);
      tipX = lerp(tipX, targetX, follow);
      tipY = lerp(tipY, targetY, follow);
      drawCurlFrame();
      if (Math.hypot(targetX - tipX, targetY - tipY) > 0.25 || dragEngaged) {
        rafId = requestAnimationFrame(tickCurl);
      }
      return;
    }

    // Damped spring settle for hover lift & release snap-back (zero idle rAF once settled!)
    const stiffness = modeB === 'hover' ? 145 : 175;
    const damping = modeB === 'hover' ? 20 : 21;
    const ax = stiffness * (targetX - tipX) - damping * velX;
    const ay = stiffness * (targetY - tipY) - damping * velY;
    velX += ax * dt;
    velY += ay * dt;
    tipX += velX * dt;
    tipY += velY * dt;

    // Keep inside valid corner bounds
    if (tipX > sheetW - 2) {
      tipX = sheetW - 2;
      velX *= -0.25;
    }
    if (tipY > sheetH - 2) {
      tipY = sheetH - 2;
      velY *= -0.25;
    }

    drawCurlFrame();

    const distToTarget = Math.hypot(targetX - tipX, targetY - tipY);
    const speed = Math.hypot(velX, velY);
    if (distToTarget < 0.25 && speed < 0.6) {
      tipX = targetX;
      tipY = targetY;
      velX = 0;
      velY = 0;
      if (modeB === 'settle') modeB = 'idle';
      drawCurlFrame();
      return; // STOP rAF cleanly!
    }

    rafId = requestAnimationFrame(tickCurl);
  };

  const resizeCurlCanvas = (): void => {
    if (!curlStage || !curlCanvas) return;
    const rect = curlStage.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const prevW = sheetW;
    const prevH = sheetH;
    stageW = rect.width;
    stageH = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    curlCanvas.width = Math.round(stageW * dpr);
    curlCanvas.height = Math.round(stageH * dpr);

    const padX = stageW < 420 ? 8 : 14;
    const padY = stageH < 360 ? 6 : 10;
    sheetX = padX;
    sheetY = padY;
    sheetW = Math.max(120, stageW - padX * 2);
    sheetH = Math.max(120, stageH - padY * 2 - 4);

    if (prevW > 0 && prevH > 0 && modeB === 'drag') {
      tipX = (tipX / prevW) * sheetW;
      tipY = (tipY / prevH) * sheetH;
      targetX = tipX;
      targetY = tipY;
    } else {
      const idle = getIdleTip();
      tipX = idle.x;
      tipY = idle.y;
      targetX = idle.x;
      targetY = idle.y;
    }

    bakeBroadsheetPages();
    drawCurlFrame();
  };

  const syncVariantBState = (rebake: boolean): void => {
    syncVariantBChrome();
    if (activeVariant !== 'b') {
      pagesBaked = false; // mark dirty so switching to B bakes fresh issue
      return;
    }
    if (rebake) {
      if (stageW <= 10 || stageH <= 10) resizeCurlCanvas();
      else {
        bakeBroadsheetPages();
        drawCurlFrame();
      }
    }
  };

  // --- Variant B Pointer Events (with Horizontal Gallery Scroll Safeguard) ---
  if (curlCanvas && curlStage) {
    const getSheetLocal = (event: PointerEvent): Vec2 => {
      const rect = curlCanvas.getBoundingClientRect();
      return {
        x: event.clientX - rect.left - sheetX,
        y: event.clientY - rect.top - sheetY,
      };
    };

    const isInCornerHoverZone = (pt: Vec2): boolean =>
      pt.x >= sheetW * 0.62 && pt.y >= sheetH * 0.56 && pt.x <= sheetW + 14 && pt.y <= sheetH + 14;

    const isInCurlCaptureZone = (pt: Vec2): boolean =>
      pt.x >= sheetW * 0.45 || pt.y >= sheetH * 0.52;

    curlCanvas.addEventListener('pointermove', (event) => {
      if (activeVariant !== 'b') return;
      const local = getSheetLocal(event);

      if (pointerDown && event.pointerId === pointerId) {
        const dx = event.clientX - downClientX;
        const dy = event.clientY - downClientY;

        if (!dragEngaged) {
          if (Math.hypot(dx, dy) < DRAG_ENGAGE_PX) return;

          // Horizontal gallery scroll safeguard:
          // Capture curl ONLY when dragging inward from the right/bottom half OR dragging vertically/diagonally.
          const draggingInwardFromCurlZone = startedInCurlZone && (dx < -3 || dy < -3);
          const verticalOrDiagonal = Math.abs(dy) >= Math.abs(dx) * 0.65;
          if (!draggingInwardFromCurlZone && !verticalOrDiagonal) {
            pointerDown = false;
            pointerId = -1;
            return;
          }

          dragEngaged = true;
          modeB = 'drag';
          curlStage.setAttribute('data-dragging', 'true');
          event.stopPropagation();
          try {
            curlCanvas.setPointerCapture(event.pointerId);
          } catch {
            /* ignore */
          }
          dragSamples = [{ t: performance.now(), progress: computeDragProgress(tipX, tipY) }];
        }

        event.stopPropagation();
        const clamped = constrainTipToSpine(local.x, local.y);
        targetX = clamped.x;
        targetY = clamped.y;

        const now = performance.now();
        dragSamples.push({ t: now, progress: computeDragProgress(clamped.x, clamped.y) });
        while (dragSamples.length > 2 && now - dragSamples[0]!.t > 120) {
          dragSamples.shift();
        }
        scheduleCurlLoop();
        return;
      }

      // Hover corner lift tease when not dragging or committing
      if (modeB === 'commit' || prefersReducedMotion()) return;
      const wantsHover = isInCornerHoverZone(local);
      if (wantsHover && modeB !== 'hover') {
        const hover = getHoverTip();
        targetX = hover.x;
        targetY = hover.y;
        modeB = 'hover';
        scheduleCurlLoop();
      } else if (!wantsHover && modeB === 'hover') {
        const idle = getIdleTip();
        targetX = idle.x;
        targetY = idle.y;
        modeB = 'settle';
        scheduleCurlLoop();
      }
    });

    curlCanvas.addEventListener('pointerleave', () => {
      if (dragEngaged || modeB === 'commit' || modeB !== 'hover') return;
      const idle = getIdleTip();
      targetX = idle.x;
      targetY = idle.y;
      modeB = 'settle';
      scheduleCurlLoop();
    });

    curlCanvas.addEventListener('pointerdown', (event) => {
      if (activeVariant !== 'b' || modeB === 'commit') return;
      if (event.button !== 0 && event.pointerType === 'mouse') return;

      const local = getSheetLocal(event);
      pointerDown = true;
      pointerId = event.pointerId;
      dragEngaged = false;
      downClientX = event.clientX;
      downClientY = event.clientY;
      downLocalX = local.x;
      downLocalY = local.y;
      startedInCurlZone = isInCurlCaptureZone(local);
    });

    const finishDrag = (event: PointerEvent): void => {
      if (!pointerDown || event.pointerId !== pointerId) return;
      pointerDown = false;
      pointerId = -1;

      if (dragEngaged) {
        dragEngaged = false;
        curlStage.setAttribute('data-dragging', 'false');
        try {
          curlCanvas.releasePointerCapture(event.pointerId);
        } catch {
          /* ignore */
        }

        const now = performance.now();
        const progress = computeDragProgress(targetX, targetY);
        dragSamples.push({ t: now, progress });
        let velocity = 0;
        const first = dragSamples[0];
        if (first && now - first.t > 16) {
          velocity = (progress - first.progress) / ((now - first.t) / 1000);
        }

        if (progress >= COMMIT_PROGRESS_THRESHOLD || velocity >= FLICK_COMMIT_VELOCITY) {
          startCommitTurn(1);
        } else {
          const idle = getIdleTip();
          targetX = idle.x;
          targetY = idle.y;
          modeB = 'settle';
          scheduleCurlLoop();
        }
        return;
      }

      // Quick tap inside bottom-right corner dog-ear triggers full curved page turn!
      const moved = Math.hypot(event.clientX - downClientX, event.clientY - downClientY);
      const tappedCorner =
        moved < DRAG_ENGAGE_PX &&
        downLocalX >= sheetW - 110 &&
        downLocalY >= sheetH - 105 &&
        downLocalX <= sheetW + 12 &&
        downLocalY <= sheetH + 12;
      if (tappedCorner) {
        startCommitTurn(1);
      }
    };

    curlCanvas.addEventListener('pointerup', finishDrag);
    curlCanvas.addEventListener('pointercancel', finishDrag);

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => {
        if (activeVariant === 'b') resizeCurlCanvas();
      });
      ro.observe(curlStage);
    }
  }

  // Variant B controls
  nextBtnB?.addEventListener('click', () => {
    if (modeB === 'commit') return;
    startCommitTurn(1);
  });

  curlDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      if (modeB === 'commit') return;
      const targetIdx = Number.parseInt(dot.getAttribute('data-db-curl-dot') ?? '', 10);
      if (!Number.isFinite(targetIdx)) return;
      const normalized = ((targetIdx % issues.length) + issues.length) % issues.length;
      const steps = (normalized - currentIndex + issues.length) % issues.length;
      if (!steps) return;
      startCommitTurn(steps);
    });
  });

  // ================= Top A/B Variant Switcher & 90s/Full Mode Switch =================

  const setVariant = (variant: 'a' | 'b'): void => {
    if (variant === activeVariant) return;
    activeVariant = variant;
    root.setAttribute('data-db-variant', variant);

    switchBtns.forEach((btn) => {
      const isMatch = btn.getAttribute('data-db-switch') === variant;
      btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });

    if (panelA) panelA.hidden = variant !== 'a';
    if (panelB) panelB.hidden = variant !== 'b';

    if (variant === 'b') {
      requestAnimationFrame(() => {
        resizeCurlCanvas();
        if (!prefersReducedMotion()) {
          // Subtle welcoming curl settle when revealing Variant B
          const idle = getIdleTip();
          tipX = sheetW - 8;
          tipY = sheetH - 8;
          targetX = idle.x;
          targetY = idle.y;
          velX = 0;
          velY = 0;
          modeB = 'settle';
          scheduleCurlLoop();
        }
      });
    } else {
      stopCurlLoop();
    }
  };

  switchBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-db-switch');
      if (target === 'a' || target === 'b') setVariant(target);
    });
  });

  const setReadingMode = (mode: 'full' | '90s'): void => {
    if (mode === activeMode) return;
    activeMode = mode;
    root.setAttribute('data-db-mode', mode);
    modeBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-db-mode-btn') === mode ? 'true' : 'false');
    });
    // Collapse any expanded drawer cleanly so mode density shift feels razor crisp
    if (dispatchesList && expandedDispatchIndex !== -1) {
      const openItem = dispatchesList.querySelector<HTMLLIElement>(
        `[data-db-dispatch="${expandedDispatchIndex}"]`,
      );
      if (openItem) collapseDrawer(openItem, true);
      expandedDispatchIndex = -1;
    }
  };

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-db-mode-btn');
      if (mode === '90s' || mode === 'full') setReadingMode(mode);
    });
  });

  // ================= IntersectionObserver Guard (Zero Idle / Offscreen rAF) =================

  if (typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (!isVisible) {
          stopCurlLoop();
        } else if (activeVariant === 'b') {
          if (!pagesBaked) resizeCurlCanvas();
          else drawCurlFrame();
          if (modeB !== 'idle') scheduleCurlLoop();
        }
      },
      { threshold: 0.01 },
    );
    io.observe(root);
  }

  // Re-bake canvas typography cleanly once web fonts finish loading
  if (document.fonts && typeof document.fonts.ready?.then === 'function') {
    document.fonts.ready
      .then(() => {
        if (activeVariant === 'b' && stageW > 10 && stageH > 10) {
          bakeBroadsheetPages();
          drawCurlFrame();
        } else {
          pagesBaked = false;
        }
      })
      .catch(() => {
        /* ignore */
      });
  }

  // ================= Single Live Feed Fetch (6s Timeout + Graceful Fallback) =================

  const feedUrl =
    root.getAttribute('data-brief-feed') || 'https://brief.popcornnn.xyz/feed.json';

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

        const dispatches = buildDispatchesFromFeedItem(contentText, summary, url, isZh);
        if (!dispatches.length) continue;

        hydrated.push({
          issue: prefix.issue,
          shortNum: prefix.shortNum,
          date,
          title: prefix.title,
          dispatches,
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
      renderVariantA();
      syncVariantBState(true);
    })
    .catch(() => {
      /* gracefully retain baked-in fallback issues */
    });

  // Initial synchronous render with fallback data
  renderIssuePills();
  renderVariantA();
  syncVariantBChrome();
  if (activeVariant === 'b') {
    if (panelA) panelA.hidden = true;
    if (panelB) panelB.hidden = false;
    resizeCurlCanvas();
  }
}
