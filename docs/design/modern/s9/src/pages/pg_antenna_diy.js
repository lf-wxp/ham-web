/* S9 CONSOLE · s9/src/pages/pg_antenna_diy.js · 天线 DIY（/antenna-diy）页面级板
   功能基线：crates/app/src/pages/antenna_diy.rs
   + crates/core/src/antenna_diy.rs::DIY_ANTENNAS（4 条：天线 / 材料 / 尺寸估算 / 说明 / .nec 模板 id）
   + crates/app/src/components/nec_template_link.rs（「在求解器中打开」，tooltip 为模板名）
   + 路由外壳：/antenna-diy → topic_quiz 分类「天线」（自测 3 题）与 related 3 条。
   版面：页头（身份 + 长度关系图 + 读法）→ 4 项读数 → 01 工单册（4 张施工单）
        → 02 尺寸同源 → 03 模型交接 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级。

   四条天线、材料、尺寸估算与说明逐字照录 core；工单号、λ 标签、2:1 同源、
   长度关系图与模型台账只服务扫读，原文整句仍在工单里。
   真实口径与差异见 docs/design/modern/s9-antenna-diy-page-redesign.md。 */

/* ---------- 数据：4 条方案（name / material / size / desc 逐字照录 core） ----------
   lambda / tag 是呈现派生：λ 标签只摘名称或尺寸原文里的分数，不补原文没有的系数。
   model 来自 nec_templates 的名称，对应 NecTemplateLink 的悬停提示。 ---------- */

S9.AD_BUILDS = [
  {
    no: 'B1',
    key: 'dipole',
    tone: 'accent',
    name: '半波偶极',
    lambda: '½λ',
    tag: '最易制作',
    material: '铜导线 / 振子管',
    size: '总长 143/f(MHz) 米，中点馈电',
    desc: '最易制作的基础天线，架设水平或倒 V。',
    template: 'dipole-14mhz',
    model: '半波偶极（14 MHz，架高 10 m）',
  },
  {
    no: 'B2',
    key: 'gp',
    tone: 'blue',
    name: '四分之一波长 GP',
    lambda: '¼λ',
    tag: '与 143/f 同源',
    material: '金属杆 + 地网',
    size: '振子长 71.5/f(MHz) 米（与 143/f 同源），配 3–4 根地网',
    desc: 'VHF/UHF 基地台全向天线。',
    template: 'vertical-gp-2m',
    model: 'λ/4 垂直地网天线（2 m）',
  },
  {
    no: 'B3',
    key: 'jpole',
    tone: 'green',
    name: 'J 型天线',
    lambda: '¾λ',
    tag: '无需地网',
    material: '铜管或导线',
    size: '总长约 3λ/4，短臂 1λ/4',
    desc: '无需地网，适合 2m/70cm。',
    template: 'j-pole-2m',
    model: 'J 型天线（2 m）',
  },
  {
    no: 'B4',
    key: 'yagi',
    tone: 'gold',
    name: '2m 八木',
    lambda: '0.44–0.52λ',
    tag: '定向高增益',
    material: '铝管',
    size: '反射器约 0.52λ（须比半波长长 3%–5%）、振子约 0.47λ、引向器约 0.44λ',
    desc: '定向高增益，卫星与远距离通联。',
    template: 'yagi3-2m',
    model: '三单元八木（2 m）',
  },
];

/* 页头长度关系图：只画原文写出的 2:1 与 λ 分数，不画频率下的米数。 */
S9.AD_RELATIONS = [
  { no: 'B1', name: '半波偶极', tone: 'accent', value: '143/f', mode: 'ratio', width: 100 },
  { no: 'B2', name: 'λ/4 GP', tone: 'blue', value: '71.5/f', mode: 'ratio', width: 50 },
  { no: 'B3', name: 'J 型', tone: 'green', value: '3λ/4 · 1λ/4', mode: 'lambda', width: 75, mark: 25 },
  {
    no: 'B4',
    name: '2m 八木',
    tone: 'gold',
    value: '0.52 / 0.47 / 0.44λ',
    mode: 'lambda',
    dots: [52, 47, 44],
  },
];

/* 模型台账：模板 id 与求解器侧名称；模型名逐字来自 nec_templates。 */
S9.AD_MODELS = S9.AD_BUILDS.map((b) => ({
  no: b.no,
  tone: b.tone,
  name: b.name,
  template: b.template,
  model: b.model,
}));

S9.AD_TEXT = {
  kicker: 'ANTENNA / BUILD SHEET',
  title: '天线 DIY',
  en: 'DIY ANTENNAS',
  sub: '偶极 · GP · J 型 · 八木 尺寸估算',
  register: '01 工单册 / BUILD REGISTER',
  origin: '02 尺寸同源 / ONE ORIGIN',
  handoff: '03 模型交接 / INTO THE SOLVER',
  after: '04 页尾 / AFTER',
};

S9.AD_COUNT = {
  builds: S9.AD_BUILDS.length,
  models: S9.AD_MODELS.length,
  segments: S9.AD_BUILDS.length * 4,
  related: 3,
};

/* ---------- 渲染：页头长度关系图 ---------- */

S9.adFigureRow = (r) => {
  let track = '';
  if (r.mode === 'ratio') {
    track = `<i class="s9-ad-lbar" style="width:${r.width}%"></i>`;
  } else if (r.dots) {
    track = r.dots
      .map((x, i) => `<i class="s9-ad-ldot" style="left:${x}%" data-i="${i + 1}"></i>`)
      .join('');
  } else {
    track = `<i class="s9-ad-lbar" style="width:${r.width}%"></i><i class="s9-ad-lmark" style="left:${r.mark}%"></i>`;
  }
  return `<div class="s9-ad-lrow" data-tone="${r.tone}">
    <span class="s9-ad-lname">${escText(r.name)}</span>
    <span class="s9-ad-ltrack" data-mode="${r.mode}" aria-hidden="true">${track}</span>
    <b class="s9-ad-lval s9-mono">${escText(r.value)}</b>
  </div>`;
};

S9.adFigure = () => {
  const label = '长度关系：半波偶极总长 143/f 是四分之一波长 GP 振子 71.5/f 的两倍；J 型总长约 3λ/4、短臂 1λ/4；2m 八木反射器 0.52λ、振子 0.47λ、引向器 0.44λ。条长只示意原文关系，不是比例尺。';
  return `<div class="s9-ad-figure" role="img" aria-label="${escText(label)}">
    <div class="s9-ad-figure-head"><span>长度关系 / LENGTH</span><span class="s9-mono">143 ÷ 2 = 71.5</span></div>
    <div class="s9-ad-figure-rows">${S9.AD_RELATIONS.map(S9.adFigureRow).join('')}</div>
    <div class="s9-ad-figure-legend" aria-hidden="true">
      <span><i class="s9-ad-lg-ratio"></i>143 / 71.5 = 2 : 1</span>
      <span><i class="s9-ad-lg-lambda"></i>λ 分数取自 J 型与八木原文</span>
    </div>
    <p class="s9-ad-figure-note">八木三点从左到右 = 反射器 0.52λ / 振子 0.47λ / 引向器 0.44λ；条长不表示实际米数。</p>
  </div>`;
};

/* ---------- 渲染：读数与工单 ---------- */


S9.adCard = (b) => `<article class="s9-ad-card" id="ad-${b.key}" data-tone="${b.tone}" data-build="${b.no}" aria-labelledby="ad-${b.key}-name">
  <header class="s9-ad-card-head">
    <span class="s9-ad-no s9-mono">${b.no}</span>
    <div class="s9-ad-card-id">
      <div class="s9-ad-name-row">
        <h4 class="s9-ad-name" id="ad-${b.key}-name">${escText(b.name)}</h4>
        <span class="s9-ad-lambda s9-mono">${escText(b.lambda)}</span>
      </div>
      <span class="s9-ad-tag">${escText(b.tag)}</span>
    </div>
  </header>
  <dl class="s9-ad-fields">
    <div class="s9-ad-field">
      <dt>材料</dt>
      <dd>${escText(b.material)}</dd>
    </div>
    <div class="s9-ad-field s9-ad-field--size">
      <dt>尺寸估算</dt>
      <dd class="s9-mono">${escText(b.size)}</dd>
    </div>
    <div class="s9-ad-field">
      <dt>说明</dt>
      <dd>${escText(b.desc)}</dd>
    </div>
  </dl>
  <footer class="s9-ad-card-foot">
    <span class="s9-ad-model">
      <i>求解器模型 · <span class="s9-mono">${escText(b.template)}</span></i>
      <b>${escText(b.model)}</b>
    </span>
    <a class="s9-ad-open" href="#/nec" data-act="go" data-board="nec" data-template="${escText(b.template)}" aria-label="在求解器中打开：${escText(b.model)}">
      在求解器中打开 <span aria-hidden="true">→</span>
    </a>
  </footer>
</article>`;

/* ---------- 渲染：尺寸同源 ---------- */

S9.adOrigin = () => {
  const eqRows = [
    { name: '半波偶极 · 总长', value: '143/f', width: 100, tone: 'accent' },
    { name: 'λ/4 GP · 振子', value: '71.5/f', width: 50, tone: 'blue' },
  ];
  const j = S9.AD_BUILDS.find((b) => b.key === 'jpole');
  const y = S9.AD_BUILDS.find((b) => b.key === 'yagi');
  return `<div class="s9-ad-origin-body">
    <div class="s9-ad-eq">
      <div class="s9-ad-eq-head"><span>同源公式 / SAME SOURCE</span><span class="s9-mono">143 ÷ 2 = 71.5</span></div>
      <div class="s9-ad-eq-main s9-mono" aria-hidden="true">143 <span>÷</span> 2 <span>=</span> 71.5</div>
      <div class="s9-ad-eq-rows">
        ${eqRows.map((r) => `<div class="s9-ad-eq-row" data-tone="${r.tone}">
          <span>${escText(r.name)}</span>
          <i class="s9-ad-eq-track" aria-hidden="true"><b style="width:${r.width}%"></b></i>
          <b class="s9-mono">${escText(r.value)}</b>
        </div>`).join('')}
      </div>
      <p>原文在 GP 行写明「与 143/f 同源」；两行长度是 2:1，不是两套独立公式。频率越高，两种尺寸都按同一比例变短。</p>
    </div>
    <div class="s9-ad-lambdas">
      <div class="s9-ad-lcard" data-tone="green">
        <div class="s9-ad-lcard-head"><span>J 型天线</span><b class="s9-mono">3λ/4 · 1λ/4</b></div>
        <div class="s9-ad-lcard-track" aria-hidden="true"><i style="width:75%"></i><em style="left:25%"></em></div>
        <p>${escText(j.size)}；短臂 1λ/4 是总长 3λ/4 中的一段。</p>
      </div>
      <div class="s9-ad-lcard" data-tone="gold">
        <div class="s9-ad-lcard-head"><span>2m 八木</span><b class="s9-mono">0.44–0.52λ</b></div>
        <div class="s9-ad-lcard-track" data-mode="dots" aria-hidden="true">
          <i class="s9-ad-ldot" style="left:52%"></i><i class="s9-ad-ldot" style="left:47%"></i><i class="s9-ad-ldot" style="left:44%"></i>
        </div>
        <p>反射器 0.52λ（须比半波长长 3%–5%）、振子 0.47λ、引向器 0.44λ；三个单元按 λ 分数给，不代入频率。</p>
      </div>
    </div>
  </div>`;
};

/* ---------- 渲染：模型交接 ---------- */

S9.adFlow = () => {
  const steps = [
    ['01', '点「在求解器中打开」', '工单卡底部'],
    ['02', '写入模板 id', 'localStorage · 一次性'],
    ['03', '跳到 /nec', '普通 <a href>'],
    ['04', '挂载时取走并清除', '刷新不重复加载'],
  ];
  return `<div class="s9-ad-flow" role="list" aria-label="模型交接四步">
    ${steps.map(([no, title, note], i) => `<div class="s9-ad-flow-step" role="listitem" data-step="${no}">
      <span class="s9-ad-flow-no s9-mono">${no}</span>
      <b>${escText(title)}</b>
      <i>${escText(note)}</i>
      ${i < steps.length - 1 ? '<span class="s9-ad-flow-arrow" aria-hidden="true">→</span>' : ''}
    </div>`).join('')}
  </div>`;
};

S9.adModelRow = (m) => `<div class="s9-ad-model-row" data-tone="${m.tone}">
  <span class="s9-ad-model-no s9-mono">${m.no}</span>
  <div class="s9-ad-model-main">
    <b>${escText(m.name)}</b>
    <i class="s9-mono">${escText(m.template)}</i>
  </div>
  <span class="s9-ad-model-name">${escText(m.model)}</span>
  <span class="s9-ad-model-state"><i></i>就绪</span>
</div>`;

S9.adModels = () => `<div class="s9-ad-models">
  <div class="s9-ad-models-head" aria-hidden="true"><span>工单</span><span>天线 / 模板 id</span><span>求解器侧名称</span><span>状态</span></div>
  ${S9.AD_MODELS.map(S9.adModelRow).join('')}
</div>`;

/* ---------- 页面板 ---------- */

S9.B.pg_antenna_diy = () => {
  const C = S9.AD_COUNT;
  const contract = S9.routeDataContract('/antenna-diy', 'antennas');
  const related = [
    ['/antennas', '天线型式'],
    ['/antenna-modeling', '天线建模'],
    ['/nvis', 'NVIS'],
  ];

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-ad-head" ${S9.attrI(1)}>
    <div class="s9-ad-head-main">
      <span class="s9-ad-kicker s9-mono">${S9.AD_TEXT.kicker}</span>
      <div class="s9-ad-title-row">
        <h2 class="s9-h s9-ad-title">${S9.AD_TEXT.title}</h2>
        <span class="s9-ad-title-en s9-mono">${S9.AD_TEXT.en}</span>
        <span class="s9-ad-count s9-mono">${C.builds} 种 · ${C.models} 模板 · ${C.segments} 段原文</span>
      </div>
      <p class="s9-ad-sub">${escText(S9.AD_TEXT.sub)}</p>
      <p class="s9-ad-intro">把四种经典自制天线拆成四张施工单：材料、尺寸估算、说明与可载入的 NEC 模型。尺寸公式逐字照录；工单号、λ 标签与 2:1 同源只服务扫读，不改写原文。页尾「自测 3 题」与「相关主题 ${C.related} 条」由路由外壳追加。</p>
      <div class="s9-ad-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-ad-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">01</b>读工单</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">02</b>对公式</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>进求解器</span>
      </div>
      <div class="s9-ad-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}<span class="s9-tag s9-ad-formula-tag">143/f ↔ 71.5/f</span></div>
      <p class="s9-ad-scope"><span class="s9-mono">SCOPE</span>只读速查 · 不含自动计算 / 采购清单 / 施工步骤，也不联网取器件参数。</p>
    </div>
    <div class="s9-ad-head-side">${S9.adFigure()}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-ad-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('ad', C.builds, '种', '经典自制天线', `${C.builds} 张工单 · 全表`, 'accent')}
    ${F.readoutCard('ad', C.models, '个', '可载入模型', `${C.models}/${C.builds} 挂 .nec 模板`, 'green')}
    ${F.readoutCard('ad', 2, '个', '同源公式', '143/f 与 71.5/f', 'blue')}
    ${F.readoutCard('ad', C.related, '条', '相关主题', '外壳追加 · 不复制', 'gold')}
  </div>`;

  /* ---------- 01 工单册 ---------- */
  const register = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ad-register-h">工单册：4 种经典自制天线</h3>
    <p class="s9-ad-intro-p">每张工单把「天线 / 材料 / 尺寸估算 / 说明 / 求解器模型」放回同一张纸：名称与尺寸用 mono，材料与说明用正文；工单号 B1–B4、λ 标签与色标是呈现派生。原文逐字照录，未补频率、未补米数。</p>
    <div class="s9-ad-grid">${S9.AD_BUILDS.map(S9.adCard).join('')}</div>
    <div class="s9-ad-foot">${F.note('4 条来自 ham_web_core::antenna_diy::DIY_ANTENNAS；antenna_diy_data_populated 断言四个字段非空、模板 id 指向真实 nec_templates。λ 标签只摘名称或尺寸原文里的分数；「最易制作 / 无需地网 / 定向高增益 / 与 143/f 同源」也都摘自说明或尺寸原文。')}</div>
  `, { className: 's9-ad-register', attrs: `aria-labelledby="ad-register-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.AD_TEXT.register, `${C.builds} 种 · 5 字段 · ${C.models}/${C.builds} 挂模型`) })}`;

  /* ---------- 02 尺寸同源 ---------- */
  const origin = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ad-origin-h">尺寸同源：143/f 与 71.5/f，以及 J 型与八木的 λ 分数</h3>
    <p class="s9-ad-intro-p">四条尺寸估算有两种写法：偶极与 GP 给频率除数，J 型与八木给 λ 分数。前者不是两个公式——143 与 71.5 是 2:1；后者不代入频率，本页也不补算。</p>
    ${S9.adOrigin()}
    <div class="s9-ad-foot">${F.note('2:1 由 143 ÷ 71.5 得出；「同源」是 GP 原文的措辞。J 型与八木的分数逐字来自原文；本页不给出 2m / 70cm 的具体米数，也不把 143/f 换算成 λ 系数。')}</div>
  `, { className: 's9-ad-origin', attrs: `aria-labelledby="ad-origin-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.AD_TEXT.origin, '2 个公式 · 4 种尺寸 · 原文照录') })}`;

  /* ---------- 03 模型交接 ---------- */
  const handoff = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ad-handoff-h">模型交接：4 个 .nec 模板交给求解器</h3>
    <p class="s9-ad-intro-p">四张工单的「在求解器中打开」都把 .nec 模板交给 /nec：这是方案库的现行交接，不是本页计算。模板名来自求解器侧（悬停提示），模板 id 只在交接时使用。</p>
    ${S9.adFlow()}
    ${S9.adModels()}
    <div class="s9-ad-foot">${F.note('交接走存入 / 取走：点链接时先写入模板 id，跳到 /nec 后由挂载逻辑取走并清除，因此刷新或再次进入不会重复加载。模板 id 不进站内搜索文本（quints 只索引前四列）；四个 id 都已在 nec_templates 中存在。')}</div>
  `, { className: 's9-ad-handoff', attrs: `aria-labelledby="ad-handoff-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.AD_TEXT.handoff, `${C.models} 个模板 · 一次性交接 · 不写 URL`) })}`;

  /* ---------- 04 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ad-after-h">页尾：自测 3 题、相关主题 3 条与本页没有溯源行</h3>
    <div class="s9-ad-after-body">
      <div class="s9-ad-after-cell">
        <div class="s9-ad-after-head"><span class="s9-ad-after-no s9-mono">01</span><span class="s9-ad-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-ad-after-figure"><span class="s9-ad-after-num s9-mono">3</span><span class="s9-ad-after-unit s9-mono">题</span></div>
        <h4>自测 3 题</h4>
        <p class="s9-note">按 /antenna-diy → 天线 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道按实际条数；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-ad-after-cell">
        <div class="s9-ad-after-head"><span class="s9-ad-after-no s9-mono">02</span><span class="s9-ad-after-flag s9-mono">静态登记 · 3 条</span></div>
        <div class="s9-ad-after-topics">${related.map(([path, name]) => {
          const board = routeBoardId(path);
          return `<a class="s9-ad-topic" href="#/${escText(board)}" data-act="go" data-board="${escText(board)}">${escText(name)}</a>`;
        }).join('')}</div>
        <h4>相关主题</h4>
        <p class="s9-note">3 条由 core::related::RELATED 登记；跳转后离开本页。旧页同样展示 3 条，不是 6 条。</p>
      </div>
      <div class="s9-ad-after-cell">
        <div class="s9-ad-after-head"><span class="s9-ad-after-no s9-mono">03</span><span class="s9-ad-after-flag s9-mono">页面内</span></div>
        <h4>溯源</h4>
        <p class="s9-ad-source">本页没有溯源行。</p>
        <p class="s9-note">AntennaDiyPage 只挂 PageHeader / 卡片 / 表格，未使用 ProvenanceNote；四条数据为编译期常量。设计不补一条没有来源戳的「依据」。</p>
      </div>
    </div>
  `, { className: 's9-ad-after', attrs: `aria-labelledby="ad-after-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.AD_TEXT.after, '路由外壳 · 2 块 + 1 条说明') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['4 条工单', '每条都有名称 / 材料 / 尺寸估算 / 说明；不画骨架屏', '单测钉住'],
    ['模板映射', '4/4 非空，全部指向真实 nec_templates；无「暂无可用模型」行', '单测钉住'],
    ['尺寸公式', '143/f 与 71.5/f 是 2:1；J 型与八木用 λ 分数；原文逐字显示', '呈现派生'],
    ['λ 标签', '只摘名称或尺寸原文里的分数；不补频率系数', '不猜数值'],
    ['页尾自测', '题库分类「天线」抽 3 题；不足按实际条数，无候选整块不出现', '外壳 · 可空'],
    ['相关主题', '固定 3 条：天线型式 / 天线建模 / NVIS', '外壳 · 静态'],
    ['模型交接', '点链接写模板 id，/nec 取走并清除；本页不读存档', '一次性'],
    ['译文缺失', '知识库词典缺 en / es 时回退中文；模板 id 与公式不翻译', '译文层'],
    ['搜索 / 深链', '4 条工单入站内搜索；模板 id 不进搜索文本；页面不写 URL', '外壳能力'],
    ['窄屏', '旧页 820px 表格横向滚；新页工单改单列，页面不横向溢出', '版式状态'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('可空') || n.includes('一次性') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：4 条工单与 4 个模板 id 都是编译期常量。', { tone: 'info' })}
      <div class="s9-ad-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足 3 题或相关主题未登记；页面主体不补 0、不补示例读数。')}
    `, { className: 's9-ad-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-ad-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-ad-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-ad-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1200px', '页头左文右长度关系图（340px）；4 项读数一行；01 两列工单；02 公式台 + 两张 λ 卡；03 四步交接 + 模型台账；04 三格。')}
      ${layoutCard('平板', 'blue', '721–1199px', '页头纵排（≤1024），关系图整宽（≤ 460px）；读数 2×2；01 两列（≤900 单列）；02 纵排；03 四步变 2×2；04 三格压紧。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排、关系图整宽；读数 2×2；01 单列；02 单列；03 四步单列、模型台账两行式；04 单列。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构：4 张工单、2 个公式台、2 张 λ 卡、4 步交接、4 行台账；长尺寸文本换行不截断，不横向滚。')}
    </div>
    <div class="s9-ad-layouts-foot">${F.note('旧页只有一张 820px 宽的表格，手机端必须横向滚；新页仍只有一套信息结构（4 张工单 → 同源公式 → 交接），窄屏只换列数，不换语义。')}</div>
  `, { className: 's9-ad-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-ad-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 卡片标题 / 签名', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('4 条方案'), '名称 / 材料 / 尺寸估算 / 说明', 'ham_web_core::antenna_diy::DIY_ANTENNAS', F.badge('静态数据', 'accent')],
          [F.mono('模板映射'), 'dipole-14mhz / vertical-gp-2m / j-pole-2m / yagi3-2m', 'DIY_ANTENNAS 第 5 列 + nec_templates', F.badge('静态数据', 'accent')],
          [F.mono('求解器侧名称'), '四个模板的 name（悬停提示）', 'crates/nec/src/nec_templates.rs', F.badge('静态数据', 'accent')],
          [F.mono('工单号 / λ 标签'), 'B1–B4；½λ / ¼λ / ¾λ / 0.44–0.52λ', '本页按名称与尺寸原文摘录', F.badge('呈现派生')],
          [F.mono('2:1 同源'), '143 ÷ 71.5 = 2；GP 原文「与 143/f 同源」', '原文数字 + 四则运算', F.badge('呈现派生')],
          [F.mono('长度关系图'), '2 行 2:1 + J 型 3λ/4、1λ/4 + 八木三点', '本页按原文画关系，不画米数', F.badge('呈现派生')],
          [F.mono('页尾自测'), '/antenna-diy → 天线，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('外壳 · 可为空')],
          [F.mono('相关主题'), '天线型式 / 天线建模 / NVIS 3 条', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), '4 条工单入索引；模板 id 不索引（quints 取前四列）', 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), '16 段正文经 kt_tracked 挂知识库词典（en / es）', 'data/knowledge-i18n/{en,es}/antenna_diy.json', F.badge('译文层')],
          [F.mono('模型交接'), '点链接写模板 id → /nec 挂载取走并清除；一次性', 'nec_template_link.rs · util::stash_nec_template', F.badge('现行行为')],
          [F.mono('溯源'), '页面未挂 ProvenanceNote', 'AntennaDiyPage', F.badge('无')],
          [F.mono('空态策略'), '常量恒非空；只有外壳块可为空', '页面分支', F.badge('必须保持')],
          [F.mono('写入边界'), '页面不写 URL / 不落盘 / 不发请求；只有交接点击写一次模板 id', '页面只读 + 链接动作', F.badge('只读')],
          [F.mono('工具边界'), '不含尺寸计算 / 采购 / 施工步骤；/nec 是求解器', '本页不引用工具数据', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('4 条字段是 core 的编译期表；工单号、λ 标签、2:1 同源、关系图与模型台账是呈现派生，不改写任何读数。')}
  `, { className: 's9-ad-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 一张 5 列表格', '页头 + **长度关系图** + 4 项读数；先看到 143/f ↔ 71.5/f 的 2:1 与 J / 八木的 λ 分数'],
    ['结构', '4 行 × 5 列，所有信息同权', '**01 工单册**：4 张同权施工单，每张按「名称 / 材料 / 尺寸 / 说明 / 模型」分层'],
    ['尺寸', '自由文本挤在一列，手机端被截', '**02 尺寸同源**：143 ÷ 2 = 71.5 + J / 八木 λ 卡；原文仍逐字显示在工单里'],
    ['模型', '最后一列只有「在求解器中打开」', '工单底部给模板 id + 求解器侧名称；**03 模型交接**说明一次性写入 / 取走'],
    ['材料 / 说明', '各自一列，扫读时容易串行', '材料与说明回到工单内，按标签分行；不截断、不加新字段'],
    ['手机', '820px 表格横向滚，尺寸列被切掉', '**工单单列**；关系图与 λ 卡整宽；页面横向溢出 0'],
    ['页尾', '自测 3 题 + 相关主题 3 条；无溯源', '同一位置；相关主题 3 条可点，明确「本页没有溯源行」'],
    ['能力', '4 条方案 + 4 个模型链接 + 自测 + 相关', '**一条不多**：无筛选 / 排序 / 搜索框 / 详情 / 收藏 / 导出 / 计算 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-ad-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-antenna-diy-page-redesign.md §1.2、§8；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-ad-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 8 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-ad-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 长度关系图 + 读法）→ 4 项读数 → 01 工单册 → 02 尺寸同源 → 03 模型交接 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.btn · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${C.builds} 条工单 + ${C.models} 个模型 + 2 个同源公式 + 3 条相关；无搜索 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 历史记录。`],
          ['相邻页面', '/antennas 天线型式；/practical-antennas 实用天线专题；/nec 矩量法求解器；/feedline 匹配与馈线；/balun 巴伦。'],
          ['覆盖路由', '/antenna-diy · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-ad-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-ad-page">
    ${head}
    ${readout}
    ${register}
    ${origin}
    ${handoff}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
