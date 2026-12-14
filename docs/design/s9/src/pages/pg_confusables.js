/* S9 CONSOLE · s9/src/pages/pg_confusables.js · 易混淆辨析（/confusables）页面级板
   功能基线：crates/app/src/pages/confusables/ 的速查 + 判断题；数据源 crates/core/src/confusables.rs。
   版面：页头 → 索引 + 连续辨析册（10 组）→ 判断台（19 段进度 / 判定带 / 本轮读数）→ 四态矩阵 → 数据契约。
   板内 10 组 / 35 个概念 / 19 道判断为真实内容快照；练习进度为状态示例，不是业务读数。
   真实口径与差异说明见 s9-confusables-page-redesign.md。 */

S9.B.pg_confusables = () => {
  const contract = S9.routeDataContract('/confusables', 'reference');

  // crates/core/src/confusables.rs · CONFUSABLES 内容快照（10 组 / 35 个概念）。
  const groups = [
    {
      title: 'dB 家族',
      confusion: '分不清哪个是「相对比值」、哪个是「绝对电平」、哪个是「天线增益」。',
      items: [
        ['dB', '两个功率比值的对数单位，无量纲，只表示倍率关系。'],
        ['dBm', '以 1 mW 为基准的绝对功率电平，如 30 dBm = 1 W。'],
        ['dBi', '天线增益，相对理想点源（各向同性辐射体）。'],
        ['dBd', '天线增益，相对半波振子（偶极天线）。'],
      ],
      tip: 'dBi = dBd + 2.15 dB；dBm 是绝对值，dB/dBi/dBd 是比值。',
    },
    {
      title: '调制方式与带宽',
      confusion: 'AM / SSB / FM / CW 各自带宽与用途容易记串。',
      items: [
        ['CW 等幅电报', '带宽最窄，约 100–300 Hz，弱信号能力强。'],
        ['SSB 单边带', '约 2.7 kHz，功率利用率约为 AM 的 4 倍。'],
        ['AM 调幅', '约 6 kHz，含载波和上下两个边带。'],
        ['FM 调频', '12.5 / 25 kHz，抗干扰强，用于 VHF/UHF 本地。'],
      ],
      tip: '带宽从小到大：CW < SSB < AM < FM。',
    },
    {
      title: '发射类别标识',
      confusion: 'A1A、J3E、F3E 这类 ITU 发射类别记不住每位的含义。',
      items: [
        ['第一位（调制方式）', 'A 幅度、F 频率、G 相位、J 单边带抑制载波。'],
        ['第二位（信号性质）', '1 单一数字信道、2 数字、3 单路模拟。'],
        ['第三位（信息类型）', 'A 电报、B 数据传输、E 电话、F 电视。'],
      ],
      tip: 'J3E = 单边带·单路模拟·电话；A1A = 幅度·数字·电报。',
    },
    {
      title: '频率与波长',
      confusion: '给频率算波长、给波长算频率时方向会搞反。',
      items: [
        ['换算公式', 'λ(m) = 300 ÷ f(MHz)。'],
        ['7 MHz', '对应 40 米波段。'],
        ['14 MHz', '对应 20 米波段。'],
        ['3.5 MHz', '对应 80 米波段。'],
      ],
      tip: '频率越高波长越短，二者成反比。',
    },
    {
      title: '边带选择惯例',
      confusion: '到底 10 MHz 以上用 USB 还是 LSB 总是记反。',
      items: [
        ['10 MHz 以下', '如 80m、40m，惯例使用 LSB（下边带）。'],
        ['10 MHz 以上', '如 20m、15m、10m，惯例使用 USB（上边带）。'],
        ['VHF/UHF', '统一使用 USB。'],
      ],
      tip: '口诀：下（低频）用 LSB，上（高频）用 USB。',
    },
    {
      title: '操作证类别权限',
      confusion: 'A / B / C 三类各自频段与功率上限容易记混。',
      items: [
        ['A 类', '30–3000 MHz，发射功率 ≤ 25 W。'],
        ['B 类', '30 MHz 以下 <15 W 或 30 MHz 以上 ≤ 25 W。'],
        ['C 类', '30 MHz 以下 ≤ 1000 W 或 30 MHz 以上 ≤ 25 W。'],
      ],
      tip: 'A 只在 VHF/UHF；B/C 可上 HF，C 功率上限最高。',
    },
    {
      title: '电阻 / 电容 / 电感串并联',
      confusion: '电容与电阻的串并联规律正好相反，最容易错。',
      items: [
        ['电阻串联', 'R = R₁ + R₂。'],
        ['电阻并联', '1/R = 1/R₁ + 1/R₂。'],
        ['电容并联', 'C = C₁ + C₂（与电阻相反）。'],
        ['电感串联', 'L = L₁ + L₂（与电阻相同）。'],
      ],
      tip: '电容串并联与电阻相反，电感与电阻相同。',
    },
    {
      title: '功率与 dB 换算',
      confusion: '功率翻倍对应多少 dB、10 倍对应多少 dB 记不牢。',
      items: [
        ['功率 ×2', '约 +3 dB。'],
        ['功率 ×10', '约 +10 dB。'],
        ['功率 ÷2', '约 −3 dB。'],
      ],
      tip: '3 dB ≈ 2 倍，10 dB = 10 倍，20 dB = 100 倍。',
    },
    {
      title: '天线极化',
      confusion: '水平极化和垂直极化如何判断。',
      items: [
        ['水平极化', '电场方向与地面平行（振子水平放置）。'],
        ['垂直极化', '电场方向与地面垂直（振子垂直放置）。'],
        ['极化损耗', '收发极化不一致时会产生显著损耗。'],
      ],
      tip: '看振子摆放方向：横着是水平极化，竖着是垂直极化。',
    },
    {
      title: '功率 / 电压 / 电流单位',
      confusion: '瓦特、毫瓦、dBm 与电压、电流之间的关系。',
      items: [
        ['功率', 'W（瓦），1 W = 1000 mW。'],
        ['电压', 'V（伏），有效值。'],
        ['电流', 'A（安），1 A = 1000 mA。'],
        ['dBm 与 mW', '0 dBm = 1 mW，30 dBm = 1 W。'],
      ],
      tip: 'P = U × I；每 +10 dBm 功率 ×10。',
    },
  ];

  const totalConcepts = groups.reduce((sum, g) => sum + g.items.length, 0);
  const quizTotal = 19; // crates/core/src/confusables.rs · CONFUSABLE_QUIZ.len()
  const pad = (n) => String(n).padStart(2, '0');
  const letters = 'ABCD';

  const modeChip = (text, mode, on) => F.chip(text, {
    act: 'conf-mode',
    data: { mode },
    on,
    extra: `role="tab" id="conf-tab-${mode}" aria-controls="conf-pane-${mode}" aria-selected="${on}" tabindex="${on ? 0 : -1}"`,
  });

  const indexRow = (g, i) => `<a class="s9-conf-index-row" href="#/pg_confusables" data-act="conf-jump" data-target="conf-${pad(i + 1)}" aria-label="跳到第 ${i + 1} 组：${g.title}"${i === 0 ? ' data-on="1" aria-current="location"' : ''}>
    <span class="s9-conf-index-num s9-mono" aria-hidden="true">${pad(i + 1)}</span>
    <span class="s9-conf-index-name">${g.title}</span>
    <span class="s9-conf-index-count s9-mono" aria-hidden="true">${g.items.length}</span>
  </a>`;

  const row = (item, i) => `<div class="s9-conf-row">
    <span class="s9-conf-row-key s9-mono" aria-hidden="true">${letters[i]}</span>
    <dt class="s9-conf-row-name">${item[0]}</dt>
    <dd class="s9-conf-row-desc">${item[1]}</dd>
  </div>`;

  const entry = (g, i) => {
    const id = `conf-${pad(i + 1)}`;
    return `<section class="s9-conf-entry" id="${id}" aria-labelledby="${id}-title" tabindex="-1">
      <div class="s9-conf-entry-head">
        <span class="s9-conf-entry-num s9-mono" aria-hidden="true">${pad(i + 1)}</span>
        <h3 class="s9-conf-entry-title" id="${id}-title">${g.title}</h3>
        <span class="s9-conf-entry-back">当前回看</span>
        <span class="s9-conf-entry-count s9-mono">${g.items.length} 个概念</span>
      </div>
      <p class="s9-conf-confusion">
        <span class="s9-conf-confusion-label">常见混淆</span>
        <span>${g.confusion}</span>
      </p>
      <dl class="s9-conf-rows">${g.items.map(row).join('')}</dl>
      <div class="s9-conf-tip" role="note" aria-label="一句话记住">
        <span class="s9-conf-tip-label">一句话记住</span>
        <span class="s9-conf-tip-text">${g.tip}</span>
      </div>
    </section>`;
  };

  const index = `${F.panel('', '', `
    <div class="s9-conf-index-body">
      <nav class="s9-conf-index-list" aria-label="辨析条目索引">${groups.map(indexRow).join('')}</nav>
      <div class="s9-conf-index-foot">
        <span><b class="s9-mono">${groups.length}</b> 组</span>
        <span><b class="s9-mono">${totalConcepts}</b> 个概念</span>
        <span><b class="s9-mono">${quizTotal}</b> 道判断</span>
        <span class="s9-conf-index-note">静态数据 · 顺序固定</span>
      </div>
    </div>
  `, { className: 's9-conf-index', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('索引 / INDEX', `${groups.length} 组`) })}`;

  const manual = `${F.panel('', '', `
    <div class="s9-conf-manual-body">${groups.map(entry).join('')}</div>
  `, { className: 's9-conf-manual', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('辨析条目 / ENTRIES', `${totalConcepts} 个概念 · 固定顺序`) })}`;

  const reference = `<div class="s9-conf-reference" data-conf-pane="reference" role="tabpanel" id="conf-pane-reference" aria-labelledby="conf-tab-reference">
    <div class="s9-conf-grid">
      ${index}
      ${manual}
    </div>
    <div class="s9-conf-footnote">
      ${F.note('索引只做锚点跳转，不是筛选：10 组始终全部展开；条目即详情，没有第二层。')}
      ${F.note('组号 / 概念数 / 判断题数都由集合长度派生；本页不读存档、不发请求。')}
    </div>
  </div>`;

  // 19 段进度：第 1–8 题已答（5 对 3 错），第 8 题是当前的状态示例；其余未答。
  const progressStates = ['right', 'right', 'wrong', 'right', 'right', 'wrong', 'right', 'wrong'];
  const progressCells = Array.from({ length: quizTotal }, (_, i) => {
    const state = progressStates[i] || 'todo';
    return `<i class="s9-conf-seg" data-state="${state}"></i>`;
  }).join('');
  const progressLabel = `19 道判断：5 道正确、3 道错误、11 道未答；当前第 8 题已答错`;

  const session = `${F.panel('', '', `
    <div class="s9-conf-session-body">
      <div class="s9-conf-session-score">
        <span class="s9-mono">08</span><span class="s9-conf-session-total s9-mono"> / 19</span>
      </div>
      <div class="s9-conf-session-counts">
        <span>正确 <b class="s9-mono">5</b></span>
        <span>错误 <b class="s9-mono">3</b></span>
        <span>未答 <b class="s9-mono">11</b></span>
      </div>
      <div class="s9-conf-legend" aria-label="进度图例">
        <span><i data-state="right"></i>正确</span>
        <span><i data-state="wrong"></i>错误</span>
        <span><i data-state="now"></i>当前</span>
        <span><i data-state="todo"></i>未答</span>
      </div>
      ${F.note('答错后可回看对应组；本轮不写入存档，刷新清零。')}
    </div>
  `, { className: 's9-conf-session', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('本轮读数 / SESSION', '固定顺序 · 19 题') })}`;

  const drill = `${F.panel('', '', `
    <div class="s9-conf-drill-body">
      <div class="s9-conf-progress" role="img" aria-label="${progressLabel}">${progressCells}</div>
      <div class="s9-conf-drill-meta">
        <span class="s9-conf-qcode s9-mono">Q 08</span>
        <span class="s9-conf-topic">关联易混点 <b class="s9-mono">04</b> · 频率与波长</span>
        <span class="s9-conf-state-tag">状态示例 · 已答错</span>
      </div>
      <p class="s9-conf-statement">频率越高，波长越长。</p>
      <div class="s9-conf-answers">
        ${F.btn('正确 ✓', { variant: 'outline', block: true, disabled: true, noArrow: true, extra: 'data-state="wrong"' })}
        ${F.btn('错误 ✗', { variant: 'outline', block: true, disabled: true, noArrow: true, extra: 'data-state="right"' })}
      </div>
      <div class="s9-conf-feedback">
        <div class="s9-conf-verdict" data-tone="wrong" role="status">回答错误。<span class="s9-conf-correct">你的选择：正确 · 正确答案：错误</span></div>
        <p class="s9-conf-explain">波长与频率成反比：λ(m) = 300 ÷ f(MHz)。</p>
        <div class="s9-conf-related">
          <span>关联易混点：<b>04 频率与波长</b></span>
          ${F.btn(`${F.iconSvg('book', { className: 's9-ico-inline' })}回看辨析表 →`, {
            variant: 'ghost',
            small: true,
            act: 'conf-review',
            data: { target: 'conf-04' },
            noArrow: true,
            extra: 'data-conf-review="1"',
          })}
        </div>
        <div class="s9-conf-next">
          ${F.btn('下一题 →', { variant: 'accent', act: 'conf-next' })}
        </div>
      </div>
    </div>
  `, { className: 's9-conf-drill', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('判断训练 / RECALL DRILL', '第 8 / 19 题') })}`;

  const states = `${F.panel('', '', `
    <div class="s9-conf-states">
      <div class="s9-conf-state">
        ${F.tag('未答')}
        <h3>Q 08 答前</h3>
        <p>两枚判断键等权可点；下一题不出现。</p>
        <div class="s9-conf-state-bars">
          <i data-state="right"></i><i data-state="right"></i><i data-state="wrong"></i><i data-state="now"></i><i data-state="todo"></i>
        </div>
      </div>
      <div class="s9-conf-state" data-tone="right">
        ${F.tag('答对', { tone: 'green' })}
        <h3>回答正确！</h3>
        <p>判定绿 + 正确答案 + 解析 + 关联组；下一题成为唯一实心 CTA。</p>
        <div class="s9-conf-state-note">正确 6 · 错误 3</div>
      </div>
      <div class="s9-conf-state" data-tone="wrong">
        ${F.tag('答错', { tone: 'red' })}
        <h3>回答错误。</h3>
        <p>选中键标红、正确键标绿；文字同时写出「你的选择 / 正确答案」。</p>
        <div class="s9-conf-state-note">正确 5 · 错误 3</div>
      </div>
      <div class="s9-conf-state" data-tone="done">
        ${F.tag('完成', { tone: 'blue' })}
        <h3>练习完成</h3>
        <p class="s9-conf-state-score s9-mono">16 / 19</p>
        <div class="s9-conf-state-note">正确 16 · 错误 3 · 共 19 题</div>
        ${F.btn('再来一轮', { variant: 'accent', small: true, act: 'conf-restart' })}
      </div>
    </div>
    ${F.note('状态矩阵是设计板示意；产品按 index / answered / history 进入对应状态，不新增第四种状态。')}
  `, { className: 's9-conf-states-panel', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('状态矩阵 / STATES', '未答 · 答对 · 答错 · 完成') })}`;

  const reviewFlow = `<div class="s9-conf-review-flow" ${S9.attrI(7)}>
    ${F.label('回看链路 / REVIEW')}
    <span>答错</span>
    <span class="s9-conf-flow-arrow" aria-hidden="true">${F.iconSvg('arrow', { className: 's9-ico-inline' })}</span>
    <span>关联易混点 04</span>
    <span class="s9-conf-flow-arrow" aria-hidden="true">${F.iconSvg('arrow', { className: 's9-ico-inline' })}</span>
    <span>切到速查</span>
    <span class="s9-conf-flow-arrow" aria-hidden="true">${F.iconSvg('arrow', { className: 's9-ico-inline' })}</span>
    <span>定位并高亮第 4 组</span>
    <span class="s9-conf-flow-arrow" aria-hidden="true">${F.iconSvg('arrow', { className: 's9-ico-inline' })}</span>
    <span>返回练习，本轮进度保留</span>
  </div>`;

  const quiz = `<div class="s9-conf-quiz" data-conf-pane="quiz" role="tabpanel" id="conf-pane-quiz" aria-labelledby="conf-tab-quiz" hidden>
    <div class="s9-conf-quiz-grid">
      ${drill}
      ${session}
    </div>
    ${reviewFlow}
    ${states}
  </div>`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-conf-contract-body">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        contract.rows.map((r) => [
          F.mono(r[0]),
          r[1],
          r[2],
          F.badge(r[3], r[3] === '已登记' ? 'accent' : ''),
        ]),
        { density: 'compact' },
      )}
      ${F.note(contract.note)}
      ${F.note('本页没有空态：常量恒非空；「必须保持空态」在这里等价于「不得伪造条目 / 读数」。')}
      ${F.note('板内 10 组 / 35 个概念 / 19 道判断为 crates/core 内容快照；计数由数组长度派生。')}
      ${F.note('练习进度为状态示例；产品只保留在内存，切换模式保留本轮，刷新清零。')}
    </div>
  `, { className: 's9-conf-contract', attrs: `${S9.attrI(8)}`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-conf-family-body">
      ${F.table(['维度', '内容'], [
        ['共享骨架', '页头 → 索引 + 连续条目 → 页脚 / 契约'],
        ['组件规范', 'F.panel · F.chip · F.btn · F.tag · F.table · F.iconSvg'],
        ['差异清单', '本页 = 静态辨析 + 内嵌判断练习；无筛选 / 详情 / 存储 / 打印。'],
        ['覆盖路由', '/confusables · 见 s9-console-page-coverage.md §6'],
      ], { density: 'compact' })}
      ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
    </div>
  `, { className: 's9-conf-family', attrs: `${S9.attrI(9)}`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', 'reference 族 · 备考速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-conf-page">
    <div class="s9-conf-head" ${S9.attrI(1)}>
      <div class="s9-conf-head-main">
        <span class="s9-conf-kicker s9-mono">REFERENCE / CONFUSABLES</span>
        <div class="s9-conf-title-row">
          <h2 class="s9-h s9-conf-title">易混淆概念辨析</h2>
          <span class="s9-conf-count s9-mono">${groups.length} 组 · ${totalConcepts} 个概念 · ${quizTotal} 道判断</span>
        </div>
        <p class="s9-conf-sub" data-conf-sub data-reference="考试里最容易记混的概念，一表看清差别" data-quiz="主动回忆：判断正误，答错回看辨析表">考试里最容易记混的概念，一表看清差别</p>
      </div>
      <div class="s9-conf-head-side">
        ${F.tag('STATIC · 编译期')}
        <div class="s9-conf-mode" role="tablist" aria-label="页面模式">
          ${modeChip('速查', 'reference', true)}
          ${modeChip('辨析练习', 'quiz', false)}
        </div>
      </div>
    </div>

    ${reference}
    ${quiz}
    ${contractPanel}
    ${family}
  </div>`;
};
