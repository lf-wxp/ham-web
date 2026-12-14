/* S9 CONSOLE · s9/src/pages/pg_aurora.js · 极光通信（/aurora）页面级板
   功能基线：crates/app/src/pages/aurora.rs
   + crates/core/src/aurora.rs::{AURORA_CONCEPTS, AURORA_BANDS, AURORA_FORECAST, AURORA_TIPS}
   + 路由外壳追加的「自测 3 题」（/aurora → 传播）与「相关主题」3 条。
   版面：页头（身份 + 极光椭圆 / Kp 刻度）→ 01 六概念 → 02 四个波段
        → 03 预测与监测（四判据 + 判读链）→ 04 五条操作要点
        → 页尾位置（自测 / 相关主题）→ 版式状态 / 数据契约 / 族级参考。

   六条概念、四个波段、四条监测指标与五条要点都是 crates/core 的逐字快照；
   极光椭圆仪、Kp 0–9 刻度、波段角色、判读链与读法键只服务扫读，原文整句仍在每条里。
   真实口径与差异见 docs/design/modern/s9-aurora-page-redesign.md。 */

/* crates/core/src/aurora.rs::AURORA_CONCEPTS（6 条：术语 / 说明逐字照录）。
   en / readLabel / read 是版式派生：en 只做英文扫读，read 只摘原文里的词与数字。 */
S9.AU_CONCEPTS = [
  {
    no: '01',
    en: 'AURORAL PROPAGATION',
    term: '极光传播',
    text: '太阳带电粒子沿地磁线注入极区高层大气，形成不规则电离体，可反射 VHF/UHF 电波。',
    readLabel: '机制',
    read: 'VHF / UHF',
  },
  {
    no: '02',
    en: 'AURORAL OVAL',
    term: '极光椭圆',
    text: '极光活动集中在地磁纬度约 65°～70° 的环带；强地磁暴时环带向低纬扩展，中纬度也可能开通。',
    readLabel: '环带',
    read: '65°–70°',
  },
  {
    no: '03',
    en: 'KP INDEX',
    term: 'Kp 指数',
    text: '全球地磁活动指数（0～9），Kp ≥ 5 即地磁暴。数值越大，极光区越靠南、传播越强。',
    readLabel: '阈值',
    read: 'Kp ≥ 5',
  },
  {
    no: '04',
    en: 'SIGNATURE',
    term: '音色特征',
    text: '极光反射伴随强烈多径起伏，CW 听起来沙哑颤动、语音近似「低语」，是典型识别特征。',
    readLabel: '音色',
    read: '沙哑 · 低语',
  },
  {
    no: '05',
    en: 'BANDS',
    term: '适用波段',
    text: '以 6m（50 MHz）与 2m（144 MHz）为主，70cm 偶有开通，更高频段极少见。',
    readLabel: '主用',
    read: '50 / 144 MHz',
  },
  {
    no: '06',
    en: 'ANTENNA & POLARISATION',
    term: '天线与极化',
    text: '天线需指向极光区（高纬的北 / 南方天空）。反射会使极化失真、去极化并快速起伏；实际以水平极化八木指向极区最常用，圆极化可减轻极化失配但并非公认「占优」——144MHz 上法拉第旋转量 ∝f⁻²，量值很小。',
    readLabel: '指向',
    read: '极区 · 水平八木',
  },
];

/* crates/core/src/aurora.rs::AURORA_BANDS（4 条，波段 / 频率 / 说明逐字照录）。
   role 只摘说明里的词，不新增优先级或推荐排序。 */
S9.AU_BANDS = [
  {
    no: '01',
    band: '6m',
    freq: '50 MHz',
    note: '极光通联最常用的波段，单次开通可达上千公里。',
    role: '最常用',
    tone: 'accent',
  },
  {
    no: '02',
    band: '2m',
    freq: '144 MHz',
    note: '次常用波段，信号较弱但同样可行。',
    role: '次常用',
    tone: 'blue',
  },
  {
    no: '03',
    band: '70cm',
    freq: '432 MHz',
    note: '仅在强地磁暴时偶尔开通，属进阶尝试。',
    role: '强暴偶开',
    tone: 'gold',
  },
  {
    no: '04',
    band: '1.25m',
    freq: '222 MHz',
    note: '北美等地区可用，开通条件与 2m 相近。',
    role: '北美可用',
    tone: '',
  },
];

/* crates/core/src/aurora.rs::AURORA_FORECAST（4 条：指标 / 含义逐字照录）。
   read / readUnit / cue 只摘原文里的阈值与短语；顺序保持 core 源顺序。 */
S9.AU_FORECAST = [
  {
    no: '01',
    name: 'Kp 指数',
    read: '≥ 5',
    readUnit: 'Kp',
    cue: '每 3 小时',
    text: 'NOAA SWPC 每 3 小时发布；Kp ≥ 5 时高纬地区极光传播概率明显上升。',
    tone: 'gold',
  },
  {
    no: '02',
    name: '太阳风速度',
    read: '> 500',
    readUnit: 'km/s',
    cue: '上游驱动',
    text: '持续高于约 500 km/s 时地磁扰动增强，是极光活动的上游驱动。',
    tone: 'blue',
  },
  {
    no: '03',
    name: 'Bz（行星际磁场分量）',
    read: '南向 −',
    readUnit: 'Bz',
    cue: '关键先兆',
    text: '南向（负值）且持续时能量更易注入极区，是极光活动的关键先兆。',
    tone: 'blue',
  },
  {
    no: '04',
    name: '极光预报',
    read: '范围 · 概率',
    readUnit: '',
    cue: '粗略参考',
    text: 'NOAA 极光预报给出可见范围与概率，可作为判断开通时间与纬度的粗略参考。',
    tone: '',
  },
];

/* crates/core/src/aurora.rs::AURORA_TIPS（5 条逐字照录）。
   tag 只摘每条正文里的词，不新增步骤或顺序含义。 */
S9.AU_TIPS = [
  { no: '01', tag: '时机', text: '盯住 Kp 与太阳风参数：地磁暴刚起、Kp 由 4 升到 5～7 时，往往是开通最猛的时段。' },
  { no: '02', tag: '模式', text: '优先用 6m 配合 CW 或数字模式（MSK144 / FT8）尝试，极光信号起伏快，短促交换更可靠。' },
  { no: '03', tag: '指向', text: '天线指向极光区，尽量使用圆极化或将水平天线转到最佳方位；极光会让极化面不断旋转。' },
  { no: '04', tag: '音色', text: '沙哑、颤动的音色属正常现象，不要误判为设备或馈线故障。' },
  { no: '05', tag: '抄收', text: '信号含混时收窄带宽、放慢语音或改用 CW，可显著提高抄收率。' },
];

/* core::related::RELATED['/aurora'] 的三条目标（顺序即外壳展示顺序）。 */
S9.AU_RELATED = [
  { name: '特殊传播', route: '/special-prop' },
  { name: '传播与电离层', route: '/propagation' },
  { name: '太阳活动', route: '/solar' },
];

S9.AU_COUNT = {
  concepts: S9.AU_CONCEPTS.length,
  bands: S9.AU_BANDS.length,
  forecast: S9.AU_FORECAST.length,
  tips: S9.AU_TIPS.length,
  related: S9.AU_RELATED.length,
  segments: S9.AU_CONCEPTS.length * 2 + S9.AU_BANDS.length * 3 + S9.AU_FORECAST.length * 2 + S9.AU_TIPS.length,
  search: S9.AU_CONCEPTS.length + S9.AU_BANDS.length + S9.AU_FORECAST.length + S9.AU_TIPS.length,
  kp: 9,
};

/* 极光椭圆仪：地磁极俯视图。三层纬圈 + 65–70° 环带 + Kp ≥ 5 的南扩虚线。
   只表达「环带在哪、暴时往哪扩」，不表示真实地理位置、可见范围或实时强度。 */
S9.auOval = () => `<svg class="s9-au-oval-svg" viewBox="0 0 240 150" aria-hidden="true">
  <path class="s9-au-grid" d="M112 12v128 M48 76h128 M67 31l90 90 M157 31l-90 90"></path>
  <circle cx="112" cy="76" r="62" class="s9-au-ring"></circle>
  <circle cx="112" cy="76" r="22" class="s9-au-ring"></circle>
  <circle cx="112" cy="76" r="42" class="s9-au-oval-band"></circle>
  <circle cx="112" cy="76" r="42" class="s9-au-oval-edge"></circle>
  <circle cx="112" cy="76" r="55" class="s9-au-storm-ring"></circle>
  <path class="s9-au-jet" d="M156 26l-12 14 M166 38l-12 14 M172 52l-11 12"></path>
  <circle cx="112" cy="76" r="2.2" class="s9-au-pole"></circle>
  <text class="s9-au-svg-t s9-au-svg-t--oval" x="112" y="27" text-anchor="middle">65°–70°</text>
  <text class="s9-au-svg-t" x="112" y="143" text-anchor="middle">GEO POLE</text>
</svg>`;

/* Kp 0–9 刻度：5–9 为地磁暴档。只是阈值示意，不是实时读数。 */
S9.auKp = () => `<div class="s9-au-kp" role="img" aria-label="Kp 指数 0 到 9，5 及以上为地磁暴">
  ${Array.from({ length: 10 }, (_, i) => `<span data-storm="${i >= 5 ? '1' : '0'}"></span>`).join('')}
</div>
<div class="s9-au-kp-foot"><span class="s9-mono">0</span><span>Kp ≥ 5 · 地磁暴</span><span class="s9-mono">9</span></div>`;

S9.auConceptCard = (c) => `<article class="s9-au-concept">
  <div class="s9-au-c-top">
    <span class="s9-au-c-no s9-mono">${escText(c.no)}</span>
    <span class="s9-au-c-en s9-mono">${escText(c.en)}</span>
  </div>
  <h4>${escText(c.term)}</h4>
  <p>${escText(c.text)}</p>
  <div class="s9-au-c-read">
    <span>${escText(c.readLabel)}</span>
    <b>${escText(c.read)}</b>
  </div>
</article>`;

S9.auBandRow = (b) => `<li class="s9-au-band" data-tone="${b.tone}">
  <div class="s9-au-band-id">
    <span class="s9-au-band-no s9-mono">${escText(b.no)}</span>
    <span class="s9-au-band-name s9-mono">${escText(b.band)}</span>
    <span class="s9-au-band-freq s9-mono">${escText(b.freq)}</span>
  </div>
  <p>${escText(b.note)}</p>
  <span class="s9-au-band-role">${escText(b.role)}</span>
</li>`;

S9.auForecastCard = (f) => `<article class="s9-au-fc" data-tone="${f.tone}">
  <div class="s9-au-fc-top">
    <span class="s9-au-fc-no s9-mono">${escText(f.no)}</span>
    <span class="s9-au-fc-cue">${escText(f.cue)}</span>
  </div>
  <div class="s9-au-fc-read"><b class="s9-mono">${escText(f.read)}</b>${f.readUnit ? `<i class="s9-mono">${escText(f.readUnit)}</i>` : ''}</div>
  <h4>${escText(f.name)}</h4>
  <p>${escText(f.text)}</p>
</article>`;

S9.auTipRow = (t) => `<li class="s9-au-op">
  <span class="s9-au-op-no s9-mono">${escText(t.no)}</span>
  <span class="s9-au-op-tag">${escText(t.tag)}</span>
  <p>${escText(t.text)}</p>
</li>`;

S9.B.pg_aurora = () => {
  const P = S9.AU_COUNT;
  const contract = S9.routeDataContract('/aurora', 'propagation');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-au-head" ${S9.attrI(1)}>
    <div class="s9-au-head-main">
      <span class="s9-au-kicker s9-mono">PROPAGATION / AURORA</span>
      <div class="s9-au-title-row">
        <h2 class="s9-h s9-au-title">极光通信</h2>
        <span class="s9-au-title-en s9-mono">AURORA COMMUNICATION</span>
        <span class="s9-au-count s9-mono">${P.concepts} 概念 · ${P.bands} 波段 · ${P.forecast} 指标 · ${P.tips} 要点</span>
      </div>
      <p class="s9-au-sub">高纬 VHF/UHF 的极区反射传播</p>
      <p class="s9-au-scope">只做静态速查：极光区为什么能反射 VHF/UHF、地磁暴看哪几个指标、用哪些波段与天线。传播预测 / 太阳活动 / 特殊传播分别属于 /muf、/solar、/special-prop；页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
    </div>
    <div class="s9-au-head-side">
      <div class="s9-au-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-au-oval">
        <div class="s9-au-oval-head"><span>极光椭圆 / OVAL</span><span class="s9-mono">65°–70°</span></div>
        <div class="s9-au-oval-figure" aria-hidden="true">${S9.auOval()}</div>
        <div class="s9-au-oval-legend">
          <span data-tone="oval"><i></i>极光椭圆 65°–70°</span>
          <span data-tone="storm"><i></i>Kp ≥ 5 · 向低纬扩展</span>
        </div>
        ${S9.auKp()}
        <p class="s9-au-oval-note">示意：椭圆位于地磁纬度约 65°–70°，Kp ≥ 5 时向低纬扩展；不是实时预报。</p>
      </div>
      <div class="s9-au-inst-lite" role="group" aria-label="极光传播要点">
        <span><b class="s9-mono">65°–70°</b><i>地磁纬度</i></span>
        <span><b class="s9-mono">Kp ≥ 5</b><i>地磁暴</i></span>
        <span><b class="s9-mono">50 / 144</b><i>主用 MHz</i></span>
      </div>
    </div>
  </div>`;

  /* ---------- 01 核心概念 ---------- */
  const concepts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="au-c-h">核心概念：6 条</h3>
    <div class="s9-au-concept-grid">${S9.AU_CONCEPTS.map(S9.auConceptCard).join('')}</div>
    <div class="s9-au-concepts-foot">${F.note('六条按 core 源顺序：机制 → 环带 → 阈值 → 音色 → 波段 → 天线；右侧读法键只摘原文里的词与数字（VHF/UHF / 65°–70° / Kp ≥ 5 / 沙哑 · 低语 / 50 与 144 MHz / 极区 · 水平八木）。')}</div>
  `, { className: 's9-au-concepts', attrs: `aria-labelledby="au-c-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 核心概念 / CONCEPTS', `${P.concepts} 条 · 术语 + 说明 · 原文照录`) })}`;

  /* ---------- 02 常用波段 ---------- */
  const bands = `${F.panel('', '', `
    <div class="s9-au-band-axis" aria-hidden="true"><span class="s9-mono">VHF</span><span>按原表顺序 · 不是频率线性轴</span><span class="s9-mono">UHF</span></div>
    <h3 class="s9-sr-only" id="au-b-h">常用波段：4 个</h3>
    <ol class="s9-au-band-list">${S9.AU_BANDS.map(S9.auBandRow).join('')}</ol>
    <div class="s9-au-bands-foot">${F.note('波段、频率与说明逐字照录 core；「最常用 / 次常用 / 强暴偶开 / 北美可用」只摘各行说明里的词，不构成推荐排序。70cm 排在 1.25m 之前，是 core 源顺序。')}</div>
  `, { className: 's9-au-bands-panel', attrs: `aria-labelledby="au-b-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 常用波段 / BANDS', `${P.bands} 个波段 · 50 → 432 MHz · 原文照录`) })}`;

  /* ---------- 03 预测与监测 ---------- */
  const forecast = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="au-f-h">预测与监测：4 条</h3>
    <div class="s9-au-fc-grid">${S9.AU_FORECAST.map(S9.auForecastCard).join('')}</div>
    <ol class="s9-au-chain" aria-label="判读链：太阳风速度 → Bz → Kp 指数 → 极光预报">
      <li><b>太阳风速度</b><i>上游驱动</i></li>
      <li class="s9-au-chain-arrow" aria-hidden="true">→</li>
      <li><b>Bz</b><i>关键先兆</i></li>
      <li class="s9-au-chain-arrow" aria-hidden="true">→</li>
      <li><b>Kp 指数</b><i>地磁暴判据</i></li>
      <li class="s9-au-chain-arrow" aria-hidden="true">→</li>
      <li><b>极光预报</b><i>范围 · 概率</i></li>
    </ol>
    <div class="s9-au-forecast-foot">${F.note('四张判据卡按 core 源顺序（Kp → 太阳风 → Bz → 预报）；判读链按原文的上下游关系重排（上游驱动 → 关键先兆 → 地磁暴判据 → 范围与概率），只服务扫读，不是预报模型。')}</div>
  `, { className: 's9-au-forecast', attrs: `aria-labelledby="au-f-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 预测与监测 / MONITOR', `${P.forecast} 条判据 · 阈值 + 说明 · 原文照录`) })}`;

  /* ---------- 04 操作要点 ---------- */
  const ops = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="au-o-h">操作要点：5 条</h3>
    <ol class="s9-au-ops">${S9.AU_TIPS.map(S9.auTipRow).join('')}</ol>
    <div class="s9-au-ops-foot">${F.note('五条按 core 源顺序；标签「时机 / 模式 / 指向 / 音色 / 抄收」只摘每条正文里的词，不新增步骤。')}</div>
  `, { className: 's9-au-ops-panel', attrs: `aria-labelledby="au-o-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('04 操作要点 / OPERATING', `${P.tips} 条 · 原文照录`) })}`;

  /* ---------- 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-au-after-body">
      <div class="s9-au-after-cell">
        <div class="s9-au-after-head">
          <span class="s9-au-after-no s9-mono">01</span>
          <span class="s9-au-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-au-after-figure"><span class="s9-au-after-num s9-mono">3</span><span class="s9-au-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /aurora → 传播 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-au-after-cell">
        <div class="s9-au-after-head">
          <span class="s9-au-after-no s9-mono">02</span>
          <span class="s9-au-after-flag s9-mono">静态登记</span>
        </div>
        <h3>相关主题</h3>
        <div class="s9-au-topics">${S9.AU_RELATED.map(t => F.tag(t.name)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-au-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-au-after', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-au-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-au-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-au-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-au-layouts">
      ${layoutCard('桌面', '', '≥ 1025px', '页头左文右椭圆仪；01 两列六卡；02 四行波段；03 两列判据 + 判读链；04 五行；页尾两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，椭圆仪整宽；01 两列；02 四行；03 两列；04 五行；页尾两格。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '椭圆仪收成 54px 三段尺；01 单列；02 行式；03 单列 + 判读链两列；04 标签与正文上下排；页尾纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-au-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-au-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-au-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('核心概念'), `${P.concepts} 条：术语 / 说明`, 'ham_web_core::aurora::AURORA_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('常用波段'), `${P.bands} 条：波段 / 频率 / 说明`, 'AURORA_BANDS', F.badge('静态数据', 'accent')],
          [F.mono('预测与监测'), `${P.forecast} 条：指标 / 含义`, 'AURORA_FORECAST', F.badge('静态数据', 'accent')],
          [F.mono('操作要点'), `${P.tips} 条：正文`, 'AURORA_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('极光椭圆仪'), '65°–70° 环带 + Kp ≥ 5 南扩虚线', '设计板绘制 · 非实时预报', F.badge('示意样本')],
          [F.mono('Kp 刻度'), `0–${P.kp}，5–9 为地磁暴档`, '设计板派生 · 阈值示意', F.badge('示意样本')],
          [F.mono('读法键 / 波段角色'), 'VHF / UHF · 65°–70° · Kp ≥ 5 · 沙哑 · 低语 · 50 / 144 MHz · 极区 · 水平八木；最常用 / 次常用 / 强暴偶开 / 北美可用', '设计板派生 · 原文词与数字', F.badge('派生')],
          [F.mono('判读链'), '太阳风速度 → Bz → Kp → 极光预报', '设计板派生 · 原文上下游关系', F.badge('派生')],
          [F.mono('页尾自测'), '/aurora → 传播，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), `${P.related} 条：特殊传播 / 传播与电离层 / 太阳活动`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${P.search} 条知识条目 + 页面入口`, 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), `${P.segments} 段原文经 kt_tracked 挂知识库词典（en / es）`, 'data/knowledge-i18n/{en,es}/aurora.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（单测断言 ≥4 概念 / ≥3 波段 / ≥3 指标 / 要点非空）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('椭圆仪、Kp 刻度、波段角色、读法键与判读链都是版式层：core 只有 6 + 4 + 4 + 5 条原文；派生层不改写任何读数。')}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-au-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-au-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 椭圆仪）→ 01 概念 → 02 波段 → 03 判据 → 04 要点 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${P.concepts} 概念 + ${P.bands} 波段 + ${P.forecast} 判据 + ${P.tips} 条要点；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。`],
          ['相邻页面', '/propagation 传播与电离层；/special-prop 特殊传播；/solar 太阳活动；/muf 传播预测；/frequencies 常用频率。本页只做极光传播静态速查。'],
          ['覆盖路由', '/aurora · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-au-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-au-page">
    ${head}
    ${concepts}
    ${bands}
    ${forecast}
    ${ops}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
