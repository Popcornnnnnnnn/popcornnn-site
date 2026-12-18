/**
 * Plate 07 · Port Tools — Authentic Full-Bleed macOS Desktop Exhibit
 * - Photorealistic aerial macOS desktop backdrop (/showcase/macos-desktop-bg.webp)
 * - Full-width translucent dark-frosted macOS Tahoe/Sequoia menu bar with clickable Port Tools icon
 * - Recessed working developer terminal window on the left half of desktop
 * - Floating translucent liquid-glass macOS Dock at bottom center
 * - Authentic 356px SwiftUI Liquid-Glass Port Tools popover (Light/Dark glass toggle,
 *   live filter, copyable *.localhost pills, native context menu, inspector, collapsible drawer)
 */

interface ProjectService {
  id: string;
  project: string;
  shortName: string;
  repo: string;
  branch: string;
  framework: string;
  host: string;
  port: string;
  pid: string;
  cmd: string;
  readyBanner: string;
  logLine: string;
}

interface OtherListener {
  name: string;
  port: string;
  pid: string;
  roleEn: string;
  roleZh: string;
}

interface CopyStrings {
  finderApp: string;
  menus: readonly string[];
  clockText: string;
  clockShort: string;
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
  workspaceLabel: string;
  verifiedByPt: string;
  dockLabels: {
    finder: string;
    safari: string;
    code: string;
    terminal: string;
    portTools: string;
  };
}

const PROJECTS: readonly ProjectService[] = [
  {
    id: 'popcornnn-site',
    project: 'popcornnn-site',
    shortName: 'popcornnn-site',
    repo: 'Popcornnnnnnnn/popcornnn-site',
    branch: 'feat/soty',
    framework: 'Astro 5',
    host: 'popcornnn.localhost',
    port: ':4321',
    pid: 'PID 48210',
    cmd: 'pnpm dev --host 127.0.0.1 --port 4321',
    readyBanner: 'astro v5.1.0  ready in 214 ms',
    logLine: '10:27:02 [proxy] GET / 200 12ms',
  },
  {
    id: 'phone-3d-ui-studio',
    project: 'phone-3d-ui-studio',
    shortName: 'phone-3d-ui',
    repo: 'Popcornnnnnnnn/phone-3d-ui-studio',
    branch: 'main',
    framework: 'Three.js',
    host: 'phone3d.localhost',
    port: ':5173',
    pid: 'PID 51904',
    cmd: 'vite --host 127.0.0.1 --port 5173',
    readyBanner: 'VITE v6.2.1  ready in 148 ms',
    logLine: '10:26:54 [vite] hmr update /src/scene.ts',
  },
  {
    id: 'watchpost',
    project: 'watchpost',
    shortName: 'watchpost',
    repo: 'Popcornnnnnnnn/watchpost',
    branch: 'main',
    framework: 'Python',
    host: 'watchpost.localhost',
    port: ':8787',
    pid: 'PID 30412',
    cmd: 'uv run uvicorn watchpost.app:app --port 8787',
    readyBanner: 'Uvicorn running · 10 channels armed',
    logLine: '10:26:48 [quiet-gate] draft held #ops',
  },
  {
    id: 'wechat-mcp',
    project: 'wechat-mcp',
    shortName: 'wechat-mcp',
    repo: 'Popcornnnnnnnn/wechat-mcp',
    branch: 'main',
    framework: 'FastMCP',
    host: 'wechat-mcp.localhost',
    port: ':8300',
    pid: 'PID 61108',
    cmd: 'fastmcp run server.py --transport http --port 8300',
    readyBanner: 'FastMCP 2.4 · 48 local tools mounted',
    logLine: '10:26:39 [sqlite] FTS5 index ready 18ms',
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
      finderApp: '访达',
      menus: ['文件', '编辑', '显示', '前往', '窗口', '帮助'],
      clockText: '12月18日 周五 10:27',
      clockShort: '周五 10:27',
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
      workspaceLabel: '本地工作区',
      verifiedByPt: 'Port Tools 已验证归属',
      dockLabels: {
        finder: '访达',
        safari: '浏览器',
        code: '编辑器',
        terminal: '终端',
        portTools: 'Port Tools',
      },
    };
  }
  return {
    finderApp: 'Finder',
    menus: ['File', 'Edit', 'View', 'Go', 'Window', 'Help'],
    clockText: 'Fri 18 Dec 10:27',
    clockShort: 'Fri 10:27',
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
    workspaceLabel: 'WORKSPACE',
    verifiedByPt: 'Verified by Port Tools',
    dockLabels: {
      finder: 'Finder',
      safari: 'Safari',
      code: 'Code',
      terminal: 'Terminal',
      portTools: 'Port Tools',
    },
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
const SVG_APPLE = `<svg width="11" height="14" viewBox="0 0 14 17" fill="currentColor" aria-hidden="true"><path d="M11.63 9.04c-.02-1.88 1.54-2.79 1.61-2.83-.88-1.29-2.25-1.46-2.73-1.48-1.15-.12-2.26.69-2.85.69-.59 0-1.5-.67-2.47-.65-1.27.02-2.45.74-3.1 1.88-1.33 2.31-.34 5.72.95 7.59.63.91 1.38 1.94 2.37 1.9.95-.04 1.31-.61 2.46-.61 1.15 0 1.48.61 2.48.59 1.03-.02 1.67-.93 2.3-1.85.73-1.06 1.03-2.09 1.04-2.14-.02-.01-2.04-.78-2.06-3.09zM9.75 3.45c.52-.64.88-1.52.78-2.41-.76.03-1.69.51-2.23 1.14-.48.56-.91 1.46-.79 2.33.85.07 1.72-.43 2.24-1.06z"/></svg>`;

const SVG_PT_STATUS = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5.5" r="2.5"/><circle cx="6.2" cy="16.5" r="2.5"/><circle cx="17.8" cy="16.5" r="2.5"/><path d="M10.7 7.8 7.5 14.2M13.3 7.8l3.2 6.4M8.8 16.5h6.4"/></svg>`;

const SVG_WIFI = `<svg width="14" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M1.5 4.2a9.5 9.5 0 0 1 13 0M4.2 6.9a5.8 5.8 0 0 1 7.6 0M6.8 9.5a2.1 2.1 0 0 1 2.4 0"/><circle cx="8" cy="11" r="0.85" fill="currentColor" stroke="none"/></svg>`;

const SVG_CONTROL_CENTER = `<svg width="13" height="12" viewBox="0 0 16 14" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true"><rect x="1.2" y="1.4" width="13.6" height="4.6" rx="2.3"/><circle cx="12.2" cy="3.7" r="1.4" fill="currentColor" stroke="none"/><rect x="1.2" y="8" width="13.6" height="4.6" rx="2.3"/><circle cx="3.8" cy="10.3" r="1.4" fill="currentColor" stroke="none"/></svg>`;

const SVG_SPOTLIGHT = `<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.6"/><path d="m10.5 10.5 3.2 3.2"/></svg>`;

const SVG_MOON = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>`;

const SVG_SUN = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`;

const SVG_REFRESH = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>`;

const SVG_SEARCH = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7.5"/><path d="m20 20-3.8-3.8"/></svg>`;

const SVG_VERIFIED = `<svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 1.2 2.4 3.4v4.1c0 3.3 2.3 6.2 5.6 7.3 3.3-1.1 5.6-4 5.6-7.3V3.4L8 1.2Zm-.7 9.1L4.9 8l1-1 1.4 1.3 3-3.1 1 1-4 4.1Z"/></svg>`;

const SVG_BRANCH = `<svg class="pt-branch-icon" width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="4.5" cy="3.5" r="1.5"/><circle cx="11.5" cy="3.5" r="1.5"/><circle cx="8" cy="12.5" r="1.5"/><path d="M4.5 5v1.4c0 1.4 1.3 2.2 3.5 2.8v1.8M11.5 5v1.4c0 1.4-1.3 2.2-3.5 2.8"/></svg>`;

const SVG_LINK = `<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.7 9.3a3 3 0 0 0 4.2 0l1.9-1.9a3 3 0 0 0-4.2-4.2L7.5 4.3"/><path d="M9.3 6.7a3 3 0 0 0-4.2 0L3.2 8.6a3 3 0 1 0 4.2 4.2l1.1-1.1"/></svg>`;

const SVG_DOTS = `<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="3.2" cy="8" r="1.25"/><circle cx="8" cy="8" r="1.25"/><circle cx="12.8" cy="8" r="1.25"/></svg>`;

const SVG_CHEVRON = `<svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 2.5 3.5 3.5-3.5 3.5"/></svg>`;

const SVG_EXT = `<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h7v7M13 3 6.5 9.5M10.5 13H3V5.5"/></svg>`;

const SVG_COPY = `<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="5.5" width="7.5" height="8" rx="1.4"/><path d="M3 10.5V3.9A1.4 1.4 0 0 1 4.4 2.5h5.8"/></svg>`;

const SVG_INSPECT = `<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="5.8"/><path d="M8 7.3v3.4M8 5.2h.01"/></svg>`;

/* ---- Authentic macOS Dock Squircle App Icons ---- */
const DOCK_ICON_FINDER = `<svg viewBox="0 0 40 40" width="32" height="32" fill="none" aria-hidden="true"><defs><linearGradient id="pt-f-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#58b9ff"/><stop offset="100%" stop-color="#1c7ef2"/></linearGradient></defs><rect width="40" height="40" rx="9" fill="url(#pt-f-bg)"/><path d="M21 0h19v40H19.5c-2.2-6-3-12-2.2-19.5h4.2C20.7 13 21.1 6.2 21 0Z" fill="#e9f5ff" opacity="0.92"/><rect x="12.5" y="12.5" width="2.5" height="5" rx="1.2" fill="#17385c"/><rect x="25" y="12.5" width="2.5" height="5" rx="1.2" fill="#17385c"/><path d="M12.5 25.5c4.5 3.6 10.5 3.6 15 0" stroke="#17385c" stroke-width="2.2" stroke-linecap="round"/></svg>`;

const DOCK_ICON_SAFARI = `<svg viewBox="0 0 40 40" width="32" height="32" fill="none" aria-hidden="true"><defs><linearGradient id="pt-s-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f7f9fc"/><stop offset="100%" stop-color="#dde3ec"/></linearGradient><linearGradient id="pt-s-dial" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#45b7ff"/><stop offset="100%" stop-color="#0b6be8"/></linearGradient></defs><rect width="40" height="40" rx="9" fill="url(#pt-s-bg)"/><circle cx="20" cy="20" r="14.5" fill="url(#pt-s-dial)"/><path d="M27.2 12.8 22 22l-9.2 5.2L18 18l9.2-5.2Z" fill="#ffffff"/><path d="M27.2 12.8 22 22 18 18l9.2-5.2Z" fill="#ff3b30"/></svg>`;

const DOCK_ICON_CODE = `<svg viewBox="0 0 40 40" width="32" height="32" fill="none" aria-hidden="true"><defs><linearGradient id="pt-c-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#222836"/><stop offset="100%" stop-color="#11151e"/></linearGradient></defs><rect width="40" height="40" rx="9" fill="url(#pt-c-bg)"/><path d="m15 14-6 6 6 6M25 14l6 6-6 6M21.5 11.5l-3 17" stroke="#58b9ff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const DOCK_ICON_TERM = `<svg viewBox="0 0 40 40" width="32" height="32" fill="none" aria-hidden="true"><defs><linearGradient id="pt-t-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#353a44"/><stop offset="100%" stop-color="#191c22"/></linearGradient></defs><rect width="40" height="40" rx="9" fill="url(#pt-t-bg)"/><rect x="3" y="3" width="34" height="34" rx="6.5" fill="#13161c" stroke="rgba(255,255,255,0.14)" stroke-width="1"/><path d="m11 14 5.5 4.8L11 23.6" stroke="#f3f4f6" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M19.5 23.6h8" stroke="#30d158" stroke-width="2.3" stroke-linecap="round"/></svg>`;

const DOCK_ICON_PORTTOOLS = `<svg viewBox="0 0 64 64" width="32" height="32" fill="none" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#060d36"/><circle cx="32" cy="34" r="20" stroke="#18c5ff" stroke-width="3.2" opacity="0.88"/><path d="M32 16L18 42h28L32 16Z" stroke="#36d6ff" stroke-width="3.4" stroke-linejoin="round"/><circle cx="32" cy="16" r="6.5" fill="#060d36" stroke="#4de0ff" stroke-width="3.4"/><circle cx="18" cy="42" r="6.5" fill="#060d36" stroke="#24ccff" stroke-width="3.4"/><circle cx="46" cy="42" r="6.5" fill="#060d36" stroke="#24ccff" stroke-width="3.4"/><circle cx="48.5" cy="23.5" r="5.2" fill="#22c55e" stroke="#060d36" stroke-width="2.2"/></svg>`;

export function initPortToolsAB(): void {
  const root = document.querySelector<HTMLElement>('[data-porttools-ab]');
  if (!root || root.dataset.ptInit === 'true') return;
  root.dataset.ptInit = 'true';

  const localeAttr = root.dataset.locale || document.documentElement.dataset.locale || 'en';
  const isZh = localeAttr.toLowerCase().startsWith('zh');
  const s = getStrings(isZh);

  const menuItemsHtml = s.menus.map((m) => `<span class="pt-menubar__item">${m}</span>`).join('');

  const sidebarTabsHtml = PROJECTS.map(
    (p, idx) => `
      <button
        type="button"
        class="pt-win-tab"
        data-pt-win-tab="${idx}"
        aria-selected="${idx === 0 ? 'true' : 'false'}"
      >
        <span class="pt-win-tab__dot" aria-hidden="true"></span>
        <span>${p.shortName}</span>
      </button>
    `,
  ).join('');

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

  root.innerHTML = `
    <div class="pt-mac-desktop" data-pt-desktop data-pt-theme="light">
      <div class="pt-menubar" role="toolbar" aria-label="macOS menu bar">
        <div class="pt-menubar__left">
          <span class="pt-menubar__apple">${SVG_APPLE}</span>
          <span class="pt-menubar__app">${s.finderApp}</span>
          ${menuItemsHtml}
        </div>
        <div class="pt-menubar__right">
          <span class="pt-menubar__icon pt-menubar__spotlight" aria-hidden="true">${SVG_SPOTLIGHT}</span>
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
          <span class="pt-menubar__icon pt-menubar__cc" aria-hidden="true">${SVG_CONTROL_CENTER}</span>
          <span class="pt-menubar__clock" data-pt-clock>${s.clockText}</span>
        </div>
      </div>

      <div class="pt-mac-toast" data-pt-toast data-visible="false" role="status" aria-live="polite">
        <span class="pt-mac-toast__dot" aria-hidden="true"></span>
        <span data-pt-toast-text></span>
      </div>

      <!-- Authentic Recessed Developer Workspace Window -->
      <div class="pt-dev-window" data-pt-dev-window aria-label="Local developer terminal">
        <div class="pt-win-titlebar">
          <span class="pt-traffic" aria-hidden="true">
            <span class="pt-traffic__dot pt-traffic__dot--red"></span>
            <span class="pt-traffic__dot pt-traffic__dot--yellow"></span>
            <span class="pt-traffic__dot pt-traffic__dot--green"></span>
          </span>
          <span class="pt-win-title" data-pt-win-title>popcornnn-site — zsh — 80×24</span>
          <span></span>
        </div>
        <div class="pt-win-body">
          <div class="pt-win-sidebar" role="tablist" aria-label="Active local repositories">
            <span class="pt-win-sidebar__kicker">${s.workspaceLabel}</span>
            ${sidebarTabsHtml}
          </div>
          <div class="pt-win-term" data-pt-win-term></div>
        </div>
        <div class="pt-win-foot">
          <span data-pt-win-foot-left>127.0.0.1:4321 · Astro 5</span>
          <span>4 LISTENERS · UTF-8</span>
        </div>
      </div>

      <!-- Hero 356px Authentic SwiftUI Liquid-Glass Popover -->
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
            <span data-pt-updated>${s.updatedPrefix} 10:27</span>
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

      <!-- Translucent macOS Liquid-Glass Dock -->
      <div class="pt-mac-dock" role="toolbar" aria-label="macOS Dock">
        <button type="button" class="pt-dock-app" data-pt-dock-app="finder" title="${s.dockLabels.finder}" aria-label="${s.dockLabels.finder}">
          <span class="pt-dock-app__icon">${DOCK_ICON_FINDER}</span>
          <span class="pt-dock-app__dot" aria-hidden="true"></span>
        </button>
        <button type="button" class="pt-dock-app" data-pt-dock-app="safari" title="${s.dockLabels.safari}" aria-label="${s.dockLabels.safari}">
          <span class="pt-dock-app__icon">${DOCK_ICON_SAFARI}</span>
          <span class="pt-dock-app__dot pt-dock-app__dot--off" aria-hidden="true"></span>
        </button>
        <button type="button" class="pt-dock-app" data-pt-dock-app="code" title="${s.dockLabels.code}" aria-label="${s.dockLabels.code}">
          <span class="pt-dock-app__icon">${DOCK_ICON_CODE}</span>
          <span class="pt-dock-app__dot pt-dock-app__dot--off" aria-hidden="true"></span>
        </button>
        <button type="button" class="pt-dock-app" data-pt-dock-app="terminal" title="${s.dockLabels.terminal}" aria-label="${s.dockLabels.terminal}">
          <span class="pt-dock-app__icon">${DOCK_ICON_TERM}</span>
          <span class="pt-dock-app__dot" aria-hidden="true"></span>
        </button>
        <span class="pt-dock-sep" aria-hidden="true"></span>
        <button type="button" class="pt-dock-app" data-pt-dock-app="porttools" title="${s.dockLabels.portTools}" aria-label="${s.dockLabels.portTools}">
          <span class="pt-dock-app__icon">${DOCK_ICON_PORTTOOLS}</span>
          <span class="pt-dock-app__dot" aria-hidden="true"></span>
        </button>
      </div>
    </div>
  `;

  const desktop = root.querySelector<HTMLElement>('[data-pt-desktop]');
  const menubarToggle = root.querySelector<HTMLButtonElement>('[data-pt-menubar-toggle]');
  const clockEl = root.querySelector<HTMLElement>('[data-pt-clock]');
  const popoverWrap = root.querySelector<HTMLElement>('[data-pt-popover]');
  const popoverPanel = root.querySelector<HTMLElement>('[data-pt-popover-panel]');
  const themeBtn = root.querySelector<HTMLButtonElement>('[data-pt-theme-toggle]');
  const refreshBtn = root.querySelector<HTMLButtonElement>('[data-pt-refresh]');
  const filterInput = root.querySelector<HTMLInputElement>('[data-pt-filter]');
  const filterClear = root.querySelector<HTMLButtonElement>('[data-pt-filter-clear]');
  const subtitleEl = root.querySelector<HTMLElement>('[data-pt-subtitle]');
  const emptyEl = root.querySelector<HTMLElement>('[data-pt-empty]');
  const updatedEl = root.querySelector<HTMLElement>('[data-pt-updated]');
  const listenersWrap = root.querySelector<HTMLElement>('[data-pt-listeners]');
  const listenersToggle = root.querySelector<HTMLButtonElement>('[data-pt-listeners-toggle]');
  const listenersCountEl = root.querySelector<HTMLElement>('[data-pt-listeners-count]');
  const ctxMenu = root.querySelector<HTMLElement>('[data-pt-ctx-menu]');
  const inspector = root.querySelector<HTMLElement>('[data-pt-inspector]');
  const inspClose = root.querySelector<HTMLButtonElement>('[data-pt-insp-close]');
  const toastEl = root.querySelector<HTMLElement>('[data-pt-toast]');
  const toastTextEl = root.querySelector<HTMLElement>('[data-pt-toast-text]');
  const devWindow = root.querySelector<HTMLElement>('[data-pt-dev-window]');
  const winTitleEl = root.querySelector<HTMLElement>('[data-pt-win-title]');
  const winTermEl = root.querySelector<HTMLElement>('[data-pt-win-term]');
  const winFootLeft = root.querySelector<HTMLElement>('[data-pt-win-foot-left]');

  const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-pt-card]'));
  const listenerRows = Array.from(root.querySelectorAll<HTMLElement>('[data-pt-listener-row]'));
  const menuBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-pt-menu-btn]'));
  const hostPills = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-pt-copy-host]'));
  const winTabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-pt-win-tab]'));
  const dockPortToolsBtn = root.querySelector<HTMLButtonElement>('[data-pt-dock-app="porttools"]');
  const dockTermBtn = root.querySelector<HTMLButtonElement>('[data-pt-dock-app="terminal"]');

  let isPopoverOpen = true;
  let activeMenuIdx: number | null = null;
  let toastTimer = 0;
  let pulseTimer = 0;
  let scanTick = 0;

  /* ---- Render Recessed Developer Terminal Session ---- */
  const renderTerminalProject = (idx: number, shouldPulse = false): void => {
    const p = PROJECTS[idx] || PROJECTS[0];
    winTabs.forEach((t, i) => t.setAttribute('aria-selected', i === idx ? 'true' : 'false'));
    if (winTitleEl) winTitleEl.textContent = `${p.project} — zsh — 80×24`;
    if (winFootLeft) winFootLeft.textContent = `127.0.0.1${p.port} · ${p.framework}`;
    if (winTermEl) {
      winTermEl.innerHTML = `
        <div class="pt-term-line"><span class="pt-term-arrow">➜</span> <span class="pt-term-dir">${p.project}</span> <span class="pt-term-git">git:(${p.branch})</span> <span class="pt-term-cmd">${p.cmd}</span></div>
        <div class="pt-term-line">&nbsp;</div>
        <div class="pt-term-line"><span class="pt-term-badge">LIVE</span> <span class="pt-term-cmd">${p.readyBanner}</span></div>
        <div class="pt-term-line">&nbsp;</div>
        <div class="pt-term-line"><span class="pt-term-muted">┃ Local   </span><span class="pt-term-cmd">http://localhost${p.port}/</span></div>
        <div class="pt-term-line"><span class="pt-term-muted">┃ Proxy   </span><span class="pt-term-url">http://${p.host}</span></div>
        <div class="pt-term-line"><span class="pt-term-muted">┃ Status  </span><span class="pt-term-arrow">●</span> <span>${s.verifiedByPt} (${p.pid})</span></div>
        <div class="pt-term-line">&nbsp;</div>
        <div class="pt-term-line"><span class="pt-term-muted">${p.logLine}</span></div>
        <div class="pt-term-line"><span class="pt-term-muted">10:27:05 [loopback] route pinned → :17890</span></div>
        <div class="pt-term-line">&nbsp;</div>
        <div class="pt-term-line"><span class="pt-term-arrow">➜</span> <span class="pt-term-dir">${p.project}</span> <span class="pt-term-git">git:(${p.branch})</span> <span class="pt-term-cursor" aria-hidden="true"></span></div>
      `;
    }
    if (shouldPulse && devWindow) {
      devWindow.setAttribute('data-pulse', 'true');
      window.clearTimeout(pulseTimer);
      pulseTimer = window.setTimeout(() => devWindow.removeAttribute('data-pulse'), 520);
    }
  };

  renderTerminalProject(0, false);

  winTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.dataset.ptWinTab || '0');
      renderTerminalProject(idx, true);
    });
  });

  /* ---- Responsive Clock & Pixel-Exact Caret Alignment ---- */
  const syncResponsiveChrome = (): void => {
    if (clockEl) {
      clockEl.textContent = window.innerWidth < 640 ? s.clockShort : s.clockText;
    }
    if (!popoverWrap || !menubarToggle) return;
    const popRect = popoverWrap.getBoundingClientRect();
    const btnRect = menubarToggle.getBoundingClientRect();
    if (popRect.width <= 0 || btnRect.width <= 0) return;
    const btnCenterX = btnRect.left + btnRect.width / 2;
    const offsetFromRight = Math.max(22, Math.min(popRect.width - 30, popRect.right - btnCenterX - 5.5));
    popoverWrap.style.setProperty('--pt-caret-right', `${offsetFromRight.toFixed(1)}px`);
  };

  window.requestAnimationFrame(syncResponsiveChrome);
  window.addEventListener('resize', syncResponsiveChrome);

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
    if (open) {
      window.requestAnimationFrame(syncResponsiveChrome);
    } else {
      closeContextMenu();
    }
  };

  menubarToggle?.addEventListener('click', () => setPopoverOpen(!isPopoverOpen));
  dockPortToolsBtn?.addEventListener('click', () => setPopoverOpen(!isPopoverOpen));
  dockTermBtn?.addEventListener('click', () => {
    if (!devWindow) return;
    devWindow.setAttribute('data-pulse', 'true');
    window.clearTimeout(pulseTimer);
    pulseTimer = window.setTimeout(() => devWindow.removeAttribute('data-pulse'), 520);
  });

  /* ---- Light / Dark Liquid-Glass Theme Toggle ---- */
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
    const mins = (27 + scanTick) % 60;
    const hrs = 10 + Math.floor((27 + scanTick) / 60);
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

    if (listenersCountEl) listenersCountEl.textContent = String(visibleListeners);
    if (subtitleEl) {
      subtitleEl.textContent = query ? s.subtitleFiltered(visibleProjects, PROJECTS.length) : s.subtitleAll;
    }
    if (emptyEl) {
      emptyEl.hidden = visibleProjects > 0 || visibleListeners > 0;
    }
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

  /* ---- Copyable *.localhost Address Pills & Card Sync ---- */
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

  hostPills.forEach((pill, idx) => {
    pill.addEventListener('click', (e) => {
      e.stopPropagation();
      copyHostWithFeedback(pill);
      renderTerminalProject(idx, true);
    });
  });

  cards.forEach((card, idx) => {
    card.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (target.closest('button')) return;
      renderTerminalProject(idx, true);
    });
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

    renderTerminalProject(idx, true);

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

  root.addEventListener('click', (e) => {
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
