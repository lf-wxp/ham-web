/* S9 CONSOLE · s9/src/pages/kitall.js · 逻辑模块见 docs/design/modern/s9-console-design-structure.md */
S9.B.kitall = () => {
  const chev = F.icon('chevron', { chevron: true });
  const more = (board) => F.btn('详细', { act: 'go', board, variant: 'outline', small: true });
  // 从各页面板函数体实时扫描 F.* 调用：对照表不是手写清单，改页面会自动更新
  const kitBoards = ['spec', 'kitall', 'kitbase', 'kitlayout', 'navmenu', 'kitpick', 'kitdisplay', 'kitsurface', 'components', 'motion'];
  const usage = S9.pages.filter(p => !kitBoards.includes(p.id) && !p.id.startsWith('pg_')).map(p => ({
    title: p.title,
    kits: [...new Set((String(S9.B[p.id]).match(/F\.[a-zA-Z]+\(/g) || []).map(x => x.slice(2, -1)))].sort(),
  }));
  const icons = [
    ['gear', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5L19 19 M19 5l-1.5 1.5 M6.5 17.5L5 19'],
    ['search', 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14 M16 16l5 5'],
    ['arrow', 'M4 12h15 M13 6l6 6-6 6'],
    ['star', 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z'],
    ['check', 'M4 12l5 5L20 6'],
    ['close', 'M5 5l14 14 M19 5L5 19'],
  ];
  return `
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">基础组件总览 / KIT OVERVIEW</h2>
      <div class="s9-note">七个组件族集中一页，控件本身可直接交互；每族下钻到各自的状态矩阵与真实库存对账板</div></div>
      <span class="s9-tag s9-tag--accent">KIT / 7 GROUPS</span>
    </div>

    <div class="s9-cols" style="--cols: 1fr 1fr" ${S9.attrI(2)}>
      ${F.panel('', '', `
          <div class="s9-row">${F.btn('主操作', { variant: 'accent', tx: 1 })}${F.btn('次操作', { variant: 'outline' })}${F.btn('幽灵', { variant: 'ghost' })}${F.btn('危险', { variant: 'danger' })}${F.btn('禁用', { disabled: true })}</div>
          <div class="s9-row">${F.chip('默认')}${F.chip('选中', { act: 'kit-chip', on: 1 })}${F.chip('BAND B', { act: 'kit-chip', dot: true })}${F.chip('计数', { on: 1, count: 12 })}${F.chip('禁用', { disabled: true })}</div>
          <div class="s9-row" style="justify-content: space-between">${F.label('40 / 30 / 24px · 8 态 · 120/180ms')}${more('kitbase')}</div>
        `, { bodyClassName: 's9-stack', head: F.panelHead('01 按钮与 Chip', 'Button · Chip · ChipGroup') })}
      ${F.panel('', '', `
          <div class="s9-row" style="gap: 18px">
            ${F.choice('未选', { state: 'off' })}
            ${F.choice('已选', { state: 'on' })}
            ${F.choice('半选', { state: 'mixed', cycle: 'tri' })}
          </div>
          <div class="s9-row" style="gap: 14px">
            ${[['A 类', 'on'], ['B 类', 'off']].map(([t, st]) => F.choice(t, { kind: 'radio', state: st })).join('')}
            ${F.switch('kit-switch', true, 'RX', 'TX')}
          </div>
          <div class="s9-row" style="justify-content: space-between">${F.label('勾/圆点 0.35→1 微弹 · 180ms')}${more('kitbase')}</div>
        `, { bodyClassName: 's9-stack', head: F.panelHead('02 选择控件', 'Checkbox · Radio · Switch') })}
    </div>

    <div class="s9-cols" style="--cols: 1fr 1fr" ${S9.attrI(3)}>
      ${F.panel('', '', `
          ${F.field({ id: 'ka-call', label: '呼号 / REQUIRED', value: 'BA4ST', hint: '大写字母与数字' })}
          ${F.field({ id: 'ka-freq', label: '频率 / ERROR', value: '99.9', invalid: true, error: '超出 1.8–28 MHz' })}
          ${F.select({
            target: 'ka-select',
            value: '14.200 MHz · 20 m',
            groups: [{ label: '常用波段', items: [
              ['7.050 MHz · 40 m', '', false], ['14.200 MHz · 20 m', 'checked', false], ['21.200 MHz · 15 m', '', false],
            ] }],
          })}
          ${F.pkStep({ value: '14', ariaLabel: '数值' })}
          <div class="s9-row" style="justify-content: space-between">${F.label('下拉为浮层 · 展开不占页面空间')}${more('kitpick')}</div>
        `, { className: 's9-has-pop', bodyClassName: 's9-stack s9-has-pop', head: F.panelHead('03 表单与选择器', 'Field · Select · NumberField') })}
      ${F.panel('', '', `
          ${F.readout('半波振子单臂', '10.03', 'm')}
          <div class="s9-row">${F.badge('REG')}${F.badge('S9 PASS', 'accent')}${F.badge('CLEAR', 'green')}</div>
          ${F.table(['呼号', '波段', 'S 表'], [['BA4ST', '20 m', 'S9'], ['K3XYZ', '40 m', 'S7'], ['JA1ABC', '15 m', 'S9']], { density: 'compact', numCols: [2], selected: 0 })}
          <div class="s9-row" style="justify-content: space-between">${F.label('紧凑档 5/8 · 行选中 180ms')}<span class="s9-row">${more('kitlayout')}${more('kitdisplay')}</span></div>
        `, { bodyClassName: 's9-stack', head: F.panelHead('04 数据与表格', 'Readout · Badge · Table · Pagination') })}
    </div>

    <div class="s9-cols" style="--cols: 1fr 1fr" ${S9.attrI(4)}>
      ${F.panel('', '', `
          <div class="s9-dir">${F.pkGroup('常用波段')}
            ${F.dirItem('频率与波长', { act: 'dir-group', data: { dir: 'ka', g: 0 }, expanded: 'true', caret: chev, count: 3 })}
            ${F.dirSub('ka-0', `${F.dirSubItem('天线长度', { act: 'dir-item', data: { dir: 'ka', name: '天线长度' }, on: true })}${F.dirSubItem('波长换算', { act: 'dir-item', data: { dir: 'ka', name: '波长换算' }, on: false })}`)}
            ${F.dirItem('电路与测量', { act: 'dir-group', data: { dir: 'ka', g: 1 }, expanded: 'false', caret: chev, count: 3 })}
            ${F.dirSub('ka-1', F.dirSubItem('欧姆定律', { act: 'dir-item', data: { dir: 'ka', name: '欧姆定律' }, on: false }), { hidden: true })}
          </div>
          <div class="s9-row" style="justify-content: space-between">${F.label('chevron -90°→0° · 320ms')}${more('navmenu')}</div>
        `, { bodyClassName: 's9-stack', head: F.panelHead('05 导航与目录', '目录项 8 态 · 悬浮入口') })}
      ${F.panel('', '', `
          ${F.dialog({ title: '确认交卷？', description: '还有 12 题未作答，交卷后不可返回', body: 'Dialog = Header（Title + Description）+ Body + Footer；焦点先给面板，Esc / 遮罩 / 关闭按钮同源收起，背景滚动锁只有一份实现。', confirm: '确认交卷', confirmAct: 'close' })}
          <div class="s9-row" style="gap: 6px">${F.chips(['Modal', 'Confirm', 'Sheet', 'Search'], { act: 'kit-chip', sm: true, active: -1 })}</div>
          ${F.toast('success', 'LOCKED · 14.200 MHz', '2.4s')}
          <div class="s9-row">${F.chip('悬停看气泡', { act: 'sf-tip' })}<span class="s9-sf-tip" data-sf-tip hidden>md-tip-popup</span>${F.btn('触发 Toast', { act: 'sf-toast', variant: 'outline', small: true })}</div>
          <div class="s9-row" style="justify-content: space-between">${F.label('四形态 · 进 180ms / 出 120ms')}${more('kitsurface')}</div>
        `, { bodyClassName: 's9-stack', head: F.panelHead('06 浮层与反馈', 'Dialog · Toast · Tooltip') })}
    </div>

    ${F.panel('', '', `
        <div class="s9-sf-icons" style="grid-template-columns: repeat(6, 1fr)">${icons.map(([n, d]) => F.iconCell(n, d)).join('')}</div>
        <div class="s9-row" style="gap: 14px">${F.ledRow('rx', 'on', 'RX')}${F.ledRow('warn', 'blink', 'WARN')}${F.ledRow('info', 'off', 'OFF')}<span style="flex: 1">${F.progress(23, 24)}</span></div>
        <div class="s9-row" style="justify-content: space-between">${F.label('语义图标统一 20px；LED / 状态点属指示灯，分镜微缩与纹章属示意')}${more('components')}</div>
      `, { attrs: `${S9.attrI(5)}`, bodyClassName: 's9-stack', head: F.panelHead('07 图标与统一状态口径', '--ico 20px · 1.8 描边 · 24 网格 · press 120 / state 180 / expand 320') })}

    ${F.panel('', '', `
        ${F.table(['页面设计板', '接入的全局组件（F.*）'], usage.map(u => [u.title, u.kits.join(' · ') || '—']), { density: 'compact' })}
        ${F.table(['组件展示板', '接入的全局组件（F.*）'], kitBoards.filter(id => id !== 'spec' && id !== 'motion' && id !== 'kitall').map(id => [
          S9.pages.find(p => p.id === id).title,
          [...new Set((String(S9.B[id]).match(/F\.[a-zA-Z]+\(/g) || []).map(x => x.slice(2, -1)))].sort().join(' · ') || '—',
        ]), { density: 'compact' })}
        <div class="s9-note">组件展示板与页面板共用同一份 F.* 工厂：Chip / Choice / Switch / Field / Select / Textarea / Picker / Directory / FAB / FileRow / Pager / Table 等控件不再手写原生标签或控件类；题目卡、频谱柱、瀑布图等页面特有内容不计入通用组件。两张表都由板函数源码实时扫描生成，改任何板都会跟着变。186 条路由独立板由 ${F.mono('S9.routePage')} 统一组合 ${F.mono('F.*')}，逐项映射见 s9-console-page-coverage.md §6。</div>
      `, { attrs: `${S9.attrI(6)}`, bodyClassName: 's9-stack', head: F.panelHead('08 页面 → 全局组件接入', '由各页面板源码实时扫描 F.* 调用生成') })}

    ${F.panel('09 统一化契约 / SINGLE SOURCE', '相同操作只留一份实现 · 新增页面照此扩展', `
      ${F.table(['契约项', '唯一来源', '统一规则'], [
        ['交互时长', '--dur-fast / --dur / --dur-slow', '按压 120 / 换态 180 / 展开 320，组件不写裸毫秒'],
        ['循环与编排', '--dur-ring / --dur-live / --dur-lab-flow / --dur-lab-echo / --dur-lab-ring / --dur-lab-blink / --dur-aurora / --dur-enter-* / --dur-stagger-*', '循环只跑合成层 transform 或 stroke-dashoffset；首帧阶梯与错峰只取 token'],
        ['JS 计时', 'S9.motion', 'Toast / 扫描 / 计数 / 反馈延时集中登记，逻辑里不写裸毫秒'],
        ['卸载延迟', 'S9.presence + data-state=closed', '退场 120ms 后卸载，关闭态 pointer-events:none，降级立即隐藏'],
        ['层级', '--z-*', '局部层与全局浮层分开命名，新增浮层先取号不写裸数字'],
        ['遮罩 / 阴影', '--scrim* / --shadow-pop* / --fab-shadow', '同类效果一套值，亮色块覆盖为柔和冷灰'],
        ['毛玻璃', '--glass-chrome-* / --glass-panel-*', '外壳 / 浮层两档，只用于浮在内容之上的表面；不支持 backdrop-filter 或 prefers-reduced-transparency: reduce 时退回不透明 --surface'],
        ['状态词表', 'S9.stateToken', 'DOM 状态一律小写 slug；面板显示文案沿用大写仪器字'],
        ['控件', 'F.* 公共组件工厂', '页面不写原生 input / select / textarea 与控件类'],
        ['版式容器', 'F.panel / card / section / row / stack / cols / spread', '结构与类名只定义一次，新增页面优先取工厂'],
        ['排版标签', 'F.label / note / mono / tag / badge', '同名排版类与工厂等价，样式只在 CSS 定义一次'],
        ['数据', 'S9.SCALE（读 --scale-*）', '11 档语义色由 token 定义，换肤时刷新色板 tooltip'],
        ['主题', ':root 与 html[data-theme=light]', '同一组 token 只换值不换角色，切换不重建 DOM'],
      ], { density: 'compact', monoFirstCol: false })}
      ${F.note('扩展约定：新增控件加 F.*；新增动画加 --dur-* 与 S9.motion；新增浮层取 --z-* 并走 presence；新增状态用小写 slug；关闭态一律不拦截点击。完整规范见 s9-console-design-spec.md。')}
    `, { attrs: S9.attrI(7) })}
  </div>`;
};
