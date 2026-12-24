// Capture the four dossier screenshots from the real game in headless
// Chromium via CDP over the debugging pipe. Each scene is staged by
// game/src/main.js walking the true engine to a peak moment:
// 1 cover at the lit lighthouse, 2 under sail past the wreck,
// 3 the full chart, 4 the atlas whole at 6/6 · 12/12 · 4/4.

import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const CHROME = process.env.CHROME_BIN || '/opt/hatch/bin/hatch-chromium-sandbox';
const SHOTS = [
  ['1', '1-cover.jpg'],
  ['2', '2-sail.jpg'],
  ['3', '3-chart.jpg'],
  ['4', '4-atlas.jpg'],
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function connectPipe(chrome) {
  const toChrome = chrome.stdio[3];
  const fromChrome = chrome.stdio[4];
  let nextId = 1, buffer = '';
  const pending = new Map(), listeners = new Map();
  fromChrome.setEncoding('utf8');
  fromChrome.on('data', (chunk) => {
    buffer += chunk;
    let cut;
    while ((cut = buffer.indexOf('\0')) >= 0) {
      const raw = buffer.slice(0, cut);
      buffer = buffer.slice(cut + 1);
      if (!raw) continue;
      const msg = JSON.parse(raw);
      if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
      else if (msg.method && listeners.has(msg.method)) {
        for (const fn of [...listeners.get(msg.method)]) fn(msg.params);
      }
    }
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve) => {
    const id = nextId++;
    pending.set(id, resolve);
    const msg = { id, method, params };
    if (sessionId) msg.sessionId = sessionId;
    toChrome.write(JSON.stringify(msg) + '\0');
  });
  const once = (method) => new Promise((resolve) => {
    const fn = (params) => { listeners.get(method).delete(fn); resolve(params); };
    if (!listeners.has(method)) listeners.set(method, new Set());
    listeners.get(method).add(fn);
  });
  return { send, once };
}

// The sandboxed Chromium cannot read the local filesystem, so the game
// is delivered as one self-contained data: page — the same modules,
// concatenated in dependency order with import/export syntax stripped.
function bundlePage(scene) {
  const order = ['world', 'art', 'landmarks', 'hud', 'main'];
  const code = order.map((name) => {
    const src = readFileSync(join(repoRoot, 'game/src', `${name}.js`), 'utf8');
    return src
      .replace(/^import[\s\S]*?;\n/gm, '')
      .replace(/^export \{[^}]*\};\n/gm, '')
      .replace(/^export /gm, '');
  }).join('\n');
  const html = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>'
    + 'html,body{margin:0;height:100%;background:#0b2027}'
    + 'canvas{width:1280px;height:720px;display:block}</style></head><body>'
    + '<canvas id="game" width="1280" height="720"></canvas>'
    + '<p id="status"></p>'
    + `<script>window.__SHOT=${JSON.stringify(scene)};</script>`
    + `<script>${code}</script></body></html>`;
  return 'data:text/html;base64,' + Buffer.from(html).toString('base64');
}

mkdirSync('/tmp/openworld209-chrome-profile', { recursive: true });
const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
  '--allow-file-access-from-files',
  '--user-data-dir=/tmp/openworld209-chrome-profile',
  '--window-size=1280,720',
  '--remote-debugging-pipe',
  'about:blank',
], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });

try {
  const cdp = connectPipe(chrome);
  const { result: { targetInfos } } = await cdp.send('Target.getTargets');
  const page = targetInfos.find((t) => t.type === 'page');
  if (!page) throw new Error('no page target in chromium');
  const { result: { sessionId } } = await cdp.send('Target.attachToTarget',
    { targetId: page.targetId, flatten: true });
  const send = (method, params) => cdp.send(method, params, sessionId);
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1280, height: 720, deviceScaleFactor: 1, mobile: false,
  });
  mkdirSync(join(repoRoot, 'screenshots'), { recursive: true });
  for (const [scene, file] of SHOTS) {
    const loaded = cdp.once('Page.loadEventFired');
    await send('Page.navigate', { url: bundlePage(scene) });
    await Promise.race([loaded, sleep(8000)]);
    await sleep(500);
    const { result } = await send('Page.captureScreenshot', {
      format: 'jpeg', quality: 82,
      clip: { x: 0, y: 0, width: 1280, height: 720, scale: 1 },
    });
    const bytes = Buffer.from(result.data, 'base64');
    writeFileSync(join(repoRoot, 'screenshots', file), bytes);
    console.log(`${file}: ${bytes.length} bytes`);
  }
} finally {
  chrome.kill('SIGKILL');
}
