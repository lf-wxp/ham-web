/* S9 CONSOLE · s9/src/pages/pg_ardf.js · 无线电测向 ARDF（/ardf）页面级板
   功能基线：crates/app/src/pages/ardf/{mod,df_panel,df_row}.rs
   + crates/core/src/ardf.rs::{ARDF_CONCEPTS 4 对, ARDF_BANDS 2 对}
   + crates/core/src/df_fix.rs::{parse_row, solve, DEFAULT_SIGMA_DEG, DfFix, DfError}
   + crates/core/src/grid.rs::grid_from_lat_lon
   + 路由外壳追加的「自测 3 题」（/ardf → 操作）与「相关主题」3 条。
   版面：页头（方位盘 + 两个频段）→ 01 测向链路（1 + 3 + 输出）
        → 02 竞赛频段（2 卡）→ 03 交汇定位（方位账本 4 行 + 结果台）
        → 页尾位置 → 结果状态 / 版式状态 / 数据契约 / 族级参考。

   4 概念 8 段 + 2 频段 4 段共 12 段原文逐字照录（ARDF 缩写不译）；
   信号链顺序、编号、读数、环形 / 心形字形、交汇几何与样本数值都是呈现派生。
   样本读数按 crates/core::df_fix 现行算法预先算得，只用于设计板；
   产品页默认空输入，结果由真实录入与本地公式派生，不写 URL / 存储 / 请求。
   真实口径、实测与差异见 docs/design/modern/s9-ardf-page-redesign.md。 */

/* crates/core/src/ardf.rs::ARDF_CONCEPTS（4 条，原文照录）。
   role 把 4 条概念排成「定义 → 信号源 → 传感器 → 定位方法」的信号链；
   read 只从原文摘词，不新增测向参数。 */
S9.ARDF_CONCEPTS = [
  {
    key: 'ardf',
    no: '01',
    en: 'THE SPORT',
    term: 'ARDF',
    role: 'lead',
    text: 'Amateur Radio Direction Finding，业余无线电测向，俗称「猎狐」。',
    alias: '猎狐',
    aliasEn: 'FOX HUNTING',
  },
  {
    key: 'beacon',
    no: '02',
    en: 'HIDDEN TRANSMITTER',
    term: '隐蔽电台',
    role: 'source',
    text: '竞赛中隐藏发射信标的电台，选手依据信号找到它们。',
    read: [['角色', '信号源'], ['线索', '信标']],
  },
  {
    key: 'antenna',
    no: '03',
    en: 'DF ANTENNA',
    term: '测向天线',
    role: 'sensor',
    text: '环形天线双向性、加垂直振子合成心形方向图，可辨单向。',
    read: [['环形', '双向性'], ['加垂直振子', '心形 · 可辨单向']],
  },
  {
    key: 'principle',
    no: '04',
    en: 'TRIANGULATION',
    term: '测向原理',
    role: 'method',
    text: '利用指向性天线（如环形天线、八木）判断信号来向，用三角定位确定位置。',
    read: [['定向', '环形 / 八木'], ['定位法', '三角交汇']],
  },
];

/* crates/core/src/ardf.rs::ARDF_BANDS（2 对，原文照录）。
   band / freq 是把原文「2m（144MHz）」拆成两枚可扫读的读数，整串仍留在 label；
   tag / read 只从原文摘词。 */
S9.ARDF_BANDS = [
  {
    key: '2m',
    label: '2m（144MHz）',
    band: '2m',
    freq: '144 MHz',
    tag: '常用',
    text: '常用测向频段，天线尺寸小、方向性好。',
    read: [['天线', '尺寸小'], ['方向性', '好']],
    loop: 'sm',
    tone: 'accent',
  },
  {
    key: '80m',
    label: '80m（3.5MHz）',
    band: '80m',
    freq: '3.5 MHz',
    tag: '长波',
    text: '长波测向，需较大环形天线。',
    read: [['环形天线', '较大'], ['波长', '长']],
    loop: 'lg',
    tone: 'blue',
  },
];

/* 样本态：三条方位线围绕 39.9 / 116.4、5 km 外，各自偏 0.5–0.7°；
   第四行整行留空，演示「未填满的行会被忽略」。数值只服务版式，
   产品页默认全空。 */
S9.ARDF_ROWS = [
  { no: '01', lat: '39.944966', lon: '116.4', az: '180.7', sigma: '2', filled: true },
  { no: '02', lat: '39.877517', lon: '116.450761', az: '299.4', sigma: '2', filled: true },
  { no: '03', lat: '39.877517', lon: '116.349239', az: '60.5', sigma: '2', filled: true },
  { no: '04', lat: '', lon: '', az: '', sigma: '2', filled: false },
];

/* 读数 = 上面三行按 df_fix::solve 的现行算法跑出的结果（设计板核对值）：
   交汇点 39.89950 / 116.39948、网格 OM89EV、95% 椭圆 354 m × 344 m、
   长轴 71°、残差 0.35°（3 条）。 */
S9.ARDF_FIX = {
  lat: '39.89950',
  lon: '116.39948',
  grid: 'OM89EV',
  major: 354,
  minor: 344,
  majorBearing: 71,
  rms: '0.35',
  used: 3,
  rows: 4,
  behind: 0,
  wide: false,
};

/* 结果区六态：文案逐字来自 data/i18n/{zh,en,es}/ardf.json 与 df_panel.rs。
   fix 态没有独立句子，展示四行读数；behind 展示 1 条的样本实例。 */
S9.ARDF_STATES = [
  {
    key: 'waiting',
    label: 'WAITING',
    zh: '待输入',
    tone: 'gold',
    text: '至少填两条方位线才能交汇。',
    aria: 'aria-live="polite" · 不打断输入',
  },
  {
    key: 'invalid',
    label: 'INVALID',
    zh: '输入不合法',
    tone: 'red',
    text: '有坐标或角度填得不完整或不合法：纬度 -90～90、经度 -180～180、误差 0–45°。',
    aria: 'aria-invalid="true" · 错误字段',
  },
  {
    key: 'parallel',
    label: 'PARALLEL',
    zh: '无唯一交点',
    tone: 'gold',
    text: '这些方位线几乎平行（或正好相反），没有唯一交点。换一个明显不同的位置再测一次。',
    aria: 'aria-live="polite"',
  },
  {
    key: 'fix',
    label: 'FIX',
    zh: '已解',
    tone: 'green',
    text: '交汇点 / Maidenhead 网格 / 95% 误差椭圆 / 残差（读数见 03）。',
    aria: 'aria-live="polite" · 结果区',
  },
  {
    key: 'wide',
    label: 'WIDE',
    zh: '椭圆过大',
    tone: 'gold',
    text: '误差椭圆很大，说明这几次测向的夹角太小：换一个位置再测一次，别把这个点当真。',
    aria: 'aria-live="polite" · 长半轴 > 50 km',
  },
  {
    key: 'behind',
    label: 'BEHIND',
    zh: '方位线朝后',
    tone: 'gold',
    text: '有 1 条方位线的交点落在测向点身后，请核对它们的方位角（可能抄反了 180°）。',
    aria: 'aria-live="polite" · 样本数 1',
  },
];

/* core::related::RELATED['/ardf'] 的三条目标（顺序即外壳展示顺序）。 */
S9.ARDF_RELATED = [
  { name: 'SOTA / POTA', route: '/portable' },
  { name: '射频安全', route: '/safety' },
  { name: '应急通信', route: '/emcomm' },
];

S9.ARDF_COUNT = {
  concepts: S9.ARDF_CONCEPTS.length,
  bands: S9.ARDF_BANDS.length,
  rows: S9.ARDF_ROWS.length,
  fields: S9.ARDF_ROWS.length * 4,
  segments: S9.ARDF_CONCEPTS.length * 2 + S9.ARDF_BANDS.length * 2,
  trans: 11,
  search: S9.ARDF_CONCEPTS.length + S9.ARDF_BANDS.length,
  quiz: 3,
  related: S9.ARDF_RELATED.length,
};

/* 方位盘：外圈 0–360°、0° 正北顺时针；三条方位线在盘中交汇，
   交汇点周围是放大的示意椭圆。刻度、线条与交点都是示意图，不是实时读数。 */
S9.ardfDial = () => {
  const cx = 130;
  const cy = 105;
  const tick = (deg) => {
    const rad = (deg - 90) * Math.PI / 180;
    const major = deg % 90 === 0;
    const r1 = 82;
    const r2 = major ? 72 : 77;
    const x1 = (cx + Math.cos(rad) * r1).toFixed(1);
    const y1 = (cy + Math.sin(rad) * r1).toFixed(1);
    const x2 = (cx + Math.cos(rad) * r2).toFixed(1);
    const y2 = (cy + Math.sin(rad) * r2).toFixed(1);
    return `<line class="s9-ardf-dial-tick" data-major="${major ? '1' : '0'}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"></line>`;
  };
  const station = (deg, r = 76) => {
    const rad = (deg - 90) * Math.PI / 180;
    return [cx + Math.cos(rad) * r, cy + Math.sin(rad) * r];
  };
  const [ax, ay] = station(0);
  const [bx, by] = station(150);
  const [dx, dy] = station(210);
  return `<svg class="s9-ardf-dial-svg" viewBox="0 0 260 212" role="img" aria-label="方位盘示意：外圈是 0 到 360 度刻度，0 度为正北、顺时针；三条方位线在盘中交汇，交汇点周围是放大的示意误差椭圆">
    <circle class="s9-ardf-dial-ring" cx="${cx}" cy="${cy}" r="82"></circle>
    <circle class="s9-ardf-dial-ring-soft" cx="${cx}" cy="${cy}" r="64"></circle>
    ${Array.from({ length: 12 }, (_, i) => tick(i * 30)).join('')}
    <text class="s9-ardf-dial-text" x="${cx}" y="10" text-anchor="middle">N</text>
    <text class="s9-ardf-dial-text" x="228" y="${cy + 3}" text-anchor="middle">E</text>
    <text class="s9-ardf-dial-text" x="${cx}" y="207" text-anchor="middle">S</text>
    <text class="s9-ardf-dial-text" x="32" y="${cy + 3}" text-anchor="middle">W</text>
    <line class="s9-ardf-dial-line" x1="${ax}" y1="${ay}" x2="${cx}" y2="${cy}"></line>
    <line class="s9-ardf-dial-line" x1="${bx}" y1="${by}" x2="${cx}" y2="${cy}"></line>
    <line class="s9-ardf-dial-line" x1="${dx}" y1="${dy}" x2="${cx}" y2="${cy}"></line>
    <ellipse class="s9-ardf-dial-ellipse" cx="${cx}" cy="${cy}" rx="23" ry="8" transform="rotate(-19 ${cx} ${cy})"></ellipse>
    <circle class="s9-ardf-dial-station" cx="${ax}" cy="${ay}" r="2.4"></circle>
    <circle class="s9-ardf-dial-station" cx="${bx}" cy="${by}" r="2.4"></circle>
    <circle class="s9-ardf-dial-station" cx="${dx}" cy="${dy}" r="2.4"></circle>
    <circle class="s9-ardf-dial-fix" cx="${cx}" cy="${cy}" r="3.6"></circle>
    <path class="s9-ardf-dial-needle" d="M${cx} ${cy} L${cx} 44"></path>
    <path class="s9-ardf-dial-needle-soft" d="M${cx} ${cy} L175 132"></path>
  </svg>`;
};

/* 三个节点字形：只表达「信号源 / 双向与心形方向图 / 三角交汇」三种形态，
   不表示增益、极化或频率。测向天线两枚图例是字形下方的 HTML 行（`.s9-ardf-glyph-legend`），
   不放进 92 宽的 `viewBox`（三语词长差异大，放进 SVG 会叠压并被裁切）。 */
S9.ardfGlyph = (kind) => {
  if (kind === 'beacon') {
    return `<svg class="s9-ardf-glyph-svg" viewBox="0 0 92 56" fill="none" aria-hidden="true">
      <rect x="32" y="20" width="24" height="28" rx="2" stroke="currentColor" stroke-width="1.4"></rect>
      <path d="M44 20V9" stroke="currentColor" stroke-width="1.4"></path>
      <circle cx="44" cy="7" r="2.2" fill="currentColor"></circle>
      <path d="M55 15a13 13 0 0 1 0 20M61 10a20 20 0 0 1 0 30" stroke="currentColor" stroke-opacity=".5"></path>
      <path d="M27 48h30" stroke="currentColor" stroke-opacity=".35"></path>
      <path d="M36 26h4M42 32h4" stroke="currentColor" stroke-opacity=".55"></path>
    </svg>`;
  }
  if (kind === 'antenna') {
    return `<svg class="s9-ardf-glyph-svg" viewBox="0 0 92 56" fill="none" aria-hidden="true">
      <g transform="translate(13 3) scale(.75)">
        <path d="M28 28C18 16 18 6 28 6s10 10 0 22zM28 28c-10 12-10 22 0 22s10-10 0-22z" stroke="currentColor" stroke-width="1.3"></path>
        <path d="M28 28c-7 9-7 17 0 21 7-4 7-12 0-21z" fill="currentColor" fill-opacity=".08" stroke="none"></path>
        <path d="M66 42c-8-6-12-12-12-18 0-6 5-10 12-10 10 4 16 10 16 16s-6 12-16 16c-4 1-6 0-6-2 0-2 2-3 6-4 4-1 4-3 0-4-4-1-8-3-8-7" stroke="currentColor" stroke-width="1.3"></path>
      </g>
      <path d="M42.5 24h5M46 20.5 50.5 24 46 27.5" stroke="currentColor" stroke-opacity=".6"></path>
    </svg>
    <div class="s9-ardf-glyph-legend" aria-hidden="true"><span>双向</span><span>心形</span></div>`;
  }
  return `<svg class="s9-ardf-glyph-svg" viewBox="0 0 92 56" fill="none" aria-hidden="true">
    <circle cx="18" cy="45" r="3" stroke="currentColor" stroke-width="1.4"></circle>
    <circle cx="74" cy="45" r="3" stroke="currentColor" stroke-width="1.4"></circle>
    <path d="M18 45 46 17M74 45 46 17" stroke="currentColor" stroke-width="1.3"></path>
    <circle cx="46" cy="17" r="3.2" fill="currentColor"></circle>
    <path d="M46 7v6M42 11h8" stroke="currentColor" stroke-opacity=".6"></path>
    <ellipse cx="46" cy="22" rx="13" ry="6" stroke="currentColor" stroke-opacity=".4" stroke-dasharray="3 3"></ellipse>
    <path d="M10 52h72" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="2 4"></path>
  </svg>`;
};

/* 环形天线字形：同一路径，按 data-size 放大 / 缩小；只表示尺寸差异，不按波长比例。 */
S9.ardfLoop = (size) => `<span class="s9-ardf-loop" data-size="${size}" role="img" aria-label="${size === 'lg' ? '较大的环形天线示意' : '较小的环形天线示意'}">
  <svg viewBox="0 0 64 56" fill="none" aria-hidden="true">
    <path d="M32 8 50 27 32 46 14 27z" stroke="currentColor" stroke-width="1.4"></path>
    <path d="M32 46v5M26 51h12" stroke="currentColor" stroke-opacity=".5"></path>
    <circle cx="32" cy="8" r="2" fill="currentColor"></circle>
    <path d="M32 8V3" stroke="currentColor" stroke-opacity=".6"></path>
  </svg>
</span>`;

/* 交汇几何：三条方位线从 5 km 外的测向点指向交点，椭圆放大绘制。
   站点位置按样本行的相对几何归一化，只作版式示意。 */
S9.ardfPlot = () => `<svg class="s9-ardf-plot-svg" viewBox="0 0 320 220" role="img" aria-label="几何示意：三条方位线从测向点指向同一个交点，交点周围是放大的 95% 误差椭圆">
  <defs>
    <marker id="ardf-arrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
      <path d="M0 1 7 4 0 7z" fill="currentColor"></path>
    </marker>
  </defs>
  <rect class="s9-ardf-plot-bg" x="0" y="0" width="320" height="220"></rect>
  <path class="s9-ardf-plot-grid" d="M40 0V220M120 0V220M200 0V220M280 0V220M0 50H320M0 110H320M0 170H320"></path>
  <line class="s9-ardf-plot-bearing" x1="160" y1="30" x2="160" y2="103" marker-end="url(#ardf-arrow)"></line>
  <line class="s9-ardf-plot-bearing" x1="230" y1="182" x2="167" y2="121" marker-end="url(#ardf-arrow)"></line>
  <line class="s9-ardf-plot-bearing" x1="90" y1="182" x2="153" y2="121" marker-end="url(#ardf-arrow)"></line>
  <circle class="s9-ardf-plot-station" cx="160" cy="30" r="3.2"></circle>
  <circle class="s9-ardf-plot-station" cx="230" cy="182" r="3.2"></circle>
  <circle class="s9-ardf-plot-station" cx="90" cy="182" r="3.2"></circle>
  <text class="s9-ardf-plot-label" x="168" y="26">A</text>
  <text class="s9-ardf-plot-label" x="238" y="186">B</text>
  <text class="s9-ardf-plot-label" x="72" y="186">C</text>
  <ellipse class="s9-ardf-plot-ellipse" cx="160" cy="112" rx="27" ry="9" transform="rotate(-19 160 112)"></ellipse>
  <line class="s9-ardf-plot-axis" x1="135" y1="122" x2="185" y2="102"></line>
  <circle class="s9-ardf-plot-fix" cx="160" cy="112" r="3.6"></circle>
  <text class="s9-ardf-plot-fix-label" x="160" y="132" text-anchor="middle">交汇点</text>
  <g class="s9-ardf-plot-north" aria-hidden="true">
    <path d="M288 40V18m-5 7 5-7 5 7"></path>
    <text x="288" y="52" text-anchor="middle">N</text>
  </g>
</svg>`;

/* 概念行：lead 独占一条，其余三个节点使用同一结构。 */
S9.ardfConcept = (c) => {
  if (c.role === 'lead') {
    return `<div class="s9-ardf-chain-lead">
      <span class="s9-ardf-chain-no s9-mono">${escText(c.no)}</span>
      <div class="s9-ardf-chain-main">
        <span class="s9-ardf-chain-en s9-mono">${escText(c.en)}</span>
        <h4>${escText(c.term)}</h4>
        <p>${escText(c.text)}</p>
      </div>
      <div class="s9-ardf-fox" aria-label="俗称猎狐">
        <b>${escText(c.alias)}</b>
        <span class="s9-mono">${escText(c.aliasEn)}</span>
      </div>
    </div>`;
  }
  return `<article class="s9-ardf-node" data-key="${c.key}">
    <div class="s9-ardf-node-top">
      <span class="s9-ardf-node-no s9-mono">${escText(c.no)}</span>
      <span class="s9-ardf-node-en s9-mono">${escText(c.en)}</span>
    </div>
    <div class="s9-ardf-node-glyph">${S9.ardfGlyph(c.key)}</div>
    <h4>${escText(c.term)}</h4>
    <p>${escText(c.text)}</p>
    <div class="s9-ardf-read" role="list" aria-label="${escText(c.term)}原文摘词">${c.read.map(([k, v]) => `<span role="listitem"><i>${escText(k)}</i><b>${escText(v)}</b></span>`).join('')}</div>
  </article>`;
};

/* 方位线行：桌面是一行六列（编号 + 四格 + 状态点），窄屏折成 2 × 2 卡片。 */
S9.ardfLine = (r) => {
  const n = Number(r.no);
  const cell = (key, value, label, short) => `<label class="s9-ardf-cellbox s9-ardf-cellbox--${key}" for="adf-${r.no}-${key}">
    <span class="s9-ardf-celllabel" aria-hidden="true">${short}</span>
    ${F.input({
      id: `adf-${r.no}-${key}`,
      value,
      ariaLabel: `第 ${n} 次测向的${label}`,
      inputMode: key === 'az' ? 'numeric' : 'decimal',
      modifiers: ['s9-ardf-cell'],
    })}
  </label>`;
  return `<div class="s9-ardf-line" data-empty="${r.filled ? '0' : '1'}">
    <span class="s9-ardf-line-no s9-mono" aria-hidden="true">${escText(r.no)}</span>
    ${cell('lat', r.lat, '纬度', '纬度')}
    ${cell('lon', r.lon, '经度', '经度')}
    ${cell('az', r.az, '方位角', '方位角 °')}
    ${cell('sigma', r.sigma, '误差', '误差 °')}
    <i class="s9-ardf-mark" aria-hidden="true"></i>
  </div>`;
};

/* 结果台：状态、几何、坐标、网格 / 椭圆 / 残差。 */
S9.ardfResult = () => {
  const f = S9.ARDF_FIX;
  return `<div class="s9-ardf-result" aria-live="polite">
    <div class="s9-ardf-result-head">
      <span class="s9-ardf-state" data-state="fix"><i></i><b>FIX</b><span>已解</span></span>
      <span class="s9-ardf-used s9-mono">${f.used} / ${f.rows} 条参与</span>
    </div>
    <div class="s9-ardf-plot">
      ${S9.ardfPlot()}
      <p class="s9-ardf-plot-note">几何示意 · 椭圆已放大</p>
    </div>
    <div class="s9-ardf-coord">
      <div><span>纬度 LAT</span><b class="s9-mono">${escText(f.lat)}</b></div>
      <div><span>经度 LON</span><b class="s9-mono">${escText(f.lon)}</b></div>
    </div>
    <div class="s9-ardf-readouts">
      <div class="s9-ardf-readout"><span>Maidenhead 网格</span><b class="s9-mono">${escText(f.grid)}</b><i>6 位</i></div>
      <div class="s9-ardf-readout"><span>95% 误差椭圆</span><b class="s9-mono">${f.major} m × ${f.minor} m</b><i>长轴 ${f.majorBearing}°</i></div>
      <div class="s9-ardf-readout"><span>残差</span><b class="s9-mono">${escText(f.rms)}°</b><i>${f.used} 条方位线</i></div>
    </div>
    <p class="s9-ardf-result-note">结果由本地公式现算 · 不上传 / 不落盘</p>
  </div>`;
};

S9.B.pg_ardf = () => {
  const C = S9.ARDF_COUNT;
  const contract = S9.routeDataContract('/ardf', 'operating');
  const [lead, ...nodes] = S9.ARDF_CONCEPTS;

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-ardf-head" ${S9.attrI(1)}>
    <div class="s9-ardf-head-main">
      <span class="s9-ardf-kicker s9-mono">REFERENCE / DIRECTION FINDING</span>
      <div class="s9-ardf-title-row">
        <h2 class="s9-h s9-ardf-title">无线电测向 ARDF</h2>
        <span class="s9-ardf-title-mod s9-mono">猎狐 / FOX HUNTING</span>
        <span class="s9-ardf-count s9-mono">${C.concepts} 个概念 · ${C.bands} 个频段 · ${C.rows} 条方位线</span>
      </div>
      <p class="s9-ardf-sub">业余无线电测向（ARDF）· 竞赛频段</p>
      <p class="s9-ardf-scope">先听信号、再定方向、最后交汇：本页收 4 条概念、2 个竞赛频段，以及一台按真实公式现算的本地交汇台。便携上山归 <a href="#/pg_portable" data-act="go" data-board="pg_portable">SOTA / POTA</a>，安全与防雷归 <a href="#/pg_safety" data-act="go" data-board="pg_safety">射频安全</a>，应急通联归 <a href="#/pg_emcomm" data-act="go" data-board="pg_emcomm">应急通信</a>；本页只管测向与定位。</p>
      <div class="s9-ardf-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · TOOLS', { tone: 'blue' })}${F.tag('LOCAL · 本地计算')}</div>
    </div>
    <div class="s9-ardf-head-side">
      <div class="s9-ardf-dial" role="group" aria-label="方位盘与两个竞赛频段摘录">
        <div class="s9-ardf-dial-head"><span class="s9-mono">BEARING / 方位盘</span><span class="s9-mono">0–360°</span></div>
        ${S9.ardfDial()}
        <div class="s9-ardf-dial-bands" role="list" aria-label="原文给出的两个竞赛频段">
          ${S9.ARDF_BANDS.map((b) => `<span role="listitem"><b class="s9-mono">${escText(b.band)}</b><i class="s9-mono">${escText(b.freq)}</i></span>`).join('')}
        </div>
        <p class="s9-ardf-dial-note">方位盘示意 · 非实时读数 · 正北 0° 顺时针</p>
      </div>
    </div>
  </div>`;

  /* ---------- 01 测向链路 ---------- */
  const chainPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ardf-chain-h">测向链路：ARDF、隐蔽电台、测向天线、测向原理四条概念，按信号源到交汇点排列</h3>
    ${S9.ardfConcept(lead)}
    <div class="s9-ardf-nodes">${nodes.map(S9.ardfConcept).join('')}</div>
    <div class="s9-ardf-out">
      <span class="s9-ardf-out-line" aria-hidden="true"></span>
      <span class="s9-ardf-out-dot" aria-hidden="true"></span>
      <b>交汇点</b>
      <span class="s9-ardf-out-note">${F.tag('≥ 2 条方位线')}${F.tag('到 03 交汇定位')}</span>
    </div>
    <div class="s9-ardf-foot">${F.note('4 条概念逐字照录 core；编号 01–04 与「信号源 → 传感器 → 定位方法 → 交汇点」的顺序是呈现派生：ARDF 独立作定义，其余三条按信号链排列，不表示操作步骤。')}</div>
  `, { className: 's9-ardf-chain', attrs: `aria-labelledby="ardf-chain-h" ${S9.attrI(2)}`, flush: true, tag: 'section', head: F.panelHead('01 测向链路 / DF CHAIN', `${C.concepts} 条概念 · 原文照录`) })}`;

  /* ---------- 02 竞赛频段 ---------- */
  const bandsPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ardf-bands-h">竞赛频段：2m（144MHz）与 80m（3.5MHz）</h3>
    <div class="s9-ardf-band-grid">
      ${S9.ARDF_BANDS.map((b) => `<article class="s9-ardf-band" data-tone="${b.tone}" aria-label="${escText(b.label)}">
        <div class="s9-ardf-band-top">
          <div class="s9-ardf-band-name">
            <b class="s9-mono">${escText(b.band)}</b>
            <span class="s9-mono">${escText(b.freq)}</span>
          </div>
          ${F.tag(b.tag, { tone: b.tone })}
          <span class="s9-ardf-band-loop">${S9.ardfLoop(b.loop)}</span>
        </div>
        <p>${escText(b.text)}</p>
        <div class="s9-ardf-band-read">${b.read.map(([k, v]) => `<span><i>${escText(k)}</i><b>${escText(v)}</b></span>`).join('')}</div>
        <span class="s9-ardf-band-src s9-mono">${escText(b.label)}</span>
      </article>`).join('')}
    </div>
    <div class="s9-ardf-foot">${F.note('「2m / 144 MHz」与「80m / 3.5 MHz」是把 core 原文的括注拆成两枚读数，整串仍保留在每张卡底部；环形字形只表达「较小 / 较大」的尺寸差异，不按波长比例，也不表示增益或方向图。')}</div>
  `, { className: 's9-ardf-bands', attrs: `aria-labelledby="ardf-bands-h" ${S9.attrI(3)}`, flush: true, tag: 'section', head: F.panelHead('02 竞赛频段 / CONTEST BANDS', `${C.bands} 个频段 · 原文照录`) })}`;

  /* ---------- 03 交汇定位 ---------- */
  const fixPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ardf-fix-h">交汇定位：四条方位线的坐标、方位角与误差，输出交汇点、Maidenhead 网格、95% 误差椭圆与残差</h3>
    <p class="s9-ardf-fix-desc">填几次测向的坐标与指向目标的方位角（正北 0°，顺时针），并给一个角度误差；整行留空会被忽略，误差留空按 2° 计。</p>
    <div class="s9-ardf-fix-grid">
      <div class="s9-ardf-fix-left">
        <div class="s9-ardf-ledger" role="group" aria-label="方位线列表（样本态：3 条已填、第 4 条留空）">
          <div class="s9-ardf-ledger-head" aria-hidden="true">
            <span>#</span><span>纬度 LAT</span><span>经度 LON</span><span>方位角 AZ°</span><span>误差 σ°</span><span></span>
          </div>
          ${S9.ARDF_ROWS.map(S9.ardfLine).join('')}
          <div class="s9-ardf-ledger-foot">
            <span class="s9-ardf-ledger-flag s9-mono">SAMPLE · 3 / 4</span>
            <span>整行留空忽略 · 误差留空按 2° · 样本值只演示版式</span>
          </div>
        </div>
        <div class="s9-ardf-rules" role="list" aria-label="输入范围与解析规则">
          <span role="listitem">${F.tag('纬度 -90～90')}</span>
          <span role="listitem">${F.tag('经度 -180～180')}</span>
          <span role="listitem">${F.tag('误差 0–45°')}</span>
          <span role="listitem">${F.tag('误差留空 = 2°')}</span>
          <span role="listitem">${F.tag('整行留空忽略')}</span>
        </div>
        <div class="s9-ardf-readguide" role="list" aria-label="结果读法">
          <div class="s9-ardf-readguide-row" role="listitem"><b class="s9-mono">网格</b><span>交汇点换算成 6 位 Maidenhead 网格。</span></div>
          <div class="s9-ardf-readguide-row" role="listitem"><b class="s9-mono">95% 椭圆</b><span>长半轴 × 短半轴与长轴方位；长半轴超过 50 km 时，换一个位置重测。</span></div>
          <div class="s9-ardf-readguide-row" role="listitem"><b class="s9-mono">残差</b><span>各方位线到交点的角度偏差；只有两条方位线时恒为 0。</span></div>
          <div class="s9-ardf-readguide-row" role="listitem"><b class="s9-mono">身后</b><span>交点落在测向点身后的方位线条数；非 0 时核对方位角是否差 180°。</span></div>
        </div>
      </div>
      ${S9.ardfResult()}
    </div>
    <div class="s9-ardf-foot">${F.note('结果全部来自 crates/core::df_fix 的局部切平面最小二乘与 95% 椭圆；本板样本 354 m × 344 m 是按三行样本预先算出的核对值。产品页默认全空，首屏只给「至少填两条方位线才能交汇。」；椭圆长半轴超过 50 km 时提示别把交点当真，方位线落在测向点身后时提示核对 180°。')}</div>
  `, { className: 's9-ardf-fix', attrs: `id="ardf-fix" aria-labelledby="ardf-fix-h" ${S9.attrI(4)}`, bodyClassName: '', tag: 'section', head: F.panelHead('03 交汇定位 / CROSS FIX', `${C.rows} 条方位线 · ≥2 条可解 · 本地计算`) })}`;

  /* ---------- 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-ardf-after-body">
      <div class="s9-ardf-after-cell">
        <div class="s9-ardf-after-head">
          <span class="s9-ardf-after-no s9-mono">01</span>
          <span class="s9-ardf-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-ardf-after-figure"><b class="s9-mono">${C.quiz}</b><span class="s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /ardf → 操作 从 A 类题库抽 3 题；即时判分 / 换一组。候选不足按实际条数，无候选时整块不出现。</p>
      </div>
      <div class="s9-ardf-after-cell">
        <div class="s9-ardf-after-head">
          <span class="s9-ardf-after-no s9-mono">02</span>
          <span class="s9-ardf-after-flag s9-mono">静态登记 · ${C.related} 条</span>
        </div>
        <h3>相关主题</h3>
        <div class="s9-ardf-topics">${S9.ARDF_RELATED.map((t) => {
          const board = routeBoardId(t.route);
          return `<a class="s9-ardf-topic" href="#/${escText(board)}" data-act="go" data-board="${escText(board)}">${escText(t.name)}</a>`;
        }).join('')}</div>
        <p class="s9-note">三条由 core::related::RELATED 登记：SOTA / POTA、射频安全、应急通信。</p>
      </div>
    </div>
    <div class="s9-ardf-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本页没有溯源行，本板不补一条没有来源戳的「依据」。')}</div>
  `, { className: 's9-ardf-after', attrs: `${S9.attrI(5)}`, flush: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 结果状态（设计板专用） ---------- */
  const statesPanel = `${F.panel('', '', `
    <div class="s9-ardf-states">
      ${S9.ARDF_STATES.map((s) => `<article class="s9-ardf-state-card" data-tone="${s.tone}" data-key="${s.key}">
        <div class="s9-ardf-state-top">
          <span class="s9-ardf-state" data-state="${s.key}"><i></i><b>${escText(s.label)}</b><span>${escText(s.zh)}</span></span>
        </div>
        <p>${escText(s.text)}</p>
        <span class="s9-ardf-state-aria s9-mono">${escText(s.aria)}</span>
      </article>`).join('')}
    </div>
    <div class="s9-ardf-foot">${F.note('六态来自现有代码：待输入 / 非法输入 / 平行 / 有解 / 椭圆过大 / 身后。FIX 态没有独立句子，展示 03 的四行读数；BEHIND 显示 1 条方位线的样本实例，产品文案用复数占位 {}。结果区统一挂 aria-live="polite"，误差字段越界时 aria-invalid="true"。')}</div>
  `, { className: 's9-ardf-states-panel', flush: true, head: F.panelHead('结果状态 / RESULT STATES', '6 态 · 文案逐字 · 设计板专用') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-ardf-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-ardf-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-ardf-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-ardf-layouts">
      ${layoutCard('桌面', '', '≥ 1025px', '页头左文右 300px 方位盘；01 定义条 + 三节点 + 输出轴；02 两卡并排；03 7fr / 5fr 账本与结果台；页尾两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排、方位盘横置；01 在 901–1024 保持三列、≤900 单列；02 两卡并排；03 账本在上、结果台在下、读法收起；页尾两格。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排、方位盘收起；01 单列信号链；02 单列；03 每条方位线折成 2 × 2 卡片、结果台随其后；页尾单列。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-ardf-layouts-foot">${F.note('本页有 16 个输入框与一块 aria-live 结果区，因此除版式外还要画空态 / 错误 / 平行 / 有解 / 告警五种结果状态；输入本身不写 URL、不落盘、不发请求。')}</div>
  `, { className: 's9-ardf-layouts-panel', flush: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-ardf-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '/ardf · 标题「无线电测向 ARDF」· 副标题「业余无线电测向（ARDF）· 竞赛频段」· 分组「通联 · 活动」· 签名 tools', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('核心概念'), `${C.concepts} 对：术语 + 说明（逐字）`, 'ham_web_core::ardf::ARDF_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('竞赛频段'), `${C.bands} 对：名称 + 说明（逐字）`, 'ham_web_core::ardf::ARDF_BANDS', F.badge('静态数据', 'accent')],
          [F.mono('方位线输入'), `${C.rows} 行 × 4 字段 = ${C.fields} 个输入：纬度 / 经度 / 方位角 / 误差`, '用户录入 · df_fix::parse_row', F.badge('待录入')],
          [F.mono('交汇解算'), '最小二乘交点 + 95% 椭圆 + 残差 + 身后计数', 'ham_web_core::df_fix::solve', F.badge('本地公式', 'accent')],
          [F.mono('网格'), 'Maidenhead 6 位（样本 OM89EV）', 'ham_web_core::grid::grid_from_lat_lon', F.badge('本地公式', 'accent')],
          [F.mono('结果六态'), '待输入 / 非法输入 / 平行 / 有解 / 椭圆过大 / 身后', 'df_panel.rs + data/i18n/{zh,en,es}/ardf.json', F.badge('逐字', 'accent')],
          [F.mono('页尾自测'), '/ardf → 操作，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), 'SOTA / POTA · 射频安全 · 应急通信 3 条', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条知识条目 + 页面入口`, 'core::search（4 对概念 + 2 对频段）', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.segments} 段正文经 kt_tracked 挂知识库词典（en / es）；ARDF 缩写不译`, `data/knowledge-i18n/{en,es}/ardf.json（${C.trans} 键）`, F.badge('译文层')],
          [F.mono('空态策略'), '输入为空 / 未满两条时只给现有文案；不预置示例读数', 'df_panel.rs 默认空输入', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('工具边界'), '不含题库抽题之外的计算 / 导入 / 导出；/grid、/bandplan 各有专页', '本页不引用工具数据', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.segments} 段 = 4 个概念名 + 4 段说明 + 2 个频段名 + 2 段说明；${C.trans} 个译键不含 ARDF 缩写。信号链编号、信号源 / 传感器 / 定位方法标签、两枚频段读数、环形字形、方位盘与几何示意都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本板不请求题库、不读存档。区块英文小标（DF CHAIN / CONTEST BANDS / CROSS FIX）是设计标注，不是产品译文。')}
  `, { className: 's9-ardf-contract', flush: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-ardf-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 方位盘）→ 01 测向链路 → 02 竞赛频段 → 03 交汇定位（账本 + 结果台）→ 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.input · F.table · F.note'],
          ['差异清单', `本页 = ${C.concepts} 概念 + ${C.bands} 频段 + ${C.rows} 行方位线；有输入、本地解算与六种结果态；无搜索 / 筛选 / 详情 / 存储。`],
          ['相邻页面', '/portable 便携上山；/safety 射频安全；/emcomm 应急通信；/grid 网格定位；/bandplan 完整波段规划；/antennas 天线型式。'],
          ['覆盖路由', '/ardf · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-ardf-family', flush: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ + F-TOOLS', 'read 族骨架 · tools 型交互') })}`;

  return `
  ${F.frame()}
  <div class="s9-page s9-ardf-page">
    ${head}
    ${chainPanel}
    ${bandsPanel}
    ${fixPanel}
    ${after}
    ${statesPanel}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
