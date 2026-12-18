/**
 * Plate 07 · Port Tools A/B Comparison Exhibit
 * - Variant A: Authentic macOS Menu Bar + 360px SwiftUI Popover (Light/Dark Glass, Filter,
 *              Copyable *.localhost pills, Native Context Menu, Process Inspector, Collapsible Drawer)
 * - Variant B: CNC-Milled Anodized Aluminum 4-Bay Thunderbolt Dock (Click OR Drag Spring Cartridges,
 *              #FF4400 Milled Slot LEDs, Laser-Etched OLED Readout)
 */

interface ProjectService {
  id: string;
  project: string;
  repo: string;
  branch: string;
  framework: string;
  host: string;
  port: string;
  pid: string;
  cmd: string;
}

interface OtherListener {
  name: string;
  port: string;
  pid: string;
  roleEn: string;
  roleZh: string;
}

interface CopyStrings {
  topMeta: string;
  menuFile: string;
  menuView: string;
  menuWindow: string;
  clockText: string;
  asideSub: string;
  asideHintOpen: string;
  asideHintClosed: string;
  subtitleAll: string;
  subtitleFiltered: (shown: number, total: number) => string;
  filterPlaceholder: string;
  otherListeners: string;
  emptyFilter: string;
  updatedPrefix: string;
  footerProxy: string;
  copied: string;
  ctxOpen: string;
  ctxCopy: string;
  ctxInspect: string;
  toastOpened: (host: string) => string;
  toastCopied: (host: string) => string;
  inspectorTitle: string;
  inspectorDone: string;
  inspectorHost: string;
  inspectorUpstream: string;
  inspectorProcess: string;
  inspectorGit: string;
  inspectorPolicy: string;
  inspectorPolicyVal: string;
  themeToDark: string;
  themeToLight: string;
  refreshLabel: string;
  menubarToggleLabel: string;
  dockStandby: string;
  dockLockedCount: (n: number) => string;
  dockHint: string;
  dockAll: string;
  ejectAll: string;
  cartInsert: string;
  cartLocked: string;
  openSite: string;
}

const PROJECTS: readonly ProjectService[] = [
  {
    id: 'popcornnn-site',
    project: 'popcornnn-site',
    repo: 'Popcornnnnnnnn/popcornnn-site',
    branch: 'feat/soty',
    framework: 'Astro 5',
    host: 'popcornnn.localhost',
    port: ':4321',
    pid: 'PID 48210',
    cmd: 'pnpm dev --host 127.0.0.1 --port 4321',
  },
  {
    id: 'phone-3d-ui-studio',
    project: 'phone-3d-ui-studio',
    repo: 'Popcornnnnnnnn/phone-3d-ui-studio',
    branch: 'main',
    framework: 'Three.js',
    host: 'phone3d.localhost',
    port: ':5173',
    pid: 'PID 51904',
    cmd: 'vite --host 127.0.0.1 --port 5173',
  },
  {
    id: 'watchpost',
    project: 'watchpost',
    repo: 'Popcornnnnnnnn/watchpost',
    branch: 'main',
    framework: 'Python',
    host: 'watchpost.localhost',
    port: ':8787',
    pid: 'PID 30412',
    cmd: 'uv run uvicorn watchpost.app:app --port 8787',
  },
  {
    id: 'wechat-mcp',
    project: 'wechat-mcp',
    repo: 'Popcornnnnnnnn/wechat-mcp',
    branch: 'main',
    framework: 'FastMCP',
    host: 'wechat-mcp.localhost',
    port: ':8300',
    pid: 'PID 61108',
    cmd: 'fastmcp run server.py --transport http --port 8300',
  },
];

const OTHER_LISTENERS: readonly OtherListener[] = [
  { name: 'postgres', port: ':5432', pid: 'PID 1842', roleEn: 'Database', roleZh: '数据库' },
  { name: 'redis-server', port: ':6379', pid: 'PID 1910', roleEn: 'Cache', roleZh: '缓存' },
  { name: 'ollama', port: ':11434', pid: 'PID 2409', roleEn: 'Local LLM', roleZh: '本地模型' },
];

function getStrings(isZh: boolean): CopyStrings {
  if (isZh) {
    return {
      topMeta: '本机回环控制面 · v1.0.10',
      menuFile: '文件',
      menuView: '显示',
      menuWindow: '窗口',
      clockText: '周五 09:47',
      asideSub: 'macOS 14+ · 原生 SwiftUI · 独立 Go 核心',
      asideHintOpen: '点击右上角菜单栏图标可收起面板',
      asideHintClosed: '面板已收起 · 点击此处或右上角图标重新打开 ↗',
      subtitleAll: '4 个项目 · 4 个 Web 应用',
      subtitleFiltered: (shown, total) => `已筛选 ${shown} / ${total} 个项目`,
      filterPlaceholder: '筛选项目、分支、框架或端口…',
      otherListeners: '其他监听进程',
      emptyFilter: '没有匹配的本地监听进程',
      updatedPrefix: '更新于',
      footerProxy: '回环代理 :17890',
      copied: '已复制 ✓',
      ctxOpen: '在浏览器中打开',
      ctxCopy: '复制本地地址',
      ctxInspect: '检查进程详情',
      toastOpened: (host) => `已通过本机回环代理打开 http://${host}`,
      toastCopied: (host) => `已复制 http://${host}`,
      inspectorTitle: '进程归属检查',
      inspectorDone: '完成',
      inspectorHost: '本地域名',
      inspectorUpstream: '上游监听',
      inspectorProcess: '进程与栈',
      inspectorGit: '仓库分支',
      inspectorPolicy: '安全策略',
      inspectorPolicyVal: '支持 SIGTERM · 已验证归属',
      themeToDark: '切换深色玻璃外观',
      themeToLight: '切换浅色玻璃外观',
      refreshLabel: '重新扫描本地端口',
      menubarToggleLabel: '展开或收起 Port Tools 菜单栏面板',
      dockStandby: '待机中 · 插入或点击模块挂载',
      dockLockedCount: (n) => `${n} / 4 已锁定`,
      dockHint: '点击或向上拖入铝合金模块以挂载本地端口',
      dockAll: '全部挂载',
      ejectAll: '全部弹出',
      cartInsert: '拖入或点击 ▴',
      cartLocked: '已锁定 · 弹出 ▾',
      openSite: '官网 ↗',
    };
  }
  return {
    topMeta: 'LOCAL LOOPBACK CONTROL PLANE · v1.0.10',
    menuFile: 'File',
    menuView: 'View',
    menuWindow: 'Window',
    clockText: 'Fri 09:47',
    asideSub: 'macOS 14+ · Native SwiftUI · Self-contained Go core',
    asideHintOpen: 'Click top-right menu bar icon to fold popover',
    asideHintClosed: 'Popover hidden · Click here or status icon ↗ to reopen',
    subtitleAll: '4 projects · 4 Web apps',
    subtitleFiltered: (shown, total) => `${shown} of ${total} projects · filtered`,
    filterPlaceholder: 'Filter projects, branch, framework, port…',
    otherListeners: 'Other listeners',
    emptyFilter: 'No matching local listeners',
    updatedPrefix: 'Updated',
    footerProxy: 'Loopback :17890',
    copied: 'Copied ✓',
    ctxOpen: 'Open in Browser',
    ctxCopy: 'Copy URL',
    ctxInspect: 'Inspect Process',
    toastOpened: (host) => `Routing http://${host} via loopback :17890`,
    toastCopied: (host) => `Copied http://${host}`,
    inspectorTitle: 'Process Inspector',
    inspectorDone: 'Done',
    inspectorHost: 'Named URL',
    inspectorUpstream: 'Upstream',
    inspectorProcess: 'Process',
    inspectorGit: 'Worktree',
    inspectorPolicy: 'Stop plan',
    inspectorPolicyVal: 'SIGTERM eligible · owner verified',
    themeToDark: 'Switch to Dark Glass appearance',
    themeToLight: 'Switch to Light Glass appearance',
    refreshLabel: 'Re-scan local listeners',
    menubarToggleLabel: 'Toggle Port Tools menu bar popover',
    dockStandby: 'STANDBY · INSERT CARTRIDGE TO ROUTE',
    dockLockedCount: (n) => `${n} / 4 LOCKED`,
    dockHint: 'Click or drag aluminum cartridges upward into milled bays',
    dockAll: 'Dock all',
    ejectAll: 'Eject all',
    cartInsert: 'Insert ▴',
    cartLocked: 'Locked · Eject ▾',
    openSite: 'Open ↗',
  };
}

function safeCopyText(text: string): void {
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    navigator.clipboard.writeText(text).catch(() => {
      // Clipboard may be unavailable in non-secure / headless contexts
    });
  }
}

/* ---- Crisp Inline SVG Icons ---- */
const SVG_APPLE = `<svg width="12" height="14" viewBox="0 0 14 17" fill="currentColor" aria-hidden="true"><path d="M11.63 9.04c-.02-1.88 1.54-2.79 1.61-2.83-.88-1.29-2.25-1.46-2.73-1.48-1.15-.12-2.26.69-2.85.69-.59 0-1.5-.67-2.47-.65-1.27.02-2.45.74-3.1 1.88-1.33 2.31-.34 5.72.95 7.59.63.91 1.38 1.94 2.37 1.9.95-.04 1.31-.61 2.46-.61 1.15 0 1.48.61 2.48.59 1.03-.02 1.67-.93 2.3-1.85.73-1.06 1.03-2.09 1.04-2.14-.02-.01-2.04-.78-2.06-3.09zM9.75 3.45c.52-.64.88-1.52.78-2.41-.76.03-1.69.51-2.23 1.14-.48.56-.91 1.46-.79 2.33.85.07 1.72-.43 2.24-1.06z"/></svg>`;

const SVG_PT_STATUS = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5.5" r="2.5"/><circle cx="6.2" cy="16.5" r="2.5"/><circle cx="17.8" cy="16.5" r="2.5"/><path d="M10.7 7.8 7.5 14.2M13.3 7.8l3.2 6.4M8.8 16.5h6.4"/></svg>`;

const SVG_WIFI = `<svg width="14" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M1.5 4.2a9.5 9.5 0 0 1 13 0M4.2 6.9a5.8 5.8 0 0 1 7.6 0M6.8 9.5a2.1 2.1 0 0 1 2.4 0"/><circle cx="8" cy="11" r="0.8" fill="currentColor" stroke="none"/></svg>`;

const SVG_APP_ICON = `<svg viewBox="0 0 64 64" width="34" height="34" fill="none" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#060d36"/><circle cx="32" cy="34" r="20" stroke="#18c5ff" stroke-width="3.2" opacity="0.85"/><path d="M32 16L18 42h28L32 16Z" stroke="#36d6ff" stroke-width="3.4" stroke-linejoin="round"/><circle cx="32" cy="16" r="6.5" fill="#060d36" stroke="#4de0ff" stroke-width="3.4"/><circle cx="18" cy="42" r="6.5" fill="#060d36" stroke="#24ccff" stroke-width="3.4"/><circle cx="46" cy="42" r="6.5" fill="#060d36" stroke="#24ccff" stroke-width="3.4"/><circle cx="48.5" cy="23.5" r="5" fill="#22c55e" stroke="#060d36" stroke-width="2.2"/></svg>`;

const SVG_MOON = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>`;

const SVG_SUN = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`;

const SVG_REFRESH = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>`;

const SVG_SEARCH = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7.5"/><path d="m20 20-3.8-3.8"/></svg>`;

const SVG_VERIFIED = `<svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 1.2 2.4 3.4v4.1c0 3.3 2.3 6.2 5.6 7.3 3.3-1.1 5.6-4 5.6-7.3V3.4L8 1.2Zm-.7 9.1L4.9 8l1-1 1.4 1.3 3-3.1 1 1-4 4.1Z"/></svg>`;

const SVG_BRANCH = `<svg class="pt-branch-icon" width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="4.5" cy="3.5" r="1.5"/><circle cx="11.5" cy="3.5" r="1.5"/><circle cx="8" cy="12.5" r="1.5"/><path d="M4.5 5v1.4c0 1.4 1.3 2.2 3.5 2.8v1.8M11.5 5v1.4c0 1.4-1.3 2.2-3.5 2.8"/></svg>`;

const SVG_LINK = `<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.7 9.3a3 3 0 0 0 4.2 0l1.9-1.9a3 3 0 0 0-4.2-4.2L7.5 4.3"/><path d="M9.3 6.7a3 3 0 0 0-4.2 0L3.2 8.6a3 3 0 1 0 4.2 4.2l1.1-1.1"/></svg>`;

const SVG_DOTS = `<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="3.2" cy="8" r="1.25"/><circle cx="8" cy="8" r="1.25"/><circle cx="12.8" cy="8" r="1.25"/></svg>`;

const SVG_CHEVRON = `<svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 2.5 3.5 3.5-3.5 3.5"/></svg>`;

const SVG_BOLT = `<svg width="10" height="12" viewBox="0 0 12 15" fill="currentColor" aria-hidden="true"><path d="M7.4 0 1 8.1h4.4L4.2 15 11 6.4H6.5L7.4 0Z"/></svg>`;

const SVG_EXT = `<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h7v7M13 3 6.5 9.5M10.5 13H3V5.5"/></svg>`;

const SVG_COPY = `<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="5.5" width="7.5" height="8" rx="1.4"/><path d="M3 10.5V3.9A1.4 1.4 0 0 1 4.4 2.5h5.8"/></svg>`;

const SVG_INSPECT = `<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="5.8"/><path d="M8 7.3v3.4M8 5.2h.01"/></svg>`;

export function initPortToolsAB(): void {
  const root = document.querySelector<HTMLElement>('[data-porttools-ab]');
  if (!root || root.dataset.ptInit === 'true') return;
  root.dataset.ptInit = 'true';

  const localeAttr = root.dataset.locale || document.documentElement.dataset.locale || 'en';
  const isZh = localeAttr.toLowerCase().startsWith('zh');
  const s = getStrings(isZh);
  const siteHref = root.dataset.href || 'https://port-tools.popcornnn.xyz/';

  /* ---- 1. Top Segmented A/B Toggle ---- */
  const metaEl = root.querySelector<HTMLElement>('[data-pt-top-meta]');
  if (metaEl) metaEl.textContent = s.topMeta;

  const switchBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-pt-switch]'));
  switchBtns.forEach((btn) => {
    const localized = isZh ? btn.dataset.labelZh : btn.dataset.labelEn;
    if (localized) btn.textContent = localized;
  });

  const setVariant = (variant: 'a' | 'b'): void => {
    root.setAttribute('data-pt-variant', variant);
    switchBtns.forEach((btn) => {
      const active = btn.dataset.ptSwitch === variant;
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    const stageA = root.querySelector<HTMLElement>('[data-pt-stage="a"]');
    const stageB = root.querySelector<HTMLElement>('[data-pt-stage="b"]');
    stageA?.setAttribute('aria-hidden', variant === 'a' ? 'false' : 'true');
    stageB?.setAttribute('aria-hidden', variant === 'b' ? 'false' : 'true');
  };

  switchBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.ptSwitch === 'b' ? 'b' : 'a';
      setVariant(target);
    });
  });

  /* ---- 2. Build & Wire Variant A (Authentic macOS Menu Bar Popover) ---- */
  const stageA = root.querySelector<HTMLElement>('[data-pt-stage="a"]');
  if (stageA) {
    mountVariantA(stageA, s, isZh);
  }

  /* ---- 3. Build & Wire Variant B (Milled Anodized Aluminum Thunderbolt Dock) ---- */
  const stageB = root.querySelector<HTMLElement>('[data-pt-stage="b"]');
  if (stageB) {
    mountVariantB(stageB, s, siteHref);
  }

  // Ensure initial state is consistent
  const initialVariant = root.getAttribute('data-pt-variant') === 'b' ? 'b' : 'a';
  setVariant(initialVariant);
}

/* ============================================================================
   VARIANT A IMPLEMENTATION
   ============================================================================ */
function mountVariantA(stage: HTMLElement, s: CopyStrings, isZh: boolean): void {
  const cardsHtml = PROJECTS.map(
    (p, idx) => `
      <div class="pt-card" data-pt-card="${idx}" data-search="${(
        p.project +
        ' ' +
        p.branch +
        ' ' +
        p.framework +
        ' ' +
        p.host +
        ' ' +
        p.port +
        ' ' +
        p.pid
      ).toLowerCase()}">
        <div class="pt-card__top">
          <div class="pt-card__title-group">
            <span class="pt-card__name">${p.project}</span>
            <span class="pt-verified" title="Verified Web app">${SVG_VERIFIED}</span>
            <span class="pt-fw-chip">${p.framework}</span>
          </div>
          <div class="pt-card__right">
            <span class="pt-pid">${p.pid}</span>
            <button
              type="button"
              class="pt-more-btn"
              data-pt-menu-btn="${idx}"
              aria-haspopup="menu"
              aria-expanded="false"
              aria-label="Actions for ${p.project}"
            >${SVG_DOTS}</button>
          </div>
        </div>
        <div class="pt-card__branch">
          ${SVG_BRANCH}
          <span>${p.branch} · ${p.repo}</span>
        </div>
        <div class="pt-card__addr-row">
          <button
            type="button"
            class="pt-host-pill"
            data-pt-copy-host="${p.host}"
            data-default-label="${p.host}"
            title="Copy http://${p.host}"
          >
            ${SVG_LINK}
            <span data-pt-host-label>${p.host}</span>
          </button>
          <span class="pt-port-tag">${p.port}</span>
        </div>
      </div>
    `,
  ).join('');

  const listenersHtml = OTHER_LISTENERS.map((item) => {
    const role = isZh ? item.roleZh : item.roleEn;
    return `
      <div class="pt-listener-row" data-pt-listener-row data-search="${(item.name + ' ' + item.port + ' ' + item.pid + ' ' + role).toLowerCase()}">
        <span class="pt-listener-row__name">${item.name}</span>
        <span class="pt-listener-row__meta">${item.port} · ${item.pid} · ${role}</span>
      </div>
    `;
  }).join('');

  stage.innerHTML = `
    <div class="pt-mac-desktop" data-pt-desktop data-pt-theme="light">
      <div class="pt-menubar" role="toolbar" aria-label="macOS menu bar">
        <div class="pt-menubar__left">
          <span class="pt-menubar__apple">${SVG_APPLE}</span>
          <span class="pt-menubar__app">Port Tools</span>
          <span class="pt-menubar__item">${s.menuFile}</span>
          <span class="pt-menubar__item">${s.menuView}</span>
          <span class="pt-menubar__item">${s.menuWindow}</span>
        </div>
        <div class="pt-menubar__right">
          <button
            type="button"
            class="pt-menubar__status"
            data-pt-menubar-toggle
            aria-expanded="true"
            aria-label="${s.menubarToggleLabel}"
            title="${s.menubarToggleLabel}"
          >
            ${SVG_PT_STATUS}
            <span class="pt-menubar__status-dot" aria-hidden="true"></span>
          </button>
          <span class="pt-menubar__icon" aria-hidden="true">${SVG_WIFI}</span>
          <span class="pt-menubar__clock" data-pt-clock>${s.clockText}</span>
        </div>
      </div>

      <div class="pt-mac-toast" data-pt-toast data-visible="false" role="status" aria-live="polite">
        <span class="pt-mac-toast__dot" aria-hidden="true"></span>
        <span data-pt-toast-text></span>
      </div>

      <div class="pt-desktop-aside" data-pt-aside>
        <div class="pt-desktop-badge">
          <div class="pt-desktop-badge__icon">${SVG_APP_ICON}</div>
          <div class="pt-desktop-badge__text">
            <span class="pt-desktop-badge__title">Port Tools</span>
            <span class="pt-desktop-badge__sub">${s.asideSub}</span>
          </div>
        </div>
        <button type="button" class="pt-reopen-btn" data-pt-reopen-btn>
          ${s.asideHintOpen}
        </button>
      </div>

      <div class="pt-popover-wrap" data-pt-popover data-open="true">
        <div class="pt-popover-caret" aria-hidden="true"></div>
        <div class="pt-popover" data-pt-popover-panel>
          <div class="pt-pop-header">
            <div class="pt-pop-title-row">
              <div class="pt-pop-title-left">
                <div class="pt-pop-brand">
                  <h3>Port Tools</h3>
                  <span class="pt-live-pill">
                    <span class="pt-live-pill__dot" aria-hidden="true"></span>
                    <span>LIVE</span>
                  </span>
                </div>
                <span class="pt-pop-subtitle" data-pt-subtitle>${s.subtitleAll}</span>
              </div>
              <div class="pt-pop-tools">
                <button
                  type="button"
                  class="pt-tool-btn"
                  data-pt-theme-toggle
                  aria-label="${s.themeToDark}"
                  title="${s.themeToDark}"
                >${SVG_MOON}</button>
                <button
                  type="button"
                  class="pt-tool-btn"
                  data-pt-refresh
                  aria-label="${s.refreshLabel}"
                  title="${s.refreshLabel}"
                >${SVG_REFRESH}</button>
              </div>
            </div>

            <div class="pt-filter-wrap">
              <span class="pt-filter-icon">${SVG_SEARCH}</span>
              <input
                type="text"
                class="pt-filter-input"
                data-pt-filter
                placeholder="${s.filterPlaceholder}"
                aria-label="${s.filterPlaceholder}"
                autocomplete="off"
                spellcheck="false"
              />
              <button
                type="button"
                class="pt-filter-clear"
                data-pt-filter-clear
                data-visible="false"
                aria-label="Clear filter"
              >×</button>
            </div>
          </div>

          <div class="pt-pop-body" data-pt-body>
            ${cardsHtml}

            <div class="pt-empty-state" data-pt-empty hidden>${s.emptyFilter}</div>

            <div class="pt-listeners" data-pt-listeners data-expanded="false">
              <button
                type="button"
                class="pt-listeners__toggle"
                data-pt-listeners-toggle
                aria-expanded="false"
              >
                <span class="pt-listeners__left">
                  <span class="pt-listeners__chev">${SVG_CHEVRON}</span>
                  <span>${s.otherListeners}</span>
                </span>
                <span class="pt-listeners__count" data-pt-listeners-count>${OTHER_LISTENERS.length}</span>
              </button>
              <div class="pt-listeners__drawer">
                <div class="pt-listeners__inner">
                  ${listenersHtml}
                </div>
              </div>
            </div>
          </div>

          <div class="pt-pop-footer">
            <span data-pt-updated>${s.updatedPrefix} 09:47</span>
            <span>${s.footerProxy}</span>
          </div>

          <div class="pt-ctx-menu" data-pt-ctx-menu data-open="false" role="menu">
            <button type="button" class="pt-ctx-item" data-pt-ctx-action="open" role="menuitem">
              ${SVG_EXT}
              <span>${s.ctxOpen}</span>
            </button>
            <button type="button" class="pt-ctx-item" data-pt-ctx-action="copy" role="menuitem">
              ${SVG_COPY}
              <span>${s.ctxCopy}</span>
            </button>
            <div class="pt-ctx-sep" role="separator"></div>
            <button type="button" class="pt-ctx-item" data-pt-ctx-action="inspect" role="menuitem">
              ${SVG_INSPECT}
              <span>${s.ctxInspect}</span>
            </button>
          </div>

          <div class="pt-inspector" data-pt-inspector data-open="false" aria-hidden="true">
            <div class="pt-inspector__head">
              <span class="pt-inspector__title" data-pt-insp-title>${s.inspectorTitle}</span>
              <button type="button" class="pt-inspector__close" data-pt-insp-close>${s.inspectorDone}</button>
            </div>
            <div class="pt-inspector__grid">
              <span class="pt-inspector__k">${s.inspectorHost}</span>
              <span class="pt-inspector__v" data-pt-insp-host></span>
              <span class="pt-inspector__k">${s.inspectorUpstream}</span>
              <span class="pt-inspector__v" data-pt-insp-upstream></span>
              <span class="pt-inspector__k">${s.inspectorProcess}</span>
              <span class="pt-inspector__v" data-pt-insp-proc></span>
              <span class="pt-inspector__k">${s.inspectorGit}</span>
              <span class="pt-inspector__v" data-pt-insp-git></span>
              <span class="pt-inspector__k">${s.inspectorPolicy}</span>
              <span class="pt-inspector__v">${s.inspectorPolicyVal}</span>
            </div>
            <div class="pt-inspector__cmd" data-pt-insp-cmd></div>
          </div>
        </div>
      </div>
    </div>
  `;

  const desktop = stage.querySelector<HTMLElement>('[data-pt-desktop]');
  const menubarToggle = stage.querySelector<HTMLButtonElement>('[data-pt-menubar-toggle]');
  const popoverWrap = stage.querySelector<HTMLElement>('[data-pt-popover]');
  const popoverPanel = stage.querySelector<HTMLElement>('[data-pt-popover-panel]');
  const reopenBtn = stage.querySelector<HTMLButtonElement>('[data-pt-reopen-btn]');
  const themeBtn = stage.querySelector<HTMLButtonElement>('[data-pt-theme-toggle]');
  const refreshBtn = stage.querySelector<HTMLButtonElement>('[data-pt-refresh]');
  const filterInput = stage.querySelector<HTMLInputElement>('[data-pt-filter]');
  const filterClear = stage.querySelector<HTMLButtonElement>('[data-pt-filter-clear]');
  const subtitleEl = stage.querySelector<HTMLElement>('[data-pt-subtitle]');
  const emptyEl = stage.querySelector<HTMLElement>('[data-pt-empty]');
  const updatedEl = stage.querySelector<HTMLElement>('[data-pt-updated]');
  const listenersWrap = stage.querySelector<HTMLElement>('[data-pt-listeners]');
  const listenersToggle = stage.querySelector<HTMLButtonElement>('[data-pt-listeners-toggle]');
  const listenersCountEl = stage.querySelector<HTMLElement>('[data-pt-listeners-count]');
  const ctxMenu = stage.querySelector<HTMLElement>('[data-pt-ctx-menu]');
  const inspector = stage.querySelector<HTMLElement>('[data-pt-inspector]');
  const inspClose = stage.querySelector<HTMLButtonElement>('[data-pt-insp-close]');
  const toastEl = stage.querySelector<HTMLElement>('[data-pt-toast]');
  const toastTextEl = stage.querySelector<HTMLElement>('[data-pt-toast-text]');

  const cards = Array.from(stage.querySelectorAll<HTMLElement>('[data-pt-card]'));
  const listenerRows = Array.from(stage.querySelectorAll<HTMLElement>('[data-pt-listener-row]'));
  const menuBtns = Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-pt-menu-btn]'));
  const hostPills = Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-pt-copy-host]'));

  let isPopoverOpen = true;
  let activeMenuIdx: number | null = null;
  let toastTimer = 0;
  let scanTick = 0;

  const syncCaretToStatusIcon = (): void => {
    if (!popoverWrap || !menubarToggle) return;
    const popRect = popoverWrap.getBoundingClientRect();
    const btnRect = menubarToggle.getBoundingClientRect();
    if (popRect.width <= 0 || btnRect.width <= 0) return;
    const btnCenterX = btnRect.left + btnRect.width / 2;
    const offsetFromRight = Math.max(24, Math.min(popRect.width - 30, popRect.right - btnCenterX - 5.5));
    popoverWrap.style.setProperty('--pt-caret-right', `${offsetFromRight.toFixed(1)}px`);
  };

  window.requestAnimationFrame(syncCaretToStatusIcon);
  window.addEventListener('resize', syncCaretToStatusIcon);

  const showToast = (msg: string): void => {
    if (!toastEl || !toastTextEl) return;
    toastTextEl.textContent = msg;
    toastEl.setAttribute('data-visible', 'true');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.setAttribute('data-visible', 'false');
    }, 2200);
  };

  const closeContextMenu = (): void => {
    activeMenuIdx = null;
    ctxMenu?.setAttribute('data-open', 'false');
    menuBtns.forEach((b) => b.setAttribute('aria-expanded', 'false'));
  };

  const setPopoverOpen = (open: boolean): void => {
    isPopoverOpen = open;
    popoverWrap?.setAttribute('data-open', open ? 'true' : 'false');
    menubarToggle?.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (reopenBtn) {
      reopenBtn.textContent = open ? s.asideHintOpen : s.asideHintClosed;
    }
    if (!open) {
      closeContextMenu();
    }
  };

  menubarToggle?.addEventListener('click', () => {
    setPopoverOpen(!isPopoverOpen);
  });

  reopenBtn?.addEventListener('click', () => {
    setPopoverOpen(!isPopoverOpen);
  });

  /* ---- Light / Dark Theme Toggle ---- */
  themeBtn?.addEventListener('click', () => {
    if (!desktop) return;
    const isDark = desktop.getAttribute('data-pt-theme') === 'dark';
    const nextTheme = isDark ? 'light' : 'dark';
    desktop.setAttribute('data-pt-theme', nextTheme);
    themeBtn.innerHTML = nextTheme === 'dark' ? SVG_SUN : SVG_MOON;
    const label = nextTheme === 'dark' ? s.themeToLight : s.themeToDark;
    themeBtn.setAttribute('aria-label', label);
    themeBtn.setAttribute('title', label);
  });

  /* ---- Refresh Scan Button ---- */
  refreshBtn?.addEventListener('click', () => {
    refreshBtn.setAttribute('data-spinning', 'true');
    scanTick += 1;
    const mins = (47 + scanTick) % 60;
    const hrs = 9 + Math.floor((47 + scanTick) / 60);
    const stamp = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
    if (updatedEl) updatedEl.textContent = `${s.updatedPrefix} ${stamp}`;
    window.setTimeout(() => {
      refreshBtn.removeAttribute('data-spinning');
    }, 450);
  });

  /* ---- Inline Live Filter Input ---- */
  const applyFilter = (): void => {
    const query = (filterInput?.value || '').trim().toLowerCase();
    filterClear?.setAttribute('data-visible', query.length > 0 ? 'true' : 'false');
    closeContextMenu();

    let visibleProjects = 0;
    cards.forEach((card) => {
      const hay = card.dataset.search || '';
      const match = query === '' || hay.includes(query);
      card.hidden = !match;
      if (match) visibleProjects += 1;
    });

    let visibleListeners = 0;
    listenerRows.forEach((row) => {
      const hay = row.dataset.search || '';
      const match = query === '' || hay.includes(query);
      row.hidden = !match;
      if (match) visibleListeners += 1;
    });

    if (listenersCountEl) {
      listenersCountEl.textContent = String(visibleListeners);
    }

    if (subtitleEl) {
      subtitleEl.textContent = query ? s.subtitleFiltered(visibleProjects, PROJECTS.length) : s.subtitleAll;
    }

    if (emptyEl) {
      emptyEl.hidden = visibleProjects > 0 || visibleListeners > 0;
    }

    // Auto-expand other listeners if search specifically matched only supporting listeners
    if (query && visibleProjects === 0 && visibleListeners > 0 && listenersWrap) {
      listenersWrap.setAttribute('data-expanded', 'true');
      listenersToggle?.setAttribute('aria-expanded', 'true');
    }
  };

  filterInput?.addEventListener('input', applyFilter);
  filterInput?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.stopPropagation();
    } else if (e.key === 'Escape') {
      if (filterInput.value) {
        filterInput.value = '';
        applyFilter();
      } else {
        filterInput.blur();
      }
    }
  });

  filterClear?.addEventListener('click', () => {
    if (!filterInput) return;
    filterInput.value = '';
    applyFilter();
    filterInput.focus();
  });

  /* ---- Copyable *.localhost Address Pills ---- */
  const copyHostWithFeedback = (pill: HTMLButtonElement): void => {
    const host = pill.dataset.ptCopyHost || '';
    const defaultLabel = pill.dataset.defaultLabel || host;
    const labelEl = pill.querySelector<HTMLElement>('[data-pt-host-label]');
    safeCopyText(`http://${host}`);
    pill.setAttribute('data-copied', 'true');
    if (labelEl) labelEl.textContent = s.copied;
    showToast(s.toastCopied(host));

    const prevTimer = Number(pill.dataset.copyTimer || '0');
    if (prevTimer) window.clearTimeout(prevTimer);
    const nextTimer = window.setTimeout(() => {
      pill.removeAttribute('data-copied');
      if (labelEl) labelEl.textContent = defaultLabel;
    }, 1500);
    pill.dataset.copyTimer = String(nextTimer);
  };

  hostPills.forEach((pill) => {
    pill.addEventListener('click', () => copyHostWithFeedback(pill));
  });

  /* ---- Native macOS ••• Context Menu ---- */
  menuBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = Number(btn.dataset.ptMenuBtn || '0');
      if (activeMenuIdx === idx && ctxMenu?.getAttribute('data-open') === 'true') {
        closeContextMenu();
        return;
      }
      activeMenuIdx = idx;
      menuBtns.forEach((b) => b.setAttribute('aria-expanded', b === btn ? 'true' : 'false'));

      if (ctxMenu && popoverPanel) {
        const panelRect = popoverPanel.getBoundingClientRect();
        const btnRect = btn.getBoundingClientRect();
        const relTop = btnRect.bottom - panelRect.top + 4;
        const spaceBelow = panelRect.height - relTop;
        const menuHeight = 104;

        ctxMenu.style.right = '14px';
        if (spaceBelow < menuHeight) {
          ctxMenu.style.top = `${Math.max(8, btnRect.top - panelRect.top - menuHeight - 4)}px`;
          ctxMenu.style.transformOrigin = 'bottom right';
        } else {
          ctxMenu.style.top = `${relTop}px`;
          ctxMenu.style.transformOrigin = 'top right';
        }
        ctxMenu.setAttribute('data-open', 'true');
      }
    });
  });

  const openInspector = (idx: number): void => {
    const proj = PROJECTS[idx];
    if (!proj || !inspector) return;
    const setField = (sel: string, val: string): void => {
      const el = inspector.querySelector<HTMLElement>(sel);
      if (el) el.textContent = val;
    };
    setField('[data-pt-insp-title]', `${proj.project} · ${s.inspectorTitle}`);
    setField('[data-pt-insp-host]', `http://${proj.host}`);
    setField('[data-pt-insp-upstream]', `127.0.0.1${proj.port} → :17890`);
    setField('[data-pt-insp-proc]', `${proj.pid} · ${proj.framework}`);
    setField('[data-pt-insp-git]', `${proj.branch} · ${proj.repo}`);
    setField('[data-pt-insp-cmd]', `$ ${proj.cmd}`);
    inspector.setAttribute('data-open', 'true');
    inspector.setAttribute('aria-hidden', 'false');
  };

  const closeInspector = (): void => {
    inspector?.setAttribute('data-open', 'false');
    inspector?.setAttribute('aria-hidden', 'true');
  };

  inspClose?.addEventListener('click', closeInspector);

  ctxMenu?.addEventListener('click', (e) => {
    const item = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-pt-ctx-action]');
    if (!item || activeMenuIdx === null) return;
    const idx = activeMenuIdx;
    const proj = PROJECTS[idx];
    const action = item.dataset.ptCtxAction;
    closeContextMenu();
    if (!proj) return;

    if (action === 'open') {
      const card = cards[idx];
      cards.forEach((c) => c.removeAttribute('data-highlight'));
      card?.setAttribute('data-highlight', 'true');
      showToast(s.toastOpened(proj.host));
      window.setTimeout(() => card?.removeAttribute('data-highlight'), 1400);
    } else if (action === 'copy') {
      const pill = cards[idx]?.querySelector<HTMLButtonElement>('[data-pt-copy-host]');
      if (pill) {
        copyHostWithFeedback(pill);
      } else {
        safeCopyText(`http://${proj.host}`);
        showToast(s.toastCopied(proj.host));
      }
    } else if (action === 'inspect') {
      openInspector(idx);
    }
  });

  // Dismiss context menu on outside click or Escape
  stage.addEventListener('click', (e) => {
    if (activeMenuIdx === null) return;
    const target = e.target as HTMLElement;
    if (!target.closest('[data-pt-ctx-menu]') && !target.closest('[data-pt-menu-btn]')) {
      closeContextMenu();
    }
  });

  /* ---- Collapsible Other Listeners (3) Drawer ---- */
  listenersToggle?.addEventListener('click', () => {
    if (!listenersWrap) return;
    const expanded = listenersWrap.getAttribute('data-expanded') === 'true';
    listenersWrap.setAttribute('data-expanded', expanded ? 'false' : 'true');
    listenersToggle.setAttribute('aria-expanded', expanded ? 'false' : 'true');
  });
}

/* ============================================================================
   VARIANT B IMPLEMENTATION — MILLED ANODIZED ALUMINUM THUNDERBOLT DOCK
   ============================================================================ */
interface CartridgeState {
  idx: number;
  docked: boolean;
  armed: boolean;
  dragging: boolean;
  /** Current vertical translation in px (0 = ejected tray, -travelPx = locked inside bay) */
  y: number;
  /** Spring velocity in px/sec */
  vy: number;
  /** Target y in px */
  targetY: number;
  el: HTMLElement;
  bayEl: HTMLElement;
  cueEl: HTMLElement | null;
}

function mountVariantB(stage: HTMLElement, s: CopyStrings, siteHref: string): void {
  const baysHtml = PROJECTS.map(
    (p, idx) => `
      <div class="pt-bay" data-bay-idx="${idx}" data-docked="${idx === 0 ? 'true' : 'false'}" data-armed="false">
        <div class="pt-bay__head">
          <span class="pt-bay__label">BAY 0${idx + 1}</span>
          <span class="pt-bay__led" aria-hidden="true"></span>
        </div>
        <div class="pt-bay__slot" title="${p.host} (${p.port})">
          <span class="pt-bay__pins" aria-hidden="true"></span>
        </div>
      </div>
    `,
  ).join('');

  const cartridgesHtml = PROJECTS.map(
    (p, idx) => `
      <div class="pt-cart-lane">
        <div
          class="pt-cartridge"
          role="button"
          tabindex="0"
          data-cart-idx="${idx}"
          data-docked="${idx === 0 ? 'true' : 'false'}"
          data-dragging="false"
          aria-pressed="${idx === 0 ? 'true' : 'false'}"
          aria-label="${p.project} ${p.port}"
        >
          <span class="pt-cart__tongue" aria-hidden="true"></span>
          <span class="pt-cart__led-bar" aria-hidden="true"></span>
          <span class="pt-cart__port">${p.port}</span>
          <span class="pt-cart__project">${p.project}</span>
          <span class="pt-cart__stack">${p.framework}</span>
          <span class="pt-cart__grip" aria-hidden="true">
            <span></span><span></span><span></span>
          </span>
          <span class="pt-cart__cue" data-cart-cue>${idx === 0 ? s.cartLocked : s.cartInsert}</span>
        </div>
      </div>
    `,
  ).join('');

  const first = PROJECTS[0];

  stage.innerHTML = `
    <div class="pt-dock-stage" data-pt-dock-stage>
      <div class="pt-dock-assembly">
        <div class="pt-dock-chassis" data-dock-chassis>
          <span class="pt-dock-screw pt-dock-screw--tl" aria-hidden="true"></span>
          <span class="pt-dock-screw pt-dock-screw--tr" aria-hidden="true"></span>
          <span class="pt-dock-screw pt-dock-screw--bl" aria-hidden="true"></span>
          <span class="pt-dock-screw pt-dock-screw--br" aria-hidden="true"></span>

          <div class="pt-dock-engraving">
            <span class="pt-dock-engraving__brand">
              ${SVG_BOLT}
              <span>PORT TOOLS · TB4 LOCAL DOCK</span>
            </span>
            <span data-dock-count>${s.dockLockedCount(1)}</span>
          </div>

          <div class="pt-dock-display" data-dock-display data-active="true">
            <div class="pt-dock-display__left">
              <span class="pt-dock-display__led" aria-hidden="true"></span>
              <button
                type="button"
                class="pt-dock-display__host"
                data-dock-host
                title="Copy http://${first.host}"
              >${first.host}</button>
            </div>
            <div class="pt-dock-display__right">
              <span data-dock-meta>${first.framework} · ${first.pid}</span>
              <span class="pt-dock-display__port" data-dock-port>${first.port}</span>
            </div>
          </div>

          <div class="pt-dock-bays">
            ${baysHtml}
          </div>
        </div>

        <div class="pt-cartridge-tray" data-cart-tray>
          ${cartridgesHtml}
        </div>
      </div>

      <div class="pt-dock-foot">
        <span class="pt-dock-hint">${s.dockHint}</span>
        <div class="pt-dock-actions">
          <button type="button" class="pt-dock-btn" data-dock-all>${s.dockAll}</button>
          <button type="button" class="pt-dock-btn" data-eject-all>${s.ejectAll}</button>
          <a class="pt-dock-btn" href="${siteHref}" target="_blank" rel="noopener noreferrer">${s.openSite}</a>
        </div>
      </div>
    </div>
  `;

  const chassis = stage.querySelector<HTMLElement>('[data-dock-chassis]');
  const display = stage.querySelector<HTMLElement>('[data-dock-display]');
  const hostBtn = stage.querySelector<HTMLButtonElement>('[data-dock-host]');
  const metaEl = stage.querySelector<HTMLElement>('[data-dock-meta]');
  const portEl = stage.querySelector<HTMLElement>('[data-dock-port]');
  const countEl = stage.querySelector<HTMLElement>('[data-dock-count]');
  const dockAllBtn = stage.querySelector<HTMLButtonElement>('[data-dock-all]');
  const ejectAllBtn = stage.querySelector<HTMLButtonElement>('[data-eject-all]');

  const getTravelPx = (): number => (window.innerWidth < 640 ? 41 : 56);
  const isReduced = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const states: CartridgeState[] = PROJECTS.map((_, idx) => {
    const el = stage.querySelector<HTMLElement>(`[data-cart-idx="${idx}"]`)!;
    const bayEl = stage.querySelector<HTMLElement>(`[data-bay-idx="${idx}"]`)!;
    const cueEl = el.querySelector<HTMLElement>('[data-cart-cue]');
    const docked = idx === 0;
    const travel = getTravelPx();
    const initialY = docked ? -travel : 0;
    el.style.setProperty('--cart-y', `${initialY}px`);
    return {
      idx,
      docked,
      armed: false,
      dragging: false,
      y: initialY,
      vy: 0,
      targetY: initialY,
      el,
      bayEl,
      cueEl,
    };
  });

  const dockedHistory: number[] = [0];
  let activeDisplayIdx: number | null = 0;
  let rafId = 0;
  let lastTime = 0;
  let recoilTimer = 0;
  let hostCopyTimer = 0;

  const triggerChassisRecoil = (): void => {
    if (!chassis || isReduced()) return;
    chassis.setAttribute('data-recoil', 'true');
    window.clearTimeout(recoilTimer);
    recoilTimer = window.setTimeout(() => {
      chassis.removeAttribute('data-recoil');
    }, 130);
  };

  const updateReadout = (): void => {
    const dockedCount = states.filter((st) => st.docked).length;
    if (countEl) countEl.textContent = s.dockLockedCount(dockedCount);

    // Ensure activeDisplayIdx refers to a currently docked cartridge
    if (activeDisplayIdx === null || !states[activeDisplayIdx]?.docked) {
      activeDisplayIdx = null;
      for (let i = dockedHistory.length - 1; i >= 0; i -= 1) {
        const candidate = dockedHistory[i];
        if (states[candidate]?.docked) {
          activeDisplayIdx = candidate;
          break;
        }
      }
    }

    if (activeDisplayIdx === null) {
      display?.setAttribute('data-active', 'false');
      if (hostBtn) {
        hostBtn.textContent = s.dockStandby;
        hostBtn.removeAttribute('data-copied');
      }
      if (metaEl) metaEl.textContent = '0 / 4 ACTIVE';
      if (portEl) portEl.textContent = ':----';
      return;
    }

    const proj = PROJECTS[activeDisplayIdx];
    display?.setAttribute('data-active', 'true');
    if (hostBtn) {
      hostBtn.textContent = proj.host;
      hostBtn.removeAttribute('data-copied');
      hostBtn.title = `Copy http://${proj.host}`;
    }
    if (metaEl) metaEl.textContent = `${proj.framework} · ${proj.pid}`;
    if (portEl) portEl.textContent = proj.port;
  };

  const stepSprings = (now: number): void => {
    rafId = 0;
    const dt = lastTime ? Math.min(0.032, (now - lastTime) / 1000) : 0.016;
    lastTime = now;

    const stiffness = 390;
    const damping = 21; // crisp mechanical overshoot then clean lock-in settle
    let anyMoving = false;

    for (const st of states) {
      if (st.dragging) continue;
      const diff = st.targetY - st.y;
      if (isReduced() || (Math.abs(diff) < 0.08 && Math.abs(st.vy) < 0.4)) {
        st.y = st.targetY;
        st.vy = 0;
      } else {
        const acc = stiffness * diff - damping * st.vy;
        st.vy += acc * dt;
        st.y += st.vy * dt;
        anyMoving = true;
      }
      st.el.style.setProperty('--cart-y', `${st.y.toFixed(2)}px`);
    }

    if (anyMoving) {
      rafId = window.requestAnimationFrame(stepSprings);
    } else {
      lastTime = 0;
    }
  };

  const ensureSpringLoop = (): void => {
    if (!rafId) {
      lastTime = 0;
      rafId = window.requestAnimationFrame(stepSprings);
    }
  };

  const setCartridgeDocked = (st: CartridgeState, dock: boolean, initialVelocity = 0): void => {
    const travel = getTravelPx();
    const changed = st.docked !== dock;
    st.docked = dock;
    st.armed = false;
    st.targetY = dock ? -travel : 0;

    if (changed && !isReduced()) {
      // Give a crisp tactile impulse so click-to-dock has satisfying mechanical overshoot
      st.vy = initialVelocity !== 0 ? initialVelocity : dock ? -280 : 210;
    }

    st.el.setAttribute('data-docked', dock ? 'true' : 'false');
    st.el.setAttribute('aria-pressed', dock ? 'true' : 'false');
    st.bayEl.setAttribute('data-docked', dock ? 'true' : 'false');
    st.bayEl.setAttribute('data-armed', 'false');
    if (st.cueEl) st.cueEl.textContent = dock ? s.cartLocked : s.cartInsert;

    if (dock) {
      const existingPos = dockedHistory.indexOf(st.idx);
      if (existingPos >= 0) dockedHistory.splice(existingPos, 1);
      dockedHistory.push(st.idx);
      activeDisplayIdx = st.idx;
      if (changed) {
        triggerChassisRecoil();
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate(10);
        }
      }
    }

    updateReadout();
    ensureSpringLoop();
  };

  /* ---- Pointer Drag + Click + Keyboard Interaction per Cartridge ---- */
  states.forEach((st) => {
    let startClientY = 0;
    let startCartY = 0;
    let moved = false;
    let lastClientY = 0;
    let lastStamp = 0;
    let pointerVel = 0;

    st.el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.stopPropagation();
      st.dragging = true;
      st.vy = 0;
      moved = false;
      startClientY = e.clientY;
      lastClientY = e.clientY;
      lastStamp = performance.now();
      pointerVel = 0;
      startCartY = st.y;
      st.el.setAttribute('data-dragging', 'true');
      st.el.setPointerCapture(e.pointerId);
    });

    st.el.addEventListener('pointermove', (e) => {
      if (!st.dragging) return;
      const deltaY = e.clientY - startClientY;
      if (Math.abs(deltaY) > 5) moved = true;

      const travel = getTravelPx();
      const rawY = startCartY + deltaY;
      // Soft rubber-band resistance beyond mechanical stops
      let clampedY = rawY;
      if (rawY < -travel) {
        clampedY = -travel + (rawY + travel) * 0.22;
      } else if (rawY > 0) {
        clampedY = rawY * 0.22;
      }

      const now = performance.now();
      const dtMs = Math.max(4, now - lastStamp);
      pointerVel = ((e.clientY - lastClientY) / dtMs) * 1000;
      lastClientY = e.clientY;
      lastStamp = now;

      st.y = clampedY;
      st.el.style.setProperty('--cart-y', `${clampedY.toFixed(2)}px`);

      // Arm bay LED & chamfer glow once cartridge crosses detent threshold
      const progress = Math.max(0, Math.min(1, -clampedY / travel));
      const armed = !st.docked && progress >= 0.46;
      if (armed !== st.armed) {
        st.armed = armed;
        st.bayEl.setAttribute('data-armed', armed ? 'true' : 'false');
      }
    });

    const endDrag = (e: PointerEvent): void => {
      if (!st.dragging) return;
      st.dragging = false;
      st.el.setAttribute('data-dragging', 'false');
      if (st.el.hasPointerCapture(e.pointerId)) {
        st.el.releasePointerCapture(e.pointerId);
      }

      const travel = getTravelPx();
      if (!moved) {
        // Clean click toggles dock/eject
        setCartridgeDocked(st, !st.docked);
        return;
      }

      const progress = -st.y / travel;
      // Snap based on detent threshold + flick velocity
      const shouldDock = pointerVel < -260 ? true : pointerVel > 260 ? false : progress >= 0.46;
      const clampedVel = Math.max(-420, Math.min(420, pointerVel * 0.45));
      setCartridgeDocked(st, shouldDock, clampedVel);
    };

    st.el.addEventListener('pointerup', endDrag);
    st.el.addEventListener('pointercancel', endDrag);

    st.el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setCartridgeDocked(st, !st.docked);
      }
    });
  });

  /* ---- Click OLED Host to Copy ---- */
  hostBtn?.addEventListener('click', () => {
    if (activeDisplayIdx === null) return;
    const proj = PROJECTS[activeDisplayIdx];
    safeCopyText(`http://${proj.host}`);
    hostBtn.setAttribute('data-copied', 'true');
    hostBtn.textContent = `${proj.host} · ${s.copied}`;
    window.clearTimeout(hostCopyTimer);
    hostCopyTimer = window.setTimeout(() => {
      hostBtn.removeAttribute('data-copied');
      updateReadout();
    }, 1500);
  });

  /* ---- Dock All / Eject All Staggered Spring Cascade ---- */
  dockAllBtn?.addEventListener('click', () => {
    states.forEach((st, i) => {
      window.setTimeout(() => setCartridgeDocked(st, true), i * 70);
    });
  });

  ejectAllBtn?.addEventListener('click', () => {
    states.forEach((st, i) => {
      window.setTimeout(() => setCartridgeDocked(st, false), i * 60);
    });
  });

  /* ---- Keep travel synced across viewport resize ---- */
  window.addEventListener('resize', () => {
    const travel = getTravelPx();
    states.forEach((st) => {
      if (st.dragging) return;
      st.targetY = st.docked ? -travel : 0;
      st.y = st.targetY;
      st.vy = 0;
      st.el.style.setProperty('--cart-y', `${st.y}px`);
    });
  });
}
