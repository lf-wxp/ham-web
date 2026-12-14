/* S9 CONSOLE · s9/src/pages/pg_weather_sat.js · 气象卫星接收（/weather-sat）页面级板
   功能基线：crates/app/src/pages/weather_sat.rs
   + crates/core/src/weather_sat.rs::{WEATHER_SATS, WEATHER_CONCEPTS, WEATHER_TIPS, APT_GUIDE}
   + 路由外壳追加的「自测 3 题」（/weather-sat → 传播）与「相关主题」。
   版面：页头（过境窗）→ APT 解码台 → 过境序列（5 步）
        → 卫星架（137 MHz / 1.7 GHz 两组 + 频点尺）→ 术语 / 接收条件
        → 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   6 颗卫星的 4 个字段、4 个概念的 2 个字段、4 条要点与 5 步上手的 3 个字段
   都是 crates/core 的逐字快照。频段分组、频点尺、相位标签、术语标签与图示、
   接收条件的域与关键词只是呈现派生：原文整句仍在每行、每卡与每步里。
   页面本身没有输入、判分、筛选、详情、存储或请求；页尾两个外壳块只标位置与行为。
   真实口径与差异见 docs/design/modern/s9-weather-sat-page-redesign.md。 */

/* crates/core/src/weather_sat.rs::WEATHER_SATS（6 条，名称 / 信号 / 频点 / 说明逐字照录）。 */
S9.WS_SATS = [
  { name: 'NOAA-19', signal: 'APT', freq: '137.100 MHz', note: '自动图像传输，信号稳定，入门首选。' },
  { name: 'NOAA-15', signal: 'APT', freq: '137.620 MHz', note: '在轨较久，APT 信号间歇、时有时无，接收需耐心。' },
  { name: 'NOAA-18', signal: 'APT', freq: '137.9125 MHz', note: '已于 2025 年 6 月 6 日退役，仅作历史参考。' },
  { name: 'METEOR-M2-3 / M2-4', signal: 'LRPT', freq: '137.900 / 137.100 MHz', note: '俄罗斯卫星，LRPT 高分辨率彩色图像，现役主力。' },
  { name: 'NOAA / METEOR HRPT', signal: 'HRPT', freq: '1698–1707 MHz', note: 'L 波段高分辨率图像，需定向高增益天线与下变频。' },
  { name: 'GOES 系列', signal: 'HRIT', freq: '1694 MHz', note: '静止气象卫星，需抛物面天线接收。' },
];

/* 频点尺派生：只把 freq 字段里的数值按各自频段线性换算成百分比。
   vhf 轴 137.000–138.000；lband 轴 1690–1710。
   区间条目（1698–1707）画成条；位置不代表带宽、占用或信号强度。
   legacy 取自 NOAA-18 说明原文「仅作历史参考」。 */
S9.WS_FREQ = [
  { band: 'vhf', marks: [[10, 10]], legacy: false },
  { band: 'vhf', marks: [[62, 62]], legacy: false },
  { band: 'vhf', marks: [[91.25, 91.25]], legacy: true },
  { band: 'vhf', marks: [[10, 10], [90, 90]], legacy: false },
  { band: 'lband', marks: [[40, 85]], legacy: false },
  { band: 'lband', marks: [[20, 20]], legacy: false },
];

/* 呈现分组：137 MHz 用简易天线即可入门（要点第 1 条 + QFH 说明），
   1.7 GHz 需定向 / 抛物面天线（HRPT 与 GOES 说明）。分组只影响排列。 */
S9.WS_BANDS = [
  {
    id: 'vhf',
    band: '137 MHz',
    title: 'APT / LRPT · 简易天线',
    hint: 'RTL-SDR + V 型偶极 / QFH 天线即可入门',
    ticks: [[0, '137.000'], [50, '137.500'], [100, '138.000']],
    indexes: [0, 1, 2, 3],
  },
  {
    id: 'lband',
    band: '1.7 GHz',
    title: 'HRPT / HRIT · 定向天线',
    hint: 'HRPT 需定向高增益天线与下变频；GOES 需抛物面天线',
    ticks: [[0, '1690'], [50, '1700'], [100, '1710']],
    indexes: [4, 5],
  },
];

/* crates/core/src/weather_sat.rs::WEATHER_CONCEPTS（4 条，术语与说明逐字照录）。
   tag / glyph 只为版式命名概念位置：整段图像 / 数字 / 短波传真 / 天线，取自各自说明。 */
S9.WS_CONCEPTS = [
  { term: 'APT', tag: '模拟 / ANALOG', glyph: 'apt', tone: 'accent', desc: 'Automatic Picture Transmission，模拟图像，普通 SDR 即可接收。' },
  { term: 'LRPT', tag: '数字 / DIGITAL', glyph: 'lrpt', tone: 'blue', desc: 'Low Rate Picture Transmission，数字高分辨率图像。' },
  { term: 'WEFAX', tag: '短波 / HF', glyph: 'wefax', tone: 'gold', desc: '短波气象传真，用 SSB 接收各地气象台的气象图。' },
  { term: 'QFH 天线', tag: '天线 / ANTENNA', glyph: 'qfh', tone: 'green', desc: '四臂螺旋天线，气象卫星接收的优选全向天线。' },
];

/* crates/core/src/weather_sat.rs::WEATHER_TIPS（4 条，顺序照录）。 */
S9.WS_TIPS = [
  '用 RTL-SDR（数十元）+ V 型偶极或 QFH 天线即可入门。',
  '解码软件：SatDump、WXtoIMG（APT）；配合 Gpredict 预报过境。',
  '卫星每次过境仅约 10–15 分钟，需提前查过境时间并守听。',
  '接收时选开阔地、避开高楼遮挡，天线朝向卫星来向。',
];

/* 4 条要点的操作域与关键词都取自条文原文，只用于扫读。 */
S9.WS_TIP_META = [
  { domain: 'rig', label: '设备', key: 'RTL-SDR' },
  { domain: 'software', label: '软件', key: 'SatDump' },
  { domain: 'timing', label: '时机', key: '10–15 min' },
  { domain: 'site', label: '场地', key: '开阔地' },
];

/* crates/core/src/weather_sat.rs::APT_GUIDE（5 步，标题 / 描述 / 可选链接逐字照录）。
   phase 只是呈现分组：01–03 准备、04 守听、05 录制并解码。 */
S9.WS_GUIDE = [
  { title: '① 准备设备', desc: 'RTL-SDR 接收棒 + 电脑即可接收 137 MHz 气象卫星，无需执照。', link: null, phase: '准备', phaseEn: 'PREP' },
  { title: '② 制作天线', desc: 'V 形偶极：两臂各约 53 cm、夹角约 120°，水平架设、开口朝南。', link: null, phase: '准备', phaseEn: 'PREP' },
  { title: '③ 安装软件', desc: 'SDR# / GQRX / SatDump，设为 WFM 模式、带宽 40 kHz。', link: '/sdr', phase: '准备', phaseEn: 'PREP' },
  { title: '④ 等待过境', desc: '查 NOAA 15/19 过境时间，开启 APT 录制提醒（提前几分钟通知）。', link: '/satellites', phase: '守听', phaseEn: 'LISTEN' },
  { title: '⑤ 录制并解码', desc: '过境时录制 10–15 分钟 WAV，上传到 APT 解码器本地重建云图。', link: '/apt-decoder', phase: '录制', phaseEn: 'CAPTURE' },
];

/* 页头过境窗：一条 AOS → TCA → LOS 的示意弧线与 10–15 分钟窗口条。
   只是图形：不编码真实时间、仰角、方位或轨迹。 */
S9.wsPassWindow = () => `<svg class="s9-ws-pass-svg" viewBox="0 0 280 156" fill="none" aria-hidden="true">
  <path d="M8 26h264M8 56h264M8 86h264M8 116h264" stroke="currentColor" stroke-opacity=".07"></path>
  <path d="M56 20v108M112 20v108M168 20v108M224 20v108" stroke="currentColor" stroke-opacity=".05"></path>
  <path d="M8 124h264" stroke="currentColor" stroke-opacity=".45"></path>
  <path d="M10 124Q140 -6 270 124" stroke="currentColor" stroke-opacity=".5" stroke-dasharray="3 4"></path>
  <path d="M140 124v-64" stroke="currentColor" stroke-opacity=".18" stroke-dasharray="2 4"></path>
  <rect x="135" y="54" width="10" height="10" rx="1" stroke="currentColor" stroke-width="1.4"></rect>
  <path d="M135 59h-7M145 59h7M138 54v-3M142 54v-3" stroke="currentColor" stroke-opacity=".8"></path>
  <path d="M24 124v-15M18 113l6-4 6 4" stroke="currentColor" stroke-opacity=".7"></path>
  <path d="M18 124h12" stroke="currentColor" stroke-opacity=".5"></path>
  <text x="10" y="118" fill="currentColor" fill-opacity=".62" font-size="8.5" letter-spacing=".06em">AOS</text>
  <text x="140" y="45" text-anchor="middle" fill="currentColor" fill-opacity=".62" font-size="8.5" letter-spacing=".06em">TCA</text>
  <text x="270" y="118" text-anchor="end" fill="currentColor" fill-opacity=".62" font-size="8.5" letter-spacing=".06em">LOS</text>
  <path d="M10 134h260M10 134v5M270 134v5" stroke="currentColor" stroke-opacity=".5"></path>
  <text x="140" y="150" text-anchor="middle" fill="currentColor" fill-opacity=".78" font-size="8.5" letter-spacing=".08em">PASS · 10–15 MIN</text>
</svg>`;

/* 四个术语图示：64×48，只用 currentColor，只表达概念形态。 */
S9.wsGlyph = (kind) => {
  const base = '<svg class="s9-ws-glyph" viewBox="0 0 64 48" fill="none" aria-hidden="true">';
  if (kind === 'lrpt') {
    const bits = [1, 0, 1, 1, 0, 0, 1, 0];
    return `${base}
      <path d="M6 36h52" stroke="currentColor" stroke-opacity=".25"></path>
      ${bits.map((b, i) => `<rect x="${7 + i * 6.4}" y="${b ? 12 : 22}" width="4.6" height="${b ? 24 : 14}" fill="currentColor" fill-opacity="${b ? '.55' : '.18'}" stroke="currentColor" stroke-opacity="${b ? '.7' : '.3'}"></rect>`).join('')}
      <path d="M5 9h54" stroke="currentColor" stroke-opacity=".2" stroke-dasharray="2 3"></path>
    </svg>`;
  }
  if (kind === 'wefax') {
    return `${base}
      <rect x="10" y="5" width="30" height="38" rx="1" stroke="currentColor" stroke-opacity=".55"></rect>
      <path d="M14 12h22M14 17h22M14 22h22M14 27h22M14 32h14" stroke="currentColor" stroke-opacity=".22"></path>
      <path d="M14 33c4-7 7-2 10-6s5 3 8-1" stroke="currentColor" stroke-opacity=".55"></path>
      <path d="M45 32c2.2-8 4.4-8 6.6 0s4.4 8 6.6 0 4.4-8 6.6 0" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></path>
    </svg>`;
  }
  if (kind === 'qfh') {
    return `${base}
      <path d="M32 44V30" stroke="currentColor" stroke-opacity=".7"></path>
      <path d="M18 30c0-12 28-12 28 0s-28 12-28 0" stroke="currentColor" stroke-width="1.6"></path>
      <path d="M24 30V9M40 30V9" stroke="currentColor" stroke-opacity=".35"></path>
      <path d="M16 9h32M20 5h24" stroke="currentColor" stroke-opacity=".55"></path>
      <path d="M8 30h48" stroke="currentColor" stroke-opacity=".2" stroke-dasharray="2 3"></path>
    </svg>`;
  }
  return `${base}
    <rect x="7" y="8" width="50" height="32" rx="1" stroke="currentColor" stroke-opacity=".5"></rect>
    <path d="M7 16h50M7 24h50M7 32h50" stroke="currentColor" stroke-opacity=".16"></path>
    <path d="M9 14c6-4 10 3 16 0s10-4 16 0 10 3 16 0" stroke="currentColor" stroke-opacity=".5"></path>
    <rect x="43" y="20" width="9" height="9" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-opacity=".5"></rect>
    <path d="M4 14h3M4 24h3M4 34h3M57 14h3M57 24h3M57 34h3" stroke="currentColor" stroke-opacity=".45"></path>
  </svg>`;
};

S9.B.pg_weather_sat = () => {
  const sats = S9.WS_SATS;
  const bands = S9.WS_BANDS;
  const concepts = S9.WS_CONCEPTS;
  const tips = S9.WS_TIPS;
  const guide = S9.WS_GUIDE;
  const contract = S9.routeDataContract('/weather-sat', 'modes');
  const count = `${sats.length} 颗卫星 · ${guide.length} 步上手 · ${concepts.length} 个概念 · ${tips.length} 条要点`;

  const boardOf = (path) => {
    const hit = S9.pages.find((p) => p.route === path);
    return hit ? ` data-board="${hit.id}"` : '';
  };
  const pageLink = (path, text) => `<a href="#${path}" data-act="go"${boardOf(path)}>${text}</a>`;

  const head = `<div class="s9-ws-head" ${S9.attrI(1)}>
    <div class="s9-ws-head-main">
      <span class="s9-ws-kicker s9-mono">MODES / WEATHER SAT</span>
      <div class="s9-ws-title-row">
        <h2 class="s9-h s9-ws-title">气象卫星接收</h2>
        <span class="s9-ws-title-en s9-mono">WEATHER SATELLITE RX</span>
        <span class="s9-ws-count s9-mono">${count}</span>
      </div>
      <p class="s9-ws-sub">NOAA APT · METEOR LRPT · RTL-SDR 收图</p>
      <p class="s9-ws-scope">只做气象卫星的卫星 / 频点 / 上手速查：${sats.length} 颗卫星、${guide.length} 步接收流程、${concepts.length} 个术语与 ${tips.length} 条接收要点。设备与软件归 ${pageLink('/sdr', 'SDR')}，过境预报与多普勒归 ${pageLink('/satellites', '卫星过境')}，录音解码归 ${pageLink('/apt-decoder', 'APT 云图解码')}；本页不复制它们的表，也不预测真实过境。</p>
      <div class="s9-ws-index" aria-hidden="true">
        ${bands.map((b) => `<span class="s9-ws-index-item"><span class="s9-ws-index-tag s9-mono">${b.band}</span><span class="s9-ws-index-name">${escText(b.title)}</span></span>`).join('')}
      </div>
    </div>
    <div class="s9-ws-head-side">
      <div class="s9-ws-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-ws-monitor">
        <div class="s9-ws-monitor-head"><span>过境窗 / PASS WINDOW</span><span class="s9-mono">示意 · 非预报</span></div>
        <div class="s9-ws-screen">${S9.wsPassWindow()}</div>
      </div>
      ${F.note('弧线与窗口只是示意：不预测真实过境时间、仰角或轨迹；「10–15 分钟」取自接收要点第 3 条与步骤 ⑤ 描述。')}
    </div>
  </div>`;

  const dock = `<section class="s9-ws-dock" ${S9.attrI(2)} aria-labelledby="ws-dock-title">
    <span class="s9-ws-dock-ico" aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M13 34h22a7 7 0 0 0 0-14 10 10 0 0 0-19-2 8 8 0 0 0-3 16z"></path>
        <path d="M16 39h16M22 43h4" stroke-opacity=".45"></path>
      </svg>
    </span>
    <div class="s9-ws-dock-body">
      <h3 id="ws-dock-title">有 APT 录音？试试在浏览器本地解码</h3>
      <p>上传 WAV，本地解调 2400 Hz 副载波并重建可见光 / 红外云图</p>
    </div>
    <span class="s9-ws-dock-flag s9-mono">LOCAL WAV → IMAGE</span>
    <a class="s9-ws-dock-btn" href="#/apt-decoder" data-act="go"${boardOf('/apt-decoder')}>
      <span>打开 APT 解码器</span><span aria-hidden="true">→</span>
    </a>
  </section>`;

  const stepCard = (item, i) => {
    const raw = item.title.slice(0, 1);
    const hasNo = '①②③④⑤'.includes(raw);
    const name = hasNo ? item.title.slice(1).trim() : item.title;
    const node = hasNo ? raw : pad(i + 1);
    return `<article class="s9-ws-step" data-phase="${item.phaseEn.toLowerCase()}" ${S9.attrI(i + 3)}>
      <span class="s9-ws-step-node s9-mono" aria-hidden="true">${node}</span>
      <span class="s9-ws-step-phase s9-mono">${item.phase} / ${item.phaseEn}</span>
      <h3 class="s9-ws-step-title">${escText(name)}</h3>
      <p class="s9-ws-step-desc">${escText(item.desc)}</p>
      ${item.link
        ? `<a class="s9-ws-step-link" href="#${item.link}" data-act="go"${boardOf(item.link)}>前往 <span class="s9-mono">${item.link}</span> <span aria-hidden="true">→</span></a>`
        : ''}
    </article>`;
  };

  const sequence = `${F.panel('', '', `
    <div class="s9-ws-steps">${guide.map(stepCard).join('')}</div>
    <div class="s9-ws-panel-foot">${F.note('节点序号取自 core 标题的 ①–⑤，标题正文只保留名称；描述与链接逐条照录（只有 ③ / ④ / ⑤ 带原字段的 /sdr、/satellites、/apt-decoder）。相位标签（准备 / 守听 / 录制）是呈现分组，不新增步骤，也不给无链接的步骤补按钮。')}</div>
  `, { className: 's9-ws-sequence', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('过境序列 / PASS SEQUENCE', `${guide.length} 步 · 1 个 10–15 分钟窗口`) })}`;

  const mark = ([from, to], meta) => (to > from
    ? `<i class="s9-ws-mark s9-ws-mark--range" style="left:${from}%;width:${(to - from).toFixed(2)}%"></i>`
    : `<i class="s9-ws-mark" style="left:${from}%" data-legacy="${meta.legacy ? '1' : '0'}"></i>`);

  const satRow = (sat, i) => {
    const meta = S9.WS_FREQ[i];
    const band = bands.find((b) => b.id === meta.band);
    return `<article class="s9-ws-sat" data-signal="${sat.signal.toLowerCase()}" data-legacy="${meta.legacy ? '1' : '0'}">
      <div class="s9-ws-sat-id">
        <h4 class="s9-ws-sat-name">${escText(sat.name)}</h4>
        <span class="s9-ws-sat-signal s9-mono">${escText(sat.signal)}</span>
        ${meta.legacy ? '<span class="s9-ws-sat-flag s9-mono">历史参考</span>' : ''}
      </div>
      <div class="s9-ws-sat-readout">
        <span class="s9-ws-sat-freq s9-mono">${escText(sat.freq)}</span>
        <span class="s9-ws-track" aria-hidden="true">
          ${band.ticks.map(([pct]) => `<i class="s9-ws-grid" style="left:${pct}%"></i>`).join('')}
          ${meta.marks.map((m) => mark(m, meta)).join('')}
        </span>
      </div>
      <p class="s9-ws-sat-note">${escText(sat.note)}</p>
    </article>`;
  };

  const bandBlock = (band) => `<section class="s9-ws-band" data-band="${band.id}" aria-labelledby="ws-band-${band.id}">
    <div class="s9-ws-band-head">
      <span class="s9-ws-band-tag s9-mono">${band.band}</span>
      <div class="s9-ws-band-title">
        <h3 id="ws-band-${band.id}">${escText(band.title)}</h3>
        <p>${escText(band.hint)}</p>
      </div>
      <span class="s9-ws-band-count s9-mono">${band.indexes.length} 颗</span>
    </div>
    <div class="s9-ws-axis-row" aria-hidden="true">
      <div class="s9-ws-axis">
        ${band.ticks.map(([pct, label]) => `<i class="s9-ws-axis-tick" style="left:${pct}%"><span>${label}</span></i>`).join('')}
      </div>
    </div>
    <div class="s9-ws-sats">${band.indexes.map((i) => satRow(sats[i], i)).join('')}</div>
  </section>`;

  const rack = `${F.panel('', '', `
    <div class="s9-ws-bands">${bands.map(bandBlock).join('')}</div>
    <div class="s9-ws-panel-foot">${F.note('名称 / 信号 / 频点 / 说明逐字照录 core；分组只按 137 MHz 与 1.7 GHz 两个频段排列。频点尺按数值线性换算（137.000–138.000 / 1690–1710 MHz），区间条目画成条；位置不代表带宽、占用、信号强度或可用性。「历史参考」取自 NOAA-18 说明原文。')}</div>
  `, { className: 's9-ws-rack', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('卫星架 / SAT RACK', `${sats.length} 颗 · 2 个频段`) })}`;

  const termCard = (c) => `<article class="s9-ws-term" data-tone="${c.tone}">
    <div class="s9-ws-term-glyph" aria-hidden="true">${S9.wsGlyph(c.glyph)}</div>
    <div class="s9-ws-term-body">
      <div class="s9-ws-term-top">
        <h3 class="s9-ws-term-name">${escText(c.term)}</h3>
        <span class="s9-ws-term-tag s9-mono">${escText(c.tag)}</span>
      </div>
      <p class="s9-ws-term-desc">${escText(c.desc)}</p>
    </div>
  </article>`;

  const terms = `${F.panel('', '', `
    <div class="s9-ws-term-grid">${concepts.map(termCard).join('')}</div>
    <div class="s9-ws-panel-foot">${F.note('术语标签（模拟 / 数字 / 短波 / 天线）取自各自说明；图示只表达概念形态，不表示真实带宽、速率或天线尺寸。')}</div>
  `, { className: 's9-ws-terms', rawBody: true, head: F.panelHead('术语 / TERMS', `${concepts.length} 概念 · 术语与说明逐字照录`) })}`;

  const condRow = (text, i) => {
    const meta = S9.WS_TIP_META[i];
    return `<article class="s9-ws-cond" data-domain="${meta.domain}">
      <span class="s9-ws-cond-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <div class="s9-ws-cond-body">
        <div class="s9-ws-cond-top">
          <span class="s9-ws-cond-tag">${meta.label}</span>
          <span class="s9-ws-cond-key s9-mono">${escText(meta.key)}</span>
        </div>
        <p>${escText(text)}</p>
      </div>
    </article>`;
  };

  const conditions = `${F.panel('', '', `
    <div class="s9-ws-cond-list">${tips.map(condRow).join('')}</div>
    <div class="s9-ws-panel-foot">${F.note('四条条文逐字照录；域标签与关键词取自条文原文，仅用于扫读。接收条件不是待办，不保存勾选状态。')}</div>
  `, { className: 's9-ws-conds', rawBody: true, head: F.panelHead('接收条件 / RX CONDITIONS', `${tips.length} 条 · 设备 / 软件 / 时机 / 场地`) })}`;

  const deck = `<div class="s9-ws-deck">${terms}${conditions}</div>`;

  const after = `${F.panel('', '', `
    <div class="s9-ws-after-body">
      <div class="s9-ws-after-cell">
        <div class="s9-ws-after-cell-head">
          <span class="s9-ws-after-no s9-mono">01</span>
          <span class="s9-ws-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-ws-after-figure"><span class="s9-ws-after-num">3</span><span class="s9-ws-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /weather-sat → 传播 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-ws-after-cell">
        <div class="s9-ws-after-cell-head">
          <span class="s9-ws-after-no s9-mono">02</span>
          <span class="s9-ws-after-flag s9-mono">静态登记</span>
        </div>
        <h3>相关主题</h3>
        <div class="s9-ws-topics">${['业余卫星', 'SDR', 'SSTV 慢扫描电视', 'APT 云图解码'].map((t) => F.tag(t)).join('')}</div>
        <p class="s9-note">四条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-ws-panel-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-ws-after', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  const wire = (kind) => `<div class="s9-ws-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-ws-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-ws-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-ws-layouts">
      ${layoutCard('桌面', '', '≥ 1200px', '页头左文右过境窗；解码台一行四段；过境序列 5 列；卫星架两段（4 + 2 行），行内三列；术语 2×2 与接收条件并排。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1199px', '页头纵排；序列改单列步骤行（节点在左）；卫星架行内两段（标识 + 读数 / 说明）；术语与接收条件纵排。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '解码台两行、按钮整宽；序列单列；卫星架单列（名称 → 频点尺 → 说明）；术语一行一图；页尾两卡纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-ws-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。页内唯一动作是跳转链接与 APT 解码入口。')}</div>
  `, { className: 's9-ws-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-ws-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('卫星表'), `${sats.length} 条 × 4 字段：name / signal / freq / note；137.100 → 1694 MHz`, 'ham_web_core::weather_sat::WEATHER_SATS', F.badge('静态数据', 'accent')],
          [F.mono('核心概念'), `${concepts.length} 条 × 2 字段：term / desc`, 'ham_web_core::weather_sat::WEATHER_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('接收要点'), `${tips.length} 条：设备 / 软件 / 时机 / 场地`, 'ham_web_core::weather_sat::WEATHER_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('上手步骤'), `${guide.length} 步 × 3 字段：标题 / 描述 / 可选链接`, 'ham_web_core::weather_sat::APT_GUIDE', F.badge('静态数据', 'accent')],
          [F.mono('频段分组'), `137 MHz（4 颗）/ 1.7 GHz（2 颗）`, '设计板派生 · 只按 freq 数值分组', F.badge('派生')],
          [F.mono('频点尺'), '137.000–138.000 / 1690–1710 线性；区间画成条', '设计板派生 · 不表示带宽 / 占用', F.badge('派生')],
          [F.mono('术语标签 / 图示'), '模拟 / 数字 / 短波 / 天线；4 个形态图', '设计板派生 · 取自各自说明', F.badge('派生')],
          [F.mono('过境窗示意'), '10–15 分钟；不预测真实时间 / 仰角 / 轨迹', '设计板派生 · 示意', F.badge('示意样本')],
          [F.mono('页尾自测'), '/weather-sat → 传播，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可为空')],
          [F.mono('相关主题'), '业余卫星 / SDR / SSTV 慢扫描电视 / APT 云图解码', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'weather_sat.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（weather_sat_populated 断言 ≥4 卫星 / 5 步 / 概念与要点非空）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('频段分组、频点尺、相位标签、术语标签 / 图示、接收条件的域与关键词、过境窗图形都是版式层：core 只有卫星 / 概念 / 要点 / 步骤四组原文；派生层不改写任何读数。')}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-ws-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-ws-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（过境窗 + 两频段索引）→ APT 解码台 → 过境序列（5 步）→ 卫星架（137 MHz / 1.7 GHz）→ 术语 / 接收条件 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · 页内 SVG 示意'],
          ['差异清单', `本页 = ${sats.length} 卫星 × 4 字段 + ${guide.length} 步 × 3 字段 + ${concepts.length} 概念 + ${tips.length} 条要点；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储；唯一动作是页内链接与 APT 解码入口。`],
          ['相邻页面', '/satellites 过境与多普勒；/sdr SDR 软件；/apt-decoder 解码器；/sstv 慢扫描电视。本页只做气象卫星速查。'],
          ['覆盖路由', '/weather-sat · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-ws-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MD', 'modes 族 · 模式知识') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-ws-page">
    ${head}
    ${dock}
    ${sequence}
    ${rack}
    ${deck}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
