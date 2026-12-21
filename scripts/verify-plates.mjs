#!/usr/bin/env node
/**
 * Automated headless Chrome for Testing verifier for popcornnn-site.
 * Drives Chrome via native Node WebSocket + CDP (zero extra npm dependencies).
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const DEFAULT_CHROME_BIN =
  process.env.CHROME_BIN ||
  '/Applications/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';

const LANGS = [
  { id: 'en', path: '/' },
  { id: 'zh', path: '/zh/' },
];

const VIEWPORTS = [
  { id: 'desktop', width: 1440, height: 900, deviceScaleFactor: 1, mobile: false },
  { id: 'mobile', width: 390, height: 844, deviceScaleFactor: 2, mobile: true },
];

function parseArgs(argv) {
  const args = {
    baseUrl: '',
    outDir: '',
    chromeBin: DEFAULT_CHROME_BIN,
    langs: null,
    viewports: null,
    plates: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--base-url') args.baseUrl = argv[++i] || '';
    else if (a === '--out-dir') args.outDir = argv[++i] || '';
    else if (a === '--chrome') args.chromeBin = argv[++i] || DEFAULT_CHROME_BIN;
    else if (a === '--langs') args.langs = (argv[++i] || '').split(',').filter(Boolean);
    else if (a === '--viewports') args.viewports = (argv[++i] || '').split(',').filter(Boolean);
    else if (a === '--plates') args.plates = (argv[++i] || '').split(',').filter(Boolean);
    else if (a === '--help' || a === '-h') {
      console.log(
        'Usage: node scripts/verify-plates.mjs --base-url http://127.0.0.1:PORT --out-dir /tmp/... [--langs en,zh] [--viewports desktop,mobile] [--plates 01,02]',
      );
      process.exit(0);
    }
  }
  if (!args.baseUrl) {
    throw new Error('Missing required --base-url argument');
  }
  if (!args.outDir) {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    args.outDir = `/tmp/popcornnn-site-verify/${stamp}`;
  }
  args.baseUrl = args.baseUrl.replace(/\/$/, '');
  return args;
}

class CDPClient {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    this.closed = false;

    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(String(event.data));
      if (msg.id) {
        const entry = this.pending.get(msg.id);
        if (entry) {
          clearTimeout(entry.timer);
          this.pending.delete(msg.id);
          if (msg.error) {
            entry.reject(new Error(`CDP ${entry.method}: ${msg.error.message} (${msg.error.code})`));
          } else {
            entry.resolve(msg.result);
          }
        }
        return;
      }
      if (msg.method) {
        const set = this.listeners.get(msg.method);
        if (set) {
          for (const fn of set) {
            try {
              fn(msg.params || {}, msg.sessionId || null);
            } catch {
              /* isolate listener errors */
            }
          }
        }
      }
    });

    ws.addEventListener('close', () => {
      this.closed = true;
      for (const [, entry] of this.pending) {
        clearTimeout(entry.timer);
        entry.reject(new Error(`CDP WebSocket closed while awaiting ${entry.method}`));
      }
      this.pending.clear();
    });
  }

  send(method, params = {}, sessionId = null, timeoutMs = 30000) {
    if (this.closed) {
      return Promise.reject(new Error(`CDP WebSocket already closed (${method})`));
    }
    const id = this.nextId++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP timeout after ${timeoutMs}ms: ${method}`));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer, method });
      this.ws.send(JSON.stringify(payload));
    });
  }

  on(method, fn) {
    let set = this.listeners.get(method);
    if (!set) {
      set = new Set();
      this.listeners.set(method, set);
    }
    set.add(fn);
    return () => set.delete(fn);
  }

  close() {
    if (!this.closed) {
      this.closed = true;
      try {
        this.ws.close();
      } catch {
        /* ignore */
      }
    }
  }
}

async function launchChrome(chromeBin, profileDir) {
  await fs.access(chromeBin);
  await fs.mkdir(profileDir, { recursive: true });

  const chromeArgs = [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profileDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--disable-component-update',
    '--disable-default-apps',
    '--disable-extensions',
    '--disable-sync',
    '--disable-popup-blocking',
    '--disable-prompt-on-repost',
    '--metrics-recording-only',
    '--mute-audio',
    '--hide-scrollbars',
    '--window-size=1440,900',
    'about:blank',
  ];

  const child = spawn(chromeBin, chromeArgs, {
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let stderrBuf = '';
  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Timed out waiting for Chrome DevTools endpoint.\nStderr:\n${stderrBuf}`));
    }, 15000);

    child.stderr.on('data', (chunk) => {
      stderrBuf += chunk.toString('utf8');
      const m = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });

    child.once('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });

    child.once('exit', (code, signal) => {
      clearTimeout(timer);
      reject(
        new Error(
          `Chrome exited prematurely (code=${code}, signal=${signal}).\nStderr:\n${stderrBuf}`,
        ),
      );
    });
  });

  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Timed out connecting to Chrome CDP WS')), 10000);
    ws.addEventListener('open', () => {
      clearTimeout(timer);
      resolve();
    });
    ws.addEventListener('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });

  const cdp = new CDPClient(ws);

  const shutdown = async () => {
    cdp.close();
    if (!child.killed && child.exitCode === null) {
      child.kill('SIGTERM');
      await new Promise((resolve) => {
        const t = setTimeout(() => {
          try {
            child.kill('SIGKILL');
          } catch {
            /* ignore */
          }
          resolve();
        }, 3000);
        child.once('exit', () => {
          clearTimeout(t);
          resolve();
        });
      });
    }
  };

  return { cdp, child, shutdown };
}

function formatRemoteObject(arg) {
  if (!arg) return '';
  if (typeof arg.value !== 'undefined') return String(arg.value);
  if (arg.description) return String(arg.description);
  return arg.type || '';
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

async function waitForLoadEvent(cdp, sessionId, navigateFn, timeoutMs = 20000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      off();
      reject(new Error(`Timed out waiting for Page.loadEventFired after ${timeoutMs}ms`));
    }, timeoutMs);

    const off = cdp.on('Page.loadEventFired', (_params, sid) => {
      if (sid !== sessionId) return;
      clearTimeout(timer);
      off();
      resolve();
    });

    Promise.resolve(navigateFn()).catch((err) => {
      clearTimeout(timer);
      off();
      reject(err);
    });
  });
}

async function evalInPage(cdp, sessionId, expression, timeoutMs = 20000) {
  const res = await cdp.send(
    'Runtime.evaluate',
    {
      expression,
      awaitPromise: true,
      returnByValue: true,
    },
    sessionId,
    timeoutMs,
  );
  if (res.exceptionDetails) {
    const msg =
      res.exceptionDetails.exception?.description ||
      res.exceptionDetails.text ||
      'Evaluation error';
    throw new Error(msg);
  }
  return res.result?.value;
}

async function discoverPlates(cdp, sessionId, url) {
  await waitForLoadEvent(cdp, sessionId, () =>
    cdp.send('Page.navigate', { url }, sessionId),
  );
  const plates = await evalInPage(
    cdp,
    sessionId,
    `(() => {
      return Array.from(document.querySelectorAll('[data-plate-index]')).map((el) => ({
        index: Number(el.getAttribute('data-plate-index')),
        num: String(Number(el.getAttribute('data-plate-index')) + 1).padStart(2, '0'),
        id: el.getAttribute('data-plate-id') || ('plate-' + el.getAttribute('data-plate-index')),
        title: el.querySelector('.plate-plaque__title')?.textContent?.trim() || '',
        has3D: Boolean(el.querySelector('[data-phone3d-plate], [data-earprint-plate], [data-wordtail-plate]')),
      }));
    })()`,
  );
  if (!Array.isArray(plates) || plates.length === 0) {
    throw new Error(`No plates discovered at ${url}`);
  }
  return plates;
}

async function verifySinglePlate(cdp, sessionId, { baseUrl, baseOrigin, lang, viewport, plate, outDir }) {
  const startedAt = Date.now();
  const targetUrl = `${baseUrl}${lang.path}?plate=${plate.num}&freeze=1`;

  // Navigate to about:blank first so previous WebGL contexts & pending fetches tear down cleanly
  await waitForLoadEvent(cdp, sessionId, () =>
    cdp.send('Page.navigate', { url: 'about:blank' }, sessionId),
  );

  const consoleErrors = [];
  const pageErrors = [];
  const browserLogErrors = [];
  const requests = new Map();

  const offConsole = cdp.on('Runtime.consoleAPICalled', (params, sid) => {
    if (sid !== sessionId) return;
    if (params.type === 'error' || params.type === 'assert') {
      const text = (params.args || []).map(formatRemoteObject).join(' ');
      consoleErrors.push({ type: params.type, text });
    }
  });

  const offException = cdp.on('Runtime.exceptionThrown', (params, sid) => {
    if (sid !== sessionId) return;
    const d = params.exceptionDetails || {};
    pageErrors.push({
      text: d.exception?.description || d.text || 'Uncaught exception',
      url: d.url || '',
      line: d.lineNumber ?? null,
    });
  });

  const offLog = cdp.on('Log.entryAdded', (params, sid) => {
    if (sid !== sessionId) return;
    const entry = params.entry;
    if (entry && entry.level === 'error') {
      browserLogErrors.push({
        source: entry.source,
        text: entry.text,
        url: entry.url || '',
      });
    }
  });

  const offReq = cdp.on('Network.requestWillBeSent', (params, sid) => {
    if (sid !== sessionId) return;
    const reqUrl = params.request?.url || '';
    if (!reqUrl || reqUrl.startsWith('data:') || reqUrl.startsWith('blob:') || reqUrl === 'about:blank') {
      return;
    }
    let sameOrigin = false;
    try {
      sameOrigin = new URL(reqUrl).origin === baseOrigin;
    } catch {
      sameOrigin = false;
    }
    requests.set(params.requestId, {
      url: reqUrl,
      resourceType: params.type || 'Other',
      sameOrigin,
      status: null,
      failed: false,
      canceled: false,
      errorText: null,
    });
  });

  const offRes = cdp.on('Network.responseReceived', (params, sid) => {
    if (sid !== sessionId) return;
    const rec = requests.get(params.requestId);
    if (rec) {
      rec.status = params.response?.status ?? null;
    }
  });

  const offFail = cdp.on('Network.loadingFailed', (params, sid) => {
    if (sid !== sessionId) return;
    const rec = requests.get(params.requestId);
    if (rec) {
      rec.failed = true;
      rec.canceled = Boolean(params.canceled);
      rec.errorText = params.errorText || 'Network failure';
    }
  });

  let metrics = null;
  let screenshotPath = null;
  let evalError = null;

  try {
    await waitForLoadEvent(cdp, sessionId, () =>
      cdp.send('Page.navigate', { url: targetUrl }, sessionId),
    );

    metrics = await evalInPage(
      cdp,
      sessionId,
      `(async () => {
        const idx = ${plate.index};
        const plateEl = document.querySelector('[data-plate-index="' + idx + '"]');
        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }

        const waitForCondition = async (fn, timeoutMs) => {
          const deadline = performance.now() + timeoutMs;
          while (performance.now() < deadline) {
            if (fn()) return true;
            await new Promise((r) => setTimeout(r, 40));
          }
          return fn();
        };

        const allThreeContainers = Array.from(
          document.querySelectorAll('[data-phone3d-plate], [data-earprint-plate], [data-wordtail-plate]'),
        );
        const visibleThreeContainers = allThreeContainers.filter((el) => {
          const r = el.getBoundingClientRect();
          if (r.width <= 0 || r.height <= 0) return false;
          const overlap = Math.min(r.right, window.innerWidth) - Math.max(r.left, 0);
          return overlap / r.width >= 0.05;
        });
        const threeContainer = plateEl
          ? plateEl.querySelector('[data-phone3d-plate], [data-earprint-plate], [data-wordtail-plate]')
          : null;
        const containersToWait = new Set(visibleThreeContainers);
        if (threeContainer) containersToWait.add(threeContainer);

        if (containersToWait.size > 0) {
          await waitForCondition(() => {
            return Array.from(containersToWait).every((c) => {
              const state = c.dataset.modelLoaded;
              const canvas = c.querySelector('canvas');
              return (state === 'true' || state === 'error') && canvas && canvas.width > 0 && canvas.height > 0;
            });
          }, 12000);
        }

        if (plateEl) {
          const imgs = Array.from(plateEl.querySelectorAll('img')).filter((img) => {
            const rawSrc = img.getAttribute('src');
            return rawSrc && rawSrc.trim().length > 0;
          });
          await waitForCondition(() => imgs.every((img) => img.complete), 8000);
        }

        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

        const scrollWidth = document.scrollingElement ? document.scrollingElement.scrollWidth : document.documentElement.scrollWidth;
        const innerWidth = window.innerWidth;
        const innerHeight = window.innerHeight;
        const counterText = document.querySelector('[data-plate-counter]')?.textContent?.trim() || '';
        const plateRect = plateEl ? plateEl.getBoundingClientRect() : null;
        const plateVisible = Boolean(
          plateRect &&
          plateRect.width > 0 &&
          plateRect.height > 0 &&
          plateRect.right > 0 &&
          plateRect.left < innerWidth &&
          plateRect.bottom > 0 &&
          plateRect.top < innerHeight
        );

        const brokenImages = plateEl
          ? Array.from(plateEl.querySelectorAll('img'))
              .filter((img) => {
                const rawSrc = img.getAttribute('src');
                if (!rawSrc || !rawSrc.trim()) return false;
                return !img.complete || img.naturalWidth === 0;
              })
              .map((img) => img.getAttribute('src'))
          : [];

        let webgl = null;
        if (threeContainer) {
          const canvas = threeContainer.querySelector('canvas');
          const gl = canvas ? (canvas.getContext('webgl2') || canvas.getContext('webgl')) : null;
          webgl = {
            modelLoaded: threeContainer.dataset.modelLoaded || 'pending',
            canvasWidth: canvas ? canvas.width : 0,
            canvasHeight: canvas ? canvas.height : 0,
            contextAlive: Boolean(gl && !gl.isContextLost()),
          };
        }

        return {
          scrollWidth,
          innerWidth,
          innerHeight,
          overflowX: scrollWidth > innerWidth,
          isFrozen: document.documentElement.classList.contains('verify-freeze'),
          counterText,
          plateVisible,
          plateRect: plateRect
            ? {
                left: Math.round(plateRect.left),
                right: Math.round(plateRect.right),
                width: Math.round(plateRect.width),
                height: Math.round(plateRect.height),
              }
            : null,
          brokenImages,
          webgl,
          webglLostEvents: Array.isArray(window.__verifyWebglLost) ? window.__verifyWebglLost : [],
        };
      })()`,
    );

    const shot = await cdp.send('Page.captureScreenshot', { format: 'png' }, sessionId);
    const platesDir = path.join(outDir, 'plates');
    await fs.mkdir(platesDir, { recursive: true });
    screenshotPath = path.join(
      platesDir,
      `${lang.id}-${viewport.id}-plate-${plate.num}-${plate.id}.png`,
    );
    await fs.writeFile(screenshotPath, Buffer.from(shot.data, 'base64'));
  } catch (err) {
    evalError = err instanceof Error ? err.message : String(err);
  } finally {
    offConsole();
    offException();
    offLog();
    offReq();
    offRes();
    offFail();
  }

  const allReqs = Array.from(requests.values());
  const sameOriginReqs = allReqs.filter((r) => r.sameOrigin);
  const sameOriginFailures = sameOriginReqs.filter(
    (r) => (r.failed && !r.canceled) || (r.status !== null && r.status >= 400),
  );
  const crossOriginFailures = allReqs.filter(
    (r) => !r.sameOrigin && ((r.failed && !r.canceled) || (r.status !== null && r.status >= 400)),
  );

  // Separate browser Log.entryAdded network errors for cross-origin URLs from same-origin/runtime errors
  const relevantLogErrors = browserLogErrors.filter((entry) => {
    if (entry.source === 'network' && entry.url) {
      try {
        if (new URL(entry.url).origin !== baseOrigin) return false;
      } catch {
        /* keep */
      }
    }
    return true;
  });

  const failures = [];
  if (evalError) failures.push(`eval: ${evalError}`);
  if (consoleErrors.length > 0) {
    failures.push(`console errors (${consoleErrors.length}): ${consoleErrors[0].text}`);
  }
  if (pageErrors.length > 0) {
    failures.push(`page errors (${pageErrors.length}): ${pageErrors[0].text}`);
  }
  if (relevantLogErrors.length > 0) {
    failures.push(`browser log errors (${relevantLogErrors.length}): ${relevantLogErrors[0].text}`);
  }
  if (sameOriginFailures.length > 0) {
    const sample = sameOriginFailures
      .slice(0, 3)
      .map((r) => `${r.status ?? r.errorText} ${new URL(r.url).pathname}`)
      .join(', ');
    failures.push(`same-origin asset failures (${sameOriginFailures.length}): ${sample}`);
  }
  if (metrics) {
    if (!metrics.isFrozen) {
      failures.push('freeze mode not active on <html>');
    }
    if (!metrics.counterText.startsWith(`${plate.num} /`)) {
      failures.push(`expected plate counter "${plate.num} / ..." got "${metrics.counterText}"`);
    }
    if (!metrics.plateVisible) {
      failures.push(`target plate ${plate.num} (${plate.id}) not visible in viewport`);
    }
    if (metrics.overflowX) {
      failures.push(
        `horizontal overflow: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`,
      );
    }
    if (metrics.brokenImages.length > 0) {
      failures.push(`broken images (${metrics.brokenImages.length}): ${metrics.brokenImages.join(', ')}`);
    }
    if (metrics.webglLostEvents.length > 0) {
      failures.push(`webglcontextlost fired (${metrics.webglLostEvents.length})`);
    }
    if (plate.has3D) {
      if (!metrics.webgl) {
        failures.push('3D plate missing WebGL metrics');
      } else {
        if (metrics.webgl.modelLoaded !== 'true') {
          failures.push(`3D GLB model load state: ${metrics.webgl.modelLoaded}`);
        }
        if (!metrics.webgl.contextAlive) {
          failures.push('3D WebGL context missing or lost');
        }
        if (metrics.webgl.canvasWidth <= 0 || metrics.webgl.canvasHeight <= 0) {
          failures.push(
            `3D canvas has zero size (${metrics.webgl.canvasWidth}x${metrics.webgl.canvasHeight})`,
          );
        }
      }
    }
  }

  return {
    lang: lang.id,
    viewport: viewport.id,
    viewportSize: `${viewport.width}x${viewport.height}`,
    plateNum: plate.num,
    plateId: plate.id,
    plateTitle: plate.title,
    url: targetUrl,
    passed: failures.length === 0,
    failures,
    screenshot: screenshotPath,
    durationMs: Date.now() - startedAt,
    metrics,
    consoleErrors,
    pageErrors,
    browserLogErrors: relevantLogErrors,
    sameOriginRequestCount: sameOriginReqs.length,
    sameOriginFailures,
    crossOriginFailures,
  };
}

async function generateContactSheet(cdp, { lang, viewport, results, outDir }) {
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });

  try {
    await cdp.send('Page.enable', {}, sessionId);
    await cdp.send('Runtime.enable', {}, sessionId);

    const isMobile = viewport.id === 'mobile';
    const cols = 4;
    const sheetWidth = isMobile ? 1360 : 2080;

    await cdp.send(
      'Emulation.setDeviceMetricsOverride',
      {
        width: sheetWidth,
        height: 1200,
        deviceScaleFactor: 1,
        mobile: false,
      },
      sessionId,
    );

    const tilesHtml = [];
    for (const r of results) {
      let imgSrc = '';
      if (r.screenshot) {
        const b64 = (await fs.readFile(r.screenshot)).toString('base64');
        imgSrc = `data:image/png;base64,${b64}`;
      }
      const badgeClass = r.passed ? 'pass' : 'fail';
      const badgeText = r.passed ? 'PASS' : 'FAIL';
      const detail = r.passed
        ? `${r.sameOriginRequestCount} assets · ${r.durationMs}ms`
        : r.failures[0] || 'failed';

      tilesHtml.push(`
        <figure class="tile ${badgeClass}">
          <div class="thumb-wrap">
            ${imgSrc ? `<img src="${imgSrc}" alt="${escapeHtml(r.plateId)}" />` : '<div class="missing">NO SHOT</div>'}
          </div>
          <figcaption class="meta">
            <div class="meta-top">
              <span class="label">${escapeHtml(r.plateNum)} · ${escapeHtml(r.plateId)}</span>
              <span class="badge ${badgeClass}">${badgeText}</span>
            </div>
            <div class="detail">${escapeHtml(detail)}</div>
          </figcaption>
        </figure>
      `);
    }

    const passCount = results.filter((r) => r.passed).length;
    const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: #e5e5e5;
    color: #0a0a0a;
    font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Inter", sans-serif;
  }
  .sheet {
    width: ${sheetWidth}px;
    padding: 24px;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding-bottom: 14px;
    margin-bottom: 18px;
    border-bottom: 1px solid rgba(10, 10, 10, 0.16);
  }
  .header h1 {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    letter-spacing: -0.02em;
  }
  .header .sub {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 13px;
    color: #444;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(${cols}, minmax(0, 1fr));
    gap: 16px;
  }
  .tile {
    margin: 0;
    background: #ffffff;
    border: 1px solid rgba(10, 10, 10, 0.12);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .tile.fail {
    border-color: #ff4400;
    box-shadow: 0 0 0 2px rgba(255, 68, 0, 0.25);
  }
  .thumb-wrap {
    background: #ededed;
    width: 100%;
    aspect-ratio: ${viewport.width} / ${viewport.height};
    overflow: hidden;
  }
  .thumb-wrap img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .missing {
    display: grid;
    place-items: center;
    height: 100%;
    font-family: ui-monospace, monospace;
    color: #999;
  }
  .meta {
    padding: 10px 12px;
    border-top: 1px solid rgba(10, 10, 10, 0.08);
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .meta-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }
  .label {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 13px;
    font-weight: 600;
  }
  .badge {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 2px;
  }
  .badge.pass {
    background: #dcfce7;
    color: #15803d;
  }
  .badge.fail {
    background: #ff4400;
    color: #ffffff;
  }
  .detail {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    color: #555;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
</head>
<body>
  <div class="sheet" id="sheet">
    <div class="header">
      <h1>popcornnn-site · ${lang.id.toUpperCase()} · ${viewport.id} (${viewport.width}×${viewport.height})</h1>
      <span class="sub">${passCount}/${results.length} PASS · ?plate=NN&amp;freeze=1</span>
    </div>
    <div class="grid">
      ${tilesHtml.join('\n')}
    </div>
  </div>
</body>
</html>`;

    const { frameTree } = await cdp.send('Page.getFrameTree', {}, sessionId);
    await cdp.send('Page.setDocumentContent', { frameId: frameTree.frame.id, html }, sessionId);

    const sheetHeight = await evalInPage(
      cdp,
      sessionId,
      `(async () => {
        const imgs = Array.from(document.querySelectorAll('img'));
        await Promise.all(imgs.map((img) => img.decode ? img.decode().catch(() => {}) : Promise.resolve()));
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        return Math.ceil(document.getElementById('sheet').getBoundingClientRect().height);
      })()`,
    );

    await cdp.send(
      'Emulation.setDeviceMetricsOverride',
      {
        width: sheetWidth,
        height: Math.max(400, sheetHeight),
        deviceScaleFactor: 1,
        mobile: false,
      },
      sessionId,
    );

    const shot = await cdp.send('Page.captureScreenshot', { format: 'png' }, sessionId);
    const outPath = path.join(outDir, `contact-sheet-${lang.id}-${viewport.id}.png`);
    await fs.writeFile(outPath, Buffer.from(shot.data, 'base64'));
    return outPath;
  } finally {
    await cdp.send('Target.closeTarget', { targetId }).catch(() => {});
  }
}

async function main() {
  const startedAt = Date.now();
  const args = parseArgs(process.argv.slice(2));
  const baseOrigin = new URL(args.baseUrl).origin;
  const outDir = path.resolve(args.outDir);
  await fs.mkdir(outDir, { recursive: true });

  const chromeProfileDir = path.join(outDir, '.chrome-profile');
  const selectedLangs = args.langs ? LANGS.filter((l) => args.langs.includes(l.id)) : LANGS;
  const selectedViewports = args.viewports
    ? VIEWPORTS.filter((v) => args.viewports.includes(v.id))
    : VIEWPORTS;

  const { cdp, shutdown } = await launchChrome(args.chromeBin, chromeProfileDir);

  const onSignal = async () => {
    await shutdown();
    process.exit(130);
  };
  process.once('SIGINT', onSignal);
  process.once('SIGTERM', onSignal);

  const checks = [];
  const contactSheets = {};

  try {
    for (const lang of selectedLangs) {
      for (const viewport of selectedViewports) {
        const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
        const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });

        try {
          await cdp.send('Page.enable', {}, sessionId);
          await cdp.send('Runtime.enable', {}, sessionId);
          await cdp.send('Log.enable', {}, sessionId);
          await cdp.send('Network.enable', {}, sessionId);
          await cdp.send(
            'Emulation.setDeviceMetricsOverride',
            {
              width: viewport.width,
              height: viewport.height,
              deviceScaleFactor: viewport.deviceScaleFactor,
              mobile: viewport.mobile,
            },
            sessionId,
          );
          await cdp.send(
            'Page.addScriptToEvaluateOnNewDocument',
            {
              source: `(() => {
                window.__verifyWebglLost = [];
                window.addEventListener('webglcontextlost', (e) => {
                  const el = e.target;
                  window.__verifyWebglLost.push({
                    id: el && el.id ? el.id : 'unknown',
                    time: Date.now(),
                  });
                }, true);
              })();`,
            },
            sessionId,
          );

          const allPlates = await discoverPlates(
            cdp,
            sessionId,
            `${args.baseUrl}${lang.path}?plate=01&freeze=1`,
          );
          const plates = args.plates
            ? allPlates.filter((p) => args.plates.includes(p.num) || args.plates.includes(p.id))
            : allPlates;

          const suiteResults = [];
          for (const plate of plates) {
            const result = await verifySinglePlate(cdp, sessionId, {
              baseUrl: args.baseUrl,
              baseOrigin,
              lang,
              viewport,
              plate,
              outDir,
            });
            suiteResults.push(result);
            checks.push(result);
            const tag = result.passed ? 'PASS' : 'FAIL';
            const extra = result.passed ? `${result.durationMs}ms` : result.failures.join(' | ');
            console.log(
              `[${tag}] ${lang.id}/${viewport.id} plate ${plate.num} (${plate.id}) — ${extra}`,
            );
          }

          const sheetPath = await generateContactSheet(cdp, {
            lang,
            viewport,
            results: suiteResults,
            outDir,
          });
          contactSheets[`${lang.id}-${viewport.id}`] = sheetPath;
        } finally {
          await cdp.send('Target.closeTarget', { targetId }).catch(() => {});
        }
      }
    }
  } finally {
    process.off('SIGINT', onSignal);
    process.off('SIGTERM', onSignal);
    await shutdown();
    await fs.rm(chromeProfileDir, { recursive: true, force: true }).catch(() => {});
  }

  const passedCount = checks.filter((c) => c.passed).length;
  const failedCount = checks.length - passedCount;
  const durationMs = Date.now() - startedAt;

  const report = {
    timestamp: new Date().toISOString(),
    baseUrl: args.baseUrl,
    outDir,
    durationMs,
    passed: failedCount === 0,
    summary: {
      total: checks.length,
      passed: passedCount,
      failed: failedCount,
      consoleErrors: checks.reduce((n, c) => n + c.consoleErrors.length, 0),
      pageErrors: checks.reduce((n, c) => n + c.pageErrors.length, 0),
      browserLogErrors: checks.reduce((n, c) => n + c.browserLogErrors.length, 0),
      sameOriginAssetFailures: checks.reduce((n, c) => n + c.sameOriginFailures.length, 0),
      overflowFailures: checks.filter((c) => c.metrics?.overflowX).length,
      webglFailures: checks.filter(
        (c) =>
          (c.metrics?.webglLostEvents?.length || 0) > 0 ||
          (c.metrics?.webgl && (!c.metrics.webgl.contextAlive || c.metrics.webgl.modelLoaded !== 'true')),
      ).length,
    },
    contactSheets,
    checks,
  };

  const reportPath = path.join(outDir, 'report.json');
  await fs.writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');

  console.log('\n=== Verification Summary ===');
  console.log(`Checks: ${passedCount}/${checks.length} passed (${failedCount} failed) in ${(durationMs / 1000).toFixed(1)}s`);
  console.log(`Report: ${reportPath}`);
  for (const [key, sheet] of Object.entries(contactSheets)) {
    console.log(`Contact sheet (${key}): ${sheet}`);
  }

  if (failedCount > 0) {
    console.error('\nFailed checks:');
    for (const c of checks.filter((r) => !r.passed)) {
      console.error(`  - ${c.lang}/${c.viewport} plate ${c.plateNum} (${c.plateId}): ${c.failures.join('; ')}`);
    }
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('verify-plates failed:', err);
  process.exit(1);
});
