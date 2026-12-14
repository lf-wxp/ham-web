/* S9 CONSOLE · s9/src/pages/pg_portable.js · 户外便携操作（/portable）页面级板
   功能基线：crates/app/src/pages/portable.rs
   + crates/app/src/pages/portable_lookup.rs（SOTA / POTA 编号查询）
   + crates/core/src/portable.rs::{PORTABLE_PROGRAMS（3 条 × 3 字段）, PORTABLE_TIPS（4 条）}
   + 路由外壳追加的「自测 3 题」（/portable → 操作）与「相关主题」3 条。
   版面：页头（身份 + 野外设台图）→ 4 项读数
        → 01 主要项目（A1–A3）→ 02 编号查询（查询台 + 结果形态 + 字段表）
        → 03 便携要点（B1–B4 + 装包带）→ 04 页尾
        → 状态 / 版式 / 契约 / 改版 / 族级。

   13 段原文（3 × 3 + 4）都是 core 的逐字快照；野外设台图、A/B 编号、
   场地 / 玩法摘词、查询结果示意与装包带只服务扫读。查询台是本页唯一的
   交互（SOTA / POTA 双模式、≥3 字符、后端请求、本地日志计数），
   板内输入只读、结果并列展示，不请求接口。真实口径与差异见
   docs/design/modern/s9-portable-page-redesign.md。 */

/* 主要项目：code / full / desc 逐字照录；field / play / key 是版式落点与摘词。 */
S9.POR_PROGRAMS = [
  {
    id: 'sota',
    no: 'A1',
    code: 'SOTA',
    en: 'SUMMITS ON THE AIR',
    tone: 'blue',
    glyph: 'summit',
    field: '山峰',
    play: '激活 + 追逐',
    key: '登顶设台 · 双方积分',
    full: 'Summits On The Air，山峰通联',
    desc: '在指定山峰登顶设台，激活者与追逐者均可积分。',
  },
  {
    id: 'pota',
    no: 'A2',
    code: 'POTA',
    en: 'PARKS ON THE AIR',
    tone: 'green',
    glyph: 'park',
    field: '公园',
    play: '更易参与',
    key: '公园设台 · 门槛更低',
    full: 'Parks On The Air，公园通联',
    desc: '在指定公园内设台，与 SOTA 类似但更易参与。',
  },
  {
    id: 'wwff',
    no: 'A3',
    code: 'WWFF',
    en: 'WORLD WIDE FLORA & FAUNA',
    tone: 'gold',
    glyph: 'reserve',
    field: '保护区',
    play: '国际版 POTA',
    key: '保护区 · 国际版 POTA',
    full: 'World Wide Flora & Fauna，全球动植物保护区',
    desc: '在保护区设台，国际版 POTA。',
  },
];

/* 便携要点：原句逐字照录；short / scene / key / chips 是摘词。 */
S9.POR_TIPS = [
  {
    id: 'light',
    no: 'B1',
    short: '轻装',
    en: 'LIGHT PACK',
    tone: 'gold',
    scene: '装备 · 重量',
    key: '电台 + 天线 + 电池',
    chips: ['便携电台', '便携天线', '电池（磷酸铁锂）'],
    text: '装备轻量化：便携电台 + 便携天线 + 电池（磷酸铁锂）。',
  },
  {
    id: 'bands',
    no: 'B2',
    short: '频段',
    en: 'BANDS',
    tone: 'blue',
    scene: '频率 · 模式',
    key: '20m/40m · SSB / CW',
    chips: ['20m', '40m', 'SSB', 'CW', 'FT8/FT4'],
    text: '常用频段：20m/40m SSB 或 CW，配合 FT8/FT4 快速积累通联。',
  },
  {
    id: 'spot',
    no: 'B3',
    short: '公告',
    en: 'SPOT',
    tone: 'accent',
    scene: '计划 · 追逐者',
    key: '提前发布激活计划',
    chips: ['提前发布', 'SOTAwatch 等', '让追逐者守候'],
    text: '提前发布激活计划（SOTAwatch 等），让追逐者守候。',
  },
  {
    id: 'safety',
    no: 'B4',
    short: '安全',
    en: 'SAFETY',
    tone: 'red',
    scene: '户外 · 风险',
    key: '防雷 · 防雨 · 电源 · 饮水',
    chips: ['防雷', '防雨', '充足电源', '饮水'],
    text: '户外注意安全：防雷、防雨、携带充足电源与饮水。',
  },
];

/* 查询台的两种编号：placeholder 与说明逐字来自界面词典。 */
S9.POR_MODES = [
  {
    id: 'sota',
    code: 'SOTA',
    name: '山峰',
    en: 'SUMMIT',
    tone: 'blue',
    placeholder: '如 G/SP-001',
    sample: 'G/SP-001',
    api: 'GET /api/sota?ref=G/SP-001',
  },
  {
    id: 'pota',
    code: 'POTA',
    name: '公园',
    en: 'PARK',
    tone: 'green',
    placeholder: '如 K-0001',
    sample: 'K-0001',
    api: 'GET /api/pota?ref=K-0001',
  },
];

/* SOTA 结果：7 个返回字段，显示为 4 行；数值是示意样本，不是业务读数。 */
S9.POR_SOTA_RESULT = {
  reference: 'G/SP-001',
  name: '示例山峰',
  region: 'G · 示例区',
  altitude: '1 000 m',
  points: '5',
  coord: '00.0000, 00.0000',
  local: '3',
  localField: 'my_sota_ref',
};

/* POTA 结果：6 个返回字段，显示为 4 行；数值是示意样本。 */
S9.POR_POTA_RESULT = {
  reference: 'K-0001',
  name: '示例公园',
  entity: '示例实体',
  grid: 'AA00aa',
  coord: '00.0000, 00.0000',
  local: '0',
  localField: 'my_pota_ref',
};

/* 查询状态：六种，前三种不产生结果，后三种是结果形态。 */
S9.POR_LOOKUP_STATES = [
  {
    no: '01',
    name: '初始',
    en: 'IDLE',
    tone: '',
    text: '输入框为空，按钮显示「查询」；下方不显示结果，也不补 0。',
  },
  {
    no: '02',
    name: '编号过短',
    en: 'TOO SHORT',
    tone: 'red',
    text: 'trim 后不足 3 个字符只弹提示「请输入编号，如 G/SP-001 或 K-0001」，不发请求。',
  },
  {
    no: '03',
    name: '查询中',
    en: 'LOADING',
    tone: 'gold',
    text: '按钮显示「查询中…」并锁定；旧结果先清空，避免把上一编号的卡留在屏上。',
  },
  {
    no: '04',
    name: 'SOTA 命中',
    en: 'SUMMIT HIT',
    tone: 'blue',
    text: '显示峰名、地区、海拔、积分、坐标，以及本地日志中同一编号的激活次数。',
  },
  {
    no: '05',
    name: 'POTA 命中',
    en: 'PARK HIT',
    tone: 'green',
    text: '显示公园名、实体、网格、坐标，以及本地日志中同一编号的激活次数。',
  },
  {
    no: '06',
    name: '失败',
    en: 'FAILED',
    tone: 'red',
    text: '只显示固定失败句；上方三块与页尾照常可用，不把整页画成不可用。',
  },
];

/* 查询字段对照：SOTA 7 字段 / POTA 6 字段，坐标两值一行显示。 */
S9.POR_LOOKUP_FIELDS = [
  { label: '编号', sota: 'reference', pota: 'reference', shown: '结果标题行（等宽）' },
  { label: '名称', sota: 'name', pota: 'name', shown: '标题行' },
  { label: '地区 / 实体', sota: 'region', pota: 'entity', shown: '标题行次要文字' },
  { label: '海拔 / 网格', sota: 'altitude_m', pota: 'grid', shown: '读数行' },
  { label: '积分', sota: 'points', pota: '—', shown: 'SOTA 读数行；POTA 不显示' },
  { label: '坐标', sota: 'latitude · longitude', pota: 'latitude · longitude', shown: '读数行（4 位小数）' },
  { label: '本地激活', sota: 'logbook · my_sota_ref', pota: 'logbook · my_pota_ref', shown: '结果底部（不区分大小写）' },
];

/* 装包带：只从 B1 / B4 的原句里摘物，不新增建议。 */
S9.POR_PACK = [
  { name: '便携电台', tone: 'gold', glyph: 'radio' },
  { name: '便携天线', tone: 'blue', glyph: 'antenna' },
  { name: '电池', tone: 'gold', glyph: 'battery' },
  { name: '充足电源', tone: 'gold', glyph: 'power' },
  { name: '防雨', tone: 'blue', glyph: 'rain' },
  { name: '饮水', tone: 'green', glyph: 'water' },
];

/* core::related::RELATED['/portable'] 的三条目标（顺序即外壳展示顺序）。 */
S9.POR_RELATED = [
  { name: '应急通信', route: '/emcomm' },
  { name: 'QRP 低功率', route: '/qrp' },
  { name: '天线型式', route: '/antennas' },
];

/* 野外设台图的 4 枚标记：A 是项目，L 是查询台；坐标按 380 × 240 的视图。 */
S9.POR_PINS = [
  { p: 'A1', tone: 'blue', x: 32, y: 50, label: 'SOTA · 山峰' },
  { p: 'A2', tone: 'green', x: 68, y: 68, label: 'POTA · 公园' },
  { p: 'A3', tone: 'gold', x: 86, y: 68, label: 'WWFF · 保护区' },
  { p: 'L', tone: 'accent', x: 56, y: 76, label: '查询台 · 编号' },
];

S9.POR_COUNT = {
  programs: S9.POR_PROGRAMS.length,
  tips: S9.POR_TIPS.length,
  strings: S9.POR_PROGRAMS.length * 3 + S9.POR_TIPS.length,
  unique: new Set([
    ...S9.POR_PROGRAMS.flatMap(p => [p.code, p.full, p.desc]),
    ...S9.POR_TIPS.map(t => t.text),
  ]).size,
  modes: S9.POR_MODES.length,
  search: S9.POR_PROGRAMS.length + S9.POR_TIPS.length,
  quiz: 3,
  related: S9.POR_RELATED.length,
  i18n: 10,
  sotaFields: 7,
  potaFields: 6,
  pins: S9.POR_PINS.length,
  pack: S9.POR_PACK.length,
};

S9.POR_TEXT = {
  kicker: 'OPERATING / PORTABLE',
  title: '户外便携操作',
  en: 'PORTABLE OPERATION',
  sub: 'SOTA 山顶 · POTA 公园 · WWFF 世界动植物',
  programs: '01 主要项目 / PROGRAMMES',
  lookup: '02 SOTA / POTA 编号查询',
  tips: '03 便携要点 / PORTABLE NOTES',
  after: '04 页尾 / AFTER',
};

/* ---------- 场地字形：只画场地类型，不标海拔或积分 ---------- */
S9.porGlyph = (kind) => {
  const open = '<svg class="s9-por-glyph" viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    summit: '<path d="M2 17l7-11 4 6 2-3 7 8z"/><path d="M7 11l2-3 2 3"/><path d="M2 17h20"/>',
    park: '<path d="M12 3v14"/><path d="M12 6l-5 5h10z"/><path d="M12 10l-6 6h12z"/><path d="M5 19h14"/>',
    reserve: '<path d="M4 17c3-1 5-4 8-4s5 3 8 4"/><path d="M12 13V7"/><path d="M12 9c-2 0-3-1-3-3 2 0 3 1 3 3z"/><path d="M12 11c2 0 3-1 3-3-2 0-3 1-3 3z"/>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

/* ---------- 装包字形：只画物件，不标型号与容量 ---------- */
S9.porPackGlyph = (kind) => {
  const open = '<svg class="s9-por-pack-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    radio: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M7 7V4M9 4h6"/><circle cx="8" cy="13" r="2"/><path d="M14 12h4M14 15h4"/>',
    antenna: '<path d="M12 3v14"/><path d="M6 8l6-5 6 5"/><path d="M8 20h8"/>',
    battery: '<rect x="4" y="7" width="16" height="10" rx="1.5"/><path d="M20 10h2v4h-2M7 5v2M17 5v2"/>',
    power: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
    rain: '<path d="M6 11a4 4 0 1 1 1-7 5 5 0 0 1 9 1 3 3 0 0 1 1 6z"/><path d="M8 16l-1 3M12 16l-1 3M16 16l-1 3"/>',
    water: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

/* ---------- 野外设台图 ---------- */
S9.porPin = (p) => `<span class="s9-por-pin" data-tone="${p.tone}" style="--por-x:${p.x}%;--por-y:${p.y}%" aria-hidden="true"><b class="s9-mono">${p.p}</b></span>`;

S9.porMap = () => `<div class="s9-por-map" role="group" aria-label="野外设台示意：A1 SOTA 山峰、A2 POTA 公园、A3 WWFF 保护区三个设台场地，L 是编号查询台">
  <div class="s9-por-map-head"><span>野外设台图 / FIELD MAP</span><span class="s9-mono">A1–A3 · L</span></div>
  <div class="s9-por-map-body">
    <svg class="s9-por-scene" viewBox="0 0 380 240" fill="none" aria-hidden="true" focusable="false">
      <circle class="s9-por-scene-sun" cx="312" cy="38" r="18"/>
      <path class="s9-por-scene-ridge-back" d="M2 186l58-70 34 30 46-66 38 54 44-42 34 40 50-38 74 62"/>
      <path class="s9-por-scene-ridge" d="M2 196l58-72 34 32 46-68 40 58 42-44 36 42 48-40 74 64"/>
      <path class="s9-por-scene-ground" d="M2 196h376v40H2z"/>
      <path class="s9-por-scene-trail" d="M18 224c26-6 38-18 54-30s28-26 40-32 22-6 32-18"/>
      <path class="s9-por-scene-tree" d="M246 164v20M234 176l12-8 12 8M238 168l8-6 8 6"/>
      <path class="s9-por-scene-tree" d="M266 170v18M256 180l10-7 10 7"/>
      <path class="s9-por-scene-tree" d="M286 162v22M273 176l13-8 13 8M277 168l9-6 9 6"/>
      <path class="s9-por-scene-reserve" d="M312 178v22M306 178h12M316 186h10M321 182v18M326 186h10"/>
      <path class="s9-por-scene-tent" d="M144 194l22-30 22 30z"/>
      <path class="s9-por-scene-tent-door" d="M166 194l-7-12 7-8 7 8z"/>
      <path class="s9-por-scene-table" d="M190 202h34M196 202v-8M218 202v-8"/>
      <rect class="s9-por-scene-radio" x="198" y="186" width="20" height="12" rx="2"/>
      <path class="s9-por-scene-radio-face" d="M202 190h5M211 190h3M202 194h12"/>
      <path class="s9-por-scene-mast" d="M230 190V132"/>
      <path class="s9-por-scene-wire" d="M230 136l-18 10M230 144l18 9M230 152l-14 8"/>
      <circle class="s9-por-scene-tip" cx="230" cy="130" r="3"/>
      <path class="s9-por-scene-feed" d="M230 186v-20l-6-6"/>
      <rect class="s9-por-scene-battery" x="184" y="196" width="12" height="8" rx="1"/>
      <path class="s9-por-scene-power" d="M196 200h2"/>
      <path class="s9-por-scene-flower" d="M330 190v8M330 192l-3-3M330 194l3-3"/>
    </svg>
    ${S9.POR_PINS.map(S9.porPin).join('')}
  </div>
  <div class="s9-por-legend" role="list" aria-label="三个项目与查询台的落点">
    ${S9.POR_PROGRAMS.map(p => `<span class="s9-por-legend-cell" data-tone="${p.tone}" role="listitem"><b class="s9-mono">${p.no}</b>${escText(p.code)}</span>`).join('')}
    <span class="s9-por-legend-cell" data-tone="accent" role="listitem"><b class="s9-mono">L</b>编号查询</span>
  </div>
  <p class="s9-por-map-note">只画设台场地与查询台位置：A1 山峰、A2 公园、A3 保护区，L 是 02 的查询台。不标海拔、积分、频点、机型或真实坐标。</p>
</div>`;

/* ---------- 读数格 ---------- */

/* ---------- 01 项目卡 ---------- */
S9.porProgram = (p) => `<article class="s9-por-program" data-tone="${p.tone}" id="por-program-${p.id}">
  <div class="s9-por-program-head">
    <span class="s9-por-program-no s9-mono" aria-hidden="true">${p.no}</span>
    ${S9.porGlyph(p.glyph)}
    <span class="s9-por-program-en s9-mono">${escText(p.en)}</span>
  </div>
  <div class="s9-por-program-title">
    <h4 class="s9-mono">${escText(p.code)}</h4>
    <span class="s9-por-program-field">${escText(p.field)}</span>
  </div>
  <p class="s9-por-program-full">${escText(p.full)}</p>
  <p class="s9-por-program-desc">${escText(p.desc)}</p>
  <div class="s9-por-program-foot">
    <span class="s9-por-program-key">${escText(p.key)}</span>
    <span class="s9-por-program-play">${escText(p.play)}</span>
  </div>
</article>`;

/* ---------- 02 查询台 ---------- */
S9.porConsole = () => {
  const mode = S9.POR_MODES[0];
  return `<div class="s9-por-console" role="group" aria-label="SOTA / POTA 编号查询台：模式、编号输入与查询按钮，板内只读示意">
    <div class="s9-por-console-head">
      <span class="s9-por-console-title s9-mono">FIELD LOOKUP / 编号查询台</span>
      <span class="s9-por-lamp s9-mono" data-tone="green">READY · API</span>
    </div>
    <div class="s9-por-console-body">
      <div class="s9-por-modes" role="group" aria-label="查询类型（板内只读）">
        <span class="s9-por-mode" data-tone="blue" data-on="1"><b class="s9-mono">SOTA</b>山峰</span>
        <span class="s9-por-mode" data-tone="green"><b class="s9-mono">POTA</b>公园</span>
      </div>
      <div class="s9-por-field">
        <label class="s9-por-field-label" for="por-ref">编号<span class="s9-mono">REFERENCE</span></label>
        <div class="s9-por-field-control">
          ${F.input({
            id: 'por-ref',
            value: mode.sample,
            placeholder: mode.placeholder,
            ariaLabel: 'SOTA 或 POTA 编号（板内只读示意）',
            readonly: true,
            extra: 'autocomplete="off" spellcheck="false"',
            className: 's9-por-input s9-mono',
          })}
          <span class="s9-por-field-hint s9-mono">${escText(mode.placeholder)}</span>
        </div>
      </div>
      ${F.btn('查询', { variant: 'accent', noArrow: true, extra: 'type="button" aria-describedby="por-demo-note"' })}
    </div>
    <div class="s9-por-console-foot">
      <span>≥ 3 字符 · 自动转大写 · 输入只读</span>
      <span class="s9-mono">${escText(mode.api)}</span>
    </div>
    <p class="s9-por-console-demo" id="por-demo-note">板内为静态样本：输入框只读，四种结果形态并列展示；产品一次只显示一张结果卡，并按真实接口返回。</p>
  </div>`;
};

/* 结果卡：kind = sota / pota / failed / idle */
S9.porResult = (kind) => {
  if (kind === 'failed') {
    return `<article class="s9-por-result s9-por-result--failed" data-tone="red" id="por-result-failed">
      <div class="s9-por-result-head">
        <span class="s9-por-result-tag s9-mono" data-tone="red">FAILED</span>
        <span class="s9-por-result-kind s9-mono">/api/sota · /api/pota</span>
      </div>
      <h4 class="s9-por-result-title">查询失败</h4>
      <p class="s9-por-result-fail">查询失败：编号不存在，或请确认已通过后端（dev-full / serve）访问。</p>
      <p class="s9-por-result-src">只在结果区报一句；01 / 03 / 页尾照常可用。不重试、不缓存、不补假条目。</p>
    </article>`;
  }
  if (kind === 'idle') {
    return `<article class="s9-por-result s9-por-result--idle" id="por-result-idle">
      <div class="s9-por-result-head">
        <span class="s9-por-result-tag s9-mono">IDLE</span>
        <span class="s9-por-result-kind s9-mono">NO RESULT</span>
      </div>
      <h4 class="s9-por-result-title">还没有查询</h4>
      <p class="s9-por-result-fail">输入编号后点「查询」；查询前结果区为空，不预置读数，也不补 0。</p>
      <p class="s9-por-result-src">编号示例：SOTA G/SP-001 · POTA K-0001。输入先 trim，再转大写。</p>
    </article>`;
  }
  const isSota = kind === 'sota';
  const r = isSota ? S9.POR_SOTA_RESULT : S9.POR_POTA_RESULT;
  return `<article class="s9-por-result" data-tone="${isSota ? 'blue' : 'green'}" id="por-result-${kind}">
    <div class="s9-por-result-head">
      <span class="s9-por-result-tag s9-mono" data-tone="${isSota ? 'blue' : 'green'}">${isSota ? 'SOTA · HIT' : 'POTA · HIT'}</span>
      <span class="s9-por-result-kind s9-mono">${isSota ? 'SUMMIT' : 'PARK'}</span>
    </div>
    <div class="s9-por-result-title-row">
      <span class="s9-por-result-ref s9-mono">${r.reference}</span>
      <h4 class="s9-por-result-title">${escText(r.name)}</h4>
      <span class="s9-por-result-region">${escText(isSota ? r.region : r.entity)}</span>
    </div>
    <div class="s9-por-result-readout" role="list" aria-label="${isSota ? 'SOTA 山峰结果读数' : 'POTA 公园结果读数'}">
      ${isSota
        ? `<span role="listitem"><i>海拔</i><b class="s9-mono">${r.altitude}</b></span>
           <span role="listitem"><i>积分</i><b class="s9-mono">${r.points}</b></span>
           <span role="listitem"><i>坐标</i><b class="s9-mono">${r.coord}</b></span>`
        : `<span role="listitem"><i>网格</i><b class="s9-mono">${r.grid}</b></span>
           <span role="listitem"><i>坐标</i><b class="s9-mono">${r.coord}</b></span>`}
    </div>
    <div class="s9-por-result-local">
      <span>本地日志已激活</span>
      <b class="s9-mono">${r.local}</b>
      <span>次</span>
      <span class="s9-por-result-field s9-mono">${r.localField}</span>
    </div>
    <p class="s9-por-result-src">示意样本 · 非业务读数；字段顺序照 ${isSota ? 'SummitInfo' : 'ParkInfo'}，真实值来自 ${isSota ? '/api/sota' : '/api/pota'}。</p>
  </article>`;
};

/* ---------- 03 便携卡 ---------- */
S9.porTip = (t) => {
  const [when, at] = t.scene.split(' · ');
  return `<article class="s9-por-tip" data-tone="${t.tone}" id="por-tip-${t.id}">
  <div class="s9-por-tip-head">
    <span class="s9-por-tip-no s9-mono" aria-hidden="true">${t.no}</span>
    <span class="s9-por-tip-short">${escText(t.short)}</span>
    <span class="s9-por-tip-en s9-mono">${escText(t.en)}</span>
  </div>
  <p class="s9-por-tip-scene"><span class="s9-mono">${escText(when)}</span>${escText(at)}</p>
  <p class="s9-por-tip-key">${escText(t.key)}</p>
  <div class="s9-por-tip-chips">${t.chips.map(c => `<span>${escText(c)}</span>`).join('')}</div>
  <p class="s9-por-tip-text">${escText(t.text)}</p>
</article>`;
};

/* ---------- 页面板 ---------- */
S9.B.pg_portable = () => {
  const C = S9.POR_COUNT;
  const contract = S9.routeDataContract('/portable', 'operating');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-por-head" ${S9.attrI(1)}>
    <div class="s9-por-head-main">
      <span class="s9-por-kicker s9-mono">${S9.POR_TEXT.kicker}</span>
      <div class="s9-por-title-row">
        <h2 class="s9-h s9-por-title">${S9.POR_TEXT.title}</h2>
        <span class="s9-por-title-en s9-mono">${S9.POR_TEXT.en}</span>
        <span class="s9-por-count s9-mono">${C.programs} 个项目 · ${C.tips} 条要点 · ${C.modes} 种编号 · ${C.strings} 段原文</span>
      </div>
      <p class="s9-por-sub">${escText(S9.POR_TEXT.sub)}</p>
      <p class="s9-por-intro">把电台背到山脚：三个项目决定你在哪里设台（山顶、公园、保护区），编号查询把山峰或公园对成名、坐标与积分，四条便携要点管装包、频段、公告与安全。本页只做设台与查询速查；地图属于 /portable-map，日志录入属于 /log，传播预测属于 /muf。</p>
      <div class="s9-por-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-por-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">A</b>认三个项目</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">B</b>查一个编号</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">C</b>记四条要点</span>
      </div>
      <div class="s9-por-tags">${F.tag('STATIC · 编译期')}${F.tag('API · SOTA / POTA')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <p class="s9-por-bound"><span class="s9-mono">SCOPE</span>本页不写日志、不画地图、不测传播、不存查询结果；编号查询需后端，失败只报一句。</p>
    </div>
    <div class="s9-por-head-side">${S9.porMap()}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-por-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('por', C.programs, '项', '主要项目', 'SOTA / POTA / WWFF', 'blue')}
    ${F.readoutCard('por', C.tips, '条', '便携要点', '轻装 / 频段 / 公告 / 安全', 'gold')}
    ${F.readoutCard('por', C.modes, '种', '编号查询', 'SOTA 山峰 / POTA 公园 · 需后端', 'green')}
    ${F.readoutCard('por', C.strings, '段', '原文', '3 × 3 + 4', 'violet')}
  </div>`;

  /* ---------- 01 主要项目 ---------- */
  const programs = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="por-programs-h">主要项目：SOTA、POTA、WWFF 三个设台场地</h3>
    <p class="s9-por-intro-p">三个项目就是三种设台场地：SOTA 在山峰，POTA 在公园，WWFF 在保护区。A1–A3 与页头设台图上的标记一一对应；场地、玩法与关键行只从全称和说明里摘词，项目的能力边界仍以三条原文为准。</p>
    <div class="s9-por-programs">${S9.POR_PROGRAMS.map(S9.porProgram).join('')}</div>
    <div class="s9-por-foot">${F.note('3 条项目的项目名、全称与说明逐字照录 ham_web_core::portable::PORTABLE_PROGRAMS；场地（山峰 / 公园 / 保护区）、玩法（激活 + 追逐 / 更易参与 / 国际版 POTA）与关键行是呈现派生，不新增规则、积分表或编号段位。')}</div>
  `, { className: 's9-por-programs-panel', attrs: `aria-labelledby="por-programs-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.POR_TEXT.programs, `${C.programs} 项 · A1–A3 · 原文照录`) })}`;

  /* ---------- 02 编号查询 ---------- */
  const lookup = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="por-lookup-h">编号查询：SOTA 山峰与 POTA 公园两种模式、输入、查询与结果</h3>
    <p class="s9-por-intro-p">编号查询是这一页唯一的交互：先选 SOTA 山峰或 POTA 公园，再输入编号（trim 后至少 3 个字符，自动转大写），点「查询」后向下请求公开接口。SOTA 返回峰名、地区、海拔、积分与坐标；POTA 返回公园名、实体、网格与坐标；两种结果都会对照本地日志，数出同一编号的激活次数。失败只报一句，上方三块与页尾照常可用。</p>
    <p class="s9-por-console-brief">输入 SOTA 山峰编号（如 G/SP-001）或 POTA 公园编号（如 K-0001），查询名称、积分 / 位置与网格，并对照本地日志统计激活次数。</p>
    ${S9.porConsole()}
    <div class="s9-por-results-head">
      <span>结果形态 / RESULT FORMS</span>
      <span class="s9-mono">一次只显示一张 · 板内并列</span>
    </div>
    <div class="s9-por-results">
      ${S9.porResult('sota')}
      ${S9.porResult('pota')}
      ${S9.porResult('failed')}
      ${S9.porResult('idle')}
    </div>
    <p class="s9-por-source">数据来自 SOTA（api2.sota.org.uk）与 POTA（api.pota.app）公开接口；在通联日志「更多字段」里可填写「我的 SOTA 山峰 / 我的 POTA 公园」。</p>
    <div class="s9-por-fields-wrap" tabindex="0" role="region" aria-label="查询结果字段表（可横向滚动）">
      ${F.table(['字段', 'SOTA 山峰', 'POTA 公园', '页面上怎么显示'], S9.POR_LOOKUP_FIELDS.map(f => [
        F.mono(f.label),
        F.mono(f.sota),
        F.mono(f.pota),
        f.shown,
      ]), { density: 'compact' })}
    </div>
    <div class="s9-por-foot">${F.note(`SOTA 返回 ${C.sotaFields} 个字段（reference / name / region / altitude_m / points / latitude / longitude），POTA 返回 ${C.potaFields} 个字段（reference / name / entity / grid / latitude / longitude）；坐标两值显示为一行。结果卡里的名称、海拔、积分、网格与坐标都是示意样本，不写真实业务读数。`)}</div>
  `, { className: 's9-por-lookup-panel', attrs: `aria-labelledby="por-lookup-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.POR_TEXT.lookup, 'REFERENCE LOOKUP · 1 个查询台 · 2 种编号 · 需后端') })}`;

  /* ---------- 03 便携要点 ---------- */
  const tips = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="por-tips-h">便携要点：轻装、频段、公告与安全</h3>
    <p class="s9-por-intro-p">四条便携要点覆盖装包、频段、计划与安全：装备按「电台 + 天线 + 电池」轻量化，常用频段 20m/40m 配 SSB / CW 与 FT8/FT4，出发前把激活计划发到 SOTAwatch 等渠道，户外先防雷防雨、带足电源与饮水。短名、场合、关键行与 chips 只做摘词，做法仍是每条原句。</p>
    <div class="s9-por-tips">${S9.POR_TIPS.map(S9.porTip).join('')}</div>
    <div class="s9-por-pack-wrap">
      <div class="s9-por-pack-head"><span>装包带 / PACK STRIP</span><span class="s9-mono">B1 + B4 摘物 · 呈现派生</span></div>
      <div class="s9-por-pack" role="list" aria-label="从第 1、4 条便携要点摘出的装包物件">
        ${S9.POR_PACK.map(p => `<span class="s9-por-pack-item" data-tone="${p.tone}" role="listitem">${S9.porPackGlyph(p.glyph)}${escText(p.name)}</span>`).join('')}
      </div>
      <p class="s9-por-pack-note">只把 B1「便携电台 + 便携天线 + 电池」与 B4「充足电源与饮水」「防雨」摘成物件；没有新增器材、容量、型号或重量。</p>
    </div>
    <div class="s9-por-foot">${F.note('4 条便携要点逐字照录 ham_web_core::portable::PORTABLE_TIPS；短名（轻装 / 频段 / 公告 / 安全）、场合标签、关键行与 chips 是摘词，不改写原句。本页不给频点、功率、装备型号或路线建议。')}</div>
  `, { className: 's9-por-tips-panel', attrs: `aria-labelledby="por-tips-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.POR_TEXT.tips, `${C.tips} 条 · B1–B4 · 原文照录`) })}`;

  /* ---------- 04 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="por-after-h">页尾：自测三题、相关主题三条与溯源缺席</h3>
    <div class="s9-por-after-body">
      <div class="s9-por-after-cell">
        <div class="s9-por-after-head"><span class="s9-por-after-no s9-mono">01</span><span class="s9-por-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-por-after-figure"><span class="s9-por-after-num s9-mono">${C.quiz}</span><span class="s9-por-after-unit s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">按 /portable → 操作 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-por-after-cell">
        <div class="s9-por-after-head"><span class="s9-por-after-no s9-mono">02</span><span class="s9-por-after-flag s9-mono">静态登记</span></div>
        <div class="s9-por-after-figure"><span class="s9-por-after-num s9-mono">${C.related}</span><span class="s9-por-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <div class="s9-por-after-topics">${S9.POR_RELATED.map(t => F.tag(t.name)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
      <div class="s9-por-after-cell">
        <div class="s9-por-after-head"><span class="s9-por-after-no s9-mono">03</span><span class="s9-por-after-flag s9-mono">未挂载</span></div>
        <div class="s9-por-after-figure"><span class="s9-por-after-num s9-mono">—</span><span class="s9-por-after-unit s9-mono">无</span></div>
        <h4>溯源</h4>
        <p class="s9-note">PortablePage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>
      </div>
    </div>
    <div class="s9-por-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-por-after', attrs: `aria-labelledby="por-after-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.POR_TEXT.after, '路由外壳 · 行为不变') })}`;

  /* ---------- 状态与空态 ---------- */
  const stateRail = `<div class="s9-por-rail" role="list" aria-label="编号查询的六种状态">
    ${S9.POR_LOOKUP_STATES.map(s => `<div class="s9-por-rail-cell" data-tone="${s.tone}" role="listitem">
      <div class="s9-por-rail-head"><span class="s9-mono">${s.no}</span><b>${escText(s.name)}</b><span class="s9-mono">${s.en}</span></div>
      <p>${escText(s.text)}</p>
    </div>`).join('')}
  </div>`;
  const states = [
    ['3 个项目', '3 张项目卡：编号 / 全称 / 说明 / 场地 / 玩法', '原文照录'],
    ['4 条要点', '4 张要点卡：短名 / 场合 / 关键行 / chips / 原句', '原文照录'],
    ['13 段原文', '3 × 3 + 4，全部上页', '原文照录'],
    ['编号查询 · 初始', '输入框空，结果区不显示，不补 0', '本地状态'],
    ['编号查询 · 过短', 'trim 后 < 3 字符：弹提示，不发请求', '本地校验'],
    ['编号查询 · 查询中', '按钮「查询中…」并锁定，旧结果先清空', '本地状态'],
    ['编号查询 · 命中', 'SOTA 7 字段 / POTA 6 字段 + 本地激活次数', '远端数据'],
    ['编号查询 · 失败', '固定失败句，页面其余内容保留', '降级文案'],
    ['本地日志为 0', '照实显示 0 次，不补示例次数', '日志派生'],
    ['后端缺失', '查询失败；项目与要点仍可用', '必须保持'],
    ['页尾自测', '/portable → 操作，A 类题库 3 题；可为空', '本地题库'],
    ['相关主题', '3 条，静态登记', '静态数据'],
    ['溯源', 'PortablePage 未挂 ProvenanceNote', '缺席'],
    ['站内搜索', '7 条：3 项目 + 4 要点', '外壳能力'],
    ['译文缺失', '10 段有 en / es；SOTA / POTA / WWFF 按原文', '译文层'],
    ['窄屏', '单列重排，设台图按容器缩放，不横向溢出', '版式状态'],
  ];
  const stateRows = states.map(([k, v, n]) => [
    F.mono(k),
    v,
    F.badge(n, n.includes('派生') || n.includes('译文') || n.includes('版式') || n.includes('缺席') ? '' : 'accent'),
  ]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('查询是唯一的远端块：初始无结果、输入过短只提示、查询中锁定按钮、失败只报一句。3 个项目与 4 条要点是编译期常量，恒非空；本地日志 0 次照实显示。', { tone: 'info' })}
      ${stateRail}
      <div class="s9-por-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自查询与页尾外壳：项目 / 要点恒非空；查询失败不隐藏上方内容；题库无候选时自测整块不出现。页面主体不补 0、不补示例读数。')}
    `, { className: 's9-por-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 查询六态 + 页尾可空`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-por-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-por-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-por-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 380px 野外设台图；4 项读数一行；01 项目 3 列；02 查询台整宽 + 结果 2×2；03 要点 2×2 + 装包带一行；04 三格页尾。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，设台图整宽且 ≤ 460px；4 项读数一行；01 项目 3 列（≤ 900 单列）；02 结果 2×2；03 要点 2×2；04 三格（≤ 900 单列）。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2；设台图图例 2×2；01 / 02 / 03 单列；查询台纵向堆叠；04 单列；长句换行不截断。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构与 13 段原文；设台图与标记按容器缩放，图例 2×2，页面无横向滚动。')}
    </div>
    <div class="s9-por-layouts-foot">${F.note('查询台在窄屏把模式、输入与按钮纵向堆叠；结果卡单列；字段表放进可横向滚动的容器，不压缩列宽。页面没有加载 / 错误 / 空态之外的版式分支。')}</div>
  `, { className: 's9-por-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-por-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 注册表标题「SOTA 山顶 / POTA 公园」/ 页面 H1「户外便携操作」/ 副标题 / 图标 mountain / 签名 read', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('主要项目'), `${C.programs} 条 × 3 字段：项目 / 全称 / 说明（逐字）`, 'ham_web_core::portable::PORTABLE_PROGRAMS', F.badge('静态数据', 'accent')],
          [F.mono('便携要点'), `${C.tips} 条（逐字）`, 'ham_web_core::portable::PORTABLE_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('编号查询'), 'SOTA / POTA 两模式；trim + 大写；≥ 3 字符；按钮「查询 / 查询中…」', 'pages/portable_lookup.rs · data::fetch_external_json', F.badge('本地交互', 'accent')],
          [F.mono('SOTA 字段'), `${C.sotaFields} 个：reference / name / region / altitude_m / points / latitude / longitude`, 'GET /api/sota?ref=', F.badge('需后端')],
          [F.mono('POTA 字段'), `${C.potaFields} 个：reference / name / entity / grid / latitude / longitude`, 'GET /api/pota?ref=', F.badge('需后端')],
          [F.mono('本地激活次数'), '按 my_sota_ref / my_pota_ref 不区分大小写匹配 logbook', 'use_log_store() · 只读', F.badge('本地日志')],
          [F.mono('失败文案'), '「查询失败：编号不存在，或请确认已通过后端（dev-full / serve）访问。」', 'radio.lookup-failed-the-reference', F.badge('降级', '')],
          [F.mono('输入过短'), '「请输入编号，如 G/SP-001 或 K-0001」', 'common.enter-a-reference-e · push_error', F.badge('本地校验')],
          [F.mono('页面头计数'), `${C.programs} 项 · ${C.tips} 条 · ${C.modes} 种 · ${C.strings} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('野外设台图'), `山峰 / 公园 / 保护区 + 电台桌 + 天线 + ${C.pins} 枚标记`, '按 3 条项目与 1 个查询台画位置；示意样本', F.badge('示意样本')],
          [F.mono('装包带'), `${C.pack} 件：电台 / 天线 / 电池 / 电源 / 防雨 / 饮水`, '从 B1、B4 原句摘物；不新增器材', F.badge('呈现派生')],
          [F.mono('页尾自测'), '/portable → 操作，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), `${C.related} 条：应急通信 · QRP 低功率 · 天线型式`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条：3 项目 + 4 要点`, 'core::search::triples / tips', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.i18n} 段：portable.json 10 键`, 'data/knowledge-i18n/{en,es}', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空；查询初始无结果、失败只报一句；日志 0 次照实显示', 'crates/core 常量 + 页面状态', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不缓存查询；只读 logbook', '页面只读', F.badge('只读')],
          [F.mono('未渲染常量'), 'PORTABLE_MAP / LOG / MUF / POWER / ANTENNAS 的读数在本页未引入', 'portable_map.rs · log · muf.rs · power.rs · antennas.rs', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = ${C.programs} × 3 + ${C.tips} = ${C.strings}；${C.unique} 个唯一字符串；站内搜索 ${C.search} 条 = ${C.programs} + ${C.tips}。野外设台图、A/B 编号、场地 / 玩法摘词、结果示意与装包带都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；区块标题的英文小标（PROGRAMMES / REFERENCE LOOKUP / PORTABLE NOTES）是设计标注，不是产品译文。')}
  `, { className: 's9-por-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 主要项目表第一行', '页头身份 + **野外设台图** + 4 项读数 + 三步读法'],
    ['结构', '主要项目 / 编号查询 / 便携要点三块平铺', '**01 项目 → 02 查询 → 03 要点 → 04 页尾**'],
    ['编号', '三块无编号、视觉等权', '01 / 02 / 03 / 04 与正文顺序一致'],
    ['项目', '3 行表格，只有项目 / 全称 / 说明', '**3 张项目卡**：A1–A3 / 字形 / 场地 / 玩法 / 关键行'],
    ['查询', '一行模式 + 输入 + 按钮，没有结果样式', '**查询台 + 4 张结果形态 + 字段表 + 六态轨**；SOTA 7 字段 / POTA 6 字段'],
    ['要点', '4 条无序列表', '**4 张要点卡** + 从 B1 / B4 摘出的装包带'],
    ['页尾', '自测 + 相关主题，与正文视觉等权', '位置与行为不变，收进「04 页尾」并补「溯源未挂载」'],
    ['手机', '表格 `min-w-[640px]` 横向滚动', '单列卡片；设台图按容器缩放，**无横向滚动**'],
    ['视觉', '通用知识页定义列表 + 表格', '野外设台语言：山脊、帐篷、天线、公园与保护区；全部带「示意」口径'],
    ['能力', '3 项目 + 4 要点 + 1 个查询', '**一条不多**：无新地图 / 新日志 / 新存档 / 新题库 / 额外请求'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-por-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-portable-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-por-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-por-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 设台图 + 读法）→ 4 项读数 → 01 项目 → 02 查询 → 03 要点 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note · F.btn · F.input'],
          ['差异清单', `本页 = ${C.programs} 条 × 3 字段 + ${C.tips} 条要点 + 1 个 SOTA / POTA 编号查询 + ${C.pins} 枚设台图标记；无地图、无日志录入、无传播预测、无收藏 / 导出 / 存档。`],
          ['相邻页面', '/portable-map SOTA / POTA 地图；/qrp QRP 低功率；/emcomm 应急通信；/antennas 天线型式；/log 通联日志；/muf 传播预测。'],
          ['覆盖路由', '/portable · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-por-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · OPERATING', 'operating 族 · 静态速查 + 单点查询') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-por-page">
    ${head}
    ${readout}
    ${programs}
    ${lookup}
    ${tips}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
