/**
 * Plate 10 · Toolbench — Rauno Interactive Swiss Specimen Drawer
 * - 42% / 58% 2-column specimen drawer with hover, click, and ↑/↓ keyboard navigation
 * - Smooth crossfade + 6px spring rise between 5 rich interactive specimens
 * - Interactive SpecPack re-check pulse, Personal Skills `.skills/` tree frontmatter switcher,
 *   and 1-click clipboard copy across index rows, CLI strip, and Homebrew Tap table
 */

type Locale = 'en' | 'zh';
type SkillKey = 'delivery' | 'ui-vault' | 'humanize-text' | 'lark';

interface SkillFrontmatter {
  name: string;
  trigger: string;
  scope: string;
  guardrail: string;
}

const SKILL_FRONTMATTER: Record<Locale, Record<SkillKey, SkillFrontmatter>> = {
  en: {
    delivery: {
      name: 'delivery',
      trigger: '"deliver changes, open PR, or clean up branch"',
      scope: 'git-push | github-pr | worktree-cleanup',
      guardrail: '"independent review before merge · verify HEAD"',
    },
    'ui-vault': {
      name: 'ui-vault',
      trigger: '"design, style, or prototype web UI & motion"',
      scope: 'design-dna | shader | clean-room-recipes',
      guardrail: '"light-studio craft · zero framework bloat"',
    },
    'humanize-text': {
      name: 'humanize-text',
      trigger: '"de-AI-flavor Chinese copy · keep author voice"',
      scope: 'xiaohongshu | editorial | voice-transfer',
      guardrail: '"preserve all facts · never invent outcomes"',
    },
    lark: {
      name: 'lark',
      trigger: '"download Feishu/Lark doc or run lark-cli"',
      scope: 'feishu-grab | wiki | sheets | base',
      guardrail: '"reuse daily Chrome session · 100% local assets"',
    },
  },
  zh: {
    delivery: {
      name: 'delivery',
      trigger: '"提交变更、发起 PR 或收尾清理分支"',
      scope: 'git-push | github-pr | worktree-cleanup',
      guardrail: '"合并前独立审查 · 核验 exact HEAD"',
    },
    'ui-vault': {
      name: 'ui-vault',
      trigger: '"网页视觉设计、动效原型与界面打磨"',
      scope: 'design-dna | shader | clean-room-recipes',
      guardrail: '"明室策展质感 · 拒绝浮夸模板堆砌"',
    },
    'humanize-text': {
      name: 'humanize-text',
      trigger: '"中文去 AI 味改写 · 保留原作者真实口吻"',
      scope: 'xiaohongshu | editorial | voice-transfer',
      guardrail: '"严守原始事实 · 绝不虚构经历与数据"',
    },
    lark: {
      name: 'lark',
      trigger: '"下载飞书/Lark 文档或调用 lark-cli"',
      scope: 'feishu-grab | wiki | sheets | base',
      guardrail: '"复用日常 Chrome 登录态 · 本地完整静态资源"',
    },
  },
};

export function initToolbenchDrawer(): void {
  const root = document.querySelector<HTMLElement>('[data-toolbench-drawer]');
  if (!root) return;

  const localeAttr = root.dataset.locale || document.documentElement.dataset.locale || document.documentElement.lang;
  const locale: Locale = localeAttr && localeAttr.toLowerCase().startsWith('zh') ? 'zh' : 'en';

  const rows = Array.from(root.querySelectorAll<HTMLElement>('[data-tb-row]'));
  const specimens = Array.from(root.querySelectorAll<HTMLElement>('[data-tb-specimen]'));
  const stageLabelEl = root.querySelector<HTMLElement>('[data-tb-stage-label]');
  const stageOpenEl = root.querySelector<HTMLAnchorElement>('[data-tb-stage-open]');

  if (!rows.length || !specimens.length) return;

  let activeIndex = 0;
  let pointerInside = false;

  const setActive = (index: number, moveFocus = false): void => {
    const count = rows.length;
    const clamped = ((index % count) + count) % count;
    activeIndex = clamped;

    const activeRow = rows[clamped];
    const activeId = activeRow.dataset.tbRow || '';

    rows.forEach((row, idx) => {
      const isCurrent = idx === clamped;
      row.setAttribute('data-active', isCurrent ? 'true' : 'false');
      row.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      row.setAttribute('tabindex', isCurrent ? '0' : '-1');
    });

    specimens.forEach((panel) => {
      const match = panel.dataset.tbSpecimen === activeId;
      panel.setAttribute('data-active', match ? 'true' : 'false');
      panel.setAttribute('aria-hidden', match ? 'false' : 'true');
    });

    if (stageLabelEl) {
      const num = String(clamped + 1).padStart(2, '0');
      const total = String(count).padStart(2, '0');
      const title = activeRow.dataset.tbTitle || activeId;
      stageLabelEl.textContent = `${num} / ${total} · ${title.toUpperCase()}`;
    }

    if (stageOpenEl && activeRow.dataset.tbHref) {
      stageOpenEl.href = activeRow.dataset.tbHref;
    }

    if (moveFocus) {
      activeRow.focus({ preventScroll: true });
    }
  };

  rows.forEach((row, idx) => {
    row.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      setActive(idx, false);
    });

    row.addEventListener('click', (e) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('a, [data-tb-copy]')) return;
      setActive(idx, false);
    });

    row.addEventListener('focus', () => {
      setActive(idx, false);
    });
  });

  root.addEventListener('pointerenter', () => {
    pointerInside = true;
  });
  root.addEventListener('pointerleave', () => {
    pointerInside = false;
  });

  // ↑ / ↓ keyboard specimen switching when focused inside drawer or hovering it
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;

    const focusedInside = Boolean(document.activeElement && root.contains(document.activeElement));
    if (!focusedInside && !pointerInside) return;

    // Respect other interactive text inputs if focused outside drawer
    if (!focusedInside) {
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
    }

    e.preventDefault();
    e.stopPropagation();
    const delta = e.key === 'ArrowDown' ? 1 : -1;
    setActive(activeIndex + delta, focusedInside);
  });

  // 01 SpecPack live invariant re-check pulse
  const recheckBtn = root.querySelector<HTMLButtonElement>('[data-spec-recheck]');
  const verifyStrip = root.querySelector<HTMLElement>('[data-spec-verify]');
  const verifyText = root.querySelector<HTMLElement>('[data-spec-verify-text]');
  if (recheckBtn && verifyStrip && verifyText) {
    let recheckTimer = 0;
    const okLabel =
      verifyText.textContent ||
      (locale === 'zh'
        ? 'specpack check · 14/14 条不变量通过 · 0 漂移'
        : 'specpack check · 14/14 invariants passed · 0 drift');

    recheckBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      verifyStrip.setAttribute('data-checking', 'true');
      verifyText.textContent =
        locale === 'zh' ? 'specpack check · 正在核验 14 条不变量…' : 'specpack check · verifying 14 invariants…';
      window.clearTimeout(recheckTimer);
      recheckTimer = window.setTimeout(() => {
        verifyStrip.setAttribute('data-checking', 'false');
        verifyText.textContent = okLabel;
      }, 360);
    });
  }

  // 02 Personal Skills interactive `.skills/` folder selector → SKILL.md frontmatter preview
  const skillBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-skill-node]'));
  const fmName = root.querySelector<HTMLElement>('[data-fm-name]');
  const fmTrigger = root.querySelector<HTMLElement>('[data-fm-trigger]');
  const fmScope = root.querySelector<HTMLElement>('[data-fm-scope]');
  const fmGuardrail = root.querySelector<HTMLElement>('[data-fm-guardrail]');

  const selectSkill = (key: SkillKey): void => {
    const data = SKILL_FRONTMATTER[locale][key];
    skillBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.skillNode === key ? 'true' : 'false');
    });
    if (fmName) fmName.textContent = data.name;
    if (fmTrigger) fmTrigger.textContent = data.trigger;
    if (fmScope) fmScope.textContent = data.scope;
    if (fmGuardrail) fmGuardrail.textContent = data.guardrail;
  };

  skillBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const key = btn.dataset.skillNode as SkillKey | undefined;
      if (key && key in SKILL_FRONTMATTER[locale]) {
        selectSkill(key);
      }
    });
  });

  // 1-click copy for index brew buttons, Feishu CLI bar, and Homebrew Tap terminal + rows
  const copyButtons = Array.from(root.querySelectorAll<HTMLElement>('[data-tb-copy]'));
  copyButtons.forEach((btn) => {
    let resetTimer = 0;
    const labelTarget = btn.querySelector<HTMLElement>('[data-tb-copy-label]') || btn;
    const defaultLabel = btn.dataset.labelDefault || labelTarget.textContent || 'Copy';
    const copiedLabel = btn.dataset.labelCopied || (locale === 'zh' ? '已复制 ✓' : 'Copied ✓');

    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const cmd = btn.dataset.tbCopy;
      if (!cmd) return;

      let copied = false;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(cmd);
          copied = true;
        }
      } catch {
        copied = false;
      }

      if (!copied) {
        // Silent fallback when clipboard API is unavailable in headless/http context
        try {
          const ta = document.createElement('textarea');
          ta.value = cmd;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        } catch {
          /* ignore */
        }
      }

      btn.setAttribute('data-copied', 'true');
      labelTarget.textContent = copiedLabel;
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        btn.setAttribute('data-copied', 'false');
        labelTarget.textContent = defaultLabel;
      }, 1500);
    });
  });

  // Initialize first specimen & first skill
  setActive(0, false);
  selectSkill('delivery');
}
