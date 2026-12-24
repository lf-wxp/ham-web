/* S9 CONSOLE · s9/src/pages/pg_muf.js · 传播预测（/muf）页面级板
   功能基线：crates/app/src/pages/muf/{mod.rs, heatmap_card.rs, voacap_card.rs}
   + crates/core/src/muf.rs::{MUF_CONCEPTS, BAND_CHOICE, sfi_from_ssn}
   + crates/core/src/voacap.rs::{heatmap, hop_geometry, HF_BANDS, predict_at}
   + GET /api/solar（HamQSL 快照，可选）· GET /api/voacap（点对点，按需）
   + 路由外壳追加的「自测 3 题」（/muf → 传播）与「相关主题」3 条。
   版面：页头（身份 + LUF / OWF / MUF 闸门尺）→ 01 开窗矩阵（参数 + 矩阵 + 侧栏读数 + 曲线）
        → 02 点对点（按需请求）→ 03 四概念 → 04 四条波段建议 → 05 页尾位置
        → 状态与空态 / 版式状态 / 数据契约 / 族级参考。

   产品能力一条不多：4 项矩阵参数 + 4 项点对点参数 + 10 波段 × 24 时刻 + 选中格读数
   + MUF/LUF 曲线 + 推荐前 4 + 4 概念 + 4 条建议 + 页尾外壳块。
   板内矩阵 / 曲线 / 读数取 OM89 → IO91 / 10 月 / SSN 100 的示意样本（按 core 同款公式生成），
   标「示意样本」；真实取值由 heatmap() / predict_at() / /api/voacap 现算。
   真实口径与差异见 docs/design/modern/s9-muf-page-redesign.md。 */

/* crates/core/src/voacap.rs::HF_BANDS（10 档），此处按矩阵展示顺序自高到低排列。
   频率逐字照录；产品矩阵同样把 10m 放在最上行。 */
S9.MUF_BANDS = [
  { band: '10m', freq: 28.4 },
  { band: '12m', freq: 24.9 },
  { band: '15m', freq: 21.1 },
  { band: '17m', freq: 18.1 },
  { band: '20m', freq: 14.1 },
  { band: '30m', freq: 10.1 },
  { band: '40m', freq: 7.1 },
  { band: '60m', freq: 5.3 },
  { band: '80m', freq: 3.6 },
  { band: '160m', freq: 1.8 },
];

/* crates/core/src/muf.rs::MUF_CONCEPTS（4 条，术语 / 定义逐字照录）。
   en / key / tone 是版式派生：英文名只做扫读，key 只摘原文里的词与数字。 */
S9.MUF_CONCEPTS = [
  {
    no: '01',
    en: 'MAXIMUM USABLE FREQUENCY',
    term: 'MUF 最高可用频率',
    text: '电离层能反射回地面的最高频率，高于它信号穿透电离层。',
    key: '高于它 → 穿透',
    tone: 'blue',
  },
  {
    no: '02',
    en: 'LOWEST USABLE FREQUENCY',
    term: 'LUF 最低可用频率',
    text: '能被接收的最低频率，低于它信号被吸收或噪声淹没。',
    key: '低于它 → 吸收 / 噪声',
    tone: 'gold',
  },
  {
    no: '03',
    en: 'OPTIMUM WORKING FREQUENCY',
    term: 'OWF 最佳工作频率',
    text: '约为 MUF 的 85%，最可靠的通信频率。',
    key: 'MUF × 85%',
    tone: 'accent',
  },
  {
    no: '04',
    en: 'PREDICTION ENGINE',
    term: 'VOACAP',
    text: '业界常用的传播预测软件，输入两端位置与时间预测可用波段。',
    key: '两端位置 + 时间',
    tone: 'green',
  },
];

/* crates/core/src/muf.rs::BAND_CHOICE（4 条，条件 / 建议逐字照录）。
   tone 与 band 只摘原文，不新增时段或波段。 */
S9.MUF_ADVICE = [
  {
    no: '01',
    cond: '白天 · 高太阳活动',
    en: 'DAY / HIGH SFI',
    bands: ['15m', '10m'],
    text: '15m、10m 等高波段开放良好。',
    tone: 'gold',
  },
  {
    no: '02',
    cond: '夜间',
    en: 'NIGHT',
    bands: ['40m', '80m'],
    text: '40m、80m 等低波段更适合远距离。',
    tone: 'blue',
  },
  {
    no: '03',
    cond: '日出日落',
    en: 'GRAY LINE',
    bands: ['各波段'],
    text: '各波段的黄金时间，传播变化快。',
    tone: 'accent',
  },
  {
    no: '04',
    cond: '太阳活动低年',
    en: 'LOW SFI YEAR',
    bands: ['160m', '80m', '40m'],
    text: '低波段（160m/80m/40m）更可靠，高波段受限。',
    tone: 'green',
  },
];

/* core::related::RELATED['/muf']（3 条，顺序照录）。 */
S9.MUF_RELATED = ['传播与电离层', '太阳活动', '特殊传播'];

/* data/i18n/zh 的文案快照（逐字；只摘本页用到的句子，不改产品词典）。 */
S9.MUF_TEXT = {
  title: '传播预测',
  subtitle: 'MUF 最高可用频率 · LUF 最低可用频率 · 最佳工作频率 · 波段选择',
  matrixIntro: '对同一路径逐小时跑一遍传播预测，得到「波段 × 时刻」的可靠度矩阵：横轴为 UTC 整点，纵轴为波段。绿色越深越可靠，空白表示该波段此刻低于 LUF 或高于 MUF。全部在浏览器本地计算，离线也能用（简化模型，仅供参考）。',
  solarLive: '实时太阳活动（数据源 HamQSL）：SFI 141 · SSN 100 · A 8 · K 2',
  solarUpdate: '用实时数据更新 SSN',
  txGrid: '本台网格',
  rxGrid: '对方网格',
  month: '月份',
  ssn: '太阳黑子数',
  path: '路径 / PATH',
  cell: '选中格 / CELL',
  p2pIntro: '输入双方网格与月份、太阳黑子数（可到「太阳活动」页查看当前值），估算两点间各波段的可用性与可靠度。指定 UTC 时刻后会按路径中点的日照情况修正，昼夜差异很大；不选则按最佳时段估算（简化模型，仅供参考）。',
  p2pTx: '发射端网格',
  p2pRx: '接收端网格',
  p2pBest: '最佳时段',
  p2pForecast: '预测',
  p2pLocal: '路径中点地方时约 13:52，电离程度约为正午的 94%',
};

/* 示意样本：OM89 → IO91 / 10 月 / SSN 100。
   与 core 同款简化模型（sfi_from_ssn → estimate_fof2 × 季节项 × 昼夜项 × 正割因子；
   LUF 由昼夜因子插值并以 0.9×MUF 封顶；可靠度以 OWF = 0.85×MUF 为峰）。
   这里只服务版式：产品读数由 heatmap() / predict_at() 现算，板内数字不是业务读数。 */
/* 选中格是板内状态：点矩阵任何一格或拖时刻滑杆都会改它，右侧「选中格 / CELL」与推荐条随之重算。 */
S9.mufSel = { band: '10m', hour: 10 };

S9.mufSample = () => {
  const SSN = 100;
  const MONTH = 10;
  const MID_LON = 58;
  const MUF_FACTOR = 3.198;
  const sfi = 66 + 0.75 * SSN;
  const base = 0.5 + 0.9 * Math.sqrt(sfi);
  const seasonal = 1 + 0.08 * Math.cos(2 * Math.PI * (MONTH - 4) / 6);
  const fof2 = base * seasonal;
  const clamp01 = v => Math.min(1, Math.max(0, v));

  const hours = Array.from({ length: 24 }, (_, h) => {
    const local = ((h + MID_LON / 15) % 24 + 24) % 24;
    const day = Math.sin(Math.PI * (local - 5) / 14);
    const d = day <= 0 ? 0.35 : 0.35 + 0.65 * day;
    const muf = fof2 * d * MUF_FACTOR;
    const luf = Math.min(1.8 + (6.8 - 1.8) * clamp01((d - 0.35) / 0.65), muf * 0.9);
    return { h, local, d, muf, luf, owf: muf * 0.85 };
  });

  const reliability = (freq, row) => {
    if (freq <= row.luf || freq >= row.muf) return 0;
    if (freq <= row.owf) return (freq - row.luf) / (row.owf - row.luf);
    return (row.muf - freq) / (row.muf - row.owf);
  };

  const rows = S9.MUF_BANDS.map(b => ({
    ...b,
    cells: hours.map(hour => reliability(b.freq, hour)),
  }));

  const score = h => rows.reduce((sum, row) => sum + row.cells[h], 0);
  let bestHour = 0;
  for (let h = 1; h < 24; h += 1) {
    if (score(h) > score(bestHour)) bestHour = h;
  }

  return {
    ssn: SSN,
    month: MONTH,
    distanceKm: 8147,
    bearingDeg: 320,
    midLon: MID_LON,
    hops: 3,
    hopKm: 2717,
    elevationDeg: 6.0,
    fof2: hours[10].muf / MUF_FACTOR,
    hours,
    rows,
    score,
    bestHour,
    selected: S9.mufSel,
  };
};

S9.MUF_SAMPLE = S9.mufSample();

/* 拖动只更新选择、侧栏与曲线游标；保留滑杆焦点、矩阵滚动位置与已重绘的两条折线。 */
S9.mufPick = (band, hour, quiet) => {
  const nextBand = band || S9.mufSel.band;
  const nextHour = Math.min(23, Math.max(0, Math.round(Number(hour) || 0)));
  if (nextBand === S9.mufSel.band && nextHour === S9.mufSel.hour) return;
  const panel = $('#board .s9-muf-matrix');
  const cell = panel.querySelector(`[data-band="${nextBand}"][data-hour="${nextHour}"]`);
  if (!cell) return;
  const prev = panel.querySelector('.s9-muf-cell[data-on]');
  prev?.removeAttribute('data-on');
  prev?.setAttribute('aria-pressed', 'false');
  cell.dataset.on = '1';
  cell.setAttribute('aria-pressed', 'true');
  S9.mufSel.band = nextBand;
  S9.mufSel.hour = nextHour;
  const label = `${pad(nextHour)}:00 UTC`;
  panel.querySelector('.s9-muf-time-label b').textContent = label;
  const scrub = panel.querySelector('[data-muf-scrub]');
  scrub.setAttribute('aria-valuenow', nextHour);
  scrub.setAttribute('aria-valuetext', label);
  scrub.querySelector('i').style.setProperty('--pos', `${(nextHour / 23 * 100).toFixed(1)}%`);
  panel.querySelector('.s9-muf-side').innerHTML = S9.mufSide();
  HAM_RESPONSIVE_SVG.markMufHour(panel.querySelector('.s9-muf-curve-svg'));
  if (quiet) return;
  const row = S9.MUF_SAMPLE.rows.find(r => r.band === S9.mufSel.band);
  const pct = row ? S9.mufPct(row.cells[nextHour]) : 0;
  S9.toast(`${S9.mufSel.band} · ${pad(nextHour)}:00 UTC · ${pct}%`);
};

S9.mufPct = r => Math.round(r * 100);

/* 可靠度五档：0 / <25 / <50 / <75 / ≥75%，与产品 cell_class 的断点一一对应。 */
S9.mufLevel = (r) => {
  if (r <= 0) return 'none';
  if (r < 0.25) return 'l1';
  if (r < 0.5) return 'l2';
  if (r < 0.75) return 'l3';
  return 'l4';
};

S9.mufHourLabel = h => (h % 3 === 0 ? String(h).padStart(2, '0') : '');

/* 页头闸门尺：只表 LUF / OWF / MUF 三者的关系与 10 个 HF 波段的位置，
   闸门为示意，不写具体 MHz，也不表示当前路径的读数。 */
S9.mufGate = () => {
  const x = f => 24 + (f - 1.8) / (28.4 - 1.8) * 292;
  const lufX = x(11.4);
  const muf = 26.8;
  const mufX = x(muf);
  const owfX = x(muf * 0.85);
  const dots = S9.MUF_BANDS
    .map(b => `<circle cx="${x(b.freq).toFixed(1)}" cy="76" r="2.2" fill="var(--muted)" opacity="${b.freq <= 7.1 ? '.5' : '.85'}"></circle>`)
    .join('');
  return `<svg class="s9-muf-gate-svg" viewBox="0 0 340 150" fill="none" role="img" aria-label="LUF 以下吸收、OWF 为 MUF 的 85%、MUF 以上穿透；闸门为示意">
    <rect x="${lufX.toFixed(1)}" y="52" width="${(owfX - lufX).toFixed(1)}" height="48" fill="var(--gold)" opacity=".16"></rect>
    <rect x="${owfX.toFixed(1)}" y="52" width="${(mufX - owfX).toFixed(1)}" height="48" fill="var(--green)" opacity=".18"></rect>
    <rect x="${mufX.toFixed(1)}" y="52" width="${(316 - mufX).toFixed(1)}" height="48" fill="var(--muted)" opacity=".08"></rect>
    <path d="M24 100h292" stroke="var(--line-strong)" stroke-width="1"></path>
    <path d="M24 76h292" stroke="var(--line)" stroke-width="1" stroke-dasharray="2 5"></path>
    ${dots}
    <path d="M${lufX.toFixed(1)} 44v58" stroke="var(--gold)" stroke-width="1.8" stroke-dasharray="3 4"></path>
    <path d="M${owfX.toFixed(1)} 44v58" stroke="var(--accent)" stroke-width="1.8"></path>
    <path d="M${mufX.toFixed(1)} 44v58" stroke="var(--blue)" stroke-width="1.8" stroke-dasharray="3 4"></path>
    <circle cx="${owfX.toFixed(1)}" cy="76" r="3" fill="var(--accent)"></circle>
    <text x="${lufX.toFixed(1)}" y="36" text-anchor="middle" fill="var(--gold)" font-size="10" font-family="var(--font-mono)">LUF</text>
    <text x="${(owfX - 4).toFixed(1)}" y="36" text-anchor="end" fill="var(--accent-ink)" font-size="10" font-family="var(--font-mono)">OWF</text>
    <text x="${(mufX + 4).toFixed(1)}" y="36" text-anchor="start" fill="var(--blue)" font-size="10" font-family="var(--font-mono)">MUF</text>
    <text x="24" y="120" fill="var(--muted)" font-size="9" font-family="var(--font-mono)">1.8</text>
    <text x="316" y="120" text-anchor="end" fill="var(--muted)" font-size="9" font-family="var(--font-mono)">28.4 MHz</text>
  </svg>`;
};

/* 24:00 是次日 00:00；仅用于闭合曲线，矩阵和滑杆仍只选 0–23 时。 */
S9.mufCurve = (key) => {
  const { hours } = S9.MUF_SAMPLE;
  const yMax = Math.max(...hours.map(h => h.muf)) * 1.08;
  const py = v => 114 - v / yMax * 96;
  return [...hours, hours[0]]
    .map((hour, i) => `${i === 0 ? 'M' : 'L'} ${HAM_RESPONSIVE_SVG.mufHourX(i).toFixed(1)} ${py(hour[key]).toFixed(1)}`)
    .join(' ');
};

/* 单行矩阵：波段 / 24 格。每格有完整 aria-label，颜色不单独承载信息。
   点格 = 选中该「波段 × 时刻」，右侧读数与推荐条按它重算（此前格子只有 aria-pressed，没有动作）。 */
S9.mufHeatRow = (row) => {
  const S = S9.MUF_SAMPLE;
  const cells = row.cells
    .map((r, h) => {
      const pct = S9.mufPct(r);
      const on = S9.mufSel.band === row.band && S9.mufSel.hour === h;
      const label = `${row.band} · ${String(h).padStart(2, '0')}:00 UTC · ${pct}%`;
      return `<button type="button" class="s9-muf-cell" data-level="${S9.mufLevel(r)}"${on ? ' data-on="1"' : ''} data-act="muf-pick" data-band="${escText(row.band)}" data-hour="${h}" aria-label="${escText(label)}" aria-pressed="${on ? 'true' : 'false'}" title="${escText(label)}"></button>`;
    })
    .join('');
  return `<div class="s9-muf-hrow">
    <span class="s9-muf-hlabel s9-mono">${escText(row.band)}</span>
    <div class="s9-muf-hcells">${cells}</div>
  </div>`;
};

/* 可靠度条：02 的 10 条波段结果与 01 的推荐前 4 共用。 */
S9.mufBar = (label, pct, unusable = false) => `<div class="s9-muf-bar"${unusable ? ' data-unusable="1"' : ''}>
  <span class="s9-muf-bar-band s9-mono">${escText(label)}</span>
  <span class="s9-muf-bar-rail"><i style="--pct:${pct}%"></i></span>
  <span class="s9-muf-bar-read s9-mono">${unusable ? '不可用' : `可用 · ${pct}%`}</span>
</div>`;

S9.mufSide = () => {
  const S = S9.MUF_SAMPLE;
  const T = S9.MUF_TEXT;
  const selRow = S.rows.find(r => r.band === S.selected.band);
  const selRel = S9.mufPct(selRow.cells[S.selected.hour]);
  const selHour = S.hours[S.selected.hour];
  const hourLabel = `${pad(S.selected.hour)}:00 UTC`;
  const top = S.rows
    .map(row => ({ band: row.band, r: row.cells[S.selected.hour] }))
    .filter(x => x.r > 0)
    .sort((a, b) => b.r - a.r)
    .slice(0, 4);
  const read = (k, v, unit = '') => `<span class="s9-muf-path-read"><i>${escText(k)}</i><b class="s9-mono">${escText(v)}</b>${unit ? `<em>${escText(unit)}</em>` : ''}</span>`;
  return `<div class="s9-muf-side-block">
    <div class="s9-muf-block-head"><span>${escText(T.path)}</span><span class="s9-mono">${hourLabel}</span></div>
    <div class="s9-muf-path-reads">
      ${read('距离', S.distanceKm.toLocaleString('en-US'), 'km')}
      ${read('方位', String(S.bearingDeg), '°')}
      ${read('中点地方时', selHour.local.toFixed(1), 'h')}
      ${read('MUF', selHour.muf.toFixed(1), 'MHz')}
      ${read('LUF', selHour.luf.toFixed(1), 'MHz')}
    </div>
  </div>
  <div class="s9-muf-side-block s9-muf-cellread">
    <div class="s9-muf-block-head"><span>${escText(T.cell)}</span><span class="s9-mono">${escText(S.selected.band)} · ${pad(S.selected.hour)}:00</span></div>
    <div class="s9-muf-cellread-main">
      <b class="s9-mono">${selRow.freq.toFixed(3)}</b><i>MHz</i>
      <span class="s9-muf-cellread-rel">${selRel}%</span>
    </div>
    <div class="s9-muf-cellread-kv"><span class="s9-mono">MUF ${selHour.muf.toFixed(1)}</span><span class="s9-mono">LUF ${selHour.luf.toFixed(1)}</span><span class="s9-mono">OWF ${selHour.owf.toFixed(1)}</span></div>
    <p class="s9-muf-cellread-note">地方时 ${selHour.local.toFixed(1)}　｜　跳数 ${S.hops}　｜　单跳 ${S.hopKm.toLocaleString('en-US')}\u00a0km　｜　仰角 ${S.elevationDeg.toFixed(1)}°</p>
  </div>
  <div class="s9-muf-side-block s9-muf-reco">
    <div class="s9-muf-block-head"><span>该时刻推荐波段</span><span class="s9-mono">按可靠度 · TOP 4</span></div>
    <div class="s9-muf-reco-list">
      ${top.map(x => S9.mufBar(x.band, S9.mufPct(x.r))).join('')}
    </div>
  </div>`;
};

S9.B.pg_muf = () => {
  const S = S9.MUF_SAMPLE;
  const T = S9.MUF_TEXT;
  const contract = S9.routeDataContract('/muf', 'propagation');
  const c = S9.MUF_CONCEPTS.length;
  const a = S9.MUF_ADVICE.length;
  const bands = S9.MUF_BANDS.length;

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-muf-head" ${S9.attrI(1)}>
    <div class="s9-muf-head-main">
      <span class="s9-muf-kicker s9-mono">PROPAGATION / FORECAST DESK</span>
      <div class="s9-muf-title-row">
        <h2 class="s9-h s9-muf-title">${escText(T.title)}</h2>
        <span class="s9-muf-title-en s9-mono">HF FORECAST</span>
        <span class="s9-muf-count s9-mono">${bands} 波段 × 24 时刻 · ${c} 概念 · ${a} 条建议</span>
      </div>
      <p class="s9-muf-sub">${escText(T.subtitle)}</p>
      <p class="s9-muf-scope">本页 = 本机 24 小时开窗矩阵 + 按需点对点预测 + 静态速查。矩阵在浏览器里逐时计算，离线也能用；点对点走 <span class="s9-mono">/api/voacap</span>，失败只影响结果区。太阳活动 / 传播与电离层 / 特殊传播分别属于 <span class="s9-mono">/solar</span>、<span class="s9-mono">/propagation</span>、<span class="s9-mono">/special-prop</span>；页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
    </div>
    <div class="s9-muf-head-side">
      <div class="s9-muf-tags">${F.tag('LOCAL · 逐时计算', { tone: 'accent' })}${F.tag('API · 按需', { tone: 'blue' })}</div>
      <div class="s9-muf-gate">
        <div class="s9-muf-gate-head"><span>频率闸门 / BAND GATE</span><span class="s9-mono">${bands} 波段</span></div>
        <div class="s9-muf-gate-figure">${S9.mufGate()}</div>
        <div class="s9-muf-gate-legend">
          <span data-tone="gold"><i></i>LUF 以下吸收</span>
          <span data-tone="accent"><i></i>OWF 85% × MUF</span>
          <span data-tone="blue"><i></i>MUF 以上穿透</span>
        </div>
        <p class="s9-muf-gate-note">闸门只表三者的关系与 10 个 HF 波段的位置；位置随路径与时刻变化，不是本页读数。</p>
      </div>
      <div class="s9-muf-gate-lite" aria-label="LUF / OWF / MUF 关系">
        <span><i class="s9-mono">LUF</i><b>最低可用</b></span>
        <span><i class="s9-mono">OWF</i><b>85% × MUF</b></span>
        <span><i class="s9-mono">MUF</i><b>最高可用</b></span>
      </div>
    </div>
  </div>`;

  /* ---------- 01 开窗矩阵 ---------- */
  const hourHead = Array.from({ length: 24 }, (_, h) => `<span class="s9-mono">${S9.mufHourLabel(h)}</span>`).join('');

  const matrix = `<div class="s9-muf-heat" role="group" aria-label="可靠度矩阵：10 个 HF 波段 × 24 个 UTC 整点（示意样本）">
    <div class="s9-muf-heat-scroll" tabindex="0" role="region" aria-label="可靠度矩阵（可横向滚动）">
      <div class="s9-muf-heat-grid">
        <div class="s9-muf-hhead">
          <span class="s9-muf-hcorner s9-mono">UTC</span>
          <div class="s9-muf-hcells">${hourHead}</div>
        </div>
        ${S.rows.map(S9.mufHeatRow).join('')}
      </div>
    </div>
  </div>`;

  const hourLabel = `${pad(S.selected.hour)}:00 UTC`;
  const timebar = `<div class="s9-muf-time">
    ${F.btn(`跳到最佳时刻（${String(S.bestHour).padStart(2, '0')}:00 UTC）`, { variant: 'outline', small: true, noArrow: true, act: 'muf-best' })}
    <span class="s9-muf-time-label">查看时刻<b class="s9-mono">${hourLabel}</b></span>
    <div class="s9-muf-scrub" role="slider" tabindex="0" data-muf-scrub aria-label="查看时刻（UTC 整点）" aria-valuemin="0" aria-valuemax="23" aria-valuenow="${S.selected.hour}" aria-valuetext="${hourLabel}">
      <span class="s9-muf-scrub-rail"><i style="--pos:${(S.selected.hour / 23 * 100).toFixed(1)}%"></i></span>
      <span class="s9-muf-scrub-axis s9-mono"><i>00</i><i>06</i><i>12</i><i>18</i><i>23</i></span>
    </div>
  </div>`;

  const matrixPanel = `${F.panel('', '', `
    <p class="s9-muf-intro">${escText(T.matrixIntro)}</p>
    <div class="s9-muf-solar">
      <p class="s9-muf-solar-line">${escText(T.solarLive)}</p>
      ${F.btn(T.solarUpdate, { variant: 'outline', small: true, noArrow: true })}
    </div>
    <div class="s9-muf-form">
      ${F.field({ id: 'muf-tx', label: T.txGrid, control: F.input({ id: 'muf-tx', value: 'OM89', ariaLabel: T.txGrid }) })}
      ${F.field({ id: 'muf-rx', label: T.rxGrid, control: F.input({ id: 'muf-rx', value: 'IO91', ariaLabel: T.rxGrid }) })}
      ${F.field({ id: 'muf-month', label: T.month, control: F.input({ id: 'muf-month', value: '10', inputMode: 'numeric', ariaLabel: T.month }) })}
      ${F.field({ id: 'muf-ssn', label: T.ssn, control: F.input({ id: 'muf-ssn', value: '100', inputMode: 'numeric', ariaLabel: T.ssn }) })}
    </div>
    <div class="s9-muf-body">
      <div class="s9-muf-main">
        ${matrix}
        ${timebar}
      </div>
      <div class="s9-muf-side">${S9.mufSide()}</div>
    </div>
    <div class="s9-muf-curve">
      <div class="s9-muf-curve-head">
        <span>MUF / LUF 逐小时变化（蓝线为 MUF，黄线为 LUF）</span>
        <span class="s9-mono">MHz</span>
      </div>
      <svg viewBox="0 0 1000 132" class="s9-muf-curve-svg" role="img" aria-label="MUF 与 LUF 逐小时曲线">
        <path d=${`"${S9.mufCurve('luf')}"`} class="s9-muf-curve-luf" stroke-width="1.5" vector-effect="non-scaling-stroke"></path>
        <path d=${`"${S9.mufCurve('muf')}"`} class="s9-muf-curve-muf" stroke-width="1.8" vector-effect="non-scaling-stroke"></path>
        <path d="M${HAM_RESPONSIVE_SVG.mufHourX(S.selected.hour).toFixed(1)} 18V114" class="s9-muf-curve-mark" stroke-dasharray="3 4" stroke-width="1"></path>
      </svg>
      <div class="s9-muf-curve-axis s9-mono" aria-hidden="true"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
    </div>
    <div class="s9-muf-matrix-foot">${F.note(`矩阵取 OM89 → IO91 / 10 月 / SSN 100 的示意样本（按 core 同款简化公式生成）；格内五档为可靠度 0 / <25 / <50 / <75 / ≥75%。产品在浏览器本地逐时计算，不请求后端。最佳时刻 ${String(S.bestHour).padStart(2, '0')}:00 UTC 由 24 个时刻的可用波段可靠度之和取最大、并列取较早者；推荐取该时刻可靠度前 4，少于 4 条按实际条数显示。`)}</div>
  `, { className: 's9-muf-matrix', attrs: `aria-label="01 24 小时开通窗口" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 24 小时开通窗口 / OPENING MATRIX', `${bands} 波段 × 24 时刻 · 本地计算`) })}`;

  /* ---------- 02 点对点 ---------- */
  const p2pBands = S.rows.map(row => S9.mufBar(row.band, S9.mufPct(row.cells[10]), row.cells[10] <= 0)).join('');
  const p2p = `${F.panel('', '', `
    <p class="s9-muf-intro">${escText(T.p2pIntro)}</p>
    <div class="s9-muf-p2p-form">
      ${F.field({ id: 'muf-p2p-tx', label: T.p2pTx, control: F.input({ id: 'muf-p2p-tx', value: 'OM89', ariaLabel: T.p2pTx }) })}
      ${F.field({ id: 'muf-p2p-rx', label: T.p2pRx, control: F.input({ id: 'muf-p2p-rx', value: 'IO91', ariaLabel: T.p2pRx }) })}
      ${F.field({ id: 'muf-p2p-month', label: T.month, control: F.input({ id: 'muf-p2p-month', value: '10', inputMode: 'numeric', ariaLabel: T.month }) })}
      ${F.field({ id: 'muf-p2p-ssn', label: T.ssn, control: F.input({ id: 'muf-p2p-ssn', value: '100', inputMode: 'numeric', ariaLabel: T.ssn }) })}
      ${F.field({ id: 'muf-p2p-hour', label: T.p2pBest, control: F.input({ id: 'muf-p2p-hour', value: '10:00 UTC', readonly: true, ariaLabel: T.p2pBest }) })}
      <div class="s9-muf-p2p-action">${F.btn(T.p2pForecast, { variant: 'accent' })}</div>
    </div>
    <div class="s9-muf-p2p-result">
      <div class="s9-muf-p2p-reads">
        <span><i>距离</i><b class="s9-mono">${S.distanceKm.toLocaleString('en-US')}</b><em>km</em></span>
        <span><i>方位</i><b class="s9-mono">${S.bearingDeg}</b><em>°</em></span>
        <span><i>foF2</i><b class="s9-mono">${S.fof2.toFixed(1)}</b><em>MHz</em></span>
        <span><i>MUF</i><b class="s9-mono">${S.hours[10].muf.toFixed(1)}</b><em>MHz</em></span>
      </div>
      <p class="s9-muf-p2p-local">${escText(T.p2pLocal)}</p>
      <div class="s9-muf-p2p-bands" role="group" aria-label="10 个 HF 波段的可用性与可靠度">${p2pBands}</div>
    </div>
    <div class="s9-muf-matrix-foot">${F.note('结果为示意样本；真实值来自 /api/voacap。指定时刻后按路径中点日照修正，未指定时按最佳时段估算；接口不可用时只在结果区显示原文提示，参数与矩阵不受影响。')}</div>
  `, { className: 's9-muf-p2p', attrs: `aria-label="02 点对点传播预测" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 点对点传播预测 / POINT-TO-POINT', '按需 · /api/voacap') })}`;

  /* ---------- 03 核心概念 ---------- */
  const concept = (x) => `<article class="s9-muf-concept" data-tone="${x.tone}">
    <div class="s9-muf-concept-top">
      <span class="s9-muf-concept-no s9-mono">${escText(x.no)}</span>
      <span class="s9-muf-concept-en s9-mono">${escText(x.en)}</span>
    </div>
    <h3>${escText(x.term)}</h3>
    <p>${escText(x.text)}</p>
    ${x.no === '03' ? `<div class="s9-muf-owf" aria-hidden="true"><span class="s9-muf-owf-rail"><i style="--pct:85%"></i></span><span class="s9-muf-owf-axis s9-mono"><i>MUF 100%</i><i>OWF 85%</i></span></div>` : ''}
    <div class="s9-muf-concept-key s9-mono">${escText(x.key)}</div>
  </article>`;

  const concepts = `${F.panel('', '', `
    <div class="s9-muf-concept-grid">${S9.MUF_CONCEPTS.map(concept).join('')}</div>
    <div class="s9-muf-matrix-foot">${F.note('四条按 core 源顺序：MUF → LUF → OWF → VOACAP；摘录键只取原文里的词与数字，85% 刻度只表 OWF 与 MUF 的比例。')}</div>
  `, { className: 's9-muf-concepts', attrs: `aria-label="03 核心概念" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 核心概念 / CONCEPTS', `${c} 条 · 原文照录`) })}`;

  /* ---------- 04 波段建议 ---------- */
  const advice = (x) => `<li class="s9-muf-adv" data-tone="${x.tone}">
    <span class="s9-muf-adv-no s9-mono">${escText(x.no)}</span>
    <div class="s9-muf-adv-main">
      <span class="s9-muf-adv-cond">${escText(x.cond)}</span>
      <span class="s9-muf-adv-en s9-mono">${escText(x.en)}</span>
    </div>
    <div class="s9-muf-adv-bands">${x.bands.map(b => `<b class="s9-mono">${escText(b)}</b>`).join('')}</div>
    <p>${escText(x.text)}</p>
  </li>`;

  const advices = `${F.panel('', '', `
    <ol class="s9-muf-adv-list">${S9.MUF_ADVICE.map(advice).join('')}</ol>
    <div class="s9-muf-matrix-foot">${F.note('四条按 core 源顺序；条件、波段与建议句只摘原文。时段色标只做扫读，不表示本页预测结果。')}</div>
  `, { className: 's9-muf-advice', attrs: `aria-label="04 波段选择建议" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('04 波段选择建议 / BAND ADVICE', `${a} 条 · 条件 → 波段`) })}`;

  /* ---------- 05 页尾 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-muf-after-body">
      <div class="s9-muf-after-cell">
        <div class="s9-muf-after-head"><span class="s9-muf-after-no s9-mono">01</span><span class="s9-muf-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-muf-after-figure"><span class="s9-muf-after-num">3</span><span class="s9-muf-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /muf → 传播 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-muf-after-cell">
        <div class="s9-muf-after-head"><span class="s9-muf-after-no s9-mono">02</span><span class="s9-muf-after-flag s9-mono">静态登记</span></div>
        <h3>相关主题</h3>
        <div class="s9-muf-topics">${S9.MUF_RELATED.map(t => F.tag(t)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-muf-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-muf-after', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('05 页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['实时太阳活动获取中', '一行 12px 灰字：「正在获取实时太阳活动数据…」；矩阵参数照常可算', '不阻塞矩阵'],
    ['取不到实时太阳活动', '「未取到实时太阳活动数据：按手动填写的太阳黑子数计算（离线也能用）。」', '保持手动值'],
    ['地磁活跃 K ≥ 4', '追加金色警示句（K = 5）：高纬度与极光路径可能明显变差；模型未计入地磁扰动', '只提示，不改读数'],
    ['网格不足 4 位', '参数下方原文提示「请输入至少 4 位 Maidenhead 网格（如 OM89、IO91）。」；不画矩阵', 'role=status'],
    ['网格格式非法', '「网格格式无法识别，请检查大小写与位数。」；不画矩阵', '不补示例读数'],
    ['该时刻无可用波段', '「该时刻没有可用波段：路径全程处于夜间低谷或 D 层吸收太强。」', '推荐区空态'],
    ['选中格不可用', '结果块追加「该波段此刻不在可用窗口内（低于 LUF 或高于 MUF），可靠度为 0。」', '格内仍显示 0%'],
    ['点对点预测中', '按钮文案「预测中…」并禁用；矩阵不受影响', 'aria-busy'],
    ['点对点失败', '结果区「预测暂不可用，请确认已通过后端（dev-full / serve）访问。」', '不清空参数'],
    ['点对点网格不足', '按下预测即弹错误提示（与矩阵同一句），不发请求', 'push_error'],
  ];

  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('不') || n.includes('空') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('正在获取实时太阳活动数据…', { tone: 'info' })}
      ${F.alert('地磁活跃（K = 5）：高纬度与极光路径可能明显变差；本简化模型未计入地磁扰动，请谨慎参考。', { tone: 'warn' })}
      ${F.alert('预测暂不可用，请确认已通过后端（dev-full / serve）访问。', { tone: 'error' })}
      <div class="s9-muf-table-wrap" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('矩阵、曲线与推荐全部在本机计算；只有 /api/solar 与 /api/voacap 是网络路径。空态不补 0、不画示例读数。')}
    `, { className: 's9-muf-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 逐句原文`) })}`;

  /* ---------- 版式状态 ---------- */
  const wire = kind => `<div class="s9-muf-wire" data-layout="${kind}" aria-hidden="true"><span></span><span></span><span></span><span></span></div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-muf-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-muf-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-muf-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1100px', '页头左文右闸门尺；01 参数四列，矩阵与侧栏并排（1fr / 300px），曲线通栏；02 参数六列；03 概念 2×2；04 四条台账；05 两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '页头纵排，闸门尺整宽；01 矩阵与侧栏上下排，侧栏读数压成两列；02 参数三列；03 概念两列；04 台账仍单列。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排，闸门尺收成三段尺；01 参数 2×2，矩阵横滑（格仍 24×24），侧栏单列；02 参数单列、结果 2×2；03 单列；04 两行式；05 单列。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-muf-layouts-foot">${F.note('矩阵是 24 个时刻 × 10 波段的连续读数，窄屏只横滑、不折行；每格保持 24×24，避免旧页 390 下 19.3px 的点击目标。')}</div>
  `, { className: 's9-muf-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-muf-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('开窗矩阵'), `${bands} 波段 × 24 个 UTC 整点的可靠度 + 最佳时刻`, 'ham_web_core::voacap::heatmap', F.badge('本地计算', 'accent')],
          [F.mono('矩阵参数'), '本台网格 / 对方网格 / 月份 / 太阳黑子数', '页面信号 → heatmap(tx, rx, month, ssn)', F.badge('用户输入')],
          [F.mono('路径读数'), '距离 / 方位 / 路径中点地方时 / MUF / LUF', 'Heatmap::{distance_km, bearing_deg, local_hours, muf_hourly, luf_hourly}', F.badge('本地计算', 'accent')],
          [F.mono('选中格读数'), '频率 / MUF / LUF / 可靠度 / 地方时 / 跳数 / 单跳 / 仰角', 'HeatRow + hop_geometry(distance)', F.badge('本地计算', 'accent')],
          [F.mono('逐时曲线'), '24 点 MUF / LUF + 选中时刻标记', 'muf_hourly / luf_hourly', F.badge('本地计算', 'accent')],
          [F.mono('推荐前 4'), '该时刻可靠度前 4 的波段', 'rows[].cells[hour] 派生', F.badge('派生')],
          [F.mono('实时太阳活动'), 'SFI / SSN / A / K；K ≥ 4 追加地磁提示', 'GET /api/solar（HamQSL 快照）', F.badge('需后端 · 可降级', 'accent')],
          [F.mono('用实时数据更新 SSN'), '取到实时值时填入 SSN；用户手动改过就不再覆盖', 'SolarApi → ssn_from_sfi 兜底', F.badge('用户动作')],
          [F.mono('点对点预测'), '距离 / 方位 / foF2 / MUF / 地方时 / 昼夜因子 / 10 波段', 'GET /api/voacap?tx&rx&month&ssn&hour', F.badge('需后端 · 按需')],
          [F.mono('核心概念'), `${c} 条：术语 / 定义`, 'ham_web_core::muf::MUF_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('波段建议'), `${a} 条：条件 / 建议`, 'ham_web_core::muf::BAND_CHOICE', F.badge('静态数据', 'accent')],
          [F.mono('页尾自测'), '/muf → 传播，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可为空')],
          [F.mono('相关主题'), `${S9.MUF_RELATED.length} 条：传播与电离层 / 太阳活动 / 特殊传播`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${c} 概念 + ${a} 建议 = 8 条入索引`, 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'muf.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '网格不足 / 非法 / 无可用波段 / 太阳数据不可用 / 接口失败各有原文句', 'heatmap() → Option + 页面分支', F.badge('必须保持空态')],
          [F.mono('写入边界'), '不写 URL / 不落盘；仅 /api/solar 与按需 /api/voacap', '页面无存储写入', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('闸门尺、矩阵五档、选中环、推荐条与时段色标都是版式层：core 只有 10 个波段、24 个时刻的可靠度、4 条概念与 4 条建议；派生层不改写任何读数。')}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-muf-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-muf-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 开窗矩阵 → 02 点对点 → 03 概念 → 04 建议 → 05 页尾位置 → 状态 / 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.field · F.input · F.btn · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${bands} 波段 × 24 时刻 + 4 项点对点参数 + ${c} 概念 + ${a} 条建议；无搜索 / 筛选 / 收藏 / 导出 / 历史记录。`],
          ['相邻页面', '/propagation 传播与电离层；/solar 太阳活动；/special-prop 特殊传播；/bands 波段表。本页只做预测与速查。'],
          ['覆盖路由', '/muf · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-muf-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 预测台 + 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-muf-page">
    ${head}
    ${matrixPanel}
    ${p2p}
    ${concepts}
    ${advices}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
