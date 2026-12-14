/* S9 CONSOLE · s9/src/pages/pg_propagation.js · 传播与电离层（/propagation）页面级板
   功能基线：crates/app/src/pages/propagation.rs
   + crates/core/src/propagation.rs::{LAYERS, PROPAGATION_MODES, CONCEPTS, LOW_BAND_TIPS}
   + 路由外壳追加的「自测 3 题」（/propagation → 传播）与「相关主题」3 条。
   版面：页头（身份 + 剖面仪）→ 01 电离层剖面（4 层）→ 02 传播方式（4 种）
        → 03 关键概念（10 条）→ 04 低频段（4 条）→ 页尾位置
        → 版式状态 / 数据契约 / 族级参考。

   4 层（名称 / 高度 / 说明）、4 种传播方式、10 条概念与 4 条低频段要点都是
   crates/core 的逐字快照。层号、昼夜旗标、术语键、路径示意图、概念分类与
   低频段旗标只服务扫读，原文整句仍在每一条里。
   页面本身没有输入、判分、筛选、详情、存储或请求；页尾两个外壳块只标位置。
   真实口径与差异见 docs/design/modern/s9-propagation-page-redesign.md。 */

/* crates/core/src/propagation.rs::LAYERS（4 条，名称 / 高度 / 说明逐字照录）。
   state / role / note / tone 是版式派生：旗标只摘原文里的词，不新增事实。
   原文顺序为 D → E → F1 → F2（自下而上）；本板展示时按高度自上而下重排。 */
S9.PROP_LAYERS = [
  {
    key: 'D',
    en: 'D LAYER',
    name: 'D 层',
    range: '约 60–90 km',
    desc: '仅白天存在，强烈吸收中波与短波低频段信号，日落消失。',
    state: '仅白天',
    stateKey: 'day',
    role: '吸收',
    note: '中波 · 短波低段',
    tone: 'red',
    band: 20,
  },
  {
    key: 'E',
    en: 'E LAYER',
    name: 'E 层',
    range: '约 90–150 km',
    desc: '约 90–150 km（峰值约 110 km），可反射较低频 HF；偶发 Es 层能反射 VHF 信号。',
    state: '',
    stateKey: 'none',
    role: '反射低 HF',
    note: 'Es → VHF',
    tone: 'blue',
    band: 26,
  },
  {
    key: 'F1',
    en: 'F1 LAYER',
    name: 'F1 层',
    range: '约 150–200 km',
    desc: '仅白天存在，夜间与 F2 层合并。',
    state: '仅白天',
    stateKey: 'day',
    role: '夜间合并',
    note: '并入 F2',
    tone: 'gold',
    band: 22,
  },
  {
    key: 'F2',
    en: 'F2 LAYER',
    name: 'F2 层',
    range: '约 200–400 km',
    desc: 'HF 远距离通信的主要反射层，昼夜都存在。',
    state: '昼夜',
    stateKey: 'both',
    role: '主力反射',
    note: 'HF 远距离',
    tone: 'accent',
    band: 36,
  },
];

/* crates/core/src/propagation.rs::PROPAGATION_MODES（4 条，名称与说明逐字照录）。 */
S9.PROP_MODES = [
  {
    key: 'ground',
    no: 'P1',
    name: '地波（表面波）',
    en: 'GROUND WAVE',
    desc: '沿地表传播，用于 LF/MF 及近距离通信。',
    band: 'LF / MF',
    reach: '近距',
    scan: '沿地表',
    tone: 'green',
    glyph: 'ground',
  },
  {
    key: 'sky',
    no: 'P2',
    name: '天波',
    en: 'SKY WAVE',
    desc: '经电离层反射，是 HF 远距离通信的主要方式。',
    band: 'HF',
    reach: '远距',
    scan: '电离层反射',
    tone: 'blue',
    glyph: 'sky',
  },
  {
    key: 'space',
    no: 'P3',
    name: '空间波（直射 + 地面反射）',
    en: 'SPACE WAVE',
    desc: '视距传播，用于 VHF/UHF 及以上频段。',
    band: 'VHF / UHF',
    reach: '视距',
    scan: '直射 + 地面反射',
    tone: 'gold',
    glyph: 'space',
  },
  {
    key: 'scatter',
    no: 'P4',
    name: '散射传播',
    en: 'SCATTER',
    desc: '对流层/电离层散射、流星余迹等特殊方式。',
    band: '特殊',
    reach: '散射',
    scan: '流星余迹',
    tone: 'violet',
    glyph: 'scatter',
  },
];

/* crates/core/src/propagation.rs::CONCEPTS（10 条，顺序与字面照录）。
   cat / tone / key 是呈现分组与摘录：分类不出现在 core，键只取原文里的词与数字。 */
S9.PROP_CONCEPTS = [
  {
    no: '01',
    term: '太阳黑子数 SSN',
    desc: '反映太阳活动，黑子多时 HF 高波段传播条件改善。',
    cat: '太阳',
    tone: 'gold',
    key: '黑子多 → 高波段改善',
  },
  {
    no: '02',
    term: 'MUF 最高可用频率',
    desc: '某时刻两点间能被电离层反射的最高频率。',
    cat: '频率',
    tone: 'blue',
    key: '两点间 · 最高',
  },
  {
    no: '03',
    term: 'LUF 最低可用频率',
    desc: '受 D 层吸收与噪声限制、仍能保证接收质量的最低频率。',
    cat: '频率',
    tone: 'blue',
    key: 'D 层吸收 + 噪声',
  },
  {
    no: '04',
    term: '静区（跳越区）',
    desc: '地波已衰减殆尽、天波第一跳尚未落地的环形区域。',
    cat: '路径',
    tone: 'green',
    key: '地波尽 · 天波未落',
  },
  {
    no: '05',
    term: '临界频率 foF2',
    desc: '垂直入射时能被 F2 层反射的最高频率；MUF = foF2 × sec(i)，是全部传播计算的基准量。',
    cat: '频率',
    tone: 'blue',
    key: 'MUF = foF2 × sec(i)',
  },
  {
    no: '06',
    term: '跳距',
    desc: '天波第一跳落地处与发射点之间的地面距离；F2 层单跳最远约 4000 km，E 层约 2000 km。',
    cat: '路径',
    tone: 'green',
    key: 'F2 4000 km · E 2000 km',
  },
  {
    no: '07',
    term: '衰落',
    desc: '信号因多径干涉等因素出现的强弱起伏。',
    cat: '路径',
    tone: 'green',
    key: '多径干涉',
  },
  {
    no: '08',
    term: '极冠吸收 PCA',
    desc: '太阳质子事件后高纬极区电离层强烈吸收，跨极 HF 路径数小时至数天中断。',
    cat: '扰动',
    tone: 'red',
    key: '跨极 · 数小时–数天',
  },
  {
    no: '09',
    term: '地磁暴',
    desc: '日冕物质抛射（CME）抵达后地磁剧烈扰动，按 NOAA G1–G5 分级；G3 以上高纬与极区 HF 严重恶化。',
    cat: '扰动',
    tone: 'red',
    key: 'CME · G1–G5',
  },
  {
    no: '10',
    term: 'Es 突发 E 层',
    desc: '位于 E 区高度（约 90–130 km）的、电子密度异常高的薄电离团 —— 「高」指电离强度而非高度。北半球夏季（5–8 月）为高峰，昼夜均可出现，可反常反射 50MHz 甚至 144MHz。',
    cat: '异常',
    tone: 'violet',
    key: '5–8 月 · 50/144 MHz',
  },
];

/* crates/core/src/propagation.rs::LOW_BAND_TIPS（4 条，逐字照录）。
   tag 只取原文里的词，用来扫读。 */
S9.PROP_LOW_TIPS = [
  { tag: '季节', text: '160m/80m 冬季大气噪声低，是远距离 DX 的黄金季节。' },
  { tag: '灰线', text: '灰线（日出日落）时刻是低频 DX 的最佳通联窗口。' },
  { tag: '吸收', text: '低波段受地波与电离层吸收影响大，需要好天线并耐心守听。' },
  { tag: '接收', text: '使用窄带接收、降低本底噪声，弱信号更容易分辨。' },
];

/* core::related::RELATED['/propagation']（3 条，顺序照录）。 */
S9.PROP_RELATED = ['传播预测', '特殊传播', '太阳活动'];

S9.PROP_COUNT = {
  layers: S9.PROP_LAYERS.length,
  modes: S9.PROP_MODES.length,
  concepts: S9.PROP_CONCEPTS.length,
  tips: S9.PROP_LOW_TIPS.length,
  related: S9.PROP_RELATED.length,
  text: S9.PROP_LAYERS.length + S9.PROP_MODES.length
    + S9.PROP_CONCEPTS.length + S9.PROP_LOW_TIPS.length,
};

/* 路径示意图：只表达「沿地 / 反射 / 视距 / 散射」四种形态，用 currentColor，
   不表示频率、距离、仰角或链路预算。 */
S9.propGlyph = (kind) => {
  if (kind === 'sky') {
    return `<svg class="s9-prop-glyph" viewBox="0 0 220 96" fill="none" aria-hidden="true">
      <path d="M8 25h204" stroke="currentColor" stroke-opacity=".18"></path>
      <path d="M8 31h204" stroke="currentColor" stroke-opacity=".1" stroke-dasharray="4 5"></path>
      <path d="M32 74V54" stroke="currentColor" stroke-width="2"></path>
      <circle cx="32" cy="51" r="3" fill="currentColor"></circle>
      <path d="M36 50l72-22 74 22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"></path>
      <path d="M108 28l5-4-6-3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path>
      <path d="M182 74V54" stroke="currentColor" stroke-width="2"></path>
      <circle cx="182" cy="51" r="3" fill="currentColor"></circle>
      <path d="M8 86h204" stroke="currentColor" stroke-opacity=".2"></path>
    </svg>`;
  }
  if (kind === 'space') {
    return `<svg class="s9-prop-glyph" viewBox="0 0 220 96" fill="none" aria-hidden="true">
      <path d="M8 82c54-9 150-9 204 0" stroke="currentColor" stroke-opacity=".22"></path>
      <path d="M34 76V46" stroke="currentColor" stroke-width="2"></path>
      <circle cx="34" cy="43" r="3" fill="currentColor"></circle>
      <path d="M186 76V46" stroke="currentColor" stroke-width="2"></path>
      <circle cx="186" cy="43" r="3" fill="currentColor"></circle>
      <path d="M43 42h130" stroke="currentColor" stroke-width="1.8" stroke-dasharray="6 5"></path>
      <path d="M173 38l7 4-7 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path>
      <path d="M43 49h130" stroke="currentColor" stroke-opacity=".16"></path>
      <path d="M10 16h200" stroke="currentColor" stroke-opacity=".08"></path>
      <path d="M10 22h200" stroke="currentColor" stroke-opacity=".06"></path>
    </svg>`;
  }
  if (kind === 'scatter') {
    return `<svg class="s9-prop-glyph" viewBox="0 0 220 96" fill="none" aria-hidden="true">
      <path d="M8 38h204" stroke="currentColor" stroke-opacity=".14" stroke-dasharray="5 5"></path>
      <path d="M34 76V54" stroke="currentColor" stroke-width="2"></path>
      <circle cx="34" cy="51" r="3" fill="currentColor"></circle>
      <path d="M186 76V54" stroke="currentColor" stroke-width="2"></path>
      <circle cx="186" cy="51" r="3" fill="currentColor"></circle>
      <path d="M40 50l52-18 46 6 46 16" stroke="currentColor" stroke-width="1.8" stroke-dasharray="5 5" stroke-linejoin="round"></path>
      <path d="M40 50c28 15 52 18 74 2s48-14 72 4" stroke="currentColor" stroke-opacity=".3" stroke-dasharray="3 6"></path>
      <circle cx="91" cy="31" r="1.8" fill="currentColor"></circle>
      <circle cx="99" cy="27" r="1.3" fill="currentColor"></circle>
      <circle cx="112" cy="31" r="1.5" fill="currentColor"></circle>
      <circle cx="138" cy="37" r="1.4" fill="currentColor"></circle>
      <path d="M8 86h204" stroke="currentColor" stroke-opacity=".2"></path>
    </svg>`;
  }
  return `<svg class="s9-prop-glyph" viewBox="0 0 220 96" fill="none" aria-hidden="true">
    <path d="M8 74h204" stroke="currentColor" stroke-opacity=".24"></path>
    <path d="M32 74V52" stroke="currentColor" stroke-width="2"></path>
    <circle cx="32" cy="49" r="3" fill="currentColor"></circle>
    <path d="M39 55c24-6 44-2 62 4s40 6 58 0 24-4 34 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path>
    <path d="M39 63c26-4 48-2 64 3s40 5 58 0 22-3 32 0" stroke="currentColor" stroke-opacity=".32" stroke-linecap="round"></path>
    <path d="M188 59l7 3-7 3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path>
    <path d="M8 86h204" stroke="currentColor" stroke-opacity=".12"></path>
  </svg>`;
};

/* 页头剖面仪：按高度自上而下排 F2 → D；条带高度只是示意，不是等比高度轴。 */
S9.propSoundingRow = (l) => `<li class="s9-prop-snd-row" data-tone="${l.tone}" style="--band:${l.band}px">
  <span class="s9-prop-snd-code s9-mono">${escText(l.key)}</span>
  <span class="s9-prop-snd-read">
    <span class="s9-prop-snd-name">${escText(l.name)}</span>
    <span class="s9-prop-snd-range s9-mono">${escText(l.range)}</span>
  </span>
  <span class="s9-prop-snd-state" data-state="${l.stateKey}">${l.state ? escText(l.state) : '—'}</span>
</li>`;

S9.B.pg_propagation = () => {
  const P = S9.PROP_COUNT;
  const contract = S9.routeDataContract('/propagation', 'propagation');
  const topDown = [...S9.PROP_LAYERS].reverse();

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-prop-head" ${S9.attrI(1)}>
    <div class="s9-prop-head-main">
      <span class="s9-prop-kicker s9-mono">PROPAGATION / IONOSPHERE</span>
      <div class="s9-prop-title-row">
        <h2 class="s9-h s9-prop-title">传播与电离层</h2>
        <span class="s9-prop-title-en s9-mono">IONOSPHERE &amp; PROPAGATION</span>
        <span class="s9-prop-count s9-mono">${P.layers} 层 · ${P.modes} 方式 · ${P.concepts} 概念 · ${P.tips} 要点 · ${P.text} 条原文</span>
      </div>
      <p class="s9-prop-sub">电离层分层 · 传播方式 · 关键概念</p>
      <p class="s9-prop-scope">只做静态速查：先看高度分层，再看信号走哪条路、哪些概念决定「能不能通」。传播预测 / 特殊传播 / 太阳活动分别属于 /muf、/special-prop、/solar；页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
    </div>
    <div class="s9-prop-head-side">
      <div class="s9-prop-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-prop-snd">
        <div class="s9-prop-snd-head"><span>剖面 / SOUNDING</span><span class="s9-mono">${P.layers} 层</span></div>
        <ol class="s9-prop-snd-list" aria-label="电离层剖面：F2 到 D">${topDown.map(S9.propSoundingRow).join('')}</ol>
        <p class="s9-prop-snd-note">自上而下 F2 → D；条带高度为示意，不是等比高度轴。昼夜旗标只取原文明确写出的层。</p>
      </div>
    </div>
  </div>`;

  /* ---------- 01 电离层剖面 ---------- */
  const layer = (l) => `<li class="s9-prop-layer" data-layer="${l.key.toLowerCase()}" data-tone="${l.tone}">
    <div class="s9-prop-layer-key">
      <span class="s9-prop-layer-code s9-mono">${escText(l.key)}</span>
      <span class="s9-prop-layer-alt s9-mono">${escText(l.range)}</span>
    </div>
    <div class="s9-prop-layer-main">
      <div class="s9-prop-layer-head">
        <h3>${escText(l.name)}</h3>
        <span class="s9-prop-layer-en s9-mono">${escText(l.en)}</span>
        ${l.state ? `<span class="s9-prop-layer-flag">${escText(l.state)}</span>` : ''}
        <span class="s9-prop-layer-role">${escText(l.role)}</span>
      </div>
      <p>${escText(l.desc)}</p>
      <div class="s9-prop-layer-keys"><span>${escText(l.note)}</span></div>
    </div>
  </li>`;

  const layers = `${F.panel('', '', `
    <ol class="s9-prop-layer-list">${topDown.map(layer).join('')}</ol>
    <div class="s9-prop-layers-foot">${F.note('高度轴按层界标注，条带高度非等比例；四层名称、高度与说明逐字取 crates/core。原文顺序为 D → E → F1 → F2（自下而上），本板按高度自上而下重排，内容未改写。')}</div>
  `, { className: 's9-prop-layers', attrs: `aria-label="01 电离层剖面" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 电离层剖面 / LAYER PROFILE', `${P.layers} 层 · 自高到低 · 原文照录`) })}`;

  /* ---------- 02 传播方式 ---------- */
  const mode = (m) => `<article class="s9-prop-path" data-mode="${m.key}" data-tone="${m.tone}">
    <div class="s9-prop-path-top">
      <span class="s9-prop-path-no s9-mono">${escText(m.no)}</span>
      <span class="s9-prop-path-en s9-mono">${escText(m.en)}</span>
      <span class="s9-prop-path-band">${escText(m.band)}</span>
    </div>
    ${S9.propGlyph(m.glyph)}
    <h3>${escText(m.name)}</h3>
    <p>${escText(m.desc)}</p>
    <div class="s9-prop-path-tags">${F.tag(m.reach)}${F.tag(m.scan)}</div>
  </article>`;

  const paths = `${F.panel('', '', `
    <div class="s9-prop-path-grid">${S9.PROP_MODES.map(mode).join('')}</div>
    <div class="s9-prop-paths-foot">${F.note('示意图只表达「沿地 / 反射 / 视距 / 散射」四种路径形态，不表示频率、距离、仰角或链路预算；频段与距离旗标只摘各条说明原文。')}</div>
  `, { className: 's9-prop-paths', attrs: `aria-label="02 传播方式" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 传播方式 / PATHS', `${P.modes} 种 · 频段与距离`) })}`;

  /* ---------- 03 关键概念 ---------- */
  const concept = (c) => `<article class="s9-prop-concept" data-tone="${c.tone}">
    <span class="s9-prop-concept-no s9-mono">${escText(c.no)}</span>
    <div class="s9-prop-concept-main">
      <div class="s9-prop-concept-top">
        <span class="s9-prop-concept-cat">${escText(c.cat)}</span>
        <span class="s9-prop-concept-key s9-mono">${escText(c.key)}</span>
      </div>
      <h3>${escText(c.term)}</h3>
      <p>${escText(c.desc)}</p>
    </div>
  </article>`;

  const concepts = `${F.panel('', '', `
    <div class="s9-prop-concept-grid">${S9.PROP_CONCEPTS.map(concept).join('')}</div>
    <div class="s9-prop-concepts-foot">${F.note('分类与术语键只是呈现层：前三条回答「能不能反射」，中三条回答「落到哪里、稳不稳」，后四条回答「为什么变化、哪里有例外」。原文整句仍是判据。')}</div>
  `, { className: 's9-prop-concepts', attrs: `aria-label="03 关键概念" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 关键概念 / CONCEPT INDEX', `${P.concepts} 条 · 原文照录`) })}`;

  /* ---------- 04 低频段 ---------- */
  const tip = (t, i) => `<li class="s9-prop-low-item">
    <span class="s9-prop-low-no s9-mono">0${i + 1}</span>
    <div class="s9-prop-low-main">
      <span class="s9-prop-low-tag">${escText(t.tag)}</span>
      <p>${escText(t.text)}</p>
    </div>
  </li>`;

  const low = `${F.panel('', '', `
    <div class="s9-prop-low-body">
      <div class="s9-prop-low-figure">
        <span class="s9-prop-low-kicker s9-mono">DX / LOW BAND</span>
        <div class="s9-prop-low-read"><span>160</span><i class="s9-mono">m</i><b>/</b><span>80</span><i class="s9-mono">m</i></div>
        <p class="s9-prop-low-caption">冬季 · 灰线 · 吸收 · 弱信号</p>
        <div class="s9-prop-low-tags">${['冬季', '灰线', '吸收', '接收'].map(t => F.tag(t)).join('')}</div>
      </div>
      <ol class="s9-prop-low-list">${S9.PROP_LOW_TIPS.map(tip).join('')}</ol>
    </div>
    <div class="s9-prop-low-foot">${F.note('四条要点逐字取 crates/core；旗标只取原文里的词。本页不提供噪声模型、传播预测或天线建议。')}</div>
  `, { className: 's9-prop-low', attrs: `aria-label="04 低频段 DX 要点" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('04 低频段 / LOW BAND', '160m / 80m · 4 条 DX 要点') })}`;

  /* ---------- 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-prop-after-body">
      <div class="s9-prop-after-cell">
        <div class="s9-prop-after-head">
          <span class="s9-prop-after-no s9-mono">01</span>
          <span class="s9-prop-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-prop-after-figure"><span class="s9-prop-after-num">3</span><span class="s9-prop-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /propagation → 传播 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-prop-after-cell">
        <div class="s9-prop-after-head">
          <span class="s9-prop-after-no s9-mono">02</span>
          <span class="s9-prop-after-flag s9-mono">静态登记</span>
        </div>
        <h3>相关主题</h3>
        <div class="s9-prop-topics">${S9.PROP_RELATED.map(t => F.tag(t)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-prop-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-prop-after', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-prop-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-prop-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-prop-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-prop-layouts">
      ${layoutCard('桌面', '', '≥ 1100px', '页头左文右剖面仪；01 剖面四层，层码与说明两栏；02 路径 2×2；03 概念两列 10 条；04 低频段左读数右清单。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '页头纵排，剖面仪整宽四行；01 层码列收窄；02 路径 2×2；03 概念两列；04 低频段仍左右分栏。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；01 层码与说明上下排；02 路径单列，721–361 左图右文、360 上图下文；03 概念单列；04 低频段读数在上、清单在下；页尾两格纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-prop-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-prop-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-prop-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('电离层分层'), `${P.layers} 条：名称 / 高度 / 说明`, 'ham_web_core::propagation::LAYERS', F.badge('静态数据', 'accent')],
          [F.mono('传播方式'), `${P.modes} 条：名称 / 说明`, 'PROPAGATION_MODES', F.badge('静态数据', 'accent')],
          [F.mono('关键概念'), `${P.concepts} 条：术语 / 定义`, 'CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('低频段要点'), `${P.tips} 条：160m / 80m DX 建议`, 'LOW_BAND_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('昼夜 / 分类旗标'), '仅白天 / 昼夜 / 吸收 / 反射 / 太阳 / 频率 / 路径 / 扰动 / 异常', '设计板派生 · 只取原文词', F.badge('派生')],
          [F.mono('术语键'), 'MUF = foF2 × sec(i) / 4000 km / 2000 km / G1–G5 / 5–8 月', '设计板派生 · 原文数字', F.badge('派生')],
          [F.mono('路径示意图'), '沿地 / 反射 / 视距 / 散射四种形态', '设计板绘制 · 非链路预算', F.badge('示意样本')],
          [F.mono('页尾自测'), '/propagation → 传播，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可为空')],
          [F.mono('相关主题'), `${P.related} 条：传播预测 / 特殊传播 / 太阳活动`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${P.layers} 层 + ${P.modes} 方式 + ${P.concepts} 概念 = 18 条入索引`, 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'propagation.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（单测断言四表非空）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('层号、昼夜旗标、术语键、概念分类、低频段旗标与路径示意图都是版式层：core 只有 4 + 4 + 10 + 4 条原文；派生层不改写任何读数。')}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-prop-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-prop-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 剖面 → 02 路径 → 03 概念 → 04 低频段 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${P.layers} 层 + ${P.modes} 种方式 + ${P.concepts} 条概念 + ${P.tips} 条要点；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。`],
          ['相邻页面', '/muf 传播预测；/special-prop 特殊传播；/solar 太阳活动；/frequencies 常用频率。本页只做静态速查。'],
          ['覆盖路由', '/propagation · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-prop-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-prop-page">
    ${head}
    ${layers}
    ${paths}
    ${concepts}
    ${low}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
