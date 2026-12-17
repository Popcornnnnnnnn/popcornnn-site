export type Locale = 'en' | 'zh';

export interface FlagshipProject {
  id: string;
  index: string;
  name: string;
  tagline: string;
  description: string;
  platform: string;
  stack: string;
  version?: string;
  license?: string;
  primaryUrl: string;
  primaryLabel: string;
  repoUrl: string;
  secondaryUrl?: string;
  secondaryLabel?: string;
  previewImage?: string;
  accent: 'cobalt' | 'ice' | 'emerald' | 'amber';
  tier: 'exhibit' | 'grid';
}

export interface UtilityTool {
  id: string;
  index: string;
  name: string;
  category: 'cli' | 'mcp' | 'macos' | 'packaging';
  kind: string;
  summary: string;
  version?: string;
  license?: string;
  installCmd?: string;
  websiteUrl?: string;
  repoUrl: string;
  previewImage?: string;
  previewCode: string;
}

export interface HeroArtifactCopy {
  id: 'airpods' | 'iphone' | 'prism' | 'brief';
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  href: string;
  targetSection?: string;
}

export interface WordTailSample {
  id: string;
  app: string;
  prefix: string;
  ghost: string;
  nextPrefix: string;
  nextGhost: string;
}

export interface PortToolRow {
  port: number;
  project: string;
  framework: string;
  pid: number;
  status: 'listening' | 'restarting';
  branch: string;
}

export interface SiteContent {
  locale: Locale;
  htmlLang: string;
  otherLocale: Locale;
  otherLocalePath: string;
  otherLocaleLabel: string;
  meta: {
    title: string;
    description: string;
  };
  profile: {
    name: string;
    nativeName: string;
    handle: string;
    role: string;
    locationShort: string;
    locationFull: string;
    githubUrl: string;
    linkedinUrl: string;
    briefUrl: string;
    briefFeedUrl: string;
    earprintUrl: string;
    watchpostUrl: string;
    phone3dUrl: string;
    portToolsUrl: string;
    linkgetUrl: string;
  };
  preloader: {
    label: string;
    status: string;
  };
  nav: {
    stage: string;
    exhibits: string;
    ledger: string;
    brief: string;
    github: string;
    soundOn: string;
    soundOff: string;
    menu: string;
    close: string;
  };
  hero: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    lead: string;
    primaryCta: string;
    secondaryCta: string;
    stageHint: string;
    stageMobileHint: string;
    dragToOrbit: string;
    clickToInspect: string;
    resetCamera: string;
    scrollPrompt: string;
    artifacts: HeroArtifactCopy[];
    metrics: {
      projectsLabel: string;
      architectureValue: string;
      architectureLabel: string;
      trackersValue: string;
      trackersLabel: string;
    };
  };
  exhibits: {
    chapterTag: string;
    title: string;
    subtitle: string;
    rulerLabel: string;
    liveWireLabel: string;
    syncedLiveLabel: string;
    fallbackBrief: {
      date: string;
      title: string;
      summary: string;
      url: string;
    };
    briefReadLatest: string;
    briefArchive: string;
    earprint: {
      sampleNote: string;
      flipToBack: string;
      flipToFront: string;
      finishLabel: string;
      finishes: { id: 'prismatic' | 'titanium' | 'cobalt'; label: string }[];
      frontModel: string;
      frontSerial: string;
      backHeading: string;
      backMetrics: { label: string; value: string }[];
      backCaption: string;
    };
    phone3d: {
      badge: string;
      interactionHint: string;
      modeTray: string;
      modeTilt: string;
      physicsHz: string;
      cta: string;
    };
    wordtail: {
      demoLabel: string;
      acceptBtn: string;
      resetBtn: string;
      hint: string;
      samples: WordTailSample[];
    };
    porttools: {
      demoLabel: string;
      hint: string;
      pingAction: string;
      openAction: string;
      rows: PortToolRow[];
    };
    flagshipProjects: FlagshipProject[];
  };
  ledger: {
    chapterTag: string;
    title: string;
    subtitle: string;
    filters: { id: 'all' | 'cli' | 'mcp' | 'macos'; label: string }[];
    copyLabel: string;
    copiedToast: string;
    websiteLabel: string;
    repoLabel: string;
    previewLabel: string;
    tools: UtilityTool[];
  };
  footer: {
    statementLine1: string;
    statementLine2: string;
    availability: string;
    odometerProjects: string;
    odometerTrackers: string;
    odometerLocal: string;
    backToTop: string;
    colophon: string;
  };
}

const SHARED_PROFILE = {
  handle: 'Popcornnnnnnnn',
  githubUrl: 'https://github.com/Popcornnnnnnnn',
  linkedinUrl: 'https://www.linkedin.com/in/weizhi-wang-dev/',
  briefUrl: 'https://brief.popcornnn.xyz/',
  briefFeedUrl: 'https://brief.popcornnn.xyz/feed.json',
  earprintUrl: 'https://earprint.popcornnn.xyz/',
  watchpostUrl: 'https://watchpost.popcornnn.xyz/',
  phone3dUrl: 'https://phone3d.popcornnn.xyz/',
  portToolsUrl: 'https://port-tools.popcornnn.xyz/',
  linkgetUrl: 'https://linkget.popcornnn.xyz/',
};

export const SITE_CONTENT: Record<Locale, SiteContent> = {
  en: {
    locale: 'en',
    htmlLang: 'en',
    otherLocale: 'zh',
    otherLocalePath: '/zh/',
    otherLocaleLabel: '中文',
    meta: {
      title: 'Weizhi Wang (@Popcornnnnnnnn) — Independent Software Studio',
      description:
        'Weizhi Wang — Independent software studio in Shanghai crafting local-first developer tools, tactile Apple apps, interactive 3D web experiences, and reproducible AI workflows.',
    },
    profile: {
      ...SHARED_PROFILE,
      name: 'Weizhi Wang',
      nativeName: '王维之',
      role: 'Independent Software Studio',
      locationShort: 'SHANGHAI · 31.23°N',
      locationFull: 'Shanghai, China',
    },
    preloader: {
      label: 'POPCORNNN STUDIO // CALIBRATING STAGE',
      status: 'LOCAL-FIRST · ZERO TRACKERS',
    },
    nav: {
      stage: 'Stage',
      exhibits: 'Exhibits',
      ledger: 'Utilities',
      brief: 'Daily Brief',
      github: 'GitHub',
      soundOn: 'Sound On',
      soundOff: 'Muted',
      menu: 'Menu',
      close: 'Close',
    },
    hero: {
      eyebrow: 'INDEPENDENT SOFTWARE STUDIO · SHANGHAI',
      headlineLine1: 'Tactile software,',
      headlineLine2: 'built local-first.',
      lead: 'Weizhi Wang (@Popcornnnnnnnn) — crafting fast native Apple apps, interactive 3D web physics, and reproducible AI developer workflows across Swift, Go, Python, and WebGL.',
      primaryCta: 'Explore Exhibits',
      secondaryCta: 'GitHub',
      stageHint: 'Move cursor to bend the field · Click any artifact to inspect',
      stageMobileHint: 'Tap an artifact below to inspect in 3D',
      dragToOrbit: 'INTERACTIVE WEBGL STAGE',
      clickToInspect: 'CLICK TO INSPECT',
      resetCamera: 'Reset view',
      scrollPrompt: 'SCROLL TO EXPLORE',
      artifacts: [
        {
          id: 'airpods',
          badge: '01 · iOS 18+ · REALITYKIT',
          title: 'Earprint',
          subtitle: 'On-device 3D collectible headphone cards minted from Apple Health listening history.',
          ctaLabel: 'Inspect Exhibit ↓',
          href: '#exhibit-earprint',
          targetSection: '#exhibit-earprint',
        },
        {
          id: 'iphone',
          badge: '02 · WEBGL · RAPIER 120HZ',
          title: 'Phone 3D UI Studio',
          subtitle: 'Browser-playable 3D iPhone UI & Elastic Tray physics playground with WebRTC pairing.',
          ctaLabel: 'Play Online ↗',
          href: 'https://phone3d.popcornnn.xyz/',
          targetSection: '#exhibit-phone3d',
        },
        {
          id: 'brief',
          badge: '03 · LIVE WIRE · PYTHON + ASTRO',
          title: 'Daily Brief',
          subtitle: 'Automated morning technical broadsheet compiled from verified primary sources every dawn.',
          ctaLabel: 'Read Today’s Issue ↗',
          href: 'https://brief.popcornnn.xyz/',
          targetSection: '#exhibit-brief',
        },
        {
          id: 'prism',
          badge: '04 · LOCAL DAEMON · AI SYSTEMS',
          title: 'Watchpost & SpecPack',
          subtitle: 'Headless coding-agent bridges, SQLite memory, and portable specs for reproducible software.',
          ctaLabel: 'View Systems ↓',
          href: '#exhibit-systems',
          targetSection: '#exhibit-systems',
        },
      ],
      metrics: {
        projectsLabel: 'Public Releases',
        architectureValue: '100%',
        architectureLabel: 'Local-First',
        trackersValue: '0',
        trackersLabel: 'Trackers',
      },
    },
    exhibits: {
      chapterTag: '01 / DARKROOM EXHIBITION',
      title: 'Selected Work',
      subtitle: 'Interactive exhibits & flagship releases — try the mechanics directly on the page.',
      rulerLabel: 'EXHIBIT INDEX',
      liveWireLabel: 'DAILY BRIEF · LIVE WIRE',
      syncedLiveLabel: 'DAILY BRIEF · SYNCED LIVE',
      fallbackBrief: {
        date: '2026-12-17',
        title: 'Perplexity Pacing and Prompt Supply-Chain Leaks',
        summary:
          'Daily technical wire covering AI engineering, security advisories, and open-source tools — backed by commit-pinned inputs and a fail-closed privacy gate.',
        url: 'https://brief.popcornnn.xyz/',
      },
      briefReadLatest: 'Open latest issue',
      briefArchive: 'Archive',
      earprint: {
        sampleNote: 'Sample data · Fictional 28-day listening profile',
        flipToBack: 'Flip to Listening Spec',
        flipToFront: 'Return to Front Foil',
        finishLabel: 'Foil Finish',
        finishes: [
          { id: 'prismatic', label: 'Prismatic' },
          { id: 'cobalt', label: 'Cobalt' },
          { id: 'titanium', label: 'Titanium' },
        ],
        frontModel: 'AirPods Max · Midnight',
        frontSerial: 'EDITION #0042 · ON-DEVICE',
        backHeading: '28-DAY ACOUSTIC DOSSIER',
        backMetrics: [
          { label: 'LISTENING TIME', value: '64.2 HRS' },
          { label: 'SAFE LEVEL', value: '71 dB AVG' },
          { label: 'STREAK RINGS', value: '24 / 28 D' },
          { label: 'PRIVACY', value: '100% LOCAL' },
        ],
        backCaption:
          'Minted strictly on-device from Apple Health headphone audio levels — zero cloud uploads, instant RealityKit inspection.',
      },
      phone3d: {
        badge: 'LIVE PHYSICS PREVIEW · 120 HZ',
        interactionHint: 'Move pointer or tap controls to flex the 3D device stage',
        modeTray: 'Elastic Tray',
        modeTilt: '6DoF Tilt',
        physicsHz: 'RAPIER · WEBRTC · ARKIT',
        cta: 'Launch Full 3D Playground',
      },
      wordtail: {
        demoLabel: 'LIVE MICRO-DEMO · ZERO-LLM COMPLETION',
        acceptBtn: 'Accept (Tab)',
        resetBtn: 'Next Phrase',
        hint: 'Press Tab or tap Accept to experience sub-millisecond ghost completion',
        samples: [
          {
            id: 'en-1',
            app: 'Ghostty · Terminal',
            prefix: 'git worktree add -b feat/',
            ghost: 'soty-bilingual-redesign main',
            nextPrefix: 'pnpm astro build && ',
            nextGhost: 'npx wrangler pages deploy dist',
          },
          {
            id: 'en-2',
            app: 'Notes · Bilingual CJK',
            prefix: 'Using Local-First architecture to ',
            ghost: 'keep latency under 4ms on macOS.',
            nextPrefix: 'Zero cloud calls, ',
            nextGhost: '6 domain packs ready offline.',
          },
        ],
      },
      porttools: {
        demoLabel: 'LIVE MICRO-DEMO · LOCALHOST SOCKET MAP',
        hint: 'Click any port row to inspect its mapped repository & quick actions',
        pingAction: 'Reveal Process',
        openAction: 'Open Local',
        rows: [
          { port: 4321, project: 'popcornnn-site', framework: 'Astro 5', pid: 48210, status: 'listening', branch: 'feat/soty' },
          { port: 5173, project: 'phone-3d-ui-studio', framework: 'Vite + Three', pid: 51904, status: 'listening', branch: 'main' },
          { port: 8787, project: 'watchpost-daemon', framework: 'Python SQLite', pid: 30412, status: 'listening', branch: 'v0.4.1' },
        ],
      },
      flagshipProjects: [
        {
          id: 'earprint',
          index: '01',
          name: 'Earprint',
          tagline: '3D collectible headphone cards from Apple Health',
          description:
            '100% on-device iOS 18+ app turning Apple Health Bluetooth listening history into interactive 3D collectible cards, 2026 Wrapped reels, Live Activities, and 28-day acoustic rings.',
          platform: 'iOS 18+',
          stack: 'SwiftUI + RealityKit',
          primaryUrl: 'https://earprint.popcornnn.xyz/',
          primaryLabel: 'Visit microsite',
          repoUrl: 'https://github.com/Popcornnnnnnnn/earprint',
          secondaryUrl: 'https://github.com/Popcornnnnnnnn/earprint',
          secondaryLabel: 'Source',
          previewImage: '/showcase/earprint-hero.webp',
          accent: 'cobalt',
          tier: 'exhibit',
        },
        {
          id: 'phone-3d-ui-studio',
          index: '02',
          name: 'Phone 3D UI Studio',
          tagline: 'Zero-install 3D iPhone UI showcase & Elastic Tray playground',
          description:
            'Browser-playable 120 Hz Rapier physics playground and interactive 3D iPhone UI showcase — play solo on mobile, pair via WebRTC QR code, or drive live with local ARKit 6DoF.',
          platform: 'Web · 3D',
          stack: 'Three.js + Rapier',
          primaryUrl: 'https://phone3d.popcornnn.xyz/',
          primaryLabel: 'Play online',
          repoUrl: 'https://github.com/Popcornnnnnnnn/phone-3d-ui-studio',
          secondaryUrl: 'https://github.com/Popcornnnnnnnn/phone-3d-ui-studio',
          secondaryLabel: 'Source',
          accent: 'ice',
          tier: 'exhibit',
        },
        {
          id: 'daily-brief',
          index: '03',
          name: 'Daily Brief',
          tagline: 'Morning technical broadsheet & collection engine',
          description:
            'Zero-dependency Python collectors, SpecPack v0.2 editorial invariants, and an Astro publication built from verified primary sources every morning with RSS and llms.txt.',
          platform: 'Web · Pipeline',
          stack: 'Python + Astro 5',
          license: 'MIT',
          primaryUrl: 'https://brief.popcornnn.xyz/',
          primaryLabel: 'Read live brief',
          repoUrl: 'https://github.com/Popcornnnnnnnn/daily-brief',
          secondaryUrl: 'https://github.com/Popcornnnnnnnn/daily-brief',
          secondaryLabel: 'Source',
          accent: 'cobalt',
          tier: 'exhibit',
        },
        {
          id: 'word-tail',
          index: '04',
          name: 'WordTail',
          tagline: 'Zero-LLM inline ghost-text autocomplete & Studio for macOS',
          description:
            'Instant native macOS typing completion with 6 domain vocabulary packs, fill-in snippets, per-app profiles, bilingual CJK–English smart spacing, and Typing Wrapped.',
          platform: 'macOS',
          stack: 'Swift',
          version: 'v0.9.2',
          license: 'MIT',
          primaryUrl: 'https://github.com/Popcornnnnnnnn/word-tail',
          primaryLabel: 'View on GitHub',
          repoUrl: 'https://github.com/Popcornnnnnnnn/word-tail',
          secondaryUrl: 'https://github.com/Popcornnnnnnnn/word-tail/releases',
          secondaryLabel: 'Releases',
          previewImage: '/showcase/word-tail-ghost.webp',
          accent: 'emerald',
          tier: 'grid',
        },
        {
          id: 'port-tools',
          index: '05',
          name: 'Port Tools',
          tagline: 'Map localhost ports to projects and running apps',
          description:
            'Local-first macOS menu-bar utility that translates raw listening sockets into readable repository names, frameworks, git branches, and one-click actions.',
          platform: 'macOS',
          stack: 'Go + Swift',
          version: 'v1.0.6',
          license: 'MIT',
          primaryUrl: 'https://port-tools.popcornnn.xyz/',
          primaryLabel: 'Visit microsite',
          repoUrl: 'https://github.com/Popcornnnnnnnn/port-tools',
          secondaryUrl: 'https://github.com/Popcornnnnnnnn/port-tools',
          secondaryLabel: 'Source',
          previewImage: '/showcase/port-tools-light.webp',
          accent: 'amber',
          tier: 'grid',
        },
        {
          id: 'watchpost',
          index: '06',
          name: 'Watchpost',
          tagline: 'Headless local background bridge for your coding agent',
          description:
            'Local-first daemon connecting AI coding agents across 10 native platforms with draft-first triage, Quiet Hours, and cross-channel SQLite memory.',
          platform: 'Daemon · CLI',
          stack: 'Python + SQLite',
          version: 'v0.4.1',
          license: 'Apache-2.0',
          primaryUrl: 'https://watchpost.popcornnn.xyz/',
          primaryLabel: 'Visit microsite',
          repoUrl: 'https://github.com/Popcornnnnnnnn/watchpost',
          secondaryUrl: 'https://github.com/Popcornnnnnnnn/watchpost',
          secondaryLabel: 'Source',
          previewImage: '/showcase/watchpost-og.webp',
          accent: 'emerald',
          tier: 'grid',
        },
        {
          id: 'specpack',
          index: '07',
          name: 'SpecPack',
          tagline: 'Open-source the recipe, not only the compiled artifact',
          description:
            'A portable pack format combining specification, dead-end decisions, goldens, tests, and evals so coding agents can cleanly rebuild small software.',
          platform: 'AI Tooling',
          stack: 'Python',
          license: 'MIT',
          primaryUrl: 'https://github.com/Popcornnnnnnnn/specpack',
          primaryLabel: 'Read the spec',
          repoUrl: 'https://github.com/Popcornnnnnnnn/specpack',
          accent: 'cobalt',
          tier: 'grid',
        },
        {
          id: 'personal-skills',
          index: '08',
          name: 'Personal Skills',
          tagline: 'Reusable working methods and guardrails for coding agents',
          description:
            'Modular agent skills keeping shared workflows open-source while cleanly isolating private profiles, endpoints, and machine preferences out of Git.',
          platform: 'AI Tooling',
          stack: 'Python + Markdown',
          license: 'MIT',
          primaryUrl: 'https://github.com/Popcornnnnnnnn/personal-skills',
          primaryLabel: 'Browse skills',
          repoUrl: 'https://github.com/Popcornnnnnnnn/personal-skills',
          accent: 'ice',
          tier: 'grid',
        },
      ],
    },
    ledger: {
      chapterTag: '02 / PRECISION LEDGER',
      title: 'CLI & System Utilities',
      subtitle: 'Focused open-source utilities distributed via Homebrew Tap — zero telemetry, fast startup.',
      filters: [
        { id: 'all', label: 'All (5)' },
        { id: 'cli', label: 'CLI' },
        { id: 'mcp', label: 'MCP' },
        { id: 'macos', label: 'macOS' },
      ],
      copyLabel: 'Copy install command',
      copiedToast: 'Copied to clipboard',
      websiteLabel: 'Website',
      repoLabel: 'Repo',
      previewLabel: 'HALFTONE SPECIMEN',
      tools: [
        {
          id: 'linkget',
          index: 'U-01',
          name: 'Linkget',
          category: 'cli',
          kind: 'CLI · Python',
          summary:
            'Save social photos, Live Photos, videos, and X/web articles to macOS Photos or clean Markdown folders via CLI, Raycast, or MCP.',
          version: 'v0.4.0',
          installCmd: 'brew install Popcornnnnnnnn/tap/linkget',
          websiteUrl: 'https://linkget.popcornnn.xyz/',
          repoUrl: 'https://github.com/Popcornnnnnnnn/linkget',
          previewImage: '/showcase/watchpost-og.webp',
          previewCode: '$ linkget save https://x.com/... --to photos\n✓ Saved 4 Live Photos + clean markdown archive',
        },
        {
          id: 'feishu-doc-grabber',
          index: 'U-02',
          name: 'Feishu Doc Grabber',
          category: 'cli',
          kind: 'CLI · JavaScript',
          summary: 'Local, integrity-aware exporter turning Feishu and Lark cloud docs into offline Markdown with assets.',
          version: 'v1.4.1',
          installCmd: 'brew install Popcornnnnnnnn/tap/feishu-grab',
          repoUrl: 'https://github.com/Popcornnnnnnnn/feishu-doc-grabber',
          previewImage: '/showcase/port-tools-light.webp',
          previewCode: '$ feishu-grab https://feishu.cn/docx/...\n✓ Verified 18 images · 0 broken blocks',
        },
        {
          id: 'wechat-mcp',
          index: 'U-03',
          name: 'WeChat MCP',
          category: 'mcp',
          kind: 'MCP · Python',
          summary: 'Unified macOS WeChat MCP server, SQLite database decryptor, and local read-first history API.',
          version: 'v0.1.2',
          license: 'GPL-3.0',
          installCmd: 'brew install Popcornnnnnnnn/tap/wechat-mcp',
          repoUrl: 'https://github.com/Popcornnnnnnnn/wechat-mcp',
          previewImage: '/showcase/word-tail-ghost.webp',
          previewCode: '$ wechat-mcp serve --stdio\n✓ Indexed local SQLite · 36 MCP tools ready',
        },
        {
          id: 'photo-search',
          index: 'U-04',
          name: 'Photo Search',
          category: 'macos',
          kind: 'App · Swift',
          summary: 'Local-first natural-language semantic search over your own Apple Photos library on macOS.',
          repoUrl: 'https://github.com/Popcornnnnnnnn/photo-search',
          previewImage: '/showcase/earprint-collection.webp',
          previewCode: 'Query: "snowy mountain sunset"\n✓ 12 local matches · 18ms CoreML vector search',
        },
        {
          id: 'homebrew-tap',
          index: 'U-05',
          name: 'Homebrew Tap',
          category: 'macos',
          kind: 'Packaging · Ruby',
          summary: 'Single tap shipping formulae (feishu-grab, linkget, wechat-mcp) and native casks (port-tools, wordtail).',
          installCmd: 'brew tap Popcornnnnnnnn/tap',
          repoUrl: 'https://github.com/Popcornnnnnnnn/homebrew-tap',
          previewImage: '/showcase/earprint-dossier.webp',
          previewCode: '$ brew tap Popcornnnnnnnn/tap\n✓ 3 formulae · 2 macOS casks signed & ready',
        },
      ],
    },
    footer: {
      statementLine1: 'Small, sharp software',
      statementLine2: 'that stays on your machine.',
      availability: 'SHANGHAI · OPEN FOR INTERESTING COLLABORATIONS',
      odometerProjects: 'PUBLIC PROJECTS',
      odometerTrackers: 'ANALYTICS TRACKERS',
      odometerLocal: 'LOCAL-FIRST ETHOS',
      backToTop: 'Back to top ↑',
      colophon: 'Astro 5 · Three.js · Zero third-party trackers',
    },
  },
  zh: {
    locale: 'zh',
    htmlLang: 'zh-CN',
    otherLocale: 'en',
    otherLocalePath: '/',
    otherLocaleLabel: 'EN',
    meta: {
      title: '王维之 (@Popcornnnnnnnn) — 独立软件工作室',
      description:
        '王维之（Weizhi Wang）— 位于上海的独立软件工作室，专注本地优先的开发者工具、原生 Apple 应用、实时 3D 交互体验与可复现 AI 工作流。',
    },
    profile: {
      ...SHARED_PROFILE,
      name: '王维之',
      nativeName: 'Weizhi Wang',
      role: '独立软件工作室',
      locationShort: '上海 · 31.23°N',
      locationFull: '中国 · 上海',
    },
    preloader: {
      label: 'POPCORNNN 工作室 // 舞台校准中',
      status: '本地优先 · 零追踪脚本',
    },
    nav: {
      stage: '3D 舞台',
      exhibits: '代表作品',
      ledger: '效率工具',
      brief: '每日晨报',
      github: 'GitHub',
      soundOn: '音效开',
      soundOff: '静音',
      menu: '菜单',
      close: '关闭',
    },
    hero: {
      eyebrow: '独立软件工作室 · 上海',
      headlineLine1: '有手感的本地软件，',
      headlineLine2: '在你的设备上飞驰。',
      lead: '王维之（@Popcornnnnnnnn）—— 专注打磨高速原生 Apple 应用、实时 3D Web 物理交互，以及可复现的 AI 工程工作流（Swift / Go / Python / WebGL）。',
      primaryCta: '浏览交互展厅',
      secondaryCta: 'GitHub',
      stageHint: '移动指针扰动磁力场 · 点击任意 3D 展品近距离检视',
      stageMobileHint: '轻触下方标签即可在 3D 舞台中聚焦对应作品',
      dragToOrbit: '实时 WEBGL 交互舞台',
      clickToInspect: '点击检视',
      resetCamera: '重置视角',
      scrollPrompt: '向下滚动进入展厅',
      artifacts: [
        {
          id: 'airpods',
          badge: '01 · iOS 18+ · REALITYKIT',
          title: 'Earprint',
          subtitle: '100% 端侧运行，将 Apple 健康蓝牙耳机聆听记录锻造成可收藏的 3D 耳机卡。',
          ctaLabel: '体验 3D 卡片 ↓',
          href: '#exhibit-earprint',
          targetSection: '#exhibit-earprint',
        },
        {
          id: 'iphone',
          badge: '02 · WEBGL · RAPIER 120HZ',
          title: 'Phone 3D UI Studio',
          subtitle: '免安装的 120Hz 物理 3D iPhone UI 交互实验场，支持扫码 WebRTC 配对与 ARKit 6DoF。',
          ctaLabel: '在线试玩 ↗',
          href: 'https://phone3d.popcornnn.xyz/',
          targetSection: '#exhibit-phone3d',
        },
        {
          id: 'brief',
          badge: '03 · 实时连线 · PYTHON + ASTRO',
          title: 'Daily Brief 每日技术晨报',
          subtitle: '每日清晨自动抓取一手信源编译的工程技术报刊，零依赖采集、隐私门禁默认闭合。',
          ctaLabel: '阅读今日头版 ↗',
          href: 'https://brief.popcornnn.xyz/',
          targetSection: '#exhibit-brief',
        },
        {
          id: 'prism',
          badge: '04 · 本地守护进程 · AI 工程',
          title: 'Watchpost & SpecPack',
          subtitle: '面向编码 Agent 的本地后台桥接、跨渠道 SQLite 记忆与可复现软件规格封装。',
          ctaLabel: '查看系统工具 ↓',
          href: '#exhibit-systems',
          targetSection: '#exhibit-systems',
        },
      ],
      metrics: {
        projectsLabel: '开源与公开发布',
        architectureValue: '100%',
        architectureLabel: '本地优先架构',
        trackersValue: '0',
        trackersLabel: '第三方追踪',
      },
    },
    exhibits: {
      chapterTag: '01 / 暗房展厅',
      title: '代表作品',
      subtitle: '不是静态截图——直接在页面上翻转卡片、触发补全、检视实时数据。',
      rulerLabel: '展品刻度',
      liveWireLabel: 'DAILY BRIEF · 实时电讯',
      syncedLiveLabel: 'DAILY BRIEF · 已实时同步',
      fallbackBrief: {
        date: '2026-12-17',
        title: 'Perplexity Pacing and Prompt Supply-Chain Leaks',
        summary:
          '覆盖 AI 工程、安全通告与开源工具的每日技术晨报——输入源锁定提交哈希，并内置默认闭合的隐私检查门禁。',
        url: 'https://brief.popcornnn.xyz/',
      },
      briefReadLatest: '打开最新一期',
      briefArchive: '往期归档',
      earprint: {
        sampleNote: '演示数据 · 虚构 28 天聆听样本',
        flipToBack: '翻转查看聆听档案',
        flipToFront: '返回正面烫金卡面',
        finishLabel: '箔面材质',
        finishes: [
          { id: 'prismatic', label: '棱镜全息' },
          { id: 'cobalt', label: '电光钴蓝' },
          { id: 'titanium', label: '拉丝钛金' },
        ],
        frontModel: 'AirPods Max · 午夜黑',
        frontSerial: '典藏编号 #0042 · 纯端侧生成',
        backHeading: '28 天声学聆听档案',
        backMetrics: [
          { label: '累计聆听时长', value: '64.2 小时' },
          { label: '平均安全音量', value: '71 dB' },
          { label: '连续达标圆环', value: '24 / 28 天' },
          { label: '数据隐私', value: '100% 本地' },
        ],
        backCaption: '完全在 iPhone 端侧读取 Apple 健康耳机音量数据，零云端上传，原生 RealityKit 实时检视。',
      },
      phone3d: {
        badge: '实时物理预览 · 120 HZ',
        interactionHint: '移动指针或切换模式，感受 3D 设备舞台弹性响应',
        modeTray: '弹性托盘',
        modeTilt: '6DoF 体感倾角',
        physicsHz: 'RAPIER · WEBRTC · ARKIT',
        cta: '进入完整 3D 实验场',
      },
      wordtail: {
        demoLabel: '现场微体验 · 零 LLM 幽灵补全',
        acceptBtn: '一键采纳 (Tab)',
        resetBtn: '换一句演示',
        hint: '按 Tab 键或点击「一键采纳」，感受原生毫秒级中英智能补全',
        samples: [
          {
            id: 'zh-1',
            app: '备忘录 · 中英混排自动空格',
            prefix: '使用本地优先架构来',
            ghost: '把 macOS 打字补全延迟压进 4ms。',
            nextPrefix: '无需联网调用 LLM，',
            nextGhost: '内置 6 套领域词库开箱即用。',
          },
          {
            id: 'zh-2',
            app: 'Ghostty · 终端命令行',
            prefix: 'brew install ',
            ghost: 'Popcornnnnnnnn/tap/linkget',
            nextPrefix: 'git worktree add -b ',
            nextGhost: 'feat/soty-bilingual-redesign main',
          },
        ],
      },
      porttools: {
        demoLabel: '现场微体验 · 本机端口项目映射',
        hint: '点击任意监听端口，直接查看背后的仓库名、分支与进程信息',
        pingAction: '定位进程',
        openAction: '浏览器打开',
        rows: [
          { port: 4321, project: 'popcornnn-site', framework: 'Astro 5', pid: 48210, status: 'listening', branch: 'feat/soty' },
          { port: 5173, project: 'phone-3d-ui-studio', framework: 'Vite + Three', pid: 51904, status: 'listening', branch: 'main' },
          { port: 8787, project: 'watchpost-daemon', framework: 'Python SQLite', pid: 30412, status: 'listening', branch: 'v0.4.1' },
        ],
      },
      flagshipProjects: [
        {
          id: 'earprint',
          index: '01',
          name: 'Earprint',
          tagline: '用 Apple 健康数据铸造 3D 可收藏耳机卡',
          description:
            '100% 纯端侧 iOS 18+ 应用，把所有蓝牙耳机的 Apple 健康聆听历史化作可把玩的 3D 卡片、年度回顾短片、灵动岛实况活动与 28 天声学圆环。',
          platform: 'iOS 18+',
          stack: 'SwiftUI + RealityKit',
          primaryUrl: 'https://earprint.popcornnn.xyz/',
          primaryLabel: '访问独立官网',
          repoUrl: 'https://github.com/Popcornnnnnnnn/earprint',
          secondaryUrl: 'https://github.com/Popcornnnnnnnn/earprint',
          secondaryLabel: '源码',
          previewImage: '/showcase/earprint-hero.webp',
          accent: 'cobalt',
          tier: 'exhibit',
        },
        {
          id: 'phone-3d-ui-studio',
          index: '02',
          name: 'Phone 3D UI Studio',
          tagline: '免安装 3D iPhone UI 展台与弹性托盘物理实验场',
          description:
            '浏览器直玩的 120Hz Rapier 物理游乐场与 3D iPhone 交互展台——手机可单人游玩，也支持扫码 WebRTC 实时联机或本地 ARKit 6DoF 体感操控。',
          platform: 'Web · 3D',
          stack: 'Three.js + Rapier',
          primaryUrl: 'https://phone3d.popcornnn.xyz/',
          primaryLabel: '在线试玩',
          repoUrl: 'https://github.com/Popcornnnnnnnn/phone-3d-ui-studio',
          secondaryUrl: 'https://github.com/Popcornnnnnnnn/phone-3d-ui-studio',
          secondaryLabel: '源码',
          accent: 'ice',
          tier: 'exhibit',
        },
        {
          id: 'daily-brief',
          index: '03',
          name: 'Daily Brief',
          tagline: '自动化技术晨报与一手信源采集引擎',
          description:
            '零第三方依赖的 Python 采集管道、SpecPack v0.2 编校约束与 Astro 静态报刊，每日清晨从可验证的一手信源自动生成，完整提供 RSS 与 llms.txt。',
          platform: 'Web · 自动化管道',
          stack: 'Python + Astro 5',
          license: 'MIT',
          primaryUrl: 'https://brief.popcornnn.xyz/',
          primaryLabel: '阅读今日晨报',
          repoUrl: 'https://github.com/Popcornnnnnnnn/daily-brief',
          secondaryUrl: 'https://github.com/Popcornnnnnnnn/daily-brief',
          secondaryLabel: '源码',
          accent: 'cobalt',
          tier: 'exhibit',
        },
        {
          id: 'word-tail',
          index: '04',
          name: 'WordTail',
          tagline: '零 LLM 的 macOS 全局行内幽灵补全与词库工作台',
          description:
            '毫秒级原生 macOS 输入补全工具，内置 6 套领域词库、可复用填空片段、分应用规则、中英文智能自动空格以及年度打字报告。',
          platform: 'macOS',
          stack: 'Swift',
          version: 'v0.9.2',
          license: 'MIT',
          primaryUrl: 'https://github.com/Popcornnnnnnnn/word-tail',
          primaryLabel: '查看 GitHub',
          repoUrl: 'https://github.com/Popcornnnnnnnn/word-tail',
          secondaryUrl: 'https://github.com/Popcornnnnnnnn/word-tail/releases',
          secondaryLabel: '下载版本',
          previewImage: '/showcase/word-tail-ghost.webp',
          accent: 'emerald',
          tier: 'grid',
        },
        {
          id: 'port-tools',
          index: '05',
          name: 'Port Tools',
          tagline: '把 localhost 端口直接映射成项目仓库与运行状态',
          description:
            '本地优先的 macOS 菜单栏工具，将冰冷的监听端口实时翻译成可读的仓库名、技术框架、Git 分支与一键直达/重启操作。',
          platform: 'macOS',
          stack: 'Go + Swift',
          version: 'v1.0.6',
          license: 'MIT',
          primaryUrl: 'https://port-tools.popcornnn.xyz/',
          primaryLabel: '访问独立官网',
          repoUrl: 'https://github.com/Popcornnnnnnnn/port-tools',
          secondaryUrl: 'https://github.com/Popcornnnnnnnn/port-tools',
          secondaryLabel: '源码',
          previewImage: '/showcase/port-tools-light.webp',
          accent: 'amber',
          tier: 'grid',
        },
        {
          id: 'watchpost',
          index: '06',
          name: 'Watchpost',
          tagline: '面向编码 Agent 的无头本地后台消息桥',
          description:
            '本地优先的守护进程，支持草稿先行审核、勿扰时段、跨渠道 SQLite 记忆库，现已原生打通 10 个日常沟通平台。',
          platform: '守护进程 · CLI',
          stack: 'Python + SQLite',
          version: 'v0.4.1',
          license: 'Apache-2.0',
          primaryUrl: 'https://watchpost.popcornnn.xyz/',
          primaryLabel: '访问独立官网',
          repoUrl: 'https://github.com/Popcornnnnnnnn/watchpost',
          secondaryUrl: 'https://github.com/Popcornnnnnnnn/watchpost',
          secondaryLabel: '源码',
          previewImage: '/showcase/watchpost-og.webp',
          accent: 'emerald',
          tier: 'grid',
        },
        {
          id: 'specpack',
          index: '07',
          name: 'SpecPack',
          tagline: '开源“配方”本身，而不只是编译后的产物',
          description:
            '把规格说明书、踩坑排雷记录、黄金样本、测试与评测打包为便携格式，让编码 Agent 能够干净、确定性地重建小型软件。',
          platform: 'AI 工程工具',
          stack: 'Python',
          license: 'MIT',
          primaryUrl: 'https://github.com/Popcornnnnnnnn/specpack',
          primaryLabel: '阅读规范',
          repoUrl: 'https://github.com/Popcornnnnnnnn/specpack',
          accent: 'cobalt',
          tier: 'grid',
        },
        {
          id: 'personal-skills',
          index: '08',
          name: 'Personal Skills',
          tagline: '面向编码 Agent 的可复用工作流与护栏体系',
          description:
            '模块化 Agent 技能库：把通用协作方法开源共享，同时将私有配置、设备端点与个人偏好彻底隔离在 Git 之外。',
          platform: 'AI 工程工具',
          stack: 'Python + Markdown',
          license: 'MIT',
          primaryUrl: 'https://github.com/Popcornnnnnnnn/personal-skills',
          primaryLabel: '浏览技能库',
          repoUrl: 'https://github.com/Popcornnnnnnnn/personal-skills',
          accent: 'ice',
          tier: 'grid',
        },
      ],
    },
    ledger: {
      chapterTag: '02 / 精密工具目录',
      title: '命令行与系统效率工具',
      subtitle: '通过 Homebrew Tap 一键安装的轻量开源工具——零遥测、冷启动极快。',
      filters: [
        { id: 'all', label: '全部 (5)' },
        { id: 'cli', label: '命令行' },
        { id: 'mcp', label: 'MCP' },
        { id: 'macos', label: 'macOS' },
      ],
      copyLabel: '复制安装命令',
      copiedToast: '已复制安装命令',
      websiteLabel: '官网',
      repoLabel: '仓库',
      previewLabel: '半调点阵预览',
      tools: [
        {
          id: 'linkget',
          index: 'U-01',
          name: 'Linkget',
          category: 'cli',
          kind: 'CLI · Python',
          summary: '将社媒图片、实况照片、视频及 X/网页长文离线归档至 macOS 照片或 Markdown 目录，支持 CLI、Raycast 与 MCP。',
          version: 'v0.4.0',
          installCmd: 'brew install Popcornnnnnnnn/tap/linkget',
          websiteUrl: 'https://linkget.popcornnn.xyz/',
          repoUrl: 'https://github.com/Popcornnnnnnnn/linkget',
          previewImage: '/showcase/watchpost-og.webp',
          previewCode: '$ linkget save https://x.com/... --to photos\n✓ 已保存 4 张 Live Photo 并归档 Markdown',
        },
        {
          id: 'feishu-doc-grabber',
          index: 'U-02',
          name: 'Feishu Doc Grabber',
          category: 'cli',
          kind: 'CLI · JavaScript',
          summary: '本地运行、带完整性校验的飞书 / Lark 云文档离线导出器，完整保留本地图片与排版结构。',
          version: 'v1.4.1',
          installCmd: 'brew install Popcornnnnnnnn/tap/feishu-grab',
          repoUrl: 'https://github.com/Popcornnnnnnnn/feishu-doc-grabber',
          previewImage: '/showcase/port-tools-light.webp',
          previewCode: '$ feishu-grab https://feishu.cn/docx/...\n✓ 校验通过 18 张插图 · 0 损坏节点',
        },
        {
          id: 'wechat-mcp',
          index: 'U-03',
          name: 'WeChat MCP',
          category: 'mcp',
          kind: 'MCP · Python',
          summary: '一体化 macOS 微信 MCP 服务、本地 SQLite 数据库解密与只读优先的聊天检索接口。',
          version: 'v0.1.2',
          license: 'GPL-3.0',
          installCmd: 'brew install Popcornnnnnnnn/tap/wechat-mcp',
          repoUrl: 'https://github.com/Popcornnnnnnnn/wechat-mcp',
          previewImage: '/showcase/word-tail-ghost.webp',
          previewCode: '$ wechat-mcp serve --stdio\n✓ 本地 SQLite 已就绪 · 36 个 MCP 工具可用',
        },
        {
          id: 'photo-search',
          index: 'U-04',
          name: 'Photo Search',
          category: 'macos',
          kind: '原生应用 · Swift',
          summary: '针对本机 Apple 照片图库的离线自然语言语义搜索工具，全流程端侧推理。',
          repoUrl: 'https://github.com/Popcornnnnnnnn/photo-search',
          previewImage: '/showcase/earprint-collection.webp',
          previewCode: '搜索：「雪山日落公路」\n✓ 命中 12 张本地照片 · CoreML 向量检索 18ms',
        },
        {
          id: 'homebrew-tap',
          index: 'U-05',
          name: 'Homebrew Tap',
          category: 'macos',
          kind: '软件源 · Ruby',
          summary: '统一分发命令行 Formulae（feishu-grab / linkget / wechat-mcp）与 macOS Casks（port-tools / wordtail）。',
          installCmd: 'brew tap Popcornnnnnnnn/tap',
          repoUrl: 'https://github.com/Popcornnnnnnnn/homebrew-tap',
          previewImage: '/showcase/earprint-dossier.webp',
          previewCode: '$ brew tap Popcornnnnnnnn/tap\n✓ 3 个命令行工具 · 2 款 macOS 桌面应用',
        },
      ],
    },
    footer: {
      statementLine1: '小巧、锋利，',
      statementLine2: '始终留在你手边的软件。',
      availability: '上海 · 欢迎有趣的软件与交互合作',
      odometerProjects: '公开项目',
      odometerTrackers: '追踪埋点',
      odometerLocal: '本地优先理念',
      backToTop: '返回顶部 ↑',
      colophon: 'Astro 5 · Three.js · 零第三方追踪脚本',
    },
  },
};

export function getSiteContent(locale: Locale): SiteContent {
  return SITE_CONTENT[locale];
}
