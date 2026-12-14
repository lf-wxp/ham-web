/* S9 CONSOLE · s9/src/pages/pg_nvis.js · NVIS 近垂直入射天波（/nvis）页面级板
   功能基线：crates/app/src/pages/nvis.rs
   + crates/core/src/nvis.rs::{NVIS_CONCEPTS, NVIS_TIPS}
   + 路由外壳追加的「自测 3 题」（/nvis → 天线）与「相关主题」3 条。
   版面：页头（身份 + 天顶盘）→ 01 垂直路径（核心概念 01–02）
        → 02 频率窗口（核心概念 03–04）→ 03 低架天线（核心概念 05）
        → 04 应用与要点（4 条）→ 页尾位置
        → 版式状态 / 数据契约 / 族级参考。

   5 条核心概念与 4 条要点都是 crates/core 的逐字快照。
   天顶覆盖盘、垂直路径剖面、昼夜波段窗、三种低架形态与取舍条只服务扫读，
   原文整句仍在每一条里。页面本身没有输入、判分、筛选、详情、存储或请求；
   页尾两个外壳块只标位置。真实口径与差异见 docs/design/modern/s9-nvis-page-redesign.md。 */

/* crates/core/src/nvis.rs::NVIS_CONCEPTS（5 条，术语 / 说明逐字照录）。
   slot / tone / key / en 是版式派生：slot 决定落点，key 只摘原文里的词与数字。 */
S9.NVIS_CONCEPTS = [
  {
    no: '01',
    term: 'NVIS',
    en: 'NEAR VERTICAL INCIDENCE SKYWAVE',
    desc: 'Near Vertical Incidence Skywave，近垂直入射天波。',
    slot: 'path',
    key: '0–500 km 盲区补位',
    tone: 'accent',
  },
  {
    no: '02',
    term: '原理',
    en: 'PRINCIPLE',
    desc: '天线向正上方辐射，经电离层近乎垂直反射，覆盖 0–500km 地波盲区。',
    slot: 'path',
    key: '正上方 · 近乎垂直反射',
    tone: 'blue',
  },
  {
    no: '03',
    term: '适用频率',
    en: 'USABLE FREQUENCIES',
    desc: '通常 1.8–7.5 MHz，取决于当时电离层临界频率。',
    slot: 'freq',
    key: '1.8–7.5 MHz',
    tone: 'gold',
  },
  {
    no: '04',
    term: '典型波段',
    en: 'TYPICAL BANDS',
    desc: '白天 40m / 60m，夜间 80m / 160m。',
    slot: 'freq',
    key: '昼 40/60 · 夜 80/160',
    tone: 'gold',
  },
  {
    no: '05',
    term: '天线形态',
    en: 'ANTENNA FORMS',
    desc: '低架设的偶极、倒 V 或环形天线，架高约 1/10–1/4 波长。',
    slot: 'antenna',
    key: '1/10–1/4 λ · 低架',
    tone: 'green',
  },
];

/* crates/core/src/nvis.rs::NVIS_TIPS（4 条，逐字照录）。
   tag / key / tone 只取原文里的词，用来扫读。 */
S9.NVIS_TIPS = [
  {
    no: '01',
    tag: '应急',
    key: '应急 · 山区 · 城市',
    text: '应急通信与山区、城市近距离通信的理想方案，无地波盲区。',
    tone: 'accent',
  },
  {
    no: '02',
    tag: '取舍',
    key: '低架 · 主瓣朝上 · 牺牲 DX',
    text: '天线架设低（数米），主瓣朝上，牺牲远距离 DX 能力换取近距离覆盖。',
    tone: 'gold',
  },
  {
    no: '03',
    tag: '增强',
    key: '地面 / 金属网',
    text: '地面或金属网作反射面可增强向上辐射。',
    tone: 'green',
  },
  {
    no: '04',
    tag: '选段',
    key: '临界频率 · 过高穿透',
    text: '根据实时临界频率选择波段，频率过高会穿透电离层失去反射。',
    tone: 'blue',
  },
];

/* core::related::RELATED['/nvis']（3 条，顺序照录）。 */
S9.NVIS_RELATED = ['传播与电离层', '天线型式', 'SOTA / POTA'];

S9.NVIS_COUNT = {
  concepts: S9.NVIS_CONCEPTS.length,
  tips: S9.NVIS_TIPS.length,
  related: S9.NVIS_RELATED.length,
  text: S9.NVIS_CONCEPTS.length + S9.NVIS_TIPS.length,
};

/* 天顶覆盖盘：平面示意，同心环按原文 0–500 km 标注；不是方向图或场强图。 */
S9.nvisDisc = () => `<svg class="s9-nvis-disc-svg" viewBox="0 0 300 176" fill="none" aria-hidden="true" focusable="false">
  <circle class="s9-nvis-disc-fill" cx="150" cy="88" r="72"></circle>
  <circle class="s9-nvis-ring s9-nvis-ring--outer" cx="150" cy="88" r="72"></circle>
  <circle class="s9-nvis-ring" cx="150" cy="88" r="48"></circle>
  <circle class="s9-nvis-ring s9-nvis-ring--inner" cx="150" cy="88" r="24"></circle>
  <circle class="s9-nvis-station-ring" cx="150" cy="88" r="7"></circle>
  <circle class="s9-nvis-station" cx="150" cy="88" r="3.2"></circle>
  <path class="s9-nvis-beam" d="M150 82V18"></path>
  <path class="s9-nvis-beam-head" d="M145 18l5-9 5 9z"></path>
  <path class="s9-nvis-disc-tick" d="M150 10v6M78 88h-6M222 88h6M150 166v-6"></path>
</svg>`;

/* 垂直路径剖面：地面、低架偶极、近乎垂直的上行 / 下行射线、0–500 km 覆盖括号。
   只表达形态，不表示仰角、场强、频率或链路预算。 */
S9.nvisPath = () => `<svg class="s9-nvis-path-svg" viewBox="0 0 440 250" fill="none" aria-hidden="true" focusable="false">
  <path class="s9-nvis-sky" d="M16 46h408M16 54h408"></path>
  <path class="s9-nvis-ground" d="M16 200h408"></path>
  <path class="s9-nvis-hatch" d="M32 200l-8 8M64 200l-8 8M96 200l-8 8M128 200l-8 8M160 200l-8 8M192 200l-8 8M224 200l-8 8M256 200l-8 8M288 200l-8 8M320 200l-8 8M352 200l-8 8M384 200l-8 8M416 200l-8 8"></path>
  <path class="s9-nvis-mast" d="M220 200v-22"></path>
  <path class="s9-nvis-wire" d="M196 178h48"></path>
  <path class="s9-nvis-feed" d="M220 178v10"></path>
  <path class="s9-nvis-beam s9-nvis-beam--up" d="M216 176V52"></path>
  <path class="s9-nvis-beam s9-nvis-beam--down" d="M224 52v124"></path>
  <path class="s9-nvis-beam-head" d="M212 52l4-9 4 9z"></path>
  <path class="s9-nvis-reflect" d="M210 48q10-8 20 0"></path>
  <path class="s9-nvis-cover" d="M60 214h320"></path>
  <path class="s9-nvis-cover-tick" d="M60 208v12M380 208v12"></path>
  <path class="s9-nvis-height" d="M258 178v22"></path>
  <path class="s9-nvis-height-tick" d="M252 178h12M252 200h12"></path>
  <path class="s9-nvis-height-guide" d="M244 178h14M220 178h38"></path>
</svg>`;

/* 三种低架形态：只区分线的形状，不标振子长度、馈电点或增益。 */
S9.nvisForm = (kind) => {
  const glyph = {
    dipole: `<path class="s9-nvis-form-wire" d="M14 24h60"></path>
      <path class="s9-nvis-form-feed" d="M44 24v22"></path>`,
    vee: `<path class="s9-nvis-form-wire" d="M16 38l28-18 28 18"></path>
      <path class="s9-nvis-form-feed" d="M44 20v26"></path>`,
    loop: `<rect class="s9-nvis-form-wire" x="28" y="14" width="32" height="26" rx="6"></rect>
      <path class="s9-nvis-form-feed" d="M44 40v6"></path>`,
  }[kind] || '';
  return `<svg class="s9-nvis-form-svg" viewBox="0 0 88 56" fill="none" aria-hidden="true" focusable="false">
    <path class="s9-nvis-form-ground" d="M6 48h76"></path>
    ${glyph}
  </svg>`;
};

/* 架高剖面：地面 + 低架振子 + 1/10–1/4 λ 括号；不标米数。
   宽扁比例让「低架」在版式上真的显得低，而不是一张大半是天空的方图。 */
S9.nvisHeight = () => `<svg class="s9-nvis-height-svg" viewBox="0 0 360 104" fill="none" aria-hidden="true" focusable="false">
  <path class="s9-nvis-ground" d="M12 84h336"></path>
  <path class="s9-nvis-hatch" d="M28 84l-8 8M60 84l-8 8M92 84l-8 8M124 84l-8 8M156 84l-8 8M188 84l-8 8M220 84l-8 8M252 84l-8 8M284 84l-8 8M316 84l-8 8M348 84l-8 8"></path>
  <path class="s9-nvis-mast" d="M180 84V56"></path>
  <path class="s9-nvis-wire" d="M156 56h48"></path>
  <path class="s9-nvis-feed" d="M180 56v10"></path>
  <path class="s9-nvis-height" d="M214 56v28"></path>
  <path class="s9-nvis-height-tick" d="M208 56h12M208 84h12"></path>
  <path class="s9-nvis-height-guide" d="M186 56h28"></path>
</svg>`;

S9.B.pg_nvis = () => {
  const P = S9.NVIS_COUNT;
  const contract = S9.routeDataContract('/nvis', 'antennas');
  const pathConcepts = S9.NVIS_CONCEPTS.filter(c => c.slot === 'path');
  const freqConcepts = S9.NVIS_CONCEPTS.filter(c => c.slot === 'freq');
  const antennaConcept = S9.NVIS_CONCEPTS.find(c => c.slot === 'antenna');

  const concept = (c) => `<article class="s9-nvis-concept" data-tone="${c.tone}">
    <div class="s9-nvis-concept-top">
      <span class="s9-nvis-concept-no s9-mono">${escText(c.no)}</span>
      <span class="s9-nvis-concept-key s9-mono">${escText(c.key)}</span>
    </div>
    <h3>${escText(c.term)}<span class="s9-nvis-concept-en s9-mono">${escText(c.en)}</span></h3>
    <p>${escText(c.desc)}</p>
  </article>`;

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-nvis-head" ${S9.attrI(1)}>
    <div class="s9-nvis-head-main">
      <span class="s9-nvis-kicker s9-mono">NVIS / ZENITH</span>
      <div class="s9-nvis-title-row">
        <h2 class="s9-h s9-nvis-title">NVIS 近垂直入射天波</h2>
        <span class="s9-nvis-title-en s9-mono">NEAR VERTICAL INCIDENCE SKYWAVE</span>
        <span class="s9-nvis-count s9-mono">${P.concepts} 概念 · ${P.tips} 要点 · ${P.text} 条原文</span>
      </div>
      <p class="s9-nvis-sub">近距离盲区通信的天线技术</p>
      <p class="s9-nvis-scope">只做静态速查：一条指向天顶的路径、一扇昼夜波段窗、一种低架天线。传播与电离层 / 天线型式 / SOTA·POTA 分别属于 /propagation、/antennas、/portable；页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
      <div class="s9-nvis-facts">
        <div class="s9-nvis-fact"><span>可用频率</span><b class="s9-mono">1.8–7.5</b><i>MHz</i></div>
        <div class="s9-nvis-fact"><span>架高</span><b class="s9-mono">1/10–1/4</b><i>λ</i></div>
        <div class="s9-nvis-fact"><span>波段</span><b>昼 40m/60m · 夜 80m/160m</b></div>
      </div>
    </div>
    <div class="s9-nvis-head-side">
      <div class="s9-nvis-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-nvis-disc">
        <div class="s9-nvis-disc-head"><span>天顶盘 / ZENITH</span><span class="s9-mono">PLAN / 平面</span></div>
        <div class="s9-nvis-disc-body">
          ${S9.nvisDisc()}
          <div class="s9-nvis-disc-axis" aria-hidden="true">
            <span class="s9-mono"><i class="s9-nvis-disc-dot"></i>0</span>
            <span class="s9-mono"><i class="s9-nvis-disc-key"></i>250</span>
            <span class="s9-mono"><i class="s9-nvis-disc-key s9-nvis-disc-key--outer"></i>500 km</span>
          </div>
        </div>
        <div class="s9-nvis-disc-read">
          <div class="s9-nvis-disc-cell"><span>覆盖</span><b class="s9-mono">0–500</b><i>km</i></div>
          <div class="s9-nvis-disc-cell"><span>入射</span><b>近垂直</b></div>
        </div>
        <p class="s9-nvis-disc-note">盘为平面示意：0 / 250 / 500 km 是刻度，覆盖范围按原文 0–500 km 标注；不代表方向图、场强或链路预算。</p>
      </div>
    </div>
  </div>`;

  /* ---------- 01 垂直路径 ---------- */
  const path = `${F.panel('', '', `
    <div class="s9-nvis-path-body">
      <div class="s9-nvis-path-figure">
        ${S9.nvisPath()}
        <div class="s9-nvis-legend" aria-hidden="true">
          <span><i data-key="sky"></i>电离层反射</span>
          <span><i data-key="beam"></i>近垂直入射</span>
          <span><i data-key="cover"></i>0–500 km 覆盖</span>
        </div>
        <p class="s9-nvis-figure-note">剖面示意：不按距离比例，不表示仰角、场强、频率或链路预算。</p>
      </div>
      <div class="s9-nvis-path-main">
        ${pathConcepts.map(concept).join('')}
        <div class="s9-nvis-flow" aria-label="原理读法">
          <span class="s9-nvis-flow-kicker s9-mono">READ / 读法</span>
          <ol>
            <li><span class="s9-mono">01</span><b>天线向正上方辐射</b></li>
            <li><span class="s9-mono">02</span><b>经电离层近乎垂直反射</b></li>
            <li><span class="s9-mono">03</span><b>覆盖 0–500km 地波盲区</b></li>
          </ol>
          <p class="s9-nvis-figure-note">三步按原理原句拆读，不是新的计算。</p>
        </div>
      </div>
    </div>
    <div class="s9-nvis-foot">${F.note('NVIS 的定义与原理逐字取 crates/core；“0–500 km 盲区补位”“正上方 · 近乎垂直反射”只是把原文里的词提到可扫读的位置。')}</div>
  `, { className: 's9-nvis-path', attrs: `aria-label="01 垂直路径" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 垂直路径 / VERTICAL PATH', `核心概念 ${pathConcepts[0].no}–${pathConcepts[1].no} · 原文照录`) })}`;

  /* ---------- 02 频率窗口 ---------- */
  const freq = `${F.panel('', '', `
    <div class="s9-nvis-freq-body">
      <div class="s9-nvis-freq-figure">
        <span class="s9-nvis-freq-kicker s9-mono">USABLE / WINDOW</span>
        <div class="s9-nvis-freq-read"><span>1.8</span><b>–</b><span>7.5</span><i class="s9-mono">MHz</i></div>
        <p class="s9-nvis-freq-caption">适用频率区间；实际取哪一段取决于当时电离层临界频率。</p>
        <div class="s9-nvis-freq-window">
          <div class="s9-nvis-freq-row" data-tone="gold">
            <span class="s9-nvis-freq-day s9-mono">DAY / 昼</span>
            <b class="s9-mono">40m</b><b class="s9-mono">60m</b>
          </div>
          <div class="s9-nvis-freq-row" data-tone="blue">
            <span class="s9-nvis-freq-day s9-mono">NIGHT / 夜</span>
            <b class="s9-mono">80m</b><b class="s9-mono">160m</b>
          </div>
        </div>
        <p class="s9-nvis-figure-note">波段窗只重排“白天 40m / 60m，夜间 80m / 160m”，不表示具体时刻。</p>
      </div>
      <div class="s9-nvis-freq-main">
        ${freqConcepts.map(concept).join('')}
      </div>
    </div>
    <div class="s9-nvis-foot">${F.note('1.8–7.5 MHz 与昼夜波段逐字取 crates/core；窗口行只把原文里的四个波段名提到可扫读的位置，不新增波段边界或时刻表。')}</div>
  `, { className: 's9-nvis-freq', attrs: `aria-label="02 频率窗口" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 频率窗口 / FREQUENCY WINDOW', `核心概念 ${freqConcepts[0].no}–${freqConcepts[1].no} · 1 个 MHz 读数`) })}`;

  /* ---------- 03 低架天线 ---------- */
  const form = (kind, label) => `<div class="s9-nvis-form" data-form="${kind}">
    ${S9.nvisForm(kind)}
    <span>${escText(label)}</span>
  </div>`;

  const low = `${F.panel('', '', `
    <div class="s9-nvis-low-body">
      <div class="s9-nvis-low-figure">
        <span class="s9-nvis-low-kicker s9-mono">HEIGHT / WAVELENGTH</span>
        <div class="s9-nvis-low-read"><span>1/10</span><b>–</b><span>1/4</span><i class="s9-mono">λ</i></div>
        ${S9.nvisHeight()}
        <p class="s9-nvis-figure-note">架高区间按波长计；示意剖面不标具体米数。</p>
      </div>
      <div class="s9-nvis-low-main">
        ${concept(antennaConcept)}
        <div class="s9-nvis-forms">
          ${form('dipole', '偶极')}
          ${form('vee', '倒 V')}
          ${form('loop', '环形')}
        </div>
        <p class="s9-nvis-low-note">三种形态只是原文列举；本页不提供振子长度、馈电或匹配计算。</p>
      </div>
    </div>
  `, { className: 's9-nvis-low', attrs: `aria-label="03 低架天线" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 低架天线 / LOW WIRE', `核心概念 ${antennaConcept.no} · 3 种形态`) })}`;

  /* ---------- 04 应用与要点 ---------- */
  const tip = (t) => `<li class="s9-nvis-note" data-tone="${t.tone}">
    <span class="s9-nvis-note-no s9-mono">${escText(t.no)}</span>
    <div class="s9-nvis-note-main">
      <div class="s9-nvis-note-head">
        <span class="s9-nvis-note-tag">${escText(t.tag)}</span>
        <span class="s9-nvis-note-key s9-mono">${escText(t.key)}</span>
      </div>
      <p>${escText(t.text)}</p>
    </div>
  </li>`;

  const notes = `${F.panel('', '', `
    <div class="s9-nvis-notes-body">
      <div class="s9-nvis-trade">
        <span class="s9-nvis-trade-kicker s9-mono">TRADE-OFF / 取舍</span>
        <div class="s9-nvis-trade-read"><span>0–500</span><i class="s9-mono">km</i></div>
        <p class="s9-nvis-trade-caption">地波盲区 → NVIS 覆盖</p>
        <div class="s9-nvis-trade-rows">
          <div><span>近距离覆盖</span><b class="s9-nvis-trade-up">↑</b></div>
          <div><span>远距离 DX</span><b class="s9-nvis-trade-down">↓</b></div>
        </div>
        <div class="s9-nvis-trade-tags">${['应急', '山区', '城市'].map(t => F.tag(t)).join('')}</div>
        <p class="s9-nvis-figure-note">只表达取舍方向，无刻度；原文见右侧 02。</p>
      </div>
      <ol class="s9-nvis-note-list">${S9.NVIS_TIPS.map(tip).join('')}</ol>
    </div>
    <div class="s9-nvis-foot">${F.note('四条要点逐字取 crates/core；应急 / 取舍 / 增强 / 选段四枚旗标只取原文里的词。本页不提供场强预测、天线计算或频率协调。')}</div>
  `, { className: 's9-nvis-notes', attrs: `aria-label="04 应用与要点" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('04 应用与要点 / FIELD NOTES', `${P.tips} 条 · 原文照录`) })}`;

  /* ---------- 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-nvis-after-body">
      <div class="s9-nvis-after-cell">
        <div class="s9-nvis-after-head">
          <span class="s9-nvis-after-no s9-mono">01</span>
          <span class="s9-nvis-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-nvis-after-figure"><span class="s9-nvis-after-num">3</span><span class="s9-nvis-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /nvis → 天线 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-nvis-after-cell">
        <div class="s9-nvis-after-head">
          <span class="s9-nvis-after-no s9-mono">02</span>
          <span class="s9-nvis-after-flag s9-mono">静态登记</span>
        </div>
        <div class="s9-nvis-after-figure"><span class="s9-nvis-after-num">${P.related}</span><span class="s9-nvis-after-unit s9-mono">条</span></div>
        <h3>相关主题</h3>
        <div class="s9-nvis-topics">${S9.NVIS_RELATED.map(t => F.tag(t)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-nvis-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-nvis-after', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-nvis-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-nvis-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-nvis-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-nvis-layouts">
      ${layoutCard('桌面', '', '≥ 1100px', '页头左文右天顶盘；01 路径左图右文；02 频率左读数右概念；03 低架左架高右形态；04 取舍条在左、四条要点在右。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '页头纵排，天顶盘整宽；01–04 仍左右分栏，左图宽度按 240–280px 收窄。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；01–04 全部单列，图在上、文在下；03 三种形态横排，04 取舍条在上、要点在下。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-nvis-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-nvis-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-nvis-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('核心概念'), `${P.concepts} 条：术语 / 说明`, 'ham_web_core::nvis::NVIS_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('应用与要点'), `${P.tips} 条：应急 / 取舍 / 增强 / 选段`, 'NVIS_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('天顶覆盖盘'), '0 / 250 / 500 km 同心环 + 近垂直射线', '设计板绘制 · 非方向图 / 场强图', F.badge('示意样本')],
          [F.mono('垂直路径剖面'), '电离层 / 低架偶极 / 0–500 km 覆盖括号', '设计板绘制 · 非链路预算', F.badge('示意样本')],
          [F.mono('频率窗口'), '1.8–7.5 MHz + 昼 40/60 · 夜 80/160', '原文摘录 · 呈现派生', F.badge('派生')],
          [F.mono('低架形态'), '偶极 / 倒 V / 环形 + 1/10–1/4 λ', '原文摘录 · 呈现派生', F.badge('派生')],
          [F.mono('页尾自测'), '/nvis → 天线，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可为空')],
          [F.mono('相关主题'), `${P.related} 条：传播与电离层 / 天线型式 / SOTA · POTA`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${P.concepts} 概念 + ${P.tips} 要点 = ${P.text} 条入索引`, 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'nvis.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（nvis_data_populated 断言）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('覆盖盘、路径剖面、昼夜波段窗、低架形态与取舍条都是版式层：core 只有 5 + 4 条原文；派生层不改写任何读数。')}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-nvis-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-nvis-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 天顶盘）→ 01 垂直路径 → 02 频率窗口 → 03 低架天线 → 04 应用与要点 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${P.concepts} 条概念 + ${P.tips} 条要点；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。`],
          ['相邻页面', '/propagation 传播与电离层；/antennas 天线型式；/portable SOTA / POTA；/nec 的 NVIS 覆盖图属于工具页。本页只做静态速查。'],
          ['覆盖路由', '/nvis · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-nvis-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-nvis-page">
    ${head}
    ${path}
    ${freq}
    ${low}
    ${notes}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
