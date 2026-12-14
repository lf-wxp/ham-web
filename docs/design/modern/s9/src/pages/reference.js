/* S9 CONSOLE · s9/src/pages/reference.js · 考试速查（/reference），数据源 core::reference
   页面级板：页头 → 分组胶囊 → 对照面板 → 依据与核对。
   板上只画「原页面有哪些块」：数值照抄 core::reference 的编译期常量，每张表留代表行，
   完整表由页面用同一份常量渲染（各块 note 点名了来源常量）。 */
S9.B.reference = () => {
  // 分区号地图的十档色相，与 core::reference::call_area_color 同一组（1→0 依 CALL_AREAS 顺序）。
  const AREA_HUES = [0, 40, 70, 120, 160, 190, 215, 245, 275, 310];
  const areas = [
    ['1', '北京'],
    ['2', '黑龙江 · 吉林 · 辽宁'],
    ['3', '天津 · 河北 · 内蒙古 · 山西'],
    ['4', '上海 · 山东 · 江苏'],
    ['5', '浙江 · 江西 · 福建'],
    ['6', '安徽 · 河南 · 湖北'],
    ['7', '湖南 · 广东 · 广西 · 海南'],
    ['8', '四川 · 重庆 · 贵州 · 云南'],
    ['9', '陕西 · 甘肃 · 宁夏 · 青海'],
    ['0', '新疆 · 西藏'],
  ];
  const licence = [
    ['A', '30–3000 MHz（30 MHz 以上）', '≤ 25 W', '入门类别，覆盖 VHF/UHF 及微波频段，适合手台、车台和中继通联'],
    ['B', '30 MHz 以下 或 30 MHz 以上', '30 MHz 以下 ≤ 15 W；以上 ≤ 25 W', '可进行短波（HF）通联，但功率受限'],
    ['C', '30 MHz 以下 或 30 MHz 以上', '30 MHz 以下 ≤ 1000 W；以上 ≤ 25 W', '最高类别，短波段可使用大功率'],
  ];
  const rst = [
    ['R', '1–2', '无法理解 / 偶尔听懂个别词'],
    ['R', '3–4', '相当困难 / 基本无困难'],
    ['R', '5', '完全可懂'],
    ['S', '1–3', '极微弱 / 很弱 / 弱'],
    ['S', '4–6', '尚可 / 中等 / 良好'],
    ['S', '7–9', '较强 / 强 / 极强'],
    ['T', '1–3', '粗糙 / 有交流声 / 音调不稳'],
    ['T', '4–6', '尚可 / 较纯 / 纯'],
    ['T', '7–9', '很纯 / 接近纯音 / 纯音'],
  ];
  const emission = [
    ['A1A', '等幅电报', '靠人耳抄收的莫尔斯电报（CW）'],
    ['J3E', '单边带话', '抑制载波的单边带话音（SSB）'],
    ['A3E', '双边带调幅话', '普通 AM 调幅话'],
    ['F3E', '调频话', 'VHF/UHF 手台与中继台最常用'],
    ['F1B', '频移键控电报', '机器自动抄收，如 RTTY'],
    ['G3E', '调相话', '所谓「调频电台」实际常为调相'],
  ];
  // 窄栏（5fr）里的「标识构成」收成两列：示例跟在同一行的含义下面，不再单独占一列。
  const designation = [
    ['必要带宽（4 字符）', '3 位数字 + 1 位单位字母，小数点用单位字母代替', '2K70 = 2.7 kHz'],
    ['第 1 位 · 主载波调制', 'A 双边带 / J 单边带抑制载波 / F 调频 / G 调相 …', 'J3E 的 J'],
    ['第 2 位 · 信号性质', '1 单路数字 / 3 单路模拟 / 7 多路数字 / 9 复合 …', 'J3E 的 3'],
    ['第 3 位 · 信息类型', 'A 人工电报 / B 自动电报 / D 数据 / E 电话 / F 电视 …', 'J3E 的 E'],
  ].map(([part, meaning, example]) => [
    `<span style="white-space: nowrap">${part}</span>`,
    `${meaning}<span class="s9-note" style="display: block; margin-top: 4px">例：${example}</span>`,
  ]);
  const levels = [
    ['功率 ↔ 端口电压', 'P(dBm) = V(dBμV，端口) − 107', '0 dBm = 107 dBμV（精确 106.99）'],
    ['电动势 ↔ 端口电压', 'V(EMF) = V(端口) + 6', '匹配时端口电压只有电动势一半'],
    ['功率 ↔ 电动势', 'P(dBm) = V(dBμV，EMF) − 113', '前两条合并：−107 − 6'],
    ['dBμV ↔ μV', 'V(dBμV) = 20·lg(V/μV)', '0 dBμV = 1 μV；60 dBμV = 1 mV'],
    ['dBW ↔ dBm', 'P(dBm) = P(dBW) + 30', '1 W = 0 dBW = 30 dBm'],
    ['S9（30 MHz 以下）', '50 μV = 34 dBμV = −73 dBm', '每低一格 6 dB'],
    ['S9（30 MHz 以上）', '5 μV = 14 dBμV = −93 dBm', '比 HF 的 S9 低 20 dB'],
    ['其他阻抗 R（通式）', 'dBμV = dBm + 90 + 10·lg(R)', '50 Ω 时偏移 106.99；75 Ω 时 108.75'],
  ];
  const power = [
    ['1 mW', '0 dBm', '基准'],
    ['1 W', '30 dBm', '1 W = 1000 mW'],
    ['10 W', '40 dBm', '比 1 W 高 10 dB'],
    ['25 W', '≈ 44 dBm', 'A 类上限；B / C 类 30 MHz 以上上限'],
    ['1000 W', '60 dBm', 'C 类 30 MHz 以下上限'],
  ];
  const prefixes = [
    ['p · 皮', '10⁻¹²', '1 nF = 1000 pF'],
    ['n · 纳', '10⁻⁹', '1 μF = 1000 nF'],
    ['μ · 微', '10⁻⁶', '1 mV = 1000 μV'],
    ['m · 毫', '10⁻³', '1 W = 1000 mW（MW 是兆瓦）'],
    ['k · 千', '10³', '1 MHz = 1000 kHz'],
    ['M · 兆', '10⁶', '1 GHz = 1000 MHz'],
    ['G · 吉', '10⁹', '1 GHz = 10⁹ Hz'],
  ];
  const phrases = [
    ['普遍呼叫', 'CQ CQ CQ, this is BG4XXX calling CQ and standing by.', '普遍呼叫并守听'],
    ['询问占用', 'Is the frequency in use?', '这个频率正在被使用吗？'],
    ['信号报告', 'You are 59 (five nine).', '你的信号是 59'],
    ['请求重复', 'Please say again (repeat).', '请再说一遍'],
    ['通联结束', '73, thanks for the QSO, bye bye.', '73，感谢这次通联，再见'],
  ].map(([usage, en, zh]) => [`<span style="white-space: nowrap">${usage}</span>`, en, zh]);
  const sources = [
    ['法规 / 操作证', '《业余无线电台管理办法》（工信部令第 67 号，2024-03-01 施行）', '以主管部门最新公告为准'],
    ['频率划分 / 脚注', '《中华人民共和国无线电频率划分规定》（2023-07-01 施行）', '含 ITU《无线电规则》编号脚注'],
    ['功率限值', '同上，第二十五条 / 第三十条', 'B 类 30 MHz 以下不大于 15 W'],
    ['射频暴露', 'FCC 47 CFR §1.1310（MPE 限值曲线）', '非受控 1.34 MHz 拐点'],
    ['天线工程', 'ARRL Antenna Book、NEC 建模', '增益 / 前后比为典型量级'],
  ];

  // 分区胶囊与矩阵共用一档色相；板上一格 = 地图上的一个分区（选中态示意在 4 区）。
  const SELECTED_AREA = '4';
  const areaChip = ([d, regions], i) => F.chip('', {
    sm: true,
    on: d === SELECTED_AREA,
    html: `<i class="s9-ref-dot" style="--area-h: ${AREA_HUES[i]}"></i>${F.mono(d)}`,
    extra: `title="${regions}"`,
  });
  const areaCell = ([d, regions], i) => `
    <button type="button" class="s9-ref-area" data-act="ref-area" data-area="${d}" data-regions="${regions}" data-pick="${d === SELECTED_AREA ? '1' : '0'}" style="--area-h: ${AREA_HUES[i]}">
      <span class="s9-ref-area-digit">${d}</span>
      <span class="s9-ref-area-name">${regions}</span>
    </button>`;

  // 面板里的「小标题 + 表 + 脚注」三件套：小标题行右侧放条数，脚注写来源常量。
  const tableBlock = (label, meta, heads, rows, opt = {}) => `
    <div class="s9-row" style="padding: 10px 12px 6px; gap: 8px">
      ${F.label(label)}<span class="s9-note" style="margin-left: auto">${meta}</span>
    </div>
    ${F.table(heads, rows, { density: 'compact', ...opt })}`;

  return `
  ${F.frame('')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">考试速查 / QUICK REFERENCE</h2>
      <div class="s9-note">操作证权限 · 分区号 · RST · 发射类别 · 50Ω 电平 · 单位前缀 · 通联短语 · 依据与核对，八块都取自 core::reference 的编译期常量。</div></div>
      <span class="s9-tag s9-tag--blue">SIG · READ</span>
    </div>

    <div class="s9-row" ${S9.attrI(2)}>
      ${F.chips(['全部', '操作证', '分区', 'RST', '发射类别', '电平', '前缀', '短语'], { act: 'chip', sm: true, active: 0 })}
      ${F.note('产品页选一个主题就只留对应面板，不选＝全部；板上只演示选中态', { style: 'margin-left: auto' })}
    </div>

    ${F.panel('', '', `
      <div class="s9-panel-body" style="padding: 0; overflow-x: auto">
        <div style="min-width: 480px">
          ${F.table(['类别', '可用频段', '功率上限', '说明'], licence, { density: 'compact' })}
          <div class="s9-row" style="padding: 8px 12px; border-top: 1px solid var(--line)">
            ${F.note('来自 core::reference::LICENSE_CLASSES：功率上限按 30 MHz 上下两侧分别给值，B / C 两类的差别只在短波段。')}
            <span class="s9-row" style="margin-left: auto; gap: 6px">${F.badge('静态数据', 'info')}</span>
          </div>
        </div>
      </div>
    `, { attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('操作证权限 / LICENSE CLASSES', 'A / B / C · 3 条') })}

    <div class="s9-cols" style="--cols: 7fr 5fr; align-items: start" ${S9.attrI(4)}>
      ${F.panel('', '', `
          <div class="s9-row" style="gap: 6px">
            ${F.chip('全部', { sm: true, on: false })}
            ${areas.map(areaChip).join('')}
          </div>
          <div class="s9-ref-areas">${areas.map(areaCell).join('')}</div>
          ${F.note('产品页在这里画中国地图（cn-provinces.bin 的省界 + 按分区着色），点省份即选中该区；板上用 10 个分区块代替几何，色相与地图一致。再点一次已选中的分区＝取消，回到「全部同色」。')}
        `, { bodyClassName: 's9-stack', head: F.panelHead('呼叫分区 / CALL AREAS', '呼号第三位数字 · 10 区') })}

      ${F.panel('', '', `
          <div class="s9-row" style="gap: 6px">
            ${F.tile('R · 可懂度', '1–5', 'Readability', { attrs: `style="flex: 1 1 0"` })}
            ${F.tile('S · 强度', '1–9', 'Strength', { attrs: `style="flex: 1 1 0"` })}
            ${F.tile('T · 音调', '1–9', 'Tone', { attrs: `style="flex: 1 1 0"` })}
          </div>
          <div class="s9-panel-body" style="padding: 0">${F.table(['段', '级', '含义'], rst, { density: 'compact' })}</div>
          ${F.note('话音常用 RS；CW 用 RST。分级来自 core::reference::RST_SCALES（R 5 级 / S 9 级 / T 9 级，页面逐级全列）。')}
        `, { bodyClassName: 's9-stack', head: F.panelHead('RST 信号报告 / RST', 'R 1–5 · S 1–9 · T 1–9') })}
    </div>

    <div class="s9-cols" style="--cols: 7fr 5fr; align-items: start" ${S9.attrI(5)}>
      ${F.panel('', '', `
        <div class="s9-panel-body" style="padding: 0">
          ${tableBlock('换算 / CONVERSION', '8 条 · 全表', ['换算', '公式', '说明'], levels, { monoFirstCol: false, monoCols: [1] })}
        </div>
        <div class="s9-panel-body" style="padding: 0; border-top: 1px solid var(--line)">
          ${tableBlock('功率 / POWER', '11 行 · 含操作证上限', ['功率', '电平', '说明'], power)}
        </div>
        <div class="s9-row" style="padding: 8px 12px">
          ${F.note('换算表是全表（8 条）；功率表完整 11 行见 core::reference::POWER_DBM_TABLE。107 与 113 是 50Ω 下的取整偏移。')}
        </div>
      `, { rawBody: true, head: F.panelHead('电平 / LEVELS', '50 Ω · dBm / dBμV / 电动势') })}

      ${F.panel('', '', `
        <div class="s9-panel-body" style="padding: 0">
          ${F.table(['标识', '名称', '说明'], emission, { density: 'compact' })}
        </div>
        <div class="s9-panel-body" style="padding: 0; border-top: 1px solid var(--line)">
          ${tableBlock('标识的构成 / DESIGNATION', '必要带宽 + 3 位类别 + 附加特性', ['组成', '含义 / 示例'], designation, { monoFirstCol: false })}
        </div>
        <div class="s9-row" style="padding: 8px 12px">
          ${F.note('表中 6 项是常见类别，完整 18 项见 core::reference::EMISSION_TYPES；构成取自 EMISSION_DESIGNATION。')}
        </div>
      `, { rawBody: true, head: F.panelHead('发射类别 / EMISSION', 'ITU 标识 · 18 项') })}
    </div>

    <div class="s9-cols" style="--cols: 7fr 5fr; align-items: start" ${S9.attrI(6)}>
      ${F.panel('', '', `
        <div class="s9-panel-body" style="padding: 0">
          ${F.table(['场景', '短句', '中文'], phrases, { density: 'compact', monoFirstCol: false, monoCols: [1] })}
        </div>
        <div class="s9-row" style="padding: 8px 12px">
          ${F.note('来自 core::reference::PHRASES；短句保留英文原文，中文只作释义，不替换朗读文本。')}
        </div>
      `, { rawBody: true, head: F.panelHead('通联英语短句 / PHRASES', '场景 / 短句 / 中文 · 7 条') })}

      ${F.panel('', '', `
        <div class="s9-panel-body" style="padding: 0">
          ${F.table(['前缀', '倍数', '示例'], prefixes, { density: 'compact' })}
        </div>
        <div class="s9-row" style="padding: 8px 12px">
          ${F.note('来自 core::reference::UNIT_PREFIXES；示例专挑容易算错的换算（mW / MW、kHz / MHz）。')}
        </div>
      `, { rawBody: true, head: F.panelHead('单位前缀 / PREFIXES', 'SI · 10⁻¹² – 10⁹') })}
    </div>

    ${F.panel('', '', `
      <div class="s9-panel-body" style="padding: 0">
        ${F.table(['领域', '来源', '说明'], sources, { density: 'compact', monoFirstCol: false })}
        <div class="s9-row" style="padding: 8px 12px; border-top: 1px solid var(--line)">
          ${F.note('全部条目来自 ham_web_core::reference 的编译期常量；页面不写第二份表。核对日期由 core::provenance 提供（YYYY-MM）。')}
          <span class="s9-row" style="margin-left: auto; gap: 6px">${F.badge('静态数据', 'info')}${F.badge('无需后端', 'green')}</span>
        </div>
      </div>
    `, { attrs: `${S9.attrI(7)}`, rawBody: true, head: F.panelHead('依据与核对 / SOURCE', '静态常量 · 无需后端') })}

    ${F.panel('', '', `
        ${F.table(['维度', '内容'], [['共享骨架', '分组胶囊 → 紧凑对照表 → 依据与核对'], ['组件规范', 'F.table · F.chip · F.tile · F.badge'], ['差异清单', '操作证 / 分区 / RST / 发射类别 / 电平 / 前缀 / 短语 / 来源八块；分区与地图交互只在本页。'], ['覆盖路由', '14 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact', monoFirstCol: false })}
        ${F.note(`说明：本矩阵只是组件契约参考，不作为页面覆盖口径；${S9.PAGE_LEVEL_COUNT} 张页面级 + ${S9.SKELETON_COUNT} 张路由骨架，见 s9-console-page-coverage.md §6。`)}
      `, { className: 's9-family-matrix', attrs: `${S9.attrI(9)}`, bodyClassName: 's9-stack', head: F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', '速查索引族 · 14 条') })}
  </div>`;
};
