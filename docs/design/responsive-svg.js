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

  /* ---------- 其余 20 个页头图例 / 示意 SVG 的宽度重绘 ----------
     约定同上：viewBox 高度不变，字号 / 描边 / 圆半径保持原单位，只按新宽度重排横向坐标。
     - 场景 / 平面 / 波形图：横向仿射映射（x' = a + b * x，含路径 dx、h、弧 rx 与矩形宽度）；
     - 流程台 / 仪器台 / 分段尺：盒宽与图标保持原尺寸，只拉伸连接线与间距；
     - 史密斯小盘：圆图保持正圆并居中，只延长横轴。 */

  const PATH_ARITY = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

  // 路径 d 的横向仿射变换：x' = a + b * x；相对命令的 dx / h / 弧 rx 同乘 b，纵向坐标不动。
  // keepArcs 时弧 rx 保持原值，避免圆形 / 圆角路径被压成椭圆。
  const pathMapX = (d, a, b, keepArcs = false) => {
    const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g) || [];
    let out = '';
    let i = 0;
    while (i < tokens.length) {
      const cmd = tokens[i++];
      if (!/^[a-zA-Z]$/.test(cmd)) continue;
      const upper = cmd.toUpperCase();
      const arity = PATH_ARITY[upper] || 0;
      const args = [];
      while (i < tokens.length && !/^[a-zA-Z]$/.test(tokens[i])) args.push(Number(tokens[i++]));
      if (!arity || !args.length) { out += cmd; continue; }
      const rel = cmd === cmd.toLowerCase();
      const mapped = [];
      for (let k = 0; k < args.length; k += arity) {
        const c = args.slice(k, k + arity);
        if (upper === 'H') c[0] = rel ? b * c[0] : a + b * c[0];
        else if (upper === 'A') {
          if (!keepArcs) c[0] = b * c[0];
          c[5] = rel ? b * c[5] : a + b * c[5];
        } else if (upper !== 'V') {
          for (let j = 0; j < c.length; j += 2) c[j] = rel ? b * c[j] : a + b * c[j];
        }
        mapped.push(c.map((v) => f(v)).join(' '));
      }
      out += `${cmd} ${mapped.join(' ')}`;
    }
    return out;
  };

  // 把一段 SVG 内部标记整体做横向仿射变换：位置按 a + b * x，圆半径 / 字号 / 描边不动。
  const markupMapX = (markup, a, b, opts = {}) => {
    const keepRectWidth = Boolean(opts.keepRectWidth);
    const attrRe = (name) => new RegExp(`(\\s${name}\\s*=\\s*")([^"]*)(")`);
    return markup.replace(/<([a-zA-Z][\w:-]*)((?:[^<>"']|"[^"]*"|'[^']*')*?)(\/?>)/g, (full, tag, attrs, close) => {
      const t = tag.toLowerCase();
      let next = attrs;
      const read = (name) => {
        const m = next.match(attrRe(name));
        return m ? m[2] : null;
      };
      const write = (name, value) => {
        const re = attrRe(name);
        if (re.test(next)) next = next.replace(re, `$1${value}$3`);
        else next += ` ${name}="${value}"`;
      };
      const num = (v) => f(a + b * Number(v));
      if (t === 'path') {
        const d = read('d');
        // 有锚点的符号只跟随锚点平移，不缩放路径本身。
        const anchor = opts.pathAnchors?.[read('class')];
        if (d) write('d', anchor === undefined
          ? pathMapX(d, a, b, Boolean(opts.keepArcs))
          : pathMapX(d, num(anchor) - anchor, 1));
      } else if (t === 'rect') {
        const w = Number(read('width') || 0);
        const x = Number(read('x') || 0);
        if (read('x') !== null) {
          write('x', keepRectWidth ? f(a + b * (x + w / 2) - w / 2) : num(x));
        }
        if (read('width') !== null && !keepRectWidth) write('width', f(b * w));
      } else if (t === 'circle' || t === 'ellipse') {
        const cx = read('cx');
        if (cx !== null) write('cx', num(cx));
      } else if (t === 'line') {
        const x1 = read('x1');
        if (x1 !== null) write('x1', num(x1));
        const x2 = read('x2');
        if (x2 !== null) write('x2', num(x2));
      } else if (t === 'text' || t === 'tspan') {
        const x = read('x');
        if (x !== null) write('x', num(x));
      } else if (t === 'polygon' || t === 'polyline') {
        const pts = read('points');
        if (pts) {
          write('points', pts.trim().split(/[\s,]+/)
            .map((v, i) => (i % 2 === 0 ? num(v) : f(Number(v))))
            .join(' '));
        }
      } else if (t === 'g') {
        const tr = read('transform');
        const m = tr ? tr.match(/translate\(\s*([-\d.]+)(?:[\s,]+([-\d.]+))?\s*\)/) : null;
        if (m) write('transform', `translate(${f(a + b * Number(m[1]))}${m[2] === undefined ? '' : ` ${m[2]}`})`);
      }
      return `<${tag}${next}${close}`;
    });
  };

  // 未超过原始比例时直接返回原标记，避免桌面宽度被浮点重排。
  const withBase = (baseVw, fn) => (vw, original) => (Math.abs(vw - baseVw) < 0.01 ? original : fn(vw, original));

  // 史密斯圆图小盘：圆与标记保持原尺寸居中，只延长横轴。
  const drawAnzMini = (vw, original) => {
    const dx = (vw - 220) / 2;
    return markupMapX(original, dx, 1).replace(
      /<line\b[^>]*><\/line>/,
      `<line x1="14" y1="100" x2="${f(vw - 14)}" y2="100"></line>`,
    );
  };

  // 相控阵孔径：单元 / 移相器保持原尺寸，六列间距随画幅展开，主瓣与波前接到右缘。
  const drawAaAperture = (vw) => {
    const frameX = 14;
    const frameW = vw - 80;
    const frameRight = frameX + frameW;
    const step = (frameW - 60) / 5;
    const cols = [0, 1, 2, 3, 4, 5];
    const rows = [0, 1, 2, 3];
    const elements = cols.map((c) => rows.map((r) => {
      const x = 36 + c * step;
      const y = 44 + r * 34;
      return `<rect class="aa-el" x="${f(x)}" y="${y}" width="16" height="16" rx="2"></rect>`;
    }).join('')).join('');
    const feeds = cols.map((c) => {
      const x = 44 + c * step;
      return `<path class="aa-feed" d="M${f(x)} 162V204"></path>
      <rect class="aa-ps" x="${f(x - 7)}" y="176" width="14" height="14" rx="2"></rect>
      <text class="aa-svg-label" x="${f(x - 4)}" y="187">φ</text>`;
    }).join('');
    const bx = frameX + 162 * (frameW / 300);
    const ex = vw - 28;
    const px = (x) => f(bx + (x - 176) * (ex - bx) / 176);
    return `
      <rect class="aa-frame" x="14" y="20" width="${f(frameW)}" height="190" rx="6"></rect>
      ${elements}
      <path class="aa-feed" d="M18 204H${f(frameRight - 14)}"></path>
      ${feeds}
      <path class="aa-beam" d="M${f(bx)} 128C${px(232)} 108 ${px(292)} 74 ${f(ex)} 36"></path>
      <path class="aa-beam-head" d="M${f(ex)} 36l-17 2 8 13z"></path>
      <g class="aa-wave">
        <path d="M${px(224)} 106Q${px(244)} 86 ${px(266)} 74"></path>
        <path d="M${px(252)} 94Q${px(272)} 74 ${px(294)} 62"></path>
        <path d="M${px(280)} 82Q${px(300)} 62 ${px(322)} 50"></path>
      </g>
      <text class="aa-svg-label" x="18" y="14">APERTURE</text>
      <text class="aa-svg-label" x="18" y="232">Δφ · PHASE GRADIENT</text>`;
  };

  // 天线架设剖面：三种支撑 / 安全杆 / 小屋保持原尺寸，只按比例拉开间距；地面排线与标注随宽度重排。
  const drawAiLattice = () => {
    const parts = [];
    for (let y = 168; y >= 56; y -= 14) {
      const half = 12 - (168 - y) * 0.0345;
      parts.push(`<path d="M${(240 - half).toFixed(1)} ${y}H${(240 + half).toFixed(1)}"/>`);
    }
    for (let y = 168; y > 56; y -= 28) {
      const h1 = 12 - (168 - y) * 0.0345;
      const h2 = 12 - (154 - y) * 0.0345;
      parts.push(`<path d="M${(240 - h1).toFixed(1)} ${y}L${(240 + h2).toFixed(1)} ${y - 14}" opacity=".55"/>`);
    }
    return parts.join('');
  };
  const drawAiFigure = (vw) => {
    const extra = Math.max(0, vw - 320);
    const s1 = 66 + extra * 0.18;
    const s2 = 156 + extra * 0.45;
    const s3 = 240 + extra * 0.72;
    const d1 = s1 - 66;
    const d2 = s2 - 156;
    const d3 = s3 - 240;
    const dR = extra;
    const hatch = [];
    for (let x = 14; x <= vw - 18; x += 12) hatch.push(`M${f(x)} 174l-5 7`);
    const mark = (x, y, text, tone) => `<g class="s9-ai-svg-key" data-tone="${tone}">
      <circle cx="${f(x)}" cy="${y}" r="9"></circle>
      <text x="${f(x)}" y="${y + 3.4}" text-anchor="middle">${text}</text>
    </g>`;
    return `
  <g class="s9-ai-svg-ground" aria-hidden="true">
    <path d="M8 168H${f(vw - 8)}"></path>
    <path d="${hatch.join('')}"></path>
  </g>
  <g class="s9-ai-svg-safety" aria-hidden="true">
    <path d="M22 168V78"></path>
    <path d="M12 84H32"></path>
    <path d="M16 92H28"></path>
    <path class="s9-ai-svg-bolt" d="M24 38l-8 18h6l-3 14 12-19h-6l4-13z"></path>
  </g>
  <g class="s9-ai-svg-s1" aria-hidden="true" transform="translate(${f(d1)} 0)">
    <path d="M66 168V108"></path>
    <path d="M66 108V96"></path>
    <path d="M58 108H74"></path>
    <path d="M66 150L52 168M66 150L80 168" opacity=".55"></path>
  </g>
  <g class="s9-ai-svg-s2" aria-hidden="true" transform="translate(${f(d2)} 0)">
    <path d="M156 168V66"></path>
    <path d="M156 66L134 86M156 66L178 86"></path>
    <path d="M156 74L138 108M134 114L116 160"></path>
    <path d="M156 74L174 108M178 114L196 160"></path>
    <circle class="s9-ai-svg-ins" cx="136" cy="111" r="2.2"></circle>
    <circle class="s9-ai-svg-ins" cx="176" cy="111" r="2.2"></circle>
  </g>
  <g class="s9-ai-svg-s3" aria-hidden="true" transform="translate(${f(d3)} 0)">
    <path d="M228 168L234 52M252 168L246 52"></path>
    ${drawAiLattice()}
    <path d="M216 40H264"></path>
    <path d="M240 52V40"></path>
    <path d="M222 31V49M240 27V53M256 32V48"></path>
  </g>
  <g class="s9-ai-svg-shack" aria-hidden="true" transform="translate(${f(dR)} 0)">
    <path d="M274 168V152l16-9 16 9v16"></path>
    <path d="M${f(250 + d3 - dR)} 150L274 158"></path>
    <circle class="s9-ai-svg-arr" cx="274" cy="158" r="3"></circle>
    <path d="M290 168v8M283 176H297M286 180H294M289 184H291"></path>
  </g>
  <g aria-hidden="true">
    <path class="s9-ai-svg-hline" d="M${f(96 + d2)} 164V100"></path>
    <path class="s9-ai-svg-hline" d="M${f(91 + d2)} 106l5-6 5 6"></path>
    <path class="s9-ai-svg-leader" d="M${f(112 + d2)} 138l10-5"></path>
    ${mark(96 + d2, 90, 'H', 'accent')}
    ${mark(108 + d2, 142, 'G', 'blue')}
    ${mark(294 + dR, 132, 'F', 'green')}
    ${mark(44, 44, 'S', 'gold')}
  </g>
  <text class="s9-ai-svg-tag" x="${f(s1)}" y="190" text-anchor="middle">S1</text>
  <text class="s9-ai-svg-tag" x="${f(s2)}" y="190" text-anchor="middle">S2</text>
  <text class="s9-ai-svg-tag" x="${f(s3)}" y="190" text-anchor="middle">S3</text>`;
  };

  // 天线农场总平面：边界、间距箭头与馈线随宽度展开；塔 / 天线 / 小屋 / 邻居保持原尺寸，左右锚定。
  const drawAfFigure = (vw) => {
    const extra = Math.max(0, vw - 320);
    const right = vw - 16;
    const x2 = 170 + extra;
    const mid = (104 + x2) / 2;
    const key = (x, y, text, tone) => `<g class="s9-af-svg-key" data-tone="${tone}">
      <circle cx="${f(x)}" cy="${y}" r="8.5"></circle>
      <text x="${f(x)}" y="${y + 3.2}" text-anchor="middle">${text}</text>
    </g>`;
    return `
  <g class="s9-af-svg-site" aria-hidden="true">
    <path d="M16 32H${f(right)}V218H16z" stroke-dasharray="5 4"></path>
    <path d="M16 40v-8h8M${f(right)} 40v-8h-8M16 210v8h8M${f(right)} 210v8h-8"></path>
  </g>
  <g class="s9-af-svg-neighbor" aria-hidden="true">
    <path d="M30 32v-14l15-9 15 9v14"></path>
    <path d="M38 32v-9h8v9"></path>
    <g transform="translate(${f(extra)} 0)">
      <path d="M288 32V6M278 13h20M282 18h12"></path>
      <path d="M278 12Q264 19 248 15M282 17Q268 24 254 20" stroke-dasharray="3 3"></path>
    </g>
  </g>
  <g class="s9-af-svg-tower" aria-hidden="true" transform="translate(${f(extra)} 0)">
    <path d="M216 212L222 78M240 212L234 78"></path>
    <path d="M218 190h20M219 168h18M220 146h16M221 124h14M222 102h12"></path>
    <path d="M218 190l18-22M238 190l-18-22M219 168l16-22M237 168l-16-22M221 124l12-22M233 124l-12-22" opacity=".45"></path>
  </g>
  <g class="s9-af-svg-yagi" aria-hidden="true" transform="translate(${f(extra)} 0)">
    <path d="M182 78h86"></path>
    <path d="M192 66v24M214 62v32M258 70v16"></path>
    <path d="M228 78v10"></path>
  </g>
  <g class="s9-af-svg-vert" aria-hidden="true" transform="translate(${f(extra)} 0)">
    <path d="M198 112v30"></path>
    <path d="M193 142h10"></path>
    <circle cx="198" cy="112" r="1.8"></circle>
  </g>
  <g class="s9-af-svg-dipole" aria-hidden="true" transform="translate(${f(extra)} 0)">
    <path d="M178 158h100"></path>
    <path d="M178 153v10M278 153v10"></path>
    <circle cx="228" cy="158" r="2.2"></circle>
  </g>
  <g class="s9-af-svg-dipole-alt" aria-hidden="true">
    <path d="M96 116v92"></path>
    <path d="M91 116h10M91 208h10"></path>
    <circle cx="96" cy="162" r="2.2"></circle>
  </g>
  <g class="s9-af-svg-dim" aria-hidden="true">
    <path d="M104 158H${f(x2)}" stroke-dasharray="4 3"></path>
    <path d="M104 158l7-3.5v7zM${f(x2)} 158l-7-3.5v7z"></path>
    <path d="M104 150v16M${f(x2)} 150v16"></path>
  </g>
  <g class="s9-af-svg-feed" aria-hidden="true">
    <path d="M${f(228 + extra)} 158v54l-54 14H86" stroke-dasharray="5 3"></path>
    <path d="M${f(198 + extra)} 142v70" stroke-dasharray="2 4" opacity=".7"></path>
    <path d="M74 226h24M78 231h16M82 236h8"></path>
  </g>
  <g class="s9-af-svg-control" aria-hidden="true" transform="translate(${f(extra)} 0)">
    <circle cx="228" cy="70" r="4.5"></circle>
    <path d="M228 74v4"></path>
    <rect x="242" y="196" width="14" height="11" rx="1"></rect>
    <path d="M245 199h8M245 203h5"></path>
  </g>
  <g class="s9-af-svg-height" aria-hidden="true" transform="translate(${f(extra)} 0)">
    <path d="M266 176V84"></path>
    <path d="M262 90l4-6 4 6"></path>
  </g>
  <g class="s9-af-svg-marks" aria-hidden="true">
    ${key(30, 48, 'A1', 'accent')}
    ${key(166 + extra, 64, 'A2', 'blue')}
    ${key(mid, 142, 'A3', 'green')}
    ${key(290 + extra, 130, 'A4', 'gold')}
    ${key(122, 232, 'A5', 'green')}
    ${key(274 + extra, 204, 'A6', 'blue')}
    <text class="s9-af-svg-mark" x="${f(274 + extra)}" y="96" text-anchor="start">HIGH</text>
    <text class="s9-af-svg-mark" x="${f(274 + extra)}" y="182" text-anchor="start">LOW</text>
    <text class="s9-af-svg-mark" x="${f(mid)}" y="174" text-anchor="middle">SPACING</text>
    <text class="s9-af-svg-mark" x="74" y="248" text-anchor="middle">GROUND</text>
  </g>`;
  };

  // 图钉（绝对定位 HTML 覆盖层）跟随重绘后的锚点：把 viewBox 坐标换算回外层容器百分比。
  const syncPins = (svg, selector, targetAt) => {
    const body = svg.parentElement;
    if (!body) return;
    const pins = [...body.querySelectorAll(selector)];
    if (!pins.length) return;
    const sr = svg.getBoundingClientRect();
    const br = body.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    if (!sr.width || !sr.height || !br.width || !br.height || !vb.width || !vb.height) return;
    const cs = getComputedStyle(body);
    const bl = parseFloat(cs.borderLeftWidth) || 0;
    const bt = parseFloat(cs.borderTopWidth) || 0;
    const bx = parseFloat(cs.borderRightWidth) || 0;
    const by = parseFloat(cs.borderBottomWidth) || 0;
    const innerW = br.width - bl - bx;
    const innerH = br.height - bt - by;
    const startX = sr.left - br.left - bl;
    const startY = sr.top - br.top - bt;
    pins.forEach((pin, i) => {
      const [x, y] = targetAt(i, vb.width, vb.height);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      const left = `${(((startX + (x / vb.width) * sr.width) / innerW) * 100).toFixed(2)}%`;
      const top = `${(((startY + (y / vb.height) * sr.height) / innerH) * 100).toFixed(2)}%`;
      if (pin.classList.contains('s9-gnd-pin')) {
        pin.style.left = left;
        pin.style.top = top;
      } else if (pin.classList.contains('s9-mob-pin')) {
        pin.style.setProperty('--mob-x', left);
        pin.style.setProperty('--mob-y', top);
      } else if (pin.classList.contains('s9-por-pin')) {
        pin.style.setProperty('--por-x', left);
        pin.style.setProperty('--por-y', top);
      }
    });
  };

  // 接地网总图：桅杆 / 天线 / 同轴避雷器保持原位，电台与 SPD 按两段间距右移，地网居中随宽度移动。
  const gndAnchors = (vw) => {
    const extra = Math.max(0, vw - 380);
    return { cx: 150 + extra * 0.5, radioX: 212 + extra * 0.35, spdX: 288 + extra };
  };
  const drawGndMap = (vw) => {
    const { cx, radioX, spdX } = gndAnchors(vw);
    const hatch = [];
    for (let x = 22; x <= vw - 22; x += 24) hatch.push(`M${f(x)} 220l-6 8`);
    return `
  <path class="s9-gnd-soil" d="M8 214H${f(vw - 8)}"></path>
  <path class="s9-gnd-soil-hatch" d="${hatch.join('')}"></path>
  <path class="s9-gnd-map-grid" d="M${f(cx - 38)} 248h76M${f(cx - 34)} 230l68 18M${f(cx + 38)} 230l-68 18M${f(cx - 38)} 248v8M${f(cx)} 248v14M${f(cx + 38)} 248v8"></path>
  <path class="s9-gnd-map-rod" d="M${f(cx)} 202v44"></path>
  <path class="s9-gnd-map-earth" d="M${f(cx - 9)} 250h18M${f(cx - 6)} 256h12M${f(cx - 3)} 262h6"></path>
  <path class="s9-gnd-map-bus" d="M48 202H${f(vw - 50)}"></path>
  <path class="s9-gnd-map-bond" d="M60 208H${f(vw - 68)}"></path>
  <circle class="s9-gnd-map-node" cx="${f(cx)}" cy="202" r="3.6"></circle>
  <path class="s9-gnd-map-mast" d="M54 202V62M62 202V62M54 82l8 10M62 82l-8 10M54 112l8 10M62 112l-8 10M54 142l8 10M62 142l-8 10M54 172l8 10M62 172l-8 10"></path>
  <path class="s9-gnd-map-base" d="M42 202h32M54 196l-10 6M62 196l10 6"></path>
  <path class="s9-gnd-map-terminal" d="M58 62V42"></path>
  <circle class="s9-gnd-map-tip" cx="58" cy="39" r="2.6"></circle>
  <path class="s9-gnd-map-bolt" d="M86 14l-9 17h7l-6 15 14-19h-7l5-13z"></path>
  <path class="s9-gnd-map-down" d="M58 42v160"></path>
  <path class="s9-gnd-map-boom" d="M62 70h66"></path>
  <path class="s9-gnd-map-elements" d="M82 60v20M100 56v28M118 62v16"></path>
  <circle class="s9-gnd-map-antenna-tip" cx="128" cy="70" r="2.2"></circle>
  <path class="s9-gnd-map-rf" d="M134 56a18 18 0 0 1 0 28M142 50a26 26 0 0 1 0 40"></path>
  <path class="s9-gnd-map-feed" d="M128 70v42h28"></path>
  <rect class="s9-gnd-map-box" x="156" y="104" width="30" height="16" rx="2"></rect>
  <path class="s9-gnd-map-drain" d="M171 120v82"></path>
  <path class="s9-gnd-map-feed" d="M186 112H${f(radioX)}"></path>
  <rect class="s9-gnd-map-box" x="${f(radioX)}" y="95" width="58" height="34" rx="3"></rect>
  <path class="s9-gnd-map-face" d="M${f(radioX + 8)} 103h30M${f(radioX + 8)} 111h20M${f(radioX + 8)} 119h14"></path>
  <path class="s9-gnd-map-drain" d="M${f(radioX + 29)} 129v73"></path>
  <path class="s9-gnd-map-power" d="M${f(radioX + 58)} 112H${f(spdX)}"></path>
  <rect class="s9-gnd-map-box" x="${f(spdX)}" y="104" width="30" height="16" rx="2"></rect>
  <path class="s9-gnd-map-drain" d="M${f(spdX + 15)} 120v82"></path>
  <path class="s9-gnd-map-power" d="M${f(vw - 42)} 112h-20"></path>`;
  };
  const afterGndPins = (el) => {
    const { cx, radioX, spdX } = gndAnchors(el.viewBox.baseVal.width);
    const pins = [
      [44.8, 40.8],
      [91.6, 83.4],
      [164.6, 141.7],
      [radioX + 27.2, 141.7],
      [spdX + 14.7, 141.7],
      [Math.max(70, cx - 130), 202],
      [cx + 46, 236],
    ];
    syncPins(el, '.s9-gnd-pin', i => pins[i]);
  };

  // 整车安装图：车辆整体按原尺寸居中，公路随宽度延长，图钉跟随车辆平移。
  const drawMobCar = (vw) => {
    const dx = (vw - 380) / 2;
    return `
  <path class="s9-mob-car-road" d="M6 196H${f(vw - 6)}"></path>
  <g transform="translate(${f(dx)} 0)">
    <path class="s9-mob-car-body" d="M24 178V142q0-12 14-14l50-8 44-34q8-7 20-7h84q13 0 22 8l46 33 40 8q14 2 14 14v36"></path>
    <path class="s9-mob-car-floor" d="M24 178h332"></path>
    <path class="s9-mob-car-window" d="M148 88h42v28h-78z"></path>
    <path class="s9-mob-car-window" d="M200 88h36l34 28h-70z"></path>
    <circle class="s9-mob-car-wheel" cx="94" cy="178" r="17"></circle>
    <circle class="s9-mob-car-wheel" cx="288" cy="178" r="17"></circle>
    <path class="s9-mob-car-antenna" d="M206 79V34"></path>
    <circle class="s9-mob-car-tip" cx="206" cy="31" r="3"></circle>
    <path class="s9-mob-car-plane" d="M176 79h60"></path>
    <rect class="s9-mob-car-rig" x="218" y="124" width="30" height="15" rx="2"></rect>
    <path class="s9-mob-car-feed" d="M218 131h-18v-52h6"></path>
    <circle class="s9-mob-car-choke" cx="200" cy="112" r="5"></circle>
    <rect class="s9-mob-car-battery" x="48" y="140" width="26" height="18" rx="2"></rect>
    <path class="s9-mob-car-fuse" d="M92 149h12"></path>
    <path class="s9-mob-car-power" d="M61 158v10h172v-29"></path>
    <path class="s9-mob-car-ground" d="M206 79q-18 17-38 33v38"></path>
    <path class="s9-mob-car-noise" d="M96 132l4-6 4 6 4-6 4 6"></path>
    <path class="s9-mob-car-earth" d="M160 150h16M163 154h10M166 158h4"></path>
  </g>`;
  };
  const afterMobPins = (el) => {
    const base = [
      [52.3, 128.4],
      [263, 124.3],
      [206.7, 26.4],
      [185.6, 101.8],
      [152.3, 138.7],
    ];
    syncPins(el, '.s9-mob-pin', (i, vw) => {
      const dx = (vw - 380) / 2;
      const [x, y] = base[i] || [0, 0];
      return [x + dx, y];
    });
  };

  // 中继台上下行示意：两端方框保持 84 × 76 原尺寸贴住两端，箭头、频差括号与居中标签随宽度展开。
  const drawOpDuplex = (vw, original) => {
    const right = vw - 8 - 84;
    const mid = vw / 2;
    const upEnd = right - 8;
    const downStart = right - 4;
    const offX = upEnd - 6;
    const pick = (sel, fallback) => (original.match(sel) || [])[1] || fallback;
    const rig = pick(/s9-op-svg-name[^>]*>([^<]+)</, '你的电台');
    const rep = pick(/s9-op-svg-name[^>]*x="270"[^>]*>([^<]+)</, '中继台');
    const up = pick(/s9-op-svg-label[^>]*y="64"[^>]*>([^<]+)</, '上行 · 发射');
    const down = pick(/s9-op-svg-label[^>]*y="126"[^>]*>([^<]+)</, '下行 · 收听');
    const off = pick(/s9-op-svg-offset-label[^>]*>([^<]+)</, '频差');
    const tone = pick(/s9-op-svg-tone-text[^>]*>([^<]+)</, '亚音（CTCSS）');
    return `
  <rect class="s9-op-svg-box" x="8" y="52" width="84" height="76" rx="6"></rect>
  <rect class="s9-op-svg-box" x="${f(right)}" y="52" width="84" height="76" rx="6"></rect>
  <text class="s9-op-svg-name" x="50" y="94" text-anchor="middle">${rig}</text>
  <text class="s9-op-svg-name" x="${f(right + 42)}" y="94" text-anchor="middle">${rep}</text>
  <path class="s9-op-svg-up" d="M96 76H${f(upEnd)}M${f(upEnd - 8)} 70l8 6-8 6" aria-hidden="true"></path>
  <path class="s9-op-svg-down" d="M${f(downStart)} 108H100M108 102l-8 6 8 6" aria-hidden="true"></path>
  <text class="s9-op-svg-label" x="${f(mid)}" y="64" text-anchor="middle">${up}</text>
  <text class="s9-op-svg-label" x="${f(mid)}" y="126" text-anchor="middle">${down}</text>
  <path class="s9-op-svg-offset" d="M${f(offX)} 76V108M${f(offX - 5)} 76h5M${f(offX - 5)} 108h5" aria-hidden="true"></path>
  <text class="s9-op-svg-offset-label" x="${f(offX - 10)}" y="96" text-anchor="end">${off}</text>
  <rect class="s9-op-svg-tone" x="${f(mid - 60)}" y="146" width="120" height="24" rx="12"></rect>
  <text class="s9-op-svg-tone-text" x="${f(mid)}" y="162" text-anchor="middle">${tone}</text>`;
  };

  // 野外设台图：山脊与地面按宽度展开，帐篷 / 电台 / 桅杆居中保持原尺寸，树 / 保护区 / 日落锚在右侧。
  const drawPorScene = (vw) => {
    const k = vw / 380;
    const extra = Math.max(0, vw - 380);
    const dC = extra / 2;
    const dR = extra;
    return `
  <circle class="s9-por-scene-sun" cx="${f(vw - 68)}" cy="38" r="18"></circle>
  <path class="s9-por-scene-ridge-back" d="${pathMapX('M2 186l58-70 34 30 46-66 38 54 44-42 34 40 50-38 74 62', 0, k)}"></path>
  <path class="s9-por-scene-ridge" d="${pathMapX('M2 196l58-72 34 32 46-68 40 58 42-44 36 42 48-40 74 64', 0, k)}"></path>
  <path class="s9-por-scene-ground" d="M0 196H${f(vw)}V236H0z"></path>
  <path class="s9-por-scene-trail" d="${pathMapX('M18 224c26-6 38-18 54-30s28-26 40-32 22-6 32-18', 0, k)}"></path>
  <g transform="translate(${f(dR)} 0)">
    <path class="s9-por-scene-tree" d="M246 164v20M234 176l12-8 12 8M238 168l8-6 8 6"></path>
    <path class="s9-por-scene-tree" d="M266 170v18M256 180l10-7 10 7"></path>
    <path class="s9-por-scene-tree" d="M286 162v22M273 176l13-8 13 8M277 168l9-6 9 6"></path>
    <path class="s9-por-scene-reserve" d="M312 178v22M306 178h12M316 186h10M321 182v18M326 186h10"></path>
    <path class="s9-por-scene-flower" d="M330 190v8M330 192l-3-3M330 194l3-3"></path>
  </g>
  <g transform="translate(${f(dC)} 0)">
    <path class="s9-por-scene-tent" d="M144 194l22-30 22 30z"></path>
    <path class="s9-por-scene-tent-door" d="M166 194l-7-12 7-8 7 8z"></path>
    <path class="s9-por-scene-table" d="M190 202h34M196 202v-8M218 202v-8"></path>
    <rect class="s9-por-scene-radio" x="198" y="186" width="20" height="12" rx="2"></rect>
    <path class="s9-por-scene-radio-face" d="M202 190h5M211 190h3M202 194h12"></path>
    <path class="s9-por-scene-mast" d="M230 190V132"></path>
    <path class="s9-por-scene-wire" d="M230 136l-18 10M230 144l18 9M230 152l-14 8"></path>
    <circle class="s9-por-scene-tip" cx="230" cy="130" r="3"></circle>
    <path class="s9-por-scene-feed" d="M230 186v-20l-6-6"></path>
    <rect class="s9-por-scene-battery" x="184" y="196" width="12" height="8" rx="1"></rect>
    <path class="s9-por-scene-power" d="M196 200h2"></path>
  </g>`;
  };
  const afterPorPins = (el) => {
    const base = [
      [118.6, 117.9],
      [261.4, 161.8],
      [332.8, 161.8],
      [213.8, 181.4],
    ];
    syncPins(el, '.s9-por-pin', (i, vw) => {
      const extra = Math.max(0, vw - 380);
      const [x, y] = base[i] || [0, 0];
      const dx = i === 0 ? x * (vw / 380) - x : i === 3 ? extra / 2 : extra;
      return [x + dx, y];
    });
  };

  // 射频安全曝露图：塔 / 近场 / 主方向锥保持原尺寸，主方向与远场弧随宽度右移，人员区锚在右侧。
  const drawSafeMap = (vw) => {
    const extra = Math.max(0, vw - 380);
    const beamEnd = 324 + extra;
    return `
  <path class="s9-safe-ground" d="M8 206H${f(vw - 8)}"></path>
  <path class="s9-safe-mast" d="M88 206V54M96 206V54M88 78l8 12M96 78l-8 12M88 108l8 12M96 108l-8 12M88 138l8 12M96 138l-8 12M88 168l8 12M96 168l-8 12"></path>
  <path class="s9-safe-mast-base" d="M70 206h44M92 198l-18 8M92 198l18 8"></path>
  <path class="s9-safe-boom" d="M92 54h62"></path>
  <path class="s9-safe-element" d="M112 44v20M130 40v28M148 46v16"></path>
  <circle class="s9-safe-tip" cx="158" cy="54" r="2.6"></circle>
  <circle class="s9-safe-near" cx="158" cy="54" r="44"></circle>
  <path class="s9-safe-far" d="M222 18a64 64 0 0 1 0 72M248 6a92 92 0 0 1 0 96" transform="translate(${f(extra)} 0)"></path>
  <path class="s9-safe-beam" d="M168 50L${f(beamEnd)} 22V80Z"></path>
  <path class="s9-safe-beam-line" d="M168 54H${f(beamEnd)}"></path>
  <g transform="translate(${f(extra)} 0)">
    <path class="s9-safe-person-ring" d="M292 186a34 34 0 0 1 68 0"></path>
    <g class="s9-safe-person">
      <circle cx="326" cy="136" r="7"></circle>
      <path d="M326 143v26M314 154h24M326 169l-9 27M326 169l9 27"></path>
    </g>
    <path class="s9-safe-check" d="M313 173l8 8 15-18"></path>
  </g>`;
  };

  // 史密斯 L 型网络：元件与节点保持原尺寸，负载贴右边，中央连线按比例拉长。
  const drawSmLane = (vw, original, el) => {
    if (Math.abs(vw - 320) < 0.01) return original;
    const lane = el?.closest?.('.s9-sm-topo-lane');
    const shuntFirst = lane?.dataset.first === '1';
    const loadX = vw - 52;
    if (!shuntFirst) {
      const nodeX = 114 + (loadX - 114) * (76 / 154);
      return `
  <text class="s9-sm-fg-label" x="4" y="34">TX</text>
  <line class="s9-sm-fg-line" x1="30" y1="28" x2="86" y2="28"></line>
  <rect class="s9-sm-fg-el" x="86" y="20" width="28" height="16"></rect>
  <text class="s9-sm-fg-label" x="100" y="50" text-anchor="middle">X</text>
  <line class="s9-sm-fg-line" x1="114" y1="28" x2="${f(nodeX)}" y2="28"></line>
  <circle class="s9-sm-fg-node" cx="${f(nodeX)}" cy="28" r="2.6"></circle>
  <line class="s9-sm-fg-line" x1="${f(nodeX)}" y1="28" x2="${f(nodeX)}" y2="44"></line>
  <rect class="s9-sm-fg-el" x="${f(nodeX - 14)}" y="44" width="28" height="10"></rect>
  <line class="s9-sm-fg-line" x1="${f(nodeX)}" y1="54" x2="${f(nodeX)}" y2="56"></line>
  <path class="s9-sm-fg-ground" d="M${f(nodeX - 8)} 56h16 M${f(nodeX - 5)} 60h10 M${f(nodeX - 2)} 64h4"></path>
  <text class="s9-sm-fg-label" x="${f(nodeX + 24)}" y="52">B</text>
  <line class="s9-sm-fg-line" x1="${f(nodeX)}" y1="28" x2="${f(loadX)}" y2="28"></line>
  <rect class="s9-sm-fg-load" x="${f(loadX)}" y="18" width="28" height="20"></rect>
  <text class="s9-sm-fg-label" x="${f(loadX + 14)}" y="50" text-anchor="middle">Z_L</text>`;
    }
    const nodeX = 94;
    const seriesCenter = 94 + (loadX - 94) * (90 / 174);
    const seriesX = seriesCenter - 14;
    return `
  <text class="s9-sm-fg-label" x="4" y="34">TX</text>
  <line class="s9-sm-fg-line" x1="30" y1="28" x2="94" y2="28"></line>
  <circle class="s9-sm-fg-node" cx="94" cy="28" r="2.6"></circle>
  <line class="s9-sm-fg-line" x1="94" y1="28" x2="94" y2="44"></line>
  <rect class="s9-sm-fg-el" x="80" y="44" width="28" height="10"></rect>
  <line class="s9-sm-fg-line" x1="94" y1="54" x2="94" y2="56"></line>
  <path class="s9-sm-fg-ground" d="M86 56h16 M89 60h10 M92 64h4"></path>
  <text class="s9-sm-fg-label" x="118" y="52">B</text>
  <line class="s9-sm-fg-line" x1="94" y1="28" x2="${f(seriesX)}" y2="28"></line>
  <rect class="s9-sm-fg-el" x="${f(seriesX)}" y="20" width="28" height="16"></rect>
  <text class="s9-sm-fg-label" x="${f(seriesCenter)}" y="50" text-anchor="middle">X</text>
  <line class="s9-sm-fg-line" x1="${f(seriesX + 28)}" y1="28" x2="${f(loadX)}" y2="28"></line>
  <rect class="s9-sm-fg-load" x="${f(loadX)}" y="18" width="28" height="20"></rect>
  <text class="s9-sm-fg-label" x="${f(loadX + 14)}" y="50" text-anchor="middle">Z_L</text>`;
  };

  // D1 与页头原稿的飞机原点都在中线左侧 12，不能改用缩放后的图形中心，否则跨原宽会跳动。
  const drawDxpLine = (vw, original) => {
    const route = original.includes('s9-dxp-route-plane');
    const inset = route ? 4 : 2;
    const y = route ? 20 : 16;
    const end = f(vw - inset);
    const control = inset + (vw - 2 * inset) * (route ? 52 / 212 : 36 / 136);
    const arc = `M${inset} ${y}C${f(control)} 4 ${f(vw - control)} 4 ${end} ${y}`;
    const planeX = f(vw / 2 - 12);
    if (route) return `
  <path class="s9-dxp-route-dash" d="${arc}" stroke-dasharray="3 5"></path>
  <g class="s9-dxp-route-plane" transform="translate(${planeX} 1) scale(.9)">
    <path d="M3 10l18-7-5 7 5 7z"></path>
    <path d="M16 10h5"></path>
  </g>
  <circle class="s9-dxp-route-end" cx="${end}" cy="${y}" r="2.6"></circle>`;
    return `
  <path d="${arc}" stroke-dasharray="3 4"></path>
  <g class="s9-dxp-strip-plane" transform="translate(${planeX} 0) scale(.8)">
    <path d="M3 9l17-6-5 6 5 6z"></path>
    <path d="M15 9h5"></path>
  </g>
  <circle cx="${end}" cy="${y}" r="2.4" class="s9-dxp-strip-end"></circle>`;
  };

  // 功放压缩曲线 / 互调谱：曲线与柱条保持原尺寸，横轴按容器宽度延伸。
  const drawAmpComp = (vw, original) => {
    if (Math.abs(vw - 200) < 0.01) return original;
    const right = vw - 10;
    const k = (right - 12) / 178;
    const x = (v) => 12 + (v - 12) * k;
    return `
  <path class="s9-amp-comp-axis" d="M12 82H${f(right)}M12 10V82"></path>
  <path class="s9-amp-comp-ideal" d="M12 74L${f(right)} 22" stroke-dasharray="4 4"></path>
  <path class="s9-amp-comp-actual" d="M12 74L${f(x(110))} 45C${f(x(140))} 38 ${f(x(165))} 35 ${f(right)} 38"></path>
  <circle class="s9-amp-comp-dot" cx="${f(right)}" cy="38" r="2.8"></circle>
  <path class="s9-amp-comp-gap" d="M${f(x(186))} 24V37"></path>`;
  };
  const drawAmpImd = (vw, original) => {
    if (Math.abs(vw - 200) < 0.01) return original;
    const right = vw - 10;
    const k = (right - 12) / 178;
    const bar = (x0, y, w, h) => {
      const center = x0 + w / 2;
      return `<rect x="${f(12 + (center - 12) * k - w / 2)}" y="${y}" width="${w}" height="${h}" rx="1"></rect>`;
    };
    const x1 = 12 + (52 - 12) * k;
    const x2 = 12 + (74 - 12) * k;
    return `
  <path class="s9-amp-imd-axis" d="M12 78H${f(right)}"></path>
  <g class="s9-amp-imd-in">${bar(22, 38, 6, 40)}${bar(36, 46, 6, 32)}</g>
  <path class="s9-amp-imd-arrow" d="M${f(x1)} 58H${f(x2)}" stroke-linecap="round"></path>
  <path class="s9-amp-imd-arrowhead" d="M${f(x2 - 2)} 54l6 4-6 4" stroke-linecap="round" stroke-linejoin="round"></path>
  <g class="s9-amp-imd-out">${bar(104, 30, 6, 48)}${bar(132, 36, 6, 42)}</g>
  <g class="s9-amp-imd-products">${bar(90, 64, 5, 14)}${bar(118, 60, 5, 18)}${bar(152, 68, 5, 10)}</g>`;
  };

  // 极化波前平面：圆 / 椭圆 / 圆极化环保持原尺寸居中，只延长横轴；宽容器下薄边距不再留空。
  const drawPolScope = (vw) => {
    const cx = vw / 2;
    const inset = Math.max(24, 78 - (vw - 320) * 0.25);
    return `
  <path class="s9-pol-s-axis" d="M${f(inset)} 90h${f(vw - 2 * inset)}M${f(cx)} 14v152"></path>
  <circle class="s9-pol-s-ring" cx="${f(cx)}" cy="90" r="64"></circle>
  <ellipse class="s9-pol-s-ellipse" cx="${f(cx)}" cy="90" rx="57" ry="22" transform="rotate(-22 ${f(cx)} 90)"></ellipse>
  <circle class="s9-pol-s-circle" cx="${f(cx)}" cy="90" r="40"></circle>
  <path class="s9-pol-s-spin" d="M${f(cx + 30)} 62l7-2-1 7"></path>
  <path class="s9-pol-s-h" d="M${f(cx - 68)} 90h136"></path>
  <path class="s9-pol-s-hhead" d="M${f(cx - 68)} 90l8-4M${f(cx - 68)} 90l8 4M${f(cx + 68)} 90l-8-4M${f(cx + 68)} 90l-8 4"></path>
  <path class="s9-pol-s-v" d="M${f(cx)} 26v128"></path>
  <path class="s9-pol-s-vhead" d="M${f(cx)} 26l-4 8M${f(cx)} 26l4 8M${f(cx)} 154l-4-8M${f(cx)} 154l4-8"></path>
  <circle class="s9-pol-s-dot" cx="${f(cx)}" cy="90" r="2.4"></circle>
  <text class="s9-pol-s-label" x="${f(cx + 76)}" y="94">H</text>
  <text class="s9-pol-s-label" x="${f(cx + 8)}" y="20">V</text>`;
  };

  // 原稿磁芯中心在 150 而非 160；两侧连线均分增量，屏蔽层与绕组间仍留 28。
  const drawBnFigure = (vw) => {
    const cx = 150 + (vw - 320) / 2;
    const leftCoil = cx - 4;
    const rightCoil = cx + 4;
    const coaxX = leftCoil - 28;
    const pairX = rightCoil + 42;
    const loadX = vw - 58;
    const endX = vw - 20;
    return `
  <text class="s9-bn-fg-label" x="20" y="36" text-anchor="start">COAX · 50 Ω</text>
  <line class="s9-bn-fg-line" x1="20" y1="56" x2="${f(coaxX)}" y2="56"></line>
  <line class="s9-bn-fg-shield" x1="20" y1="94" x2="${f(coaxX)}" y2="94"></line>
  <path class="s9-bn-fg-ground" d="M52 94v6 M44 100h16 M47 104h10 M50 108h4"></path>
  <text class="s9-bn-fg-label" x="20" y="130" text-anchor="start">UNBALANCED</text>
  <line class="s9-bn-fg-line" x1="${f(coaxX)}" y1="56" x2="${f(leftCoil)}" y2="56"></line>
  <line class="s9-bn-fg-line" x1="${f(coaxX)}" y1="94" x2="${f(leftCoil)}" y2="94"></line>
  <path class="s9-bn-fg-coil" d="M${f(leftCoil)} 56a10 9.5 0 0 0 0 19a10 9.5 0 0 0 0 19"></path>
  <line class="s9-bn-fg-core" x1="${f(leftCoil)}" y1="42" x2="${f(leftCoil)}" y2="108"></line>
  <line class="s9-bn-fg-core" x1="${f(rightCoil)}" y1="42" x2="${f(rightCoil)}" y2="108"></line>
  <path class="s9-bn-fg-coil" d="M${f(rightCoil)} 56a10 9.5 0 0 1 0 19a10 9.5 0 0 1 0 19"></path>
  <line class="s9-bn-fg-line" x1="${f(rightCoil)}" y1="56" x2="${f(pairX)}" y2="56"></line>
  <line class="s9-bn-fg-line" x1="${f(rightCoil)}" y1="94" x2="${f(pairX)}" y2="94"></line>
  <line class="s9-bn-fg-line" x1="${f(pairX)}" y1="56" x2="${f(loadX)}" y2="56"></line>
  <line class="s9-bn-fg-line" x1="${f(pairX)}" y1="94" x2="${f(loadX)}" y2="94"></line>
  <path class="s9-bn-fg-load" d="M${f(loadX)} 56l30-8 M${f(loadX)} 94l30 8"></path>
  <text class="s9-bn-fg-ratio" x="${f(cx)}" y="32" text-anchor="middle">N1 : N2</text>
  <text class="s9-bn-fg-label" x="${f(endX)}" y="130" text-anchor="end">BALANCED</text>`;
  };

  // 剖面只延长线缆；接头整体右移，防水端面距右边 38，中心针再伸出 2。
  const drawCnCross = (vw) => {
    const extend = (v) => f(v + (vw - 340));
    return `
  <rect class="s9-cn-xs-jacket" x="10" y="46" width="${extend(196)}" height="58" rx="7"></rect>
  <rect class="s9-cn-xs-braid" x="18" y="52" width="${extend(188)}" height="9" rx="2"></rect>
  <rect class="s9-cn-xs-braid" x="18" y="89" width="${extend(188)}" height="9" rx="2"></rect>
  <rect class="s9-cn-xs-diel" x="18" y="64" width="${extend(200)}" height="22"></rect>
  <rect class="s9-cn-xs-pin" x="18" y="71" width="${extend(286)}" height="8" rx="4"></rect>
  <rect class="s9-cn-xs-shell" x="${extend(198)}" y="38" width="104" height="74" rx="8"></rect>
  <rect class="s9-cn-xs-nut" x="${extend(214)}" y="38" width="18" height="74"></rect>
  <line class="s9-cn-xs-face" x1="${extend(302)}" y1="30" x2="${extend(302)}" y2="120"></line>
  <circle class="s9-cn-xs-crimp" cx="${extend(198)}" cy="84" r="4"></circle>`;
  };

  // 判定台流向：左 / 中 / 右盒宽不变，中间列居中，只拉开连接线与箭头。
  const drawCmplDeck = (vw) => {
    const boxW = 104;
    const midW = 76;
    const midX = (vw - midW) / 2;
    const midCx = midX + midW / 2;
    const midR = midX + midW;
    const rightX = vw - 6 - boxW;
    const elbowL = (110 + midX) / 2;
    const elbowR = (midR + rightX) / 2;
    const rText = f(rightX + 10);
    return `
        <g class="s9-cmpl-deck-box" data-kind="class" aria-hidden="true">
          <rect x="6" y="18" width="${boxW}" height="62" rx="4"></rect>
          <text x="16" y="38">CLASS</text>
          <text class="is-key" x="16" y="57">A · B · C</text>
          <text class="is-cjk" x="16" y="72">操作证类别</text>
        </g>
        <g class="s9-cmpl-deck-box" data-kind="freq" aria-hidden="true">
          <rect x="6" y="110" width="${boxW}" height="62" rx="4"></rect>
          <text x="16" y="130">FREQ</text>
          <text class="is-key" x="16" y="149">MHz</text>
          <text class="is-cjk" x="16" y="164">频率</text>
        </g>
        <g class="s9-cmpl-deck-box" data-kind="check" aria-hidden="true">
          <rect x="${f(midX)}" y="54" width="${midW}" height="82" rx="4"></rect>
          <text x="${f(midCx)}" y="78" text-anchor="middle">CHECK</text>
          <text class="is-key" x="${f(midCx)}" y="98" text-anchor="middle">本地判定</text>
          <text x="${f(midCx)}" y="114" text-anchor="middle">BANDS · CLASSES</text>
        </g>
        <g class="s9-cmpl-deck-box" data-kind="verdict" aria-hidden="true">
          <rect x="${f(rightX)}" y="18" width="${boxW}" height="62" rx="4"></rect>
          <text x="${rText}" y="38">VERDICT</text>
          <text class="is-key" x="${rText}" y="57">可用 / 不可用</text>
          <text class="is-cjk" x="${rText}" y="72">结论</text>
        </g>
        <g class="s9-cmpl-deck-box" data-kind="facts" aria-hidden="true">
          <rect x="${f(rightX)}" y="110" width="${boxW}" height="62" rx="4"></rect>
          <text x="${rText}" y="130">POWER · COORD</text>
          <text class="is-key" x="${rText}" y="149">法条 30 / 15 / 32</text>
          <text class="is-cjk" x="${rText}" y="164">依据</text>
        </g>
        <g class="s9-cmpl-deck-flow" aria-hidden="true">
          <path d="M110 49H${f(elbowL)}V86H${f(midX)}"></path>
          <path d="M110 141H${f(elbowL)}V104H${f(midX)}"></path>
          <path d="M${f(midR)} 95H${f(elbowR)}V49H${f(rightX)}"></path>
          <path d="M${f(midR)} 95H${f(elbowR)}V141H${f(rightX)}"></path>
          <path class="is-mark" d="M${f(midX - 6)} 81l6 5-6 5z"></path>
          <path class="is-mark" d="M${f(midX - 6)} 99l6 5-6 5z"></path>
          <path class="is-mark" d="M${f(rightX - 6)} 44l6 5-6 5z"></path>
          <path class="is-mark" d="M${f(rightX - 6)} 136l6 5-6 5z"></path>
        </g>
        <g class="s9-cmpl-deck-note" aria-hidden="true">
          <text class="is-cjk" x="${f(vw / 2)}" y="196" text-anchor="middle">两条输入 → 一次 check() → 四类回执</text>
        </g>`;
  };

  // 测量实验室台位：TX 与驻波表固定，天线锚右，表到天线之间接线 / 线圈 / 标签随宽度展开。
  const drawMlabBench = (vw) => {
    const k = (vw - 146) / 214;
    const ax = (x) => 146 + (x - 146) * k;
    const antX = ax(322);
    const feedX = f(ax(290));
    return `
  <g class="s9-mlab-bench-box" aria-hidden="true">
    <rect x="10" y="50" width="56" height="46" rx="4"></rect>
    <text x="38" y="78" text-anchor="middle">TX</text>
  </g>
  <g class="s9-mlab-bench-dial" aria-hidden="true">
    <circle cx="112" cy="72" r="31"></circle>
    <path d="M87 79a26 26 0 0 1 50-15"></path>
    <path d="M112 72l16-17"></path>
    <circle cx="112" cy="72" r="3"></circle>
    <text x="112" y="116" text-anchor="middle">SWR 3.0</text>
  </g>
  <g class="s9-mlab-bench-line" aria-hidden="true">
    <path class="s9-mlab-bench-fwd" d="M66 64H78M146 64H${feedX}"></path>
    <path class="s9-mlab-bench-fwd-head" d="M${feedX} 64l-9 5v-10z"></path>
    <path class="s9-mlab-bench-ref" d="M${feedX} 88H146M78 88H66"></path>
    <path class="s9-mlab-bench-ref-head" d="M74 83l-9 5 9 5z"></path>
  </g>
  <g class="s9-mlab-bench-line-lab" aria-hidden="true">
    <text x="${f(ax(196))}" y="56" text-anchor="middle">FWD</text>
    <text x="${f(ax(196))}" y="104" text-anchor="middle">REF</text>
  </g>
  <g class="s9-mlab-bench-coil" aria-hidden="true">
    <path d="${pathMapX('M160 72c6-12 12 12 18 0s12 12 18 0 12 12 18 0', 146 * (1 - k), k)}"></path>
    <text x="${f(ax(184))}" y="124" text-anchor="middle">L 0.5 dB</text>
  </g>
  <g class="s9-mlab-bench-ant" aria-hidden="true">
    <path d="M${f(antX)} 116V58M${f(antX)} 74L${f(antX - 20)} 60M${f(antX)} 74l20-14M${f(antX)} 92l-16 10M${f(antX)} 92l16 10"></path>
    <text x="${f(antX)}" y="136" text-anchor="middle">ANT</text>
  </g>`;
  };

  // 微波链路：A / B 两台镜像锚在两端，窄波束与 AIM 对准点随画幅展开。
  const drawMwLink = (vw) => {
    const dx = vw - 320;
    const cx = vw / 2;
    const right = vw - 20;
    return `
  <g class="s9-mw-link-grid" aria-hidden="true">
    <path d="M20 24H${f(right)}M20 52H${f(right)}M20 80H${f(right)}M20 108H${f(right)}M20 136H${f(right)}"></path>
  </g>
  <path class="s9-mw-link-beam" d="M62 58L${f(vw - 62)} 70L${f(vw - 62)} 90L62 102Z" aria-hidden="true"></path>
  <path class="s9-mw-link-axis" d="M62 80H${f(vw - 62)}" aria-hidden="true"></path>
  <g class="s9-mw-link-station" aria-hidden="true">
    <path class="s9-mw-link-dish" d="M62 42C32 56 32 104 62 118"></path>
    <path class="s9-mw-link-mast" d="M52 118v16M36 136h32"></path>
    <circle class="s9-mw-link-feed" cx="38" cy="80" r="3"></circle>
    <text class="s9-mw-link-lab" x="52" y="148" text-anchor="middle">A</text>
  </g>
  <g class="s9-mw-link-station" aria-hidden="true">
    <path class="s9-mw-link-dish" d="M${f(258 + dx)} 42C${f(288 + dx)} 56 ${f(288 + dx)} 104 ${f(258 + dx)} 118"></path>
    <path class="s9-mw-link-mast" d="M${f(268 + dx)} 118v16M${f(252 + dx)} 136h32"></path>
    <circle class="s9-mw-link-feed" cx="${f(282 + dx)}" cy="80" r="3"></circle>
    <text class="s9-mw-link-lab" x="${f(268 + dx)}" y="148" text-anchor="middle">B</text>
  </g>
  <g class="s9-mw-link-aim" aria-hidden="true">
    <circle cx="${f(cx)}" cy="30" r="8"></circle>
    <path d="M${f(cx)} 18v6M${f(cx)} 36v6M${f(cx - 12)} 30h6M${f(cx + 6)} 30h6"></path>
  </g>
  <text class="s9-mw-link-lab s9-mw-link-lab--aim" x="${f(cx)}" y="50" text-anchor="middle">AIM</text>
  <text class="s9-mw-link-lab s9-mw-link-lab--beam" x="${f(vw - 90)}" y="66" text-anchor="middle">BEAM</text>`;
  };

  // 微波剖面：抛物面锚左，波导、网格与波束向右展开，对准十字随右端平移。
  const drawMwDish = (vw) => {
    const right = vw - 30;
    const aimX = vw - 60;
    const feedX = vw - 222;
    const beamLab = vw - 128;
    const gridH = [40, 90, 140, 190, 240].map((y) => `M30 ${y}H${f(right)}`).join('');
    let gridV = '';
    for (let x = 60; x <= vw - 50; x += 60) gridV += `M${f(x)} 20V280`;
    let ribs = '';
    for (let x = 50; x <= feedX - 4; x += 24) ribs += `M${f(x)} 138v24`;
    return `
  <g class="s9-mw-dish-grid" aria-hidden="true">
    <path d="${gridH}"></path>
    <path d="${gridV}"></path>
  </g>
  <path class="s9-mw-dish-beam" d="M168 70L${f(right)} 128V172L168 230Z" aria-hidden="true"></path>
  <path class="s9-mw-dish-axis" d="M168 150H${f(right)}" aria-hidden="true"></path>
  <g class="s9-mw-dish-waveguide" aria-hidden="true">
    <path d="M32 138H${f(feedX + 8)}M32 162H${f(feedX + 8)}"></path>
    <path d="${ribs}"></path>
  </g>
  <path class="s9-mw-dish-surface" d="M168 62C72 100 72 200 168 238" aria-hidden="true"></path>
  <circle class="s9-mw-dish-flange" cx="168" cy="150" r="7" aria-hidden="true"></circle>
  <rect class="s9-mw-dish-feed" x="${f(feedX)}" y="138" width="18" height="24" rx="2" aria-hidden="true"></rect>
  <circle class="s9-mw-dish-aim" cx="${f(aimX)}" cy="150" r="12" aria-hidden="true"></circle>
  <path class="s9-mw-dish-aim-cross" d="M${f(aimX)} 130v8M${f(aimX)} 162v8M${f(aimX - 20)} 150h8M${f(aimX + 12)} 150h8" aria-hidden="true"></path>
  <text class="s9-mw-dish-lab" x="112" y="40" text-anchor="middle">DISH</text>
  <text class="s9-mw-dish-lab" x="64" y="202" text-anchor="middle">WAVEGUIDE</text>
  <text class="s9-mw-dish-lab" x="${f(aimX)}" y="202" text-anchor="middle">AIM</text>
  <text class="s9-mw-dish-lab s9-mw-dish-lab--beam" x="${f(beamLab)}" y="124" text-anchor="middle">NARROW BEAM</text>`;
  };

  // 回执路径：TX 锚左、LOG 锚右，轨道圆保持半径，弧线控制点按两端比例重算。
  const drawPskrPath = (vw) => {
    const k = (vw - 20) / 300;
    const ax = (x) => 10 + (x - 10) * k;
    const tx = ax(58);
    const ox = ax(196);
    const nodeX = vw - 84;
    const gridH = [28, 58, 88, 118].map((y) => `M10 ${y}H${f(vw - 10)}`).join('');
    const gridV = [52, 122, 192, 262].map((x) => `M${f(ax(x))} 12v126`).join('');
    const rx = [[ox - 4, 44], [ox + 26, 74], [ox + 10, 114]];
    const arc = (i, f1, f2, y1, y2) => {
      const [ex, ey] = rx[i];
      const c1x = tx + (ex - tx) * f1;
      const c2x = tx + (ex - tx) * f2;
      return `M${f(tx)} 102 C ${f(c1x)} ${y1}, ${f(c2x)} ${y2}, ${f(ex)} ${ey}`;
    };
    const ticks = `M${f(ox)} 24v8M${f(ox)} 116v8M${f(ox - 50)} 74h8M${f(ox + 42)} 74h8`
      + `M${f(ox - 36)} 38l6 6M${f(ox + 30)} 104l6 6M${f(ox + 36)} 38l-6 6M${f(ox - 30)} 104l-6 6`;
    return `
  <path class="s9-pskr-path-grid" d="${gridH}${gridV}"></path>
  <circle class="s9-pskr-path-orbit" cx="${f(ox)}" cy="74" r="46"></circle>
  <circle class="s9-pskr-path-orbit" cx="${f(ox)}" cy="74" r="30"></circle>
  <path class="s9-pskr-path-tick" d="${ticks}"></path>
  <path class="s9-pskr-path-arc" d="${arc(0, 0.403, 0.687, 78, 52)}"></path>
  <path class="s9-pskr-path-arc" d="${arc(1, 0.378, 0.72, 88, 78)}" opacity=".55"></path>
  <path class="s9-pskr-path-arc" d="${arc(2, 0.405, 0.73, 104, 112)}" opacity=".3"></path>
  <path class="s9-pskr-path-mast" d="M${f(tx)} 110v-8"></path>
  <circle class="s9-pskr-path-tx" cx="${f(tx)}" cy="99" r="3.2"></circle>
  <circle class="s9-pskr-path-wave" cx="${f(tx)}" cy="99" r="7"></circle>
  ${rx.map(([x, y]) => `<circle class="s9-pskr-path-rx" cx="${f(x)}" cy="${y}" r="2.6"></circle>`).join('')}
  <rect class="s9-pskr-path-node" x="${f(nodeX)}" y="92" width="58" height="28" rx="2"></rect>
  <path class="s9-pskr-path-node-line" d="M${f(nodeX + 8)} 101h42M${f(nodeX + 8)} 107h42M${f(nodeX + 8)} 113h28"></path>
  <text class="s9-pskr-path-t" x="${f(tx)}" y="130" text-anchor="middle">TX</text>
  <text class="s9-pskr-path-t" x="${f(ox)}" y="22" text-anchor="middle">8 SECTORS</text>
  <text class="s9-pskr-path-t" x="${f(vw - 34)}" y="86" text-anchor="middle">LOG</text>`;
  };

  // 卫星过境窗：谷弧与地面站左右展开，卫星与 TCA 保持居中，站点与卫星图标不变形。
  const drawSoPass = (vw) => {
    const k = (vw - 64) / 256;
    const ax = (x) => 32 + (x - 32) * k;
    const cx = vw / 2;
    const right = vw - 16;
    const xL = ax(40);
    const satDx = cx - 160;
    return `
  <g class="s9-so-pass-grid" aria-hidden="true">
    <path d="M16 24H${f(right)}M16 52H${f(right)}M16 80H${f(right)}M16 108H${f(right)}M16 132H${f(right)}"></path>
    <path d="M${f(ax(40))} 16V148M${f(ax(88))} 16V148M${f(ax(136))} 16V148M${f(ax(184))} 16V148M${f(ax(232))} 16V148M${f(ax(280))} 16V148"></path>
  </g>
  <path class="s9-so-pass-horizon" d="M16 132H${f(right)}" aria-hidden="true"></path>
  <path class="s9-so-pass-arc" d="M${f(ax(32))} 132C${f(ax(90))} 22 ${f(ax(230))} 22 ${f(vw - 32)} 132" aria-hidden="true"></path>
  <path class="s9-so-pass-link" d="M${f(ax(46))} 128L${f(cx)} 44M${f(cx)} 44L${f(ax(274))} 128" aria-hidden="true"></path>
  <g class="s9-so-pass-station" aria-hidden="true">
    <path d="M${f(xL)} 132v-9M${f(xL - 10)} 132h20M${f(xL)} 123l-7-7M${f(xL)} 123l7-7"></path>
  </g>
  <g class="s9-so-pass-sat" aria-hidden="true">
    <rect x="${f(154 + satDx)}" y="34" width="12" height="10" rx="1"></rect>
    <rect x="${f(140 + satDx)}" y="36" width="11" height="6" rx="1"></rect>
    <rect x="${f(169 + satDx)}" y="36" width="11" height="6" rx="1"></rect>
  </g>
  <text class="s9-so-pass-lab" x="${f(ax(32))}" y="152" text-anchor="start">AOS</text>
  <text class="s9-so-pass-lab" x="${f(vw - 32)}" y="152" text-anchor="end">LOS</text>
  <text class="s9-so-pass-lab s9-so-pass-lab--mid" x="${f(cx)}" y="66" text-anchor="middle">TCA</text>
  <text class="s9-so-pass-lab s9-so-pass-lab--sat" x="${f(cx)}" y="28" text-anchor="middle">SAT</text>`;
  };

  // 卫星通联操作 · 倒置镜像条：按元素盒子宽高比横向重绘（viewBox 高 210），卫星保持原尺寸居中。
  const drawSoMirror = (vw) => {
    const k = vw / 760;
    const fx = (x) => f(x * k);
    const left = fx(64);
    const right = fx(696);
    const cx = vw / 2;
    const gridH = [42, 82, 122, 162].map((y) => `M${fx(40)} ${y}H${fx(720)}`).join('');
    const gridV = [120, 260, 400, 540, 680].map((x) => `M${fx(x)} 26V184`).join('');
    const ticksTop = [64, 222, 380, 538, 696].map((x) => `M${fx(x)} 56v6`).join('');
    const ticksBottom = [64, 222, 380, 538, 696].map((x) => `M${fx(x)} 150v6`).join('');
    const map = `M${fx(650)} 62L${fx(380)} 92L${fx(110)} 150M${fx(110)} 62L${fx(380)} 118L${fx(650)} 150`;
    return `
  <g class="s9-so-mirror-grid" aria-hidden="true">
    <path d="${gridH}"></path>
    <path d="${gridV}"></path>
  </g>
  <path class="s9-so-mirror-axis s9-so-mirror-axis--tx" d="M${left} 62H${right}M${f(right - 8)} 56l8 6-8 6" aria-hidden="true"></path>
  <path class="s9-so-mirror-axis s9-so-mirror-axis--rx" d="M${right} 150H${left}M${f(left + 8)} 144l-8 6 8 6" aria-hidden="true"></path>
  <g class="s9-so-mirror-ticks" aria-hidden="true">
    <path d="${ticksTop}"></path>
    <path d="${ticksBottom}"></path>
  </g>
  <path class="s9-so-mirror-map" d="${map}" aria-hidden="true"></path>
  <g class="s9-so-mirror-sat" aria-hidden="true">
    <rect x="${f(cx - 8)}" y="98" width="16" height="14" rx="1"></rect>
    <rect x="${f(cx - 26)}" y="100" width="14" height="10" rx="1"></rect>
    <rect x="${f(cx + 12)}" y="100" width="14" height="10" rx="1"></rect>
  </g>
  <text class="s9-so-mirror-lab s9-so-mirror-lab--tx" x="${left}" y="38" text-anchor="start">UPLINK · USB</text>
  <text class="s9-so-mirror-lab s9-so-mirror-lab--rx" x="${right}" y="190" text-anchor="end">DOWNLINK · LSB</text>
  <text class="s9-so-mirror-end" x="${left}" y="48" text-anchor="start">LOW</text>
  <text class="s9-so-mirror-end" x="${right}" y="48" text-anchor="end">HIGH</text>
  <text class="s9-so-mirror-end" x="${left}" y="178" text-anchor="start">LOW</text>
  <text class="s9-so-mirror-end" x="${right}" y="178" text-anchor="end">HIGH</text>
  <text class="s9-so-mirror-mid" x="${f(cx)}" y="82" text-anchor="middle">HIGH ↔ LOW</text>
  <text class="s9-so-mirror-mid" x="${f(cx)}" y="146" text-anchor="middle">INVERT</text>`;
  };

  // 卫星通联操作 · 多普勒方向屏：按元素盒子宽高比横向重绘（viewBox 高 228），三站与注记在 HTML。
  const drawSoDoppler = (vw) => {
    const k = vw / 420;
    const fx = (x) => f(x * k);
    const x0 = fx(30);
    const x1 = fx(400);
    const mid = fx(215);
    const gridH = [40, 80, 120, 160, 200].map((y) => `M${x0} ${y}H${x1}`).join('');
    const gridV = [30, 92, 154, 216, 278, 340, 400].map((x) => `M${fx(x)} 40V200`).join('');
    const curve = `M${fx(30)} 56C${fx(92)} 72 ${fx(130)} 94 ${fx(180)} 112C${fx(230)} 130 ${fx(292)} 150 ${fx(400)} 178`;
    return `
  <g class="s9-so-dop-grid" aria-hidden="true">
    <path d="${gridH}"></path>
    <path d="${gridV}"></path>
  </g>
  <path class="s9-so-dop-zero" d="M${x0} 120H${x1}" aria-hidden="true"></path>
  <path class="s9-so-dop-axis" d="M${x0} 40V200M${x0} 200H${x1}" aria-hidden="true"></path>
  <path class="s9-so-dop-curve" d="${curve}" aria-hidden="true"></path>
  <g class="s9-so-dop-marks" aria-hidden="true">
    <circle cx="${x0}" cy="56" r="3.5"></circle>
    <circle cx="${mid}" cy="120" r="3.5"></circle>
    <circle cx="${x1}" cy="178" r="3.5"></circle>
  </g>
  <g class="s9-so-dop-guides" aria-hidden="true">
    <path d="M${x0} 56V200M${mid} 120V200M${x1} 178V200"></path>
  </g>
  <path class="s9-so-dop-arrow" d="M${f(x0 + 10)} 64l-4 10h8zM${f(x1 - 10)} 170l-4-10h8z" aria-hidden="true"></path>
  <text class="s9-so-dop-lab" x="${x0}" y="34" text-anchor="start">+</text>
  <text class="s9-so-dop-lab" x="${mid}" y="110" text-anchor="middle">0</text>
  <text class="s9-so-dop-lab" x="${x1}" y="194" text-anchor="end">−</text>
  <text class="s9-so-dop-station" x="${x0}" y="222" text-anchor="start">AOS</text>
  <text class="s9-so-dop-station" x="${mid}" y="222" text-anchor="middle">TCA</text>
  <text class="s9-so-dop-station" x="${x1}" y="222" text-anchor="end">LOS</text>`;
  };

  // VNA 双端口台：P1 锚左、P2 锚右、DUT 居中，盒宽不变，只拉伸三条路径线。
  const drawVnaBench = (vw) => {
    const p2X = vw - 66;
    const dutX = vw / 2 - 32;
    return `
  <g class="s9-vna-bench-port" aria-hidden="true">
    <rect x="8" y="54" width="58" height="44" rx="4"></rect>
    <text x="37" y="80" text-anchor="middle">P1</text>
  </g>
  <g class="s9-vna-bench-port" aria-hidden="true">
    <rect x="${f(p2X)}" y="54" width="58" height="44" rx="4"></rect>
    <text x="${f(p2X + 29)}" y="80" text-anchor="middle">P2</text>
  </g>
  <g class="s9-vna-bench-dut" aria-hidden="true">
    <rect x="${f(dutX)}" y="42" width="64" height="68" rx="4"></rect>
    <text x="${f(dutX + 32)}" y="80" text-anchor="middle">DUT</text>
  </g>
  <path class="s9-vna-bench-in" d="M66 82H${f(dutX - 8)}" aria-hidden="true"></path>
  <path class="s9-vna-bench-in-head" d="M${f(dutX - 14)} 77l8 5-8 5z" aria-hidden="true"></path>
  <path class="s9-vna-bench-s11" d="M${f(dutX - 8)} 66H76" aria-hidden="true"></path>
  <path class="s9-vna-bench-s11-head" d="M82 61l-8 5 8 5z" aria-hidden="true"></path>
  <path class="s9-vna-bench-s21" d="M${f(dutX + 64)} 76H${f(p2X - 6)}" aria-hidden="true"></path>
  <path class="s9-vna-bench-s21-head" d="M${f(p2X - 12)} 71l8 5-8 5z" aria-hidden="true"></path>
  <text class="s9-vna-bench-lab s9-vna-bench-lab--s11" x="${f((dutX + 68) / 2)}" y="56" text-anchor="middle">S11</text>
  <text class="s9-vna-bench-lab s9-vna-bench-lab--s21" x="${f((dutX + 58 + p2X) / 2)}" y="64" text-anchor="middle">S21</text>`;
  };

  // VNA 读数台数据流：入口锚左、读数面锚右、SWEEP 居中，盒宽不变，只拉伸连线与肘点。
  const drawVnarDeck = (vw) => {
    const midX = vw / 2 - 38;
    const coreCx = midX + 43;
    const coreR = midX + 86;
    const surX = vw - 102;
    const surCx = surX + 47;
    const elbowIn = 104 + (midX - 104) * (20 / 38);
    const elbowOut = coreR + (surX - coreR) * (16 / 30);
    const eg2X = vw - 186;
    const eg2Cx = eg2X + 89;
    return `
  <g class="s9-vnar-deck-inlet" data-kind="file" aria-hidden="true">
    <rect x="8" y="24" width="96" height="42" rx="4"></rect>
    <text x="56" y="41" text-anchor="middle">FILE</text>
    <text x="56" y="57" text-anchor="middle">.s1p</text>
  </g>
  <g class="s9-vnar-deck-inlet" data-kind="serial" aria-hidden="true">
    <rect x="8" y="88" width="96" height="42" rx="4"></rect>
    <text x="56" y="105" text-anchor="middle">SERIAL</text>
    <text x="56" y="121" text-anchor="middle">101 PTS</text>
  </g>
  <g class="s9-vnar-deck-core" aria-hidden="true">
    <rect x="${f(midX)}" y="52" width="86" height="62" rx="4"></rect>
    <text x="${f(coreCx)}" y="70" text-anchor="middle">SWEEP</text>
    <text x="${f(coreCx)}" y="86" text-anchor="middle">S11</text>
    <text x="${f(coreCx)}" y="102" text-anchor="middle">Z0 50</text>
  </g>
  <g class="s9-vnar-deck-flow" aria-hidden="true">
    <path class="s9-vnar-deck-line s9-vnar-deck-line--file" d="M104 45H${f(elbowIn)}V70H${f(midX)}"></path>
    <path class="s9-vnar-deck-line s9-vnar-deck-line--serial" d="M104 109H${f(elbowIn)}V96H${f(midX)}"></path>
    <path class="s9-vnar-deck-line s9-vnar-deck-line--smith" d="M${f(coreR)} 70H${f(elbowOut)}V34H${f(surX)}"></path>
    <path class="s9-vnar-deck-line s9-vnar-deck-line--swr" d="M${f(coreR)} 83H${f(surX)}"></path>
    <path class="s9-vnar-deck-line s9-vnar-deck-line--tdr" d="M${f(coreR)} 96H${f(elbowOut)}V150H${f(surX)}"></path>
    <path class="s9-vnar-deck-line s9-vnar-deck-line--out" d="M${f(coreCx)} 114V160H83V176"></path>
    <path class="s9-vnar-deck-line s9-vnar-deck-line--out" d="M${f(coreCx)} 114V160H${f(eg2Cx)}V176"></path>
  </g>
  <g aria-hidden="true">
    <path class="s9-vnar-deck-headmark s9-vnar-deck-headmark--file" d="M${f(midX - 6)} 65l6 5-6 5z"></path>
    <path class="s9-vnar-deck-headmark s9-vnar-deck-headmark--serial" d="M${f(midX - 6)} 91l6 5-6 5z"></path>
    <path class="s9-vnar-deck-headmark s9-vnar-deck-headmark--smith" d="M${f(surX - 6)} 29l6 5-6 5z"></path>
    <path class="s9-vnar-deck-headmark s9-vnar-deck-headmark--swr" d="M${f(surX - 6)} 78l6 5-6 5z"></path>
    <path class="s9-vnar-deck-headmark s9-vnar-deck-headmark--tdr" d="M${f(surX - 6)} 145l6 5-6 5z"></path>
  </g>
  <g class="s9-vnar-deck-surface" data-kind="smith" aria-hidden="true">
    <rect x="${f(surX)}" y="14" width="94" height="40" rx="4"></rect>
    <text x="${f(surCx)}" y="31" text-anchor="middle">SMITH</text>
    <text x="${f(surCx)}" y="45" text-anchor="middle">LOCUS</text>
  </g>
  <g class="s9-vnar-deck-surface" data-kind="swr" aria-hidden="true">
    <rect x="${f(surX)}" y="72" width="94" height="40" rx="4"></rect>
    <text x="${f(surCx)}" y="89" text-anchor="middle">SWR</text>
    <text x="${f(surCx)}" y="103" text-anchor="middle">CURVE</text>
  </g>
  <g class="s9-vnar-deck-surface" data-kind="tdr" aria-hidden="true">
    <rect x="${f(surX)}" y="130" width="94" height="40" rx="4"></rect>
    <text x="${f(surCx)}" y="147" text-anchor="middle">TDR</text>
    <text x="${f(surCx)}" y="161" text-anchor="middle">DISTANCE</text>
  </g>
  <g class="s9-vnar-deck-egress" aria-hidden="true">
    <rect x="8" y="176" width="150" height="26" rx="4"></rect>
    <text x="83" y="193" text-anchor="middle">EXPORT .s1p</text>
    <rect x="${f(eg2X)}" y="176" width="178" height="26" rx="4"></rect>
    <text x="${f(eg2Cx)}" y="193" text-anchor="middle">TO /SMITH</text>
  </g>`;
  };

  // WSPR 链路仪：球面与 TX 保持原尺寸，只按更宽的容器展开 TX / 球心 / WSPRnet 报告牌的横向位置。
  const drawWpGlobe = (vw) => {
    const delta = Math.max(0, vw - 340);
    const gx = 196 + delta / 2;
    const nodeX = 272 + delta;
    const r1x = gx - 37, r2x = gx + 40, r3x = gx + 15;
    const grid = [22, 48, 74, 100, 126].map((y) => `M8 ${y}h${f(vw - 16)}`).join('');
    return `
  <path class="s9-wp-globe-grid" d="${grid}"></path>
  <circle class="s9-wp-globe-ball" cx="${f(gx)}" cy="76" r="51"></circle>
  <ellipse class="s9-wp-globe-line" cx="${f(gx)}" cy="76" rx="51" ry="20"></ellipse>
  <ellipse class="s9-wp-globe-line" cx="${f(gx)}" cy="76" rx="51" ry="38"></ellipse>
  <ellipse class="s9-wp-globe-line" cx="${f(gx)}" cy="76" rx="20" ry="51"></ellipse>
  <ellipse class="s9-wp-globe-line" cx="${f(gx)}" cy="76" rx="38" ry="51"></ellipse>
  <path class="s9-wp-globe-axis" d="M${f(gx - 51)} 76h102M${f(gx)} 25v102"></path>
  <path class="s9-wp-globe-path" d="M50 109L${f(r1x)} 38"></path>
  <path class="s9-wp-globe-path" d="M50 109L${f(r2x)} 65" opacity=".55"></path>
  <path class="s9-wp-globe-path" d="M50 109L${f(r3x)} 124" opacity=".32"></path>
  <path class="s9-wp-globe-uplink" d="M${f(r2x)} 65L${f(nodeX + 4)} 40"></path>
  <path class="s9-wp-globe-mast" d="M50 116v-7"></path>
  <circle class="s9-wp-globe-tx" cx="50" cy="105" r="3.4"></circle>
  <circle class="s9-wp-globe-tx-wave" cx="50" cy="105" r="7"></circle>
  <circle class="s9-wp-globe-rx" cx="${f(r1x)}" cy="38" r="2.8"></circle>
  <circle class="s9-wp-globe-rx" cx="${f(r2x)}" cy="65" r="2.8"></circle>
  <circle class="s9-wp-globe-rx" cx="${f(r3x)}" cy="124" r="2.8"></circle>
  <rect class="s9-wp-globe-node" x="${f(nodeX)}" y="22" width="56" height="26" rx="2"></rect>
  <path class="s9-wp-globe-node-line" d="M${f(nodeX + 7)} 30h42M${f(nodeX + 7)} 35h42M${f(nodeX + 7)} 40h30"></path>
  <text class="s9-wp-globe-t" x="50" y="136" text-anchor="middle">TX</text>
  <text class="s9-wp-globe-t" x="${f(gx + 55)}" y="86">RX</text>
  <text class="s9-wp-globe-t" x="${f(nodeX + 28)}" y="61" text-anchor="middle">WSPRnet</text>`;
  };

  // 横向仿射展开（场景 / 平面 / 波形 / 台架拓扑）：x' = a + b * x。
  const stretch = (baseVw, ax, opts) => withBase(baseVw, (vw, original) => {
    const { a, b } = ax(vw);
    return markupMapX(original, a, b, opts);
  });
  const scaleX = (baseVw, opts) => stretch(baseVw, (vw) => ({ a: 0, b: vw / baseVw }), opts);

  // 两端留半个 HTML 刻度盒；重绘从原稿取折线，但游标要跟随当前选择，不能退回挂载时刻。
  const mufInset = 20;
  const mufHourX = (hour, vw = 1000) => mufInset + (vw - 2 * mufInset) * hour / 24;
  const markMufHour = (svg) => {
    const scrub = svg.closest('.s9-muf-matrix').querySelector('[data-muf-scrub]');
    const hour = Number(scrub.getAttribute('aria-valuenow'));
    const x = mufHourX(hour, svg.viewBox.baseVal.width);
    svg.querySelector('.s9-muf-curve-mark').setAttribute('d', `M${f(x)} 18V114`);
  };

  /* ---------- 页内示意小图（随卡片 / 容器宽度重绘，不横向拉伸） ----------
     与页头图例同一契约，但高度由 CSS 写死或随容器铺满，所以 viewBox 高度保持原设计高度，
     宽度按元素盒子的宽高比换算（vh × 盒宽 / 盒高）；x / y 缩放系数一致，
     圆形、月球 / 卫星 / 条形等图元保持原尺寸，只重排路径、连线与横向位置。 */

  const rnd = (i, s = 1) => {
    const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453;
    return Math.abs(x - Math.floor(x));
  };

  // 特殊传播方式的路径剖面：月面 / 卫星 / 流星余迹 / 极光 / 对流层 / 波导。
  // 字形（月牙、卫星与天线、流星划痕、极光帘、散点）保持原始尺寸与形状，仅随路径横向平移或展开。
  const drawSpTrace = (vw, original) => {
    const left = 26;
    const right = vw - 26;
    const cx = vw / 2;
    const ax = (x) => left + ((x - left) * (vw - 52)) / 368;
    const guides = `<path class="s9-sp-guide" d="M0 24h${f(vw)}"></path>
    <path class="s9-sp-guide" d="M0 52h${f(vw)}"></path>
    <path class="s9-sp-guide" d="M0 80h${f(vw)}"></path>
    <path class="s9-sp-ground" d="M0 108h${f(vw)}"></path>
    <path class="s9-sp-station" d="M${f(left)} 108v-7 M${f(right)} 108v-7"></path>`;
    let shapes;
    if (original.includes('s9-sp-aurora')) {
      const px = ax(300);
      const dx = px - 300;
      shapes = `<path class="s9-sp-line" d="M${f(left)} 108C${f(ax(96))} 100 ${f(ax(184))} 66 ${f(px)} 50 ${f(ax(336))} 58 ${f(ax(364))} 82 ${f(right)} 108"></path>
      <path class="s9-sp-aurora" d="M${f(280 + dx)} 36c7 13 3 24 9 36 M${f(300 + dx)} 30c8 15 3 29 10 42 M${f(320 + dx)} 38c7 13 3 24 9 36 M${f(340 + dx)} 46c6 11 2 20 8 30"></path>
      <circle class="s9-sp-dot" cx="${f(px)}" cy="50" r="1.8"></circle>`;
    } else if (original.includes('s9-sp-streak')) {
      const dx = cx - 210;
      shapes = `<path class="s9-sp-line s9-sp-line--dash" d="M${f(left)} 108C${f(ax(92))} 100 ${f(ax(152))} 66 ${f(cx)} 54"></path>
      <path class="s9-sp-line s9-sp-line--dash" d="M${f(cx)} 54C${f(ax(268))} 66 ${f(ax(328))} 100 ${f(right)} 108"></path>
      <path class="s9-sp-streak" d="M${f(178 + dx)} 44l36 13"></path>
      <circle class="s9-sp-dot" cx="${f(cx)}" cy="54" r="2.2"></circle>
      <circle class="s9-sp-dot" cx="${f(190 + dx)}" cy="47" r="1.2"></circle>
      <circle class="s9-sp-dot" cx="${f(226 + dx)}" cy="60" r="1.1"></circle>
      <circle class="s9-sp-dot" cx="${f(238 + dx)}" cy="53" r=".9"></circle>`;
    } else if (original.includes('s9-sp-bound')) {
      const bx = ax(70);
      const bw = ax(380) - bx;
      shapes = `<path class="s9-sp-line" d="M${f(left)} 108C${f(ax(60))} 102 ${f(ax(76))} 84 ${f(ax(110))} 86S${f(ax(168))} 92 ${f(ax(206))} 82S${f(ax(272))} 90 ${f(ax(310))} 80S${f(ax(366))} 88 ${f(right)} 108"></path>
      <path class="s9-sp-bound" d="M${f(bx)} 74h${f(bw)} M${f(bx)} 96h${f(bw)}"></path>
      <circle class="s9-sp-dot" cx="${f(ax(206))}" cy="82" r="1.6"></circle>`;
    } else if (original.includes('s9-sp-body')) {
      const dx = cx - 210;
      if (original.includes('<rect class="s9-sp-body"')) {
        shapes = `<path class="s9-sp-line s9-sp-line--dash" d="M${f(left)} 108L${f(ax(191))} 37"></path>
      <path class="s9-sp-line s9-sp-line--dash" d="M${f(ax(229))} 37L${f(right)} 108"></path>
      <rect class="s9-sp-body" x="${f(202 + dx)}" y="28" width="16" height="16" rx="2"></rect>
      <path class="s9-sp-body" d="M${f(202 + dx)} 36h-13 M${f(218 + dx)} 36h13 M${f(210 + dx)} 28V18 M${f(210 + dx)} 44v5"></path>
      <circle class="s9-sp-dot" cx="${f(cx)}" cy="36" r="1.6"></circle>`;
      } else {
        shapes = `<path class="s9-sp-line" d="M${f(left)} 108C${f(ax(90))} 102 ${f(ax(154))} 34 ${f(cx)} 26 ${f(ax(266))} 34 ${f(ax(330))} 102 ${f(right)} 108"></path>
      <path class="s9-sp-body" d="M${f(211 + dx)} 15a7 7 0 1 0 5 11.8 5.4 5.4 0 1 1-5-11.8Z"></path>
      <circle class="s9-sp-dot" cx="${f(cx)}" cy="26" r="1.5"></circle>`;
      }
    } else {
      const dots = [[142, 78, 1.2], [160, 88, 1.4], [180, 74, 1], [198, 90, 1.3], [218, 78, 1.5], [238, 88, 1.1], [258, 76, 1.3], [278, 88, 1], [292, 80, 1.2]]
        .map(([x, y, r]) => `<circle class="s9-sp-dot" cx="${f(ax(x))}" cy="${y}" r="${r}"></circle>`)
        .join('\n      ');
      shapes = `<path class="s9-sp-line s9-sp-line--dash" d="M${f(left)} 108C${f(ax(92))} 94 ${f(ax(152))} 80 ${f(cx)} 80 ${f(ax(268))} 80 ${f(ax(328))} 94 ${f(right)} 108"></path>
      ${dots}`;
    }
    return `${guides}
    ${shapes}`;
  };

  // 滤波器示意：相位直线 / 曲线按 x 展开，匹配滤波的三角相关峰保持原宽并居中，抗混叠响应贴两端。
  const drawDspFilter = (vw, original) => {
    const width = vw - 16;
    if (original.includes('s9-dsp-glyph-peak')) {
      const noiseD = (original.match(/class="s9-dsp-glyph-noise"[^>]*\sd="([^"]*)"/) || [])[1]
        || 'M8 32l8 3 6-2 8 4 7-3 8 2 8-1 7 3 8-4 8 2 7-3 9 1 8 2 8-3';
      const k = width / 104;
      const cx = vw / 2;
      return `<path class="s9-dsp-glyph-axis" d="M8 38h${f(width)}"></path>
      <path class="s9-dsp-glyph-noise" d="${pathMapX(noiseD, 8 * (1 - k), k)}"></path>
      <path class="s9-dsp-glyph-peak" d="M${f(cx - 14)} 36l14-24 14 24"></path>`;
    }
    if (original.includes('s9-dsp-glyph-mask')) {
      const k = width / 108;
      return `<path class="s9-dsp-glyph-axis" d="M8 40h${f(width)}"></path>
    <path class="s9-dsp-glyph-mask" d="${pathMapX('M8 13h42c10 0 13 3 17 12s7 12 15 12h34', 8 * (1 - k), k)}"></path>`;
    }
    if (/class="s9-dsp-glyph-line"[^>]*\sd="M8 34c/.test(original)) {
      const k = width / 104;
      return `<path class="s9-dsp-glyph-axis" d="M8 38h${f(width)}M8 38V6"></path>
      <path class="s9-dsp-glyph-line" d="M8 34c${f(30 * k)} 0 ${f(44 * k)} -2 ${f(62 * k)} -12s${f(30 * k)} -12 ${f(42 * k)} -12"></path>`;
    }
    return `<path class="s9-dsp-glyph-axis" d="M8 38h${f(width)}M8 38V6"></path>
      <path class="s9-dsp-glyph-line" d="M8 34L${f(vw - 8)} 8"></path>`;
  };

  // 接收链六站迹线：箭尖 / 时域条带 / 掩膜保持原尺寸，波形按固定步长铺到当前宽度。
  const drawDspStage = (vw, original) => {
    const cx = vw / 2;
    if (original.includes('s9-dsp-stage-weak')) {
      const trace = (start, end, amp, ref) => {
        const out = [];
        for (let x = start; x <= end + 0.001; x += 2) out.push(`${f(x)},${f(22 - amp * Math.sin((x - ref) * 0.32))}`);
        return out.join(' ');
      };
      const weak = trace(4, cx - 10, 4, 4);
      const strong = trace(cx + 10, vw - 4, 12, cx + 10);
      return `<polyline class="s9-dsp-stage-weak" points="${weak}"></polyline>
      <polyline class="s9-dsp-stage-strong" points="${strong}"></polyline>
      <path class="s9-dsp-stage-arrow" d="M${f(cx)} 30V14m-4 4l4-4 4 4"></path>`;
    }
    if (original.includes('s9-dsp-stage-band')) {
      const mid = (41 + (vw - 56)) / 2;
      return `<path class="s9-dsp-stage-axis" d="M6 38h${f(vw - 12)}"></path>
      <rect class="s9-dsp-stage-band" x="18" y="14" width="9" height="24"></rect>
      <rect class="s9-dsp-stage-band" x="34" y="20" width="7" height="18"></rect>
      <path class="s9-dsp-stage-arrow" d="M${f(mid - 9)} 26h18m-4-4l4 4-4 4"></path>
      <rect class="s9-dsp-stage-band" x="${f(vw - 56)}" y="26" width="8" height="12"></rect>
      <rect class="s9-dsp-stage-band" x="${f(vw - 40)}" y="29" width="6" height="9"></rect>`;
    }
    if (original.includes('s9-dsp-stage-ghost')) {
      const wave = [];
      for (let x = 0; x <= vw; x += 2) wave.push(`${f(x)},${f(22 - 10 * Math.sin(x * 0.13))}`);
      let stems = '';
      const k = (vw - 22) / 110;
      for (let baseX = 8; baseX <= 118; baseX += 10) {
        const x = 8 + (baseX - 8) * k;
        stems += `<line class="s9-dsp-stage-stem" x1="${f(x)}" y1="38" x2="${f(x)}" y2="${f(22 - 10 * Math.sin(x * 0.13))}"></line>`;
      }
      return `<polyline class="s9-dsp-stage-ghost" points="${wave.join(' ')}"></polyline>${stems}`;
    }
    if (original.includes('s9-dsp-stage-bits')) {
      return `<path class="s9-dsp-stage-axis" d="M6 38h${f(vw - 12)}"></path>
      <path class="s9-dsp-stage-mask" d="M6 30h34c8 0 10 2 13 7s6 5 12 5h${f(vw - 71)}"></path>
      <path class="s9-dsp-stage-bits" d="M${f(vw - 62)} 30v-8h8v8h8v-8h8v8h8"></path>`;
    }
    if (original.includes('s9-dsp-stage-stem')) {
      const k = (vw - 12) / 120;
      const mapX = (x) => 6 + (x - 6) * k;
      let dense = '';
      for (let x = 6; x <= 62; x += 6) {
        const y = f(22 - 9 * Math.sin(x * 0.18));
        dense += `<line class="s9-dsp-stage-stem" x1="${f(mapX(x))}" y1="38" x2="${f(mapX(x))}" y2="${y}"></line>`;
      }
      let sparse = '';
      for (let x = 82; x <= 124; x += 14) {
        const y = f(22 - 9 * Math.sin(x * 0.18));
        sparse += `<line class="s9-dsp-stage-stem" data-tone="keep" x1="${f(mapX(x))}" y1="38" x2="${f(mapX(x))}" y2="${y}"></line>`;
      }
      return `${dense}<path class="s9-dsp-stage-mask" d="M${f(mapX(64))} 8v32M${f(mapX(74))} 12v24"></path>${sparse}`;
    }
    const waveW = Math.max(20, vw - 24);
    const wave = [];
    for (let x = 0; x <= waveW; x += 2) wave.push(`${f(x)},${f(24 - 8 * Math.sin(x * 0.26))}`);
    return `<polyline class="s9-dsp-stage-strong" points="${wave.join(' ')}"></polyline>
    <path class="s9-dsp-stage-arrow" d="M${f(vw - 16)} 22h10m-4-4l4 4-4 4"></path>`;
  };

  // FM 四效应：波形 / 曲线沿横轴展开，三条递增柱保持原宽并在两端之间均布。
  const drawFmGlyph = (vw, original) => {
    if (original.includes('s9-mdt-fm-strong')) {
      const k = (vw - 12) / 120;
      return markupMapX(original, 6 * (1 - k), k);
    }
    if (original.includes('s9-mdt-fm-bar')) {
      const c1 = 31;
      const c3 = vw - 33;
      const c2 = (c1 + c3) / 2;
      const bars = [[c1, 30, 10], [c2, 22, 18], [c3, 12, 28]]
        .map(([cx, y, h]) => `<rect class="s9-mdt-fm-bar" x="${f(cx - 9)}" y="${y}" width="18" height="${h}"></rect>`)
        .join('\n      ');
      return `<path class="s9-mdt-fm-axis" d="M10 40h${f(vw - 20)}"></path>
      ${bars}`;
    }
    const k = (vw - 16) / 116;
    if (original.includes('s9-mdt-fm-pre')) {
      return `<path class="s9-mdt-fm-axis" d="M8 23h${f(vw - 16)}"></path>
      <path class="s9-mdt-fm-pre" d="M8 34c${f(26 * k)} 0 ${f(44 * k)} -2 ${f(60 * k)} -8s${f(34 * k)} -10 ${f(56 * k)} -12"></path>
      <path class="s9-mdt-fm-de" d="M8 12c${f(26 * k)} 0 ${f(44 * k)} 2 ${f(60 * k)} 8s${f(34 * k)} 10 ${f(56 * k)} 12"></path>`;
    }
    if (original.includes('s9-mdt-fm-curve')) {
      return `<path class="s9-mdt-fm-axis" d="M8 40h${f(vw - 16)}M8 40V6"></path>
      <path class="s9-mdt-fm-curve" d="M8 39c${f(18 * k)} -1 ${f(28 * k)} -2 ${f(36 * k)} -6 ${f(8 * k)} -5 ${f(12 * k)} -13 ${f(24 * k)} -18 ${f(12 * k)} -4 ${f(34 * k)} -5 ${f(56 * k)} -5"></path>
      <path class="s9-mdt-fm-dash" d="M${f(8 + 46 * k)} 8v32"></path>`;
    }
    return markupMapX(original, 8 * (1 - k), k);
  };

  // 示波屏：按当前宽度重采样波形（与 S9.fitScopes 同一取点公式），噪尖 / 游标按 x 等比落位。
  const drawScope = (vw, original, el) => {
    const box = el.parentElement;
    const h = Number(box.dataset.scopeH) || 160;
    const filter = box.dataset.scopeFilter === '1';
    const wave = (seed, amp, base, width) => {
      const yAt = (x) => {
        const n = rnd(x / 8, seed);
        return base + Math.sin(x / 34 + seed) * amp * (filter ? .35 : 1) + (n - .5) * amp * .8 * (filter ? .25 : 1);
      };
      const xs = [];
      for (let x = 0; x < width; x += 8) xs.push(x);
      xs.push(width);
      return xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${x} ${yAt(x).toFixed(1)}`).join(' ');
    };
    const k = vw / 480;
    const moveX = (tag, x) => tag
      .replace(/\sx1="[^"]*"/, ` x1="${f(x)}"`)
      .replace(/\sx2="[^"]*"/, ` x2="${f(x)}"`);
    const spikes = [...original.matchAll(/<line[^>]*data-spike="(\d+)"[^>]*>/g)]
      .map((m) => moveX(m[0], Number(m[1]) * k))
      .join('');
    const cursorMatch = original.match(/<line[^>]*data-cursor="[^"]*"[^>]*>/);
    const cursor = cursorMatch ? moveX(cursorMatch[0], 236 * k) : '';
    return `
      <path d="${wave(3, 10, h - 30, vw)}" fill="none" stroke="var(--blue)" stroke-width="1" opacity=".55" vector-effect="non-scaling-stroke"></path>
      <path d="${wave(7, 26, h / 2, vw)}" fill="none" stroke="var(--green)" stroke-width="1.5" vector-effect="non-scaling-stroke"></path>
      ${spikes}
      ${cursor}`;
  };

  const specs = [
    { sel: '.s9-ws-pass-svg', vw: 280, vh: 156, maxH: 165, draw: drawWsPass },
    { sel: '.s9-sv-screen-svg', vw: 240, vh: 135, maxH: 167, draw: drawSstvScreen },
    { sel: '.s9-lrpt-orbit > svg', vw: 300, vh: 112, maxH: 112, draw: drawLrptOrbit },
    { sel: '.s9-wf-strip-svg', vw: 300, vh: 116, maxH: 192, draw: drawWfStrip },
    { sel: '.s9-apt-scan-svg', vw: 300, vh: 142, maxH: 235, draw: drawAptScan },
    { sel: '.s9-sat-sky', vw: 280, vh: 154, maxH: 174, draw: drawSatSky },
    // 页头示意 / 图例 SVG 的登记见 docs/design/modern/s9-console-design-spec.md §3.8
    { sel: '.s9-anz-plate-body .s9-anz-chart-svg', vw: 220, vh: 200, maxH: 200, draw: withBase(220, drawAnzMini) },
    { sel: '.s9-aa-aperture-art > svg', vw: 380, vh: 250, maxH: 262, draw: withBase(380, drawAaAperture) },
    { sel: '.s9-af-svg', vw: 320, vh: 250, maxH: 268, draw: withBase(320, drawAfFigure) },
    { sel: '.s9-ai-svg', vw: 320, vh: 172, maxH: 174, y0: 24, draw: withBase(320, drawAiFigure) },
    { sel: '.s9-pol-scope-svg', vw: 320, vh: 180, maxH: 180, draw: drawPolScope },
    {
      sel: '.s9-fl-gauge-svg', vw: 320, vh: 150, maxH: 150,
      draw: stretch(320, (vw) => {
        const b = (vw - 48) / 272;
        return { a: 28 * (1 - b), b };
      }, { pathAnchors: { 's9-fl-g-open': 300 } }), // 红段右端，箭尖向内留 4。
    },
    { sel: '.s9-bn-figure-svg', vw: 320, vh: 150, maxH: 150, draw: withBase(320, drawBnFigure) },
    // 天线补充专题：陷阱谐振曲线与 LPDA 楔形（面板内示意图，按容器宽度横向展开、高度封顶）。
    {
      sel: '.s9-atp-trap-svg', vw: 320, vh: 150, maxH: 150,
      draw: stretch(320, (vw) => {
        const b = (vw - 52) / 268;
        return { a: 28 * (1 - b), b };
      }),
    },
    {
      sel: '.s9-atp-wedge-svg', vw: 460, vh: 270, maxH: 270,
      draw: stretch(460, (vw) => {
        const b = (vw - 80) / 380;
        return { a: 42 * (1 - b), b };
      }),
    },
    { sel: '.s9-cn-xs-svg', vw: 340, vh: 150, maxH: 150, draw: withBase(340, drawCnCross) },
    // 天顶盘是自适应高度的页头图，收窄时按原稿等比缩小，不能沿用上次展宽后的比例。
    // 圆心、刻度、射线与箭头等距平移，四根刻度始终从半径 72 处向外延伸 6。
    {
      sel: '.s9-nvis-disc-svg', vw: 300, vh: 176, maxH: 160,
      draw: stretch(300, (vw) => ({ a: (vw - 300) / 2, b: 1 })),
    },
    {
      sel: '.s9-at-scope-svg', vw: 360, vh: 240, maxH: 228,
      draw: stretch(360, (vw) => {
        const b = (vw - 56) / 304;
        return { a: vw / 2 - 180 * b, b };
      }),
    },
    { sel: '.s9-cmpl-deck-svg', vw: 360, vh: 214, maxH: 187, draw: withBase(360, drawCmplDeck) },
    { sel: '.s9-gnd-map-svg', vw: 380, vh: 268, maxH: 256, draw: drawGndMap, afterDraw: afterGndPins },
    // 原稿箭尖比线尾多出 1 个单位，原宽也按同一锚点绘制。
    { sel: '.s9-mlab-bench-svg', vw: 360, vh: 188, maxH: 187, draw: drawMlabBench },
    { sel: '.s9-mw-link-svg', vw: 320, vh: 150, maxH: 159, draw: withBase(320, drawMwLink) },
    { sel: '.s9-mw-dish-svg', vw: 420, vh: 300, maxH: 300, draw: withBase(420, drawMwDish) },
    { sel: '.s9-mob-car', vw: 380, vh: 210, maxH: 201, draw: drawMobCar, afterDraw: afterMobPins },
    { sel: '.s9-op-svg', vw: 320, vh: 190, maxH: 203, draw: withBase(320, drawOpDuplex) },
    {
      sel: '.s9-muf-gate-svg', vw: 340, vh: 150, maxH: 144,
      draw: stretch(340, (vw) => {
        const b = (vw - 48) / 292;
        return { a: 24 * (1 - b), b };
      }),
    },
    {
      sel: '.s9-oli-comb:not(.s9-oli-comb--mini)', vw: 280, vh: 74, maxH: 83,
      draw: stretch(280, (vw) => {
        const b = (vw - 24) / 256;
        return { a: 12 * (1 - b), b };
      }, { keepRectWidth: true }),
    },
    { sel: '.s9-por-scene', vw: 380, vh: 240, maxH: 229, draw: drawPorScene, afterDraw: afterPorPins },
    { sel: '.s9-pskr-path-svg', vw: 320, vh: 150, maxH: 144, draw: withBase(320, drawPskrPath) },
    { sel: '.s9-safe-map-svg', vw: 380, vh: 236, maxH: 225, draw: drawSafeMap },
    { sel: '.s9-so-pass-svg', vw: 320, vh: 164, maxH: 176, draw: withBase(320, drawSoPass) },
    { sel: '.s9-vna-bench-svg', vw: 320, vh: 156, maxH: 165, draw: withBase(320, drawVnaBench) },
    { sel: '.s9-vna-screen-svg', vw: 440, vh: 250, maxH: 300, draw: scaleX(440, { keepArcs: true }) },
    { sel: '.s9-vnar-deck-svg', vw: 360, vh: 210, maxH: 198, draw: withBase(360, drawVnarDeck) },
    { sel: '.s9-amp-comp svg', vw: 200, vh: 92, maxH: 92, draw: drawAmpComp },
    { sel: '.s9-amp-imd svg', vw: 200, vh: 92, maxH: 92, draw: drawAmpImd },
    { sel: '.s9-sm-topo-lane svg', vw: 320, vh: 64, maxH: 60, draw: drawSmLane },
    { sel: '.s9-wlab-station:nth-child(1) .s9-wlab-mini:nth-of-type(1)', vw: 164, vh: 38, maxH: 41, draw: scaleX(164) },
    { sel: '.s9-wlab-station:nth-child(1) .s9-wlab-mini:nth-of-type(2)', vw: 164, vh: 34, maxH: 36, draw: scaleX(164) },
    { sel: '.s9-wlab-station:nth-child(2) .s9-wlab-mini', vw: 164, vh: 58, maxH: 61, draw: scaleX(164) },
    { sel: '.s9-wlab-station:nth-child(3) .s9-wlab-mini', vw: 164, vh: 58, maxH: 62, draw: scaleX(164) },
    { sel: '.s9-wlab-station:nth-child(4) .s9-wlab-mini', vw: 164, vh: 58, maxH: 61, draw: scaleX(164) },
    // 页头右栏固定高度监看小图（与产品同一口径：高度锁原紧凑上限，横向按容器宽度重绘）。
    { sel: '.s9-dsp-trace', vw: 132, vh: 36, maxH: 22, draw: scaleX(132) },
    { sel: '.s9-mdt-param-wave .s9-mdt-wave', vw: 132, vh: 40, maxH: 18, draw: scaleX(132) },
    { sel: '.s9-dcm-consts .s9-dcm-const', vw: 72, vh: 48, maxH: 38, draw: scaleX(72) },
    { sel: '.s9-rt-monitor-trace svg', vw: 120, vh: 28, maxH: 26, draw: scaleX(120) },
    { sel: '.s9-sdr-iq-svg', vw: 132, vh: 32, maxH: 26, draw: scaleX(132) },
    { sel: '.s9-wp-globe-svg', vw: 340, vh: 150, maxH: 150, draw: withBase(340, drawWpGlobe) },
    // 页内示意小图（随卡片 / 容器宽度重绘，不横向拉伸）：高度由 CSS 写死或随容器铺满，
    // `fit: 'box'` 让 viewBox 宽高比跟随元素盒子；登记表见 s9-console-design-spec.md §3.8。
    { sel: '.s9-sp-trace-svg', vw: 420, vh: 120, fit: 'box', draw: drawSpTrace },
    {
      sel: '.s9-muf-curve-svg', vw: 1000, vh: 132, fit: 'box',
      draw: stretch(1000, (vw) => {
        const b = (vw - 2 * mufInset) / (1000 - 2 * mufInset);
        return { a: mufInset * (1 - b), b };
      }),
      afterDraw: markMufHour,
    },
    { sel: '.s9-stat-spark', vw: 120, vh: 18, fit: 'box', draw: scaleX(120) },
    { sel: '.s9-swf-spec-svg', vw: 640, vh: 170, fit: 'box', draw: scaleX(640) },
    { sel: '.s9-swf-mini-svg', vw: 120, vh: 40, fit: 'box', draw: scaleX(120) },
    { sel: '.s9-dsp-filter-glyph', vw: 120, vh: 44, fit: 'box', draw: drawDspFilter },
    { sel: '.s9-dsp-stage-trace', vw: 132, vh: 44, fit: 'box', draw: drawDspStage },
    { sel: '.s9-mdt-fm-glyph', vw: 132, vh: 46, fit: 'box', draw: drawFmGlyph },
    { sel: '.s9-pkt-scope-wave', vw: 300, vh: 18, fit: 'box', draw: scaleX(300) },
    { sel: '.s9-pkt-direct-wave', vw: 300, vh: 34, fit: 'box', draw: scaleX(300) },
    { sel: '.s9-swl-scope-wave', vw: 240, vh: 48, fit: 'box', draw: scaleX(240) },
    { sel: '.s9-scope[data-scope] > svg', vw: 480, vh: (el) => Number(el.parentElement.dataset.scopeH) || 160, fit: 'box', draw: drawScope },
    // 页内说明图 / 波形 / 图表（图例容器宽高比不匹配时按盒子比例重绘；图标与地图另按比例锁盒）。
    { sel: '.s9-mdt-wave', vw: 132, vh: 40, fit: 'box', draw: scaleX(132, { keepArcs: true }) },
    { sel: '.s9-dcm-wave', vw: 72, vh: 48, fit: 'box', draw: scaleX(72, { keepArcs: true }) },
    { sel: '.s9-dcm-const', vw: 72, vh: 48, fit: 'box', draw: scaleX(72, { keepArcs: true }) },
    { sel: '.s9-dcm-fig', vw: 120, vh: 56, fit: 'box', draw: scaleX(120, { keepArcs: true }) },
    { sel: '.s9-dsp-window-shape', vw: 100, vh: 30, fit: 'box', draw: scaleX(100, { keepArcs: true }) },
    { sel: '.s9-nv-rx-wave > svg', vw: 180, vh: 30, fit: 'box', draw: scaleX(180, { keepArcs: true }) },
    { sel: '.s9-lrpt-iq > svg', vw: 150, vh: 30, fit: 'box', draw: scaleX(150, { keepArcs: true }) },
    { sel: '.s9-dom-rx-wave > svg', vw: 200, vh: 34, fit: 'box', draw: scaleX(200, { keepArcs: true }) },
    { sel: '.s9-hl-signal-wave > svg', vw: 200, vh: 30, fit: 'box', draw: scaleX(200, { keepArcs: true }) },
    { sel: '.s9-wf-chart-svg', vw: 360, vh: 240, fit: 'box', draw: scaleX(360, { keepArcs: true }) },
    { sel: '.s9-prop-glyph', vw: 220, vh: 96, fit: 'box', draw: scaleX(220, { keepArcs: true }) },
    { sel: '.s9-ms-trace-svg', vw: 340, vh: 138, fit: 'box', draw: scaleX(340, { keepArcs: true }) },
    { sel: '.s9-pkt-glyph', vw: 260, vh: 60, fit: 'box', draw: scaleX(260, { keepArcs: true }) },
    { sel: '.s9-anz-fig', vw: 120, vh: 72, fit: 'box', draw: scaleX(120, { keepArcs: true }) },
    { sel: '.s9-rcv-fig', vw: 220, vh: 88, fit: 'box', draw: scaleX(220, { keepArcs: true }) },
    { sel: '.s9-dxp-route-line > svg', vw: 220, vh: 28, fit: 'box', draw: withBase(220, drawDxpLine) },
    { sel: '.s9-dxp-strip-line > svg', vw: 140, vh: 22, fit: 'box', draw: withBase(140, drawDxpLine) },
    { sel: '.s9-bgn-start-wave', vw: 340, vh: 30, fit: 'box', draw: scaleX(340, { keepArcs: true }) },
    { sel: '.s9-hist-span-wave', vw: 340, vh: 30, fit: 'box', draw: scaleX(340, { keepArcs: true }) },
    { sel: '.s9-sl-sun-svg', vw: 240, vh: 150, fit: 'box', draw: scaleX(240, { keepArcs: true }) },
    { sel: '.s9-eme-link-svg', vw: 340, vh: 152, fit: 'box', draw: scaleX(340, { keepArcs: true }) },
    { sel: '.s9-eme-profile-svg', vw: 1000, vh: 132, fit: 'box', draw: scaleX(1000, { keepArcs: true }) },
    // 中继台建设与维护：台站剖面铺满剖面区，按盒子宽高比重绘（CSS 高度桌面随卡片等高 / <1024 245px / <720 220px）。
    { sel: '.s9-rpb-figure-svg', vw: 360, vh: 300, fit: 'box', draw: scaleX(360, { keepArcs: true }) },
    { sel: '.s9-am-compare-glyph', vw: 96, vh: 44, fit: 'box', draw: scaleX(96, { keepArcs: true }) },
    { sel: '.s9-anz-chart-svg', vw: 360, vh: 320, fit: 'box', draw: scaleX(360, { keepArcs: true }) },
    { sel: '.s9-anz-sweep-svg', vw: 360, vh: 220, fit: 'box', draw: scaleX(360, { keepArcs: true }) },
    { sel: '.s9-flt-curve.s9-flt-curve--mini', vw: 220, vh: 96, fit: 'box', draw: scaleX(220, { keepArcs: true }) },
    { sel: '.s9-mlab-chart-svg', vw: 560, vh: 312, fit: 'box', draw: scaleX(560, { keepArcs: true }) },
    { sel: '.s9-pws-trace svg', vw: 116, vh: 26, fit: 'box', draw: scaleX(116) },
    { sel: '.s9-so-mirror-svg', vw: 760, vh: 210, fit: 'box', draw: drawSoMirror },
    { sel: '.s9-so-dop-svg', vw: 420, vh: 228, fit: 'box', draw: drawSoDoppler },
  ];

  const specOf = (el) => specs.find((spec) => el.matches(spec.sel));
  const originals = new WeakMap();
  const originalOf = (el) => {
    if (!originals.has(el)) originals.set(el, el.innerHTML);
    return originals.get(el);
  };
  const lastSize = new WeakMap();
  const watched = new WeakSet();
  const redraw = (el, force = false) => {
    const spec = specOf(el);
    if (!spec) return;
    const rect = el.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (!w || w < 1) return;
    const prev = lastSize.get(el);
    const moved = !prev
      || Math.abs(prev.w - w) >= 0.25
      || (spec.fit === 'box' && Math.abs(prev.h - h) >= 0.25);
    if (!force && !moved) return;
    lastSize.set(el, { w, h });
    const vh = typeof spec.vh === 'function' ? spec.vh(el) : spec.vh;
    let vw;
    if (spec.fit === 'box') {
      if (!h || h < 1) return;
      vw = (vh * w) / h;
    } else {
      const naturalH = (w * vh) / spec.vw;
      const displayH = Math.min(spec.maxH, naturalH);
      vw = (vh * w) / displayH;
    }
    // 重绘后的图形用默认 xMidYMid meet；viewBox 宽高比已跟随盒子，非等比拉伸属性必须移除。
    el.removeAttribute('preserveAspectRatio');
    el.setAttribute('viewBox', `0 ${spec.y0 || 0} ${f(vw)} ${vh}`);
    el.innerHTML = spec.draw(vw, originalOf(el), el);
    spec.afterDraw?.(el);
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

  return { mount, mufHourX, markMufHour };
})();
