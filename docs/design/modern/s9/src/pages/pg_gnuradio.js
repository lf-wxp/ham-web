/* S9 CONSOLE · s9/src/pages/pg_gnuradio.js · SDR 硬件与 GNU Radio（/gnuradio）页面级板
   功能基线：crates/app/src/pages/gnuradio.rs
   + crates/core/src/gnuradio.rs::{SDR_HARDWARE, GNU_RADIO_CONCEPTS, GNU_RADIO_TIPS}
   + 路由外壳追加的「自测 3 题」（/gnuradio → 设备）与「相关主题」（3 条）。
   版面：页头（三档计数 + 接线板示意）→ 01 选型架（接收 3 / 收发 2 / 收发一体 1）
        → 02 流图台（示例流图 + 5 个概念积木）→ 03 上手链（4 步）
        → 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   6 机型、5 概念、4 条要点是 crates/core 的逐字快照；类型分组、覆盖 / 定位标签、
   概念角色、上手阶段与页头接线板只是呈现派生，原文整句仍留在每一行里。
   页面本身没有输入、判分、筛选、详情、存储或请求；页尾两个外壳块只标位置与行为。
   真实口径与差异见 docs/design/modern/s9-gnuradio-page-redesign.md。 */

/* crates/core/src/gnuradio.rs::SDR_HARDWARE（6 条，名称 / 类型 / 说明逐字照录）。 */
S9.GNU_HARDWARE = [
  ['RTL-SDR', '接收', '约 24MHz–1.7GHz，廉价入门首选。'],
  ['Airspy', '接收', '高性能接收机，R2 / Mini 覆盖宽频。'],
  ['SDRplay RSP', '接收', '宽频接收，覆盖 LW/MW/HF/VHF/UHF。'],
  ['HackRF One', '收发', '1MHz–6GHz 半双工收发，适合实验。'],
  ['USRP', '收发', '高端软件无线电平台，科研与基站。'],
  ['ICOM IC-705', '收发一体', '内置频谱瀑布，便携全频段收发。'],
];

/* crates/core/src/gnuradio.rs::GNU_RADIO_CONCEPTS（5 条，名称与说明逐字照录）。 */
S9.GNU_CONCEPTS = [
  ['流图 Flowgraph', '用模块（block）连接成信号处理流水线。'],
  ['信号源 / 汇', 'Source 采集、Sink 输出，中间连接滤波器、解调器等模块。'],
  ['GNU Radio Companion', '图形化拖拽搭建流图的工具（GRC）。'],
  ['采样率与带宽', '采样率决定可观察带宽，需满足奈奎斯特采样定理。'],
  ['应用', '解码数传、分析信号、自研接收机原型。'],
];

/* crates/core/src/gnuradio.rs::GNU_RADIO_TIPS（4 条，逐字照录）。 */
S9.GNU_TIPS = [
  '入门从 GRC 拖拽「信号源 → 低通 → 解调 → 音频输出」开始。',
  '先熟悉 FM 接收流图，再尝试 AM / SSB 与数字模式解码。',
  '注意驱动与采样率设置，避免丢样（underflow / overflow）。',
  '配合 RTL-SDR 驱动（rtl-sdr）与 SoapySDR 通用接口。',
];

/* 类型分栏沿用 core 的「类型」列：接收 3 / 收发 2 / 收发一体 1，顺序不变。
   三档颜色只帮助扫读，不表达推荐或性能高低。 */
S9.GNU_LANES = [
  { type: '接收', en: 'RX', tone: 'blue' },
  { type: '收发', en: 'TX / RX', tone: 'violet' },
  { type: '收发一体', en: 'ALL-IN-ONE', tone: 'gold' },
];

/* 覆盖与定位只摘原文用词：原文没有覆盖数值的 USRP 保持空值，不补数、不猜范围。 */
S9.GNU_HW_META = {
  'RTL-SDR': { cover: '约 24MHz–1.7GHz', tags: ['廉价入门首选'] },
  Airspy: { cover: 'R2 / Mini 覆盖宽频', tags: ['高性能接收机'] },
  'SDRplay RSP': { cover: 'LW/MW/HF/VHF/UHF', tags: ['宽频接收'] },
  'HackRF One': { cover: '1MHz–6GHz', tags: ['半双工收发', '适合实验'] },
  USRP: { cover: '', tags: ['科研与基站'] },
  'ICOM IC-705': { cover: '全频段', tags: ['便携', '内置频谱瀑布'] },
};

/* 概念的「角色」是呈现派生：把原文里它承担的身份摘成一个词，不改写说明。 */
S9.GNU_CONCEPT_META = [
  { role: '结构', en: 'FLOWGRAPH', tone: 'accent' },
  { role: '端点', en: 'SOURCE / SINK', tone: 'blue' },
  { role: '工具', en: 'GRC', tone: 'violet' },
  { role: '约束', en: 'RATE', tone: 'gold' },
  { role: '产物', en: 'USE', tone: 'green' },
];

/* 示例流图的 4 个节点照录「上手要点」第 1 条：信号源 → 低通 → 解调 → 音频输出。 */
S9.GNU_FLOW_NODES = [
  { name: '信号源', en: 'SOURCE', kind: 'source' },
  { name: '低通', en: 'LPF', kind: 'block' },
  { name: '解调', en: 'DEMOD', kind: 'block' },
  { name: '音频输出', en: 'SINK', kind: 'sink' },
];

/* 上手阶段是呈现派生：从每条要点里摘出一个动作阶段，原文整句仍留在右侧。 */
S9.GNU_TIP_META = [
  { stage: '装第一张图', en: 'BUILD', tone: 'accent' },
  { stage: '换模式', en: 'EXPAND', tone: 'blue' },
  { stage: '稳采样', en: 'STABILIZE', tone: 'violet' },
  { stage: '接硬件', en: 'DRIVER', tone: 'green' },
];

/* 端口小图：只画一个 connector 与三根引线，不暗示任何具体机型的外形。 */
S9.gnuPortGlyph = () => `<svg class="s9-gnu-rig-port-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <circle class="s9-gnu-port-ring" cx="9" cy="12" r="4.5"></circle>
  <circle class="s9-gnu-port-dot" cx="9" cy="12" r="1.6"></circle>
  <path class="s9-gnu-port-pin" d="M14 9h6 M14 12h8 M14 15h5"></path>
</svg>`;

S9.B.pg_gnuradio = () => {
  const hardware = S9.GNU_HARDWARE;
  const concepts = S9.GNU_CONCEPTS;
  const tips = S9.GNU_TIPS;
  const contract = S9.routeDataContract('/gnuradio', 'modes');

  const laneRows = (type) => hardware.filter(([, kind]) => kind === type);

  const head = `<div class="s9-gnu-head" ${S9.attrI(1)}>
    <div class="s9-gnu-head-main">
      <span class="s9-gnu-kicker s9-mono">MODES / SDR HARDWARE + GNU RADIO</span>
      <div class="s9-gnu-title-row">
        <h2 class="s9-h s9-gnu-title">SDR 硬件与 GNU Radio</h2>
        <span class="s9-gnu-title-en s9-mono">RECEIVE-CHAIN BENCH</span>
        <span class="s9-gnu-count s9-mono"><span>${hardware.length} 机型</span><i>·</i><span>${concepts.length} 概念</span><i>·</i><span>${tips.length} 步</span></span>
      </div>
      <p class="s9-gnu-sub">接收机选型 · 软件无线电流图</p>
      <p class="s9-gnu-range">只做速查：先按用途挑一台 SDR，再认识 GNU Radio 的 5 个概念，最后用 4 条要点跑通第一张流图。不展开频段规划、驱动安装步骤与流图参数调试；在线收听与常用软件见「软件定义无线电 SDR」，采样与滤波原理见「数字信号处理基础」。页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
    </div>
    <div class="s9-gnu-head-side">
      <div class="s9-gnu-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-gnu-patch" aria-hidden="true">
        <div class="s9-gnu-patch-head"><span>选型 → 积木 → 跑通</span><span class="s9-mono">PATCH BAY</span></div>
        <div class="s9-gnu-patch-stages">
          ${[
            ['01 RIG', hardware.length, '机型', 'blue'],
            ['02 BLOCK', concepts.length, '概念', 'violet'],
            ['03 RUN', tips.length, '步', 'green'],
          ].map(([k, n, unit, tone], i) => `${i ? '<span class="s9-gnu-patch-wire"></span>' : ''}<div class="s9-gnu-patch-stage" data-tone="${tone}">
            <span class="s9-gnu-patch-key s9-mono">${k}</span>
            <b class="s9-gnu-patch-num s9-mono">${n}</b>
            <i class="s9-gnu-patch-unit">${unit}</i>
          </div>`).join('')}
        </div>
        <div class="s9-gnu-patch-flow">
          ${S9.GNU_FLOW_NODES.map((n, i) => `${i ? '<span class="s9-gnu-patch-line"></span>' : ''}<span class="s9-gnu-patch-block" data-kind="${n.kind}"><i></i></span>`).join('')}
        </div>
        <span class="s9-gnu-patch-note s9-mono">示意 · 非业务读数</span>
      </div>
    </div>
  </div>`;

  const rigRow = ([name, , desc]) => {
    const meta = S9.GNU_HW_META[name];
    return `<article class="s9-gnu-rig">
      <span class="s9-gnu-rig-port" aria-hidden="true">${S9.gnuPortGlyph()}</span>
      <div class="s9-gnu-rig-id">
        <h4 class="s9-gnu-rig-name">${escText(name)}</h4>
        <div class="s9-gnu-rig-tags">${meta.tags.map((tag) => `<span class="s9-gnu-rig-tag">${escText(tag)}</span>`).join('')}</div>
      </div>
      <div class="s9-gnu-rig-cover">
        <span class="s9-gnu-rig-label">覆盖</span>
        <b class="s9-gnu-rig-cover-value s9-mono${meta.cover ? '' : ' s9-gnu-rig-cover-value--empty'}"${meta.cover ? '' : ' title="原文未给出覆盖范围"'}>${meta.cover ? escText(meta.cover) : '—'}</b>
      </div>
      <p class="s9-gnu-rig-text">${escText(desc)}</p>
    </article>`;
  };

  const rack = `${F.panel('', '', `
    <div class="s9-gnu-rack">
      ${S9.GNU_LANES.map((lane, laneIndex) => {
        const rows = laneRows(lane.type);
        return `<section class="s9-gnu-lane" data-tone="${lane.tone}" aria-label="${escText(lane.type)} ${rows.length} 款">
          <header class="s9-gnu-lane-head">
            <span class="s9-gnu-lane-no s9-mono" aria-hidden="true">${pad(laneIndex + 1)}</span>
            <h3 class="s9-gnu-lane-name">${escText(lane.type)}</h3>
            <span class="s9-gnu-lane-meta s9-mono">${lane.en} · ${rows.length}</span>
          </header>
          <div class="s9-gnu-lane-rows">${rows.map(rigRow).join('')}</div>
        </section>`;
      }).join('')}
    </div>
    <div class="s9-gnu-panel-foot">${F.note('6 款机型、名称、类型与说明逐字照录 core。类型分栏沿用原文「类型」列（接收 3 / 收发 2 / 收发一体 1）；「覆盖」与右侧标签只摘原文用词，USRP 原文未给覆盖范围，保持 —。')}</div>
  `, { className: 's9-gnu-rack-panel', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('选型架 / RIG RACK', `${hardware.length} 机型 · 接收 3 · 收发 2 · 收发一体 1`) })}`;

  const flowNode = (n, i) => `<div class="s9-gnu-node" data-kind="${n.kind}">
    <span class="s9-gnu-node-port" aria-hidden="true"></span>
    <b class="s9-gnu-node-name">${escText(n.name)}</b>
    <i class="s9-gnu-node-en s9-mono">${n.en}</i>
    ${i < S9.GNU_FLOW_NODES.length - 1 ? '<span class="s9-gnu-node-out" aria-hidden="true"></span>' : ''}
  </div>`;

  const blockCard = ([name, desc], i) => {
    const meta = S9.GNU_CONCEPT_META[i];
    return `<article class="s9-gnu-block" data-tone="${meta.tone}">
      <header class="s9-gnu-block-head">
        <span class="s9-gnu-block-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
        <span class="s9-gnu-block-role">${escText(meta.role)}</span>
        <span class="s9-gnu-block-en s9-mono">${meta.en}</span>
      </header>
      <h3 class="s9-gnu-block-name">${escText(name)}</h3>
      <p class="s9-gnu-block-text">${escText(desc)}</p>
    </article>`;
  };

  const flow = `${F.panel('', '', `
    <div class="s9-gnu-flow">
      <div class="s9-gnu-canvas" role="group" aria-label="示例流图：信号源、低通、解调、音频输出">
        <div class="s9-gnu-canvas-head"><span>示例流图 / SAMPLE</span><span class="s9-mono">4 BLOCKS</span></div>
        <div class="s9-gnu-canvas-body">${S9.GNU_FLOW_NODES.map(flowNode).join('')}</div>
        <p class="s9-gnu-canvas-foot">节点文字照录「上手要点」第 1 条；这是形态示意，不是 GRC 截图，也没有接线参数。</p>
      </div>
      <div class="s9-gnu-blocks">${concepts.map(blockCard).join('')}</div>
    </div>
    <div class="s9-gnu-panel-foot">${F.note('5 个概念与说明逐字照录 core。左侧示例流图的 4 个节点取自「上手要点」第 1 条原文；角色（结构 / 端点 / 工具 / 约束 / 产物）与英文缩写是呈现派生，不改写概念本身。')}</div>
  `, { className: 's9-gnu-flow-panel', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('流图台 / FLOWGRAPH', `${concepts.length} 概念 · 从画布到产物`) })}`;

  const tipRow = (tip, i) => {
    const meta = S9.GNU_TIP_META[i];
    return `<li class="s9-gnu-tip" data-tone="${meta.tone}">
      <span class="s9-gnu-tip-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <div class="s9-gnu-tip-id">
        <h3 class="s9-gnu-tip-stage">${escText(meta.stage)}</h3>
        <span class="s9-gnu-tip-en s9-mono">${meta.en}</span>
      </div>
      <p class="s9-gnu-tip-text">${escText(tip)}</p>
    </li>`;
  };

  const tipsPanel = `${F.panel('', '', `
    <ol class="s9-gnu-tips">${tips.map(tipRow).join('')}</ol>
    <div class="s9-gnu-panel-foot">${F.note('4 条要点逐字照录 core；阶段名（装第一张图 / 换模式 / 稳采样 / 接硬件）只从原文动作里摘出，原文整句仍是右侧文字。四步没有完成状态、没有进度存档，也不检查本地是否已装驱动。')}</div>
  `, { className: 's9-gnu-tips-panel', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('上手链 / FIRST RUN', `${tips.length} 步 · 从 GRC 到接口`) })}`;

  const after = `${F.panel('', '', `
    <div class="s9-gnu-after-body">
      <div class="s9-gnu-after-cell">
        <span class="s9-gnu-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /gnuradio → 设备 从 A 类题库抽 3 题；单选 / 多选，作答即判分，计数行给已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-gnu-after-cell">
        <span class="s9-gnu-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <div class="s9-gnu-after-related">
          ${[['SDR', '/sdr'], ['FT8 / FT4', '/ft8'], ['WSPR', '/wspr']].map(([name, path]) => `<span class="s9-gnu-after-link"><b>${name}</b><i class="s9-mono">${path}</i></span>`).join('')}
        </div>
      </div>
    </div>
    <div class="s9-gnu-panel-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置与行为，不复制题库题目。相关主题的显示名取自 core::related::RELATED。')}</div>
  `, { className: 's9-gnu-after', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 2 块') })}`;

  const rackSketch = `<div class="s9-gnu-sketch" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, sketch = '') => `<div class="s9-gnu-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${sketch === 'rack' ? rackSketch : ''}
    ${sketch === 'flow' ? '<div class="s9-gnu-sketch s9-gnu-sketch--flow" aria-hidden="true"><span></span><span></span><span></span><span></span></div>' : ''}
    <p class="s9-gnu-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-gnu-layouts">
      ${layoutCard('桌面', '', '≥ 1100px', '页头左文右接线板；选型架 3 条类型栏（左类型轨 + 4 列机型行）；流图台左示例画布 + 右 2 列积木；上手链 3 列；页尾 2 格。', 'rack')}
      ${layoutCard('平板', 'blue', '721–1099px', '1024 设计板内容宽 698px，提前降级。类型轨变成栏头横条；流图台左右分栏（画布 + 单列积木）；上手链仍 3 列；页尾 2 格。', 'flow')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排，接线板全宽；机型行改卡片（名称 + 标签 / 覆盖 / 原文三段）；积木单列；上手链阶段名落到原文上方；页尾、版式、契约、族级单列。')}
      ${layoutCard('页尾', 'accent', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现，相关主题恒为 3 条。')}
    </div>
    <div class="s9-gnu-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-gnu-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-gnu-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('硬件选型'), `${hardware.length} 条（名称 / 类型 / 说明），顺序照录`, 'ham_web_core::gnuradio::SDR_HARDWARE', F.badge('静态数据', 'accent')],
          [F.mono('GNU Radio 概念'), `${concepts.length} 条（名称 + 说明），顺序照录`, 'ham_web_core::gnuradio::GNU_RADIO_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('上手要点'), `${tips.length} 条，顺序照录`, 'ham_web_core::gnuradio::GNU_RADIO_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('类型分栏'), '接收 3 · 收发 2 · 收发一体 1；顺序沿用 core', '设计板派生 · 原文「类型」列', F.badge('派生')],
          [F.mono('覆盖 / 定位'), '只摘原文用词；USRP 未给覆盖 → —', '设计板派生 · 原文摘录重排', F.badge('派生')],
          [F.mono('概念角色'), '结构 / 端点 / 工具 / 约束 / 产物；5 个英文缩写', '设计板派生 · 只表达承担的身份', F.badge('派生')],
          [F.mono('示例流图'), '信号源 → 低通 → 解调 → 音频输出', '「上手要点」第 1 条原文', F.badge('派生')],
          [F.mono('页头接线板'), `3 档计数 ${hardware.length} / ${concepts.length} / ${tips.length} + 4 个无名方块`, '设计板派生 · 非业务读数', F.badge('示意')],
          [F.mono('页尾自测'), '/gnuradio → 设备，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), 'SDR / FT8 / FT4 / WSPR', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'gnuradio.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（gnuradio_data_populated 断言三组均非空）；本页无加载 / 错误态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
  `, { className: 's9-gnu-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-gnu-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 选型架（硬件）→ 流图台（概念）→ 上手链（步骤）→ 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${hardware.length} 机型 + ${concepts.length} 概念 + ${tips.length} 步；无搜索 / 筛选 / 详情 / 判分 / 存储。`],
          ['相邻页面', '/sdr 软件定义无线电（软件与在线入口）；/dsp 数字信号处理基础（采样与滤波原理）；/ft8 FT8 / FT4（弱信号数字模式）；/transceiver 收发信机（整机形态与参数）。'],
          ['覆盖路由', '/gnuradio · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-gnu-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MD', 'modes 族 · 模式知识') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-gnuradio-page" data-route-board="pg_gnuradio" data-sig="read">
    ${head}
    ${rack}
    ${flow}
    ${tipsPanel}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
