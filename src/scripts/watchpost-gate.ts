/**
 * Plate 08 · Watchpost — Frosted Glass Quiet Gate + Tactile Brushed-Aluminum Sliding Bolt
 * - 10-channel live status strip with 2 authentic scenarios (Ops Alert vs Quiet Hours Hold)
 * - Real frosted-glass shutter (`backdrop-filter: blur(12px)`) driven live by a draggable/clickable bolt
 * - Physical `#FF4400` wax/ink `APPROVED · GO` seal + sequential status timeline
 * - Strictly isolated pointer capture on `[data-wp-bolt]` so horizontal drag never fights gallery scroll
 */

type ScenarioId = 'ops' | 'quiet';
type Locale = 'en' | 'zh';

interface ScenarioSpec {
  id: ScenarioId;
  activeChannel: string;
  standbyChannel: string;
  daemonMeta: string;
  incomingSource: string;
  incomingTime: string;
  incomingBadge: string;
  incomingBefore: string;
  incomingCode: string;
  incomingAfter: string;
  draftEyebrow: string;
  guardLocked: string;
  guardApproved: string;
  draftCopy: string;
  patchFile: string;
  diffAdd: string;
  diffDel: string;
  shutterBadge: string;
  shutterSub: string;
  sealMain: string;
  sealSub: string;
  step1: string;
  step2: string;
  step3: string;
}

const SCENARIOS: Record<Locale, Record<ScenarioId, ScenarioSpec>> = {
  en: {
    ops: {
      id: 'ops',
      activeChannel: 'slack',
      standbyChannel: 'telegram',
      daemonMeta: 'WATCHPOST DAEMON · 10 CHANNELS',
      incomingSource: 'SLACK · #OPS',
      incomingTime: '14:22 · @ops-bot',
      incomingBadge: 'READ-ONLY SANDBOX',
      incomingBefore: 'Pool exhaustion spotted in ',
      incomingCode: 'worker/db.py',
      incomingAfter: ' — checkout p99 spiked to 4.2s.',
      draftEyebrow: 'DRAFT REPLY · 1-TAP COPY',
      guardLocked: 'NEVER AUTO-SENDS',
      guardApproved: 'READY · COPY TO SEND',
      draftCopy:
        'Root cause confirmed: idle sessions bypass pool_recycle. Patched & verified in read-only sandbox — reply "go" to apply in isolated worktree.',
      patchFile: 'worker/db.py · pool_recycle=300 · max_overflow=8',
      diffAdd: '+12',
      diffDel: '-3',
      shutterBadge: 'DRAFT HELD · NEVER AUTO-SENDS',
      shutterSub: 'Slide bolt right or click to stamp explicit "go"',
      sealMain: 'APPROVED · GO',
      sealSub: 'SANDBOX → WRITE',
      step1: 'Debounced',
      step2: 'Read-Only Sandbox',
      step3: 'Approved Go ✓',
    },
    quiet: {
      id: 'quiet',
      activeChannel: 'feishu',
      standbyChannel: 'imessage',
      daemonMeta: 'QUIET HOURS 23:00–08:00 · 0 ALERTS',
      incomingSource: 'FEISHU · #ONCALL',
      incomingTime: '01:47 · Lin',
      incomingBadge: 'HELD UNTIL 08:00',
      incomingBefore: 'Can we tune retry backoff in ',
      incomingCode: 'billing/retry.py',
      incomingAfter: ' before tomorrow’s sync?',
      draftEyebrow: 'MORNING BRIEF DRAFT · HELD',
      guardLocked: 'QUIET HOLD · 0 PINGS',
      guardApproved: 'RELEASED EARLY · GO',
      draftCopy:
        'Silently diagnosed overnight without waking your phone. Proposed retry_backoff=2.5s (3 unit tests passing) — queued cleanly for 08:00 Morning Brief.',
      patchFile: 'billing/retry.py · quiet_hours 23:00–08:00',
      diffAdd: '+5',
      diffDel: '-1',
      shutterBadge: 'QUIET HOURS HOLD · 0 PHONE PINGS',
      shutterSub: 'Slide bolt right to release before 08:00 briefing',
      sealMain: 'APPROVED · GO',
      sealSub: 'QUIET OVERRIDE',
      step1: 'Debounced',
      step2: 'Quiet Hold · 23:00',
      step3: 'Approved Go ✓',
    },
  },
  zh: {
    ops: {
      id: 'ops',
      activeChannel: 'slack',
      standbyChannel: 'telegram',
      daemonMeta: 'WATCHPOST 守护进程 · 10 平台',
      incomingSource: 'SLACK · #运维告警',
      incomingTime: '14:22 · @ops-bot',
      incomingBadge: '只读沙盒诊断',
      incomingBefore: '检测到 ',
      incomingCode: 'worker/db.py',
      incomingAfter: ' 连接池耗尽，结账接口 p99 飙升至 4.2s。',
      draftEyebrow: '诊断草稿 · 一键复制回复',
      guardLocked: '绝不自动代发',
      guardApproved: '已解锁 · 可复制发出',
      draftCopy:
        '已定位根因：空闲连接绕过了 pool_recycle。只读沙盒已完成补丁验证——确认「go」后即可在独立 worktree 中应用并提交。',
      patchFile: 'worker/db.py · pool_recycle=300 · max_overflow=8',
      diffAdd: '+12',
      diffDel: '-3',
      shutterBadge: '草稿已锁定 · 绝不自动代发',
      shutterSub: '向右滑动铝合金插销或点击即可盖章放行',
      sealMain: 'APPROVED · GO',
      sealSub: '沙盒 → 授权写入',
      step1: '防抖聚合',
      step2: '只读沙盒',
      step3: '批准放行 ✓',
    },
    quiet: {
      id: 'quiet',
      activeChannel: 'feishu',
      standbyChannel: 'imessage',
      daemonMeta: '勿扰时段 23:00–08:00 · 零打扰',
      incomingSource: '飞书 · #值班群',
      incomingTime: '01:47 · Lin',
      incomingBadge: '暂存至 08:00',
      incomingBefore: '明天同步前能顺手调一下 ',
      incomingCode: 'billing/retry.py',
      incomingAfter: ' 的重试退避时间吗？',
      draftEyebrow: '晨间简报草稿 · 夜间暂存',
      guardLocked: '勿扰拦截 · 零推送',
      guardApproved: '已提前放行 · GO',
      draftCopy:
        '夜间已静默完成只读诊断，未向手机发通知。已拟定 retry_backoff=2.5s（3 项测试通过），默认归入 08:00 晨间简报统一确认。',
      patchFile: 'billing/retry.py · quiet_hours 23:00–08:00',
      diffAdd: '+5',
      diffDel: '-1',
      shutterBadge: '勿扰时段暂存 · 零手机打扰',
      shutterSub: '向右滑动插销可提前审阅并放行',
      sealMain: 'APPROVED · GO',
      sealSub: '勿扰提前放行',
      step1: '防抖聚合',
      step2: '勿扰暂存',
      step3: '批准放行 ✓',
    },
  },
};

export function initWatchpostGate(): void {
  const root = document.querySelector<HTMLElement>('[data-watchpost-gate]');
  if (!root) return;

  const localeAttr = root.dataset.locale || document.documentElement.dataset.locale || document.documentElement.lang;
  const locale: Locale = localeAttr && localeAttr.toLowerCase().startsWith('zh') ? 'zh' : 'en';
  const localeScenarios = SCENARIOS[locale];

  const boltRail = root.querySelector<HTMLElement>('[data-wp-bolt]');
  const boltThumb = root.querySelector<HTMLElement>('[data-wp-thumb]');
  const thumbLabel = root.querySelector<HTMLElement>('[data-wp-thumb-label]');
  const lampLabel = root.querySelector<HTMLElement>('[data-wp-lamp-label]');
  const scenarioBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-wp-scenario]'));
  const channels = Array.from(root.querySelectorAll<HTMLElement>('[data-wp-channel]'));
  const steps = Array.from(root.querySelectorAll<HTMLElement>('[data-wp-step]'));

  const elDaemonMeta = root.querySelector<HTMLElement>('[data-wp-daemon-meta]');
  const elSource = root.querySelector<HTMLElement>('[data-wp-source]');
  const elTime = root.querySelector<HTMLElement>('[data-wp-time]');
  const elBadge = root.querySelector<HTMLElement>('[data-wp-badge]');
  const elIncoming = root.querySelector<HTMLElement>('[data-wp-incoming]');
  const elDraftEyebrow = root.querySelector<HTMLElement>('[data-wp-draft-eyebrow]');
  const elGuard = root.querySelector<HTMLElement>('[data-wp-guard]');
  const elDraftCopy = root.querySelector<HTMLElement>('[data-wp-draft-copy]');
  const elPatchFile = root.querySelector<HTMLElement>('[data-wp-patch-file]');
  const elDiffAdd = root.querySelector<HTMLElement>('[data-wp-diff-add]');
  const elDiffDel = root.querySelector<HTMLElement>('[data-wp-diff-del]');
  const elShutterBadge = root.querySelector<HTMLElement>('[data-wp-shutter-badge]');
  const elShutterSub = root.querySelector<HTMLElement>('[data-wp-shutter-sub]');
  const elSealMain = root.querySelector<HTMLElement>('[data-wp-seal-main]');
  const elSealSub = root.querySelector<HTMLElement>('[data-wp-seal-sub]');

  if (!boltRail || !boltThumb) return;

  let currentScenario: ScenarioId = 'ops';
  let isApproved = false;
  let progress = 0;
  let timelineTimers: number[] = [];

  const clearTimelineTimers = (): void => {
    timelineTimers.forEach((id) => window.clearTimeout(id));
    timelineTimers = [];
  };

  const getMaxTravel = (): number => {
    const railWidth = boltRail.clientWidth;
    const thumbWidth = boltThumb.offsetWidth;
    // Account for 3px left + 3px right inset inside the rail border
    return Math.max(0, railWidth - thumbWidth - 6);
  };

  const applyProgress = (value: number): void => {
    progress = Math.max(0, Math.min(1, value));
    const maxTravel = getMaxTravel();
    root.style.setProperty('--wp-open', progress.toFixed(4));
    boltThumb.style.setProperty('--wp-thumb-x', `${(progress * maxTravel).toFixed(2)}px`);
  };

  const syncTimeline = (approved: boolean, animate: boolean): void => {
    clearTimelineTimers();
    if (!approved) {
      steps.forEach((step, idx) => {
        step.setAttribute('data-lit', idx < 2 ? 'done' : 'idle');
      });
      return;
    }

    if (!animate) {
      steps.forEach((step, idx) => {
        step.setAttribute('data-lit', idx < 2 ? 'done' : 'approved');
      });
      return;
    }

    // Brief reset & crisp sequential cascade: Debounced -> Read-Only Sandbox -> Approved Go ✓
    steps.forEach((step) => step.setAttribute('data-lit', 'idle'));
    steps.forEach((step, idx) => {
      const delay = idx === 0 ? 20 : idx === 1 ? 120 : 230;
      const timerId = window.setTimeout(() => {
        step.setAttribute('data-lit', idx === 2 ? 'approved' : 'done');
      }, delay);
      timelineTimers.push(timerId);
    });
  };

  const setApproved = (approved: boolean, animateTimeline = true): void => {
    isApproved = approved;
    root.setAttribute('data-approved', approved ? 'true' : 'false');
    boltRail.setAttribute('aria-checked', approved ? 'true' : 'false');

    const spec = localeScenarios[currentScenario];
    if (elGuard) {
      elGuard.textContent = approved ? spec.guardApproved : spec.guardLocked;
    }
    if (thumbLabel) {
      thumbLabel.textContent = approved ? (locale === 'zh' ? '已解锁' : 'OPEN') : (locale === 'zh' ? '锁定' : 'LOCK');
    }
    if (lampLabel) {
      lampLabel.textContent = approved ? 'GO · ✓' : locale === 'zh' ? '拦截中' : 'HELD';
    }

    applyProgress(approved ? 1 : 0);
    syncTimeline(approved, animateTimeline);
  };

  const renderScenario = (id: ScenarioId): void => {
    currentScenario = id;
    const spec = localeScenarios[id];
    root.setAttribute('data-scenario', id);

    scenarioBtns.forEach((btn) => {
      btn.setAttribute('aria-selected', btn.dataset.wpScenario === id ? 'true' : 'false');
    });

    channels.forEach((ch) => {
      const key = ch.dataset.wpChannel || '';
      if (key === spec.activeChannel) {
        ch.setAttribute('data-state', 'active');
      } else if (key === spec.standbyChannel) {
        ch.setAttribute('data-state', 'standby');
      } else {
        ch.setAttribute('data-state', 'quiet');
      }
    });

    if (elDaemonMeta) elDaemonMeta.textContent = spec.daemonMeta;
    if (elSource) elSource.textContent = spec.incomingSource;
    if (elTime) elTime.textContent = spec.incomingTime;
    if (elBadge) elBadge.textContent = spec.incomingBadge;

    if (elIncoming) {
      elIncoming.textContent = '';
      elIncoming.append(document.createTextNode(spec.incomingBefore));
      const codeEl = document.createElement('code');
      codeEl.textContent = spec.incomingCode;
      elIncoming.append(codeEl);
      elIncoming.append(document.createTextNode(spec.incomingAfter));
    }

    if (elDraftEyebrow) elDraftEyebrow.textContent = spec.draftEyebrow;
    if (elDraftCopy) elDraftCopy.textContent = spec.draftCopy;
    if (elPatchFile) elPatchFile.textContent = spec.patchFile;
    if (elDiffAdd) elDiffAdd.textContent = spec.diffAdd;
    if (elDiffDel) elDiffDel.textContent = spec.diffDel;
    if (elShutterBadge) elShutterBadge.textContent = spec.shutterBadge;
    if (elShutterSub) elShutterSub.textContent = spec.shutterSub;
    if (elSealMain) elSealMain.textContent = spec.sealMain;
    if (elSealSub) elSealSub.textContent = spec.sealSub;

    const stepLabels = [spec.step1, spec.step2, spec.step3];
    steps.forEach((step, idx) => {
      const labelEl = step.querySelector<HTMLElement>('[data-wp-step-label]');
      if (labelEl && stepLabels[idx]) {
        labelEl.textContent = stepLabels[idx];
      }
    });

    // Re-lock cleanly whenever switching scenario so visitors can unlock the new state
    setApproved(false, false);
  };

  // Scenario switcher click handlers
  scenarioBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const target = btn.dataset.wpScenario as ScenarioId | undefined;
      if (target === 'ops' || target === 'quiet') {
        if (target !== currentScenario) {
          renderScenario(target);
        }
      }
    });
  });

  // Pointer drag + unified click toggle strictly captured on `[data-wp-bolt]`
  let activePointerId: number | null = null;
  let startClientX = 0;
  let startProgress = 0;
  let didDrag = false;
  let cachedTravel = 1;
  let handledViaPointerUntil = 0;

  boltRail.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();
    activePointerId = e.pointerId;
    startClientX = e.clientX;
    startProgress = progress;
    didDrag = false;
    cachedTravel = Math.max(1, getMaxTravel());

    try {
      boltRail.setPointerCapture(e.pointerId);
    } catch {
      /* synthetic events without active pointer */
    }
  });

  boltRail.addEventListener('pointermove', (e) => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    e.stopPropagation();

    const dx = e.clientX - startClientX;
    if (!didDrag && Math.abs(dx) > 5) {
      didDrag = true;
      root.setAttribute('data-dragging', 'true');
    }

    if (didDrag) {
      const next = startProgress + dx / cachedTravel;
      applyProgress(next);
    }
  });

  const finishPointer = (e: PointerEvent): void => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    e.stopPropagation();

    try {
      if (boltRail.hasPointerCapture(e.pointerId)) {
        boltRail.releasePointerCapture(e.pointerId);
      }
    } catch {
      /* ignore */
    }

    activePointerId = null;
    root.setAttribute('data-dragging', 'false');
    handledViaPointerUntil = performance.now() + 350;

    if (!didDrag) {
      // Crisp pointer tap anywhere on bolt rail or thumb toggles lock/open
      setApproved(!isApproved, true);
      return;
    }

    const threshold = isApproved ? 0.55 : 0.42;
    const nextApproved = progress >= threshold;
    setApproved(nextApproved, nextApproved !== isApproved);
  };

  boltRail.addEventListener('pointerup', finishPointer);
  boltRail.addEventListener('pointercancel', finishPointer);

  // Plain click fallback (programmatic `.click()`, assistive tech, or non-pointer click)
  boltRail.addEventListener('click', (e) => {
    e.stopPropagation();
    if (performance.now() < handledViaPointerUntil) return;
    setApproved(!isApproved, true);
  });

  // Keyboard interaction on bolt rail
  boltRail.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      e.stopPropagation();
      if (!isApproved) setApproved(true, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      e.stopPropagation();
      if (isApproved) setApproved(false, false);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      setApproved(!isApproved, true);
    }
  });

  // Keep thumb alignment accurate across viewport resizes
  const syncThumbGeometry = (): void => {
    applyProgress(isApproved ? 1 : 0);
  };

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(syncThumbGeometry);
    ro.observe(boltRail);
  }
  window.addEventListener('resize', syncThumbGeometry);

  // Initial state
  renderScenario('ops');
}
