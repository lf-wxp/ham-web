/* S9 CONSOLE · s9/src/pages/indexref.js · 公式速查（/formulas）页面级板
   功能基线：crates/app/src/pages/formulas.rs + crates/core/src/formulas.rs + unit_conversions.rs；
   6 组 35 条公式、4 组 14 项单位换算、29 条可代入 / 6 条仅展示、43 个计算入口、分批挂载；
   页尾「自测 3 题」「相关主题」由路由外壳追加，本板只标位置，行为不变。
   版面：页头读数 → 7 章索引 + 连续公式台（读数行）→ 页尾位置 → 状态矩阵 / 数据契约 / 族级参考。

   这里的数据是 crates/core 的内容快照（编译期常量）：名称 / 表达式 / 说明 / 换算示例逐条照录；
   所有计数由数组长度与 tool 派生，不写死。设计板不读题库、不写 URL / 存储、不发请求。 */

/* 公式：[名称, 表达式（Unicode 排版）, 说明, /tools 锚点或 null] */
const FORMULA_DATA = [
  ['基础电路', [
    ['欧姆定律', 'U = I · R', '电压 = 电流 × 电阻', 'ohms-law'],
    ['电功率', 'P = U · I = I²R = U²/R', '功率与电压、电流、电阻的换算', 'ohms-law'],
    ['电阻串联', 'R = R₁ + R₂ + …', '串联电阻直接相加', 'resistor'],
    ['电阻并联', '1/R = 1/R₁ + 1/R₂ + …', '并联电阻取倒数之和的倒数', 'resistor'],
    ['正弦有效值', 'Vrms = Vpeak / √2', '有效值 = 峰值 ÷ √2，峰-峰值 = 2 × 峰值', 'dbm-power'],
    ['波形有效值', 'Vrms = Vp/√2（正弦），Vp（方波），Vp/√3（三角波）', 'Vp 为交流分量的峰值；含直流分量时 Vrms² = Vdc² + Vac²（Vac 为交流分量有效值）。例：0 至 100 V 的方波真值 70.7 V、三角波 57.7 V；题库有一道 0 至 100 V 方波题只计交流幅度，答 50 V', null],
    ['波形平均值', 'Vavg = (Vmax + Vmin) / 2', '取一个周期的平均，即直流分量；适用于正弦、三角波和占空比 50% 的方波，对称于 0 的波形为 0，最小值为 0 时是峰峰值的一半；全波整流后的正弦为 0.637 × Vp', null],
    ['RC / RL 时间常数', 'τ = R · C = L / R', '通电 1 个 τ 后：RC 中电容电压升到 63%、电阻电压降到 37%；RL 中电阻电压升到 63%、电感电压降到 37%', null],
    ['理想变压器', 'Us/Up = Ns/Np，Zp/Zs = (Np/Ns)²', '电压比等于匝数比，阻抗比等于匝数比的平方，电流比与匝数比相反；例：450 Ω 变 50 Ω 需 3:1，3 匝:6 匝可作 1:4 阻抗变换', 'transformer'],
    ['电源效率与电流', 'I = Pout / (η · U)，W = Pout · t / η', 'Pout 为射频输出功率，η 为电源效率；例：η = 80%、13.8 V 时 I ≈ 0.091 × Pout（A），220 V 时 ≈ 0.0057 × Pout；发射 10 s 耗电 ≈ 3.5×10⁻⁶ × Pout（kWh）', null],
  ]],
  ['频率与谐振', [
    ['频率 ↔ 波长', 'λ = 300 / f', '波长（米）= 300 ÷ 频率（MHz）', 'freq-wavelength'],
    ['LC 谐振频率', 'f = 1 / (2π√(LC))', '谐振时容抗与感抗相互抵消', 'lc-resonance'],
    ['容抗', 'Xc = 1 / (2πfC)', '频率越高容抗越小', 'reactance'],
    ['感抗', 'XL = 2πfL', '频率越高感抗越大', 'reactance'],
    ['CW 必要带宽', 'Bn = B × K', 'B = WPM / 1.2，K 取 5（衰落）或 3（非衰落）', 'cw-bandwidth'],
  ]],
  ['天线与传输线', [
    ['半波偶极长度', 'L = 143 / f', '长度（米）= 143 ÷ 频率（MHz）', 'antenna-length'],
    ['1/4 波长天线', 'L = 71.5 / f', '长度（米）= 71.5 ÷ 频率（MHz）', 'antenna-length'],
    ['驻波比', 'SWR = (1+|Γ|)/(1-|Γ|)', 'Γ = (ZL − Z0)/(ZL + Z0)，工程上宜 ≤ 1.5:1', 'swr'],
    ['行波系数', 'TWR = 1 / SWR', '行波系数 = (1−|Γ|)/(1+|Γ|)，与驻波比互为倒数', 'swr'],
    ['天线增益', 'G = η · D', '增益 = 效率 × 方向性系数；分贝形式为 G(dB) = η(dB) + D(dB)', 'gain-conversion'],
    ['馈线损耗', '总损耗 = 每百米损耗 × 长度/100', '功率损耗 = 1 − 10^(−dB/10)', 'feedline-loss'],
  ]],
  ['增益与功率', [
    ['功率增益（dB）', 'dB = 10·lg(P₁/P₀)', '功率比的分贝表示', 'decibel-gain'],
    ['电压增益（dB）', 'dB = 20·lg(V₁/V₀)', '电压比的分贝表示', 'decibel-gain'],
    ['dBm 定义', '0 dBm = 1 mW', '30 dBm = 1 W', 'dbm-power'],
    ['dBm ↔ dBμV', 'dBμV = dBm + 107', '50Ω 阻抗下的换算', 'dbm-dbuv'],
    ['dBμV ↔ μV', 'dBμV = 20·lg(μV)', '反算 μV = 10^(dBμV/20)；0 dBμV = 1 μV，60 dBμV = 1 mV，与阻抗无关', 'dbm-dbuv'],
    ['μV ↔ dBm', 'dBm = 20·lg(μV) − 107', '50Ω 阻抗下由电压换算功率电平', 'dbm-dbuv'],
    ['级联增益', 'G 总 = G₁ + G₂ + …', '各级增益 dB 直接相加', 'cascade-gain'],
    ['天线增益换算', 'dBi = dBd + 2.15', 'dBi 相对各向同性，dBd 相对半波偶极', 'gain-conversion'],
  ]],
  ['链路与传播', [
    ['自由空间路径损耗', 'L = 32.4 + 20·lg d + 20·lg f', 'd 为距离（km），f 为频率（MHz），L 为损耗（dB）；距离或频率每增大 10 倍多损耗 20 dB，加倍约多 6 dB（常数精确值为 32.45）', 'fspl'],
    ['EIRP 与 ERP', 'EIRP = P · Gi，ERP = P · Gd', 'Gi、Gd 为功率倍数，dBi = dBd + 2.15，所以 EIRP 比 ERP 大 2.15 dB；例：10 W、3.85 dBd = 6 dBi（×4）→ EIRP 40 W；10 W、5.15 dBi = 3 dBd（×2）→ ERP 20 W', 'eirp'],
    ['S 表与功率', 'ΔS = ΔdB / 6', 'S 表每格 6 dB：功率变为 1/4（电压减半）少 1 格；距离加倍路径损耗多 6 dB，也约少 1 格；例：100 W → 25 W 少 1 格', 'decibel-gain'],
  ]],
  ['接收与调制', [
    ['镜像频率', 'fimage = fsig ± 2·fIF', '本振高于信号时镜频 = 信号 + 2×中频，低于时 = 信号 − 2×中频；例：145.00 MHz、中频 45.05 MHz → 235.10 或 54.90 MHz', 'intermod'],
    ['FM / FSK 必要带宽', 'Bn ≈ 2(M + D)', 'D 为峰值频偏；M 为最高调制频率（FM 话音）或键控速率（FSK）。FSK 的 D 题库直接取频移（RTTY 的 170 Hz 是两个频点的间隔，工程上的峰值偏移只有它的一半，即 85 Hz），按题库口径算：RTTY 频移 170 Hz、50 Bd → 2×(170+50) = 440 Hz，考题取不大于 450 Hz', null],
    ['符号速率与数据速率', 'Rb = Rs · log₂M', 'Rs 为符号速率（波特），M 为每个符号的状态数；例：MFSK16 为 15.625 Bd × log₂16 = 62.5 bit/s；RTTY 只有 2 个状态，波特与 bit/s 数值相等', null],
  ]],
];

/* 单位换算：[名称, 换算公式, 数值示例, /tools 锚点]（crates/core/src/unit_conversions.rs） */
const UNIT_DATA = [
  ['功率单位换算', [
    ['dBm ↔ mW / W', 'dBm = 10·lg(P/mW)', '0 dBm = 1 mW，30 dBm = 1000 mW = 1 W', 'dbm-power'],
    ['dBW ↔ W', 'dBW = 10·lg(P/W)', '0 dBW = 1 W，30 dBW = 1 kW', 'dbm-power'],
  ]],
  ['频率换算', [
    ['频率单位 Hz / kHz / MHz / GHz', '1 MHz = 10³ kHz = 10⁶ Hz', '145 MHz = 145 000 kHz = 145 000 000 Hz', 'freq-units'],
    ['频率 ↔ 波长换算', 'λ(m) = 300 / f(MHz)', '145 MHz → λ ≈ 2.07 m', 'freq-wavelength'],
  ]],
  ['分贝与电压换算', [
    ['dB ↔ 功率比', 'dB = 10·lg(P₁/P₀)', '3 dB ≈ 功率 ×2，10 dB = ×10', 'decibel-gain'],
    ['dB ↔ 电压比', 'dB = 20·lg(V₁/V₀)', '6 dB ≈ 电压 ×2，20 dB = ×10', 'decibel-gain'],
    ['dBc（相对载波电平）', 'dBc = 10·lg(P/Pc)', '载波 50 dBm、杂散 −10 dBm → −60 dBc', 'dbc'],
    ['dBm ↔ dBμV（50Ω）', 'dBμV = dBm + 107', '0 dBm = 107 dBμV，-73 dBm = 34 dBμV', 'dbm-dbuv'],
    ['dBμV ↔ μV', 'dBμV = 20·lg(μV)', '0 dBμV = 1 μV，40 dBμV = 100 μV，60 dBμV = 1 mV', 'dbm-dbuv'],
    ['μV ↔ dBm（50Ω）', 'dBm = 20·lg(μV) − 107', '1 μV = -107 dBm，1 mV = -47 dBm', 'dbm-dbuv'],
  ]],
  ['天线与传输换算', [
    ['dBi ↔ dBd', 'dBi = dBd + 2.15', '0 dBd = 2.15 dBi', 'gain-conversion'],
    ['SWR ↔ 反射系数', 'SWR = (1+|Γ|)/(1-|Γ|)', '|Γ| = 0.2 → SWR = 1.5', 'swr'],
    ['回波损耗 RL', 'RL = -20·lg(|Γ|)', 'SWR = 1.5 → RL ≈ 14 dB', 'swr'],
    ['天线振子长度（半波偶极）', 'L = 143 / f(MHz)', '7 MHz → L ≈ 20.4 m', 'antenna-length'],
  ]],
];

S9.B.indexref = () => {
  const pad = (n) => String(n).padStart(2, '0');
  const flatFormulas = FORMULA_DATA.flatMap(([, items]) => items);
  const flatUnits = UNIT_DATA.flatMap(([, items]) => items);
  const allRows = [...flatFormulas, ...flatUnits];
  const toolRows = allRows.filter(([, , , tool]) => tool);
  const readOnlyRows = allRows.filter(([, , , tool]) => !tool);
  const calculators = new Set(toolRows.map(([, , , tool]) => tool));
  const totalRows = allRows.length;

  /* 6 个公式章 + 第 07 章单位换算：章号、名称、条目、可算条数都由数据派生 */
  const chapters = [
    ...FORMULA_DATA.map(([name, items], i) => ({
      no: pad(i + 1),
      id: `form-ch-${pad(i + 1)}`,
      name,
      items,
      toolCount: items.filter(([, , , tool]) => tool).length,
      units: false,
    })),
    {
      no: pad(FORMULA_DATA.length + 1),
      id: `form-ch-${pad(FORMULA_DATA.length + 1)}`,
      name: '单位换算',
      items: [],
      toolCount: flatUnits.length,
      units: true,
    },
  ];

  const action = (tool) => (tool
    ? '<span class="s9-form-action">计算 <span aria-hidden="true">→</span></span>'
    : '<span class="s9-form-action" data-readonly="1">仅展示</span>');

  const row = (item, i) => {
    const [name, expr, desc, tool] = item;
    const body = `<span class="s9-form-row-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <div class="s9-form-row-main">
        <div class="s9-form-row-head">
          <span class="s9-form-row-name">${name}</span>
          ${action(tool)}
        </div>
        <div class="s9-form-expr">${expr}</div>
        <p class="s9-form-desc">${desc}</p>
      </div>`;
    // 有计算器的整行可点，锚点与产品一致；没有的只展示，不做成链接。
    return tool
      ? `<a class="s9-form-row" href="#/indexref" data-act="form-calc" data-tool="${tool}">${body}</a>`
      : `<div class="s9-form-row">${body}</div>`;
  };

  const unitRow = (item, i) => {
    const [name, expr, example, tool] = item;
    return `<a class="s9-form-row" href="#/indexref" data-act="form-calc" data-tool="${tool}" data-units="1">
      <span class="s9-form-row-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <div class="s9-form-row-main">
        <div class="s9-form-row-head">
          <span class="s9-form-row-name">${name}</span>
          ${action(tool)}
        </div>
        <div class="s9-form-expr">${expr}</div>
        <p class="s9-form-example"><b>例</b>${example}</p>
      </div>
    </a>`;
  };

  /* 两列成对渲染：同一视觉行的上下边线只画一次，行高由这对里较高的那条决定，
     不会出现两列分隔线各走各的「锯齿」。 */
  const rows = (items, unit = false) => {
    const render = unit ? unitRow : row;
    const pairs = [];
    for (let i = 0; i < items.length; i += 2) {
      pairs.push(items.slice(i, i + 2).map((item, j) => render(item, i + j)));
    }
    return `<div class="s9-form-rows"${unit ? ' data-units="1"' : ''}>${pairs
      .map((cells) => `<div class="s9-form-pair">${cells.join('')}</div>`)
      .join('')}</div>`;
  };

  const unitGroups = `<div class="s9-form-unit-groups">${UNIT_DATA.map(([name, items]) => `<div class="s9-form-unit">
    <div class="s9-form-unit-head">
      <h4 class="s9-form-unit-name">${name}</h4>
      <span class="s9-form-unit-count s9-mono">${items.length} 项</span>
    </div>
    ${rows(items, true)}
  </div>`).join('')}</div>`;

  const chapter = (ch) => `<section class="s9-form-chapter" id="${ch.id}" aria-labelledby="${ch.id}-title" tabindex="-1">
    <div class="s9-form-chapter-head">
      <span class="s9-form-chapter-no s9-mono" aria-hidden="true">${ch.no}</span>
      <h3 class="s9-form-chapter-name" id="${ch.id}-title">${ch.name}</h3>
      <span class="s9-form-chapter-meta s9-mono">${ch.units
        ? `${ch.toolCount} 项 · ${UNIT_DATA.length} 组 · 全可算`
        : `${ch.items.length} 条 · ${ch.toolCount} 可算`}</span>
    </div>
    ${ch.units ? unitGroups : rows(ch.items)}
    ${ch.units ? `<p class="s9-form-chapter-note">${flatUnits.length} 项里 9 项与第 02–04 章同式，本章多给一条数值示例：换算表不是第 7 组公式，是同一批公式的「代入实例」。不重复计数，按分组保留。</p>` : ''}
  </section>`;

  const indexRow = (ch) => `<a class="s9-form-index-row" href="#/indexref" data-act="form-jump" data-target="${ch.id}" aria-label="跳到第 ${Number(ch.no)} 章：${ch.name}${ch.units ? `，${flatUnits.length} 项` : `，${ch.items.length} 条`}">
    <span class="s9-form-index-num s9-mono" aria-hidden="true">${ch.no}</span>
    <span class="s9-form-index-name">${ch.name}</span>
    <span class="s9-form-index-count s9-mono" aria-hidden="true">${ch.units ? flatUnits.length : ch.items.length}</span>
  </a>`;

  /* 章节条：横向通道选择器，桌面也放在页头下方吸顶 —— 公式需要整行宽度，左侧常驻目录
     会把 2 列行宽压到 369px，长公式被迫换行；条状目录只占 78px 高，行宽回到 547px。 */
  const index = `<div class="s9-form-index" ${S9.attrI(2)}>
    <div class="s9-form-index-head">
      <span class="s9-form-index-kicker s9-mono">章节 / CHAPTERS</span>
      <div class="s9-form-index-foot">
        <span><b class="s9-mono">${totalRows}</b> 条</span>
        <span><b class="s9-mono">${toolRows.length}</b> 可代入</span>
        <span><b class="s9-mono">${readOnlyRows.length}</b> 仅展示</span>
        <span class="s9-form-index-note">静态 · 顺序固定</span>
      </div>
    </div>
    <nav class="s9-form-index-list" aria-label="公式章节目录">
      ${chapters.slice(0, -1).map(indexRow).join('')}
      <span class="s9-form-index-sep" aria-hidden="true"></span>
      ${indexRow(chapters[chapters.length - 1])}
    </nav>
  </div>`;

  const bench = `${F.panel('', '', `
    <div class="s9-form-bench-body">
      ${chapters.map(chapter).join('')}
      <div class="s9-form-end"><span>公式台完 · ${totalRows} 条</span></div>
    </div>
  `, { className: 's9-form-bench', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('公式台 / BENCH', `${FORMULA_DATA.length} 组公式 + ${UNIT_DATA.length} 组换算 · ${totalRows} 条`) })}`;

  const after = `${F.panel('', '', `
    <div class="s9-form-after-body">
      <div class="s9-form-after-cell">
        <span class="s9-form-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p class="s9-note">3 题 · 即时判分；由主题映射随机取题，不读本页的公式表。</p>
      </div>
      <div class="s9-form-after-cell">
        <span class="s9-form-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <p class="s9-note">小工具 · 考点速查手册 · 考试速查；跳转后离开本页。</p>
      </div>
    </div>
    <div class="s9-form-after-foot">${F.note('这两块不属于本页数据契约；顺序与行为保持不变，设计不改它们。')}</div>
  `, { className: 's9-form-after', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳追加 · 行为不变') })}`;

  const demoRow = (opt = {}) => `<div class="s9-form-row">
    <span class="s9-form-row-no s9-mono" aria-hidden="true">01</span>
    <div class="s9-form-row-main">
      <div class="s9-form-row-head">
        <span class="s9-form-row-name">${opt.name || '欧姆定律'}</span>
        <span class="s9-form-action"${opt.readOnly ? ' data-readonly="1"' : ''}>${opt.readOnly ? '仅展示' : '计算 <span aria-hidden="true">→</span>'}</span>
      </div>
      <div class="s9-form-expr">${opt.expr || 'U = I · R'}</div>
      <p class="s9-form-desc">${opt.desc || '电压 = 电流 × 电阻'}</p>
    </div>
  </div>`;

  const states = `${F.panel('', '', `
    <div class="s9-form-states">
      <div class="s9-form-state">
        ${F.tag('可代入 · 默认')}
        <h3>右侧常驻「计算 →」</h3>
        <p class="s9-note">整行是链接；触屏、键盘、鼠标看到的入口一致，不靠悬停才出现。</p>
        <div class="s9-form-state-demo">${demoRow()}</div>
      </div>
      <div class="s9-form-state" data-tone="focus">
        ${F.tag('可代入 · 悬停 / 聚焦', { tone: 'blue' })}
        <h3>行动色只在交互时出现</h3>
        <p class="s9-note">行底洗色 + 右侧「计算」转行动色并右移 2px；键盘焦点用 2px 蓝环。</p>
        <div class="s9-form-state-demo" data-demo="focus">${demoRow()}</div>
      </div>
      <div class="s9-form-state" data-tone="readonly">
        ${F.tag('仅展示')}
        <h3>没有计算器的条目</h3>
        <p class="s9-note">不做成链接、不出箭头、没有 hover；用文字写明「仅展示」，不靠颜色猜。</p>
        <div class="s9-form-state-demo">${demoRow({ readOnly: true, name: '波形有效值', expr: 'Vrms = Vp/√2（正弦），Vp（方波），Vp/√3（三角波）', desc: 'Vp 为交流分量的峰值；含直流分量时 Vrms² = Vdc² + Vac²。' })}</div>
      </div>
      <div class="s9-form-state" data-tone="locate">
        ${F.tag('章节定位', { tone: 'accent' })}
        <h3>章节条与章头同时标记</h3>
        <p class="s9-note">跳转后章节条底边亮起行动色、章头左侧出现短轨；标记随后淡出，不假装滚动位置。</p>
        <div class="s9-form-state-demo">
          <span class="s9-form-index-row" data-on="1">
            <span class="s9-form-index-num s9-mono" aria-hidden="true">03</span>
            <span class="s9-form-index-name">天线与传输线</span>
            <span class="s9-form-index-count s9-mono" aria-hidden="true">6</span>
          </span>
          <div class="s9-form-chapter-head" data-demo="located">
            <span class="s9-form-chapter-no s9-mono" aria-hidden="true">03</span>
            <span class="s9-form-chapter-name">天线与传输线</span>
            <span class="s9-form-chapter-meta s9-mono">6 条 · 6 可算</span>
          </div>
        </div>
      </div>
    </div>
    ${F.note('长公式（如「波形有效值」）整行换行、不裁切；KaTeX 可用时按 data-tex 排版，否则回退 Unicode 表达式。')}
  `, { className: 's9-form-states-panel', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('状态矩阵 / STATES', '默认 · 悬停聚焦 · 仅展示 · 章节定位') })}`;

  const contract = `${F.panel('', '', `
    <div class="s9-form-contract-body">
      ${F.table(
        ['契约项', '内容', '来源 / 判定'],
        [
          ['页面身份', '标题「公式速查」+ 副标题', F.mono('exam.formula-reference') + ' / ' + F.mono('exam.must-know-formulas-tap')],
          ['公式分组', `${FORMULA_DATA.length} 组 · ${flatFormulas.length} 条`, F.mono('FORMULA_GROUPS') + ' · crates/core/src/formulas.rs'],
          ['计算入口', `${toolRows.length} 条有 tool · ${readOnlyRows.length} 条 None`, 'Formula.tool；None 不出链接'],
          ['计算器', `${calculators.size} 个 /tools 锚点`, `${flatFormulas.length} 条公式 + ${flatUnits.length} 项换算的 href 去重`],
          ['单位换算', `${UNIT_DATA.length} 组 · ${flatUnits.length} 项`, F.mono('UNIT_CONVERSION_GROUPS') + ' · unit_conversions.rs'],
          ['文案', '组名 / 公式名 / 说明 / 换算名 / 示例', F.mono('kt_tracked') + ' + ' + F.mono('core_text_tracked')],
          ['公式排版', 'data-tex 优先，Unicode 回退', F.mono('tex_of(name)') + '；本板只录 Unicode 快照'],
          ['分批挂载', '首帧 2 组，之后每帧 +1', F.mono('FIRST_GROUPS') + '；本板一次性静态渲染'],
          ['空态', '不存在', '常量恒非空；无加载 / 错误 / 重试'],
          ['存储 / 网络', '无', '不写 URL、不落盘、不发请求'],
        ],
        { density: 'compact' },
      )}
      ${F.note('计数全部由 FORMULA_DATA / UNIT_DATA 长度与 tool 派生；改内容不用改读数。')}
      ${F.note('设计板用 Unicode 表达式展示；产品启用 KaTeX 时渲染 data-tex，两者是同一公式的两种排版。')}
    </div>
  `, { className: 's9-form-contract', attrs: `${S9.attrI(7)}`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', '静态 · 编译期') })}`;

  const family = `${F.panel('', '', `
    <div class="s9-form-family-body">
      ${F.table(['维度', '内容'], [
        ['共享骨架', '页头 → 索引 + 连续手册 → 页尾（自测 / 相关主题）'],
        ['组件规范', 'F.panel · F.panelHead · F.table · F.tag · F.note · F.mono'],
        ['差异清单', '本页 = 公式定义行 + 常驻计算入口 + 换算示例；无搜索 / 筛选 / 收藏 / 存储 / 打印。'],
        ['相邻页面', '/cheat-sheet 112 条考点定义 · /reference 权限与对照表 · /tools 计算器本体 · /confusables 辨析。'],
        ['覆盖路由', '/formulas · 见 s9-console-page-coverage.md §6'],
      ], { density: 'compact' })}
      ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
    </div>
  `, { className: 's9-form-family', attrs: `${S9.attrI(8)}`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', 'reference 族 · 备考速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-form-page">
    <div class="s9-form-head" ${S9.attrI(1)}>
      <div class="s9-form-head-main">
        <span class="s9-form-kicker s9-mono">REFERENCE / FORMULAS</span>
        <div class="s9-form-title-row">
          <h2 class="s9-h s9-form-title">公式速查</h2>
          <span class="s9-form-count s9-mono">${totalRows} 条 · ${chapters.length} 章</span>
        </div>
        <p class="s9-form-sub">高频必背公式与单位换算；可代入的条目右侧常驻「计算 →」，直达对应计算器。</p>
      </div>
      <div class="s9-form-head-side">
        <div class="s9-form-readout"><b class="s9-mono">${toolRows.length}</b><span>个计算入口</span></div>
        ${F.tag('STATIC · 编译期')}
      </div>
    </div>

    ${index}
    ${bench}

    ${after}
    ${states}
    ${contract}
    ${family}
  </div>`;
};
