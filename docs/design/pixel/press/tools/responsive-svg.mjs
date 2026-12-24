#!/usr/bin/env node
/* S9 / Pixel Press 页头验收：node docs/design/pixel/press/tools/responsive-svg.mjs
   与 parity.mjs 共用 e2e 的 Playwright。读规范表做独立对照，不从待测脚本取期望值。 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';

const design = new URL('../../../', import.meta.url);
const { chromium } = createRequire(new URL('../../e2e/package.json', design))('playwright');
const routes = {
  anz: 'antenna-analyzer', aa: 'antenna-array', af: 'antenna-farm', ai: 'antenna-installation',
  at: 'antenna-tuning', cmpl: 'compliance', gnd: 'grounding', mlab: 'measurement-lab',
  mw: 'microwave', mob: 'mobile', muf: 'muf', oli: 'olivia-decode', por: 'portable',
  pskr: 'psk-reporter', safe: 'safety', so: 'sat-operation', vna: 'vna', vnar: 'vna-reader',
  sm: 'smith', wlab: 'waveform-lab', wp: 'wspr',
};
const spec = fs.readFileSync(new URL('modern/s9-console-design-spec.md', design), 'utf8');
const rows = [...spec.matchAll(/^\| `(\.s9-[^`]+)`[^|]*\| (\d+) × (\d+) \| (\d+) \|/gm)];
const cases = Object.entries(routes).map(([prefix, route]) => {
  const charts = rows.filter(([, sel]) => sel.startsWith(`.s9-${prefix}-`))
    .map(([, sel, vw, vh, maxH]) => ({ sel, vw: +vw, vh: +vh, maxH: +maxH }));
  assert.equal(charts.length, prefix === 'wlab' ? 5 : 1, `${route}：请核对规范 §3.8`);
  return { prefix, route, charts };
});

// 仅服务本次验收的设计板目录；端口交给系统分配，不依赖产品构建或开发服务器。
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};
const server = http.createServer((req, res) => {
  let file;
  try {
    const pathname = new URL(req.url ?? '/', 'http://localhost').pathname;
    file = new URL('.' + pathname, design);
  } catch {
    return res.writeHead(400).end();
  }
  if (!file.href.startsWith(design.href) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
    return res.writeHead(404).end();
  }
  const ext = file.pathname.slice(file.pathname.lastIndexOf('.'));
  res.writeHead(200, { 'Content-Type': MIME[ext] ?? 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

async function inspect(side, { prefix, charts, w }) {
  await document.fonts.ready;
  // 逐页 CSS 应用、ResizeObserver 重绘后再读实际尺寸。
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const near = (actual, expected, label, tolerance = 0.05) => {
    if (!(Math.abs(actual - expected) <= tolerance)) throw new Error(`${label}：${actual} ≠ ${expected}`);
  };
  const width = el => el.getBoundingClientRect().width;
  const head = side.parentElement;
  const shell = side.closest('.s9-mobile-shell');
  near(shell ? width(shell) : innerWidth, w, '预览宽度');
  // WSPR 设计板沿用 1024px 起平板纵排的板内断点（产品按 1024 起桌面归一）。
  const stacked = w < 1024 || (prefix === 'wp' && w <= 1024);
  if (stacked) near(width(side), width(head), '侧栏与页头');
  for (const el of [document.documentElement, ...document.querySelectorAll('.s9-mobile-screen,.s9-page,.pp-s9-embed'), head]) {
    if (el.scrollWidth > el.clientWidth) throw new Error(`${el.className} 横向溢出 ${el.scrollWidth - el.clientWidth}px`);
  }
  if (prefix === 'muf' && w <= 720) {
    // 小屏改用三段尺，不能把 display:none 的 SVG 当成高度合格。
    near(width(side.querySelector('.s9-muf-gate-lite')), width(side), '三段尺');
    near(width(side.querySelector('.s9-muf-gate')), 0, '收起完整闸门');
    return 0;
  }
  if (prefix === 'wp' && w <= 720) {
    // WSPR 窄屏同样收起完整链路仪，只留三段读数。
    near(width(side.querySelector('.s9-wp-link-lite')), width(side), '三段读数');
    near(width(side.querySelector('.s9-wp-link')), 0, '收起完整链路仪');
    return 0;
  }
  let count = 0;
  for (const { sel, vw, vh, maxH } of charts) {
    const svgs = side.querySelectorAll(sel);
    near(svgs.length, prefix === 'sm' ? 2 : 1, sel);
    for (const svg of svgs) {
      const { width: sw, height } = svg.getBoundingClientRect();
      if (!sw || svg.getAttribute('preserveAspectRatio') === 'none') throw new Error(`${sel} 未显示或被拉伸`);
      const card = svg.closest(`.s9-${prefix}-head-side > *`);
      near(width(card), width(side), '卡片与侧栏');
      if (stacked) {
        const parent = svg.parentElement;
        const cs = getComputedStyle(parent);
        near(sw, parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), sel, 0.51);
      }
      const box = svg.viewBox.baseVal;
      near(box.x, 0, 'viewBox 横坐标');
      near(box.y, prefix === 'ai' ? 24 : 0, 'viewBox 起点');
      near(box.height, vh, 'viewBox 高');
      near(box.width, stacked ? Math.max(vw, sw * vh / maxH) : vw, 'viewBox 宽');
      near(height, Math.min(maxH, sw * vh / vw), '渲染高度');
      if (prefix === 'muf') {
        const x = svg.querySelector('circle[r="3"]').cx.baseVal.value;
        const mhz = 1.8 + (x - 24) / (box.width - 48) * (28.4 - 1.8);
        near(mhz, 22.78, 'OWF 应为 26.8 MHz 的 85%', 0.01);
      }
      if (prefix === 'mlab') {
        const line = svg.querySelector('.s9-mlab-bench-fwd');
        const end = line.getPointAtLength(line.getTotalLength());
        const path = svg.querySelector('.s9-mlab-bench-fwd-head');
        const arrow = path.getBBox();
        const tip = path.getPointAtLength(0);
        near(arrow.width, 9, '箭头宽');
        near(arrow.height, 10, '箭头高');
        near(arrow.x + arrow.width, tip.x, '箭尖朝右');
        near(tip.x, end.x, '箭尖横坐标');
        near(tip.y, end.y, '箭尖纵坐标');
      }
      count++;
    }
  }
  return count;
}

const browser = await chromium.launch();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;

// 页内示意小图（responsive-svg.js 的 fit:'box'）：viewBox 宽高比跟随元素盒子、移除
// preserveAspectRatio、getScreenCTM 横纵缩放一致；S9 与 Pixel Press 的内嵌页面共用同一份规格。
const inlineCases = [
  { route: 'special-prop', selectors: ['.s9-sp-trace-svg'] },
  { route: 'dsp', selectors: ['.s9-dsp-filter-glyph', '.s9-dsp-stage-trace', '.s9-dsp-window-shape'] },
  { route: 'modulation', selectors: ['.s9-mdt-fm-glyph', '.s9-mdt-wave'] },
  { route: 'digital-comms', selectors: ['.s9-dcm-const', '.s9-dcm-wave', '.s9-dcm-fig'] },
  { route: 'packet', selectors: ['.s9-pkt-scope-wave', '.s9-pkt-direct-wave', '.s9-pkt-glyph', '.s9-pkt-app-glyph'] },
  { route: 'swl', selectors: ['.s9-swl-scope-wave'] },
  { route: 'sdr-waterfall', selectors: ['.s9-swf-spec-svg', '.s9-swf-mini-svg'] },
  { route: 'progress', selectors: ['.s9-stat-spark'] },
  { route: 'cards', selectors: ['.s9-scope[data-scope] > svg'] },
  { route: 'propagation', selectors: ['.s9-prop-glyph'] },
  { route: 'sdr', selectors: ['.s9-sdr-glyph'] },
  { route: 'aprs', selectors: ['.s9-apr-use-glyph'] },
  { route: 'lora', selectors: ['.s9-lor-glyph-svg'] },
  { route: 'antennas', selectors: ['.s9-an-svg > svg'] },
  { route: 'analog-modes', selectors: ['.s9-am-compare-glyph'] },
  { route: 'meteor-scatter', selectors: ['.s9-ms-trace-svg'] },
  { route: 'aurora', selectors: ['.s9-au-oval-svg'] },
  { route: 'solar', selectors: ['.s9-sl-sun-svg'] },
  { route: 'eme', selectors: ['.s9-eme-link-svg', '.s9-eme-profile-svg'] },
  { route: 'muf', selectors: ['.s9-muf-curve-svg'] },
  { route: 'nvis', selectors: ['.s9-nvis-disc-svg'] },
  { route: 'receiver', selectors: ['.s9-rcv-fig'] },
  { route: 'filters', selectors: ['.s9-flt-curve--mini'] },
  { route: 'wefax-decode', selectors: ['.s9-wf-chart-svg'] },
  { route: 'navtex-decode', selectors: ['.s9-nv-rx-wave > svg'] },
  { route: 'lrpt-decode', selectors: ['.s9-lrpt-iq > svg'] },
  { route: 'dominoex-decode', selectors: ['.s9-dom-rx-wave > svg'] },
  { route: 'hell-decode', selectors: ['.s9-hl-signal-wave > svg'] },
  { route: 'beginner', selectors: ['.s9-bgn-start-wave', '.s9-bgn-rig-svg'] },
  { route: 'history', selectors: ['.s9-hist-span-wave'] },
  { route: 'dxpedition', selectors: ['.s9-dxp-route-line > svg'] },
  { route: 'antenna-analyzer', selectors: ['.s9-anz-fig', '.s9-anz-chart-svg'] },
  { route: 'electronics', selectors: ['.s9-el-sym'] },
  { route: 'ardf', selectors: ['.s9-ardf-glyph-svg'] },
  { route: 'measurement-lab', selectors: ['.s9-mlab-glyph-svg'] },
  { route: 'rtty-decode', selectors: ['.s9-rtd-session-mark > svg'] },
  { route: 'psk-decode', selectors: ['.s9-psk-session-mark > svg'] },
];

async function inspectMufCurve(svg, pixel) {
  await document.fonts.ready;
  const rect = svg.getBoundingClientRect();
  const near = (actual, expected, label) => {
    if (!(Math.abs(actual - expected) < 0.2)) throw new Error(`${label}：${actual} ≠ ${expected}`);
  };
  near(rect.height, 132, '逐时曲线高度');
  const x = hour => rect.left + 20 + (rect.width - 40) * hour / 24;
  const ticks = svg.parentElement.querySelectorAll('.s9-muf-curve-axis span');
  near(ticks.length, 5, '刻度数');
  ticks.forEach((tick, i) => {
    const expected = `${String(i * 6).padStart(2, '0')}:00`;
    if (tick.textContent !== expected) throw new Error(`刻度应为 ${expected}`);
    const range = document.createRange();
    range.selectNodeContents(tick);
    const box = range.getBoundingClientRect();
    near(box.left + box.width / 2, x(i * 6), tick.textContent);
    if (tick.scrollWidth > tick.clientWidth || box.left < rect.left || box.right > rect.right) {
      throw new Error(`逐时刻度越界：${tick.textContent}`);
    }
  });
  const screenX = value => new DOMPoint(value, 0).matrixTransform(svg.getScreenCTM()).x;
  for (const kind of ['muf', 'luf']) {
    const path = svg.querySelector(`.s9-muf-curve-${kind}`);
    const points = path.getAttribute('d').trim().split(/[ML]/).slice(1).map(p => p.trim().split(/\s+/).map(Number));
    near(points.length, 25, `${kind} 采样点数`);
    points.forEach(([px], h) => near(screenX(px), x(h), `${kind} ${h}:00`));
    near(points[24][1], points[0][1], `${kind} 日界闭合`);
  }
  const scrub = svg.closest('.s9-muf-matrix').querySelector('[data-muf-scrub]');
  const marker = svg.querySelector('.s9-muf-curve-mark');
  const check = h => near(screenX(marker.getPointAtLength(0).x), x(h), `查看 ${h}:00`);
  check(Number(scrub.getAttribute('aria-valuenow')));
  if (!pixel) {
    const curve = svg.querySelector('.s9-muf-curve-muf');
    for (const [key, h] of [['Home', 0], ['PageUp', 6], ['PageUp', 12], ['PageUp', 18], ['End', 23]]) {
      scrub.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      near(Number(scrub.getAttribute('aria-valuenow')), h, '滑杆整点');
      const cell = svg.closest('.s9-muf-matrix').querySelector('.s9-muf-cell[aria-pressed="true"]');
      near(Number(cell.dataset.hour), h, '选中格整点');
      check(h);
      if (!curve.isConnected) throw new Error('切换时刻不应重建折线');
    }
    // 原稿缓存的是初始时刻；同一节点再次重绘时不能把 23 点改回初始标记。
    svg.parentElement.style.width = '240px';
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const resized = svg.getBoundingClientRect();
    const mark = svg.querySelector('.s9-muf-curve-mark').getPointAtLength(0);
    near(screenX(mark.x), resized.left + 20 + (resized.width - 40) * 23 / 24, '改宽后查看时刻');
    svg.parentElement.style.removeProperty('width');
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }
}

async function verifyInline(pixel, w) {
  const tab = await browser.newPage({ viewport: { width: 1600, height: 960 }, reducedMotion: 'reduce' });
  const board = pixel ? 'pixel/pixel-press.html' : 'modern/s9-console-design.html';
  const root = !pixel && w <= 480 ? tab : tab.frameLocator(pixel ? '.pr-preview-iframe' : '.s9-preview-frame');
  let count = 0;
  try {
    await tab.goto(`${base}/${board}?w=${w}${pixel ? '#/' : '&route=/'}${inlineCases[0].route}`);
    for (const { route, selectors } of inlineCases) {
      await tab.evaluate(({ pixel, route }) => {
        location.hash = '/' + (pixel ? route : S9.pages.find(p => p.route === '/' + route).id);
      }, { pixel, route });
      for (const [index, sel] of selectors.entries()) {
        const target = root.locator(sel).first();
        if (index === 0 && (!pixel || route === 'muf')) {
          await target.waitFor({ state: 'attached', timeout: 10000 });
        } else {
          // Pixel Press 快照可能早于 S9 发布（如状态卡小屏），缺省的可选图元跳过。
          try {
            await target.waitFor({ state: 'attached', timeout: 1500 });
          } catch {
            continue;
          }
        }
        // 等 ResizeObserver 回调完成重绘后再读 viewBox / CTM。
        await target.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        if (route === 'muf') await target.evaluate(inspectMufCurve, pixel);
        const items = await root.locator(sel).evaluateAll((els) => els.map((el) => {
          const r = el.getBoundingClientRect();
          const vb = (el.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
          const m = el.getScreenCTM();
          return {
            visible: r.width >= 1 && r.height >= 1,
            preserve: el.getAttribute('preserveAspectRatio'),
            vb,
            box: [r.width, r.height],
            skew: m && Math.abs(m.d) > 0.001 ? Math.abs(m.a) / Math.abs(m.d) : 0,
          };
        }));
        let visible = 0;
        for (const svg of items) {
          if (!svg.visible) continue;
          visible++;
          if (svg.preserve === 'none') throw new Error(`${sel} 仍使用 preserveAspectRatio="none"`);
          if (!(svg.vb[2] > 0 && svg.vb[3] > 0)) throw new Error(`${sel} viewBox 无效：${svg.vb.join(' ')}`);
          if (Math.abs(svg.skew - 1) > 0.03) throw new Error(`${sel} 横向拉伸 skew=${svg.skew.toFixed(2)}`);
          const vbRatio = svg.vb[2] / svg.vb[3];
          const boxRatio = svg.box[0] / svg.box[1];
          if (Math.abs(vbRatio - boxRatio) > 0.08) {
            throw new Error(`${sel} viewBox 宽高比 ${vbRatio.toFixed(2)} 与盒子 ${boxRatio.toFixed(2)} 不一致`);
          }
          count++;
        }
        if (!visible && w >= 1024) throw new Error(`${sel} 在 ${w}px 下没有可见 SVG`);
      }
    }
    console.log(`${pixel ? 'Pixel Press' : 'S9'} ${w}px：页内小图 ${inlineCases.length} 页，${count} 张不拉伸`);
  } catch (err) {
    throw new Error(`${tab.url()}：${err.message}`, { cause: err });
  } finally {
    await tab.close();
  }
}

async function verify(pixel, w) {
  const tab = await browser.newPage({ viewport: { width: 1600, height: 960 }, reducedMotion: 'reduce' });
  const board = pixel ? 'pixel/pixel-press.html' : 'modern/s9-console-design.html';
  const root = !pixel && w <= 480 ? tab : tab.frameLocator(pixel ? '.pr-preview-iframe' : '.s9-preview-frame');
  let count = 0;
  try {
    await tab.goto(`${base}/${board}?w=${w}${pixel ? '#/' : '&route=/'}${cases[0].route}`);
    for (const item of cases) {
      const { route, prefix } = item;
      await tab.evaluate(({ pixel, route }) => {
        location.hash = '/' + (pixel ? route : S9.pages.find(p => p.route === '/' + route).id);
      }, { pixel, route });
      const side = root.locator(`.s9-${prefix}-head-side`);
      await side.waitFor({ state: 'visible', timeout: 10000 });
      count += await side.evaluate(inspect, { ...item, w });
    }
    console.log(`${pixel ? 'Pixel Press' : 'S9'} ${w}px：${cases.length} 页，${count} 张可见 SVG`);
  } catch (err) {
    throw new Error(`${tab.url()}：${err.message}`, { cause: err });
  } finally {
    await tab.close();
  }
}
try {
  for (const w of [360, 390, 480, 640, 768, 1023, 1024]) {
    await Promise.all([verify(false, w), verify(true, w), verifyInline(false, w), verifyInline(true, w)]);
  }
} finally {
  await browser.close();
  server.close();
}
