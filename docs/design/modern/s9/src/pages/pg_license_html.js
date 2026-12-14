/* S9 CONSOLE · s9/src/pages/pg_license_html.js · 许可与对应源码（/license.html）页面级板
   功能基线：crates/app/src/pages/license_notice.rs
   —— PageHeader 标题 / 副标题；3 张卡：组件许可（MIT + GPL 两段 + 版权行 + 6 个声明链接）、
   对应源码（2 段说明 + GitHub 仓库按钮）、组件来源（6 条带路径来源 + 1 条第三方附则）；
   页尾只有「首页」ButtonLink，没有自测 / 相关主题 / ProvenanceNote。
   数据基线：data/i18n/zh/shell.json 的 24 个词条 + 产品页 13 处字面串 = 37 处可见文本。
   版面：页头（许可边界）→ 4 项读数 → 01 许可闸门 + 6 份文件 → 02 对应源码
        → 03 组件来源 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级。
   编号 G1–G2、D01–D06、S1–S7 与所有读数都是呈现派生；原文整句逐字照录。产品页未改。 */

/* 两段许可原文：MIT 是基础，GPL 是解码器例外；顺序与产品页一致。 */
S9.LND_GATES = [
  {
    no: 'G1',
    tone: 'accent',
    label: '基础许可 / BASE',
    name: 'MIT',
    text: '站点前端、服务器及未另行声明的原创组件使用 MIT 许可。完整发布物包含 GPL 组件，不是纯 MIT 分发。',
    literal: 'Copyright (c) 2026 lf-wxp',
    doc: 'D01',
  },
  {
    no: 'G2',
    tone: 'red',
    label: '例外条款 / EXCEPTION',
    name: 'GNU GPL v3（GPL-3.0-only）',
    text: 'DominoEX、MFSK、THOR、LRPT、NAVTEX 解码器及其 Worker 使用 GNU GPL v3（GPL-3.0-only）；使用和再分发时须保留来源与版权声明，并遵守对应源码交付要求。',
    literal: '',
    doc: 'D02',
  },
];

/* 产品页的 6 个声明链接，标签逐字照录；kind 是呈现派生。 */
S9.LND_DOCS = [
  { no: 'D01', label: 'MIT 许可全文', href: '/licenses/LICENSE', kind: '许可全文', tone: 'accent' },
  { no: 'D02', label: 'GNU GPL v3 许可全文', href: '/licenses/GPL-3.0-only.txt', kind: '许可全文', tone: 'red' },
  { no: 'D03', label: 'lrpt-encoder 的 MIT 声明', href: '/licenses/MIT-lrpt-encoder.txt', kind: '第三方声明', tone: 'blue' },
  { no: 'D04', label: 'olivia-python 的 MIT 声明', href: '/licenses/MIT-olivia-python.txt', kind: '第三方声明', tone: 'blue' },
  { no: 'D05', label: 'ft8_lib 的 MIT 声明', href: '/licenses/MIT-ft8_lib.txt', kind: '第三方声明', tone: 'blue' },
  { no: 'D06', label: 'KISS FFT 的 BSD-3-Clause 声明', href: '/licenses/BSD-3-Clause-kissfft.txt', kind: '第三方声明', tone: 'gold' },
];

/* 对应源码段：两段原文逐字照录；parts 是从 details 摘出的词，不新增清单。 */
S9.LND_SOURCE = {
  text: '完整对应源码包含 Rust 源码、Cargo.lock、构建配置、Worker 胶水生成任务与所需静态资源。',
  version: '部署方应提供与实际构建版本一致的提交或源码归档，不能以仓库最新版本替代发布版本。',
  href: 'https://github.com/lf-wxp/ham-web',
  label: 'GitHub 仓库',
  parts: ['Rust 源码', 'Cargo.lock', '构建配置', 'Worker 胶水生成任务', '所需静态资源'],
};

/* 6 条带路径的来源；S5 在产品页是无链接的 span，本板不补外链。 */
S9.LND_SOURCES = [
  {
    no: 'S1',
    name: 'DominoEX · fldigi',
    href: 'https://github.com/w1hkj/fldigi',
    tone: 'red',
    family: 'GPL',
    text: '算法与 Varicode 表来自 fldigi（GNU GPL v3）；DominoEX Varicode 表版权为 © 2001–2003 Tomi Manninen OH2BNS，FEC 模式的 MFSK Varicode 为 IZ8BLY 所定义、交织器改编自 gMFSK。来源声明见下方仓库路径。',
    path: 'crates/dominoex/reference/README.md',
  },
  {
    no: 'S2',
    name: 'MFSK · fldigi',
    href: 'https://github.com/w1hkj/fldigi',
    tone: 'red',
    family: 'GPL',
    text: 'MFSK 的卷积码 / Viterbi / 交织器与发收端逻辑转写自 fldigi（GNU GPL v3）；MFSK 的设计与 Varicode 为 IZ8BLY 所定义，交织器与 Viterbi 改编自 gMFSK（© 2001–2003 Tomi Manninen OH2BNS）。来源声明与验证方式见下方仓库路径。',
    path: 'crates/mfsk/reference/README.md',
  },
  {
    no: 'S3',
    name: 'THOR · fldigi',
    href: 'https://github.com/w1hkj/fldigi',
    tone: 'red',
    family: 'GPL',
    text: 'THOR 的卷积码 / Viterbi / 交织器与发收端逻辑转写自 fldigi（GNU GPL v3）；THOR 的设计为 © Nino Porcino IZ8BLY，Varicode 在 IZ8BLY MFSK Varicode 之上扩展二次字符集（© 2008 Dave Freese W1HKJ）。来源声明与验证方式见下方仓库路径。',
    path: 'crates/mfsk/reference/README.md',
  },
  {
    no: 'S4',
    name: 'LRPT · artlav/meteor_decoder',
    href: 'https://github.com/artlav/meteor_decoder',
    tone: 'red',
    family: 'GPL',
    text: '链路与帧层部分来自 artlav/meteor_decoder（GNU GPL v3）；lrpt-encoder 来源及 MIT 声明见下方仓库路径。',
    path: 'crates/lrpt/reference/README.md',
  },
  {
    no: 'S5',
    name: 'NAVTEX · AI5GW/CCIR476',
    href: '',
    tone: 'red',
    family: 'GPL',
    text: 'CCIR 476（SITOR-B）码表转写自 AI5GW/CCIR476（GNU GPL v3）；来源声明见下方仓库路径。',
    path: 'crates/navtex/src/codec.rs',
  },
  {
    no: 'S6',
    name: 'FT8 / FT4 · kgoba/ft8_lib · KISS FFT',
    href: 'https://github.com/kgoba/ft8_lib',
    tone: 'blue',
    family: 'MIT + BSD',
    text: 'FT8 / FT4 解码器的消息打包、CRC-14、LDPC 软译码、同步与 waterfall 转写自 kgoba/ft8_lib（MIT），测试录音同源；混合基 FFT 转写自 KISS FFT（BSD-3-Clause）。两份版权与许可声明见上方链接。',
    path: 'crates/ft8/samples/README.md',
  },
];

/* 第 7 条在产品页是独立的 <li>，无上游链接、无仓库路径。 */
S9.LND_THIRD_PARTY = '其他第三方源码、字体与示例数据保留各组件目录中的来源和许可证，不由站点默认 MIT 许可覆盖。';

S9.B.pg_license_html = () => {
  const C = {
    gates: S9.LND_GATES.length,
    docs: S9.LND_DOCS.length,
    sources: S9.LND_SOURCES.length + 1,
    parts: S9.LND_SOURCE.parts.length,
    strings: 37,
    keys: 24,
    literals: 13,
  };
  const contract = S9.routeDataContract('/license.html', 'direct');
  const docOf = (no) => S9.LND_DOCS.find(x => x.no === no);

  /* ---------- 页头：许可边界 ---------- */
  const head = `
  <header class="s9-lnd-head" ${S9.attrI(1)}>
    <div class="s9-lnd-head-main">
      <span class="s9-lnd-kicker">STATIC NOTICE · /LICENSE.HTML</span>
      <div class="s9-lnd-title-row">
        <h2 class="s9-lnd-title">许可与对应源码</h2>
        <span class="s9-lnd-title-en">LICENSES / CORRESPONDING SOURCE</span>
      </div>
      <p class="s9-lnd-sub">各组件的许可全文、来源与发布版本源码</p>
      <p class="s9-lnd-scope">本页是 postbuild 生成的静态许可文档：组件许可、许可全文、对应源码与组件来源。不展示在线状态、调用量或任何业务读数。</p>
      <div class="s9-lnd-head-tags">${F.tag('静态文档')}${F.tag('2 许可条款', { tone: 'red' })}${F.tag(`${C.strings} 处原文`, { tone: 'blue' })}</div>
    </div>
    <div class="s9-lnd-mix" role="img" aria-label="发布物许可边界：基础 MIT 与解码器 GPL-3.0-only 例外并列，非数量比例">
      <div class="s9-lnd-mix-head"><span class="s9-mono">LICENSE BOUNDARY</span><span class="s9-mono">并列 · 非比例</span></div>
      <div class="s9-lnd-mix-lane" data-tone="accent"><b>MIT</b><span>基础</span></div>
      <div class="s9-lnd-mix-lane" data-tone="red"><b>GPL-3.0-only</b><span>例外 · 解码器</span></div>
      <p>完整发布物不是纯 MIT 分发。</p>
    </div>
  </header>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `
  <div class="s9-lnd-readout" role="list" ${S9.attrI(2)}>
    ${[
      ['2', '许可闸门', 'MIT 基础 + GPL 例外', 'accent'],
      ['6', '声明文件', '2 许可全文 + 4 第三方声明', 'blue'],
      ['7', '来源条目', '6 条带路径 + 1 条附则', 'gold'],
      ['37', '可见原文', '24 词条 + 13 字面串', 'red'],
    ].map(([num, label, note, tone]) => `
      <div class="s9-lnd-readout-cell" role="listitem" data-tone="${tone}">
        <span class="s9-lnd-readout-num s9-mono">${num}</span>
        <b>${label}</b>
        <span class="s9-lnd-readout-note">${note}</span>
      </div>`).join('')}
  </div>`;

  /* ---------- 01 许可闸门 + 声明文件 ---------- */
  const gateCards = S9.LND_GATES.map((gate) => {
    const linkedDoc = docOf(gate.doc);
    return `
      <article class="s9-lnd-gate" data-tone="${gate.tone}">
        <div class="s9-lnd-gate-top">
          <span class="s9-lnd-gate-no s9-mono">${gate.no}</span>
          <span class="s9-lnd-gate-label s9-mono">${gate.label}</span>
        </div>
        <h3>${gate.name}</h3>
        <p class="s9-lnd-gate-text">${gate.text}</p>
        ${gate.literal ? `<p class="s9-lnd-gate-copy s9-mono">${gate.literal}</p>` : ''}
        <div class="s9-lnd-gate-foot">
          <a class="s9-lnd-file-link" href="${linkedDoc.href}">${linkedDoc.label} <span aria-hidden="true">↗</span></a>
          <span class="s9-mono">${gate.doc}</span>
        </div>
      </article>`;
  }).join('');

  const docCards = S9.LND_DOCS.map(doc => `
    <a class="s9-lnd-file" href="${doc.href}" data-tone="${doc.tone}">
      <span class="s9-lnd-file-no s9-mono">${doc.no}</span>
      <b>${doc.label}</b>
      <span class="s9-lnd-file-path s9-mono">${doc.href}</span>
      <span class="s9-lnd-file-kind">${doc.kind}</span>
    </a>`).join('');

  const gates = `
  ${F.panel('', '', `
    <h3 class="s9-sr-only" id="lnd-gates-h">组件许可：MIT 基础与 GPL-3.0-only 例外</h3>
    <div class="s9-lnd-gate-grid">${gateCards}</div>
    <div class="s9-lnd-gate-footnote">${F.note('两段许可文字逐字照录；编号、色轨与「基础 / 例外」标签只服务扫读，不改变条款效力。')}</div>
  `, { className: 's9-lnd-gates', attrs: `aria-labelledby="lnd-gates-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('01 许可闸门 / LICENSE GATES', `${C.gates} 条款并列 · 不能用 MIT 概括整个发布物`) })}
  ${F.panel('', '', `
    <div class="s9-lnd-file-grid">${docCards}</div>
  `, { className: 's9-lnd-files', attrs: `${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('许可全文与声明 / LICENSE FILES', `${C.docs} 个链接 · 2 全文 + 4 第三方声明`) })}`;

  /* ---------- 02 对应源码 ---------- */
  const partChips = S9.LND_SOURCE.parts.map(part => `<span class="s9-lnd-part">${part}</span>`).join('');
  const handoff = `
  ${F.panel('', '', `
    <h3 class="s9-sr-only" id="lnd-source-h">对应源码与版本一致性</h3>
    <div class="s9-lnd-handoff-grid">
      <div class="s9-lnd-source-card" data-tone="blue">
        <div class="s9-lnd-card-kicker s9-mono">INCLUDED / 交付包含</div>
        <p class="s9-lnd-source-text">${S9.LND_SOURCE.text}</p>
        <div class="s9-lnd-parts" role="list" aria-label="原文摘词：对应源码包含的五类材料">${partChips}</div>
        <p class="s9-lnd-parts-note">上排是上一句的摘词，不是新增清单。</p>
      </div>
      <div class="s9-lnd-source-card" data-tone="gold">
        <div class="s9-lnd-card-kicker s9-mono">VERSION / 版本一致</div>
        <p class="s9-lnd-source-text">${S9.LND_SOURCE.version}</p>
        <a class="s9-lnd-repo" href="${S9.LND_SOURCE.href}">
          <span>${S9.LND_SOURCE.label}</span>
          <span class="s9-mono">EXTERNAL ↗</span>
        </a>
        <p class="s9-lnd-repo-note">仓库地址逐字照录；是否可用由外部站点决定。</p>
      </div>
    </div>
  `, { className: 's9-lnd-handoff', attrs: `aria-labelledby="lnd-source-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('02 对应源码 / SOURCE HANDOFF', `${C.parts} 类材料 · 版本必须一致`) })}`;

  /* ---------- 03 组件来源 ---------- */
  const sourceRows = S9.LND_SOURCES.map((item) => {
    const name = item.href
      ? `<a href="${item.href}">${item.name}</a>`
      : `<span>${item.name}</span>`;
    return `
      <article class="s9-lnd-src" data-tone="${item.tone}">
        <span class="s9-lnd-src-no s9-mono">${item.no}</span>
        <div class="s9-lnd-src-id">
          <div class="s9-lnd-src-name">${name}</div>
          <div class="s9-lnd-src-tags">${F.tag(item.family, { tone: item.tone })}${item.href ? '' : '<span class="s9-lnd-src-nolink">原文无外链</span>'}</div>
        </div>
        <p class="s9-lnd-src-text">${item.text}</p>
        <code class="s9-lnd-src-path">${item.path}</code>
      </article>`;
  }).join('');

  const provenance = `
  ${F.panel('', '', `
    <h3 class="s9-sr-only" id="lnd-prov-h">组件来源：六条上游与一条第三方附则</h3>
    <div class="s9-lnd-src-list">${sourceRows}</div>
    <div class="s9-lnd-third" data-tone="steel">
      <span class="s9-lnd-src-no s9-mono">S7</span>
      <div>
        <span class="s9-lnd-third-label s9-mono">THIRD PARTY / 附则</span>
        <p class="s9-lnd-src-text">${S9.LND_THIRD_PARTY}</p>
      </div>
      <span class="s9-lnd-src-nolink">原文无单一路径</span>
    </div>
  `, { className: 's9-lnd-provenance', attrs: `aria-labelledby="lnd-prov-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead('03 组件来源 / PROVENANCE', '6 条带上游名与仓库路径 + 1 条附则') })}`;

  /* ---------- 04 页尾 ---------- */
  const after = `
  ${F.panel('', '', `
    <h3 class="s9-sr-only" id="lnd-after-h">页尾：无自测、无相关主题、无溯源，只有返回首页</h3>
    <div class="s9-lnd-after-grid">
      <div class="s9-lnd-after-cell"><span class="s9-lnd-after-no s9-mono">01</span><b>0</b><h4>自测</h4><p>/license.html 不在 topic_quiz::TOPIC_TOPS；整块不出现。</p></div>
      <div class="s9-lnd-after-cell"><span class="s9-lnd-after-no s9-mono">02</span><b>0</b><h4>相关主题</h4><p>core::related::RELATED 未登记本路由；整块不出现。</p></div>
      <div class="s9-lnd-after-cell"><span class="s9-lnd-after-no s9-mono">03</span><b>—</b><h4>溯源</h4><p>未挂 ProvenanceNote；正文的「组件来源」不属于外壳溯源块。</p></div>
      <div class="s9-lnd-after-cell" data-tone="accent"><span class="s9-lnd-after-no s9-mono">04</span><b>1</b><h4>返回首页</h4><a class="s9-lnd-home-link" href="/">首页</a><p>页面底部唯一的 ButtonLink。</p></div>
    </div>
  `, { className: 's9-lnd-after', attrs: `aria-labelledby="lnd-after-h" ${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead('04 页尾 / ROUTE FOOTER', '自测 0 · 相关 0 · 溯源未挂 · 返回首页 1') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['编译期文案', '3 张卡的文字与链接均为常量，页面不发请求', '必须保持'],
    [`${C.keys} 个词条`, '24 个 shell.software-license-* / github-repository / home 词条', '译文层'],
    [`${C.literals} 处字面串`, '6 个上游名 + 6 条仓库路径 + 1 行版权声明', '原文'],
    [`${C.strings} 处可见文本`, '产品页可见文本的完整集合', '原文合计'],
    [`${C.docs} 个声明链接`, '2 个许可全文 + 4 个第三方声明', '静态数据'],
    [`${C.sources} 条来源`, '6 条带仓库路径 + 1 条第三方附则', '静态数据'],
    ['NAVTEX 无外链', '产品页用 span 而非 a，本板不补链接', '边界'],
    ['加载 / 错误 / 空态', '不发请求、不读题库 / 日志 / API，不存在这些分支', '缺席'],
    ['页尾三块', '自测 0 / 相关 0 / ProvenanceNote 未挂', '缺席'],
    ['设台清单', '6 组 23 项属 /license，不属于本页', '边界'],
    ['窄屏', '闸门 / 文件 / 来源单列，长路径换行，不横向溢出', '版式状态'],
  ];
  const statePanel = `
  ${F.panel('', '', `
    <div class="s9-lnd-tw" tabindex="0" role="region" aria-label="状态与边界表（可横向滚动）">
      ${F.table(['触发', '页面表现', '口径'], states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('缺席') ? '' : 'accent')]), { density: 'compact' })}
    </div>
    ${F.note('本页没有加载 / 错误 / 空态；唯一的用户动作是点击声明文件、GitHub 仓库与返回首页链接，点开后的在线状态不由本页承担。')}
  `, { className: 's9-lnd-states', attrs: `${S9.attrI(8)}`, rawBody: true, head: F.panelHead('状态与边界 / STATES', `${states.length} 条 · 静态文档只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layouts = `
  ${F.panel('', '', `
    <div class="s9-lnd-layout-grid">
      <div data-tone="accent"><b>桌面 ≥ 1025px</b><p>页头左文右许可边界卡；读数 4 列；闸门 2 列、文件 3 列、源码 2 列、来源行 4 列、页尾 4 格。</p></div>
      <div data-tone="blue"><b>平板 721–1024px</b><p>页头纵排，边界卡整宽；读数 2×2；闸门 2 列、文件 2 列、源码 2 列；来源行折为编号 + 正文两行。</p></div>
      <div data-tone="gold"><b>窄屏 ≤ 720px</b><p>全部面板单列；闸门、文件、源码与页尾单列；来源行的长路径换行不截断。</p></div>
      <div data-tone="green"><b>手机预览 360 / 390 / 480</b><p>保持 37 处原文与 6 + 1 条来源；文件卡与来源路径不横向滚，中文叶子不小于 12px。</p></div>
    </div>
  `, { className: 's9-lnd-layouts', attrs: `${S9.attrI(9)}`, rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 一条阅读顺序') })}`;

  /* ---------- 数据契约 ---------- */
  const contractRows = [
    [F.mono('页面元数据'), '路径 /license.html · 标题「许可与对应源码」· 图标 file-text · 签名 read', 'registry.rs · interaction.rs · shell.json', F.badge('已登记', 'accent')],
    [F.mono('许可段落'), 'MIT 基础 + GPL-3.0-only 例外，逐字照录', 'license_notice.rs · shell.software-license-mit / -gpl', F.badge('静态数据', 'accent')],
    [F.mono('版权行'), 'Copyright (c) 2026 lf-wxp', 'license_notice.rs 字面量', F.badge('原文')],
    [F.mono('声明文件'), `${C.docs} 个链接（标签 + href 逐字照录）`, 'license_notice.rs 的 6 个 <a>', F.badge('静态数据', 'accent')],
    [F.mono('对应源码'), '完整对应源码 1 段 + 版本一致 1 段', 'shell.software-license-source-details / -source-version', F.badge('静态数据', 'accent')],
    [F.mono('仓库链接'), 'https://github.com/lf-wxp/ham-web', 'shell.github-repository · ButtonLink', F.badge('外链')],
    [F.mono('组件来源'), '6 条 × 3 字段 + 1 条附则；S5 无外链', 'shell.software-license-dominoex / -mfsk / -thor / -lrpt / -navtex / -ft8 / -third-party', F.badge('静态数据', 'accent')],
    [F.mono('可见文本'), `${C.strings} 处 = ${C.keys} 词条 + ${C.literals} 字面串`, 'data/i18n/zh/shell.json + license_notice.rs', F.badge('原文合计')],
    [F.mono('页尾'), '自测 0 / 相关 0 / 溯源未挂 / 首页 1', 'topic_quiz · related · main_content.rs', F.badge('缺席 + 1 链接')],
    [F.mono('写入与请求'), '不写 URL / 不落盘 / 不发请求 / 不代理外链', '页面只读', F.badge('只读')],
    [F.mono('呈现派生'), 'G1–G2 / D01–D06 / S1–S7 / 4 项读数 / 基础-例外色轨 / 摘词', '只复述原文顺序与条款，不是新条款', F.badge('呈现派生')],
    [F.mono('边界'), '设台清单在 /license；本页不展示业务读数', 'license_checklist 属 /license', F.badge('边界')],
  ];
  const contractPanel = `
  ${F.panel('', '', `
    <div class="s9-lnd-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(['契约项', '内容', '来源 / 判定', '状态'], contractRows, { density: 'compact' })}
    </div>
    ${F.note(contract.note)}
  `, { className: 's9-lnd-contract', attrs: `${S9.attrI(10)}`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['页头身份', '标题「许可与设台核对」，note 写着设台清单', '标题回到「许可与对应源码」；note 改为 2 闸门 / 6 声明 / 7 来源'],
    ['阅读路径', '左侧 6 行假章节 + 右侧 3 段泛泛说明', '01 许可闸门 → 02 对应源码 → 03 组件来源 → 04 页尾，与产品页 3 张卡同序'],
    ['许可文字', '「本站以开源许可发布……」是自撰概述', 'MIT / GPL 两段原文 + 版权行逐字照录，基础与例外并列'],
    ['声明链接', '5 行自制表格（字体 / 图标 / 题库等，产品页没有）', '6 个真实声明链接 D01–D06，标签与 href 逐字照录'],
    ['对应源码', '只有一条「获取地址以正文为准」的注 + 复制按钮', '交付包含 5 类材料摘词 + 版本一致原文 + GitHub 仓库按钮'],
    ['组件来源', '缺席', 'S1–S7 完整列出：6 条上游 / 说明 / 路径 + 1 条第三方附则；S5 不补外链'],
    ['页尾', '一条跨页说明，提到设台清单', '自测 0 / 相关 0 / 溯源未挂 / 返回首页 1，四格如实交代'],
    ['交互', '虚构「复制本页链接」按钮', '只保留产品页真实存在的 8 个链接（6 声明 + 1 仓库 + 1 首页）'],
    ['能力', '静态文档但内容错位', '仍是一条不多：无搜索 / 筛选 / 收藏 / 下载 / 评分 / 存储 / API'],
  ];
  const changedPanel = `
  ${F.panel('', '', `
    <div class="s9-lnd-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧板', '新板'], changed.map(([k, o, n]) => [F.mono(k), o, n]), { density: 'compact' })}
    </div>
    ${F.note('旧板错配的设台清单已按 docs/design/modern/s9-console-data-readiness.md C10 移回 /license；本板只描述 /license.html 的真实内容。')}
  `, { className: 's9-lnd-changed', attrs: `${S9.attrI(11)}`, rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧板 → 新板 · 9 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `
  ${F.panel('', '', `
    <div class="s9-lnd-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 许可边界）→ 4 项读数 → 01 许可闸门 / 文件 → 02 对应源码 → 03 组件来源 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${C.gates} 段许可 + ${C.docs} 个声明链接 + 1 段源码交付 + 1 段版本一致 + ${C.sources} 条来源 + 1 个首页链接；无输入 / 筛选 / 排序 / 搜索 / 存储 / API。`],
          ['相邻页面', '/license 是执照申办与设台清单；docs/engineering/licensing.md 是许可与 GPL 例外的工程说明。本页只呈现产品页已有的许可文本与来源。'],
          ['覆盖路由', '/license.html · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面数据口径；真实文本以 license_notice.rs 与 shell.json 为准。')}
  `, { className: 's9-lnd-family', attrs: `${S9.attrI(12)}`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · STATIC NOTICE', '站点直链 · 静态文档') })}`;

  return `
  ${F.frame('关于')}
  <div class="s9-page s9-lnd-page">
    ${head}
    ${readout}
    ${gates}
    ${handoff}
    ${provenance}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
