import type { PhotoAlbumData } from '../scripts/photo-album';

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

export interface BriefSampleDispatch {
  kicker: string;
  summary: string;
  detailTitle: string;
  detailBody: string;
  sourceLabel: string;
  sourceUrl: string;
}

export interface BriefSampleIssue {
  issue: string;
  date: string;
  title: string;
  summary: string;
  url: string;
  dispatches: BriefSampleDispatch[];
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
    collabBtn: string;
    collabHref: string;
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
    featured: { label: string; href: string };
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
    href: string;
  };
  photoAlbum: PhotoAlbumData;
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
    sampleIssues?: BriefSampleIssue[];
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
    collab: {
      label: string;
      note: string;
      href: string;
    };
    email: {
      label: string;
      user: string;
      domain: string;
      copyHint: string;
      copiedHint: string;
    };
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
      collabBtn: 'Collab',
      collabHref: '/collab/',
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
      featured: { label: 'Peek · Feishu message previews for Mac', href: 'https://peek.popcornnn.xyz/?lang=en' },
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
      href: 'https://github.com/Popcornnnnnnnn/photo-search',
    },
    photoAlbum: {
      locale: 'en',
      albumTitle: 'All Photos',
      albumSubtitle: '12 items · On-Device',
      placeholder: 'Search moments, scenes, or visible text…',
      engineBadge: '2B EMBEDDING · VISION OCR',
      cosineLabel: 'Cosine',
      indexedLabel: 'On-Device 2B Embedding',
      ocrPrefix: 'OCR',
      videoPrefix: 'KEYFRAME INDEXED',
      closeLabel: 'Close viewer',
      clearLabel: 'Clear search',
      hitUnit: 'hits',
      noHitsLabel: '0 hits',
      scopes: [
        { id: 'all', label: 'All', query: '', latency: '12 items · Local', matches: [] },
        {
          id: 'golden',
          label: 'Golden Hour',
          query: 'warm sunset light over water or desk',
          latency: '14 ms · 4 hits',
          matches: [
            { index: 0, score: '0.95', path: 'VISUAL' },
            { index: 3, score: '0.91', path: 'VISUAL' },
            { index: 8, score: '0.87', path: 'VISUAL' },
            { index: 7, score: '0.84', path: 'HYBRID' },
          ],
        },
        {
          id: 'ocr',
          label: 'OCR Text',
          query: 'receipt total, gate sign, or book title',
          latency: '6 ms · 4 hits',
          matches: [
            { index: 1, score: '0.97', path: 'OCR' },
            { index: 4, score: '0.94', path: 'OCR' },
            { index: 9, score: '0.91', path: 'OCR' },
            { index: 7, score: '0.86', path: 'OCR' },
          ],
        },
        {
          id: 'night',
          label: 'Night Video',
          query: 'rainy night neon reflections & transit',
          latency: '19 ms · 3 hits',
          matches: [
            { index: 2, score: '0.95', path: 'VIDEO' },
            { index: 10, score: '0.92', path: 'VIDEO' },
            { index: 6, score: '0.88', path: 'VIDEO' },
          ],
        },
        {
          id: 'minimal',
          label: 'Minimal',
          query: 'quiet mist, snow pines, gallery stillness',
          latency: '11 ms · 4 hits',
          matches: [
            { index: 5, score: '0.96', path: 'VISUAL' },
            { index: 11, score: '0.93', path: 'VISUAL' },
            { index: 8, score: '0.89', path: 'VISUAL' },
            { index: 0, score: '0.82', path: 'HYBRID' },
          ],
        },
      ],
      frames: [
        {
          id: 'ps-01',
          src: '/showcase/ps-01.webp',
          title: 'Golden Horizon',
          date: 'Oct 12',
          lens: '35mm · f/2.8',
          meta: '35mm · On-Device 2B Embedding',
          keywords: 'sunset golden hour sea ocean water warm horizon calm minimal',
          baseScore: '0.95',
        },
        {
          id: 'ps-02',
          src: '/showcase/ps-02.webp',
          title: 'Coffee Receipt',
          date: 'Oct 18',
          lens: '35mm · f/2.0',
          meta: '35mm · Vision OCR + 2B Embedding',
          keywords: 'coffee receipt shanghai roasters flat white croissant total 48 ocr text paper',
          ocrBox: { label: 'TOTAL ¥48.00', x0: 0.37, y0: 0.56, x1: 0.65, y1: 0.69 },
          baseScore: '0.97',
        },
        {
          id: 'ps-03',
          src: '/showcase/ps-03.webp',
          title: 'Rainy Crosswalk',
          date: 'Oct 24',
          lens: '35mm · f/1.4',
          meta: 'MOV 0:14 · On-Device Video Embedding',
          keywords: 'rain night neon crosswalk street wet reflection city video mov',
          isVideo: true,
          duration: '0:14',
          baseScore: '0.95',
        },
        {
          id: 'ps-04',
          src: '/showcase/ps-04.webp',
          title: 'Sunlit Desk',
          date: 'Nov 02',
          lens: '28mm · f/2.0',
          meta: '28mm · On-Device 2B Embedding',
          keywords: 'sunlit desk espresso coffee notebook blinds shadow warm afternoon golden hour',
          baseScore: '0.91',
        },
        {
          id: 'ps-05',
          src: '/showcase/ps-05.webp',
          title: 'Departure Board',
          date: 'Nov 09',
          lens: '50mm · f/2.8',
          meta: '50mm · Vision OCR + 2B Embedding',
          keywords: 'airport gate b14 shanghai pvg departure sign concrete ocr text',
          ocrBox: { label: 'GATE B14', x0: 0.22, y0: 0.46, x1: 0.78, y1: 0.64 },
          baseScore: '0.94',
        },
        {
          id: 'ps-06',
          src: '/showcase/ps-06.webp',
          title: 'Coastal Fog',
          date: 'Nov 14',
          lens: '50mm · f/4.0',
          meta: '50mm · On-Device 2B Embedding',
          keywords: 'coastal fog mist pier concrete sea calm minimal monochrome gray',
          baseScore: '0.96',
        },
        {
          id: 'ps-07',
          src: '/showcase/ps-07.webp',
          title: 'Subway Tunnel',
          date: 'Nov 19',
          lens: '35mm · f/1.4',
          meta: 'MOV 0:08 · On-Device Video Embedding',
          keywords: 'subway metro tunnel window night light trails transit video mov',
          isVideo: true,
          duration: '0:08',
          baseScore: '0.88',
        },
        {
          id: 'ps-08',
          src: '/showcase/ps-08.webp',
          title: 'Bookshop Glow',
          date: 'Nov 23',
          lens: '35mm · f/2.0',
          meta: '35mm · Vision OCR + 2B Embedding',
          keywords: 'bookshop bookstore window design books warm light evening golden ocr text',
          ocrBox: { label: 'DESIGN', x0: 0.2, y0: 0.62, x1: 0.39, y1: 0.73 },
          baseScore: '0.86',
        },
        {
          id: 'ps-09',
          src: '/showcase/ps-09.webp',
          title: 'Gallery Skylight',
          date: 'Nov 29',
          lens: '35mm · f/2.8',
          meta: '35mm · On-Device 2B Embedding',
          keywords: 'gallery museum skylight concrete bench shadow warm light minimal architecture',
          baseScore: '0.89',
        },
        {
          id: 'ps-10',
          src: '/showcase/ps-10.webp',
          title: 'Monograph Study',
          date: 'Dec 04',
          lens: '35mm · f/2.0',
          meta: '35mm · Vision OCR + 2B Embedding',
          keywords: 'monograph book paperback glasses linen napkin wooden table sunlight ocr text',
          ocrBox: { label: 'MONOGRAPH', x0: 0.29, y0: 0.34, x1: 0.5, y1: 0.43 },
          baseScore: '0.91',
        },
        {
          id: 'ps-11',
          src: '/showcase/ps-11.webp',
          title: 'Rainy Train Window',
          date: 'Dec 09',
          lens: '35mm · f/1.4',
          meta: 'MOV 0:11 · On-Device Video Embedding',
          keywords: 'rain droplets train window night bokeh neon city evening transit video mov',
          isVideo: true,
          duration: '0:11',
          baseScore: '0.92',
        },
        {
          id: 'ps-12',
          src: '/showcase/ps-12.webp',
          title: 'Winter Pine Mist',
          date: 'Dec 15',
          lens: '50mm · f/4.0',
          meta: '50mm · On-Device 2B Embedding',
          keywords: 'winter snow pine trees hills mist fog morning serene calm minimal landscape',
          baseScore: '0.93',
        },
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
      hint: 'Click dog-ear corner or stack to flip sample issues',
      liveTag: 'ISSUE № 078 · SAMPLE',
      mastheadTitle: 'THE DAILY BRIEF',
      editionLabel: 'SHANGHAI · 90S DISPATCH',
      pulseLabel: '7-DAY SIGNAL',
      sealLabel: 'COMMIT-PINNED · PRIMARY SOURCES',
      fallbackDate: '2026-12-21',
      fallbackTitle: 'Open-Weights Model Ships On-Device Distillation, WebGPU Compute Hits Baseline',
      fallbackBullets: [
        'Open-weights model ships with on-device distillation recipe for 4-bit laptop inference.',
        'WebGPU compute shaders reach baseline across desktop browsers with faster pipeline warmup.',
        'Pinned lockfiles and signed build manifests become standard across CLI package taps.',
      ],
      archive2Issue: 'ISSUE № 077',
      archive2Date: '2026-12-20',
      archive2Title: 'Local-First SQLite Engines & Zero-Dependency Collectors',
      archive3Issue: 'ISSUE № 076',
      archive3Date: '2026-12-19',
      archive3Title: 'Browser Physics Sandboxes & Spec-Driven Agent Harnesses',
      sampleIssues: [
        {
          issue: 'ISSUE № 078 · SAMPLE',
          date: '2026-12-21',
          title: 'Open-Weights Model Ships On-Device Distillation, WebGPU Compute Hits Baseline',
          summary:
            'A 7B distilled checkpoint runs at 68 tok/s on laptop GPUs, alongside baseline WebGPU compute and signed CLI taps.',
          url: 'https://brief.popcornnn.xyz/',
          dispatches: [
            {
              kicker: 'On-Device Distillation',
              summary: 'Open-weights model ships with an on-device distillation recipe for 4-bit laptop inference.',
              detailTitle: '4-bit checkpoint memory footprint',
              detailBody:
                'Quantized weights and evaluation scripts ship in the same repository so developers can reproduce 68 tok/s local decoding inside 5.2 GB of unified memory without cloud APIs.',
              sourceLabel: 'brief.popcornnn.xyz',
              sourceUrl: 'https://brief.popcornnn.xyz/',
            },
            {
              kicker: 'Browser Compute',
              summary: 'WebGPU compute shaders reach baseline across desktop engines with lower warmup overhead.',
              detailTitle: 'Predictable local shader caching',
              detailBody:
                'Persistent pipeline caches cut cold-start latency for interactive 3D viewports and client-side embedding search without native plugins.',
              sourceLabel: 'brief.popcornnn.xyz',
              sourceUrl: 'https://brief.popcornnn.xyz/',
            },
            {
              kicker: 'Release Hygiene',
              summary: 'Commit-pinned lockfiles and signed build manifests roll out across developer CLI taps.',
              detailTitle: 'Auditable binary provenance',
              detailBody:
                'Deterministic archives let maintainers verify published bottles against their exact source commits before updating local installs.',
              sourceLabel: 'brief.popcornnn.xyz',
              sourceUrl: 'https://brief.popcornnn.xyz/',
            },
          ],
        },
        {
          issue: 'ISSUE № 077 · SAMPLE',
          date: '2026-12-20',
          title: 'Local-First SQLite Engines & Zero-Dependency Collectors',
          summary:
            'WAL-mode SQLite paired with FTS5 full-text indexes replaces heavy background services for personal knowledge tools.',
          url: 'https://brief.popcornnn.xyz/',
          dispatches: [
            {
              kicker: 'Embedded Search',
              summary: 'FTS5 trigram indexes keep sub-20ms queries inside a single local database file.',
              detailTitle: 'Single-file retrieval speed',
              detailBody:
                'Combining WAL journaling with memory-mapped reads avoids daemon overhead while scaling cleanly past half a million indexed notes.',
              sourceLabel: 'brief.popcornnn.xyz',
              sourceUrl: 'https://brief.popcornnn.xyz/',
            },
            {
              kicker: 'Zero-Daemon CLIs',
              summary: 'On-demand socket inspection cuts idle memory to zero for local dev port mappers.',
              detailTitle: 'Read-only system telemetry',
              detailBody:
                'Direct OS table queries resolve active localhost listeners to repository roots in milliseconds without root privileges.',
              sourceLabel: 'brief.popcornnn.xyz',
              sourceUrl: 'https://brief.popcornnn.xyz/',
            },
            {
              kicker: 'Offline Archives',
              summary: 'Self-contained Markdown bundles with hashed local assets prevent link rot.',
              detailTitle: 'Byte-verified media snapshots',
              detailBody:
                'Checking downloaded images and audio streams at capture time guarantees archived notes render cleanly years later offline.',
              sourceLabel: 'brief.popcornnn.xyz',
              sourceUrl: 'https://brief.popcornnn.xyz/',
            },
          ],
        },
        {
          issue: 'ISSUE № 076 · SAMPLE',
          date: '2026-12-19',
          title: 'Browser Physics Sandboxes & Spec-Driven Agent Harnesses',
          summary:
            'Deterministic browser checks and declarative invariant specs turn visual QA into repeatable automated gates.',
          url: 'https://brief.popcornnn.xyz/',
          dispatches: [
            {
              kicker: 'Deterministic Harnesses',
              summary: 'Deep-state URL params and frozen animation clocks make WebGL plates repeatable in CI.',
              detailTitle: 'Zero-flake visual verification',
              detailBody:
                'Freezing rAF clocks and CSS transitions lets headless browsers catch text clipping, control overlap, and lost WebGL contexts automatically.',
              sourceLabel: 'brief.popcornnn.xyz',
              sourceUrl: 'https://brief.popcornnn.xyz/',
            },
            {
              kicker: 'Invariant Specs',
              summary: 'Declarative YAML contracts keep rebuildable UI surfaces aligned with runtime guarantees.',
              detailTitle: 'Executable specification packs',
              detailBody:
                'Pairing concise behavioral invariants with automated evaluators lets agents rebuild surfaces without drifting from core constraints.',
              sourceLabel: 'brief.popcornnn.xyz',
              sourceUrl: 'https://brief.popcornnn.xyz/',
            },
            {
              kicker: 'Tactile Micro-Motion',
              summary: 'Spring-damped controls with reduced-motion fallbacks preserve clarity on every screen.',
              detailTitle: 'Physics without layout jitter',
              detailBody:
                'Compositor-only transforms and strict scroll containment keep interactive hardware previews responsive across desktop and mobile.',
              sourceLabel: 'brief.popcornnn.xyz',
              sourceUrl: 'https://brief.popcornnn.xyz/',
            },
          ],
        },
      ],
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
          id: 'video-markup',
          name: 'Video Markup',
          gloss: 'T3 Code enhancement plugin for direct in-player video circling and live draft sync',
          href: 'https://github.com/Popcornnnnnnnn/video-markup',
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
      collab: {
        label: 'Collab',
        note: 'A short note',
        href: '/collab/',
      },
      email: {
        label: 'Email',
        user: 'wmax43906',
        domain: 'gmail.com',
        copyHint: 'Copy',
        copiedHint: 'Copied',
      },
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
      { id: 'photo-search', label: 'Photo Search', caption: 'Apple Photos album wall & OCR viewer', href: 'https://github.com/Popcornnnnnnnn/photo-search' },
      { id: 'wordtail', label: 'WordTail', caption: '3D MacBook Pro & live ghost text', href: 'https://github.com/Popcornnnnnnnn/word-tail' },
      { id: 'porttools', label: 'Port Tools', caption: 'Live macOS desktop & menu bar popover', href: 'https://port-tools.popcornnn.xyz/' },
      { id: 'watchpost', label: 'Watchpost', caption: 'Frosted glass quiet gate & approval bolt', href: 'https://watchpost.popcornnn.xyz/' },
      { id: 'brief', label: 'Daily Brief', caption: 'Live archival Swiss broadsheet', href: 'https://brief.popcornnn.xyz/' },
      { id: 'toolbench', label: 'Toolbench', caption: 'Interactive specimen drawer & Homebrew tap', href: 'https://github.com/Popcornnnnnnnn' },
      { id: 'contact', label: 'Contact', caption: 'Collab · Email · GitHub · X · WeChat', href: '/collab/' },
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
      collabBtn: '合作',
      collabHref: '/zh/collab/',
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
      featured: { label: '偷瞄 Peek · 在 Mac 菜单栏预览飞书消息', href: 'https://peek.popcornnn.xyz/' },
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
      href: 'https://github.com/Popcornnnnnnnn/photo-search',
    },
    photoAlbum: {
      locale: 'zh',
      albumTitle: '所有照片',
      albumSubtitle: '12 项 · 纯端侧',
      placeholder: '搜索记忆中的画面、场景或图内文字…',
      engineBadge: '端侧 2B 向量 · VISION OCR',
      cosineLabel: '相似度',
      indexedLabel: '端侧 2B 向量',
      ocrPrefix: 'OCR',
      videoPrefix: '关键帧已索引',
      closeLabel: '关闭预览',
      clearLabel: '清除搜索',
      hitUnit: '项命中',
      noHitsLabel: '0 项命中',
      scopes: [
        { id: 'all', label: '全部', query: '', latency: '12 项 · 本地', matches: [] },
        {
          id: 'golden',
          label: '日落暖光',
          query: '水面日落余晖或午后书桌光影',
          latency: '14 ms · 命中 4 项',
          matches: [
            { index: 0, score: '0.95', path: 'VISUAL' },
            { index: 3, score: '0.91', path: 'VISUAL' },
            { index: 8, score: '0.87', path: 'VISUAL' },
            { index: 7, score: '0.84', path: 'HYBRID' },
          ],
        },
        {
          id: 'ocr',
          label: '图内文字',
          query: '小票金额、登机口或书封文字',
          latency: '6 ms · 命中 4 项',
          matches: [
            { index: 1, score: '0.97', path: 'OCR' },
            { index: 4, score: '0.94', path: 'OCR' },
            { index: 9, score: '0.91', path: 'OCR' },
            { index: 7, score: '0.86', path: 'OCR' },
          ],
        },
        {
          id: 'night',
          label: '夜色视频',
          query: '雨夜霓虹倒影与夜间列车光轨',
          latency: '19 ms · 命中 3 项',
          matches: [
            { index: 2, score: '0.95', path: 'VIDEO' },
            { index: 10, score: '0.92', path: 'VIDEO' },
            { index: 6, score: '0.88', path: 'VIDEO' },
          ],
        },
        {
          id: 'minimal',
          label: '极简留白',
          query: '海岸薄雾、雪松晨雾与美术馆静谧',
          latency: '11 ms · 命中 4 项',
          matches: [
            { index: 5, score: '0.96', path: 'VISUAL' },
            { index: 11, score: '0.93', path: 'VISUAL' },
            { index: 8, score: '0.89', path: 'VISUAL' },
            { index: 0, score: '0.82', path: 'HYBRID' },
          ],
        },
      ],
      frames: [
        {
          id: 'ps-01',
          src: '/showcase/ps-01.webp',
          title: '海面日落',
          date: '10月12日',
          lens: '35mm · f/2.8',
          meta: '35mm · 端侧 2B 向量检索',
          keywords: '日落 海面 余晖 暖光 sunset golden sea',
          baseScore: '0.95',
        },
        {
          id: 'ps-02',
          src: '/showcase/ps-02.webp',
          title: '咖啡小票',
          date: '10月18日',
          lens: '35mm · f/2.0',
          meta: '35mm · Vision OCR + 2B 向量',
          keywords: '咖啡 小票 票据 金额 48 receipt coffee ocr 文字',
          ocrBox: { label: 'TOTAL ¥48.00', x0: 0.37, y0: 0.56, x1: 0.65, y1: 0.69 },
          baseScore: '0.97',
        },
        {
          id: 'ps-03',
          src: '/showcase/ps-03.webp',
          title: '雨夜斑马线',
          date: '10月24日',
          lens: '35mm · f/1.4',
          meta: 'MOV 0:14 · 端侧视频向量',
          keywords: '雨夜 斑马线 霓虹 倒影 视频 rain night neon video',
          isVideo: true,
          duration: '0:14',
          baseScore: '0.95',
        },
        {
          id: 'ps-04',
          src: '/showcase/ps-04.webp',
          title: '午后书桌',
          date: '11月02日',
          lens: '28mm · f/2.0',
          meta: '28mm · 端侧 2B 向量检索',
          keywords: '午后 书桌 咖啡 笔记本 百叶窗 暖光 desk coffee sunlit',
          baseScore: '0.91',
        },
        {
          id: 'ps-05',
          src: '/showcase/ps-05.webp',
          title: '机场出发牌',
          date: '11月09日',
          lens: '50mm · f/2.8',
          meta: '50mm · Vision OCR + 2B 向量',
          keywords: '机场 登机口 出发牌 gate b14 pvg ocr 文字',
          ocrBox: { label: 'GATE B14', x0: 0.22, y0: 0.46, x1: 0.78, y1: 0.64 },
          baseScore: '0.94',
        },
        {
          id: 'ps-06',
          src: '/showcase/ps-06.webp',
          title: '海岸晨雾',
          date: '11月14日',
          lens: '50mm · f/4.0',
          meta: '50mm · 端侧 2B 向量检索',
          keywords: '海岸 晨雾 薄雾 栈桥 极简 fog coast minimal',
          baseScore: '0.96',
        },
        {
          id: 'ps-07',
          src: '/showcase/ps-07.webp',
          title: '地铁光轨',
          date: '11月19日',
          lens: '35mm · f/1.4',
          meta: 'MOV 0:08 · 端侧视频向量',
          keywords: '地铁 隧道 光轨 车窗 夜景 视频 subway tunnel video',
          isVideo: true,
          duration: '0:08',
          baseScore: '0.88',
        },
        {
          id: 'ps-08',
          src: '/showcase/ps-08.webp',
          title: '书店橱窗',
          date: '11月23日',
          lens: '35mm · f/2.0',
          meta: '35mm · Vision OCR + 2B 向量',
          keywords: '书店 橱窗 暖光 design 书籍 ocr 文字',
          ocrBox: { label: 'DESIGN', x0: 0.2, y0: 0.62, x1: 0.39, y1: 0.73 },
          baseScore: '0.86',
        },
        {
          id: 'ps-09',
          src: '/showcase/ps-09.webp',
          title: '美术馆天光',
          date: '11月29日',
          lens: '35mm · f/2.8',
          meta: '35mm · 端侧 2B 向量检索',
          keywords: '美术馆 天光 混凝土 长椅 光影 极简 gallery skylight minimal',
          baseScore: '0.89',
        },
        {
          id: 'ps-10',
          src: '/showcase/ps-10.webp',
          title: '专著静物',
          date: '12月04日',
          lens: '35mm · f/2.0',
          meta: '35mm · Vision OCR + 2B 向量',
          keywords: '专著 书籍 眼镜 餐巾 木桌 阳光 monograph book ocr 文字',
          ocrBox: { label: 'MONOGRAPH', x0: 0.29, y0: 0.34, x1: 0.5, y1: 0.43 },
          baseScore: '0.91',
        },
        {
          id: 'ps-11',
          src: '/showcase/ps-11.webp',
          title: '夜雨车窗',
          date: '12月09日',
          lens: '35mm · f/1.4',
          meta: 'MOV 0:11 · 端侧视频向量',
          keywords: '夜雨 车窗 雨滴 列车 霓虹 夜景 视频 rain train window video',
          isVideo: true,
          duration: '0:11',
          baseScore: '0.92',
        },
        {
          id: 'ps-12',
          src: '/showcase/ps-12.webp',
          title: '雪松晨雾',
          date: '12月15日',
          lens: '50mm · f/4.0',
          meta: '50mm · 端侧 2B 向量检索',
          keywords: '冬日 雪松 晨雾 雪山 极简 winter snow pine mist minimal',
          baseScore: '0.93',
        },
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
          id: 'video-markup',
          name: 'Video Markup',
          gloss: 'T3 Code 视频圈画增强插件：边看边圈、真全屏与实时入草稿',
          href: 'https://github.com/Popcornnnnnnnn/video-markup',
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
      collab: {
        label: '合作',
        note: '一页说明',
        href: '/zh/collab/',
      },
      email: {
        label: '邮箱',
        user: 'wmax43906',
        domain: 'gmail.com',
        copyHint: '复制',
        copiedHint: '已复制',
      },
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
      { id: 'photo-search', label: 'Photo Search', caption: 'Apple 照片相册墙与 OCR 预览', href: 'https://github.com/Popcornnnnnnnn/photo-search' },
      { id: 'wordtail', label: 'WordTail', caption: '3D MacBook Pro 与实时行内补全', href: 'https://github.com/Popcornnnnnnnn/word-tail' },
      { id: 'porttools', label: 'Port Tools', caption: '真实 macOS 桌面与菜单栏浮窗', href: 'https://port-tools.popcornnn.xyz/' },
      { id: 'watchpost', label: 'Watchpost', caption: '磨砂玻璃静默闸门与机械插销', href: 'https://watchpost.popcornnn.xyz/' },
      { id: 'brief', label: 'Daily Brief', caption: '每日一手瑞士报刊与翻页折角', href: 'https://brief.popcornnn.xyz/' },
      { id: 'toolbench', label: '工具台', caption: '交互标本抽屉与 Homebrew 分发', href: 'https://github.com/Popcornnnnnnnn' },
      { id: 'contact', label: '联系与关注', caption: '合作 · 邮箱 · GitHub · X · 公众号', href: '/zh/collab/' },
    ],
  },
};

export function getGalleryContent(locale: Locale): GalleryContent {
  return GALLERY_CONTENT[locale];
}
