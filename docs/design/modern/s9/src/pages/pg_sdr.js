/* S9 CONSOLE · s9/src/pages/pg_sdr.js · 软件定义无线电 SDR（/sdr）页面级板
   功能基线：crates/app/src/pages/sdr.rs
   + crates/core/src/sdr.rs::{SDR_CONCEPTS, SDR_SOFTWARE, WEB_SDR}
   + 路由外壳追加的「自测 3 题」（/sdr → 设备）与「相关主题」（4 条）。
   版面：页头（频谱 / 瀑布监看 + I/Q 正交环）→ 概念链（5 站，从定义到显示）
        → 软件台（接收 4 + 数字模式 1）→ 在线收听（4 条，站点 / 覆盖 / 方式三列）
        → 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   14 条条目（5 概念 + 5 软件 + 4 在线）是 crates/core 的逐字快照；站序、角色、分段、
   平台标签、站点 / 覆盖 / 方式三列与页头监看只是呈现派生，原文整句仍留在每条里。
   页面本身没有输入、判分、筛选、详情、存储或请求；页尾两个外壳块只标位置与行为。
   真实口径与差异见 docs/design/modern/s9-sdr-page-redesign.md。 */

/* crates/core/src/sdr.rs::SDR_CONCEPTS（5 条，名称与说明逐字照录）。 */
S9.SDR_CONCEPTS = [
  ['SDR', 'Software Defined Radio，用软件完成调制解调、滤波等大部分信号处理。'],
  ['正交采样', 'I/Q 两路信号采样，可还原幅度与相位，是 SDR 的核心。'],
  ['直接采样', 'ADC 直接对射频采样，无需模拟变频，代表高端 SDR。'],
  ['RTL-SDR', '基于电视棒芯片的廉价接收机，覆盖约 24MHz–1.7GHz，入门首选。'],
  ['频谱瀑布图', '实时显示频率-时间-强度的三维视图，直观观察信号。'],
];

/* crates/core/src/sdr.rs::SDR_SOFTWARE（5 条，名称与说明逐字照录）。 */
S9.SDR_SOFTWARE = [
  ['SDR#', 'Windows 平台最流行的 SDR 接收软件。'],
  ['Gqrx', 'Linux/macOS 常用 SDR 接收软件。'],
  ['SDR++', '跨平台、开源、界面现代的 SDR 软件。'],
  ['HDSDR', 'Windows 常用，支持多种硬件与插件。'],
  ['WSJT-X / JTDX', '基于 SDR 收发的弱信号数字模式软件（FT8/FT4/JT65）。'],
];

/* crates/core/src/sdr.rs::WEB_SDR（4 条，名称与说明逐字照录）。 */
S9.SDR_WEB = [
  ['WebSDR', '荷兰 Twente 大学运营，全球多站点，浏览器直接收听。'],
  ['KiwiSDR', '全球爱好者架设的在线接收机，覆盖 0–30MHz。'],
  ['KFS WebSDR', '美国 Half Moon Bay 站点，覆盖范围广。'],
  ['GlobalTuners', '远程电台控制，可操作全球各地接收机。'],
];

/* 概念链的角色 / 分段 / 节点图形是呈现派生：只取原文里的身份词，不改写说明。
   顺序与 core 一致——定义 → 采样方法 → 采样架构 → 设备 → 显示，正好是一条从空中到屏幕的线。 */
S9.SDR_NODES = [
  { term: 'SDR', role: '定义', seg: '原理', en: 'DEF', tone: 'accent', glyph: 'sine' },
  { term: '正交采样', role: '方法', seg: '原理', en: 'IQ', tone: 'blue', glyph: 'iq' },
  { term: '直接采样', role: '架构', seg: '原理', en: 'ADC', tone: 'violet', glyph: 'adc' },
  { term: 'RTL-SDR', role: '设备', seg: '硬件', en: 'USB', tone: 'green', glyph: 'dongle' },
  { term: '频谱瀑布图', role: '视图', seg: '显示', en: 'VIEW', tone: 'gold', glyph: 'fall' },
];

/* 软件的平台标签只摘原文用词：原文没写平台的两条（SDR++ / WSJT-X）不补平台。 */
S9.SDR_SOFT_META = {
  'SDR#': { group: 'rx', chips: ['Windows'] },
  Gqrx: { group: 'rx', chips: ['Linux / macOS'] },
  'SDR++': { group: 'rx', chips: ['跨平台', '开源'] },
  HDSDR: { group: 'rx', chips: ['Windows', '插件'] },
  'WSJT-X / JTDX': { group: 'digital', chips: ['弱信号数字模式', 'FT8 / FT4 / JT65'] },
};

/* 在线收听的三列读数只重排原文：原文没有的字段保持空，不补数、不猜。 */
S9.SDR_WEB_META = [
  { org: '荷兰 Twente 大学', coverage: '全球多站点', access: '浏览器直接收听' },
  { org: '全球爱好者架设', coverage: '0–30MHz', access: '在线接收机' },
  { org: '美国 Half Moon Bay', coverage: '覆盖范围广', access: '' },
  { org: '', coverage: '全球各地接收机', access: '远程电台控制' },
];

/* 概念节点的小图只表达原文所述形态：软件处理、I/Q 两路、ADC 抽样、电视棒、瀑布。 */
S9.sdrGlyph = (kind) => {
  if (kind === 'sine') {
    return `<svg class="s9-sdr-glyph" viewBox="0 0 88 44" fill="none" aria-hidden="true">
      <path class="s9-sdr-glyph-line" d="M6 22c8-14 14-14 22 0s14 14 22 0 14-14 22 0"></path>
      <path class="s9-sdr-glyph-grid" d="M28 8v28M50 8v28M72 8v28"></path>
      <path class="s9-sdr-glyph-mark" d="M8 38h72"></path>
    </svg>`;
  }
  if (kind === 'iq') {
    return `<svg class="s9-sdr-glyph" viewBox="0 0 88 44" fill="none" aria-hidden="true">
      <path class="s9-sdr-glyph-line" d="M6 22c8-12 14-12 22 0s14 12 22 0 14-12 22 0"></path>
      <path class="s9-sdr-glyph-line s9-sdr-glyph-iq" d="M6 31c3.5 0 7-3 11-9c8-12 14-12 22 0s14 12 22 0c4-6 7.5-9 11-9"></path>
      <path class="s9-sdr-glyph-mark" d="M8 38h72"></path>
      <text class="s9-sdr-glyph-text" x="8" y="12">I</text>
      <text class="s9-sdr-glyph-text" x="8" y="38">Q</text>
    </svg>`;
  }
  if (kind === 'adc') {
    return `<svg class="s9-sdr-glyph" viewBox="0 0 88 44" fill="none" aria-hidden="true">
      <path class="s9-sdr-glyph-line" d="M6 26h10v-8h10v-6h10v-4h10v-2h10"></path>
      <path class="s9-sdr-glyph-grid" d="M6 38h76"></path>
      <path class="s9-sdr-glyph-mark" d="M52 8h22"></path>
      <path class="s9-sdr-glyph-input" d="M4 6v20"></path>
      <text class="s9-sdr-glyph-text" x="58" y="34">ADC</text>
    </svg>`;
  }
  if (kind === 'dongle') {
    return `<svg class="s9-sdr-glyph" viewBox="0 0 88 44" fill="none" aria-hidden="true">
      <rect class="s9-sdr-glyph-box" x="18" y="20" width="38" height="16" rx="2"></rect>
      <path class="s9-sdr-glyph-line" d="M56 28h10M66 28v-6"></path>
      <path class="s9-sdr-glyph-mark" d="M66 22V8"></path>
      <path class="s9-sdr-glyph-ring" d="M60 16a8 8 0 0 1 12 0"></path>
      <path class="s9-sdr-glyph-ring" d="M55 11a14 14 0 0 1 22 0"></path>
      <text class="s9-sdr-glyph-text" x="20" y="15">USB</text>
    </svg>`;
  }
  return `<svg class="s9-sdr-glyph" viewBox="0 0 88 44" fill="none" aria-hidden="true">
    <rect class="s9-sdr-glyph-screen" x="8" y="8" width="72" height="28" rx="2"></rect>
    <path class="s9-sdr-glyph-band" d="M12 12h22M12 16h16M12 20h28M12 24h12M12 28h20"></path>
    <path class="s9-sdr-glyph-carrier" d="M56 9v26"></path>
    <text class="s9-sdr-glyph-text" x="60" y="20">f</text>
    <text class="s9-sdr-glyph-text" x="60" y="32">t</text>
  </svg>`;
};

S9.B.pg_sdr = () => {
  const concepts = S9.SDR_CONCEPTS;
  const conceptBy = Object.fromEntries(concepts);
  const software = S9.SDR_SOFTWARE;
  const web = S9.SDR_WEB;
  const contract = S9.routeDataContract('/sdr', 'modes');
  const countParts = [
    `${concepts.length} 概念`,
    `${software.length} 软件`,
    `${web.length} 在线`,
  ];

  const head = `<div class="s9-sdr-head" ${S9.attrI(1)}>
    <div class="s9-sdr-head-main">
      <span class="s9-sdr-kicker s9-mono">MODES / SOFTWARE DEFINED RADIO</span>
      <div class="s9-sdr-title-row">
        <h2 class="s9-h s9-sdr-title">软件定义无线电 SDR</h2>
        <span class="s9-sdr-title-en s9-mono">SOFTWARE RADIO</span>
        <span class="s9-sdr-count s9-mono">${countParts.map((p, i) => `<span>${p}${i < countParts.length - 1 ? ' <i>·</i>' : ''}</span>`).join('')}</span>
      </div>
      <p class="s9-sdr-sub">概念 · 架构 · 常用软件</p>
      <p class="s9-sdr-range">只做 SDR 速查：核心概念、常用软件与在线收听入口；不展开硬件参数与选购、上位机安装调试、在线站点的实时状态。站点与地图见「SDR 在线接收站地图」，本地瀑布观测见「SDR 瀑布图」。页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
    </div>
    <div class="s9-sdr-head-side">
      <div class="s9-sdr-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-sdr-monitor">
        <div class="s9-sdr-monitor-head"><span>频谱 · 瀑布 / SPECTRUM</span><span class="s9-mono">f → · t ↓</span></div>
        <div class="s9-sdr-scope" aria-hidden="true">
          <div class="s9-sdr-scope-bars">
            ${[18, 26, 34, 22, 30, 16, 24, 40, 52, 62, 44, 28, 20, 30, 24, 34, 18, 26, 22, 16].map((h, i) => `<i data-on="${i === 8 || i === 9 ? '1' : '0'}" style="height:${h}%"></i>`).join('')}
          </div>
          <div class="s9-sdr-scope-fall"></div>
          <span class="s9-sdr-scope-carrier"></span>
          <span class="s9-sdr-scope-tick s9-mono">f</span>
        </div>
        <div class="s9-sdr-monitor-foot">
          <div class="s9-sdr-iq">
            <div class="s9-sdr-iq-head"><span>I / Q</span><span class="s9-mono">正交</span></div>
            <svg class="s9-sdr-iq-svg" viewBox="0 0 132 32" fill="none" aria-hidden="true">
              <path class="s9-sdr-iq-axis" d="M2 16h128"></path>
              <path class="s9-sdr-iq-i" d="M2 16c9-10 17-10 26 0s17 10 26 0 17-10 26 0 17 10 26 0 17-10 26 0"></path>
              <path class="s9-sdr-iq-q" d="M2 23.5c4.25 0 8.5-2.5 13-7.5c9-10 17-10 26 0s17 10 26 0 17-10 26 0 17 10 26 0c4.5-5 8.75-7.5 13-7.5"></path>
            </svg>
          </div>
          <span class="s9-sdr-monitor-note s9-mono">示意 · 非业务读数</span>
        </div>
      </div>
    </div>
  </div>`;

  const node = (n, i) => {
    const text = conceptBy[n.term];
    return `<article class="s9-sdr-node" data-tone="${n.tone}" data-seg="${n.seg}">
      <header class="s9-sdr-node-head">
        <span class="s9-sdr-node-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
        <span class="s9-sdr-node-role">${escText(n.role)}</span>
      </header>
      <h3 class="s9-sdr-node-term">${escText(n.term)} <i class="s9-mono">${n.en}</i></h3>
      <div class="s9-sdr-node-figure">${S9.sdrGlyph(n.glyph)}</div>
      <p class="s9-sdr-node-text">${escText(text)}</p>
      <span class="s9-sdr-node-seg">${escText(n.seg)}</span>
    </article>`;
  };

  const chain = `${F.panel('', '', `
    <div class="s9-sdr-chain">${S9.SDR_NODES.map(node).join('')}</div>
    <div class="s9-sdr-chain-legend">
      <span class="s9-sdr-chain-legend-item">原理 3 <i>→</i> 硬件 1 <i>→</i> 显示 1</span>
      <span class="s9-sdr-chain-legend-note">链序与分段只重排 core 的 5 条概念；术语与说明逐字照录，各出现一次。节点小图只表达原文所述形态，不是频谱或实测曲线。</span>
    </div>
    <div class="s9-sdr-panel-foot">${F.note('5 条概念按「定义 → 采样方法 → 采样架构 → 设备 → 显示」排成一条从空中到屏幕的线；角色、分段与节点图形是呈现派生，不新增事实。')}</div>
  `, { className: 's9-sdr-chain-panel', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('概念链 / SIGNAL PATH', `${concepts.length} 概念 · 从定义到显示 · 原文顺序`) })}`;

  const softCard = ([name, desc], i) => {
    const meta = S9.SDR_SOFT_META[name];
    return `<article class="s9-sdr-soft" data-group="${meta.group}">
      <header class="s9-sdr-soft-head">
        <span class="s9-sdr-soft-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
        <h3 class="s9-sdr-soft-name">${escText(name)}</h3>
        <span class="s9-sdr-soft-kind">${meta.group === 'digital' ? '数字模式' : '接收'}</span>
      </header>
      <div class="s9-sdr-soft-chips">${meta.chips.map((c) => `<span>${escText(c)}</span>`).join('')}</div>
      <p class="s9-sdr-soft-text">${escText(desc)}</p>
    </article>`;
  };

  const rx = software.filter(([name]) => S9.SDR_SOFT_META[name].group === 'rx');
  const digital = software.filter(([name]) => S9.SDR_SOFT_META[name].group === 'digital');

  const softwarePanel = `${F.panel('', '', `
    <div class="s9-sdr-software">
      <section class="s9-sdr-soft-group" data-group="rx" aria-label="接收软件">
        <header class="s9-sdr-soft-group-head">
          <span class="s9-sdr-soft-group-name">接收软件</span>
          <span class="s9-sdr-soft-group-en s9-mono">RECEIVE</span>
          <span class="s9-sdr-soft-group-note">按平台与插件选择</span>
        </header>
        <div class="s9-sdr-soft-grid">${rx.map(softCard).join('')}</div>
      </section>
      <section class="s9-sdr-soft-group" data-group="digital" aria-label="数字模式软件">
        <header class="s9-sdr-soft-group-head">
          <span class="s9-sdr-soft-group-name">数字模式</span>
          <span class="s9-sdr-soft-group-en s9-mono">DIGITAL</span>
          <span class="s9-sdr-soft-group-note">基于 SDR 收发的弱信号数字模式</span>
        </header>
        <div class="s9-sdr-soft-grid">${digital.map((row) => softCard(row, software.indexOf(row))).join('')}</div>
      </section>
    </div>
    <div class="s9-sdr-panel-foot">${F.note('软件名称与说明逐字照录 core。接收 4 条与数字模式 1 条按「用途」分组，平台标签只摘原文用词（SDR# / HDSDR = Windows，Gqrx = Linux/macOS，SDR++ = 跨平台 · 开源）；原文没写平台的两条不补平台。')}</div>
  `, { className: 's9-sdr-software-panel', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('软件台 / SOFTWARE', `${software.length} 软件 · 接收 ${rx.length} + 数字模式 ${digital.length}`) })}`;

  const webField = (label, value) => `<div class="s9-sdr-web-field">
    <span class="s9-sdr-web-label">${label}</span>
    <span class="s9-sdr-web-value${value ? '' : ' s9-sdr-web-value--empty'}"${value ? '' : ' title="原文未给出"'}>${value ? escText(value) : '—'}</span>
  </div>`;

  const webRow = ([name, desc], i) => {
    const meta = S9.SDR_WEB_META[i];
    return `<article class="s9-sdr-web-row" data-web="${i + 1}">
      <span class="s9-sdr-web-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <div class="s9-sdr-web-id">
        <h3 class="s9-sdr-web-name">${escText(name)}</h3>
        <p class="s9-sdr-web-text">${escText(desc)}</p>
      </div>
      <div class="s9-sdr-web-fields">
        ${webField('站点 / 运营', meta.org)}
        ${webField('覆盖 / 能力', meta.coverage)}
        ${webField('方式', meta.access)}
      </div>
    </article>`;
  };

  const webPanel = `${F.panel('', '', `
    <div class="s9-sdr-web">${web.map(webRow).join('')}</div>
    <div class="s9-sdr-xref">
      <span class="s9-sdr-xref-label s9-mono">SEE ALSO</span>
      <span class="s9-sdr-xref-item"><b>SDR 在线接收站地图</b><i class="s9-mono">/sdr-map</i></span>
      <span class="s9-sdr-xref-item"><b>SDR 瀑布图</b><i class="s9-mono">/sdr-waterfall</i></span>
      <span class="s9-sdr-xref-note">本页只列入口名称与原文说明：core 没有站点 URL 与实时状态，板上不画「打开」按钮。</span>
    </div>
    <div class="s9-sdr-panel-foot">${F.note('在线平台名称与说明逐字照录 core。右侧三列只重排原文：站点 / 运营、覆盖 / 能力、方式；原文没有的字段保持 —（KFS 未给方式、GlobalTuners 未给站点），不补数、不猜覆盖范围。')}</div>
  `, { className: 's9-sdr-web-panel', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('在线收听 / WEB SDR', `${web.length} 在线 · 无需本地硬件`) })}`;

  const after = `${F.panel('', '', `
    <div class="s9-sdr-after-body">
      <div class="s9-sdr-after-cell">
        <span class="s9-sdr-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /sdr → 设备 从 A 类题库抽 3 题；单选 / 多选，作答即判分，计数行给已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-sdr-after-cell">
        <span class="s9-sdr-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <div class="s9-sdr-related">
          ${[['GNU Radio', '/gnuradio'], ['收发信机', '/transceiver'], ['数字模式', '/modes'], ['在线 SDR 接收站', '/sdr-map']].map(([name, path]) => `<span class="s9-sdr-related-link"><b>${name}</b><i class="s9-mono">${path}</i></span>`).join('')}
        </div>
      </div>
    </div>
    <div class="s9-sdr-panel-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置与行为，不复制题库题目。相关主题的显示名取自 core::related::RELATED。')}</div>
  `, { className: 's9-sdr-after', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 2 块') })}`;

  const wire = (kind) => `<div class="s9-sdr-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-sdr-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-sdr-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-sdr-layouts">
      ${layoutCard('桌面', '', '≥ 1100px', '页头左文右频谱 / 瀑布监看；概念链 5 站横排；软件台左 2×2 接收 + 右数字模式；在线收听 4 行（名称 / 说明 + 三列字段）；页尾 2 格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '1024 设计板内容宽 698px，提前降级。监看移到页头下方横排；概念链改 2 列 + 末格跨列；软件台纵排（接收 2 列在上、数字模式在下）；在线收听三列字段落到说明下方。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '监看移到页头下方并收窄（≤480px 收起）；概念链单列并隐藏连接线；软件台单列；在线收听改卡片（三列字段两列排）；页尾、版式、契约、族级单列。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现，相关主题恒为 4 条。', 'after')}
    </div>
    <div class="s9-sdr-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-sdr-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-sdr-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('核心概念'), `${concepts.length} 条（名称 + 说明），顺序照录`, 'ham_web_core::sdr::SDR_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('常用软件'), `${software.length} 条（名称 + 说明），顺序照录`, 'ham_web_core::sdr::SDR_SOFTWARE', F.badge('静态数据', 'accent')],
          [F.mono('在线收听'), `${web.length} 条（名称 + 说明），顺序照录`, 'ham_web_core::sdr::WEB_SDR', F.badge('静态数据', 'accent')],
          [F.mono('概念链'), '原理 3 · 硬件 1 · 显示 1；顺序与 core 一致', '设计板派生 · 5 条概念的语义分段', F.badge('派生')],
          [F.mono('角色与节点图'), '定义 / 方法 / 架构 / 设备 / 视图；5 个形态小图', '设计板派生 · 只表达原文所述形态', F.badge('示意')],
          [F.mono('页头监看'), '频谱柱 + 瀑布条纹 + I/Q 正交环', '设计板派生 · 非业务读数', F.badge('示意')],
          [F.mono('软件分组'), `接收 ${rx.length}（SDR# / Gqrx / SDR++ / HDSDR）+ 数字模式 ${digital.length}（WSJT-X / JTDX）`, '设计板派生 · 按原文用途分组', F.badge('派生')],
          [F.mono('平台标签'), 'Windows / Linux / macOS / 跨平台 / 开源 / 插件', '设计板派生 · 只摘原文用词', F.badge('派生')],
          [F.mono('在线三列'), '站点 / 运营 · 覆盖 / 能力 · 方式；缺项保持 —', '设计板派生 · 原文摘录重排', F.badge('派生')],
          [F.mono('页尾自测'), '/sdr → 设备，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), 'GNU Radio / 收发信机 / 数字模式 / 在线 SDR 接收站', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'sdr.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（sdr_data_populated 断言三组均非空）；本页无加载 / 错误态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
  `, { className: 's9-sdr-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-sdr-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 概念链（概念）→ 软件台（软件）→ 在线收听（入口）→ 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${concepts.length} 概念 + ${software.length} 软件 + ${web.length} 在线入口；无搜索 / 筛选 / 详情 / 判分 / 存储。`],
          ['相邻页面', '/sdr-map SDR 在线接收站地图（站点与定位）；/sdr-waterfall SDR 瀑布图（本地观测）；/gnuradio GNU Radio（框图工具）；/dsp 数字信号处理基础（采样与滤波原理）。'],
          ['覆盖路由', '/sdr · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-sdr-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MD', 'modes 族 · 模式知识') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-sdr-page" data-route-board="pg_sdr" data-sig="read">
    ${head}
    ${chain}
    ${softwarePanel}
    ${webPanel}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
