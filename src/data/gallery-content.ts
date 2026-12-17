export type Locale = 'en' | 'zh';

export interface PlateMeta {
  id: string;
  label: string;
  caption: string;
  href?: string;
}

export interface UtilityRow {
  name: string;
  gloss: string;
  installCmd?: string;
  href: string;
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
  };
  intro: {
    plaque: string;
    lines: string[];
  };
  earprint: {
    plaque: string;
    caption: string;
    flipLabel: string;
    flipBackLabel: string;
    href: string;
  };
  phone3d: {
    plaque: string;
    caption: string;
    dragHint: string;
    href: string;
  };
  brief: {
    plaque: string;
    caption: string;
    liveTag: string;
    fallbackDate: string;
    fallbackTitle: string;
    feedUrl: string;
    href: string;
    readLabel: string;
  };
  wechatMcp: {
    plaque: string;
    caption: string;
    status: string;
    fallbackMeta: string;
    brewCmd: string;
    href: string;
    tools: {
      id: string;
      label: string;
      call: string;
      result: string;
      latency: string;
    }[];
  };
  wordtail: {
    plaque: string;
    caption: string;
    prefix: string;
    ghost: string;
    nextPrefix: string;
    nextGhost: string;
    tabHint: string;
    href: string;
  };
  porttools: {
    plaque: string;
    caption: string;
    rows: { port: string; project: string; stack: string; pid: string }[];
    href: string;
  };
  watchpost: {
    plaque: string;
    caption: string;
    status: string;
    platforms: string;
    channel: string;
    incoming: string;
    draftLabel: string;
    draftText: string;
    approveBtn: string;
    approvedBtn: string;
    footNote: string;
    href: string;
  };
  aiTooling: {
    plaque: string;
    caption: string;
    specpackDesc: string;
    specpackHref: string;
    skillsDesc: string;
    skillsHref: string;
  };
  utilities: {
    plaque: string;
    caption: string;
    items: UtilityRow[];
  };
  colophon: {
    plaque: string;
    year: string;
    city: string;
    wechat?: {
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
    },
    intro: {
      plaque: 'Popcornnn',
      lines: [
        'Popcornnn',
        'crafts <em>local-first</em>',
        'software, Apple apps,',
        '<em>3D interfaces</em>,',
        'and AI workflows',
        'in Shanghai',
      ],
    },
    earprint: {
      plaque: 'Earprint',
      caption: '3D headphone cards from Apple Health',
      flipLabel: 'Flip',
      flipBackLabel: 'Front',
      href: 'https://earprint.popcornnn.xyz/',
    },
    phone3d: {
      plaque: 'Phone 3D UI Studio',
      caption: '120 Hz browser 3D iPhone physics playground',
      dragHint: 'Drag to tilt',
      href: 'https://phone3d.popcornnn.xyz/',
    },
    brief: {
      plaque: 'Daily Brief',
      caption: 'Automated morning technical broadsheet',
      liveTag: 'Live Issue',
      fallbackDate: '2026-12-17',
      fallbackTitle: 'Perplexity Pacing and Prompt Supply-Chain Leaks',
      feedUrl: 'https://brief.popcornnn.xyz/feed.json',
      href: 'https://brief.popcornnn.xyz/',
      readLabel: 'Read issue',
    },
    wechatMcp: {
      plaque: 'WeChat MCP',
      caption: '48-tool local WeChat 4.x MCP server & SQLCipher decryptor',
      status: 'SQLCipher 4 · 48 MCP Tools',
      fallbackMeta: 'macOS · Windows · GPL-3.0',
      brewCmd: 'brew install Popcornnnnnnnn/tap/wechat-mcp',
      href: 'https://github.com/Popcornnnnnnnn/wechat-mcp',
      tools: [
        {
          id: 'dossier',
          label: 'dossier',
          call: 'wechat_core_dossier({ contact: "Alex" })',
          result: '142 msgs · 3 shared groups · 2 open loops · 0 cloud calls',
          latency: '18ms · local SQLite',
        },
        {
          id: 'search_all',
          label: 'search_all',
          call: 'wechat_core_search_all({ query: "API key", mode: "fts5" })',
          result: '9 matches across 4 shards · OCR images & PDFs indexed',
          latency: '12ms · FTS5 trigram',
        },
        {
          id: 'recalls',
          label: 'recalls',
          call: 'wechat_core_recalls({ days: 7 })',
          result: '3 recalled messages preserved via dual-signal diff',
          latency: '6ms · anti-recall log',
        },
      ],
    },
    wordtail: {
      plaque: 'WordTail',
      caption: 'Zero-LLM inline ghost autocomplete for macOS',
      prefix: 'Local software should feel ',
      ghost: 'instant at every keystroke.',
      nextPrefix: 'Zero cloud calls, ',
      nextGhost: 'bilingual CJK spacing built in.',
      tabHint: 'Tab or click',
      href: 'https://github.com/Popcornnnnnnnn/word-tail',
    },
    porttools: {
      plaque: 'Port Tools',
      caption: 'Map localhost ports to real repositories',
      rows: [
        { port: ':4321', project: 'popcornnn-site', stack: 'Astro', pid: 'PID 48210' },
        { port: ':5173', project: 'phone-3d-ui-studio', stack: 'Three.js', pid: 'PID 51904' },
        { port: ':8787', project: 'watchpost', stack: 'Python', pid: 'PID 30412' },
      ],
      href: 'https://port-tools.popcornnn.xyz/',
    },
    watchpost: {
      plaque: 'Watchpost',
      caption: 'Local background bridge for coding agents',
      status: 'Quiet Hours · Local SQLite',
      platforms: '10 platforms',
      channel: 'Slack · #ops',
      incoming: 'Pool exhaustion spotted in worker/db.py',
      draftLabel: 'Staged Draft · Held for review',
      draftText: 'Patched idle timeout leak — ready for your go.',
      approveBtn: 'Approve draft',
      approvedBtn: 'Approved ✓',
      footNote: 'Draft-first · Never auto-sends',
      href: 'https://watchpost.popcornnn.xyz/',
    },
    aiTooling: {
      plaque: 'AI Tooling',
      caption: 'Portable specs and reusable agent skills',
      specpackDesc: 'Open-source the recipe, not only the binary.',
      specpackHref: 'https://github.com/Popcornnnnnnnn/specpack',
      skillsDesc: 'Modular workflows and guardrails for coding agents.',
      skillsHref: 'https://github.com/Popcornnnnnnnn/personal-skills',
    },
    utilities: {
      plaque: 'Utilities',
      caption: 'CLI tools & Homebrew tap',
      items: [
        {
          name: 'Linkget',
          gloss: 'Save social media & web articles locally',
          installCmd: 'brew install Popcornnnnnnnn/tap/linkget',
          href: 'https://linkget.popcornnn.xyz/',
        },
        {
          name: 'Feishu Doc Grabber',
          gloss: 'Export Feishu & Lark docs to Markdown',
          installCmd: 'brew install Popcornnnnnnnn/tap/feishu-grab',
          href: 'https://github.com/Popcornnnnnnnn/feishu-doc-grabber',
        },
        {
          name: 'Photo Search',
          gloss: 'Offline semantic search for Apple Photos',
          href: 'https://github.com/Popcornnnnnnnn/photo-search',
        },
        {
          name: 'Homebrew Tap',
          gloss: 'Formulae and casks in one tap',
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
      { id: 'earprint', label: 'Earprint', caption: '3D headphone cards · iOS', href: 'https://earprint.popcornnn.xyz/' },
      { id: 'phone3d', label: 'Phone 3D UI Studio', caption: '120 Hz WebGL physics', href: 'https://phone3d.popcornnn.xyz/' },
      { id: 'brief', label: 'Daily Brief', caption: 'Morning technical broadsheet', href: 'https://brief.popcornnn.xyz/' },
      { id: 'wechat-mcp', label: 'WeChat MCP', caption: '48-tool local SQLCipher MCP', href: 'https://github.com/Popcornnnnnnnn/wechat-mcp' },
      { id: 'wordtail', label: 'WordTail', caption: 'Ghost autocomplete · macOS', href: 'https://github.com/Popcornnnnnnnn/word-tail' },
      { id: 'porttools', label: 'Port Tools', caption: 'Localhost port mapper · macOS', href: 'https://port-tools.popcornnn.xyz/' },
      { id: 'watchpost', label: 'Watchpost', caption: 'Coding agent bridge', href: 'https://watchpost.popcornnn.xyz/' },
      { id: 'ai-tooling', label: 'SpecPack & Skills', caption: 'Reproducible AI workflows', href: 'https://github.com/Popcornnnnnnnn/specpack' },
      { id: 'utilities', label: 'Utilities', caption: '4 CLI & macOS tools', href: 'https://github.com/Popcornnnnnnnn/homebrew-tap' },
      { id: 'contact', label: 'Contact', caption: 'GitHub · X · Xiaohongshu', href: 'https://github.com/Popcornnnnnnnn' },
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
      copyBrew: '复制命令',
    },
    intro: {
      plaque: 'Popcornnn',
      lines: [
        'Popcornnn',
        '在上海打造',
        '<em>本地优先</em>软件、',
        'Apple 原生应用、',
        '<em>3D 交互体验</em>',
        '与 AI 工作流',
      ],
    },
    earprint: {
      plaque: 'Earprint',
      caption: '用 Apple 健康数据生成 3D 耳机卡',
      flipLabel: '翻面',
      flipBackLabel: '正面',
      href: 'https://earprint.popcornnn.xyz/',
    },
    phone3d: {
      plaque: 'Phone 3D UI Studio',
      caption: '浏览器直玩的 120Hz 3D iPhone 物理实验场',
      dragHint: '拖拽旋转',
      href: 'https://phone3d.popcornnn.xyz/',
    },
    brief: {
      plaque: 'Daily Brief',
      caption: '每日自动编译的一手技术晨报',
      liveTag: '今日最新',
      fallbackDate: '2026-12-17',
      fallbackTitle: 'Perplexity Pacing and Prompt Supply-Chain Leaks',
      feedUrl: 'https://brief.popcornnn.xyz/feed.json',
      href: 'https://brief.popcornnn.xyz/',
      readLabel: '阅读本期',
    },
    wechatMcp: {
      plaque: 'WeChat MCP',
      caption: '48 个工具的本地微信 4.x MCP 服务与 SQLCipher 解密引擎',
      status: 'SQLCipher 4 · 48 个 MCP 工具',
      fallbackMeta: 'macOS · Windows · GPL-3.0',
      brewCmd: 'brew install Popcornnnnnnnn/tap/wechat-mcp',
      href: 'https://github.com/Popcornnnnnnnn/wechat-mcp',
      tools: [
        {
          id: 'dossier',
          label: '人物档案',
          call: 'wechat_core_dossier({ contact: "Alex" })',
          result: '142 条记录 · 3 个共同群 · 2 项待办 · 零云端上传',
          latency: '18ms · 本地 SQLite',
        },
        {
          id: 'search_all',
          label: '全域检索',
          call: 'wechat_core_search_all({ query: "架构评审", mode: "fts5" })',
          result: '跨 4 个分片命中 9 条 · 已覆盖图片 OCR 与文档正文',
          latency: '12ms · FTS5 索引',
        },
        {
          id: 'recalls',
          label: '防撤回档案',
          call: 'wechat_core_recalls({ days: 7 })',
          result: '双信号比对已留存近 7 天 3 条撤回记录',
          latency: '6ms · 本地归档',
        },
      ],
    },
    wordtail: {
      plaque: 'WordTail',
      caption: '零 LLM 的 macOS 行内幽灵补全',
      prefix: '本地软件的每一次击键，',
      ghost: '都应该在毫秒内响应。',
      nextPrefix: '无需联网，',
      nextGhost: '原生内置中英文自动空格。',
      tabHint: '按 Tab 或点击',
      href: 'https://github.com/Popcornnnnnnnn/word-tail',
    },
    porttools: {
      plaque: 'Port Tools',
      caption: '把本机端口直接映射成项目仓库',
      rows: [
        { port: ':4321', project: 'popcornnn-site', stack: 'Astro', pid: 'PID 48210' },
        { port: ':5173', project: 'phone-3d-ui-studio', stack: 'Three.js', pid: 'PID 51904' },
        { port: ':8787', project: 'watchpost', stack: 'Python', pid: 'PID 30412' },
      ],
      href: 'https://port-tools.popcornnn.xyz/',
    },
    watchpost: {
      plaque: 'Watchpost',
      caption: '面向编码 Agent 的本地后台消息桥',
      status: '勿扰时段 · 本地 SQLite',
      platforms: '已接通 10 个平台',
      channel: '飞书 · #运维告警',
      incoming: '检测到 worker/db.py 连接池耗尽',
      draftLabel: '草稿已暂存 · 等待人工确认',
      draftText: '已定位空闲超时泄漏并备好补丁，待确认后发出。',
      approveBtn: '确认发出草稿',
      approvedBtn: '已确认 ✓',
      footNote: '草稿先行 · 绝不自动代发',
      href: 'https://watchpost.popcornnn.xyz/',
    },
    aiTooling: {
      plaque: 'AI 工具链',
      caption: '便携软件规格与可复用 Agent 技能',
      specpackDesc: '开源软件配方本身，而不只是编译产物。',
      specpackHref: 'https://github.com/Popcornnnnnnnn/specpack',
      skillsDesc: '面向编码 Agent 的模块化工作流与护栏。',
      skillsHref: 'https://github.com/Popcornnnnnnnn/personal-skills',
    },
    utilities: {
      plaque: '效率工具',
      caption: '命令行工具与 Homebrew 软件源',
      items: [
        {
          name: 'Linkget',
          gloss: '离线归档社媒图集、实况照片与网页长文',
          installCmd: 'brew install Popcornnnnnnnn/tap/linkget',
          href: 'https://linkget.popcornnn.xyz/',
        },
        {
          name: 'Feishu Doc Grabber',
          gloss: '飞书与 Lark 云文档本地离线导出器',
          installCmd: 'brew install Popcornnnnnnnn/tap/feishu-grab',
          href: 'https://github.com/Popcornnnnnnnn/feishu-doc-grabber',
        },
        {
          name: 'Photo Search',
          gloss: 'Apple 照片图库端侧语义搜索应用',
          href: 'https://github.com/Popcornnnnnnnn/photo-search',
        },
        {
          name: 'Homebrew Tap',
          gloss: '统一分发命令行与 macOS 桌面应用',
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
      { id: 'earprint', label: 'Earprint', caption: '3D 耳机收藏卡 · iOS', href: 'https://earprint.popcornnn.xyz/' },
      { id: 'phone3d', label: 'Phone 3D UI Studio', caption: '120Hz WebGL 物理实验场', href: 'https://phone3d.popcornnn.xyz/' },
      { id: 'brief', label: 'Daily Brief', caption: '每日自动编译技术晨报', href: 'https://brief.popcornnn.xyz/' },
      { id: 'wechat-mcp', label: 'WeChat MCP', caption: '48 工具本地微信 MCP 引擎', href: 'https://github.com/Popcornnnnnnnn/wechat-mcp' },
      { id: 'wordtail', label: 'WordTail', caption: '行内幽灵补全 · macOS', href: 'https://github.com/Popcornnnnnnnn/word-tail' },
      { id: 'porttools', label: 'Port Tools', caption: '本机端口映射 · macOS', href: 'https://port-tools.popcornnn.xyz/' },
      { id: 'watchpost', label: 'Watchpost', caption: '编码 Agent 本地后台桥', href: 'https://watchpost.popcornnn.xyz/' },
      { id: 'ai-tooling', label: 'SpecPack & Skills', caption: '可复现 AI 工作流', href: 'https://github.com/Popcornnnnnnnn/specpack' },
      { id: 'utilities', label: '效率工具', caption: '4 款开源 CLI 与工具', href: 'https://github.com/Popcornnnnnnnn/homebrew-tap' },
      { id: 'contact', label: '联系与关注', caption: 'GitHub · X · 小红书', href: 'https://github.com/Popcornnnnnnnn' },
    ],
  },
};

export function getGalleryContent(locale: Locale): GalleryContent {
  return GALLERY_CONTENT[locale];
}
