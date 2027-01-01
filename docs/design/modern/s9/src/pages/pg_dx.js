/* S9 CONSOLE · s9/src/pages/pg_dx.js · DX 远距离通信技巧（/dx）页面级板
   功能基线：crates/app/src/pages/dx.rs
   + crates/core/src/dx.rs::{DX_CONCEPTS, DX_TIPS}
   + 路由外壳追加的「自测 3 题」（/dx → 操作）与「相关主题」3 条。
   版面：页头（身份 + 分裂台）→ 01 四概念 → 02 追台四拍（呼叫堆 + 四条）
        → 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   4 条核心概念与 4 条要点都是 crates/core 的逐字快照。
   分裂台 A/B 双轨、DX 窗口条、呼叫堆与四拍的「要做 / 边界」只服务扫读，
   原文整句仍在每一条里。页面本身没有输入、判分、筛选、详情、存储或请求；
   页尾两个外壳块只标位置。真实口径与差异见 docs/design/modern/s9-dx-page-redesign.md。 */

/* crates/core/src/dx.rs::DX_CONCEPTS（4 条：术语 / 说明逐字照录）。
   en / key / tone / kind 是版式派生：key 只摘原文里的词与数字。 */
S9.DX_CONCEPTS = [
  {
    no: '01',
    en: 'SPLIT OPERATION',
    term: '分裂操作 Split',
    text: 'DX 电台在 A 频率收听、B 频率发射，避免互相干扰，是追 DX 的基本功。',
    key: 'A 听 · B 发',
    tone: 'blue',
    kind: 'split',
    tag: 'A / B',
  },
  {
    no: '02',
    en: 'LISTENING UP',
    term: '收听间隙 Listening up',
    text: 'DX 台指定在发射频率上方 1–10 kHz 收听，需把发射频率设到其收听频率。',
    key: 'UP 1–10 kHz',
    tone: 'gold',
    kind: 'up',
    tag: 'UP',
  },
  {
    no: '03',
    en: 'DX WINDOW',
    term: 'DX 窗口',
    text: '各波段专供 DX 台发射、本地台守听的约定频段（如 20m 14.190–14.200）。',
    key: '20m 14.190–14.200',
    tone: 'accent',
    kind: 'window',
    tag: '20m',
  },
  {
    no: '04',
    en: 'PILEUP',
    term: 'Pileup',
    text: '大量电台同时呼叫稀有台形成的堆积，需遵守礼仪、耐心守听。',
    key: '同时呼叫 · 耐心守听',
    tone: 'green',
    kind: 'pileup',
    tag: 'PILE',
  },
];

/* crates/core/src/dx.rs::DX_TIPS（4 条逐字照录）。
   tag / en / key / action / boundary 只从原文摘词：01–03 的 boundary 取禁止句，
   04 原文没有禁止句，boundary 取「按分区/前缀点名」这一条件。 */
S9.DX_TIPS = [
  {
    no: '01',
    tag: '守听',
    en: 'LISTEN',
    key: '守听 · split 方向',
    text: '先守听，弄清 DX 台的收听频率（split 方向）再呼叫，不要在其发射频率上呼叫。',
    action: '先守听，弄清 DX 台的收听频率（split 方向）再呼叫',
    boundaryLabel: '禁止',
    boundary: '不要在其发射频率上呼叫',
    tone: 'blue',
  },
  {
    no: '02',
    tag: '呼叫',
    en: 'CALL',
    key: '只报呼号 · 1–2 次',
    text: '只报自己呼号，简洁重复 1–2 次即可，避免冗长。',
    action: '只报自己呼号，简洁重复 1–2 次',
    boundaryLabel: '禁止',
    boundary: '避免冗长',
    tone: 'gold',
  },
  {
    no: '03',
    tag: '发射',
    en: 'TRANSMIT',
    key: '被点才发射',
    text: '被点到才发射，未点到勿反复呼叫，避免制造干扰。',
    action: '被点到才发射',
    boundaryLabel: '禁止',
    boundary: '未点到勿反复呼叫',
    tone: 'accent',
  },
  {
    no: '04',
    tag: '排队',
    en: 'WAIT',
    key: '按分区 / 前缀等待',
    text: '稀有台按分区/前缀点名时，耐心等待轮到你的分区。',
    action: '耐心等待轮到你的分区',
    boundaryLabel: '条件',
    boundary: '稀有台按分区/前缀点名时',
    tone: 'green',
  },
];

/* core::related::RELATED['/dx']（3 条，顺序照录）。 */
S9.DX_RELATED = [
  { name: 'DX 远征', route: '/dxpedition' },
  { name: 'DXCC 稀有度', route: '/most-wanted' },
  { name: '传播与电离层', route: '/propagation' },
];

/* 呼叫堆只表达「多台同时呼叫、被点到才发射」：条数与宽度是版式示意，
   不代表实时呼叫、概率或真实呼号。 */
S9.DX_CALLERS = [
  { no: '01', w: 58, state: 'wait' },
  { no: '02', w: 74, state: 'wait' },
  { no: '03', w: 46, state: 'wait' },
  { no: '04', w: 88, state: 'hit' },
  { no: '05', w: 64, state: 'wait' },
  { no: '06', w: 52, state: 'wait' },
];

S9.DX_COUNT = {
  concepts: S9.DX_CONCEPTS.length,
  tips: S9.DX_TIPS.length,
  related: S9.DX_RELATED.length,
  segments: S9.DX_CONCEPTS.length * 2 + S9.DX_TIPS.length,
  search: S9.DX_CONCEPTS.length + S9.DX_TIPS.length,
  callers: S9.DX_CALLERS.length,
};

/* 概念卡的迷你字形：只画 A/B 双轨、UP 括号、窗口段与呼叫堆，
   不标频率刻度、增益、概率或任何实时读数。 */
S9.dxGlyph = (kind) => {
  const body = {
    split: `<path class="s9-dx-g-line" d="M6 16h84M6 32h84"></path>
      <path class="s9-dx-g-link" d="M44 28V20h24"></path>
      <circle class="s9-dx-g-a" cx="68" cy="16" r="3.5"></circle>
      <circle class="s9-dx-g-b" cx="44" cy="32" r="3.5"></circle>
      <text class="s9-dx-g-text" x="74" y="13">A</text>
      <text class="s9-dx-g-text" x="30" y="39">B</text>`,
    up: `<path class="s9-dx-g-line" d="M22 40h52"></path>
      <path class="s9-dx-g-line" d="M48 40V10"></path>
      <path class="s9-dx-g-accent" d="M42 16l6-6 6 6"></path>
      <path class="s9-dx-g-bracket" d="M64 32V18M60 32h8M60 18h8"></path>`,
    window: `<path class="s9-dx-g-line" d="M8 24h80"></path>
      <rect class="s9-dx-g-fill" x="30" y="19" width="36" height="10" rx="2"></rect>
      <path class="s9-dx-g-edge" d="M30 15v18M66 15v18"></path>`,
    pileup: `<path class="s9-dx-g-line" d="M8 40h80"></path>
      <rect class="s9-dx-g-bar" x="16" y="24" width="9" height="16" rx="2"></rect>
      <rect class="s9-dx-g-bar" x="31" y="16" width="9" height="24" rx="2"></rect>
      <rect class="s9-dx-g-hit" x="46" y="10" width="9" height="30" rx="2"></rect>
      <rect class="s9-dx-g-bar" x="61" y="20" width="9" height="20" rx="2"></rect>
      <rect class="s9-dx-g-bar" x="76" y="28" width="9" height="12" rx="2"></rect>`,
  }[kind] || '';
  return `<svg class="s9-dx-glyph-svg" viewBox="0 0 96 48" fill="none" aria-hidden="true" focusable="false">${body}</svg>`;
};

S9.dxConceptCard = (c) => `<article class="s9-dx-concept" data-tone="${c.tone}">
  <div class="s9-dx-c-top">
    <span class="s9-dx-c-no s9-mono">${escText(c.no)}</span>
    <span class="s9-dx-c-en s9-mono">${escText(c.en)}</span>
    <span class="s9-dx-c-tag s9-mono">${escText(c.tag)}</span>
  </div>
  <h3>${escText(c.term)}</h3>
  <p>${escText(c.text)}</p>
  <div class="s9-dx-c-foot">
    <span class="s9-dx-c-key s9-mono">${escText(c.key)}</span>
    <span class="s9-dx-c-glyph">${S9.dxGlyph(c.kind)}</span>
  </div>
</article>`;

S9.dxStepRow = (t) => `<li class="s9-dx-step" data-tone="${t.tone}" data-boundary="${t.boundaryLabel === '条件' ? 'cond' : 'ban'}">
  <div class="s9-dx-step-head">
    <span class="s9-dx-step-no s9-mono">${escText(t.no)}</span>
    <span class="s9-dx-step-tag">${escText(t.tag)}</span>
    <span class="s9-dx-step-en s9-mono">${escText(t.en)}</span>
    <span class="s9-dx-step-key s9-mono">${escText(t.key)}</span>
  </div>
  <p>${escText(t.text)}</p>
  <div class="s9-dx-step-rule">
    <span class="s9-dx-step-do"><i>要做</i>${escText(t.action)}</span>
    <span class="s9-dx-step-boundary"><i>${escText(t.boundaryLabel)}</i>${escText(t.boundary)}</span>
  </div>
</li>`;

S9.B.pg_dx = () => {
  const P = S9.DX_COUNT;
  const contract = S9.routeDataContract('/dx', 'operating');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-dx-head" ${S9.attrI(1)}>
    <div class="s9-dx-head-main">
      <span class="s9-dx-kicker s9-mono">OPERATING / DX CHASING</span>
      <div class="s9-dx-title-row">
        <h2 class="s9-h s9-dx-title">DX 远距离通信技巧</h2>
        <span class="s9-dx-title-en s9-mono">DX TECHNIQUES</span>
        <span class="s9-dx-count s9-mono">${P.concepts} 概念 · ${P.tips} 要点 · ${P.segments} 段原文</span>
      </div>
      <p class="s9-dx-sub">分裂操作 · DX 窗口 · Pileup 礼仪</p>
      <p class="s9-dx-scope">只做静态速查：split 怎么听、up 多宽、DX 窗口在哪、pileup 怎么排队。实时热点 / DX 远征 / 稀有度分别属于 /dx-spots、/dxpedition、/most-wanted；页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
      <div class="s9-dx-facts">
        <div class="s9-dx-fact"><span>听 / 发</span><b>A 听 · B 发</b></div>
        <div class="s9-dx-fact"><span>UP</span><b class="s9-mono">1–10</b><i>kHz</i></div>
        <div class="s9-dx-fact"><span>20m 窗口</span><b class="s9-mono">14.190–14.200</b></div>
      </div>
    </div>
    <div class="s9-dx-head-side">
      <div class="s9-dx-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-dx-console">
        <div class="s9-dx-console-head"><span>分裂台 / SPLIT CONSOLE</span><span class="s9-mono">A / B</span></div>
        <div class="s9-dx-console-body">
          <div class="s9-dx-pair" aria-hidden="true">
            <div class="s9-dx-vfo" data-vfo="a">
              <span class="s9-dx-vfo-label"><b class="s9-mono">A</b>DX 收听 · RX</span>
              <span class="s9-dx-rail"><i class="s9-dx-rail-mark"></i></span>
            </div>
            <div class="s9-dx-vfo" data-vfo="b">
              <span class="s9-dx-vfo-label"><b class="s9-mono">B</b>DX 发射 · TX</span>
              <span class="s9-dx-rail"><i class="s9-dx-rail-mark"></i></span>
            </div>
            <span class="s9-dx-split-link"></span>
            <span class="s9-dx-split-up s9-mono">UP 1–10 kHz</span>
          </div>
          <div class="s9-dx-window">
            <div class="s9-dx-window-head"><span>DX WINDOW / 20m 示例</span><span class="s9-mono">14.190–14.200</span></div>
            <div class="s9-dx-window-bar" aria-hidden="true"><i></i></div>
            <div class="s9-dx-window-scale s9-mono"><span>14.190</span><span>专供 DX 发射 · 本地守听</span><span>14.200</span></div>
          </div>
          <div class="s9-dx-console-read">
            <div><span>A 听</span><b>DX RX</b></div>
            <div><span>B 发</span><b>DX TX</b></div>
            <div><span>UP</span><b class="s9-mono">1–10</b><i>kHz</i></div>
          </div>
          <p class="s9-dx-console-note">示意：A/B 分工与 up 幅度来自概念 01–02，窗口刻度来自概念 03；不是电台实时频率。</p>
        </div>
      </div>
    </div>
  </div>`;

  /* ---------- 01 核心概念 ---------- */
  const concepts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="dx-c-h">核心概念：4 条</h3>
    <div class="s9-dx-concept-grid">${S9.DX_CONCEPTS.map(S9.dxConceptCard).join('')}</div>
    <div class="s9-dx-foot">${F.note('四条按 core 源顺序：split → up → 窗口 → pileup；读法键只摘原文里的词与数字（A 听 · B 发 / UP 1–10 kHz / 14.190–14.200 / 同时呼叫 · 耐心守听）。')}</div>
  `, { className: 's9-dx-concepts', attrs: `aria-labelledby="dx-c-h" ${S9.attrI(2)}`, flush: true, tag: 'section', head: F.panelHead('01 核心概念 / CONCEPTS', `${P.concepts} 条 · 术语 + 说明 · 原文照录`) })}`;

  /* ---------- 02 追台四拍 ---------- */
  const callers = `<div class="s9-dx-stack" role="img" aria-label="Pileup 堆叠示意：多台同时呼叫，被点到的一台发射，其余守听；条数、宽度与选中项不代表实时呼叫、概率或真实呼号。">
    <div class="s9-dx-stack-head"><span>呼叫堆 / PILEUP</span><span class="s9-mono">${P.callers} CALL</span></div>
    <div class="s9-dx-stack-dx"><span class="s9-mono">DX</span><b>A 听 · B 发</b></div>
    <ol class="s9-dx-callers">
      ${S9.DX_CALLERS.map(c => `<li data-state="${c.state}">
        <span class="s9-mono">CALL ${escText(c.no)}</span>
        <i style="--w:${c.w}%"></i>
        ${c.state === 'hit' ? '<b>被点到</b>' : ''}
      </li>`).join('')}
    </ol>
    <div class="s9-dx-stack-legend">
      <span data-key="hit"><i></i>被点到 → 发射</span>
      <span data-key="wait"><i></i>未点到 → 守听</span>
    </div>
    <p class="s9-dx-stack-note">堆叠示意：条数、宽度与选中项不代表实时呼叫、概率或真实呼号。</p>
  </div>`;

  const sequence = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="dx-s-h">追台四拍：4 条</h3>
    <div class="s9-dx-seq-body">
      ${callers}
      <ol class="s9-dx-steps">${S9.DX_TIPS.map(S9.dxStepRow).join('')}</ol>
    </div>
    <div class="s9-dx-foot">${F.note('四条逐字照录 core；要做 / 边界只摘每条原文的动作与禁止句（04 原文没有禁止句，取「按分区/前缀点名」这一条件）；堆叠图只表达「多台同时呼叫、被点到才发射」，不表示实时呼叫或概率。')}</div>
  `, { className: 's9-dx-sequence', attrs: `aria-labelledby="dx-s-h" ${S9.attrI(3)}`, flush: true, tag: 'section', head: F.panelHead('02 追台四拍 / PILEUP SEQUENCE', `${P.tips} 条 · 原文照录 · 动作 + 边界`) })}`;

  /* ---------- 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-dx-after-body">
      <div class="s9-dx-after-cell">
        <div class="s9-dx-after-head">
          <span class="s9-dx-after-no s9-mono">01</span>
          <span class="s9-dx-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-dx-after-figure"><span class="s9-dx-after-num s9-mono">3</span><span class="s9-dx-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /dx → 操作 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-dx-after-cell">
        <div class="s9-dx-after-head">
          <span class="s9-dx-after-no s9-mono">02</span>
          <span class="s9-dx-after-flag s9-mono">静态登记</span>
        </div>
        <div class="s9-dx-after-figure"><span class="s9-dx-after-num s9-mono">${P.related}</span><span class="s9-dx-after-unit s9-mono">条</span></div>
        <h3>相关主题</h3>
        <div class="s9-dx-topics">${S9.DX_RELATED.map(t => F.tag(t.name)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-dx-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-dx-after', attrs: `${S9.attrI(4)}`, flush: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-dx-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-dx-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-dx-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-dx-layouts">
      ${layoutCard('桌面', '', '≥ 1100px', '页头左文右分裂台；01 两列四卡；02 左呼叫堆、右四条；页尾两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '页头纵排，分裂台整宽；01 两列；02 呼叫堆在上、四条在下；页尾两格。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；01 单列；02 呼叫堆在上、四条在下；动作与边界上下排；页尾纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-dx-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-dx-layouts-panel', flush: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-dx-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('核心概念'), `${P.concepts} 条：术语 / 说明`, 'ham_web_core::dx::DX_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('追台要点'), `${P.tips} 条：正文`, 'ham_web_core::dx::DX_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('分裂台示意'), 'A/B 双轨 + UP 1–10 kHz', '设计板绘制 · 非电台读数', F.badge('示意样本')],
          [F.mono('DX 窗口条'), '20m 14.190–14.200', '原文示例 · 呈现派生', F.badge('派生')],
          [F.mono('呼叫堆'), `${P.callers} 条呼叫条 + 1 条被点到`, '设计板绘制 · 非实时呼叫', F.badge('示意样本')],
          [F.mono('四拍动作 / 边界'), '原文摘录：01–03 取禁止句，04 取条件句', '设计板派生 · 不改写原文', F.badge('派生')],
          [F.mono('页尾自测'), '/dx → 操作，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), `${P.related} 条：DX 远征 / DXCC 稀有度 / 传播与电离层`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${P.search} 条知识条目 + 页面入口`, 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), `${P.segments} 段原文经 kt_tracked 挂知识库词典（en / es）`, 'data/knowledge-i18n/{en,es}/dx.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（dx_data_populated 断言）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('分裂台、窗口条、呼叫堆、四拍动作 / 边界都是版式层：core 只有 4 + 4 条原文；派生层不改写任何读数。')}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-dx-contract', flush: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-dx-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 分裂台）→ 01 四概念 → 02 追台四拍 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${P.concepts} 概念 + ${P.tips} 要点；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。`],
          ['相邻页面', '/dxpedition DX 远征；/most-wanted DXCC 稀有度；/propagation 传播与电离层；/dx-spots 实时热点。本页只做操作速查。'],
          ['覆盖路由', '/dx · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-dx-family', flush: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame()}
  <div class="s9-page s9-dx-page">
    ${head}
    ${concepts}
    ${sequence}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
