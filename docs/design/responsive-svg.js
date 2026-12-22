/* 设计板共享 · 按容器宽度重绘页头示意 SVG（S9 / PIXEL PRESS 共用）
   契约：保持 SVG 高度上限不变、图形与字号等比不拉伸，按当前宽度重算 viewBox 与元素坐标。
   - 窄屏时 viewBox 宽度随卡片宽度增长，内部各元素按新的坐标系重新排布（不横向拉伸字形与圆形）；
   - 未超过原宽度时按原坐标系原样输出；
   - 进 / 出设计板外壳时由渲染函数调用 HAM_RESPONSIVE_SVG.mount(root)，尺寸变化由 ResizeObserver 跟踪。 */
window.HAM_RESPONSIVE_SVG = (() => {
  const f = (v) => Math.round(v * 100) / 100;

  const relPath = (cmd, vals, sx) => `${cmd} ${vals.map((v, i) => (i % 2 === 0 ? f(v * sx) : v)).join(' ')}`;
  const wavePath = (startX, startY, segments, sx) => {
    let d = `M${f(startX)} ${startY}`;
    for (const [cmd, vals] of segments) d += ` ${relPath(cmd, vals, sx)}`;
    return d;
  };

  const drawWsPass = (vw) => {
    const r = vw - 8;
    const cx = vw / 2;
    const hGrid = [26, 56, 86, 116].map((y) => `M8 ${y}H${f(r)}`).join('');
    const vGrid = [0.2, 0.4, 0.6, 0.8].map((t) => `M${f(vw * t)} 20v108`).join('');
    return `
  <path d="${hGrid}" stroke="currentColor" stroke-opacity=".07"></path>
  <path d="${vGrid}" stroke="currentColor" stroke-opacity=".05"></path>
  <path d="M8 124H${f(r)}" stroke="currentColor" stroke-opacity=".45"></path>
  <path d="M10 124Q${f(cx)} -6 ${f(vw - 10)} 124" stroke="currentColor" stroke-opacity=".5" stroke-dasharray="3 4"></path>
  <path d="M${f(cx)} 124v-64" stroke="currentColor" stroke-opacity=".18" stroke-dasharray="2 4"></path>
  <rect x="${f(cx - 5)}" y="54" width="10" height="10" rx="1" stroke="currentColor" stroke-width="1.4"></rect>
  <path d="M${f(cx - 5)} 59h-7M${f(cx + 5)} 59h7M${f(cx - 3)} 54v-3M${f(cx + 3)} 54v-3" stroke="currentColor" stroke-opacity=".8"></path>
  <path d="M24 124v-15M18 113l6-4 6 4" stroke="currentColor" stroke-opacity=".7"></path>
  <path d="M18 124h12" stroke="currentColor" stroke-opacity=".5"></path>
  <text x="10" y="118" fill="currentColor" fill-opacity=".62" font-size="8.5" letter-spacing=".06em">AOS</text>
  <text x="${f(cx)}" y="45" text-anchor="middle" fill="currentColor" fill-opacity=".62" font-size="8.5" letter-spacing=".06em">TCA</text>
  <text x="${f(vw - 10)}" y="118" text-anchor="end" fill="currentColor" fill-opacity=".62" font-size="8.5" letter-spacing=".06em">LOS</text>
  <path d="M10 134H${f(vw - 10)}M10 134v5M${f(vw - 10)} 134v5" stroke="currentColor" stroke-opacity=".5"></path>
  <text x="${f(cx)}" y="150" text-anchor="middle" fill="currentColor" fill-opacity=".78" font-size="8.5" letter-spacing=".08em">PASS · 10–15 MIN</text>`;
  };

  const drawSstvScreen = (vw) => {
    const r = vw - 8;
    const sunX = 8 + (vw - 16) * (148 / 224);
    const sx = (vw - 64) / 176;
    const wave = wavePath(8, 88, [
      ['c', [20, -10, 34, -26, 54, -22]],
      ['s', [26, 14, 44, 10]],
      ['s', [30, -16, 48, -14]],
      ['s', [22, 6, 30, 8]],
    ], sx);
    const lines = [21, 34, 47, 60, 73, 86, 99, 112].map((y) => `M8 ${y}H${f(r)}`).join('');
    return `
  <rect x="8" y="8" width="${f(vw - 16)}" height="119" stroke="currentColor" stroke-opacity=".45"></rect>
  <path d="${lines}" stroke="currentColor" stroke-opacity=".08"></path>
  <circle cx="${f(sunX)}" cy="47" r="21" stroke="currentColor" stroke-opacity=".55"></circle>
  <path d="${wave}" stroke="currentColor" stroke-opacity=".45"></path>
  <path d="M8 94H${f(r)}" stroke="currentColor" stroke-width="2"></path>
  <circle cx="12" cy="94" r="2.6" fill="currentColor"></circle>
  <path d="M4 21h4M4 47h4M4 73h4M4 99h4M4 112h4" stroke="currentColor" stroke-opacity=".5"></path>
  <path d="M8 12v-3M8 12H5M${f(r)} 123v3M${f(r)} 123h3" stroke="currentColor" stroke-opacity=".6"></path>
  <path d="M8 123H${f(r)}" stroke="currentColor" stroke-opacity=".2" stroke-dasharray="2 4"></path>`;
  };

  const drawLrptOrbit = (vw) => {
    const left = 12;
    const right = vw - 12;
    const span = right - left;
    const vGrid = [32 / 276, 100 / 276, 176 / 276, 244 / 276]
      .map((t) => `M${f(left + span * t)} 18v78`).join('');
    const x1 = left + 14;
    const x2 = right - 14;
    const arcW = x2 - x1;
    const satX = right - 66;
    return `
      <path class="s9-lrpt-orb-grid" d="M${f(left)} 96H${f(right)}${vGrid}"></path>
      <path class="s9-lrpt-orb-grid" d="M${f(left)} 46H${f(right)}"></path>
      <path class="s9-lrpt-orb-arc" d="M${f(x1)} 86C${f(x1 + arcW * (48 / 246))} 8 ${f(x1 + arcW * (188 / 246))} 4 ${f(x2)} 78"></path>
      <circle class="s9-lrpt-orb-planet" cx="${f(vw / 2)}" cy="96" r="30"></circle>
      <path class="s9-lrpt-orb-link" d="M${f(satX)} 44L${f(left + 32)} 82"></path>
      <g class="s9-lrpt-orb-sat" transform="translate(${f(satX)} 44)">
        <rect x="-10" y="-5" width="20" height="10" rx="1"></rect>
        <path d="M-18-5h8v10h-8zM10-5h8v10h-8z"></path>
        <path d="M0-5V-9"></path>
      </g>
      <g class="s9-lrpt-orb-gnd" transform="translate(${f(left + 32)} 82)">
        <path d="M0 0v14M-7 0h14M0 0l-5-9M0 0l5-9"></path>
        <circle cx="0" cy="16" r="2"></circle>
      </g>
      <text class="s9-lrpt-orb-label" x="${f(satX + 10)}" y="34">SAT</text>
      <text class="s9-lrpt-orb-label" x="18" y="108">GND</text>`;
  };

  const drawWfStrip = (vw) => {
    const barW = vw - 62;
    const mx = vw - 50;
    const sx = (vw - 85) / 215;
    const wave1 = wavePath(16, 97, [
      ['c', [18, -6, 26, 5, 42, -1]],
      ['s', [23, -10, 38, -3]],
      ['s', [25, 9, 40, 2]],
      ['s', [30, -8, 45, -1]],
      ['s', [34, 7, 50, 0]],
    ], sx);
    const wave2 = wavePath(16, 104, [
      ['c', [20, -4, 30, 4, 46, -1]],
      ['s', [27, -7, 42, -1]],
      ['s', [28, 6, 44, 1]],
      ['s', [32, -5, 48, 0]],
      ['s', [30, 2, 42, -1]],
    ], sx);
    const bars = [14, 30, 46, 62, 78].map((y) => `<rect x="16" y="${y}" width="${f(barW)}" height="7"></rect>`).join('');
    const pulses = [14, 30, 46, 62, 78].map((y) => `<rect x="16" y="${y}" width="11" height="7"></rect>`).join('');
    return `
  <rect class="s9-wf-strip-paper" x=".5" y=".5" width="${f(vw - 1)}" height="115" stroke="currentColor" stroke-opacity=".5"></rect>
  <g fill="currentColor">
    <g opacity=".82">${bars}</g>
    <g class="s9-wf-strip-pulse">${pulses}</g>
  </g>
  <path d="${wave1}" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-opacity=".7"></path>
  <path d="${wave2}" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-opacity=".35"></path>
  <path d="M${f(mx)} 8v98" stroke="currentColor" stroke-opacity=".5" stroke-dasharray="2 4"></path>
  <path d="M${f(mx - 4)} 8h8M${f(mx)} 8v6" stroke="currentColor" stroke-opacity=".85" stroke-width="1.4"></path>
  <g fill="currentColor" font-family="var(--font-mono)" font-size="8" letter-spacing=".06em">
    <text x="16" y="112" fill-opacity=".62">PHASING · 5%</text>
    <text x="${f(vw - 8)}" y="16" text-anchor="end" fill-opacity=".62">SCAN</text>
  </g>`;
  };

  const drawAptScan = (vw) => {
    const cx = vw - 59;
    const boxRight = vw - 18;
    const boxW = vw - 62;
    const sx = (vw - 106) / 194;
    const waveA = wavePath(68, 56, [
      ['c', [14, -6, 22, 4, 34, -1]],
      ['s', [20, -9, 32, -3]],
      ['s', [20, 8, 32, 2]],
      ['s', [24, -8, 36, -2]],
      ['s', [20, 8, 32, 2]],
      ['s', [22, -8, 28, -4]],
    ], sx);
    const waveB = wavePath(68, 62, [
      ['c', [12, -4, 20, 3, 30, -1]],
      ['s', [18, -7, 28, -2]],
      ['s', [18, 7, 28, 2]],
      ['s', [20, -6, 30, -1]],
      ['s', [20, 7, 30, 2]],
      ['s', [22, -5, 26, -2]],
    ], sx);
    const vGrid = [0.2, 0.4, 0.6, 0.8].map((t) => `M${f(vw * t)} 0v142`).join('');
    const ticks = [0, 1, 2, 3, 4, 5, 6]
      .map((i) => { const x = f(vw - 68 + i * 6); return `M${x} 44v22M${x} 86v22`; }).join('');
    const mid = (44 + boxRight) / 2;
    return `
  <rect x=".5" y=".5" width="${f(vw - 1)}" height="141" stroke="currentColor" stroke-opacity=".42"></rect>
  <g stroke="currentColor" stroke-opacity=".06">
    <path d="M0 30H${f(vw)}M0 60H${f(vw)}M0 90H${f(vw)}M0 120H${f(vw)}"></path>
    <path d="${vGrid}"></path>
  </g>
  <g fill="currentColor" font-family="var(--font-mono)" font-size="8" letter-spacing=".06em">
    <text x="12" y="16" fill-opacity=".62">137 MHz · FM</text>
    <text x="${f(vw - 12)}" y="16" text-anchor="end" fill-opacity=".62">APT · 2400 Hz</text>
  </g>
  <g stroke="currentColor" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M${f(cx - 5)} 27l5-5 5 5-5 5z"></path>
    <path d="M${f(cx - 10)} 22l-4-4M${f(cx + 5)} 32l4 4"></path>
    <path d="M${f(cx)} 27v6"></path>
  </g>
  <path d="M${f(cx - 5)} 35c-2 10-14 16-28 18" stroke="currentColor" stroke-opacity=".45" stroke-dasharray="2 4"></path>
  <path d="M18 37H${f(boxRight)}M18 84H${f(boxRight)}" stroke="currentColor" stroke-opacity=".22"></path>
  <g fill="currentColor" font-family="var(--font-mono)" font-size="8" letter-spacing=".06em">
    <text x="12" y="34" fill-opacity=".78">A · VIS</text>
    <text x="12" y="81" fill-opacity=".78">B · IR</text>
  </g>
  <g stroke="currentColor">
    <rect x="44" y="42" width="${f(boxW)}" height="26" stroke-opacity=".35"></rect>
    <rect x="44" y="84" width="${f(boxW)}" height="26" stroke-opacity=".35"></rect>
    <rect x="49" y="48" width="13" height="7" fill="currentColor" fill-opacity=".92" stroke="none"></rect>
    <rect x="49" y="90" width="13" height="7" fill="currentColor" fill-opacity=".92" stroke="none"></rect>
    <g stroke-opacity=".55" stroke-linecap="round">
      <path d="${waveA}"></path>
      <path d="${waveB}"></path>
      <path d="${waveA.replace(/^M68 56/, 'M68 98')}"></path>
      <path d="${waveB.replace(/^M68 62/, 'M68 104')}"></path>
    </g>
    <g stroke-opacity=".3" stroke-dasharray="1 3">
      <path d="${ticks}"></path>
    </g>
  </g>
  <path d="M${f(vw - 50)} 36v98" stroke="currentColor" stroke-opacity=".6" stroke-dasharray="2 4"></path>
  <path d="M${f(vw - 54)} 36h8M${f(vw - 50)} 36v5" stroke="currentColor" stroke-opacity=".9" stroke-width="1.2"></path>
  <g stroke="currentColor" stroke-opacity=".45">
    <path d="M44 124H${f(boxRight)}M44 124v4M${f(mid)} 124v4M${f(boxRight)} 124v4"></path>
  </g>
  <g fill="currentColor" font-family="var(--font-mono)" font-size="8" letter-spacing=".05em">
    <text x="44" y="138" fill-opacity=".62">0</text>
    <text x="${f(mid)}" y="138" text-anchor="middle" fill-opacity=".62">455</text>
    <text x="${f(boxRight)}" y="138" text-anchor="end" fill-opacity=".62">909 px / LINE</text>
  </g>`;
  };

  const drawSatSky = (vw) => {
    const cx = vw / 2;
    const rx = vw / 2 - 28;
    const rx1 = rx * (82 / 112);
    const rx2 = rx * (52 / 112);
    const left = cx - rx;
    const right = cx + rx;
    const midL = cx - rx * (68 / 112);
    const midR = cx + rx * (68 / 112);
    const passL = cx - rx * (80 / 112);
    const passR = cx + rx * (80 / 112);
    const ctrl = rx * (44 / 112);
    const label30 = cx - rx * (80 / 112);
    const label45 = cx - rx * (68 / 112);
    const label135 = cx + rx * (64 / 112);
    return `
  <path d="M14 122H${f(vw - 14)}" stroke="currentColor" stroke-opacity=".45"></path>
  <path d="M${f(left)} 122a${f(rx)} 96 0 0 1 ${f(rx * 2)} 0" stroke="currentColor" stroke-opacity=".35"></path>
  <path d="M${f(cx - rx1)} 122a${f(rx1)} 62 0 0 1 ${f(rx1 * 2)} 0" stroke="currentColor" stroke-opacity=".16" stroke-dasharray="2 4"></path>
  <path d="M${f(cx - rx2)} 122a${f(rx2)} 34 0 0 1 ${f(rx2 * 2)} 0" stroke="currentColor" stroke-opacity=".16" stroke-dasharray="2 4"></path>
  <path d="M${f(left)} 122h-7M${f(label45)} 96l-5-4M${f(cx)} 26v-6M${f(label135)} 96l5-4M${f(right)} 122h7" stroke="currentColor" stroke-opacity=".4"></path>
  <text x="14" y="137" fill="currentColor" fill-opacity=".55" font-size="8" letter-spacing=".06em">0°</text>
  <text x="${f(label45)}" y="112" fill="currentColor" fill-opacity=".42" font-size="8">045</text>
  <text x="${f(cx - 4)}" y="18" fill="currentColor" fill-opacity=".42" font-size="8">090</text>
  <text x="${f(label135)}" y="112" fill="currentColor" fill-opacity=".42" font-size="8">135</text>
  <text x="${f(vw - 34)}" y="137" fill="currentColor" fill-opacity=".55" font-size="8">180</text>
  <text x="${f(label30)}" y="64" fill="currentColor" fill-opacity=".32" font-size="7.5">30°</text>
  <text x="${f(cx - 10)}" y="44" fill="currentColor" fill-opacity=".32" font-size="7.5">60°</text>
  <path d="M${f(passL)} 122C${f(cx - ctrl)} 40 ${f(cx + ctrl)} 40 ${f(passR)} 122" stroke="var(--blue)" stroke-opacity=".7" stroke-dasharray="3 4"></path>
  <rect x="${f(cx - 6)}" y="46" width="12" height="12" rx="1" stroke="var(--accent)" stroke-width="1.4"></rect>
  <path d="M${f(cx - 6)} 52h-6M${f(cx + 6)} 52h6M${f(cx - 2)} 46v-4M${f(cx + 2)} 46v-4" stroke="var(--accent)" stroke-opacity=".8"></path>
  <path d="M22 122v-15M15 112l7-5 7 5M17 122h10" stroke="currentColor" stroke-opacity=".75"></path>
  <text x="${f(passL)}" y="134" text-anchor="middle" fill="currentColor" fill-opacity=".6" font-size="8" letter-spacing=".05em">AOS</text>
  <text x="${f(cx)}" y="40" text-anchor="middle" fill="currentColor" fill-opacity=".72" font-size="8" letter-spacing=".05em">TCA</text>
  <text x="${f(passR)}" y="134" text-anchor="middle" fill="currentColor" fill-opacity=".6" font-size="8" letter-spacing=".05em">LOS</text>
  <path d="M${f(left)} 141H${f(right)}M${f(left)} 141v4M${f(right)} 141v4" stroke="currentColor" stroke-opacity=".4"></path>
  <text x="${f(cx)}" y="152" text-anchor="middle" fill="currentColor" fill-opacity=".72" font-size="8" letter-spacing=".08em">SKY PLOT · ~10 MIN · 示意</text>`;
  };

  const specs = [
    { sel: '.s9-ws-pass-svg', vw: 280, vh: 156, maxH: 165, draw: drawWsPass },
    { sel: '.s9-sv-screen-svg', vw: 240, vh: 135, maxH: 167, draw: drawSstvScreen },
    { sel: '.s9-lrpt-orbit > svg', vw: 300, vh: 112, maxH: 112, draw: drawLrptOrbit },
    { sel: '.s9-wf-strip-svg', vw: 300, vh: 116, maxH: 192, draw: drawWfStrip },
    { sel: '.s9-apt-scan-svg', vw: 300, vh: 142, maxH: 235, draw: drawAptScan },
    { sel: '.s9-sat-sky', vw: 280, vh: 154, maxH: 174, draw: drawSatSky },
  ];

  const specOf = (el) => specs.find((spec) => el.matches(spec.sel));
  const lastWidth = new WeakMap();
  const watched = new WeakSet();
  const redraw = (el, force = false) => {
    const spec = specOf(el);
    if (!spec) return;
    const w = el.getBoundingClientRect().width;
    if (!w || w < 1) return;
    const prev = lastWidth.get(el);
    if (!force && prev !== undefined && Math.abs(prev - w) < 0.25) return;
    lastWidth.set(el, w);
    const naturalH = (w * spec.vh) / spec.vw;
    const displayH = Math.min(spec.maxH, naturalH);
    const vw = (spec.vh * w) / displayH;
    el.setAttribute('viewBox', `0 0 ${f(vw)} ${spec.vh}`);
    el.innerHTML = spec.draw(vw);
  };

  const observer = typeof ResizeObserver !== 'undefined'
    ? new ResizeObserver((entries) => {
      for (const entry of entries) redraw(entry.target);
    })
    : null;

  const mount = (root = document) => {
    for (const spec of specs) {
      root.querySelectorAll(spec.sel).forEach((el) => {
        if (!watched.has(el)) {
          watched.add(el);
          if (observer) observer.observe(el);
        }
        redraw(el, true);
      });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => mount());
  } else {
    mount();
  }
  if (!observer) window.addEventListener('resize', () => mount());

  return { mount };
})();
