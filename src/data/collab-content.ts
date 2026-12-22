import type { Locale } from './gallery-content';

export interface CollabNoteSection {
  heading: string;
  paragraphs: string[];
  works?: { label: string; note: string; href: string }[];
  fit?: { label: string; text: string }[];
}

export interface CollabContent {
  locale: Locale;
  htmlLang: string;
  otherLocale: Locale;
  otherLocalePath: string;
  otherLocaleLabel: string;
  homePath: string;
  canonicalPath: string;
  meta: {
    title: string;
    description: string;
  };
  chrome: {
    studioName: string;
    backToGallery: string;
  };
  header: {
    kicker: string;
    location: string;
    /** The `em` part is set in Fraunces italic. */
    title: { text: string; em?: boolean }[];
    subtitle: string;
  };
  sections: CollabNoteSection[];
  contact: {
    heading: string;
    emailUser: string;
    emailDomain: string;
    copyLabel: string;
    copiedLabel: string;
    mailLabel: string;
    promptTitle: string;
    prompts: string[];
  };
  footer: {
    backLabel: string;
    year: string;
    city: string;
  };
}

export const COLLAB_CONTENT: Record<Locale, CollabContent> = {
  en: {
    locale: 'en',
    htmlLang: 'en',
    otherLocale: 'zh',
    otherLocalePath: '/zh/collab/',
    otherLocaleLabel: 'ZH',
    homePath: '/',
    canonicalPath: '/collab/',
    meta: {
      title: 'Collab — Popcornnn',
      description:
        'An independent engineer in Shanghai, looking for one or two real problems to work on. No paid clients yet. Start with an email.',
    },
    chrome: {
      studioName: 'popcornnn',
      backToGallery: 'Gallery',
    },
    header: {
      kicker: 'Collab · 2026',
      location: 'Shanghai · UTC+8',
      title: [
        { text: 'Looking for one or two ' },
        { text: 'real problems', em: true },
        { text: ' to work on.' },
      ],
      subtitle:
        'I’m an independent engineer in Shanghai. So far I’ve mostly built tools for myself. Now I’d like to work on someone else’s problem, starting small.',
    },
    sections: [
      {
        heading: 'What I’ve made',
        paragraphs: ['Mostly things I wanted to use myself. A few of them:'],
        works: [
          { label: 'Watchpost', note: 'Hands group messages to an agent, asks me when unsure', href: '/?plate=watchpost' },
          { label: 'WeChat MCP', note: 'Lets an agent search local WeChat history', href: '/?plate=wechat-mcp' },
          { label: 'WordTail', note: 'Inline word completion for macOS, no LLM', href: '/?plate=wordtail' },
          { label: 'Daily Brief', note: 'A page of technical news every morning', href: '/?plate=brief' },
          { label: 'Port Tools', note: 'Shows which project is using which port', href: '/?plate=porttools' },
        ],
      },
      {
        heading: 'No clients yet',
        paragraphs: [
          'I haven’t done paid client work, so I have no case studies to show you. What you can look at is the tools above.',
          'I’d like to start with one or two people. Maybe you have a repetitive job that off-the-shelf software never quite fits. Or you know an industry well, already have customers, and need someone to write the code.',
        ],
      },
      {
        heading: 'How it would start',
        paragraphs: [
          'Email me the problem. If I think I can do it, I’ll build a small working prototype on anonymized sample data. If that turns out to be useful, we talk about price or a revenue share. If I can’t help, I’ll say so.',
        ],
        fit: [
          {
            label: 'Good fit',
            text: 'Messy documents and spreadsheets, internal tools that keep data local, message or ops work where a person signs off, scripts that keep breaking.',
          },
          {
            label: 'Not for me',
            text: 'Bulk messaging, equity-only ideas without a concrete problem, AI strategy consulting.',
          },
        ],
      },
    ],
    contact: {
      heading: 'Write to me',
      emailUser: 'wmax43906',
      emailDomain: 'gmail.com',
      copyLabel: 'Copy',
      copiedLabel: 'Copied',
      mailLabel: 'Write',
      promptTitle: 'No formalities needed. It helps to mention:',
      prompts: [
        'What the job is, and the worst step in it',
        'Who does it now, and tools you’ve tried',
        'Any anonymized sample data to try it on',
      ],
    },
    footer: {
      backLabel: '← Back to the gallery',
      year: '2026',
      city: 'Shanghai',
    },
  },
  zh: {
    locale: 'zh',
    htmlLang: 'zh-CN',
    otherLocale: 'en',
    otherLocalePath: '/collab/',
    otherLocaleLabel: 'EN',
    homePath: '/zh/',
    canonicalPath: '/zh/collab/',
    meta: {
      title: '合作 — Popcornnn',
      description: '我在上海，一个人写软件，想找一两个真实的问题做做看。目前还没有商业客户，有具体的事可以直接发邮件。',
    },
    chrome: {
      studioName: 'popcornnn',
      backToGallery: '返回展厅',
    },
    header: {
      kicker: '合作 · 2026',
      location: '上海 · UTC+8',
      title: [{ text: '想找一两个真实的问题，' }, { text: '一起做做看。' }],
      subtitle:
        '我在上海，一个人写软件。之前做的基本都是自己要用的工具，现在想试试帮别人解决具体的问题，先从小的开始。',
    },
    sections: [
      {
        heading: '做过什么',
        paragraphs: ['基本都是自己有需要才写的，比方说：'],
        works: [
          { label: 'Watchpost', note: '把群消息转给 agent 处理，拿不准的再来问我', href: '/zh/?plate=watchpost' },
          { label: 'WeChat MCP', note: '让 agent 能查我本地的微信记录', href: '/zh/?plate=wechat-mcp' },
          { label: 'WordTail', note: 'macOS 上打字时的行内补全，不用大模型', href: '/zh/?plate=wordtail' },
          { label: 'Daily Brief', note: '每天早上把技术新闻排成一页报纸', href: '/zh/?plate=brief' },
          { label: 'Port Tools', note: '看本机哪个端口是哪个项目在用', href: '/zh/?plate=porttools' },
        ],
      },
      {
        heading: '还没有客户',
        paragraphs: [
          '我还没接过付费的商业项目，所以没有客户案例，能看的就是上面这些工具。',
          '想先找一两个人试试。可能你手上有件重复又琐碎的事，现成的软件总是差一点；也可能你熟悉某个行业，已经有客户了，但是缺一个写代码的人。',
        ],
      },
      {
        heading: '怎么开始',
        paragraphs: [
          '先发邮件说说是什么事。我觉得能做的话，就拿一小份脱敏数据做个能跑的原型，确实有用再谈价格或者分成。做不了我也会直接说。',
        ],
        fit: [
          {
            label: '适合',
            text: '整理格式乱的文档和表格，数据留在本地的内部小工具，需要人最后确认的消息或业务处理，还有老是出问题、想改到能长期用的脚本。',
          },
          {
            label: '不接',
            text: '群发和营销骚扰，只谈股权、没有具体问题的项目，AI 战略咨询。',
          },
        ],
      },
    ],
    contact: {
      heading: '写信给我',
      emailUser: 'wmax43906',
      emailDomain: 'gmail.com',
      copyLabel: '复制',
      copiedLabel: '已复制',
      mailLabel: '发邮件',
      promptTitle: '不用客套，直接说事就好。最好能提到：',
      prompts: [
        '具体是什么事，哪一步最麻烦',
        '现在是谁在做、怎么做，试过哪些工具',
        '有没有脱敏的样本数据可以先试',
      ],
    },
    footer: {
      backLabel: '← 返回展厅',
      year: '2026',
      city: '上海',
    },
  },
};

export function getCollabContent(locale: Locale): CollabContent {
  return COLLAB_CONTENT[locale];
}
