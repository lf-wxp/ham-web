/* S9 CONSOLE · s9/src/pages/pg_wspr.js · WSPR 弱信号传播报告（/wspr）页面级板
   功能基线：crates/app/src/pages/wspr.rs
   + crates/core/src/wspr.rs::{WSPR_CONCEPTS, WSPR_NOTES}
   + 路由外壳追加的「自测 3 题」（/wspr → 传播）与「相关主题」3 条。
   版面：页头（身份 + 1 mW / 全球链路仪）→ 01 三概念链 → 02 报告链（4 站）
        → 03 使用要点（功率下限 + 4 行）→ 页尾位置
        → 版式状态 / 数据契约 / 族级参考。

   三条概念、四条要点与两个区块标题都是 crates/core / 产品页的逐字快照；
   1 mW 链路仪、概念读法键、报告链四站与功率下限刻度只服务扫读，原文整句仍在每条里。
   真实口径与差异见 docs/design/modern/s9-wspr-page-redesign.md。 */

/* crates/core/src/wspr.rs::WSPR_CONCEPTS（3 条：术语 / 说明逐字照录）。
   en / readLabel / read / glyph 是版式派生：en 只做英文扫读，
   read 只摘原文里的词与数字，glyph 只表达「功率 / 信标 / 传播图」三种形态。 */
S9.WP_CONCEPTS = [
  {
    no: '01',
    key: 'wspr',
    en: 'WEAK-SIGNAL MODE',
    term: 'WSPR',
    text: 'Weak Signal Propagation Reporter，用极低功率（mW 级）测试传播的弱信号模式。',
    readLabel: '功率',
    read: 'mW 级',
    glyph: 'power',
    tone: 'accent',
  },
  {
    no: '02',
    key: 'beacon',
    en: 'BEACON',
    term: '信标',
    text: '周期发送呼号、网格、功率等信息，接收站解码并上传到 WSPRnet 数据库。',
    readLabel: '上报',
    read: '呼号 · 网格 · 功率',
    glyph: 'beacon',
    tone: 'blue',
  },
  {
    no: '03',
    key: 'study',
    en: 'PROPAGATION STUDY',
    term: '传播研究',
    text: '全球接收站汇总数据，可查看各波段实时传播图。',
    readLabel: '成果',
    read: '全球 · 分波段',
    glyph: 'map',
    tone: 'green',
  },
];

/* crates/core/src/wspr.rs::WSPR_NOTES（4 条逐字照录）。
   tag / key / tone / boundary 只摘每条正文里的词，不新增步骤或顺序含义。 */
S9.WP_NOTES = [
  {
    no: '01',
    tag: '功率',
    key: '0 dBm = 1 mW',
    text: '发射功率可低至 mW 级（WSPR 编码下限 0 dBm = 1mW），传播良好时即可被全球接收站解码。',
    tone: 'accent',
  },
  {
    no: '02',
    tag: '时间',
    key: '严格同步',
    text: '与 FT8 同样需要严格时间同步。',
    tone: 'blue',
  },
  {
    no: '03',
    tag: '核验',
    key: 'wsprnet.org',
    text: '发射后到 wsprnet.org 查看自己的信号被哪些台站接收。',
    tone: 'blue',
  },
  {
    no: '04',
    tag: '边界',
    key: '信标 · 不占话音',
    text: '遵守功率限制，WSPR 是信标模式，不应占用话音通联频率。',
    tone: 'gold',
    boundary: true,
  },
];

/* 报告链四站：只把 01 的三条概念与 03 的第 3 条要点按原文顺序合成，
   不是新增功能；每站 text 只由原文句子或原文短语组成。 */
S9.WP_PATH = [
  {
    no: '01',
    key: 'tx',
    title: '发射',
    en: 'TX',
    text: 'mW 级信标周期发送呼号、网格、功率。',
    src: '信标 · 功率',
    tone: 'accent',
  },
  {
    no: '02',
    key: 'rx',
    title: '解码',
    en: 'RX',
    text: '接收站解码并上传到 WSPRnet 数据库。',
    src: '信标',
    tone: 'blue',
  },
  {
    no: '03',
    key: 'view',
    title: '查看',
    en: 'CHECK',
    text: '到 wsprnet.org 查看自己的信号被哪些台站接收。',
    src: '核验',
    tone: 'blue',
  },
  {
    no: '04',
    key: 'map',
    title: '读图',
    en: 'MAP',
    text: '全球接收站汇总数据，可查看各波段实时传播图。',
    src: '传播研究',
    tone: 'green',
  },
];

/* core::related::RELATED['/wspr'] 的三条目标（顺序即外壳展示顺序）。 */
S9.WP_RELATED = [
  { name: 'FT8 / FT4', route: '/ft8' },
  { name: '传播与电离层', route: '/propagation' },
  { name: '特殊传播', route: '/special-prop' },
];

S9.WP_COUNT = {
  concepts: S9.WP_CONCEPTS.length,
  notes: S9.WP_NOTES.length,
  path: S9.WP_PATH.length,
  related: S9.WP_RELATED.length,
  segments: S9.WP_CONCEPTS.length * 2 + S9.WP_NOTES.length,
  search: S9.WP_CONCEPTS.length + S9.WP_NOTES.length,
  quiz: 3,
};

/* 概念卡右上角的小字形：只表达「功率读数 / 信标脉冲 / 传播图」，
   不表示频率、功率数值、台站数量或覆盖范围。 */
S9.wpGlyph = (kind) => {
  if (kind === 'power') {
    return `<svg class="s9-wp-glyph-svg" viewBox="0 0 34 26" fill="none" aria-hidden="true">
      <path d="M3 21h28" stroke="currentColor" stroke-opacity=".28"></path>
      <path d="M8 21V8" stroke="currentColor" stroke-width="1.6"></path>
      <circle cx="8" cy="5.5" r="2.2" fill="currentColor"></circle>
      <path d="M14 21v-7M20 21v-4M26 21v-2" stroke="currentColor" stroke-opacity=".55"></path>
    </svg>`;
  }
  if (kind === 'beacon') {
    return `<svg class="s9-wp-glyph-svg" viewBox="0 0 34 26" fill="none" aria-hidden="true">
      <circle cx="6" cy="13" r="2.2" fill="currentColor"></circle>
      <path d="M11 8a8 8 0 0 1 0 10" stroke="currentColor" stroke-width="1.4"></path>
      <path d="M15 5a13 13 0 0 1 0 16" stroke="currentColor" stroke-opacity=".65" stroke-width="1.2"></path>
      <path d="M19 2a18 18 0 0 1 0 22" stroke="currentColor" stroke-opacity=".3" stroke-width="1"></path>
      <path d="M27 13h4" stroke="currentColor" stroke-opacity=".28"></path>
    </svg>`;
  }
  return `<svg class="s9-wp-glyph-svg" viewBox="0 0 34 26" fill="none" aria-hidden="true">
    <path d="M4 4h26v18H4z" stroke="currentColor" stroke-opacity=".35"></path>
    <path d="M4 10h26M4 16h26M13 4v18M22 4v18" stroke="currentColor" stroke-opacity=".18"></path>
    <circle cx="9" cy="13" r="1.6" fill="currentColor"></circle>
    <circle cx="18" cy="7" r="1.6" fill="currentColor"></circle>
    <circle cx="26" cy="19" r="1.6" fill="currentColor"></circle>
  </svg>`;
};

/* 报告链四站的小字形：天线 / 收信 / 上传 / 读图。 */
S9.wpPathGlyph = (kind) => {
  if (kind === 'tx') {
    return `<svg class="s9-wp-path-svg" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M14 24V9" stroke="currentColor" stroke-width="1.6"></path>
      <path d="M9 24h10" stroke="currentColor" stroke-opacity=".4"></path>
      <circle cx="14" cy="6" r="2.2" fill="currentColor"></circle>
      <path d="M9 10a8 8 0 0 1 10 0M6 6a13 13 0 0 1 16 0" stroke="currentColor" stroke-opacity=".5"></path>
    </svg>`;
  }
  if (kind === 'rx') {
    return `<svg class="s9-wp-path-svg" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M14 23V10" stroke="currentColor" stroke-width="1.6"></path>
      <path d="M9 23h10" stroke="currentColor" stroke-opacity=".4"></path>
      <path d="M7 9a10 10 0 0 1 14 0" stroke="currentColor" stroke-opacity=".55"></path>
      <path d="M10 12a6 6 0 0 1 8 0" stroke="currentColor" stroke-opacity=".35"></path>
      <circle cx="14" cy="6" r="2" fill="currentColor"></circle>
    </svg>`;
  }
  if (kind === 'view') {
    return `<svg class="s9-wp-path-svg" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M6 6h16v16H6z" stroke="currentColor" stroke-opacity=".4"></path>
      <path d="M9 17l3-3 3 2 4-5" stroke="currentColor" stroke-width="1.5"></path>
      <path d="M17 11h3v3" stroke="currentColor" stroke-width="1.5"></path>
    </svg>`;
  }
  return `<svg class="s9-wp-path-svg" viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <path d="M4 5h20v18H4z" stroke="currentColor" stroke-opacity=".4"></path>
    <path d="M4 11h20M4 17h20M11 5v18M18 5v18" stroke="currentColor" stroke-opacity=".18"></path>
    <circle cx="8" cy="14" r="1.5" fill="currentColor"></circle>
    <circle cx="15" cy="8" r="1.5" fill="currentColor"></circle>
    <circle cx="22" cy="20" r="1.5" fill="currentColor"></circle>
  </svg>`;
};

/* 页头链路仪：1 mW 信标经传播到达接收站，再汇总到 WSPRnet。
   只表达「低功率 → 传播 → 接收 / 汇总」的形态；不表示覆盖范围、台站数量、
   频率、距离、仰角或链路预算。所有图形取 S9 token，不写死色值。 */
S9.wpGlobe = () => `<svg class="s9-wp-globe-svg" viewBox="0 0 340 150" aria-hidden="true">
  <path class="s9-wp-globe-grid" d="M8 22h324M8 48h324M8 74h324M8 100h324M8 126h324"></path>
  <circle class="s9-wp-globe-ball" cx="196" cy="76" r="51"></circle>
  <ellipse class="s9-wp-globe-line" cx="196" cy="76" rx="51" ry="20"></ellipse>
  <ellipse class="s9-wp-globe-line" cx="196" cy="76" rx="51" ry="38"></ellipse>
  <ellipse class="s9-wp-globe-line" cx="196" cy="76" rx="20" ry="51"></ellipse>
  <ellipse class="s9-wp-globe-line" cx="196" cy="76" rx="38" ry="51"></ellipse>
  <path class="s9-wp-globe-axis" d="M145 76h102M196 25v102"></path>
  <path class="s9-wp-globe-path" d="M50 109 159 38"></path>
  <path class="s9-wp-globe-path" d="M50 109 236 65" opacity=".55"></path>
  <path class="s9-wp-globe-path" d="M50 109 211 124" opacity=".32"></path>
  <path class="s9-wp-globe-uplink" d="M236 65 276 40"></path>
  <path class="s9-wp-globe-mast" d="M50 116v-7"></path>
  <circle class="s9-wp-globe-tx" cx="50" cy="105" r="3.4"></circle>
  <circle class="s9-wp-globe-tx-wave" cx="50" cy="105" r="7"></circle>
  <circle class="s9-wp-globe-rx" cx="159" cy="38" r="2.8"></circle>
  <circle class="s9-wp-globe-rx" cx="236" cy="65" r="2.8"></circle>
  <circle class="s9-wp-globe-rx" cx="211" cy="124" r="2.8"></circle>
  <rect class="s9-wp-globe-node" x="272" y="22" width="56" height="26" rx="2"></rect>
  <path class="s9-wp-globe-node-line" d="M279 30h42M279 35h42M279 40h30"></path>
  <text class="s9-wp-globe-t" x="50" y="136" text-anchor="middle">TX</text>
  <text class="s9-wp-globe-t" x="251" y="86">RX</text>
  <text class="s9-wp-globe-t" x="300" y="61" text-anchor="middle">WSPRnet</text>
</svg>`;

S9.wpConceptCard = (c) => `<article class="s9-wp-concept" data-tone="${c.tone}" data-key="${c.key}">
  <div class="s9-wp-c-top">
    <span class="s9-wp-c-no s9-mono">${escText(c.no)}</span>
    <span class="s9-wp-c-en s9-mono">${escText(c.en)}</span>
    <span class="s9-wp-c-glyph">${S9.wpGlyph(c.glyph)}</span>
  </div>
  <h4>${escText(c.term)}</h4>
  <p>${escText(c.text)}</p>
  <div class="s9-wp-c-read">
    <span class="s9-wp-c-read-k">${escText(c.readLabel)}</span>
    <b class="s9-mono">${escText(c.read)}</b>
  </div>
</article>`;

S9.wpPathStep = (p) => `<li class="s9-wp-step" data-tone="${p.tone}">
  <div class="s9-wp-step-top">
    <span class="s9-wp-step-no s9-mono">${escText(p.no)}</span>
    <span class="s9-wp-step-glyph">${S9.wpPathGlyph(p.key)}</span>
    <span class="s9-wp-step-en s9-mono">${escText(p.en)}</span>
  </div>
  <h4>${escText(p.title)}</h4>
  <p>${escText(p.text)}</p>
  <span class="s9-wp-step-src s9-mono">${escText(p.src)}</span>
</li>`;

S9.wpNoteRow = (n) => `<li class="s9-wp-note" data-tone="${n.tone}"${n.boundary ? ' data-boundary="1"' : ''}>
  <span class="s9-wp-note-no s9-mono">${escText(n.no)}</span>
  <div class="s9-wp-note-main">
    <div class="s9-wp-note-top">
      <span class="s9-wp-note-tag">${escText(n.tag)}</span>
      ${n.boundary ? '<span class="s9-wp-note-flag s9-mono">BOUNDARY</span>' : ''}
    </div>
    <p>${escText(n.text)}</p>
  </div>
  <span class="s9-wp-note-key s9-mono">${escText(n.key)}</span>
</li>`;

S9.B.pg_wspr = () => {
  const P = S9.WP_COUNT;
  const contract = S9.routeDataContract('/wspr', 'propagation');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-wp-head" ${S9.attrI(1)}>
    <div class="s9-wp-head-main">
      <span class="s9-wp-kicker s9-mono">PROPAGATION / WSPR REPORT</span>
      <div class="s9-wp-title-row">
        <h2 class="s9-h s9-wp-title">WSPR 弱信号传播报告</h2>
        <span class="s9-wp-title-en s9-mono">WEAK-SIGNAL PROPAGATION REPORTS</span>
        <span class="s9-wp-count s9-mono">${P.concepts} 概念 · ${P.notes} 要点 · ${P.segments} 段原文</span>
      </div>
      <p class="s9-wp-sub">弱信号传播报告 · 传播研究</p>
      <p class="s9-wp-scope">只做静态速查：WSPR 是什么、信标上报什么、一张全球传播图从哪里来，以及使用上的四条要点。FT8 / FT4、传播与电离层、特殊传播分别属于 /ft8、/propagation、/special-prop；页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
    </div>
    <div class="s9-wp-head-side">
      <div class="s9-wp-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}<span class="s9-tag s9-tag--accent s9-wp-mw">1 mW</span></div>
      <div class="s9-wp-link">
        <div class="s9-wp-link-head"><span>链路 / LINK</span><span class="s9-mono">1 mW → WORLD</span></div>
        <div class="s9-wp-link-figure">${S9.wpGlobe()}</div>
        <div class="s9-wp-link-read">
          <span><b class="s9-mono">0 dBm</b><i>编码下限</i></span>
          <span><b class="s9-mono">1 mW</b><i>最低功率</i></span>
          <span><b>全球</b><i>接收站汇总</i></span>
        </div>
        <p class="s9-wp-link-note">示意：mW 级信标经传播到达接收站，再汇总到 WSPRnet；不是覆盖预测或链路预算。</p>
      </div>
      <div class="s9-wp-link-lite" role="group" aria-label="WSPR 弱信号传播要点">
        <span><b class="s9-mono">0 dBm</b><i>编码下限</i></span>
        <span><b class="s9-mono">1 mW</b><i>最低功率</i></span>
        <span><b>全球</b><i>接收站汇总</i></span>
      </div>
    </div>
  </div>`;

  /* ---------- 01 核心概念 ---------- */
  const concepts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="wp-c-h">核心概念：3 条</h3>
    <div class="s9-wp-concept-grid">${S9.WP_CONCEPTS.map(S9.wpConceptCard).join('')}</div>
    <div class="s9-wp-concepts-foot">${F.note('三张卡按 core 源顺序：模式 → 信标 → 研究；连线只表读法，不是流程或依赖。右上角字形只表达「功率 / 信标 / 传播图」三种形态，不代表读数。右侧读法键只摘原文里的词与数字（mW 级 / 呼号 · 网格 · 功率 / 全球 · 分波段）。')}</div>
  `, { className: 's9-wp-concepts', attrs: `aria-labelledby="wp-c-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 核心概念 / CONCEPTS', `${P.concepts} 条 · 术语 + 说明 · 原文照录`) })}`;

  /* ---------- 02 报告链 ---------- */
  const path = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="wp-p-h">报告链：4 站</h3>
    <ol class="s9-wp-path">${S9.WP_PATH.map(S9.wpPathStep).join('')}</ol>
    <div class="s9-wp-path-foot">${F.note('四站只把 01 的三条概念与 03 的第 3 条要点按「发射 → 解码 → 查看 → 读图」连起来；不新增时间、频率、台站数量或链路预算，原文整句仍在 01 / 03 里。')}</div>
  `, { className: 's9-wp-path-panel', attrs: `aria-labelledby="wp-p-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 报告链 / REPORT PATH', `${P.path} 站 · 原文合成 · 不是新数据`) })}`;

  /* ---------- 03 使用要点 ---------- */
  const ops = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="wp-o-h">使用要点：4 条</h3>
    <div class="s9-wp-op-body">
      <div class="s9-wp-power">
        <div class="s9-wp-power-head"><span>POWER FLOOR / 功率下限</span><span class="s9-mono">dBm</span></div>
        <div class="s9-wp-power-read">
          <span class="s9-wp-power-zero s9-mono">0 dBm</span>
          <span class="s9-wp-power-eq">= <b class="s9-mono">1 mW</b></span>
        </div>
        <div class="s9-wp-power-scale" aria-hidden="true"></div>
        <div class="s9-wp-power-foot"><span>编码下限</span><span>可低至 mW 级</span></div>
        <p class="s9-wp-power-note">传播良好时即可被全球接收站解码。</p>
      </div>
      <ol class="s9-wp-notes">${S9.WP_NOTES.map(S9.wpNoteRow).join('')}</ol>
    </div>
    <div class="s9-wp-ops-foot">${F.note('四条按 core 源顺序；标签「功率 / 时间 / 核验 / 边界」与读法键只摘正文里的词，不新增步骤。第四条是使用边界，不是操作步骤 —— 它把「信标模式」与「不占话音频率」单独标出。')}</div>
  `, { className: 's9-wp-ops', attrs: `aria-labelledby="wp-o-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 使用要点 / NOTES', `${P.notes} 条 · 功率 / 时间 / 核验 / 边界 · 原文照录`) })}`;

  /* ---------- 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-wp-after-body">
      <div class="s9-wp-after-cell">
        <div class="s9-wp-after-head">
          <span class="s9-wp-after-no s9-mono">01</span>
          <span class="s9-wp-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-wp-after-figure"><span class="s9-wp-after-num s9-mono">3</span><span class="s9-wp-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /wspr → 传播 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-wp-after-cell">
        <div class="s9-wp-after-head">
          <span class="s9-wp-after-no s9-mono">02</span>
          <span class="s9-wp-after-flag s9-mono">静态登记</span>
        </div>
        <h3>相关主题</h3>
        <div class="s9-wp-topics">${S9.WP_RELATED.map(t => F.tag(t.name)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-wp-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-wp-after', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-wp-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-wp-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-wp-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-wp-layouts">
      ${layoutCard('桌面', '', '≥ 1025px', '页头左文右 340px 链路仪；01 三张概念卡横向成链；02 四站横排；03 左功率下限、右四行；页尾两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，链路仪整宽；01 三卡纵向成链；02 四站改为 2 × 2；03 在 901–1024 保留左功率下限、901 以下收成单列；页尾两格。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '链路仪收成三段读数；01 单列竖向成链；02 单列或 2 × 2；03 功率下限变三段条、四行纵排；页尾纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-wp-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-wp-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-wp-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '标题 / 副标题 / 分组 / 签名', 'knowledge.json · registry.rs · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('核心概念'), `${P.concepts} 条：术语 / 说明`, 'ham_web_core::wspr::WSPR_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('使用要点'), `${P.notes} 条：正文`, 'ham_web_core::wspr::WSPR_NOTES', F.badge('静态数据', 'accent')],
          [F.mono('页面头计数'), `${P.concepts} 概念 · ${P.notes} 要点 · ${P.segments} 段原文`, '设计板派生 · 真实集合长度', F.badge('派生')],
          [F.mono('读法键'), 'mW 级 / 呼号 · 网格 · 功率 / 全球 · 分波段 / 严格同步 / wsprnet.org / 信标 · 不占话音', '设计板派生 · 只取原文词与数字', F.badge('派生')],
          [F.mono('功率下限读数'), '0 dBm = 1 mW；编码下限；可低至 mW 级', 'WSPR_NOTES 第 1 条 · 原文', F.badge('静态数据', 'accent')],
          [F.mono('报告链'), `${P.path} 站：发射 → 解码 → 查看 → 读图`, '设计板合成 · 3 概念 + 第 3 条要点', F.badge('派生')],
          [F.mono('链路仪'), '1 mW 信标 → 传播 → 接收站 → WSPRnet', '设计板绘制 · 非覆盖 / 非链路预算', F.badge('示意样本')],
          [F.mono('页尾自测'), `/wspr → 传播，A 类题库抽 3 题`, 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), `${P.related} 条：FT8 / FT4 · 传播与电离层 · 特殊传播`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${P.search} 条知识条目 + 页面入口`, 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), `${P.segments} 段正文中 9 段经 kt_tracked 挂知识库词典（WSPR 缩写不译；en / es）；页头标题 / 副标题走 t()；两段区块标题在产品里是字面量中文`, 'data/knowledge-i18n/{en,es}/wspr.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（单测断言两表非空）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`链路仪、读法键、报告链与功率下限刻度都是版式层：core 只有 ${P.concepts} 条概念 + ${P.notes} 条要点（${P.segments} 段原文）；派生层不改写任何读数。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。区块标题的英文小标（CONCEPTS / REPORT PATH / NOTES）是设计标注，不是产品译文。')}
  `, { className: 's9-wp-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-wp-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 链路仪）→ 01 概念 → 02 报告链 → 03 使用要点 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${P.concepts} 概念 + ${P.notes} 条要点 + ${P.path} 站读法；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。`],
          ['相邻页面', '/ft8 FT8 / FT4；/propagation 传播与电离层；/special-prop 特殊传播；/wspr-decode WSPR 解码器（独立工具页，本页不做解码）。'],
          ['覆盖路由', '/wspr · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-wp-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-wp-page">
    ${head}
    ${concepts}
    ${path}
    ${ops}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
