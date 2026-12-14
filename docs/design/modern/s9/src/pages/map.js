/* S9 CONSOLE · s9/src/pages/map.js · 灰线地图（/grayline）页面级板
   功能基线：crates/app/src/pages/grayline.rs + pages/map/map_view.rs / grayline_overlay.rs
   + crates/core/src/astro.rs::{solar_declination, subsolar_longitude, terminator_lat}
   + MapView（等距圆柱、三份平铺、缩放 / 平移 / 捏合 / 双击复位）。
   现有能力一条不多：一张世界地图、实时晨昏圈与夜半球、太阳直射点 / 反日点、
   UTC 时钟、±12 h 时间偏移滑杆（步长 0.5 h）、5 个预设、两项图例、操作提示、读图说明。
   版面：页头 → 01 灰线台（地图 + 时刻台 + 图例 + 读法）→ 页尾 0 块
        → 状态矩阵 / 版式状态 / 数据契约 / 族级参考。

   设计板用固定示意时刻（12-14 16:00 UTC）现算晨昏几何，不读 URL、不落盘、不发请求；
   产品页按当前时间每 60 s 重算。真实口径与差异见
   docs/design/modern/s9-grayline-page-redesign.md。 */

/* 世界轮廓：与 crates/app/src/pages/map/world_data.rs 的 CONTINENTS 同源，
   16 段多边形（首段空串丢弃），经纬度按 lon,lat 紧凑排列。只做定位背景，不是精确海岸线。 */
S9.GL_LAND_DATA = '-168,65 -160,70 -140,70 -120,72 -100,72 -90,68 -85,60 -80,55 -70,55 -65,47 -70,40 -75,35 -80,30 -85,25 -90,20 -95,16 -90,15 -85,10 -83,8 -88,13 -92,15 -97,16 -105,20 -110,24 -115,30 -122,37 -125,40 -125,48 -130,52 -135,57 -145,60 -155,60 -165,60 -168,65;-80,10 -75,12 -70,11 -60,8 -52,5 -50,0 -45,-5 -40,-10 -38,-15 -40,-22 -48,-28 -53,-34 -58,-39 -65,-47 -68,-55 -72,-55 -75,-50 -72,-42 -70,-35 -70,-28 -75,-22 -80,-15 -80,-5 -80,5 -80,10;-17,15 -16,21 -15,25 -10,30 -5,33 0,35 10,37 20,32 30,32 33,30 35,20 40,15 50,12 45,5 40,-5 35,-15 30,-25 25,-35 20,-35 15,-30 10,-20 5,-10 0,0 -5,5 -10,5 -15,10 -17,15;-10,45 -5,45 0,50 5,55 10,60 15,65 20,70 30,70 40,65 45,60 40,55 35,50 30,45 25,40 20,38 15,35 10,35 5,40 0,40 -5,40 -10,43 -10,45;40,65 50,70 60,70 70,70 80,72 100,75 120,72 140,70 160,65 170,65 178,60 170,55 160,50 150,45 140,40 135,35 130,30 120,25 110,20 105,10 100,5 95,10 90,20 80,25 70,25 60,25 55,25 50,30 45,30 40,35 45,40 45,50 40,55 40,65;115,-20 120,-15 130,-12 140,-15 145,-18 150,-20 150,-25 145,-30 140,-35 135,-35 130,-32 125,-30 120,-25 115,-25 115,-20;-45,60 -40,65 -35,70 -30,75 -25,80 -20,80 -20,75 -25,70 -30,65 -40,60 -45,60;-180,-70 -120,-72 -60,-70 0,-68 60,-70 120,-72 180,-70 180,-90 -180,-90 -180,-70;-24,66 -18,66 -14,64 -18,63 -24,63 -24,66;-6,58 -3,53 0,51 -4,50 -8,51 -8,55 -6,58;141,45 144,44 143,42 141,40 140,37 138,35 135,34 132,33 130,32 131,34 134,35 137,37 139,39 141,41 141,45;44,-12 47,-15 50,-16 50,-22 47,-25 44,-20 44,-12;173,-35 176,-38 178,-38 178,-41 175,-41 172,-40 170,-42 167,-46 168,-47 171,-44 173,-41 173,-35;-84,22 -80,23 -77,21 -74,20 -72,18 -75,17 -79,18 -82,21 -84,22;131,-1 137,-2 141,-3 146,-6 148,-9 144,-9 140,-8 134,-4 131,-1';

/* 设计板示意时刻：2026-12-14 16:00 UTC（周一）。产品用当前时间 + 偏移现算。 */
S9.GL_SAMPLE = {
  iso: '2026-12-14T16:00:00Z',
  hour: 16,
  minute: 0,
  dateLabel: '12-14 · 周一',
  clock: '16:00',
};

/* 5 个预设逐字来自 grayline.rs 的 ChipGroup；文案只换成排版用减号与空格。 */
S9.GL_PRESETS = [
  { label: '−6 h', value: -6 },
  { label: '−1 h', value: -1 },
  { label: '现在', value: 0 },
  { label: '+1 h', value: 1 },
  { label: '+6 h', value: 6 },
];

/* 图例四项：前两项是旧页已有的「晨昏圈 / 太阳直射点」，
   后两项来自 overlay 已画、但旧图例漏掉的夜半球与反日点。 */
S9.GL_LEGEND = [
  { key: 'night', label: '夜半球', note: '晨昏圈背向太阳的一侧' },
  { key: 'term', label: '晨昏圈', note: '日出 / 日落分界' },
  { key: 'sun', label: '太阳直射点', note: '实心点' },
  { key: 'anti', label: '反日点', note: '空心环' },
];

/* 大陆标注只取 world_data.rs 的洲名坐标的近似中心；不是国家标注。 */
S9.GL_CONTINENTS = [
  { name: '北美洲', lon: -100, lat: 45 },
  { name: '南美洲', lon: -62, lat: -8 },
  { name: '非洲', lon: 18, lat: 4 },
  { name: '欧洲', lon: 18, lat: 54, minor: 1 },
  { name: '亚洲', lon: 95, lat: 45 },
  { name: '大洋洲', lon: 134, lat: -25 },
  { name: '南极洲', lon: 0, lat: -78, minor: 1 },
];

/* ---------------- 投射与太阳几何（与 core::astro 同式） ---------------- */

S9.glProject = (lon, lat) => [(lon + 180) * 2, (90 - lat) * 2];

S9.glDayOfYear = (year, month, day) => {
  const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const cum = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  return cum[month - 1] + day + (leap && month > 2 ? 1 : 0);
};

S9.glSolar = (hour) => {
  const doy = S9.glDayOfYear(2026, 12, 14);
  const decl = 23.44 * Math.sin((2 * Math.PI * (doy - 81)) / 365.25);
  const subsolarLon = 15 * (12 - hour);
  return { decl, subsolarLon };
};

S9.glTerminatorLat = (lon, decl, subsolarLon) => {
  const d = Math.abs(decl) < 1 ? (decl < 0 ? -1 : 1) : decl;
  const h = ((lon - subsolarLon) * Math.PI) / 180;
  return (Math.atan(-Math.cos(h) / Math.tan((d * Math.PI) / 180)) * 180) / Math.PI;
};

S9.glBandPath = (decl, subsolarLon, halfBand) => {
  const upper = [];
  const lower = [];
  for (let x = 0; x <= 720; x += 2) {
    const lon = x / 2 - 180;
    const lat = S9.glTerminatorLat(lon, decl, subsolarLon);
    const y = (90 - lat) * 2;
    upper.push(`${x.toFixed(1)} ${(y - halfBand * 2).toFixed(1)}`);
    lower.push(`${x.toFixed(1)} ${(y + halfBand * 2).toFixed(1)}`);
  }
  return `M${upper.join('L')}L${lower.reverse().join('L')}Z`;
};

S9.glNightPath = (decl, subsolarLon) => {
  const pts = [];
  for (let x = 0; x <= 720; x += 2) {
    const lon = x / 2 - 180;
    const lat = S9.glTerminatorLat(lon, decl, subsolarLon);
    pts.push(`${x.toFixed(1)} ${((90 - lat) * 2).toFixed(1)}`);
  }
  const close = decl >= 0 ? 'L720 360L0 360Z' : 'L720 0L0 0Z';
  return `M${pts.join('L')}${close}`;
};

S9.glLandPaths = () => {
  if (S9.GL_LAND_PATHS) return S9.GL_LAND_PATHS;
  S9.GL_LAND_PATHS = S9.GL_LAND_DATA.split(';').filter(Boolean).map((poly) => {
    const pts = poly.split(' ').map((pair) => {
      const [lon, lat] = pair.split(',').map(Number);
      const [x, y] = S9.glProject(lon, lat);
      return `${x.toFixed(1)} ${y.toFixed(1)}`;
    });
    return `M${pts.join('L')}Z`;
  });
  return S9.GL_LAND_PATHS;
};

S9.glCompass = (value, pos, neg) => {
  const abs = Math.abs(value);
  return `${abs.toFixed(1)}°${value >= 0 ? pos : neg}`;
};

S9.glPct = (x, y) => ({
  left: `${((x / 720) * 100).toFixed(2)}%`,
  top: `${((y / 360) * 100).toFixed(2)}%`,
});

/* ---------------- 时刻偏移与地图缩放状态 ----------------
   设计板固定示意时刻 12-14 16:00 UTC；面板上的 ±12 h 滑杆、5 个预设与缩放按钮都写在这份状态里。
   产品用当前时间 + 偏移现算，这里只换基准时刻，几何公式不变。 */
S9.glState = { offset: 0, zoom: 1, view: null };

S9.glSample = () => {
  const base = Date.UTC(2026, 11, 14, S9.GL_SAMPLE.hour, S9.GL_SAMPLE.minute);
  const t = new Date(base + S9.glState.offset * 3600e3);
  const week = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][t.getUTCDay()];
  return {
    iso: t.toISOString(),
    hour: t.getUTCHours(),
    minute: t.getUTCMinutes(),
    clock: `${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}`,
    dateLabel: `${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())} · ${week}`,
  };
};

S9.glOffsetLabel = () => {
  const v = S9.glState.offset;
  if (v === 0) return { badge: 'NOW · 0.0 h', state: 'now', value: '0.0 h', text: '现在（UTC）' };
  const sign = v > 0 ? '+' : '−';
  const abs = Math.abs(v).toFixed(1);
  return { badge: `PREVIEW · ${sign}${abs} h`, state: 'preview', value: `${sign}${abs} h`, text: `${sign}${abs} 小时（UTC）` };
};

S9.glView = () => {
  const w = 720 / S9.glState.zoom;
  const h = 360 / S9.glState.zoom;
  const cx = S9.glState.view ? S9.glState.view.cx : 360;
  const cy = S9.glState.view ? S9.glState.view.cy : 180;
  const x = Math.min(Math.max(0, cx - w / 2), 720 - w);
  const y = Math.min(Math.max(0, cy - h / 2), 360 - h);
  return { x, y, w, h };
};

/* 把缩放 / 平移写到地图；换板或重渲染后由 S9.render() 再调一次。 */
S9.glMount = () => {
  const svg = $('#board .s9-gl-svg');
  if (!svg) return;
  const v = S9.glView();
  svg.setAttribute('viewBox', `${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.w.toFixed(1)} ${v.h.toFixed(1)}`);
  const hint = $('#board [data-gl-zoom-hint]');
  if (hint) hint.textContent = `ZOOM ${S9.glState.zoom.toFixed(2)}×`;
};

S9.glZoom = (dir, quiet) => {
  const st = S9.glState;
  if (dir === 'reset') {
    st.zoom = 1;
    st.view = null;
  } else {
    const next = Math.min(16, Math.max(1, dir === 'in' ? st.zoom * 1.6 : st.zoom / 1.6));
    if (next !== st.zoom) {
      const v = S9.glView();
      st.view = { cx: v.x + v.w / 2, cy: v.y + v.h / 2 };
      st.zoom = next;
    }
  }
  S9.glMount();
  if (!quiet) S9.toast(dir === 'reset' ? '地图视图已复位' : `地图缩放 · ${st.zoom.toFixed(2)}×`);
};

S9.glSetOffset = (value, quiet) => {
  const v = Math.min(12, Math.max(-12, Math.round(Number(value) * 2) / 2));
  if (v === S9.glState.offset) return;
  const hadFocus = document.activeElement instanceof Element && document.activeElement.matches('[data-gl-scrub]');
  S9.glState.offset = v;
  S9.render();
  S9.glMount();
  // 重渲染会换掉滑杆节点；键盘操作（← → / Home / End）要把焦点接回去，否则第二次按键落空。
  if (hadFocus) {
    const scrub = $('#board [data-gl-scrub]');
    if (scrub) scrub.focus({ preventScroll: true });
  }
  if (!quiet) S9.toast(S9.glOffsetLabel().badge);
};

/* ---------------- 页面板 ---------------- */

S9.B.map = () => {
  const sample = S9.glSample();
  const off = S9.glOffsetLabel();
  const { decl, subsolarLon } = S9.glSolar(sample.hour + sample.minute / 60);
  const land = S9.glLandPaths();
  const contract = S9.routeDataContract('/grayline', 'map');
  const [sunX, sunY] = S9.glProject(subsolarLon, decl);
  const [antiX, antiY] = S9.glProject(subsolarLon >= 0 ? subsolarLon - 180 : subsolarLon + 180, -decl);
  const sunPos = S9.glPct(sunX, sunY);
  const antiPos = S9.glPct(antiX, antiY);

  /* 大陆与太阳标签走 HTML 叠层：字号不随 SVG viewBox 缩放。
     旧页把这些字画在 SVG 里，390px 下 8px 字实际只有 3.2px。 */
  const continentLabels = S9.GL_CONTINENTS.map((c) => {
    const [x, y] = S9.glProject(c.lon, c.lat);
    const pos = S9.glPct(x, y);
    return `<span class="s9-gl-quad${c.minor ? ' s9-gl-quad--minor' : ''}" style="left:${pos.left};top:${pos.top}" aria-hidden="true">${c.name}</span>`;
  }).join('');

  const grid = [];
  for (let lon = -180; lon <= 180; lon += 30) {
    const x = (lon + 180) * 2;
    grid.push(`<line x1="${x}" y1="0" x2="${x}" y2="360" class="s9-gl-gridline${lon === 0 ? ' is-strong' : ''}"/>`);
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = (90 - lat) * 2;
    grid.push(`<line x1="0" y1="${y}" x2="720" y2="${y}" class="s9-gl-gridline${lat === 0 ? ' is-strong' : ''}"/>`);
  }

  const axisTicks = [
    ['180°W', 0], ['120°W', 1], ['60°W', 0], ['0°', 0], ['60°E', 0], ['120°E', 1], ['180°E', 0],
  ].map(([label, minor], i) => {
    const edge = i === 0 ? ' is-first' : (i === 6 ? ' is-last' : '');
    return `<span class="${minor ? 'is-minor' : ''}${edge}" style="left:${((i / 6) * 100).toFixed(2)}%">${label}</span>`;
  }).join('');

  const presets = S9.GL_PRESETS.map((p) => F.chip(p.label, {
    sm: true,
    on: p.value === S9.glState.offset,
    act: 'gl-preset',
    data: { offset: p.value },
    extra: `aria-pressed="${p.value === S9.glState.offset ? 'true' : 'false'}" data-gl-preset="${p.value}"`,
  })).join('');

  const legend = S9.GL_LEGEND.map((item) => `<span class="s9-gl-lg"><i class="s9-gl-sw" data-k="${item.key}" aria-hidden="true"></i><b>${item.label}</b><em>${item.note}</em></span>`).join('');

  const head = `<div class="s9-gl-head" ${S9.attrI(1)}>
    <div class="s9-gl-head-main">
      <span class="s9-gl-kicker s9-mono">MAP / TERMINATOR DESK</span>
      <div class="s9-gl-title-row">
        <h2 class="s9-h s9-gl-title">灰线地图</h2>
        <span class="s9-gl-title-en s9-mono">GRAYLINE</span>
        <span class="s9-gl-head-count s9-mono">1 图 · 2 个太阳点 · 5 预设 · ±12 h</span>
      </div>
      <p class="s9-gl-sub">实时晨昏圈 · 低频 DX 灰线窗口</p>
      <p class="s9-gl-scope">本页只回答「此刻哪条路径在日出 / 日落附近」。传播预测在 <span class="s9-mono">/muf</span>，太阳活动在 <span class="s9-mono">/solar</span>，网格与 DXCC 着色分别在 <span class="s9-mono">/grid-map</span>、<span class="s9-mono">/dxcc-map</span>；页尾没有自测与相关主题。</p>
    </div>
    <div class="s9-gl-head-side">
      <div class="s9-gl-tags">${F.tag('LOCAL · 纯计算', { tone: 'accent' })}${F.tag('SIG · MAP', { tone: 'blue' })}${F.tag('页尾 0 块')}</div>
      <div class="s9-gl-facts">
        <span><b class="s9-mono">1</b><i>张世界地图</i></span>
        <span><b class="s9-mono">2</b><i>个太阳点</i></span>
        <span><b class="s9-mono">5</b><i>个预设</i></span>
      </div>
      <p class="s9-gl-head-note">设计板用固定示意时刻；产品按当前时间每 60 s 重算。</p>
    </div>
  </div>`;

  const map = `<div class="s9-gl-map-wrap">
    <div class="s9-gl-map" data-gl-map role="group" aria-label="灰线地图：拖拽平移、滚轮或双指缩放、双击复位、可跨 180° 连续">
      <svg class="s9-gl-svg" data-gl-svg viewBox="0 0 720 360" preserveAspectRatio="xMidYMid meet" role="img"
        aria-label="${sample.dateLabel.split(' · ')[0]} ${sample.clock} UTC 的晨昏圈示意：太阳直射点 ${S9.glCompass(decl, 'N', 'S')}、${S9.glCompass(subsolarLon, 'E', 'W')}；深色为夜半球，黄色带为晨昏圈。">
        <defs>
          <radialGradient id="s9-gl-sun-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stop-color="#ffcf6b" stop-opacity=".55"></stop>
            <stop offset=".55" stop-color="#ffcf6b" stop-opacity=".16"></stop>
            <stop offset="1" stop-color="#ffcf6b" stop-opacity="0"></stop>
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="720" height="360" class="s9-gl-ocean"></rect>
        <g class="s9-gl-grid" aria-hidden="true">${grid.join('')}</g>
        <g class="s9-gl-land" aria-hidden="true">${land.map((d) => `<path d="${d}"></path>`).join('')}</g>
        <path d="${S9.glNightPath(decl, subsolarLon)}" class="s9-gl-night"></path>
        <g class="s9-gl-term" aria-hidden="true">
          <path d="${S9.glBandPath(decl, subsolarLon, 6)}" class="s9-gl-band s9-gl-band--outer"></path>
          <path d="${S9.glBandPath(decl, subsolarLon, 2)}" class="s9-gl-band s9-gl-band--inner"></path>
          <path d="${S9.glBandPath(decl, subsolarLon, 0.3)}" class="s9-gl-band-line"></path>
        </g>
        <circle cx="${sunX.toFixed(1)}" cy="${sunY.toFixed(1)}" r="24" fill="url(#s9-gl-sun-glow)" class="s9-gl-sun-glow"></circle>
        <circle cx="${sunX.toFixed(1)}" cy="${sunY.toFixed(1)}" r="4" class="s9-gl-sun-dot"></circle>
        <circle cx="${antiX.toFixed(1)}" cy="${antiY.toFixed(1)}" r="4" class="s9-gl-anti-dot"></circle>
      </svg>
      <div class="s9-gl-quads" aria-hidden="true">${continentLabels}</div>
      <div class="s9-gl-lat" aria-hidden="true"><span style="top:16.67%">60°N</span><span style="top:50%">0°</span><span style="top:83.33%">60°S</span></div>
      <div class="s9-gl-sun-label${sunX > 540 ? ' is-left' : ''}" style="left:${sunPos.left};top:${sunPos.top}">
        <b class="s9-mono">直射点 ${S9.glCompass(decl, 'N', 'S')} · ${S9.glCompass(subsolarLon, 'E', 'W')}</b>
      </div>
      <div class="s9-gl-anti-label${antiX > 540 ? ' is-left' : ''}" style="left:${antiPos.left};top:${antiPos.top}"><span class="s9-mono">反日点</span></div>
      <div class="s9-gl-map-hud">
        <div class="s9-gl-zoom" role="group" aria-label="地图缩放">
          ${F.btn(F.iconSvg('plus'), { xs: true, icon: true, noArrow: true, className: 's9-gl-zbtn', act: 'gl-zoom', data: { dir: 'in' }, extra: 'aria-label="放大"' })}
          ${F.btn(F.iconSvg('minus'), { xs: true, icon: true, noArrow: true, className: 's9-gl-zbtn', act: 'gl-zoom', data: { dir: 'out' }, extra: 'aria-label="缩小"' })}
          ${F.btn(F.iconSvg('scan'), { xs: true, icon: true, noArrow: true, className: 's9-gl-zbtn', act: 'gl-zoom', data: { dir: 'reset' }, extra: 'aria-label="重置视图"' })}
        </div>
        <span class="s9-gl-zoom-hint s9-mono" data-gl-zoom-hint>ZOOM 1.00×</span>
      </div>
    </div>
    <div class="s9-gl-axis" aria-hidden="true">${axisTicks}</div>
    <p class="s9-gl-hint">${F.iconSvg('grid', { className: 's9-ico-inline' })} 等距圆柱 · 简化轮廓 · 滚轮 / 双指缩放 · 拖拽平移 · 双击复位 · 跨 180° 连续</p>
  </div>`;

  const scrubPct = 50 + (S9.glState.offset / 12) * 50;
  const fillLeft = S9.glState.offset >= 0 ? 50 : scrubPct;
  const fillWidth = Math.abs(S9.glState.offset / 12) * 50;

  const rail = `<aside class="s9-gl-rail" aria-label="时刻台">
    <div class="s9-gl-rail-head">
      <span class="s9-gl-rail-kicker s9-mono">时刻 / TIME</span>
      <span class="s9-gl-state s9-mono" data-state="${off.state}" role="status">${off.badge}</span>
    </div>
    <div class="s9-gl-clock-row">
      <time class="s9-gl-clock s9-mono" datetime="${sample.iso}">${sample.clock}</time>
      <div class="s9-gl-clock-side"><b class="s9-mono">UTC</b><span>${sample.dateLabel}</span></div>
    </div>
    <div class="s9-gl-offset-row">
      <span class="s9-gl-offset-label">偏移 / OFFSET</span>
      <b class="s9-gl-offset-value s9-mono">${off.value}</b>
    </div>
    <div class="s9-gl-scrub" role="slider" tabindex="0" data-gl-scrub aria-label="时间偏移（小时）" aria-valuemin="-12" aria-valuemax="12" aria-valuenow="${S9.glState.offset}" aria-valuetext="${off.text}">
      <div class="s9-gl-scrub-track" aria-hidden="true">
        <i class="s9-gl-scrub-fill" style="left:${fillLeft}%;width:${fillWidth}%"></i>
        <i class="s9-gl-scrub-zero"></i>
        <i class="s9-gl-scrub-thumb" style="left:${scrubPct}%"></i>
      </div>
      <div class="s9-gl-scrub-ticks s9-mono" aria-hidden="true"><span>−12</span><span>−6</span><span class="is-zero">0</span><span>+6</span><span>+12</span></div>
    </div>
    <div class="s9-gl-presets" role="group" aria-label="时间偏移预设">${presets}</div>
    <p class="s9-gl-rail-note">拖动只改预览时刻；晨昏圈与直射点由该时刻现算。</p>
    <div class="s9-gl-rail-foot">
      <span class="s9-mono">−12 h</span>
      <span>步长 0.5 h</span>
      <span class="s9-mono">+12 h</span>
    </div>
  </aside>`;

  const legendBlock = `<div class="s9-gl-under">
    <div class="s9-gl-legend">${legend}</div>
    <span class="s9-gl-under-meta s9-mono">4 项 · 形状 + 文字</span>
  </div>`;

  const read = `<div class="s9-gl-read">
    <span class="s9-gl-read-k s9-mono">读法 / HOW TO READ</span>
    <p>黄色带为<em>晨昏圈</em>（日出/日落分界），随 UTC 时间实时移动；实心点为<em>太阳直射点</em>、空心为<em>反日点</em>。两端处于灰线的路径，常是 <b class="s9-mono">160m / 80m</b> 低频 DX 的黄金窗口。</p>
    <span class="s9-gl-read-foot s9-mono">几何日光分界 · 不是传播预测</span>
  </div>`;

  const consolePanel = `${F.panel('', '', `
    <div class="s9-gl-console-head">
      <div>
        <span class="s9-gl-console-kicker s9-mono">01 / TERMINATOR PLOTTER</span>
        <h3 class="s9-gl-console-title">灰线台 <span>晨昏圈 · 太阳直射点 · 时间偏移</span></h3>
      </div>
      <div class="s9-gl-console-meta">${F.tag(`示意 · ${sample.dateLabel.split(' · ')[0]} ${sample.clock} UTC`, { tone: 'blue' })}<span class="s9-mono">SAMPLE</span></div>
    </div>
    <div class="s9-gl-body">
      <div class="s9-gl-stage">${map}</div>
      ${rail}
    </div>
    ${legendBlock}
    ${read}
  `, { className: 's9-gl-console', rawBody: true, attrs: `aria-label="01 灰线台" ${S9.attrI(2)}`, tag: 'section' })}`;

  const after = `<div class="s9-gl-after" ${S9.attrI(3)}>
    <span class="s9-gl-after-k s9-mono">页尾 / TAIL</span>
    <b>0 块</b>
    <p>本页未登记自测与相关主题；不画假题目、假链接。下一站：<span class="s9-mono">/muf</span> 传播预测 · <span class="s9-mono">/solar</span> 太阳活动。</p>
  </div>`;

  /* ---------- 状态矩阵 ---------- */
  const states = [
    ['偏移 0', '时刻台徽标 NOW · 0.0 h，时钟旁「现在」；零位虚线对齐滑块', '默认'],
    ['偏移 ≠ 0', '徽标 PREVIEW · +6.0 h；时钟与日期改成预览时刻；预设全部取消选中', '拖动 / 点预设'],
    ['±12 h 边缘', '滑块贴边，日期可能跨天；rail 脚注仍显示 −12 / +12', '可预览边界'],
    ['预设 5 档', '−6 / −1 / 现在 / +1 / +6；选中态用实心底 + aria-pressed', '一键跳转'],
    ['地图缩放', '范围 1–16×；+ / − / 重置三键；双击复位；跨 180° 连续三段', 'MapView 既有'],
    ['窄屏', '地图整宽 2:1；时刻台下移单列；图例 2×2；轴只留 5 个刻度', '≤ 720px'],
    ['无加载 / 错误 / 空态', '底图是编译期常量；时间纯计算；不请求、不落盘、不写 URL', '本页没有数据空态'],
    ['键盘', '滑块 ← / → 步进 0.5 h；Home / End 到两端；预设 Tab + Enter', 'Slider 既有'],
    ['每秒秒数', '旧页时钟显示秒但 60 s 才刷新；新设计只显示到分钟', '修正误导'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('无') || n.includes('边缘') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      <div class="s9-gl-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('本页没有网络请求，也没有「数据未到」的加载 / 错误 / 空态。地图底图与大陆轮廓是编译期常量；晨昏圈、夜半球、直射点与反日点全部由预览时刻现算。')}
    `, { className: 's9-gl-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 时间与地图各一组`) })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-gl-wire" data-layout="${kind}" aria-hidden="true"><span></span><span></span><span></span></div>`;
  const layoutCard = (label, tone, title, note, kind) => `<div class="s9-gl-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${wire(kind)}
    <p class="s9-gl-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-gl-layouts-grid">
      ${layoutCard('桌面', 'accent', '≥ 1024px', '页头左文右读数；灰线台 = 地图 1fr + 时刻台 318px，分隔线一条；图例一行 4 项；读法通栏。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1023px', '页头纵排；地图整宽 2:1；时刻台下移，时钟 / 偏移与滑杆 / 预设排成两栏；图例仍一行。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；地图整宽，轴留 5 刻度；时刻台单列；图例 2×2；读法两行；无横向滚动。', 'mobile')}
    </div>
    <div class="s9-gl-layouts-foot">${F.note('地图固定 2:1（720×360 viewBox）；桌面约 802×401，390px 预览约 342×171。文字标注全部走 HTML 叠层，字号 8–10px 不随 viewBox 缩到 3–4px。')}</div>
  `, { className: 's9-gl-layouts', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 页尾 0 块') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-gl-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('当前时刻'), 'UTC 现在；产品每 60 s 刷新一次', 'js_sys::Date + set_interval_with_handle(60 s)', F.badge('本地时钟')],
          [F.mono('时间偏移'), '−12 … +12 h，步长 0.5 h；默认 0', 'time_offset: RwSignal<f64>', F.badge('用户输入')],
          [F.mono('展示时刻'), 'now + offset × 3 600 000 ms', 'display_ms: Signal<f64>', F.badge('派生')],
          [F.mono('太阳赤纬'), `${S9.glCompass(decl, 'N', 'S')}（示意）`, 'astro::solar_declination(day_of_year)', F.badge('本地计算', 'accent')],
          [F.mono('直射经度'), `${S9.glCompass(subsolarLon, 'E', 'W')}（示意）`, 'astro::subsolar_longitude(utc_hour)', F.badge('本地计算', 'accent')],
          [F.mono('晨昏圈'), '6° / 2° / 0.3° 三层带 + 1 条 1px 边线', 'astro::terminator_lat + project()', F.badge('本地计算', 'accent')],
          [F.mono('夜半球'), '晨昏线 + 地图边界围成的闭合区域，透明度 .28', 'grayline_overlay::night_path', F.badge('本地计算', 'accent')],
          [F.mono('太阳点 / 反日点'), '实心点 + 光晕；反日点空心环（对跖点）', 'project(sslon, decl) / project(sslon±180, −decl)', F.badge('本地计算', 'accent')],
          [F.mono('地图底图'), '等距圆柱 720×360；大陆轮廓编译期常量；三份平铺', 'pages/map/world_data.rs::CONTINENTS', F.badge('编译期常量', 'accent')],
          [F.mono('地图交互'), '缩放 1–16×、拖拽平移、双指捏合、双击复位、跨 180° 连续', 'MapView', F.badge('组件能力')],
          [F.mono('图例'), `${S9.GL_LEGEND.length} 项：夜半球 / 晨昏圈 / 直射点 / 反日点`, '本页派生；前两项沿用旧图例', F.badge('版式派生')],
          [F.mono('写入边界'), '不写 URL、不落盘、不写 localStorage；无网络请求', '页面无存储 / 无接口', F.badge('只读')],
          [F.mono('多语言'), '标题 / 副标题 / 提示 / 图例 / 预设走 t()；中文原文挂知识库词典（en / es）', 'data/i18n/{zh,en,es}/radio.json', F.badge('译文层')],
          [F.mono('页尾'), '0 块：未登记自测与相关主题', 'core::related / topic_quiz 无本路由', F.badge('必须保持 0 块')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('设计板用固定 12-14 16:00 UTC 示意，读数按 core 同式算出；产品按当前时间 + 偏移现算。夜半球、太阳直射点与反日点是 overlay 既有绘制，图例与读法只是把它们写出来，不新增数据源。')}
  `, { className: 's9-gl-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-gl-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 灰线台（地图 + 时刻台 + 图例 + 读法）→ 页尾 0 块 → 状态 / 版式 / 契约'],
          ['组件规范', 'F.panelHead · F.tag · F.badge · F.table · F.chip · F.btn · F.iconSvg · F.note'],
          ['差异清单', '本页 = 晨昏圈 + 夜半球 + 太阳点 + 时间偏移；不做卫星过境、DXCC 着色、网格定位、分区着色、SDR 站点表。'],
          ['相邻页面', '/satellites 卫星过境 · /dxcc-map 奖状着色 · /grid-map 网格 · /zone-map CQ / ITU 分区 · /sdr-map 在线接收站。'],
          ['覆盖路由', '/grayline · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；地图底图、时间与几何的数据来源见上方数据契约面板。')}
  `, { className: 's9-gl-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MAP', '地图卫星族 · 1 张实时图') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-gl-page">
    ${head}
    ${consolePanel}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
