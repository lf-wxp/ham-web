/* S9 CONSOLE · s9/src/pages/pg_dx_spots.js · DX 实时热点（/dx-spots）页面级板
   功能基线：crates/app/src/pages/dx_spots.rs + crates/core/src/dx_watch.rs
   + crates/server/src/spots.rs（GET /api/spots，DXWatch r=50，缓存 60s）
   + components/{spot_heading,six_meter_summary}.rs。
   版面：页头（身份 + 11 刻线波段尺）→ 4 项读数
        → 01 筛选与提醒台（波段 / 模式 / 日志 / 提醒 / 6 m 条件块）
        → 02 实时热点流（≤50 行三段 spot + 状态栏）
        → 03 状态与边界（四态 + 6 m 三态 + 通知口径 + 版式档位）
        → 04 页尾（来源原文 + 自测 0 / 相关 0 / 溯源缺席）
        → 数据契约 / 改版对照 / 族级参考。
   板内 50 条是「上限样本」，不是实时读数；所有呼号、频率、国家、备注与方位
   只演示产品页已有的呈现，不新增搜索、排序、详情、导出、第二个请求或 URL 参数。
   真实口径见 docs/design/modern/s9-dx-spots-page-redesign.md。 */

/* 与 crates/app/src/pages/dx_spots.rs 的 BANDS / MODES 逐字一致。 */
S9.DXS_BANDS = ['160m', '80m', '40m', '30m', '20m', '17m', '15m', '12m', '10m', '6m', '2m'];
S9.DXS_MODES = ['CW', 'SSB', 'FT8', 'FT4', 'RTTY'];
S9.DXS_SECTORS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
S9.DXS_SECTOR_SAMPLE = { N: 0, NE: 1, E: 1, SE: 0, S: 0, SW: 0, W: 0, NW: 1 };

/* 10 条基样本 × 5 轮 = 50 条：只为画清「最多 50 条」的规模与三段行，
   时间按轮次递增；板内统一标 NON-LIVE，不伪装成实时 spot。 */
S9.DXS_BASE = [
  { hh: 12, mm: '30', spotter: 'DL1AA', khz: 14025, dx: 'JA1ABC', country: '日本', comment: 'CW 599', rst: '599', need: 'new-dxcc' },
  { hh: 12, mm: '31', spotter: 'W1AW', khz: 7074, dx: 'VK2XX', country: '澳大利亚', comment: 'FT8 -10', rst: '', need: 'new-dxcc' },
  { hh: 12, mm: '32', spotter: 'G4ABC', khz: 21200, dx: 'PY2AA', country: '巴西', comment: 'SSB 59', rst: '59', need: 'worked' },
  { hh: 3, mm: '44', spotter: 'N1MIW', khz: 0, dx: 'KI4R', country: '美国', comment: 'FN41<F2>EM63 FT8  Sent: -20  Rcvd: -05', rst: '', need: 'none' },
  { hh: 4, mm: '08', spotter: 'ZS1ABC', khz: 50110, dx: 'ZS8Z', country: '南非', comment: 'CW 599', rst: '599', need: 'new-band', heading: '方位 312° NW · 9120 km · 粗定位：按 DXCC 实体中心' },
  { hh: 12, mm: '35', spotter: 'VP8AAA', khz: 50125, dx: 'VP8S', country: '福克兰群岛', comment: 'FT8  GN57', rst: '', need: 'new-dxcc', heading: '方位 208° SW · 13480 km · 按备注里的网格 GN57（也可能是报告者的位置）' },
  { hh: 4, mm: '01', spotter: 'OH6NUW', khz: 18160, dx: '3Y0J', country: '布韦岛', comment: 'CW 599  up', rst: '599', need: 'new-dxcc', watched: true },
  { hh: 12, mm: '33', spotter: 'DL1AA', khz: 14294, dx: 'DL1AA', country: '德国', comment: 'RTTY 579', rst: '579', need: 'worked' },
  { hh: 12, mm: '34', spotter: 'K1ABC', khz: 24925, dx: 'W1AW', country: '美国', comment: 'FT4  -08', rst: '', need: 'new-band' },
  { hh: 12, mm: '36', spotter: 'M1ABC', khz: 144100, dx: 'G4ABC', country: '英国', comment: 'SSB 59', rst: '59', need: 'none' },
];

S9.DXS_SAMPLE = Array.from({ length: 50 }, (_, i) => {
  const b = S9.DXS_BASE[i % S9.DXS_BASE.length];
  const round = Math.floor(i / S9.DXS_BASE.length);
  return {
    ...b,
    time: `${String((b.hh + round) % 24).padStart(2, '0')}${b.mm}Z`,
    watched: i === 6 || i === 26,
  };
});

S9.DXS_COUNT = {
  max: 50,
  bands: S9.DXS_BANDS.length,
  modes: S9.DXS_MODES.length,
  poll: 60,
  needed: 2,
  related: 0,
  quiz: 0,
};

S9.DXS_TEXT = {
  kicker: 'DX / LIVE SPOTS',
  title: 'DX 实时热点',
  en: 'SPOT DESK',
  sub: 'DX Cluster · 全球实时通联',
  scope: '远端 spot 与本地日志分轨：需要度、关注与「已联」是本地叠加，不是上游字段；点呼号会写入日志。',
  stream: '02 实时热点流 / LIVE SPOT STREAM',
  states: '03 状态与边界 / STATES & SCOPE',
  after: '04 页尾 / AFTER',
};

/* 频率 → 波段：与 dx_watch::band_of_khz 的区间一致；0 不归入任何波段。 */
S9.dxsBandOf = (khz) => {
  if (!khz) return '';
  const ranges = [
    [1800, 2000, '160m'], [3500, 4000, '80m'], [7000, 7300, '40m'],
    [10100, 10150, '30m'], [14000, 14350, '20m'], [18068, 18168, '17m'],
    [21000, 21450, '15m'], [24890, 24990, '12m'], [28000, 29700, '10m'],
    [50000, 54000, '6m'], [144000, 148000, '2m'],
  ];
  const hit = ranges.find(([lo, hi]) => khz >= lo && khz <= hi);
  return hit ? hit[2] : '';
};

/* 模式来自备注文本；PSK / 其他只命中「全部」，与产品页 mode_of 一致。 */
S9.dxsModeOf = (comment) => {
  const upper = comment.toUpperCase();
  return ['FT8', 'FT4', 'RTTY', 'CW', 'SSB', 'PSK'].find(m => upper.includes(m)) || 'OTHER';
};

/* 0 → 破折号；其它按 MHz 三位小数展示，末尾 0 去掉。 */
S9.dxsFreqLabel = (khz) => {
  if (!khz) return '—';
  return `${(khz / 1000).toFixed(3).replace(/0+$/, '').replace(/\.$/, '')} MHz`;
};

S9.dxsBandTone = (band) => ({
  '160m': 'gold', '80m': 'gold', '40m': 'gold', '30m': 'gold',
  '20m': 'green', '17m': 'green', '15m': 'green',
  '12m': 'violet', '10m': 'violet', '6m': 'accent', '2m': 'blue',
}[band] || 'muted');

S9.dxsNeed = (need) => ({
  'new-dxcc': { text: '新 DXCC', tone: 'green' },
  'new-band': { text: '新波段', tone: 'violet' },
  worked: { text: '已联', tone: 'muted' },
  none: null,
}[need] || null);


S9.dxsBandRuler = () => {
  const ticks = S9.DXS_BANDS.map((band) => {
    const tone = band === '6m' ? 'accent' : S9.dxsBandTone(band);
    return `<span class="s9-dxs-ruler-tick" data-tone="${tone}" data-band="${band}">
      <i aria-hidden="true"></i><b class="s9-mono">${band}</b>
    </span>`;
  }).join('');
  return `<aside class="s9-dxs-ruler" role="img" aria-label="结构示意：11 个可筛波段按顺序排列，6m 高亮；这不是实时频谱，也不是传播预测。">
    <div class="s9-dxs-ruler-head"><span class="s9-mono">BAND RULER · 筛选项</span><span class="s9-mono">NON-LIVE</span></div>
    <div class="s9-dxs-ruler-ticks">${ticks}</div>
    <div class="s9-dxs-ruler-foot"><span class="s9-mono">11 波段</span><span class="s9-mono">5 模式</span><span class="s9-mono">50 上限</span><span class="s9-mono">60 s</span></div>
    <p class="s9-dxs-ruler-note">只复述筛选常量的顺序与数量，不表示频段占用或信号强度。</p>
  </aside>`;
};

S9.dxsSpotRow = (s, i) => {
  const band = S9.dxsBandOf(s.khz);
  const mode = S9.dxsModeOf(s.comment);
  const need = S9.dxsNeed(s.need);
  const freq = S9.dxsFreqLabel(s.khz);
  const callLabel = `${s.dx} ${s.country}，点击记入日志`;
  return `<div class="s9-dxs-spot" data-need="${s.need}" data-watched="${s.watched ? '1' : '0'}" role="listitem">
    <div class="s9-dxs-spot-id">
      <div class="s9-dxs-call-slot">${F.btn(escText(s.dx), {
        className: 's9-dxs-call-btn',
        variant: 'outline',
        small: true,
        noArrow: true,
        act: 'dxs-log',
        extra: `title="点击记入日志" aria-label="${escText(callLabel)}"`,
      })}</div>
      <span class="s9-dxs-country">${escText(s.country)}</span>
      <span class="s9-dxs-freq s9-mono">${freq}</span>
      ${band ? `<span class="s9-dxs-band" data-tone="${S9.dxsBandTone(band)}">${band}</span>` : ''}
    </div>
    <div class="s9-dxs-spot-meta">
      <span class="s9-dxs-mode">${mode === 'OTHER' ? '其他' : mode}</span>
      ${s.rst ? `<span class="s9-dxs-rst s9-mono" title="RST">${escText(s.rst)}</span>` : ''}
      ${need ? `<span class="s9-dxs-need" data-tone="${need.tone}">${need.text}</span>` : ''}
      ${s.watched ? `<span class="s9-dxs-watched">关注</span>` : ''}
      <span class="s9-dxs-time s9-mono">${escText(s.time)}</span>
      <span class="s9-dxs-spotter" title="报告者">${escText(s.spotter)}</span>
    </div>
    ${s.comment ? `<p class="s9-dxs-note">${escText(s.comment)}</p>` : ''}
    ${s.heading ? `<p class="s9-dxs-heading">${escText(s.heading)}</p>` : ''}
  </div>`;
};

S9.dxsStateCard = (label, tone, body, extra) => `<div class="s9-dxs-state-demo" data-tone="${tone}">
  <span class="s9-dxs-state-label s9-mono">${label}</span>
  <p>${body}</p>
  ${extra || ''}
</div>`;

S9.dxsLayoutCard = (label, tone, title, body) => `<div class="s9-dxs-layout" data-tone="${tone}">
  ${F.tag(label, { tone })}
  <h4>${title}</h4>
  <p>${body}</p>
</div>`;

/* 本页的「头 + 表 + 脚注」型面板只有这一种骨架：一律走 F.panelHead 与 .s9-panel-body，
   不给单页面板留手写内距的余地（手写漏了 body 会让文字贴到面板边框上）。 */
S9.dxsDataPanel = (cls, title, meta, body, i) => F.panel('', '', body, {
  className: cls,
  attrs: S9.attrI(i),
  bodyClassName: 's9-stack',
  head: F.panelHead(title, meta),
});

/* ---------- 页面板 ---------- */
S9.B.pg_dx_spots = () => {
  const C = S9.DXS_COUNT;
  const T = S9.DXS_TEXT;
  const contract = S9.routeDataContract('/dx-spots', 'toolLive');
  const sectors = S9.DXS_SECTORS
    .filter(name => S9.DXS_SECTOR_SAMPLE[name] > 0)
    .map(name => F.chip(`${name} ${S9.DXS_SECTOR_SAMPLE[name]}`, { tag: 'span', sm: true, on: true }))
    .join('');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-dxs-head" ${S9.attrI(1)}>
    <div class="s9-dxs-head-main">
      <span class="s9-dxs-kicker s9-mono">${T.kicker}</span>
      <div class="s9-dxs-title-row">
        <h2 class="s9-h s9-dxs-title">${T.title}</h2>
        <span class="s9-dxs-title-en s9-mono">${T.en}</span>
      </div>
      <p class="s9-dxs-sub">${T.sub}</p>
      <p class="s9-dxs-scope"><span class="s9-mono">SCOPE</span>${T.scope}</p>
      <div class="s9-dxs-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-dxs-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">01</b>设筛选</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">02</b>读热点</span>
        <span role="listitem" data-tone="violet"><b class="s9-mono">03</b>看状态</span>
      </div>
      <div class="s9-dxs-tags">
        ${F.tag('LIVE · 远端只读', { tone: 'blue' })}
        ${F.tag('LOCAL · 日志 / 提醒', { tone: 'gold' })}
        ${F.tag('SIG · BOARD')}
      </div>
    </div>
    <div class="s9-dxs-head-side">${S9.dxsBandRuler()}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-dxs-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('dxs', String(C.max), '条', '报告上限', '服务端按 age 截断', 'accent')}
    ${F.readoutCard('dxs', String(C.bands).padStart(2, '0'), '个', '可筛波段', '160m → 2m', 'gold')}
    ${F.readoutCard('dxs', String(C.modes).padStart(2, '0'), '个', '模式 chip', 'PSK / 其他仅命中全部', 'blue')}
    ${F.readoutCard('dxs', String(C.poll), '秒', '自动刷新', '仅提醒开启时轮询', 'violet')}
  </div>`;

  /* ---------- 01 筛选与提醒台 ---------- */
  const controls = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="dxs-controls-h">波段、模式、日志与提醒筛选，以及仅在 6 m 时出现的方位汇总</h3>
    <div class="s9-panel-body s9-stack">
      <p class="s9-dxs-intro-p">四行开关都来自旧页：波段与模式只过滤列表，不改变读数；「只看需要的」只在日志非空时出现；提醒展开后才显示两个开关与关注呼号。chip 的选中态同时由文字、底色与 data-on 表达。</p>
      <div class="s9-dxs-control-row">
        <span class="s9-dxs-control-label">波段</span>
        <div class="s9-dxs-chips">${F.chip('全部', { on: true, sm: true })}${S9.DXS_BANDS.map(b => F.chip(b, { on: false, sm: true })).join('')}</div>
      </div>
      <div class="s9-dxs-control-row">
        <span class="s9-dxs-control-label">模式</span>
        <div class="s9-dxs-chips">${F.chip('全部', { on: true, sm: true })}${S9.DXS_MODES.map(m => F.chip(m, { on: false, sm: true })).join('')}</div>
        <span class="s9-dxs-control-hint s9-mono">模式来自备注推断</span>
      </div>
      <div class="s9-dxs-control-row">
        <span class="s9-dxs-control-label">日志</span>
        <div class="s9-dxs-chips">${F.chip(`只看需要的（${C.needed}）`, { on: false, sm: true, extra: 'title="只显示日志中未通联的实体，或该实体尚未通联的波段"' })}</div>
        <span class="s9-dxs-control-hint s9-mono">日志为空时整行不出现</span>
      </div>
      <div class="s9-dxs-control-row">
        <span class="s9-dxs-control-label">提醒</span>
        <div class="s9-dxs-chips">${F.chip('已开启：新 DXCC · 新波段 · 关注 2 个', { on: true, sm: true })}</div>
        <span class="s9-dxs-control-hint s9-mono">展开面板可修改</span>
      </div>
      <div class="s9-dxs-alert-panel">
        <div class="s9-dxs-alert-checks">
          ${F.choice('出现新 DXCC 时通知', { state: 'on', act: 'dxs-check', extra: 'aria-label="出现新 DXCC 时通知"' })}
          ${F.choice('出现已联实体的新波段时通知', { state: 'on', act: 'dxs-check', extra: 'aria-label="出现已联实体的新波段时通知"' })}
        </div>
        <div class="s9-dxs-alert-field">
          <label class="s9-field-label" for="dxs-watch">关注呼号（空格或逗号分隔，* 为通配符，如 VP8* 3Y0J */P）</label>
          ${F.input({ id: 'dxs-watch', value: 'VP8* 3Y0J', placeholder: 'VP8* 3Y0J', ariaLabel: '关注呼号，空格或逗号分隔，星号为通配符' })}
        </div>
        <p class="s9-dxs-alert-note">失焦或回车才提交；开启后页面每分钟自动刷新并发送浏览器通知（需允许权限）；同一呼号同一波段只提醒一次，关注命中优先于新 DXCC / 新波段。关闭页面后不再提醒。</p>
      </div>
      <div class="s9-dxs-six" data-state="has-data">
        <div class="s9-dxs-six-head">
          <span class="s9-dxs-six-title">6 m 方向分布（以本台为原点）</span>
          <span class="s9-mono">SIX METER SUMMARY · 仅选中 6 m 时出现</span>
        </div>
        <div class="s9-dxs-six-sectors" role="list" aria-label="6 m 八方位计数示例">${sectors}</div>
        <p class="s9-dxs-six-note">方位按 DXCC 实体中心算，属粗定位，大国内部的误差可达上千公里；备注里恰好有一个网格时才改用它，有两个以上或没有就不猜。这里只列已经出现的 spot，不是突发 E 层预报。</p>
      </div>
    </div>
  `, { className: 's9-dxs-controls', attrs: `aria-labelledby="dxs-controls-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('01 筛选与提醒台 / CONTROLS', '波段 · 模式 · 日志 · 提醒 · 6 m 条件块') })}`;

  /* ---------- 02 实时热点流 ---------- */
  const stream = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="dxs-stream-h">实时 DX 报告列表：呼号、频率、波段、模式、需要度、时间、报告者与备注</h3>
    <div class="s9-panel-body s9-stack">
      <div class="s9-dxs-stream-bar">
        <span class="s9-dxs-lamp" data-on="1" aria-hidden="true"></span>
        <span class="s9-dxs-stream-state s9-mono">READY · 示意样本</span>
        <span class="s9-dxs-stream-count s9-mono">${C.max} / ${C.max}</span>
        <span class="s9-dxs-stream-source s9-mono">SOURCE · DXWATCH / /api/spots</span>
        <div class="s9-dxs-stream-action">${F.btn('刷新', { variant: 'outline', small: true, noArrow: true, act: 'dxs-refresh' })}</div>
      </div>
      <div class="s9-dxs-legend" aria-hidden="true">
        <span class="s9-mono">SPOT · 呼号 / 国家</span>
        <span class="s9-mono">FREQ · 频率 / 波段</span>
        <span class="s9-mono">MARK · 模式 / RST / 需要度 / 关注</span>
        <span class="s9-mono">META · 时间 / 报告者</span>
        <span class="s9-mono">NOTE · 备注 / 方位</span>
      </div>
      <div class="s9-dxs-rows" role="list" aria-label="实时热点示例：50 条，最多 50 条">${S9.DXS_SAMPLE.map(S9.dxsSpotRow).join('')}</div>
      <div class="s9-dxs-foot">
        ${F.note('点击呼号记入日志：频率未知时留空待补，不写 0 MHz；模式无法识别时按 SSB 写入；成功走全局 Toast。')}
        ${F.note('国家为空时按呼号前缀从内置 DXCC 表补齐；0 频率显示破折号且不画波段徽标；备注里的实体由服务端单层解码后按原文显示。')}
      </div>
    </div>
  `, { className: 's9-dxs-stream', attrs: `aria-labelledby="dxs-stream-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(T.stream, `最多 ${C.max} 条 · 示意样本 · 非实时`) })}`;

  /* ---------- 03 状态与边界 ---------- */
  const states = [
    ['首次加载', '「正在获取实时热点…」；仅 spots 为空时整块加载', '原页文案'],
    ['刷新中', '列表保留，按钮变「刷新中」；不闪 spinner、不丢滚动位置', 'generation 防竞态'],
    ['失败且无数据', '「实时热点暂不可用（可能因网络受限），稍后重试。」+ 检查网络 + 重试', '就地重试'],
    ['失败且有旧数据', '保留旧列表，状态栏给失败标记，不清空、不补 0', '必须保持'],
    ['接口成功但空', '「暂时没有实时 DX 报告」；没有重试按钮', '与失败分开'],
    ['筛选无命中', '「当前筛选下暂无报告，试试其他波段或模式。」；总数仍是全量 N', '只清列表'],
    ['6 m 无网格', '提示在台站信息里填本台网格，不算假方位', 'home = None'],
    ['6 m 无可定位 spot', '「现在没有能定出方位的 6 m spot。」', '只列已出现方向'],
    ['提醒未开', '不轮询；手动刷新始终可用', 'set_interval 条件'],
    ['通知权限未授', '设置仍保存，系统通知可能不出现', '浏览器权限'],
    ['命中过多', '发首条 +「等 N 条需要的报告」，一次最多 3 条', 'alert_key 去重'],
    ['译文缺失', 'en / es 缺译回退中文；呼号 / 频率 / 时间不译', '词条层'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n === '必须保持' ? 'accent' : '')]);
  const stateDemos = `<div class="s9-dxs-demos">
    ${S9.dxsStateCard('LIVE · LOADING', 'blue', '正在获取实时热点…', '<span class="s9-dxs-demo-hint s9-mono">旧数据存在时不整块替换</span>')}
    ${S9.dxsStateCard('LIVE · ERROR / RETRY', 'gold', '实时热点暂不可用（可能因网络受限），稍后重试。检查网络或后端连接后重试。', `<span class="s9-dxs-demo-action">${F.btn('重试', { variant: 'outline', small: true, noArrow: true })}</span>`)}
    ${S9.dxsStateCard('FILTER · NO HIT', 'violet', '当前筛选下暂无报告，试试其他波段或模式。', '<span class="s9-dxs-demo-hint s9-mono">总数不随筛选变化</span>')}
  </div>`;
  const layouts = `<div class="s9-dxs-layout-block">
    <div class="s9-dxs-subhead"><h4>版式档位</h4><span class="s9-mono">LAYOUT · 360–1440</span></div>
    <div class="s9-dxs-layouts">
      ${S9.dxsLayoutCard('桌面', 'accent', '≥ 1200px', '页头左文右 380px 波段尺；读数 4 格；01 四行；02 行三段横排；03 / 04 两栏。')}
      ${S9.dxsLayoutCard('中桌面', 'blue', '901–1199px', '波段尺降到 320px；宽表只在自身容器内横向滚动。')}
      ${S9.dxsLayoutCard('平板 / 窄屏', 'violet', '≤ 900 / 720px', '页头纵排、波段尺整宽；读数 2×2；chips 换行；spot 行折叠为身份 + 判定 / 备注。')}
      ${S9.dxsLayoutCard('手机预览', 'gold', '360 / 390 / 480', '控件高度不变，仅重排；50 行示例完整保留；页面级零横向溢出。')}
    </div>
  </div>`;
  const statePanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="dxs-states-h">状态、空态、通知口径与版式档位</h3>
    <div class="s9-panel-body s9-stack">
      ${F.alert('远端 spot 与本地日志是两份数据：需要度、关注与已联都是本地叠加；开启提醒才会每 60 秒轮询。', { tone: 'info' })}
      ${stateDemos}
      <div class="s9-dxs-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${layouts}
    </div>
  `, { className: 's9-dxs-states', attrs: `aria-labelledby="dxs-states-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(T.states, `${states.length} 条状态 · 4 档版式`) })}`;

  /* ---------- 04 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="dxs-after-h">页尾：来源原文与未登记外壳块</h3>
    <div class="s9-panel-body s9-stack">
      <p class="s9-dxs-source">数据来自 DXWatch 全球 DX Cluster，反映当前正在被报告的电台、频率与时间，供追 DX / 守听参考。</p>
      <div class="s9-dxs-after-grid">
        <div><span class="s9-mono">自测 · 0 题</span><p>topic_quiz::TOPIC_TOPS 未登记 /dx-spots，外壳不追加题目；本板不画假按钮。</p></div>
        <div><span class="s9-mono">相关主题 · 0 条</span><p>related::RELATED 未登记 /dx-spots，导航里出现本页只是其它页面的相关项。</p></div>
        <div><span class="s9-mono">溯源 · 未挂载</span><p>页面未挂 ProvenanceNote；来源与缓存口径写在 02 状态栏与数据契约面板。</p></div>
      </div>
    </div>
  `, { className: 's9-dxs-after', attrs: `aria-labelledby="dxs-after-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(T.after, `自测 ${C.quiz} 题 · 相关 ${C.related} 条 · 无溯源`) })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = S9.dxsDataPanel('s9-dxs-contract', '数据契约 / DATA CONTRACT', contract.availability, `
    <div class="s9-dxs-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 /dx-spots · 标题「DX 实时热点」· 副标题「DX Cluster · 全球实时通联」· 签名 Board', 'registry.rs · shell.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('远端接口'), 'GET /api/spots → spotter / freq_khz / dx / country / comment / rst / time / age；最多 50 条', 'server/src/spots.rs · DXWatch r=50', F.badge('需后端 · 可降级')],
          [F.mono('缓存与竞态'), '服务端 JsonCache 60 秒；客户端 generation 递增，旧响应不能盖新响应', 'server/src/cache.rs · dx_spots.rs', F.badge('远端')],
          [F.mono('波段候选'), '11 个：160m 80m 40m 30m 20m 17m 15m 12m 10m 6m 2m', 'dx_watch::BANDS', F.badge('静态数据', 'accent')],
          [F.mono('模式候选'), '5 个：CW SSB FT8 FT4 RTTY；PSK / 其他只命中「全部」', 'dx_watch::mode_of_comment', F.badge('静态数据', 'accent')],
          [F.mono('需要度'), 'Worked::from_entries(logbook.entries) → NewDxcc / NewBand / Worked / None', 'dx_watch::Worked / Need', F.badge('本地派生')],
          [F.mono('只看需要的'), '只在日志非空时显示，计数取全量 is_needed()，不随筛选变化', 'dx_spots.rs needed_count', F.badge('本地交互')],
          [F.mono('6 m 方位'), '仅 band_filter == 6m 且本台网格合法时算 heading；八方位只统计可定位 spot', 'spot_bearing · six_meter_summary', F.badge('本地派生')],
          [F.mono('提醒设置'), 'localStorage「dx-alerts」：new_dxcc / new_band / calls（空格、逗号分隔，支持 *）', 'dx_watch::AlertSettings', F.badge('本地存档')],
          [F.mono('通知'), '关注优先；同一呼号同一波段只提醒一次；1–3 条逐条发，更多发首条 + 总数', 'alert_key · notify()', F.badge('页面打开期间')],
          [F.mono('轮询'), 'set_interval 每 60 秒，仅 AlertSettings::enabled() 时 load()；手动刷新始终可用', 'dx_spots.rs REFRESH', F.badge('条件触发')],
          [F.mono('记日志'), 'quick_add(dx, freq 或空, mode)；OTHER → SSB；0 不写频率；成功 Toast', 'pages/log::use_log_store', F.badge('本地写入')],
          [F.mono('展示口径'), '0 频率 → 破折号且不画波段徽标；RST 由服务端解析；备注按原文两行', 'freq_label · parse_rst', F.badge('必须保持')],
          [F.mono('状态策略'), '加载 / 失败可重试 / 空 / 筛选空四态；刷新失败且有旧数据时保留旧列表', 'dx_spots.rs 视图分支', F.badge('必须保持')],
          [F.mono('页尾'), '自测 0 / 相关 0 / 溯源未挂载；只有来源说明', 'topic_quiz · related · 页面组件', F.badge('缺席如实')],
          [F.mono('边界'), '不新增搜索、排序、详情、导出、第二个请求或 URL 参数；age 只用于服务端排序', '本页范围', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('设计板 50 条是上限样本；真实条数取 /api/spots 返回值，页面不补足、不排序、不改写上游字段。')}
  `, 7);

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 刷新按钮，直接进入四行筛选', '判读头 + 11 刻线波段尺 + SCOPE 分轨说明 + 4 项读数'],
    ['筛选', '波段 / 模式 / 6 m / 日志 / 提醒都在同一张卡里', '01 独立面板，四行带标签；提醒展开为小面板；6 m 只作为条件子块'],
    ['spot 行', '三段 flex 靠 ml-auto 对齐，窄屏层级不明显', '三段网格：身份 / 判定 / 原文；数字等宽，备注两行完整'],
    ['频率缺失', '行内破折号，不画波段 chip', '同口径，并在读法键与状态表写明「0 不是 0 MHz」'],
    ['需要度', '行尾徽标，筛选 chip 带计数', '徽标保持；计数写明取全量、不随筛选变化'],
    ['提醒', 'chip 摘要 + 展开面板，口径在注释', '两个开关 + 呼号输入 + 权限 / 去重 / 60 s 三行说明'],
    ['刷新', '页头按钮，加载中换文案', '状态栏按钮；行为不变，保留旧数据不闪 spinner 写入状态表'],
    ['状态', '加载 / 失败 / 空 / 筛选空散在列表区', '03 状态表 + 三张样本；失败有重试、空没有重试一眼可辨'],
    ['页尾', '只有来源说明', '来源原文 + 自测 0 / 相关 0 / 溯源缺席，位置真实'],
    ['能力', '一次请求 + 筛选 + 日志对照 + 提醒 + 记日志', '一条不多：无搜索 / 排序 / 详情 / 导出 / 第二请求 / URL 参数'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n]);
  const changedPanel = S9.dxsDataPanel('s9-dxs-changed', '改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条', `
    <div class="s9-dxs-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('逐项口径见 docs/design/modern/s9-dx-spots-page-redesign.md §1.1、§6；本页只改呈现，不改任何数据、缓存或外壳行为。')}
  `, 8);

  /* ---------- 族级参考 ---------- */
  const family = S9.dxsDataPanel('s9-dxs-family', '族级参考 / FAMILY REFERENCE · DX SPOTS', 'toolLive 族 · 远端流 + 本地叠加', `
    <div class="s9-dxs-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '判读头（身份 + 波段尺 + SCOPE）→ 4 项读数 → 01 筛选与提醒 → 02 热点流 → 03 状态与边界 → 04 页尾 → 数据契约 / 改版 / 族级'],
          ['组件规范', 'F.frame · F.btn · F.chip · F.choice · F.input · F.tag · F.badge · F.table · F.note · F.alert · F.panelHead · .s9-panel-body'],
          ['差异清单', `本页 = 一次 /api/spots（≤${C.max} 条）+ 11 波段 / 5 模式筛选 + 日志需要度 + 6 m 方位 + 提醒（3 类）+ 每 ${C.poll}s 条件轮询 + 点呼号记日志；无搜索 / 排序 / 详情 / 导出。`],
          ['相邻页面', '/dashboard 聚合多源；/most-wanted 稀有榜与猎取清单；/dx 操作技巧；/log 通联日志；/propagation 与 /muf 传播判断。本页只给当前 spot 流。'],
          ['覆盖路由', '/dx-spots · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, 9);

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-dxs-page">
    ${head}
    ${readout}
    ${controls}
    ${stream}
    ${statePanel}
    ${after}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
