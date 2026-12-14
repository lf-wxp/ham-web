#!/usr/bin/env node
/* PIXEL PRESS · press/tools/parity.mjs · 逐页样式拆分的计算样式回归
   为什么要有：`press.mjs build` 把 S9 的 page-specific.css 按「哪个页面用到了这个类」拆进逐页文件，
   没有任何页面用到的规则会被丢弃、逗号选择器会被拆开，层叠顺序也随之改变。
   这些都只能用「拆分前后的计算样式逐元素一致」来兜底，所以这里把「不拆分的参照样式」当对照组。
   对照组 = press.mjs reference 产出的整份 S9 样式；实验组 = 入库的 base → 逐页 → tail。两组都叠加同一份 s9-embed.css。
   用法（需要 e2e/node_modules 里的 playwright，首次：cd e2e && npm ci && npx playwright install chromium）：
     node docs/design/pixel/press/tools/parity.mjs                      # 全部 185 页 × night/classic
     node docs/design/pixel/press/tools/parity.mjs --pages morse,solar  # 指定页面（page.file）
     node docs/design/pixel/press/tools/parity.mjs --themes night:classic,day:forest
   有差异时退出码为 1，并列出前若干个页面与属性。 */

import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PRESS_DIR = path.resolve(HERE, '..');
const DESIGN_DIR = path.resolve(PRESS_DIR, '../..');
const ROOT = path.resolve(DESIGN_DIR, '../..');

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const only = option('pages', '') ? new Set(option('pages', '').split(',')) : null;
const variants = option('themes', 'night:classic').split(',').map((item) => {
  const [theme, scheme] = item.split(':');
  return { theme, scheme: scheme || 'classic' };
});

const requireFromE2e = createRequire(path.join(ROOT, 'e2e/package.json'));
let chromium;
try {
  ({ chromium } = requireFromE2e('playwright'));
} catch {
  console.error('找不到 playwright：先 cd e2e && npm ci && npx playwright install chromium');
  process.exit(2);
}

const manifestSandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(PRESS_DIR, 'manifest.js'), 'utf8'), manifestSandbox);
const pages = manifestSandbox.window.PRESS.manifest
  .filter((page) => !page.master && page.path !== '/_spec' && page.file !== 'home')
  .filter((page) => !only || only.has(page.file));
if (!pages.length) {
  console.error('没有要比较的页面');
  process.exit(2);
}

const referenceFile = path.join(os.tmpdir(), `press-reference-${process.pid}.css`);
execFileSync('node', [path.join(HERE, 'press.mjs'), 'reference', referenceFile], { stdio: 'ignore' });
const referenceCss = fs.readFileSync(referenceFile, 'utf8');
fs.rmSync(referenceFile, { force: true });

let mode = 'split';
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const pathname = decodeURIComponent(url.pathname);
  const send = (type, body) => {
    res.writeHead(200, { 'content-type': type });
    res.end(body);
  };
  // 对照组：整份参照样式放在 base 位置，逐页与 tail 置空；像素化脚本置空以避免异步改写 DOM。
  if (pathname === '/pixel/press/pixel-art.js') return send('text/javascript', '');
  if (mode === 'reference') {
    if (pathname === '/pixel/press/s9-embed-base.css') return send('text/css', referenceCss);
    if (pathname === '/pixel/press/s9-embed-tail.css' || pathname.startsWith('/pixel/press/s9-pages/')) {
      return send('text/css', '');
    }
  }
  const file = path.join(DESIGN_DIR, pathname);
  if (!file.startsWith(DESIGN_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404);
    return res.end();
  }
  const type = file.endsWith('.css') ? 'text/css' : file.endsWith('.js') ? 'text/javascript' : 'text/html';
  return send(type, fs.readFileSync(file));
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;

const PROPS = [
  'display', 'position', 'top', 'right', 'bottom', 'left', 'width', 'height', 'min-width', 'min-height',
  'max-width', 'max-height', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
  'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'flex-direction', 'flex-wrap',
  'flex-grow', 'flex-shrink', 'justify-content', 'align-items', 'gap', 'grid-template-columns',
  'grid-template-rows', 'overflow-x', 'overflow-y', 'color', 'background-color', 'background-image',
  'border-top-color', 'border-top-width', 'border-top-style', 'border-radius', 'box-shadow', 'opacity',
  'font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'text-align', 'text-transform',
  'z-index', 'transform', 'visibility', 'fill', 'stroke', 'stroke-width',
];

const snapshot = async (browser, page, variant) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const tab = await context.newPage();
  const query = `?theme=${variant.theme === 'night' ? 'dark' : 'light'}&scheme=${variant.scheme}`;
  await tab.goto(`${base}/pixel/pixel-press.html${query}#${page.path}`);
  await tab.waitForSelector('.pp-s9-embed', { timeout: 15000 });
  // 逐页样式是异步 <link>，等它不再 disabled 且已加载
  await tab.waitForFunction(() => {
    const link = document.getElementById('s9-page-css');
    return !link || link.disabled || link.sheet;
  });
  await tab.evaluate(() => document.fonts.ready);
  const rows = await tab.evaluate((props) => {
    // 关掉动画 / 过渡，避免逐帧变化造成假差异
    const style = document.createElement('style');
    style.textContent = '*,*::before,*::after{animation:none!important;transition:none!important}';
    document.head.appendChild(style);
    const out = [];
    document.querySelectorAll('.pp-s9-embed *').forEach((el, index) => {
      const cs = getComputedStyle(el);
      out.push([index, el.tagName, props.map((prop) => cs.getPropertyValue(prop)).join('|')]);
    });
    return out;
  }, PROPS);
  await context.close();
  return rows;
};

const browser = await chromium.launch();
const diffs = [];
try {
  for (const variant of variants) {
    for (const page of pages) {
      mode = 'split';
      const a = await snapshot(browser, page, variant);
      mode = 'reference';
      const b = await snapshot(browser, page, variant);
      if (a.length !== b.length) {
        diffs.push(`${page.file} [${variant.theme}/${variant.scheme}]：元素数不同 ${a.length} vs ${b.length}`);
        continue;
      }
      let bad = 0;
      let first = '';
      for (let i = 0; i < a.length; i++) {
        if (a[i][2] !== b[i][2]) {
          bad += 1;
          if (!first) {
            const pa = a[i][2].split('|');
            const pb = b[i][2].split('|');
            const k = pa.findIndex((value, j) => value !== pb[j]);
            first = `<${a[i][1].toLowerCase()}> #${i} ${PROPS[k]}：${pa[k]} vs ${pb[k]}`;
          }
        }
      }
      process.stdout.write(bad ? 'x' : '.');
      if (bad) diffs.push(`${page.file} [${variant.theme}/${variant.scheme}]：${bad} 个元素不同，例：${first}`);
    }
  }
} finally {
  await browser.close();
  server.close();
}

console.log('');
if (diffs.length) {
  console.error(`parity 失败（${diffs.length} 页有差异）：`);
  for (const line of diffs.slice(0, 20)) console.error(`- ${line}`);
  process.exit(1);
}
console.log(`parity 通过：${pages.length} 页 × ${variants.length} 组主题 / 配色，拆分前后计算样式一致。`);
