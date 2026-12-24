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
        if (d) write('d', pathMapX(d, a, b, Boolean(opts.keepArcs)));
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
      <text class="aa-svg-label aa-svg-label--hot" x="${f(vw - 50)}" y="27">主瓣</text>
      <text class="aa-svg-label" x="18" y="232">Δφ · PHASE GRADIENT</text>`;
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
    // 以下 20 个页头示意 / 图例 SVG 的登记见 docs/design/modern/s9-console-design-spec.md §3.8
    { sel: '.s9-anz-plate-body .s9-anz-chart-svg', vw: 220, vh: 200, maxH: 200, draw: withBase(220, drawAnzMini) },
    { sel: '.s9-aa-aperture-art > svg', vw: 380, vh: 250, maxH: 262, draw: withBase(380, drawAaAperture) },
    { sel: '.s9-af-svg', vw: 320, vh: 250, maxH: 268, draw: scaleX(320) },
    { sel: '.s9-ai-svg', vw: 320, vh: 172, maxH: 174, y0: 24, draw: scaleX(320) },
    {
      sel: '.s9-at-scope-svg', vw: 360, vh: 240, maxH: 228,
      draw: stretch(360, (vw) => {
        const b = (vw - 56) / 304;
        return { a: vw / 2 - 180 * b, b };
      }),
    },
    { sel: '.s9-cmpl-deck-svg', vw: 360, vh: 214, maxH: 187, draw: withBase(360, drawCmplDeck) },
    { sel: '.s9-gnd-map-svg', vw: 380, vh: 268, maxH: 256, draw: scaleX(380) },
    // 原稿箭尖比线尾多出 1 个单位，原宽也按同一锚点绘制。
    { sel: '.s9-mlab-bench-svg', vw: 360, vh: 188, maxH: 187, draw: drawMlabBench },
    { sel: '.s9-mw-link-svg', vw: 320, vh: 150, maxH: 159, draw: withBase(320, drawMwLink) },
    { sel: '.s9-mob-car', vw: 380, vh: 210, maxH: 201, draw: scaleX(380) },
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
    { sel: '.s9-por-scene', vw: 380, vh: 240, maxH: 229, draw: scaleX(380) },
    { sel: '.s9-pskr-path-svg', vw: 320, vh: 150, maxH: 144, draw: withBase(320, drawPskrPath) },
    { sel: '.s9-safe-map-svg', vw: 380, vh: 236, maxH: 225, draw: scaleX(380) },
    { sel: '.s9-so-pass-svg', vw: 320, vh: 164, maxH: 176, draw: withBase(320, drawSoPass) },
    { sel: '.s9-vna-bench-svg', vw: 320, vh: 156, maxH: 165, draw: withBase(320, drawVnaBench) },
    { sel: '.s9-vnar-deck-svg', vw: 360, vh: 210, maxH: 198, draw: withBase(360, drawVnarDeck) },
    { sel: '.s9-sm-topo-lane svg', vw: 320, vh: 64, maxH: 60, draw: scaleX(320) },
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
    { sel: '.s9-nvis-disc-svg', vw: 300, vh: 176, fit: 'box', draw: scaleX(300, { keepArcs: true }) },
    { sel: '.s9-rcv-fig', vw: 220, vh: 88, fit: 'box', draw: scaleX(220, { keepArcs: true }) },
    { sel: '.s9-dxp-route-line > svg', vw: 220, vh: 28, fit: 'box', draw: scaleX(220, { keepArcs: true }) },
    { sel: '.s9-bgn-start-wave', vw: 340, vh: 30, fit: 'box', draw: scaleX(340, { keepArcs: true }) },
    { sel: '.s9-hist-span-wave', vw: 340, vh: 30, fit: 'box', draw: scaleX(340, { keepArcs: true }) },
    { sel: '.s9-sl-sun-svg', vw: 240, vh: 150, fit: 'box', draw: scaleX(240, { keepArcs: true }) },
    { sel: '.s9-eme-link-svg', vw: 340, vh: 152, fit: 'box', draw: scaleX(340, { keepArcs: true }) },
    { sel: '.s9-eme-profile-svg', vw: 1000, vh: 132, fit: 'box', draw: scaleX(1000, { keepArcs: true }) },
    { sel: '.s9-am-compare-glyph', vw: 96, vh: 44, fit: 'box', draw: scaleX(96, { keepArcs: true }) },
    { sel: '.s9-anz-chart-svg', vw: 360, vh: 320, fit: 'box', draw: scaleX(360, { keepArcs: true }) },
    { sel: '.s9-flt-curve.s9-flt-curve--mini', vw: 220, vh: 96, fit: 'box', draw: scaleX(220, { keepArcs: true }) },
    { sel: '.s9-dxp-strip-line > svg', vw: 140, vh: 22, fit: 'box', draw: scaleX(140, { keepArcs: true }) },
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
