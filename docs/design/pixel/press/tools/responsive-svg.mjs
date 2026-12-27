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
  pol: 'polarization', fl: 'feedline', bn: 'balun', cn: 'connectors', amp: 'amplifier',
};
const spec = fs.readFileSync(new URL('modern/s9-console-design-spec.md', design), 'utf8');
const rows = [...spec.matchAll(/^\| `(\.s9-[^`]+)`[^|]*\| (\d+) × (\d+) \| (\d+) \|/gm)];
const cases = Object.entries(routes).map(([prefix, route]) => {
  const charts = rows.filter(([, sel]) => sel.startsWith(`.s9-${prefix}-`))
    .map(([, sel, vw, vh, maxH]) => ({ sel, vw: +vw, vh: +vh, maxH: +maxH }));
  const expectedCharts = prefix === 'wlab' ? 5 : prefix === 'amp' ? 2 : 1;
  assert.equal(charts.length, expectedCharts, `${route}：请核对规范 §3.8`);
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
  // 两板这六页在 1024px 仍纵排。S9 手机壳内的 innerWidth 是外层窗口宽度，断点要看预览宽。
  const desktop = ['wp', 'pol', 'fl', 'bn', 'cn', 'amp'].includes(prefix) ? 1025 : 1024;
  const stacked = w < desktop;
  if (stacked) near(width(side), width(head), '侧栏与页头');
  else if (width(side) >= width(head)) throw new Error(`${prefix} 在 ${w}px 应恢复桌面分栏`);
  for (const el of [document.documentElement, ...document.querySelectorAll('.s9-mobile-screen,.s9-page,.pp-s9-embed'), head]) {
    if (el.scrollWidth > el.clientWidth) throw new Error(`${el.className} 横向溢出 ${el.scrollWidth - el.clientWidth}px`);
  }
  // 简版与完整图必须互斥，不能把隐藏 SVG 的零高度当成合格。
  const panel = { muf: 'gate', wp: 'link', pol: 'scope', fl: 'gauge' }[prefix];
  if (panel) {
    const full = `.s9-${prefix}-${panel}`;
    const lite = side.querySelector(`${full}-lite`);
    near(width(lite), w <= 720 ? width(side) : 0, '速览宽度');
    if (w <= 720) {
      near(width(side.querySelector(full)), 0, '收起完整示意');
      if (prefix === 'pol' || prefix === 'fl') {
        const entries = [...lite.querySelectorAll(':scope > span')].filter(el => width(el) > 0);
        near(entries.length, prefix === 'pol' ? 4 : 5, '可见速览项数');
      }
      return 0;
    }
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
      // 极化与馈线的桌面侧栏也可能比原稿宽，按实测图宽和高度上限反推。
      near(box.width, Math.max(vw, sw * vh / maxH), 'viewBox 宽');
      near(height, Math.min(maxH, sw * vh / vw), '渲染高度');
      if (prefix === 'pol') {
        const ring = svg.querySelector('.s9-pol-s-ring');
        near(ring.cx.baseVal.value, box.width / 2, '极化环居中');
        near(ring.r.baseVal.value, 64, '极化环半径');
        near(svg.querySelector('.s9-pol-s-h').getTotalLength(), 136, '水平矢量长度');
      }
      if (prefix === 'fl') {
        const dots = svg.querySelectorAll('.s9-fl-g-dot');
        near(dots.length, 4, '驻波表实心点数');
        for (const [i, x] of [28, 119, 179, 255].entries()) {
          near(dots[i].cx.baseVal.value, 28 + (x - 28) * (box.width - 48) / 272, '驻波表点位');
          near(dots[i].r.baseVal.value, 4, '驻波表圆点半径');
        }
        near(svg.querySelector('.s9-fl-g-red').x2.baseVal.value, box.width - 20, '驻波表右端');
      }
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

// 先验收真实布局，再在同一节点跨过原稿宽度，防止只在重绘分支替换了图形或边距。
async function inspectAnchors(svg, { prefix, w, vw, vh, maxH }) {
  const near = (actual, expected, label, tolerance = 0.05) => {
    if (!(Math.abs(actual - expected) < tolerance)) throw new Error(`${label}：${actual} ≠ ${expected}`);
  };
  const check = () => {
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) throw new Error(`${prefix} 示意图不可见`);
    const box = svg.viewBox.baseVal;
    const one = sel => svg.querySelector(sel);
    // 换回根 SVG 的坐标，保留图元自身与父组的变换；只看 getBBox 会漏掉飞机缩放或车轮平移。
    const inverse = svg.getScreenCTM().inverse();
    const bounds = el => {
      const { left, top, right, bottom } = el.getBoundingClientRect();
      const { x, y } = new DOMPoint(left, top).matrixTransform(inverse);
      const end = new DOMPoint(right, bottom).matrixTransform(inverse);
      return { x, y, width: end.x - x, height: end.y - y };
    };
    const pointAt = (path, t) => path.getPointAtLength(t * path.getTotalLength())
      .matrixTransform(inverse.multiply(path.getScreenCTM()));
    const circleAt = (el, x, y, r, label) => {
      near(el.r.baseVal.value, r, `${label}半径`);
      const b = bounds(el);
      near(b.width, 2 * r, `${label}宽`);
      near(b.height, 2 * r, `${label}高`);
      near(b.x + r, x, `${label}圆心横坐标`);
      near(b.y + r, y, `${label}圆心纵坐标`);
    };
    if (prefix === 'fl') {
      const end = pointAt(one('.s9-fl-g-red'), 1);
      const arrow = one('.s9-fl-g-open');
      const b = bounds(arrow);
      near(b.width, 7, '驻波表开口箭头宽');
      near(b.height, 8, '驻波表开口箭头高');
      const tip = pointAt(arrow, 0.5);
      near(tip.x, b.x + b.width, '驻波表箭尖朝右');
      near(tip.x, end.x - 4, '驻波表箭尖距红段右端');
      near(tip.y, end.y, '驻波表箭尖对齐红段');
    } else if (prefix === 'dxp') {
      const route = vw === 220;
      const name = route ? 'D1' : '页头';
      const sel = `.s9-dxp-${route ? 'route' : 'strip'}`;
      near(rect.height, vh, `${name} 航线高度`);
      near(box.width, rect.width, `${name} 航线画幅`);
      near(box.height, vh, `${name} 航线画幅高度`);
      const line = one(':scope > path');
      const inset = route ? 4 : 2;
      const y = route ? 20 : 16;
      const start = pointAt(line, 0);
      const peak = pointAt(line, 0.5);
      const end = pointAt(line, 1);
      near(start.x, inset, `${name} 航线起点`);
      near(start.y, y, `${name} 航线起点高度`);
      near(peak.x, box.width / 2, `${name} 航线弧顶居中`);
      near(peak.y, route ? 8 : 7, `${name} 航线弧顶高度`);
      near(end.x, box.width - inset, `${name} 航线终点`);
      near(end.y, y, `${name} 航线终点高度`);
      circleAt(one(`${sel}-end`), end.x, end.y, route ? 2.6 : 2.4, `${name} 终点`);
      const plane = bounds(one(`${sel}-plane`));
      near(plane.width, route ? 16.2 : 13.6, `${name} 飞机宽`);
      near(plane.height, route ? 12.6 : 9.6, `${name} 飞机高`);
      near(plane.x, box.width / 2 - (route ? 9.3 : 9.6), `${name} 飞机左缘`);
      near(plane.y, route ? 3.7 : 2.4, `${name} 飞机上缘`);
    } else if (prefix === 'bn') {
      const cores = svg.querySelectorAll('.s9-bn-fg-core');
      const coils = svg.querySelectorAll('.s9-bn-fg-coil');
      const cx = box.width / 2 - 10;
      for (const [i, x] of [cx - 4, cx + 4].entries()) {
        near(cores[i].x1.baseVal.value, x, '巴伦磁芯位置');
        near(coils[i].getPointAtLength(0).x, x, '绕组接点');
        near(coils[i].getBBox().width, 10, '绕组宽度');
      }
      near(one('.s9-bn-fg-shield').x2.baseVal.value, cx - 32, '同轴屏蔽层终点');
      const load = one('.s9-bn-fg-load').getBBox();
      near(load.x, box.width - 58, '平衡端接点');
      near(load.width, 30, '平衡端长度');
    } else if (prefix === 'cn') {
      const shell = one('.s9-cn-xs-shell').getBBox();
      const face = one('.s9-cn-xs-face').x1.baseVal.value;
      near(face, box.width - 38, '防水端面右边距');
      near(shell.x + shell.width, face, '外壳与端面接合');
      near(shell.width, 104, '接头外壳宽度');
      near(one('.s9-cn-xs-nut').getBBox().width, 18, '螺母宽度');
      near(one('.s9-cn-xs-crimp').cx.baseVal.value, shell.x, '压接点与外壳接合');
      const pin = one('.s9-cn-xs-pin').getBBox();
      near(pin.x, 18, '中心针左边距');
      near(pin.x + pin.width, face + 2, '中心针伸出量');
    } else if (prefix === 'gnd') {
      const mast = one('.s9-gnd-map-mast').getBBox();
      near(mast.width, 8, '接地桅杆宽');
      near(mast.height, 140, '接地桅杆高');
      const boxes = [...svg.querySelectorAll('.s9-gnd-map-box')].map(bounds);
      near(boxes[0].width, 30, '同轴避雷器宽');
      near(boxes[1].width, 58, '电台宽');
      near(boxes[2].width, 30, 'SPD 宽');
      const bus = one('.s9-gnd-map-bus').getBBox();
      near(bus.x, 48, '汇流排左端');
      near(bus.x + bus.width, box.width - 50, '汇流排右端');
      near(svg.querySelectorAll('.s9-gnd-pin').length, 0, '图钉属于外层容器');
      const pins = svg.parentElement.querySelectorAll('.s9-gnd-pin');
      near(pins.length, 7, '接地图钉数');
      const cx = one('.s9-gnd-map-node').cx.baseVal.value;
      const targets = [[boxes[1].x + 27.2, 141.7], [boxes[2].x + 14.7, 141.7],
        [Math.max(70, cx - 130), 202], [cx + 46, 236]];
      for (const [i, [x, y]] of targets.entries()) {
        const pin = bounds(pins[i + 3]);
        // HTML 图钉按父盒百分比定位，保留两位小数。
        near(pin.x + pin.width / 2, x, `接地图钉 ${i + 4} 横坐标`, 0.2);
        near(pin.y + pin.height / 2, y, `接地图钉 ${i + 4} 纵坐标`, 0.2);
      }
    } else if (prefix === 'mob') {
      near(one('.s9-mob-car-body').getBBox().width, 334, '车身宽');
      const wheels = svg.querySelectorAll('.s9-mob-car-wheel');
      near(wheels.length, 2, '车轮数');
      for (const [i, x] of [94, 288].entries()) {
        circleAt(wheels[i], x + (box.width - 380) / 2, 178, 17, `车轮 ${i + 1}`);
      }
      const road = one('.s9-mob-car-road').getBBox();
      near(road.x, 6, '公路左端');
      near(road.x + road.width, box.width - 6, '公路右端');
      near(svg.parentElement.querySelectorAll('.s9-mob-pin').length, 5, '车载图钉数');
    } else if (prefix === 'por') {
      const tent = one('.s9-por-scene-tent').getBBox();
      near(tent.width, 44, '帐篷宽');
      near(tent.height, 30, '帐篷高');
      near(one('.s9-por-scene-sun').r.baseVal.value, 18, '太阳半径');
      near(one('.s9-por-scene-sun').cx.baseVal.value, box.width - 68, '太阳右锚');
      const ground = one('.s9-por-scene-ground').getBBox();
      near(ground.width, box.width, '地面宽度');
      near(svg.parentElement.querySelectorAll('.s9-por-pin').length, 4, '户外图钉数');
    } else if (prefix === 'safe') {
      near(one('.s9-safe-near').r.baseVal.value, 44, '近场半径');
      const beam = one('.s9-safe-beam').getBBox();
      near(beam.x, 168, '主方向左端');
      near(beam.x + beam.width, box.width - 56, '主方向右端');
      const person = one('.s9-safe-person circle');
      near(person.r.baseVal.value, 7, '人员头半径');
      const toUser = (el, x) => {
        const m = svg.getScreenCTM().inverse().multiply(el.getScreenCTM());
        return new DOMPoint(x, 0).matrixTransform(m).x;
      };
      near(toUser(person, person.cx.baseVal.value), box.width - 54, '人员右锚');
    } else if (prefix === 'af') {
      const site = one('.s9-af-svg-site').getBBox();
      near(site.x, 16, '场地边界左端');
      near(site.width, box.width - 32, '场地边界宽度');
      const house = one('.s9-af-svg-neighbor path').getBBox();
      near(house.width, 30, '邻居房屋宽');
      near(house.height, 23, '邻居房屋高');
      near(one('.s9-af-svg-tower').getBBox().width, 24, '铁塔宽');
      near(one('.s9-af-svg-tower').getBBox().height, 134, '铁塔高');
      near(one('.s9-af-svg-yagi').getBBox().width, 86, '八木宽');
      near(one('.s9-af-svg-dipole').getBBox().width, 100, '东西偶极宽');
      near(one('.s9-af-svg-dipole-alt').getBBox().height, 92, '南北偶极长');
      near(one('.s9-af-svg-control').getBBox().width, 32.5, '旋转器控制宽');
      near(one('.s9-af-svg-height').getBBox().height, 92, '高度箭头高');
      const dim = one('.s9-af-svg-dim').getBBox();
      near(dim.x, 104, '间距箭头左端');
      near(dim.x + dim.width, box.width - 150, '间距箭头右端');
      near(Number(one('.s9-af-svg-key circle').getAttribute('r')), 8.5, '锚点圆半径');
    } else if (prefix === 'ai') {
      const ground = one('.s9-ai-svg-ground path').getBBox();
      near(ground.x, 8, '地面左端');
      near(ground.width, box.width - 16, '地面宽度');
      const s1 = one('.s9-ai-svg-s1').getBBox();
      near(s1.width, 28, '便携撑杆宽');
      near(s1.height, 72, '便携撑杆高');
      const s2 = one('.s9-ai-svg-s2').getBBox();
      near(s2.width, 80, '桅杆宽');
      near(s2.height, 102, '桅杆高');
      const s3 = one('.s9-ai-svg-s3').getBBox();
      near(s3.width, 48, '铁塔宽');
      near(s3.height, 141, '铁塔高');
      const roof = one('.s9-ai-svg-shack path').getBBox();
      near(roof.width, 32, '小屋宽');
      near(roof.height, 25, '小屋高');
      near(one('.s9-ai-svg-bolt').getBBox().width, 15, '电力线闪电宽');
      const circles = svg.querySelectorAll('.s9-ai-svg-key circle');
      near(circles.length, 4, '架设圆标数');
      const extra = box.width - 320;
      const marks = [[96 + extra * 0.45, 90], [108 + extra * 0.45, 142], [294 + extra, 132], [44, 44]];
      for (const [i, [x, y]] of marks.entries()) {
        circleAt(circles[i], x, y, 9, `架设圆标 ${i + 1}`);
      }
    } else if (prefix === 'nvis') {
      near(box.width, Math.max(300, rect.width * 176 / 160), '天顶盘 viewBox 宽');
      near(rect.height, Math.min(160, rect.width * 176 / 300), '天顶盘高度');
      const cx = box.width / 2;
      const ring = one('.s9-nvis-ring--outer');
      near(ring.cx.baseVal.value, cx, '天顶盘居中');
      near(ring.r.baseVal.value, 72, '天顶盘半径');
      const ticks = one('.s9-nvis-disc-tick');
      near(ticks.getTotalLength(), 24, '四根刻度总长');
      // 取四根刻度中点避开子路径交界，换到屏幕坐标后和实际外环对照。
      const outer = ring.getBoundingClientRect();
      const scale = rect.height / 176;
      near(outer.width, 144 * scale, '天顶盘直径');
      for (const [i, [dx, dy]] of [[0, -75], [-75, 0], [75, 0], [0, 75]].entries()) {
        const point = ticks.getPointAtLength(6 * i + 3).matrixTransform(ticks.getScreenCTM());
        near(point.x, outer.left + outer.width / 2 + dx * scale, '天顶盘刻度横坐标');
        near(point.y, outer.top + outer.height / 2 + dy * scale, '天顶盘刻度纵坐标');
      }
      const arrow = one('.s9-nvis-beam-head').getBBox();
      near(arrow.x, cx - 5, '天顶箭头左端');
      near(arrow.width, 10, '天顶箭头宽度');
      near(arrow.height, 9, '天顶箭头高度');
      near(one('.s9-nvis-beam').getPointAtLength(0).x, cx, '天顶射线居中');
    }
  };
  if (prefix === 'nvis' && w <= 1100) {
    const width = sel => svg.closest(sel).getBoundingClientRect().width;
    near(width('.s9-nvis-disc'), width('.s9-nvis-head'), '纵排天顶盘与页头');
  }
  check();
  if (w !== 1024) return;
  const original = svg.style.width;
  const probes = prefix === 'nvis' ? [120, 300, null]
    : prefix === 'ai' || prefix === 'af' ? [400, 480, null]
      : [vw, vw + 1, vw - 1, vw, null];
  for (const width of probes) {
    svg.style.width = width ? `${width}px` : original;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    if (width) {
      near(svg.getBoundingClientRect().width, width, '临界图宽');
      if (maxH) {
        near(svg.viewBox.baseVal.width, Math.max(vw, width * vh / maxH), '临界 viewBox 宽');
      }
    }
    check();
  }
}

const browser = await chromium.launch();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;

// 页内示意小图及天顶盘：viewBox 宽高比跟随元素盒子、移除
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
  { route: 'dxpedition', selectors: ['.s9-dxp-route-line > svg', '.s9-dxp-strip-line > svg'] },
  { route: 'antenna-analyzer', selectors: ['.s9-anz-fig', '.s9-anz-chart-svg', '.s9-anz-sweep-svg'] },
  { route: 'vna', selectors: ['.s9-vna-screen-svg'] },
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
        if (route === 'dxpedition' || (index === 0 && (!pixel || route === 'muf' || route === 'nvis'))) {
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
        if (route === 'nvis') await target.evaluate(inspectAnchors, { prefix: route, w });
        if (route === 'dxpedition') {
          const d1 = sel === '.s9-dxp-route-line > svg';
          await root.locator(sel).evaluate(inspectAnchors, { prefix: 'dxp', w, vw: d1 ? 220 : 140, vh: d1 ? 28 : 22 });
        }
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

async function verify(pixel, w, pages = cases) {
  const tab = await browser.newPage({ viewport: { width: 1600, height: 960 }, reducedMotion: 'reduce' });
  const board = pixel ? 'pixel/pixel-press.html' : 'modern/s9-console-design.html';
  const root = !pixel && w <= 480 ? tab : tab.frameLocator(pixel ? '.pr-preview-iframe' : '.s9-preview-frame');
  let count = 0;
  try {
    await tab.goto(`${base}/${board}?w=${w}${pixel ? '#/' : '&route=/'}${pages[0].route}`);
    for (const item of pages) {
      const { route, prefix } = item;
      await tab.evaluate(({ pixel, route }) => {
        location.hash = '/' + (pixel ? route : S9.pages.find(p => p.route === '/' + route).id);
      }, { pixel, route });
      const side = root.locator(`.s9-${prefix}-head-side`);
      await side.waitFor({ state: 'visible', timeout: 10000 });
      const visible = await side.evaluate(inspect, { ...item, w });
      count += visible;
      if (visible && ['fl', 'bn', 'cn', 'af', 'ai', 'gnd', 'mob', 'por', 'safe'].includes(prefix)) {
        const { sel, vw, vh, maxH } = item.charts[0];
        await side.locator(sel).evaluate(inspectAnchors, { prefix, w, vw, vh, maxH });
      }
    }
    console.log(`${pixel ? 'Pixel Press' : 'S9'} ${w}px：${pages.length} 页，${count} 张可见 SVG`);
  } catch (err) {
    throw new Error(`${tab.url()}：${err.message}`, { cause: err });
  } finally {
    await tab.close();
  }
}
try {
  const antenna = cases.filter(({ prefix }) => ['pol', 'fl', 'bn', 'cn'].includes(prefix));
  for (const w of [720, 721, 1025]) {
    await Promise.all([verify(false, w, antenna), verify(true, w, antenna)]);
  }
  for (const w of [360, 390, 480, 640, 768, 1023, 1024]) {
    await Promise.all([verify(false, w), verify(true, w), verifyInline(false, w), verifyInline(true, w)]);
  }
} finally {
  await browser.close();
  server.close();
}
