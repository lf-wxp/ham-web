/* S9 CONSOLE · s9/src/pages/pg_portable_map.js · SOTA / POTA 地图（/portable-map）页面级板
   功能基线：crates/app/src/pages/portable_map.rs + pages/map/{map_view,projection,world_data}.rs
   + crates/server/src/portable.rs（GET /api/sota · GET /api/pota）
   + crates/core/src/logbook.rs 的 my_sota_ref / my_pota_ref + pages/log 的 localStorage / IndexedDB。
   页面能力：读取本机日志里的「我的 SOTA 山峰 / 我的 POTA 公园」→ 按编号去重 → 逐个查询坐标 →
   在世界地图上标点；地图拖拽 / 缩放 / 重置；悬停看编号与名称；页头显示已激活数量。
   版面：页头（身份 + 坐标闸门）→ 4 项读数 → 01 激活图台（地图 + 台账）
        → 02 状态与边界 → 03 来源与页尾 → 数据契约 / 改版对照 / 族级参考。
   板内 10 条日志 / 8 个编号 / 6 个定位 / 2 个未定位是「示意样本」，只演示产品页已有的
   呈现与状态；不新增搜索、筛选、排序、详情、重试、导出或第二个接口。真实口径见
   docs/design/modern/s9-portable-map-page-redesign.md。 */

/* 样本：按产品 BTreeSet 的顺序——SOTA 编号在前、POTA 在后，各自按编号排序。
   坐标前 4 条取自本机 /api/sota 实测；POTA 两条与名称是版式示意，不冒充实测读数。 */
S9.PPM_SAMPLE = [
  { type: 'sota', ref: 'G/LD-001', name: '', lat: 54.45426, lon: -3.211682 },
  { type: 'sota', ref: 'G/SP-001', name: '', lat: 53.384808, lon: -1.87391 },
  { type: 'sota', ref: 'JA/NN-001', name: '', lat: 36.2892, lon: 137.648 },
  { type: 'sota', ref: 'W2/GA-001', name: '', lat: 44.1126, lon: -73.9242 },
  { type: 'pota', ref: 'K-1234', name: 'Congaree National Park', lat: 33.7948, lon: -80.7496 },
  { type: 'pota', ref: 'K-5678', name: 'Acadia National Park', lat: 44.3386, lon: -68.2733 },
];

/* 日志里读到、但坐标查询失败的编号：不是「没有激活」，只是没有点。 */
S9.PPM_FAILED = [
  { type: 'sota', ref: 'BY/BJ-001' },
  { type: 'pota', ref: 'K-0001' },
];

S9.PPM_COUNT = {
  entries: 10,
  refs: S9.PPM_SAMPLE.length + S9.PPM_FAILED.length,
  mapped: S9.PPM_SAMPLE.length,
  failed: S9.PPM_FAILED.length,
  sota: S9.PPM_SAMPLE.filter((x) => x.type === 'sota').length,
  pota: S9.PPM_SAMPLE.filter((x) => x.type === 'pota').length,
  states: 8,
  layouts: 4,
  quiz: 0,
  related: 0,
};

S9.PPM_TEXT = {
  kicker: 'TOOLS / ACTIVATION PLOTTER',
  title: 'SOTA / POTA 地图',
  en: 'ACTIVATION PLOTTER',
  sub: '已激活的山峰与公园分布',
  scope: '只读本机日志里「我的 SOTA 山峰 / 我的 POTA 公园」；对方编号（S2S / P2P）不上图。按编号去重，坐标来自 SOTA / POTA 公开接口。',
  console: '01 激活图台 / ACTIVATION PLOTTER',
  states: '02 状态与边界 / STATES & SCOPE',
  after: '03 来源与页尾 / SOURCE & AFTER',
};

S9.ppmPad = (n) => String(n).padStart(2, '0');

S9.ppmCoord = (lat, lon) => {
  const la = `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}`;
  const lo = `${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`;
  return `${la} ${lo}`;
};

S9.ppmXY = (lon, lat) => [(lon + 180) * 2, (90 - lat) * 2];

S9.ppmTypeName = (type) => (type === 'sota' ? 'SOTA 山峰' : 'POTA 公园');

/* ---------- 底图：直接复用分区板的 DXCC 简化几何，按「一块无标签的陆地」重新着色 ---------- */
S9.ppmLand = () => {
  const shapes = Object.entries(S9.ZONE_SHAPE_DATA || {}).map(([, d]) =>
    `<path class="s9-ppm-land" d="${d}"></path>`).join('');
  const dots = (S9.ZONE_ENTITIES || [])
    .filter((e) => !S9.ZONE_SHAPE_DATA[e.dxcc])
    .map((e) => {
      const [x, y] = S9.ppmXY(e.lon, e.lat);
      return `<circle class="s9-ppm-island" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.1"></circle>`;
    }).join('');
  return shapes + dots;
};

S9.ppmGraticule = () => {
  const lines = [];
  for (let lon = -180; lon <= 180; lon += 30) {
    const x = ((lon + 180) * 2).toFixed(1);
    lines.push(`<line class="${lon === 0 ? 's9-ppm-gridline s9-ppm-gridline--strong' : 's9-ppm-gridline'}" x1="${x}" y1="0" x2="${x}" y2="360"></line>`);
  }
  for (let lat = -80; lat <= 80; lat += 20) {
    const y = ((90 - lat) * 2).toFixed(1);
    lines.push(`<line class="${lat === 0 ? 's9-ppm-gridline s9-ppm-gridline--strong' : 's9-ppm-gridline'}" x1="0" y1="${y}" x2="720" y2="${y}"></line>`);
  }
  return lines.join('');
};

S9.ppmAxis = () => {
  const ticks = [-180, -120, -60, 0, 60, 120, 180].map((lon) => {
    const x = ((lon + 180) * 2).toFixed(1);
    const dir = lon < 0 ? 'W' : lon > 0 ? 'E' : '';
    const anchor = lon === -180 ? 'start' : lon === 180 ? 'end' : 'middle';
    return `<text class="s9-ppm-tick" x="${x}" y="356" text-anchor="${anchor}">${Math.abs(lon)}°${dir}</text>`;
  });
  const latTicks = [60, 30, 0, -30, -60].map((lat) => {
    const y = ((90 - lat) * 2).toFixed(1);
    const dir = lat < 0 ? 'S' : lat > 0 ? 'N' : '';
    return `<text class="s9-ppm-tick" x="4" y="${y}" text-anchor="start">${Math.abs(lat)}°${dir}</text>`;
  });
  return ticks.concat(latTicks).join('');
};

S9.ppmContinents = () => ([
  ['亚洲', 95, 48],
  ['欧洲', 18, 55],
  ['非洲', 20, 2],
  ['北美洲', -100, 48],
  ['南美洲', -58, -12],
  ['大洋洲', 133, -25],
].map(([name, lon, lat]) => {
  const [x, y] = S9.ppmXY(lon, lat);
  return `<text class="s9-ppm-continent" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle">${name}</text>`;
}).join(''));

/* 标记：SOTA 三角 / POTA 圆点，共用外环与编号；编号只在放大或悬停时出现。 */
S9.ppmMarker = (m, i) => {
  const [x, y] = S9.ppmXY(m.lon, m.lat);
  const body = m.type === 'sota'
    ? '<path class="s9-ppm-mark-body" d="M0 -5.4 L5.4 3.6 L-5.4 3.6 Z"></path>'
    : '<circle class="s9-ppm-mark-body" r="4.4"></circle>';
  return `<g class="s9-ppm-mark" data-ppm-mark="${i + 1}" data-ppm-ref="${escText(m.ref)}" data-type="${m.type}"
      data-name="${escText(m.name)}" data-coord="${escText(S9.ppmCoord(m.lat, m.lon))}"
      transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" aria-hidden="true">
    <circle class="s9-ppm-mark-hit" r="10"></circle>
    <circle class="s9-ppm-mark-ring" r="7.5"></circle>
    ${body}
    <text class="s9-ppm-mark-no" x="9.6" y="3.4">${S9.ppmPad(i + 1)}</text>
  </g>`;
};

S9.ppmRow = (m, i) => `<div class="s9-ppm-row" data-ppm-row="${escText(m.ref)}" data-type="${m.type}">
  <span class="s9-ppm-row-no s9-mono">${S9.ppmPad(i + 1)}</span>
  <div class="s9-ppm-row-main">
    <div class="s9-ppm-row-top">
      <span class="s9-ppm-badge" data-type="${m.type}">${m.type === 'sota' ? 'SOTA' : 'POTA'}</span>
      <b class="s9-ppm-ref s9-mono">${escText(m.ref)}</b>
      <span class="s9-ppm-name"${m.name ? '' : ' data-empty="1"'}>${m.name ? escText(m.name) : '名称未返回'}</span>
    </div>
  </div>
  <span class="s9-ppm-row-coord s9-mono">${escText(S9.ppmCoord(m.lat, m.lon))}</span>
</div>`;

S9.ppmFailRow = (m) => `<div class="s9-ppm-row" data-state="failed" data-type="${m.type}">
  <span class="s9-ppm-row-no s9-mono" aria-hidden="true">!</span>
  <div class="s9-ppm-row-main">
    <div class="s9-ppm-row-top">
      <span class="s9-ppm-badge" data-type="${m.type}">${m.type === 'sota' ? 'SOTA' : 'POTA'}</span>
      <b class="s9-ppm-ref s9-mono">${escText(m.ref)}</b>
      <span class="s9-ppm-name" data-empty="1">坐标未取到 · 保留在台账</span>
    </div>
  </div>
  <span class="s9-ppm-row-coord s9-mono" data-tone="red">—</span>
</div>`;

/* ---------- 视图：与产品 MapView 同一投影（720×360，经度线性、纬度线性） ---------- */
S9.ppmViewOf = (svg) => (svg.getAttribute('viewBox') || '0 0 720 360').split(/\s+/).map(Number);

S9.ppmApplyView = (root, svg, x, y, w, h) => {
  const view = `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
  root.dataset.ppmView = view;
  root.dataset.ppmZoomed = 720 / w > 1.6 ? '1' : '0';
  svg.setAttribute('viewBox', view);
};

S9.ppmZoom = (root, dir) => {
  const svg = $('[data-ppm-svg]', root);
  if (!svg) return;
  if (dir === 'reset') {
    S9.ppmApplyView(root, svg, 0, 0, 720, 360);
    return;
  }
  const [x, y, w, h] = S9.ppmViewOf(svg);
  const factor = dir === 'out' ? 1 / 0.72 : 0.72;
  const nw = Math.min(720, Math.max(24, w * factor));
  const nh = nw / 2;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const nx = Math.min(Math.max(0, cx - nw / 2), 720 - nw);
  const ny = Math.min(Math.max(0, cy - nh / 2), 360 - nh);
  S9.ppmApplyView(root, svg, nx, ny, nw, nh);
};

S9.ppmHoverMark = (root, ref) => {
  $$('.s9-ppm-mark', root).forEach((m) => {
    m.dataset.hover = ref && m.dataset.ppmRef === ref ? '1' : '0';
  });
};

/* ---------- 页面板 ---------- */
S9.B.pg_portable_map = () => {
  const C = S9.PPM_COUNT;
  const T = S9.PPM_TEXT;
  const contract = S9.routeDataContract('/portable-map', 'toolMap');
  const sotaRows = S9.PPM_SAMPLE.filter((m) => m.type === 'sota');
  const potaRows = S9.PPM_SAMPLE.filter((m) => m.type === 'pota');

  const markerMarkup = S9.PPM_SAMPLE.map(S9.ppmMarker).join('');
  const sotaRowsMarkup = sotaRows.map((m) => S9.ppmRow(m, S9.PPM_SAMPLE.indexOf(m))).join('');
  const potaRowsMarkup = potaRows.map((m) => S9.ppmRow(m, S9.PPM_SAMPLE.indexOf(m))).join('');
  const failRowsMarkup = S9.PPM_FAILED.map(S9.ppmFailRow).join('');
  const sotaPct = Math.round((C.sota / C.mapped) * 100);
  const potaPct = 100 - sotaPct;

  const gateNode = (no, label, value, note, tone) => `<div class="s9-ppm-gate-node" data-tone="${tone}">
    <span class="s9-ppm-gate-no s9-mono">${no}</span>
    <span class="s9-ppm-gate-label">${label}</span>
    <b class="s9-ppm-gate-value s9-mono">${value}</b>
    <span class="s9-ppm-gate-note">${note}</span>
  </div>`;

  const head = `<div class="s9-ppm-head" ${S9.attrI(1)}>
    <div class="s9-ppm-head-main">
      <span class="s9-ppm-kicker s9-mono">${T.kicker}</span>
      <div class="s9-ppm-title-row">
        <h2 class="s9-h s9-ppm-title">${T.title}</h2>
        <span class="s9-ppm-title-en s9-mono">${T.en}</span>
      </div>
      <p class="s9-ppm-sub">${T.sub}</p>
      <p class="s9-ppm-scope"><span class="s9-mono">SCOPE</span>${T.scope}</p>
      <div class="s9-ppm-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-ppm-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">01</b>读台账</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">02</b>看地图</span>
        <span role="listitem" data-tone="violet"><b class="s9-mono">03</b>辨空态</span>
      </div>
      <div class="s9-ppm-tags">
        ${F.tag('LOCAL · 日志只读', { tone: 'blue' })}
        ${F.tag('REMOTE · SOTA / POTA API', { tone: 'gold' })}
        ${F.tag('SIG · MAP')}
      </div>
    </div>
    <aside class="s9-ppm-gate" aria-label="从日志到地图的坐标闸门">
      <div class="s9-ppm-gate-head">
        <span class="s9-ppm-gate-kicker s9-mono">坐标闸门 / COORDINATE GATE</span>
        <span class="s9-ppm-gate-state s9-mono" data-state="ready">SAMPLE</span>
      </div>
      ${gateNode('01', '日志条目', C.entries, '带本台编号', 'blue')}
      ${gateNode('02', '去重编号', C.refs, 'trim + 大写', 'accent')}
      ${gateNode('03', '坐标查询', C.mapped, `${C.failed} 未返回`, 'gold')}
      ${gateNode('04', '地图标记', C.mapped, `SOTA ${C.sota} · POTA ${C.pota}`, 'green')}
      <p class="s9-ppm-gate-foot s9-mono">LOG → REF → API → MAP · 单编号失败不整页回退</p>
    </aside>
  </div>`;

  const readoutCell = (value, unit, label, note, tone) => `<div class="s9-ppm-readout-cell" data-tone="${tone}" role="listitem">
    <div class="s9-ppm-readout-value"><b class="s9-mono">${value}</b><span class="s9-mono">${unit}</span></div>
    <span class="s9-ppm-readout-label">${label}</span>
    <i>${note}</i>
  </div>`;

  const readout = `<div class="s9-ppm-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${readoutCell(String(C.entries).padStart(2, '0'), '条', '日志条目', '含本台编号', 'blue')}
    ${readoutCell(String(C.refs).padStart(2, '0'), '个', '去重编号', 'BTreeSet · SOTA 在前', 'accent')}
    ${readoutCell(String(C.mapped).padStart(2, '0'), '个', '已定位', '地图上有点', 'green')}
    ${readoutCell(String(C.failed).padStart(2, '0'), '个', '未定位', '保留台账 · 不补点', 'gold')}
  </div>`;

  const map = `<div class="s9-ppm-map-panel">
    <div class="s9-ppm-map" data-ppm-map>
      <svg class="s9-ppm-svg" data-ppm-svg viewBox="0 0 720 360" preserveAspectRatio="xMidYMid meet"
        role="img" aria-label="本机已激活的 SOTA 山峰 / POTA 公园世界地图：${C.mapped} 个已定位点，${C.failed} 个编号未取到坐标">
        <rect class="s9-ppm-ocean" x="0" y="0" width="720" height="360"></rect>
        <g aria-hidden="true">${S9.ppmGraticule()}</g>
        <g class="s9-ppm-landmass" aria-hidden="true">${S9.ppmLand()}</g>
        <g aria-hidden="true">${S9.ppmContinents()}</g>
        <g aria-hidden="true">${S9.ppmAxis()}</g>
        <g class="s9-ppm-marks" aria-hidden="true">${markerMarkup}</g>
      </svg>
      <div class="s9-ppm-map-hud">
        <div class="s9-ppm-hud-state">
          <i aria-hidden="true"></i>
          <span class="s9-mono">MAPPED ${S9.ppmPad(C.mapped)} / ${S9.ppmPad(C.refs)}</span>
        </div>
        <div class="s9-ppm-zoom" role="group" aria-label="地图缩放">
          ${F.btn('+', { variant: 'outline', icon: true, xs: true, act: 'ppm-zoom', data: { dir: 'in' }, noArrow: true, extra: 'aria-label="放大"' })}
          ${F.btn('−', { variant: 'outline', icon: true, xs: true, act: 'ppm-zoom', data: { dir: 'out' }, noArrow: true, extra: 'aria-label="缩小"' })}
          ${F.btn('⤢', { variant: 'outline', icon: true, xs: true, act: 'ppm-zoom', data: { dir: 'reset' }, noArrow: true, extra: 'aria-label="重置视图"' })}
        </div>
      </div>
      <div class="s9-ppm-coords s9-mono"><span>光标</span><b data-ppm-coord>—</b></div>
      <div class="s9-ppm-tip" data-ppm-tip hidden>
        <span class="s9-ppm-tip-type" data-ppm-tip-type></span>
        <b class="s9-mono" data-ppm-tip-ref></b>
        <p data-ppm-tip-name></p>
        <span class="s9-mono" data-ppm-tip-coord></span>
      </div>
    </div>
    <div class="s9-ppm-map-foot">
      <div class="s9-ppm-legend" aria-label="地图图例">
        <span class="s9-ppm-key" data-type="sota">
          <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1.4 11 10.4H1z"></path></svg>
          SOTA 山峰 <b class="s9-mono">${C.sota}</b>
        </span>
        <span class="s9-ppm-key" data-type="pota">
          <svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.2"></circle></svg>
          POTA 公园 <b class="s9-mono">${C.pota}</b>
        </span>
        <span class="s9-ppm-key" data-type="failed">
          <svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.2" fill="none" stroke-dasharray="2 2"></circle></svg>
          未定位 <b class="s9-mono">${C.failed}</b>
        </span>
        <span class="s9-ppm-legend-note s9-mono">示意样本 · 非实时</span>
      </div>
      <div class="s9-ppm-caption">
        <p><b>标记读法：</b>▲ = SOTA 山峰，● = POTA 公园；编号在放大或悬停时出现（移动端靠台账），台账里始终按编号列出。</p>
        <p><b>口径：</b>编号只取日志里「我的 SOTA 山峰 / 我的 POTA 公园」，按 trim + 大写去重；对方编号（S2S / P2P）不上图。同一区域多个点会重叠，放大或看右侧台账；未取到坐标的编号保留在台账里，不补点。</p>
        <p><b>来源：</b>SOTA / POTA 公开接口，需通过后端（dev-full / serve）访问；单个编号失败不影响其它点。</p>
      </div>
    </div>
  </div>`;

  const rail = `<aside class="s9-ppm-rail" aria-label="本机激活台账">
    <div class="s9-ppm-rail-head">
      <span class="s9-ppm-rail-kicker s9-mono">本机台账 / LOGBOOK</span>
      <span class="s9-ppm-rail-state s9-mono" data-state="ready">READY</span>
    </div>
    <div class="s9-ppm-rail-readout">
      <div class="s9-ppm-rail-big">
        <b class="s9-mono">${S9.ppmPad(C.mapped)}</b>
        <span class="s9-mono">/ ${S9.ppmPad(C.refs)}</span>
        <small>已定位编号</small>
      </div>
      <div class="s9-ppm-rail-meta">
        <span>SOTA <b class="s9-mono">${C.sota}</b></span>
        <span>POTA <b class="s9-mono">${C.pota}</b></span>
        <span>未定位 <b class="s9-mono" data-tone="red">${C.failed}</b></span>
      </div>
    </div>
    <div class="s9-ppm-ratio" role="img" aria-label="已定位点中 SOTA 4 个、POTA 2 个">
      <i data-type="sota" style="width:${sotaPct}%"></i>
      <i data-type="pota" style="width:${potaPct}%"></i>
    </div>
    <div class="s9-ppm-rail-list">
      <div class="s9-ppm-group" data-type="sota">
        <div class="s9-ppm-group-head"><span class="s9-mono">SOTA 山峰</span><b class="s9-mono">${C.sota}</b></div>
        ${sotaRowsMarkup}
      </div>
      <div class="s9-ppm-group" data-type="pota">
        <div class="s9-ppm-group-head"><span class="s9-mono">POTA 公园</span><b class="s9-mono">${C.pota}</b></div>
        ${potaRowsMarkup}
      </div>
      <div class="s9-ppm-group" data-type="failed">
        <div class="s9-ppm-group-head"><span class="s9-mono">未定位 / UNRESOLVED</span><b class="s9-mono">${C.failed}</b></div>
        ${failRowsMarkup}
      </div>
      <p class="s9-ppm-rail-note">同编号多条通联只算一个点；未取到坐标的编号不补点、不伪装成 0 个激活。</p>
    </div>
  </aside>`;

  const consolePanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ppm-console-h">激活图台：世界地图、图例、口径与按编号排列的本机台账</h3>
    <p class="s9-ppm-intro">读数、地图与台账共用同一份日志快照：先把日志里的本台编号去重，再逐个换成坐标。地图只画已经取到坐标的点；失败留在台账，不把「取不到」写成「没有」。</p>
    <div class="s9-ppm-work">${map}${rail}</div>
  `, { className: 's9-ppm-console', attrs: `aria-labelledby="ppm-console-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(T.console, `${S9.ppmPad(C.mapped)} 标记 · ${S9.ppmPad(C.failed)} 未定位 · ${S9.ppmPad(C.refs)} 编号`) })}`;

  const stateCard = (label, tone, title, body, extra) => `<div class="s9-ppm-demo" data-tone="${tone}">
    <span class="s9-ppm-demo-label s9-mono">${label}</span>
    <h4>${title}</h4>
    <p>${body}</p>
    ${extra || ''}
  </div>`;

  const states = [
    ['首次加载', '页面显示加载块；地图不出假点，台账不先填示例', 'LoadingBlock'],
    ['没有本台编号', '整块空态：说明去通联日志补「我的 SOTA 山峰 / 我的 POTA 公园」', '原空态文案'],
    ['编号有、全部失败', '明说 N 个编号未取到坐标；地图不画点，不显示「暂无激活记录」', '新增口径'],
    ['部分失败', '已取到的点照常上图；未定位编号单独列在台账尾部', '新增口径'],
    ['名称为空', '台账写「名称未返回」；标记 tooltip 不再出现悬空的「·」', '数据原样'],
    ['单编号 404 / 超时', '只影响该编号；不重试、不猜坐标、不补 0', '现有行为'],
    ['同编号重复', '多条通联只生成一个编号、一个点；日志条数只在读数里出现', 'BTreeSet 去重'],
    ['标记过多', '台账内部滚动；地图不聚合、不筛选，近距离点靠放大区分', '不加交互'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n === '新增口径' ? 'accent' : '')]);

  const layoutCard = (label, tone, title, body) => `<div class="s9-ppm-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h4>${title}</h4>
    <p>${body}</p>
  </div>`;

  const statePanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ppm-states-h">加载、无编号、全部失败、部分失败、名称为空与版式档位</h3>
    ${F.alert('状态矩阵是新页口径：产品当前把「查询失败」静默跳过，落地时只需把已有的 fetch Err 记下来，不新增接口、不加重试按钮。', { tone: 'info' })}
    <div class="s9-ppm-demos">
      ${stateCard('LOADING · 查询中', 'blue', '加载中…', '按编号逐个查询；地图不出假点，台账不先填示例。', '<span class="s9-ppm-demo-hint s9-mono">不闪已有点</span>')}
      ${stateCard('EMPTY · 无本台编号', 'violet', '暂无 SOTA / POTA 激活记录', '请在通联日志中添加带「我的 SOTA 山峰 / 我的 POTA 公园」的记录。', '<span class="s9-ppm-demo-hint s9-mono">地图不出现</span>')}
      ${stateCard('ERROR · 全部未定位', 'gold', '8 个编号都未取到坐标', '地图不画点；这不是「0 个激活记录」，台账保留全部编号。', '<span class="s9-ppm-demo-hint s9-mono">无重试按钮</span>')}
      ${stateCard('PARTIAL · 部分定位', 'green', '已定位 6 / 未定位 2', '已取到的点照常显示，未定位项留在台账尾部。', '<span class="s9-ppm-demo-hint s9-mono">不整页回退</span>')}
    </div>
    <div class="s9-ppm-scroll" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
      ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
    </div>
    <div class="s9-ppm-subhead"><h4>版式档位</h4><span class="s9-mono">LAYOUT · 360–1440</span></div>
    <div class="s9-ppm-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1200px', '页头左文右 340px 坐标闸门；地图 + 360px 台账；读数 4 格。')}
      ${layoutCard('中桌面', 'blue', '901–1199px', '闸门降到 300px；台账 320px；地图仍是 2:1，标记不聚合。')}
      ${layoutCard('平板', 'violet', '≤ 900px', '页头与图台纵排；台账移到地图下方，内部滚动取消。')}
      ${layoutCard('手机', 'gold', '360 / 390 / 480', '读数 2×2；台账行折成两段，坐标换行；页面级零横向溢出。')}
    </div>
  `, { className: 's9-ppm-states', attrs: `aria-labelledby="ppm-states-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(T.states, `${states.length} 条状态 · ${C.layouts} 档版式`) })}`;

  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ppm-after-h">页尾：来源原文与未登记外壳块</h3>
    <p class="s9-ppm-source">标记为你已激活的 SOTA 山峰 / POTA 公园；位置来自 SOTA / POTA API 查询，需通过后端（dev-full / serve）访问。</p>
    <div class="s9-ppm-after-grid">
      <div><span class="s9-mono">自测 · 0 题</span><p>topic_quiz::TOPIC_TOPS 未登记 /portable-map，外壳不追加题目；本板不画假按钮。</p></div>
      <div><span class="s9-mono">相关主题 · 0 条</span><p>related::RELATED 未登记 /portable-map，导航里出现本页只是其它页面的相关项。</p></div>
      <div><span class="s9-mono">溯源 · 未挂载</span><p>页面未挂 ProvenanceNote；来源与后端口径写在图台页脚与数据契约面板。</p></div>
    </div>
  `, { className: 's9-ppm-after', attrs: `aria-labelledby="ppm-after-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(T.after, `自测 ${C.quiz} 题 · 相关 ${C.related} 条 · 无溯源`) })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-ppm-scroll" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 /portable-map · 标题「SOTA / POTA 地图」· 副标题「已激活的山峰与公园分布」· 签名 map · 分组 工具与实时', 'registry.rs · interaction.rs · radio.json', F.badge('已登记', 'accent')],
          [F.mono('本地日志'), 'logbook（localStorage 快照 + IndexedDB 权威）；逐条读 my_sota_ref / my_pota_ref', 'pages/log/mod.rs · core/logbook.rs', F.badge('本地只读')],
          [F.mono('编号提取'), '只取非空本台编号，trim + to_ascii_uppercase；SOTA / POTA 各用 BTreeSet 去重', 'portable_map.rs 55–69', F.badge('必须保持')],
          [F.mono('SOTA 接口'), 'GET /api/sota?ref= → reference / name / region / altitude_m / points / latitude / longitude；本页只用 reference / name / lat / lon', 'server/src/portable.rs · sota_handler', F.badge('需后端 · 可降级')],
          [F.mono('POTA 接口'), 'GET /api/pota?ref= → reference / name / entity / grid / latitude / longitude；本页只用 reference / name / lat / lon', 'server/src/portable.rs · pota_handler', F.badge('需后端 · 可降级')],
          [F.mono('请求策略'), '每个唯一编号一次 fetch_external_json；5 s 超时 + 离线缓存回退；串行查询，单个失败不阻塞后续', 'data::fetch_external_json', F.badge('现状')],
          [F.mono('地图'), 'MapView 等距圆柱 720×360；世界平铺三份；拖拽 / 滚轮 / 双指缩放 / 双击重置；缩放 1–16×', 'pages/map/map_view.rs · projection.rs', F.badge('必须保持')],
          [F.mono('标记'), '当前所有成功点都是 r=3 红点，label 为「编号 · 名称」；名称可能为空', 'portable_map.rs 74–89', F.badge('现状')],
          [F.mono('读数'), '页头只显示已激活 N 个 = markers.len()；不区分 SOTA / POTA、不统计失败', 'portable_map.rs 100–106', F.badge('现状')],
          [F.mono('空态'), '无编号与「有编号但全部查询失败」目前共用同一句「暂无 SOTA / POTA 激活记录」', 'portable_map.rs 119–123', F.badge('需改')],
          [F.mono('名称空值'), 'SOTA 实测 name 可为空串，旧标签会拼出「G/SP-001 · 」', '/api/sota 本机实测', F.badge('数据原样')],
          [F.mono('页尾'), '自测 0 / 相关 0 / 溯源未挂载；只有一条红点口径说明', 'topic_quiz · related · 页面组件', F.badge('缺席如实')],
          [F.mono('边界'), '不新增搜索、筛选、排序、详情、重试、导出、收藏、日志写入、第二个接口或 URL 参数', '本页范围', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('板内 10 条日志 / 8 个编号 / 6 个定位 / 2 个未定位是示意样本；真实条数来自本机 logbook，页面不补足、不排序、不改写上游字段。')}
  `, { className: 's9-ppm-contract', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const changed = [
    ['第一屏', '标题 + 副标题 + 「已激活 N 个」，直接是一张 1132×566 地图', '判读头 + 坐标闸门 + 4 项读数 + 地图与台账同屏'],
    ['地图', '整宽 2:1，占满卡片；没有图例，也没有读数', '2:1 地图 + 右侧 360px 台账；图例、状态、坐标与口径都在同一块'],
    ['标记', '统一红点 r=3，只能靠原生 title 看「编号 · 名称」', 'SOTA 三角 / POTA 圆点、外环、悬停 tooltip；编号在放大或悬停时出现'],
    ['读数', '只有「已激活 N 个」= 成功点数量', '日志条目 / 去重编号 / 已定位 / 未定位 四格；页头写 6 / 8'],
    ['未定位', '查询失败静默跳过，用户只看到数量变少', '未定位单独成组、保留编号；页头与台账都给 2 个'],
    ['空态', '无编号与全部失败共用「暂无激活记录」', '两种状态分开：无编号给补日志提示，全部失败明说未取到坐标'],
    ['名称', 'SOTA name 为空时拼出「G/SP-001 · 」', '台账写「名称未返回」，tooltip 不再留悬空分隔符'],
    ['去重', '去重不可见，多条通联只少几个点', '坐标闸门写出 10 条日志 → 8 个编号 → 6 个定位'],
    ['口径', '12px 页脚一句话「红点为你…」', '图例 + 标记读法 + 去重口径 + 后端要求，分三层放在地图下方'],
    ['页尾', '只有一条说明', '来源原文 + 自测 0 / 相关 0 / 溯源缺席，位置真实'],
    ['能力', '日志只读 + 两个接口 + 地图拖拽缩放', '**一条不多**：无搜索 / 筛选 / 排序 / 详情 / 重试 / 导出 / 写日志 / URL 参数'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-ppm-scroll" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('逐项口径见 docs/design/modern/s9-portable-map-page-redesign.md §1.1、§6；本页只改呈现，不改日志、接口、地图或外壳行为。')}
  `, { className: 's9-ppm-changed', attrs: `${S9.attrI(7)}`, rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 11 条') })}`;

  const family = `${F.panel('', '', `
    <div class="s9-ppm-scroll" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '判读头（身份 + 坐标闸门）→ 4 项读数 → 01 图台（地图 + 台账）→ 02 状态与边界 → 03 页尾 → 数据契约 / 改版 / 族级'],
          ['组件规范', 'F.frame · F.panelHead · F.btn · F.tag · F.badge · F.table · F.note · F.alert · F.iconSvg'],
          ['差异清单', `本页 = 日志本台编号（去重 ${C.refs}）+ /api/sota 与 /api/pota 逐个查坐标 + 世界地图标点；无筛选 / 排序 / 详情 / 导出 / 第二个接口。`],
          ['相邻页面', '/portable 是项目表 + 编号查询（可查任意编号）；/zone-map 是分区着色；/grid-map 是网格反查；/log 负责录入；/awards 看奖状进度。本页只回答「我激活过的地方在哪」。'],
          ['覆盖路由', '/portable-map · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-ppm-family', attrs: `${S9.attrI(8)}`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MAP', 'toolMap 族 · 本地日志 + 远端坐标') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-ppm-page" data-ppm-root data-ppm-view="0 0 720 360" data-ppm-zoomed="0">
    ${head}
    ${readout}
    ${consolePanel}
    ${statePanel}
    ${after}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};

/* ---------- 地图交互：拖拽 / 滚轮 / 悬停（与产品 MapView 同一手感） ---------- */
let ppmDrag = null;
document.addEventListener('pointerdown', (ev) => {
  const svg = ev.target instanceof Element ? ev.target.closest('[data-ppm-svg]') : null;
  if (!svg || ev.button !== 0) return;
  if (ev.target instanceof Element && ev.target.closest('button')) return;
  const root = svg.closest('[data-ppm-root]');
  if (!root) return;
  const [x, y, w, h] = S9.ppmViewOf(svg);
  ppmDrag = { svg, root, id: ev.pointerId, sx: ev.clientX, sy: ev.clientY, x, y, w, h };
  svg.dataset.dragging = '1';
  const tip = $('[data-ppm-tip]', root);
  if (tip) tip.hidden = true;
});
document.addEventListener('pointermove', (ev) => {
  if (ppmDrag && ppmDrag.id === ev.pointerId) {
    const d = ppmDrag;
    const rect = d.svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dx = (ev.clientX - d.sx) * (d.w / rect.width);
    const dy = (ev.clientY - d.sy) * (d.h / rect.height);
    const nx = Math.min(Math.max(0, d.x - dx), 720 - d.w);
    const ny = Math.min(Math.max(0, d.y - dy), 360 - d.h);
    S9.ppmApplyView(d.root, d.svg, nx, ny, d.w, d.h);
    return;
  }
  const map = ev.target instanceof Element ? ev.target.closest('[data-ppm-map]') : null;
  if (!map) return;
  const root = map.closest('[data-ppm-root]');
  const svg = root ? $('[data-ppm-svg]', root) : null;
  if (!root || !svg) return;
  const rect = svg.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const [vx, vy, vw, vh] = S9.ppmViewOf(svg);
  const px = (ev.clientX - rect.left) / rect.width;
  const py = (ev.clientY - rect.top) / rect.height;
  const lon = ((vx + px * vw) / 2 - 180 + 540) % 360 - 180;
  const lat = Math.min(90, Math.max(-90, 90 - (vy + py * vh) / 2));
  const coord = $('[data-ppm-coord]', root);
  if (coord) coord.textContent = `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'} ${Math.abs(lon).toFixed(1)}°${lon >= 0 ? 'E' : 'W'}`;
  const mark = ev.target instanceof Element ? ev.target.closest('[data-ppm-mark]') : null;
  const tip = $('[data-ppm-tip]', root);
  if (!mark || !tip) {
    if (tip) tip.hidden = true;
    S9.ppmHoverMark(root, '');
    return;
  }
  const type = mark.dataset.type === 'sota' ? 'SOTA 山峰' : 'POTA 公园';
  tip.dataset.type = mark.dataset.type || 'sota';
  const typeEl = $('[data-ppm-tip-type]', tip);
  const refEl = $('[data-ppm-tip-ref]', tip);
  const nameEl = $('[data-ppm-tip-name]', tip);
  const coordEl = $('[data-ppm-tip-coord]', tip);
  if (typeEl) typeEl.textContent = type;
  if (refEl) refEl.textContent = mark.dataset.ppmRef || '';
  if (nameEl) nameEl.textContent = mark.dataset.name || '名称未返回';
  if (coordEl) coordEl.textContent = mark.dataset.coord || '';
  tip.hidden = false;
  S9.ppmHoverMark(root, mark.dataset.ppmRef || '');
  const tx = Math.min(Math.max(8, ev.clientX - rect.left + 14), Math.max(8, rect.width - 226));
  const ty = Math.min(Math.max(8, ev.clientY - rect.top - 22), Math.max(8, rect.height - 96));
  tip.style.left = `${tx}px`;
  tip.style.top = `${ty}px`;
});
const ppmDragEnd = (ev) => {
  if (!ppmDrag || ppmDrag.id !== ev.pointerId) return;
  const d = ppmDrag;
  ppmDrag = null;
  d.svg.dataset.dragging = '0';
};
document.addEventListener('pointerup', ppmDragEnd);
document.addEventListener('pointercancel', ppmDragEnd);
document.addEventListener('pointerleave', (ev) => {
  const map = ev.target instanceof Element ? ev.target.closest('[data-ppm-map]') : null;
  if (!map) return;
  if (ev.relatedTarget instanceof Node && map.contains(ev.relatedTarget)) return;
  const root = map.closest('[data-ppm-root]');
  const tip = map.querySelector('[data-ppm-tip]');
  if (tip) tip.hidden = true;
  const coord = root ? $('[data-ppm-coord]', root) : null;
  if (coord) coord.textContent = '—';
  if (root) S9.ppmHoverMark(root, '');
}, true);
document.addEventListener('dblclick', (ev) => {
  const map = ev.target instanceof Element ? ev.target.closest('[data-ppm-map]') : null;
  const root = map ? map.closest('[data-ppm-root]') : null;
  if (root) S9.ppmZoom(root, 'reset');
});
document.addEventListener('wheel', (ev) => {
  const svg = ev.target instanceof Element ? ev.target.closest('[data-ppm-svg]') : null;
  if (!svg) return;
  ev.preventDefault();
  const root = svg.closest('[data-ppm-root]');
  if (!root) return;
  const rect = svg.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const [x, y, w, h] = S9.ppmViewOf(svg);
  const factor = ev.deltaY < 0 ? 0.8 : 1.25;
  const nw = Math.min(720, Math.max(24, w * factor));
  const nh = nw / 2;
  const px = (ev.clientX - rect.left) / rect.width;
  const py = (ev.clientY - rect.top) / rect.height;
  const wx = x + px * w;
  const wy = y + py * h;
  const nx = Math.min(Math.max(0, wx - px * nw), 720 - nw);
  const ny = Math.min(Math.max(0, wy - py * nh), 360 - nh);
  S9.ppmApplyView(root, svg, nx, ny, nw, nh);
}, { passive: false });

/* 台账行与地图标记联动：悬停行就高亮对应点，不新增点击、选中或详情。 */
document.addEventListener('pointerover', (ev) => {
  const row = ev.target instanceof Element ? ev.target.closest('[data-ppm-row]') : null;
  if (!row) return;
  const root = row.closest('[data-ppm-root]');
  if (!root) return;
  S9.ppmHoverMark(root, row.dataset.ppmRow || '');
});
document.addEventListener('pointerout', (ev) => {
  const row = ev.target instanceof Element ? ev.target.closest('[data-ppm-row]') : null;
  if (!row) return;
  if (ev.relatedTarget instanceof Node && row.contains(ev.relatedTarget)) return;
  const root = row.closest('[data-ppm-root]');
  if (!root) return;
  S9.ppmHoverMark(root, '');
});
