/* S9 CONSOLE · s9/src/pages/reference.js · 考试速查（/reference），数据源 core::reference */
S9.B.reference = () => `
  ${F.frame('')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">考试速查 / QUICK REFERENCE</h2>
      <div class="s9-note">操作证权限 · 分区号 · RST · 发射类别 · 电平换算 · 前缀 · 通联短语</div></div>
      <span class="s9-tag s9-tag--blue">SIG · INDEX</span>
    </div>
    <div class="s9-row" ${S9.attrI(2)}>${F.chips(['操作证', '分区', 'RST', '发射类别', '电平', '前缀', '短语'], { act: 'chip', sm: true, active: 0 })}</div>

    <div class="s9-cols" style="--cols: 6fr 6fr" ${S9.attrI(3)}>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('操作证权限 / LICENSE CLASSES', 'A / B / C')}
          <div class="s9-panel-body" style="padding: 0">${F.table(['类别', '可用频段', '功率上限'], [
            ['A', '30–3000 MHz（30 MHz 以上）', '≤ 25 W'],
            ['B', '30 MHz 以下 或 30 MHz 以上', '30 MHz 以下 ≤ 15 W；以上 ≤ 25 W'],
            ['C', '30 MHz 以下 或 30 MHz 以上', '30 MHz 以下 ≤ 1000 W；以上 ≤ 25 W'],
          ], { density: 'compact' })}</div>
        </div>
        <div class="s9-panel">${F.panelHead('呼叫分区 / CALL AREAS', '呼号第三位数字')}
          <div class="s9-panel-body" style="padding: 0">${F.table(['区', '地区'], [
            ['1', '北京'], ['2', '黑龙江 · 吉林 · 辽宁'], ['3', '天津 · 河北 · 内蒙古 · 山西'],
            ['4', '上海 · 山东 · 江苏'], ['5', '浙江 · 江西 · 福建'],
          ], { density: 'compact' })}
          <div class="s9-row" style="padding: 8px 12px">${F.note('另有 0、6–9 区；完整表以 core::reference::CALL_AREAS 为准。')}</div></div>
        </div>
      </div>

      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('RST 信号报告', 'R 1–5 · S 1–9 · T 1–9')}
          <div class="s9-panel-body" style="padding: 0">${F.table(['段', '含义', '范围'], [
            ['R', '可懂度 Readability', '1–5'], ['S', '强度 Strength', '1–9'], ['T', '音调 Tone', '1–9'],
          ], { density: 'compact' })}
          <div class="s9-row" style="padding: 8px 12px">${F.note('话音报告常用 RS；CW 用 RST。完整分级见 core::reference::RST_SCALES。')}</div></div>
        </div>
        <div class="s9-panel">${F.panelHead('发射类别 / EMISSION', 'ITU 标识')}
          <div class="s9-panel-body" style="padding: 0">${F.table(['标识', '名称', '用途'], [
            ['A1A', '等幅电报', '莫尔斯电报（CW）'], ['J3E', '单边带话', '抑制载波单边带（SSB）'],
            ['A3E', '双边带调幅话', '普通 AM 调幅话'], ['F3E', '调频话', 'FM 话音'],
            ['F1B', '频移电报', 'RTTY 等自动电报'],
          ], { density: 'compact' })}</div>
        </div>
        <div class="s9-panel">${F.panelHead('电平 / 单位', '50 Ω · dBm')}
          <div class="s9-panel-body" style="padding: 0">${F.table(['功率', '电平', '说明'], [
            ['1 mW', '0 dBm', '基准'], ['1 W', '30 dBm', '1000 mW'], ['10 W', '40 dBm', '比 1 W 高 10 dB'],
            ['100 W', '50 dBm', '常见 HF 满功率'], ['1000 W', '60 dBm', 'C 类 30 MHz 以下上限'],
          ], { density: 'compact' })}</div>
        </div>
      </div>
    </div>

    <div class="s9-cols" style="--cols: 7fr 5fr" ${S9.attrI(4)}>
      <div class="s9-panel">${F.panelHead('通联英语短句 / PHRASES', '可朗读')}
        <div class="s9-panel-body" style="padding: 0">${F.table(['场景', '短句', '中文'], [
          ['发起呼叫', 'CQ CQ CQ, this is BG4XXX calling CQ and standing by.', '普遍呼叫并守听'],
          ['询问占用', 'Is the frequency in use?', '这个频率正在被使用吗？'],
          ['信号报告', 'You are 59 (five nine).', '你的信号是 59'],
          ['请求重复', 'Please say again (repeat).', '请再说一遍'],
        ], { density: 'compact' })}</div>
      </div>
      <div class="s9-panel">${F.panelHead('依据与核对 / SOURCE', '静态常量')}
        <div class="s9-panel-body s9-stack">
          ${F.note('全部条目来自 ham_web_core::reference 的编译期常量；页面不写第二份表。')}
          <div class="s9-row">${F.badge('静态数据', 'info')}${F.badge('无需后端', 'green')}</div>
          ${F.note('核对日期由 core::provenance 提供（YYYY-MM）；本板不写死日期。')}
        </div>
      </div>
    </div>

    <div class="s9-panel s9-family-matrix" ${S9.attrI(9)}>
      ${F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', '速查索引族 · 14 条')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['维度', '内容'], [['共享骨架', '分组 chips → 紧凑对照表 → 依据与核对'], ['组件规范', 'F.table · F.chip · F.badge'], ['差异清单', '操作证 / 分区 / RST / 发射类别 / 电平 / 前缀 / 短语七块。'], ['覆盖路由', '14 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note('说明：本矩阵只是组件契约参考，不作为页面覆盖口径；158 张模板板只作路由骨架，见 s9-console-page-coverage.md §6。')}
      </div>
    </div>
  </div>`;
