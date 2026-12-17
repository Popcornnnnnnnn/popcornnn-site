export type Locale = 'en' | 'zh';

export interface PlateMeta {
  id: string;
  label: string;
  caption: string;
  href?: string;
}

export interface BlueprintTool {
  id: 'specpack' | 'skills' | 'linkget' | 'feishu' | 'homebrew';
  name: string;
  gloss: string;
  installCmd?: string;
  href: string;
}

export interface PhotoSearchQuery {
  id: string;
  label: string;
  query: string;
  mode: string;
  latency: string;
  matches: { index: number; score: string; path: string }[];
}

export interface PhotoFrameItem {
  frameNo: string;
  title: string;
  meta: string;
  kind: 'sunset' | 'receipt' | 'rain' | 'desk' | 'gate' | 'coast' | 'subway' | 'bookshop';
  ocrTag?: string;
  isVideo?: boolean;
}

export interface GalleryContent {
  locale: Locale;
  htmlLang: string;
  otherLocale: Locale;
  otherLocalePath: string;
  otherLocaleLabel: string;
  meta: {
    title: string;
    description: string;
  };
  chrome: {
    studioName: string;
    indexBtn: string;
    indexTitle: string;
    indexClose: string;
    scrollHint: string;
    copied: string;
    copyBrew: string;
    open: string;
    reset: string;
  };
  intro: {
    plaque: string;
    lines: string[];
  };
  phone3d: {
    plaque: string;
    caption: string;
    dragHint: string;
    screenBtn: string;
    href: string;
  };
  earprint: {
    plaque: string;
    caption: string;
    dragHint: string;
    metric: string;
    href: string;
  };
  wechatMcp: {
    plaque: string;
    caption: string;
    hint: string;
    fallbackMeta: string;
    brewCmd: string;
    href: string;
    decoded: {
      header: string;
      contact: string;
      line1: string;
      line2: string;
      badge: string;
    };
  };
  photoSearch: {
    plaque: string;
    caption: string;
    hint: string;
    engineBadge: string;
    placeholder: string;
    href: string;
    queries: PhotoSearchQuery[];
    frames: PhotoFrameItem[];
  };
  wordtail: {
    plaque: string;
    caption: string;
    hint: string;
    prefix: string;
    ghost: string;
    nextPrefix: string;
    nextGhost: string;
    badge: string;
    href: string;
  };
  porttools: {
    plaque: string;
    caption: string;
    hint: string;
    routes: { port: string; host: string; project: string; stack: string; pid: string }[];
    href: string;
  };
  watchpost: {
    plaque: string;
    caption: string;
    hint: string;
    quietLabel: string;
    channel: string;
    incoming: string;
    draft: string;
    holdLabel: string;
    approveBtn: string;
    approvedStamp: string;
    href: string;
  };
  brief: {
    plaque: string;
    caption: string;
    hint: string;
    liveTag: string;
    mastheadTitle: string;
    editionLabel: string;
    pulseLabel: string;
    sealLabel: string;
    fallbackDate: string;
    fallbackTitle: string;
    fallbackBullets: string[];
    archive2Issue: string;
    archive2Date: string;
    archive2Title: string;
    archive3Issue: string;
    archive3Date: string;
    archive3Title: string;
    feedUrl: string;
    href: string;
    readLabel: string;
    nextSheetLabel: string;
  };
  toolbench: {
    plaque: string;
    caption: string;
    items: BlueprintTool[];
  };
  colophon: {
    plaque: string;
    year: string;
    city: string;
    wechat: {
      label: string;
      account: string;
      copyHint: string;
      copiedHint: string;
    };
    links: { label: string; href: string }[];
  };
  plates: PlateMeta[];
}

export const GALLERY_CONTENT: Record<Locale, GalleryContent> = {
  en: {
    locale: 'en',
    htmlLang: 'en',
    otherLocale: 'zh',
    otherLocalePath: '/zh/',
    otherLocaleLabel: '中文',
    meta: {
      title: 'Popcornnn — Independent Software Studio',
      description:
        'Popcornnn crafts local-first software, Apple apps, 3D interfaces, and AI workflows in Shanghai.',
    },
    chrome: {
      studioName: 'popcornnn',
      indexBtn: 'Index',
      indexTitle: 'Exhibition Index',
      indexClose: 'Esc',
      scrollHint: 'Scroll or drag',
      copied: 'Copied',
      copyBrew: 'brew',
      open: 'Open ↗',
      reset: 'Reset',
    },
    intro: {
      plaque: 'Popcornnn',
      lines: [
        'Popcornnn',
        'crafts <em>local-first</em>',
        'software, Apple apps,',
        '<em>3D interfaces</em>,',
        'and AI workflows',
      ],
    },
    phone3d: {
      plaque: 'Phone 3D UI Studio',
      caption: '120 Hz browser 3D iPhone physics playground',
      dragHint: '360° · Drag to spin',
      screenBtn: 'Screen',
      href: 'https://phone3d.popcornnn.xyz/',
    },
    earprint: {
      plaque: 'Earprint',
      caption: 'On-device 3D headphone cards from Apple Health',
      dragHint: '360° · Drag hardware',
      metric: '70 dB AVG · 428h 15m · ON-DEVICE',
      href: 'https://earprint.popcornnn.xyz/',
    },
    wechatMcp: {
      plaque: 'WeChat MCP',
      caption: '48-tool local WeChat 4.x SQLCipher decryptor & MCP server',
      hint: 'Move lens to decrypt SQLCipher 4',
      fallbackMeta: '48 TOOLS · SQLCIPHER 4',
      brewCmd: 'brew install Popcornnnnnnnn/tap/wechat-mcp',
      href: 'https://github.com/Popcornnnnnnnn/wechat-mcp',
      decoded: {
        header: 'DECRYPTED · LOCAL SQLITE (18ms)',
        contact: 'Dossier · Alex (3 shared groups)',
        line1: '142 msgs indexed · 2 open loops',
        line2: '3 recalled msgs preserved · 0 cloud',
        badge: 'FTS5 + VISION OCR',
      },
    },
    photoSearch: {
      plaque: 'Photo Search',
      caption: 'Offline semantic, visual & OCR retrieval for Apple Photos',
      hint: 'Click a query or type to probe the local contact sheet',
      engineBadge: 'LOCAL 2B EMBEDDING · VISION OCR',
      placeholder: 'Search moments, scenes, or visible text…',
      href: 'https://github.com/Popcornnnnnnnn/photo-search',
      queries: [
        {
          id: 'sunset',
          label: 'golden hour',
          query: 'warm sunset light over water or desk',
          mode: 'VISUAL',
          latency: '14 ms · 3 HITS',
          matches: [
            { index: 0, score: '0.94', path: 'VISUAL' },
            { index: 3, score: '0.88', path: 'VISUAL' },
            { index: 7, score: '0.83', path: 'HYBRID' },
          ],
        },
        {
          id: 'ocr',
          label: 'receipt & gate OCR',
          query: 'printed text, receipt amount, or gate sign',
          mode: 'OCR',
          latency: '6 ms · 3 HITS',
          matches: [
            { index: 1, score: '0.97', path: 'OCR' },
            { index: 4, score: '0.92', path: 'OCR' },
            { index: 7, score: '0.81', path: 'OCR' },
          ],
        },
        {
          id: 'night',
          label: 'rainy night video',
          query: 'neon reflections in rain or subway tunnel',
          mode: 'VIDEO',
          latency: '19 ms · 2 HITS',
          matches: [
            { index: 2, score: '0.95', path: 'VIDEO' },
            { index: 6, score: '0.89', path: 'VIDEO' },
          ],
        },
        {
          id: 'minimal',
          label: 'coastal mist',
          query: 'quiet fog, sea horizon, architectural calm',
          mode: 'HYBRID',
          latency: '12 ms · 2 HITS',
          matches: [
            { index: 5, score: '0.93', path: 'VISUAL' },
            { index: 0, score: '0.79', path: 'HYBRID' },
          ],
        },
      ],
      frames: [
        { frameNo: '0184', title: 'Golden Horizon', meta: 'IMG · 35mm', kind: 'sunset' },
        { frameNo: '0412', title: 'Coffee Receipt', meta: 'OCR · ¥48.00', kind: 'receipt', ocrTag: '¥ 48.00' },
        { frameNo: '0731', title: 'Rainy Crosswalk', meta: 'MOV · 00:14', kind: 'rain', isVideo: true },
        { frameNo: '0905', title: 'Sunlit Desk', meta: 'IMG · 28mm', kind: 'desk' },
        { frameNo: '1128', title: 'Departure Board', meta: 'OCR · GATE B14', kind: 'gate', ocrTag: 'GATE B14' },
        { frameNo: '1490', title: 'Coastal Fog', meta: 'IMG · 50mm', kind: 'coast' },
        { frameNo: '1633', title: 'Subway Tunnel', meta: 'MOV · 00:08', kind: 'subway', isVideo: true },
        { frameNo: '1847', title: 'Bookshop Glow', meta: 'OCR · DESIGN', kind: 'bookshop', ocrTag: 'DESIGN' },
      ],
    },
    wordtail: {
      plaque: 'WordTail',
      caption: 'Zero-LLM inline ghost autocomplete for macOS',
      hint: 'Type or press Tab',
      prefix: 'Local software should feel ',
      ghost: 'instant at every keystroke.',
      nextPrefix: 'Zero cloud latency, ',
      nextGhost: 'bilingual CJK spacing built in.',
      badge: '3 ms · ZERO LLM',
      href: 'https://github.com/Popcornnnnnnnn/word-tail',
    },
    porttools: {
      plaque: 'Port Tools',
      caption: 'Map localhost sockets to repositories & frameworks',
      hint: 'Hover or click any port jack',
      routes: [
        { port: ':4321', host: 'popcornnn.localhost', project: 'popcornnn-site', stack: 'Astro 5', pid: 'PID 48210' },
        { port: ':5173', host: 'phone3d.localhost', project: 'phone-3d-ui-studio', stack: 'Three.js', pid: 'PID 51904' },
        { port: ':8787', host: 'watchpost.localhost', project: 'watchpost', stack: 'Python', pid: 'PID 30412' },
        { port: ':8300', host: 'wechat-mcp.localhost', project: 'wechat-mcp', stack: 'FastMCP', pid: 'PID 61108' },
      ],
      href: 'https://port-tools.popcornnn.xyz/',
    },
    watchpost: {
      plaque: 'Watchpost',
      caption: 'Local background bridge across 10 chat platforms',
      hint: 'Quiet Hours active · Click gate to approve',
      quietLabel: 'QUIET HOURS · 10 CHANNELS',
      channel: 'SLACK · #OPS',
      incoming: 'Pool exhaustion spotted in worker/db.py',
      draft: 'Patched idle timeout leak — ready for your go.',
      holdLabel: 'DRAFT HELD · NEVER AUTO-SENDS',
      approveBtn: 'Approve draft',
      approvedStamp: 'APPROVED',
      href: 'https://watchpost.popcornnn.xyz/',
    },
    brief: {
      plaque: 'Daily Brief',
      caption: 'Automated morning technical broadsheet',
      hint: 'Click dog-ear corner or stack to flip real issues',
      liveTag: 'LIVE ISSUE',
      mastheadTitle: 'THE DAILY BRIEF',
      editionLabel: 'SHANGHAI · 90S DISPATCH',
      pulseLabel: '7-DAY SIGNAL',
      sealLabel: 'COMMIT-PINNED · PRIMARY SOURCES',
      fallbackDate: '2026-12-17',
      fallbackTitle: 'Apple Intelligence Connects Qwen in China, Google Ships Gemini Titanium',
      fallbackBullets: [
        'Apple launches first Apple Intelligence writing tools in China powered by Qwen on macOS.',
        'Google introduces Gemini Titanium for audited vulnerability patching partners.',
        'Redis rotates official package signing keys ahead of upcoming apt/yum updates.',
      ],
      archive2Issue: 'ISSUE № 074',
      archive2Date: '2026-12-16',
      archive2Title: 'Local-First SQLite Engines & Zero-Dependency Collectors',
      archive3Issue: 'ISSUE № 073',
      archive3Date: '2026-12-15',
      archive3Title: 'Browser WebGPU Physics & SpecPack v0.2 Invariants',
      feedUrl: 'https://brief.popcornnn.xyz/feed.json',
      href: 'https://brief.popcornnn.xyz/',
      readLabel: 'Read full issue',
      nextSheetLabel: 'Flip issue',
    },
    toolbench: {
      plaque: 'Toolbench',
      caption: 'Specs, agent skills, CLI & Homebrew distribution',
      items: [
        {
          id: 'specpack',
          name: 'SpecPack',
          gloss: 'Open-source the recipe, not only the binary',
          href: 'https://github.com/Popcornnnnnnnn/specpack',
        },
        {
          id: 'skills',
          name: 'Personal Skills',
          gloss: 'Modular workflows for coding agents',
          href: 'https://github.com/Popcornnnnnnnn/personal-skills',
        },
        {
          id: 'linkget',
          name: 'Linkget',
          gloss: 'Archive social media & web articles locally',
          installCmd: 'brew install Popcornnnnnnnn/tap/linkget',
          href: 'https://linkget.popcornnn.xyz/',
        },
        {
          id: 'feishu',
          name: 'Feishu Grabber',
          gloss: 'Export Feishu & Lark docs to Markdown',
          installCmd: 'brew install Popcornnnnnnnn/tap/feishu-grab',
          href: 'https://github.com/Popcornnnnnnnn/feishu-doc-grabber',
        },
        {
          id: 'homebrew',
          name: 'Homebrew Tap',
          gloss: 'One tap for all studio formulae & macOS casks',
          installCmd: 'brew tap Popcornnnnnnnn/tap',
          href: 'https://github.com/Popcornnnnnnnn/homebrew-tap',
        },
      ],
    },
    colophon: {
      plaque: 'Contact',
      year: '2026',
      city: 'Shanghai',
      wechat: {
        label: 'WeChat',
        account: 'Not Quite Tomorrow',
        copyHint: 'Copy ID',
        copiedHint: 'Copied · Search WeChat',
      },
      links: [
        { label: 'GitHub', href: 'https://github.com/Popcornnnnnnnn' },
        { label: 'X', href: 'https://x.com/MaxWard383615' },
        { label: 'Xiaohongshu', href: 'https://www.xiaohongshu.com/user/profile/630ef4f3000000000f005084' },
        { label: 'LinkedIn', href: 'https://www.linkedin.com/in/weizhi-wang-dev/' },
        { label: 'Daily Brief', href: 'https://brief.popcornnn.xyz/' },
      ],
    },
    plates: [
      { id: 'intro', label: 'Popcornnn', caption: 'Independent Studio · Shanghai' },
      { id: 'phone3d', label: 'Phone 3D UI Studio', caption: '360° WebGL iPhone playground', href: 'https://phone3d.popcornnn.xyz/' },
      { id: 'earprint', label: 'Earprint', caption: '3D AirPods Max & acoustic ring', href: 'https://earprint.popcornnn.xyz/' },
      { id: 'wechat-mcp', label: 'WeChat MCP', caption: 'SQLCipher X-Ray decryption lens', href: 'https://github.com/Popcornnnnnnnn/wechat-mcp' },
      { id: 'photo-search', label: 'Photo Search', caption: 'Semantic Apple Photos light-table', href: 'https://github.com/Popcornnnnnnnn/photo-search' },
      { id: 'wordtail', label: 'WordTail', caption: 'Mechanical keycap matrix & ghost text', href: 'https://github.com/Popcornnnnnnnn/word-tail' },
      { id: 'porttools', label: 'Port Tools', caption: 'Modular localhost patch-bay', href: 'https://port-tools.popcornnn.xyz/' },
      { id: 'watchpost', label: 'Watchpost', caption: '10-channel radar & draft gate', href: 'https://watchpost.popcornnn.xyz/' },
      { id: 'brief', label: 'Daily Brief', caption: 'Live multi-column broadsheet fan', href: 'https://brief.popcornnn.xyz/' },
      { id: 'toolbench', label: 'Toolbench', caption: 'Engineering blueprints & Homebrew tap', href: 'https://github.com/Popcornnnnnnnn' },
      { id: 'contact', label: 'Contact', caption: 'GitHub · X · Xiaohongshu · WeChat', href: 'https://github.com/Popcornnnnnnnn' },
    ],
  },
  zh: {
    locale: 'zh',
    htmlLang: 'zh-CN',
    otherLocale: 'en',
    otherLocalePath: '/',
    otherLocaleLabel: 'EN',
    meta: {
      title: 'Popcornnn — 独立软件工作室',
      description: 'Popcornnn 在上海打造本地优先软件、Apple 原生应用、3D 交互体验与 AI 工作流。',
    },
    chrome: {
      studioName: 'popcornnn',
      indexBtn: '目录',
      indexTitle: '展品目录',
      indexClose: 'Esc',
      scrollHint: '滚动或拖动浏览',
      copied: '已复制',
      copyBrew: 'brew',
      open: '打开 ↗',
      reset: '复位',
    },
    intro: {
      plaque: 'Popcornnn',
      lines: [
        'Popcornnn',
        '在上海打造',
        '<em>本地优先</em>软件、',
        'Apple 原生应用、',
        '<em>3D 交互</em>与 AI 工具',
      ],
    },
    phone3d: {
      plaque: 'Phone 3D UI Studio',
      caption: '浏览器直玩的 120Hz 3D iPhone 物理实验场',
      dragHint: '360° · 拖拽旋转',
      screenBtn: '切屏',
      href: 'https://phone3d.popcornnn.xyz/',
    },
    earprint: {
      plaque: 'Earprint',
      caption: '纯端侧 Apple 健康 3D 耳机收藏与声学记录',
      dragHint: '360° · 拖拽检视硬件',
      metric: '平均 70 dB · 428h 15m · 纯端侧',
      href: 'https://earprint.popcornnn.xyz/',
    },
    wechatMcp: {
      plaque: 'WeChat MCP',
      caption: '48 个工具的本地微信 4.x SQLCipher 解密与 MCP 服务',
      hint: '移动光学透视镜实时解密 SQLCipher 4',
      fallbackMeta: '48 工具 · SQLCIPHER 4',
      brewCmd: 'brew install Popcornnnnnnnn/tap/wechat-mcp',
      href: 'https://github.com/Popcornnnnnnnn/wechat-mcp',
      decoded: {
        header: '已解密 · 本地 SQLITE (18ms)',
        contact: '人物档案 · Alex（3 个共同群）',
        line1: '已检索 142 条记录 · 2 项待办',
        line2: '留存 3 条防撤回消息 · 零云端上传',
        badge: 'FTS5 + VISION OCR',
      },
    },
    photoSearch: {
      plaque: 'Photo Search',
      caption: 'Apple 照片图库端侧语义、视觉与 OCR 混合检索',
      hint: '点击检索词或直接输入，体验本地光学样片台检索',
      engineBadge: '端侧 2B 向量 · VISION OCR',
      placeholder: '输入记忆中的画面、场景或图内文字…',
      href: 'https://github.com/Popcornnnnnnnn/photo-search',
      queries: [
        {
          id: 'sunset',
          label: '日落暖光',
          query: '水面日落余晖或午后桌面光影',
          mode: '视觉向量',
          latency: '14 ms · 命中 3 项',
          matches: [
            { index: 0, score: '0.94', path: 'VISUAL' },
            { index: 3, score: '0.88', path: 'VISUAL' },
            { index: 7, score: '0.83', path: 'HYBRID' },
          ],
        },
        {
          id: 'ocr',
          label: '票据与登机口',
          query: '画面中的小票金额或机场指示牌文字',
          mode: 'OCR 文本',
          latency: '6 ms · 命中 3 项',
          matches: [
            { index: 1, score: '0.97', path: 'OCR' },
            { index: 4, score: '0.92', path: 'OCR' },
            { index: 7, score: '0.81', path: 'OCR' },
          ],
        },
        {
          id: 'night',
          label: '雨夜视频',
          query: '雨天霓虹倒影或地铁隧道动态光轨',
          mode: '视频描述',
          latency: '19 ms · 命中 2 项',
          matches: [
            { index: 2, score: '0.95', path: 'VIDEO' },
            { index: 6, score: '0.89', path: 'VIDEO' },
          ],
        },
        {
          id: 'minimal',
          label: '海面薄雾',
          query: '银灰色海雾与极简建筑线条',
          mode: '混合检索',
          latency: '12 ms · 命中 2 项',
          matches: [
            { index: 5, score: '0.93', path: 'VISUAL' },
            { index: 0, score: '0.79', path: 'HYBRID' },
          ],
        },
      ],
      frames: [
        { frameNo: '0184', title: '海面日落', meta: 'IMG · 35mm', kind: 'sunset' },
        { frameNo: '0412', title: '咖啡小票', meta: 'OCR · ¥48.00', kind: 'receipt', ocrTag: '¥ 48.00' },
        { frameNo: '0731', title: '雨夜斑马线', meta: 'MOV · 00:14', kind: 'rain', isVideo: true },
        { frameNo: '0905', title: '午后书桌', meta: 'IMG · 28mm', kind: 'desk' },
        { frameNo: '1128', title: '机场出发牌', meta: 'OCR · GATE B14', kind: 'gate', ocrTag: 'GATE B14' },
        { frameNo: '1490', title: '海岸晨雾', meta: 'IMG · 50mm', kind: 'coast' },
        { frameNo: '1633', title: '地铁光轨', meta: 'MOV · 00:08', kind: 'subway', isVideo: true },
        { frameNo: '1847', title: '书店橱窗', meta: 'OCR · DESIGN', kind: 'bookshop', ocrTag: 'DESIGN' },
      ],
    },
    wordtail: {
      plaque: 'WordTail',
      caption: '零 LLM 的 macOS 全局行内幽灵补全',
      hint: '直接打字或按 Tab 采纳',
      prefix: '本地软件的每一次击键，',
      ghost: '都应该在毫秒内响应。',
      nextPrefix: '无需联网调用大模型，',
      nextGhost: '原生内置中英文自动空格。',
      badge: '3 ms · 零 LLM',
      href: 'https://github.com/Popcornnnnnnnn/word-tail',
    },
    porttools: {
      plaque: 'Port Tools',
      caption: '把本机监听端口直接映射成项目仓库',
      hint: '悬停或点击任意端口插孔',
      routes: [
        { port: ':4321', host: 'popcornnn.localhost', project: 'popcornnn-site', stack: 'Astro 5', pid: 'PID 48210' },
        { port: ':5173', host: 'phone3d.localhost', project: 'phone-3d-ui-studio', stack: 'Three.js', pid: 'PID 51904' },
        { port: ':8787', host: 'watchpost.localhost', project: 'watchpost', stack: 'Python', pid: 'PID 30412' },
        { port: ':8300', host: 'wechat-mcp.localhost', project: 'wechat-mcp', stack: 'FastMCP', pid: 'PID 61108' },
      ],
      href: 'https://port-tools.popcornnn.xyz/',
    },
    watchpost: {
      plaque: 'Watchpost',
      caption: '打通 10 个平台的本地编码 Agent 后台桥',
      hint: '勿扰模式拦截中 · 点击闸门确认放行',
      quietLabel: '勿扰时段 · 10 个平台',
      channel: '飞书 · #运维告警',
      incoming: '检测到 worker/db.py 连接池耗尽',
      draft: '已定位空闲超时泄漏并备好补丁，待确认后发出。',
      holdLabel: '草稿已拦截 · 绝不自动代发',
      approveBtn: '确认放行草稿',
      approvedStamp: '已盖章放行',
      href: 'https://watchpost.popcornnn.xyz/',
    },
    brief: {
      plaque: 'Daily Brief',
      caption: '每日清晨自动编译的一手技术报刊',
      hint: '点击右下角折页或纸堆翻阅近期真实报刊',
      liveTag: '今日最新',
      mastheadTitle: 'THE DAILY BRIEF',
      editionLabel: '上海早报 · 90 秒速览',
      pulseLabel: '近 7 日信号',
      sealLabel: '一手信源 · 提交版本锁定',
      fallbackDate: '2026-12-17',
      fallbackTitle: '苹果在中国接入千问，Google 推出安全模型，Redis 更换签名密钥',
      fallbackBullets: [
        '苹果在中国推出首批 Apple 智能功能，在 Mac 上选中文字即可从写作工具直问千问。',
        'Google 推出 Gemini Titanium，面向通过审核的合作方开放漏洞修补能力。',
        'Redis 更换官方软件包签名密钥，下次更新前需先同步新密钥。',
      ],
      archive2Issue: 'ISSUE № 074',
      archive2Date: '2026-12-16',
      archive2Title: '本地优先 SQLite 引擎与零依赖信息采集管线',
      archive3Issue: 'ISSUE № 073',
      archive3Date: '2026-12-15',
      archive3Title: '浏览器 WebGPU 物理实验与 SpecPack v0.2 编校约束',
      feedUrl: 'https://brief.popcornnn.xyz/feed.json',
      href: 'https://brief.popcornnn.xyz/',
      readLabel: '阅读本期全文',
      nextSheetLabel: '翻阅往期',
    },
    toolbench: {
      plaque: '工具台',
      caption: '规格框架、Agent 技能与 Homebrew 统一分发',
      items: [
        {
          id: 'specpack',
          name: 'SpecPack',
          gloss: '开源软件配方本身，而不只是编译产物',
          href: 'https://github.com/Popcornnnnnnnn/specpack',
        },
        {
          id: 'skills',
          name: 'Personal Skills',
          gloss: '面向编码 Agent 的模块化工作流与护栏',
          href: 'https://github.com/Popcornnnnnnnn/personal-skills',
        },
        {
          id: 'linkget',
          name: 'Linkget',
          gloss: '离线归档社媒图集、实况照片与网页长文',
          installCmd: 'brew install Popcornnnnnnnn/tap/linkget',
          href: 'https://linkget.popcornnn.xyz/',
        },
        {
          id: 'feishu',
          name: 'Feishu Grabber',
          gloss: '飞书与 Lark 云文档本地离线导出器',
          installCmd: 'brew install Popcornnnnnnnn/tap/feishu-grab',
          href: 'https://github.com/Popcornnnnnnnn/feishu-doc-grabber',
        },
        {
          id: 'homebrew',
          name: 'Homebrew Tap',
          gloss: '统一分发工作室全部命令行与 macOS 桌面应用',
          installCmd: 'brew tap Popcornnnnnnnn/tap',
          href: 'https://github.com/Popcornnnnnnnn/homebrew-tap',
        },
      ],
    },
    colophon: {
      plaque: '联系与关注',
      year: '2026',
      city: '上海',
      wechat: {
        label: '公众号',
        account: 'Not Quite Tomorrow',
        copyHint: '复制名称',
        copiedHint: '已复制 · 微信搜一搜',
      },
      links: [
        { label: 'GitHub', href: 'https://github.com/Popcornnnnnnnn' },
        { label: 'X', href: 'https://x.com/MaxWard383615' },
        { label: '小红书', href: 'https://www.xiaohongshu.com/user/profile/630ef4f3000000000f005084' },
        { label: 'LinkedIn', href: 'https://www.linkedin.com/in/weizhi-wang-dev/' },
        { label: '每日晨报', href: 'https://brief.popcornnn.xyz/' },
      ],
    },
    plates: [
      { id: 'intro', label: 'Popcornnn', caption: '独立软件工作室 · 上海' },
      { id: 'phone3d', label: 'Phone 3D UI Studio', caption: '360° WebGL 物理真机展台', href: 'https://phone3d.popcornnn.xyz/' },
      { id: 'earprint', label: 'Earprint', caption: '3D AirPods Max 与声学盘', href: 'https://earprint.popcornnn.xyz/' },
      { id: 'wechat-mcp', label: 'WeChat MCP', caption: 'SQLCipher 光学解密透视镜', href: 'https://github.com/Popcornnnnnnnn/wechat-mcp' },
      { id: 'photo-search', label: 'Photo Search', caption: 'Apple 照片语义光学样片台', href: 'https://github.com/Popcornnnnnnnn/photo-search' },
      { id: 'wordtail', label: 'WordTail', caption: '机械键帽热力阵与实时补全', href: 'https://github.com/Popcornnnnnnnn/word-tail' },
      { id: 'porttools', label: 'Port Tools', caption: '模块化端口跳线盘', href: 'https://port-tools.popcornnn.xyz/' },
      { id: 'watchpost', label: 'Watchpost', caption: '10 通道静默雷达与机械闸门', href: 'https://watchpost.popcornnn.xyz/' },
      { id: 'brief', label: 'Daily Brief', caption: '实时多栏瑞士报刊折页堆', href: 'https://brief.popcornnn.xyz/' },
      { id: 'toolbench', label: '工具台', caption: '工程蓝图与 Homebrew 分发', href: 'https://github.com/Popcornnnnnnnn' },
      { id: 'contact', label: '联系与关注', caption: 'GitHub · X · 小红书 · 公众号', href: 'https://github.com/Popcornnnnnnnn' },
    ],
  },
};

export function getGalleryContent(locale: Locale): GalleryContent {
  return GALLERY_CONTENT[locale];
}
