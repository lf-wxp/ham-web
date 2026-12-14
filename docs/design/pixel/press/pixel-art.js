/* PIXEL PRESS · press/pixel-art.js · 像素化 S9 图表与图形
   对嵌入页内的大 SVG（折线、地图、雷达、方向图、波形、仪表等）做：
   1) 按当前 Pixel 配色重采样到低分辨率网格；
   2) 最近邻量化到有限色板（纸 / 面板 / 墨 / 钴蓝 / 朱红 / 薄荷 / 琥珀 / 屏幕）；
   3) 用 image-rendering: pixelated 硬边放大；
   4) 原 SVG 只保留文字层，标签仍可清晰阅读。
   小图标、按钮内图标不处理；页面切换 / 主题与配色变化时自动重画。 */
(function () {
  const P = window.PRESS;
  if (!P) return;

  const parseRgb = (raw) => {
    if (!raw) return null;
    const m = String(raw).match(/rgba?\(([^)]+)\)/);
    if (m) {
      const parts = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
      return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
    }
    const cm = String(raw).match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)/);
    if (cm) return { r: Number(cm[1]) * 255, g: Number(cm[2]) * 255, b: Number(cm[3]) * 255, a: cm[4] !== undefined ? Number(cm[4]) : 1 };
    const hex = String(raw).trim().match(/^#([0-9a-f]{3,8})$/i);
    if (hex) {
      let h = hex[1];
      if (h.length === 3) h = h.split('').map((c) => c + c).join('');
      return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length >= 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
    }
    return null;
  };

  const palette = () => {
    const rootStyle = getComputedStyle(document.documentElement);
    const tokens = ['--ink', '--ink-2', '--cobalt', '--verm', '--mint', '--amber', '--panel', '--paper', '--display-fg', '--display-bg'];
    const probe = document.createElement('span');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:absolute;left:-9999px;top:-9999px;visibility:hidden';
    document.body.appendChild(probe);
    const colors = [];
    try {
      for (const token of tokens) {
        const raw = rootStyle.getPropertyValue(token).trim();
        if (!raw) continue;
        probe.style.color = '';
        probe.style.color = raw;
        const c = parseRgb(getComputedStyle(probe).color);
        if (c) colors.push({ r: Math.round(c.r), g: Math.round(c.g), b: Math.round(c.b), token });
      }
    } finally {
      probe.remove();
    }
    return colors;
  };

  const tokenPaint = (pal, token) => {
    const color = pal.find((item) => item.token === token);
    return color ? `rgb(${color.r} ${color.g} ${color.b})` : 'none';
  };

  const bgOf = (el, pal) => {
    let cur = el.parentElement;
    const embed = el.closest('.pp-s9-embed');
    while (cur && cur !== document.body) {
      const bg = parseRgb(getComputedStyle(cur).backgroundColor);
      if (bg && bg.a > 0.5) return bg;
      if (cur === embed) break;
      cur = cur.parentElement;
    }
    const panel = pal.find((color) => color.token === '--panel');
    return panel || { r: 248, g: 250, b: 252, a: 1 };
  };

  const numeric = (v, fallback = 0) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : fallback;
  };

  const resolvePaint = (raw, pal) => {
    if (!raw || raw === 'none') return 'none';
    if (String(raw).startsWith('url(')) return tokenPaint(pal, '--cobalt');
    return raw;
  };

  const inlineShapes = (svg, vbW, vbH, targetW, targetH, strokeFactor, pal) => {
    const clone = svg.cloneNode(true);
    const srcAll = [svg, ...svg.querySelectorAll('*')];
    const dstAll = [clone, ...clone.querySelectorAll('*')];
    const ratio = vbW / Math.max(1, targetW);
    for (let i = 0; i < srcAll.length; i++) {
      const src = srcAll[i];
      const dst = dstAll[i];
      if (!src || !dst) continue;
      const tag = dst.tagName.toLowerCase();
      if (tag === 'text' || tag === 'tspan' || tag === 'foreignobject') continue;
      const cs = getComputedStyle(src);
      const fill = cs.fill && cs.fill !== 'none' ? resolvePaint(cs.fill, pal) : 'none';
      const stroke = cs.stroke && cs.stroke !== 'none' ? resolvePaint(cs.stroke, pal) : 'none';
      dst.setAttribute('fill', fill);
      if (fill !== 'none' && cs.fillOpacity && cs.fillOpacity !== '1') dst.setAttribute('fill-opacity', cs.fillOpacity);
      else dst.removeAttribute('fill-opacity');
      if (stroke !== 'none') {
        dst.setAttribute('stroke', stroke);
        const sw = Math.max(numeric(cs.strokeWidth, 1), ratio * strokeFactor);
        dst.setAttribute('stroke-width', String(sw));
        dst.setAttribute('stroke-linecap', 'butt');
        dst.setAttribute('stroke-linejoin', 'miter');
        if (cs.strokeDasharray && cs.strokeDasharray !== 'none') dst.setAttribute('stroke-dasharray', cs.strokeDasharray);
        if (cs.strokeOpacity && cs.strokeOpacity !== '1') dst.setAttribute('stroke-opacity', cs.strokeOpacity);
      } else {
        dst.removeAttribute('stroke');
        dst.removeAttribute('stroke-width');
        dst.removeAttribute('stroke-dasharray');
        dst.removeAttribute('stroke-opacity');
      }
      if (cs.opacity && cs.opacity !== '1') dst.setAttribute('opacity', cs.opacity);
      else dst.removeAttribute('opacity');
      if (cs.transform && cs.transform !== 'none' && !dst.hasAttribute('transform')) {
        dst.setAttribute('transform', cs.transform);
      }
      ['class', 'style', 'filter', 'mask', 'clip-path', 'data-tone', 'data-night', 'data-plane', 'data-on', 'data-mode', 'data-state'].forEach((a) => dst.removeAttribute(a));
    }
    clone.querySelectorAll('text, tspan, foreignObject').forEach((x) => x.remove());
    ['class', 'style', 'width', 'height'].forEach((a) => clone.removeAttribute(a));
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', String(Math.max(1, vbW)));
    clone.setAttribute('height', String(Math.max(1, vbH)));
    clone.setAttribute('viewBox', `0 0 ${vbW} ${vbH}`);
    return clone;
  };

  const quantize = (canvas, bgRaw, pal) => {
    if (!pal.length) return false;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return false;
    const { width, height } = canvas;
    const img = ctx.getImageData(0, 0, width, height);
    const data = img.data;
    // 与背景色接近的色板项当作「透明」让底色透出。已逐套核对 11 套方案 × 日夜：
    // 墨 / 钴 / 朱 / 薄荷 / 琥珀离面板色都在 90 以上，阈值 52 不会误吞图线颜色。
    const bgIdx = new Set();
    pal.forEach((c, i) => {
      const d = Math.hypot(c.r - bgRaw.r, c.g - bgRaw.g, c.b - bgRaw.b);
      if (d < 52) bgIdx.add(i);
    });
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 12) { data[i + 3] = 0; continue; }
      let best = 0;
      let bestD = Infinity;
      for (let j = 0; j < pal.length; j++) {
        const c = pal[j];
        const d = (data[i] - c.r) ** 2 + (data[i + 1] - c.g) ** 2 + (data[i + 2] - c.b) ** 2;
        if (d < bestD) { bestD = d; best = j; }
      }
      if (bgIdx.has(best)) {
        data[i + 3] = 0;
      } else {
        const c = pal[best];
        data[i] = c.r;
        data[i + 1] = c.g;
        data[i + 2] = c.b;
        data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return true;
  };

  let genToken = 0;

  const redraw = (svg, meta, pal) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (meta.token !== genToken || !svg.isConnected) {
        resolve(false);
        return;
      }
      try {
        const canvas = meta.canvas;
        canvas.width = meta.tw;
        canvas.height = meta.th;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('无法获取 canvas 2D 上下文');
        const bg = bgOf(svg, pal);
        ctx.fillStyle = `rgb(${Math.round(bg.r)} ${Math.round(bg.g)} ${Math.round(bg.b)})`;
        ctx.fillRect(0, 0, meta.tw, meta.th);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, 0, 0, meta.tw, meta.th);
        resolve(quantize(canvas, bg, pal));
      } catch (error) {
        console.warn('pixel-art: 重绘失败', error);
        resolve(false);
      }
    };
    img.onerror = () => {
      console.warn('pixel-art: 无法栅格化 SVG', svg.getAttribute('aria-label') || svg.getAttribute('class') || '');
      resolve(false);
    };
    img.src = meta.url;
  });

  const shouldPixelate = (svg) => {
    const rect = svg.getBoundingClientRect();
    if (rect.width < 100 || rect.height < 46) return false;
    if (svg.closest('.s9-ico, .s9-ico-inline, .s9-tb-catbtn, .s9-btn, .s9-chip, .s9-tag')) return false;
    const cls = String(svg.getAttribute('class') || '');
    if (/ico|icon|logo|brand/i.test(cls)) return false;
    if (svg.querySelectorAll('*').length < 6) return false;
    return true;
  };

  const restore = (svg) => {
    const fo = svg.querySelector(':scope > foreignObject.pp-pixel-fo');
    if (fo) fo.remove();
    svg.querySelectorAll('[data-pp-hidden="1"]').forEach((el) => {
      // 还原成隐藏之前的内联 visibility（原先没有就移除），不能一律清掉。
      const before = el.getAttribute('data-pp-vis');
      if (before) el.style.visibility = before;
      else el.style.removeProperty('visibility');
      el.removeAttribute('data-pp-hidden');
      el.removeAttribute('data-pp-vis');
    });
    svg.classList.remove('pp-pixel-svg');
    svg.__ppPix = null;
  };

  const processSvg = async (svg, token, pal) => {
    if (!svg.isConnected || token !== genToken) return;
    if (svg.__ppPix && svg.querySelector(':scope > foreignObject.pp-pixel-fo') && svg.__ppPix.token === token) return;
    const rect = svg.getBoundingClientRect();
    const vb = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
    let vbW = vb[2];
    let vbH = vb[3];
    if (!(vbW > 0 && vbH > 0)) {
      vbW = Math.max(1, Math.round(rect.width));
      vbH = Math.max(1, Math.round(rect.height));
    }
    const shapeCount = svg.querySelectorAll('path, line, polyline, polygon, circle, ellipse, rect').length;
    const labelText = `${svg.getAttribute('class') || ''} ${svg.getAttribute('aria-label') || ''}`;
    // 密集轨迹图（眼图 / 星座点云等）保留更高的像素分辨率与更细的线，
    // 否则 40 条轨迹合并成色块会看不出判决窗口；其它图表继续用块状像素风格。
    const dense = shapeCount > 24 || /eye|眼图|constellation|星座|scatter|trajectory|轨迹/i.test(labelText);
    const divisor = dense ? 2 : (rect.width >= 520 ? 4 : (rect.width >= 320 ? 3 : 2));
    const maxW = dense ? 460 : 260;
    const minW = dense ? 72 : 36;
    const targetW = Math.max(minW, Math.min(maxW, Math.round(rect.width / divisor)));
    const targetH = Math.max(20, Math.round(targetW * vbH / vbW));
    const clone = inlineShapes(svg, vbW, vbH, targetW, targetH, dense ? 1 : 1.35, pal);
    const xml = new XMLSerializer().serializeToString(clone);
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
    const canvas = document.createElementNS('http://www.w3.org/1999/xhtml', 'canvas');
    canvas.className = 'pp-pixel-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    const meta = { url, tw: targetW, th: targetH, canvas, token };
    // 先在脱离文档的 canvas 上画；成功之后才隐藏原图形并挂上画布。
    // 反过来（先藏后画）时，异步期间代次变了就会留下一张既没有矢量也没有像素的空图。
    const ok = await redraw(svg, meta, pal);
    if (token !== genToken || !svg.isConnected) return;
    if (!ok) {
      restore(svg);
      return;
    }
    // 旧画布（上一套配色 / 尺寸）撑到新画布就绪才换掉，切换时不闪一帧矢量。
    restore(svg);
    // 原 SVG 只留文字层
    const hideTags = new Set(['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'image', 'use']);
    svg.querySelectorAll('*').forEach((el) => {
      const tag = el.tagName.toLowerCase();
      if (hideTags.has(tag) || (tag === 'g' && !el.querySelector('text'))) {
        el.setAttribute('data-pp-vis', el.style.visibility || '');
        el.style.visibility = 'hidden';
        el.setAttribute('data-pp-hidden', '1');
      }
    });
    svg.classList.add('pp-pixel-svg');
    const fo = document.createElementNS('http://www.w3.org/2000/svg', 'foreignObject');
    fo.setAttribute('x', '0');
    fo.setAttribute('y', '0');
    fo.setAttribute('width', '100%');
    fo.setAttribute('height', '100%');
    fo.setAttribute('class', 'pp-pixel-fo');
    fo.setAttribute('aria-hidden', 'true');
    fo.appendChild(canvas);
    svg.insertBefore(fo, svg.firstChild);
    svg.__ppPix = meta;
  };

  const isDenseChart = (svg) => {
    const cls = svg.getAttribute('class') || '';
    const label = svg.getAttribute('aria-label') || '';
    const labelText = `${cls} ${label}`;
    // 地图 / 插画 / 实拍帧仍做像素块栅格化；需要读形状与趋势的分析型图表保留矢量细线。
    const exclude = /map|globe|gl-svg|dxcc|zone-svg|gm-svg|sdrm-svg|ppm-svg|scene|glyph|frame|illustration|poster|testcard|photo|mob-car|chassis|wires/i;
    const include = /plot|chart|scope|waveform|spectrum|response|curve|smith|sweep|trace|eye|眼图|constellation|星座|scatter|散点|trajectory|轨迹|radar|雷达|rose|扇区|dial|度盘|gauge|表盘|meter|刻度|profile|趋势|trend|驻波|swr|阻抗|方向图|pattern|xray|x 射线|flux|通量|filter|滤波|扫频|vna|muf|gate|luf|owf|doppler|多普勒|波形|频谱/i;
    const shapeCount = svg.querySelectorAll('path, line, polyline, polygon, circle, ellipse, rect').length;
    if (exclude.test(cls) && !/plot|chart|scope|curve|sweep|trace/i.test(cls)) return false;
    if (include.test(labelText)) return true;
    if (shapeCount > 24 && !exclude.test(labelText)) return true;
    return false;
  };

  // 密集叠加轨迹（眼图 / 星座点云）：像素栅格化会把 40 条细线量化成碎段；
  // 保留矢量轨迹保证可辨认，只把描边规整为整数像素硬边、颜色仍走 Pixel 配色变量。
  const enhanceDense = (svg) => {
    if (svg.__ppDense) return;
    if (svg.__ppPix) restore(svg);
    svg.classList.add('pp-pixel-vector');
    svg.querySelectorAll('path, line, polyline, polygon, circle, ellipse, rect').forEach((el) => {
      if (el.closest('defs')) return;
      const cs = getComputedStyle(el);
      if (!cs.stroke || cs.stroke === 'none') return;
      const sw = Math.max(1, Math.round(numeric(cs.strokeWidth, 1)));
      el.style.strokeLinecap = 'butt';
      el.style.strokeLinejoin = 'miter';
      el.style.strokeWidth = `${sw}px`;
      el.style.vectorEffect = 'non-scaling-stroke';
    });
    svg.__ppDense = true;
  };

  const apply = (root) => {
    if (!root) return;
    genToken += 1;
    const token = genToken;
    const svgs = [...root.querySelectorAll('.pp-s9-embed svg')].filter(shouldPixelate);
    if (!svgs.length) return;
    const dense = [];
    const rest = [];
    svgs.forEach((svg) => { (isDenseChart(svg) ? dense : rest).push(svg); });
    dense.forEach(enhanceDense);
    if (!rest.length) return;
    const pal = palette();
    if (!pal.length) {
      console.warn('pixel-art: 当前配色未解析出可用色板，跳过像素化');
      return;
    }
    const batchSize = 6;
    (async () => {
      for (let i = 0; i < rest.length; i += batchSize) {
        if (token !== genToken) return;
        const batch = rest.slice(i, i + batchSize);
        await Promise.all(batch.map((svg) => processSvg(svg, token, pal).catch((error) => {
          console.warn('pixel-art: 处理 SVG 失败', error);
          if (token === genToken) restore(svg);
        })));
        if (i + batchSize < rest.length) await new Promise((resolve) => setTimeout(resolve, 0));
      }
    })();
  };

  P.pixelArt = { apply, palette };
})();
