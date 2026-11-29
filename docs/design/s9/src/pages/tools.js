/* S9 CONSOLE · s9/src/pages/tools.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
S9.B.tools = () => {
  const groups = [
    ['频率与波长', '频率↔波长 · 天线长度 · 频率单位换算 · CW 带宽', 18],
    ['电路与测量', '欧姆定律 · 驻波换算 · dBm↔W · IP3 级联', 16],
    ['天线与馈线', '馈线损耗 · 磁环绕组 · 偶极子建模 · 巴伦比', 12],
    ['传播与链路', '链路预算 · 路径剖面 · 地波场强 · 雨衰', 11],
    ['参考与表', '电容色码 · SMD 电阻码 · 波导型号表 · dBm 对照表', 9],
  ];
  const tiers = [
    ['A 单值 / 双值', '约 40+', '≤3 输入 · 0 Select · 1 条结果条', '窄参数列 + 1 条 .md-readout + 公式行'],
    ['B 多参数 / 多结果', '约 15', '多参数 + Select 切换 + is_finite 校验 + 多条结果', '参数列 + 2–3 条 readout + 紧凑表（3–15 行）'],
    ['C1 图 + 参数联动', '2', '1 个静态 SVG，输入信号驱动图 / 结论 / 表', '参数列 + 图表区 + 结论条 + 紧凑明细表'],
    ['C2 多面板工作台', '22 条独立路由', '方向图 / 频谱 / 轨迹 / 瀑布 + pointer 拖拽', '参数面板 + 主图区 + 数据表面板 + 结果条'],
  ];
  return `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">工具 · 计算页 / 66 项</h2>
      <div class="s9-note">简单到复杂分四档：单值、多参数校验、带图联动、多面板工作台；共用同一套参数列与只读结果语言。四档是设计分类，非业务读数。</div></div>
      <div class="s9-row"><span class="s9-tag s9-tag--blue">SIG · TOOLS</span>${F.tag('66 项计算器')}${F.tag('23 条独立工具路由')}</div>
    </div>

    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('工具索引 / TOOL INDEX', '66 行扁平 TOOL_NAV → 按分组折叠 · 3px 顶边')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-row">${F.input({ placeholder: '按名称 / 分组过滤…', ariaLabel: '工具过滤', extra: 'style="flex: 1; min-width: 200px"' })}${F.chips(['全部', '频率与波长', '电路与测量', '天线与馈线', '传播与链路', '参考与表'], { act: 'tool-group', sm: true, active: 0 })}</div>
        ${F.table(['分组', '代表工具', '数量'], groups.map(g => [g[0], g[1], String(g[2])]), { density: 'compact', numCols: [2] })}
        <div class="s9-note">源码 ${F.mono('TOOL_NAV')} 是 66 行扁平清单、不分组；设计上按上表折成 5 组，索引卡由 ${F.mono('StickyPanel')} 吸顶、${F.mono('use_scroll_spy')} 高亮当前项，点条目目标面板闪一圈蓝环 320ms。</div>
      </div>
    </div>

    <div class="s9-panel" ${S9.attrI(3)}>
      ${F.panelHead('四档复杂度 / 形态对照', '同一套参数列与 .md-readout，按复杂度决定右侧区域')}
      <div class="s9-panel-body">${F.table(['档', '数量', '源码判据', '应展示区域'], tiers, { density: 'compact' })}</div>
    </div>

    <div class="s9-cols" style="--cols: 1fr 1fr" ${S9.attrI(4)}>
      <div class="s9-panel">${F.panelHead('A 单值 / 双值', '频率↔波长 · 天线长度 · 40+ 项')}
        <div class="s9-panel-body s9-cols" style="--cols: 1fr 1fr; gap: 12px">
          <div class="s9-stack" style="gap: 8px">
            ${F.field({ id: 'ta-f', label: '频率 / MHz', value: '14.200' })}
            ${F.field({ id: 'ta-k', label: '缩短系数 K', value: '0.95' })}
            ${F.btn('计算', { act: 'scan', variant: 'accent', small: true })}
          </div>
          <div class="s9-stack" style="gap: 8px">
            ${F.readout('半波振子单臂', '10.03', 'm')}
            ${F.formula('L = (300 / f) × k / 2')}
            <div class="s9-cols" style="--cols: repeat(3, 1fr); gap: 4px">${F.tile('λ', '21.13 m')}${F.tile('L', '10.03 m')}${F.tile('总长', '20.06 m')}</div>
          </div>
        </div>
      </div>
      <div class="s9-panel">${F.panelHead('B 多参数 / 多结果', 'dBm 换算 · 台站链路 · 15 项')}
        <div class="s9-panel-body s9-stack">
          <div class="s9-cols" style="--cols: 1fr 1fr; gap: 10px">
            <div class="s9-stack" style="gap: 6px">
              ${F.field({ id: 'tb-p', label: '发射功率 / W', value: '100' })}
              ${F.field({ id: 'tb-f', label: '频率 / MHz', value: '99.9', invalid: true, error: '超出 1.8–28 MHz' })}
              <div class="s9-row" style="gap: 4px">${F.chips(['dBm', 'W', 'dBµV'], { act: 'kit-chip', sm: true, active: 0 })}</div>
            </div>
            <div class="s9-stack" style="gap: 6px">${F.readout('输出功率', '50.0', 'dBm')}${F.readout('链路余量', '12.4', 'dB')}</div>
          </div>
          ${F.table(['环节', '增益 / dB', '累计'], [['发射机', '+40.0', '40.0'], ['馈线损耗', '−2.1', '37.9'], ['天线增益', '+8.5', '46.4']], { density: 'compact', numCols: [1, 2] })}
        </div>
      </div>
    </div>

    <div class="s9-panel" ${S9.attrI(5)}>
      ${F.panelHead('C1 / 图与参数联动', 'Smith 圆图 · 地形剖面 · 图 / 结论 / 表由同一份输入信号驱动')}
      <div class="s9-panel-body s9-cols" style="--cols: 3fr 9fr; gap: 14px">
        <div class="s9-stack" style="gap: 10px">
          <div class="s9-row" style="gap: 4px; flex-wrap: wrap">${F.chips([{ text: '史密斯圆图', data: { kind: 'smith' } }, { text: '地形剖面', data: { kind: 'profile' } }], { act: 'tool-chart', sm: true, active: S9.state.toolChart === 'profile' ? 1 : 0 })}</div>
          ${F.field({ id: 'tc-f', label: '频率 / MHz', value: S9.state.freq.toFixed(3) })}
          ${F.field({ id: 'tc-z', label: '负载阻抗 / Ω', value: '50' })}
          <div class="s9-row">${F.btn('参数' + F.iconSvg('minus', { className: 's9-ico-inline' }), { act: 'tool-param', data: { d: -1 }, small: true, noArrow: true })}${F.btn('参数' + F.iconSvg('plus', { className: 's9-ico-inline' }), { act: 'tool-param', data: { d: 1 }, small: true, noArrow: true })}</div>
          <span class="s9-note" id="tool-chart-readout">f = ${S9.state.freq.toFixed(3)} MHz · Γ = 0.173 · 改参数图上的点会动</span>
        </div>
        <div class="s9-stack">
          <div class="s9-tool-chart-host" id="tool-chart-host">${F.toolChart(S9.state.toolChart, S9.state.freq)}</div>
          ${F.readout('驻波比 / SWR', '1.42', '')}
          ${F.table(['项目', '值'], [['反射系数 Γ', '0.173'], ['回波损耗', '15.2 dB'], ['净空余量', '3.4 m']], { density: 'compact', numCols: [1] })}
        </div>
      </div>
    </div>

    <div class="s9-panel" ${S9.attrI(6)}>
      ${F.panelHead('C2 / 多面板工作台', '22 条独立路由 · 目录降级为页内锚点，不再是 66 行吸顶索引')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-cols" style="--cols: repeat(3, 1fr)">
          <div class="s9-tool-mini">参数面板<br>14 NumberField + 2 Select + 校验</div>
          <div class="s9-tool-mini">主图区<br>3D 方向图 / 频谱 / Smith 轨迹 / 瀑布 · 可拖拽</div>
          <div class="s9-tool-mini">数据表面板<br>逐点结果 + 紧凑表 + 结果条</div>
        </div>
        <div class="s9-row">${F.btn('查看工作台设计', { act: 'go', board: 'toolworkbench', variant: 'outline', small: true })}<span class="s9-note">重活走 ${F.mono('Deferred')} 分批挂载；不能把工作台塞进「一屏一个计算器」外壳</span></div>
      </div>
    </div>

    <div class="s9-note" ${S9.attrI(7)}>口径：${F.mono('.md-readout')} 左 2px 行动色规则线（工具页 37 处结果条曾与输入框同形）；${F.mono('.md-formula')} 等宽墨色、不用行动色；${F.mono('.md-tile')} 是面板内小块、不替代 panel；参考表 3–15 行用紧凑档；${F.mono('result_class()')} 43 处统一派发。数量以 ${F.mono('TOOL_NAV = 66')} 为准，旧注释 46 / 60 与设计板旧标 80+ 均已废弃。</div>

    <div class="s9-panel s9-family-matrix" ${S9.attrI(9)}>
      ${F.panelHead('族级参考 / FAMILY REFERENCE · F-CALC', '计算器族 · 23 条 + 训练辅助 6 条')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['维度', '内容'], [['共享骨架', '参数列 → 结果条 / 公式行 / 图与参数联动'], ['组件规范', 'F.field · F.readout · F.table · F.toolChart · F.commandDialog'], ['差异清单', '四档复杂度（A 单值 / B 多参数 / C1 图联动 / C2 工作台），族级参考，不参与覆盖判定；`/nec` `/smith` 逐页。'], ['覆盖路由', '29 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note('说明：本矩阵只是组件契约参考，不作为页面覆盖口径；28 张页面级 + 158 张路由骨架，见 s9-console-page-coverage.md §6。')}
      </div>
    </div>
  </div>`;
};
