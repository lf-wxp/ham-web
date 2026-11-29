/* S9 CONSOLE · s9/src/pages/kitsurface.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
S9.B.kitsurface = () => {
  const icons = [
    ['gear', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5L19 19 M19 5l-1.5 1.5 M6.5 17.5L5 19'],
    ['search', 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14 M16 16l5 5'],
    ['arrow', 'M4 12h15 M13 6l6 6-6 6'],
    ['star', 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z'],
    ['book', 'M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z M4 17h14'],
    ['close', 'M5 5l14 14 M19 5L5 19'],
    ['check', 'M4 12l5 5L20 6'],
    ['alert', 'M12 3l9 17H3z M12 9v5 M12 17v1'],
  ];
  return `
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">弹层 · 反馈 · 图标 / OVERLAY</h2>
      <div class="s9-note">补齐 ${F.mono('ui/dialog · confirm · toast · tooltip · popover · kit_modern/icons')} 的形态，以及真实取值与 S9 提案的校准</div></div>
      <span class="s9-tag s9-tag--accent">KIT / OVERLAY</span>
    </div>

    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('真实取值 → S9 提案校准', '设计板是自成一体的重设计提案，数值差异是决策不是错误')}
      <div class="s9-panel-body">${F.table(['项', '真实站点', 'S9 提案', '说明'], [
        ['Tooltip', '无入场延迟 · 退场 152ms', '入场 320ms', 'S9 用统一 --dur-slow；两者都是各自体系内的单一来源'],
        ['Button xs', '26px（md-btn-xs）', '24px', 'S9 40/30/24 三档，与 --md-control-h 40/30 不同源'],
        ['Switch', '36×20', '48×26', 'S9 沿用仪器拨片语言，位移 22px'],
        ['Toast', 'Success 2.4s / Info 3.5s / Error 6s', '统一 3.2s', 'S9 只定视觉，时长落地仍走 ui/toast 的 display_ms()'],
      ], { density: 'compact', monoFirstCol: false })}</div>
    </div>

    <div class="s9-panel" ${S9.attrI(3)}>
      ${F.panelHead('Toast / 三态 · 停留时长 · ×N 合并', 'ToastKind：Success 2400 · Info 3500 · Error 6000 ms')}
      <div class="s9-panel-body s9-stack">
        ${F.toast('success', 'LOCKED · 14.200 MHz · 信号清晰', '2.4s')}
        ${F.toast('info', 'SCANNING · 正在检索 186 条路由', '3.5s')}
        ${F.toast('error', 'QRM · 题库加载失败，请重试', '6.0s ×3')}
        <div class="s9-row">${F.btn('触发一条 Toast', { act: 'sf-toast', variant: 'accent', small: true, tx: 1 })}${F.note('同类别同文案合并成 ×N；悬停 / 聚焦暂停，恢复最短 2000ms；灯 + SVG 图标双通道')}</div>
        <div class="s9-note">${F.mono('push / push_success / push_error / push_info')} · 现代风 ${F.mono('md-toast z-80 w-80')} · 进 180ms / 退 120ms 淡出下滑 8px，播完再卸载（延迟只走 ${F.mono('presence')}），关闭态不拦截点击、降级立即隐藏 · 模态内公告走 ${F.mono('#s9-live')} 常驻 live region（aria-modal 不吞掉根节点播报）。</div>
      </div>
    </div>

    <div class="s9-cols" style="--cols: 1fr 1fr" ${S9.attrI(4)}>
      <div class="s9-panel">${F.panelHead('Dialog 家族 / Confirm 语气', 'Portal + 遮罩 + 焦点编排 + 滚动锁 + Esc')}<div class="s9-panel-body s9-stack">
        <div class="s9-row">${F.chip('NORMAL', { sm: true, act: 'sf-tone', data: { tone: 'normal' }, on: true })}${F.chip('DANGER', { sm: true, act: 'sf-tone', data: { tone: 'danger' } })}${F.label('ConfirmTone 决定执行按钮颜色')}</div>
        ${F.dialogSurface({
          id: 'sf-dialog',
          title: 'DialogTitle · 确认交卷？',
          description: 'DialogDescription · 还有 12 题未作答，交卷后不可返回',
          body: 'DialogBody · 面板挂 body；关闭态保留 data-state="closed" 播退场动画；退场期连点保护。',
          footer: `${F.btn('取消', { small: true })}${F.btn('确认交卷', { variant: 'accent', small: true, extra: 'data-sf-confirm="1"' })}`,
        })}
        <div class="s9-note">${F.mono('Dialog / DialogHeader / DialogTitle / DialogDescription / DialogFooter')}；${F.mono('Sheet')} 是右侧抽屉（${F.mono('w-3/4 sm:max-w-sm')}），遮罩用 pointerdown 关而非 click，避免手势残余误关。</div>
      </div></div>
      <div class="s9-panel s9-has-pop">${F.panelHead('Popover · Tooltip · Message · Bubble', '全站下拉/气泡唯一外观来源')}<div class="s9-panel-body s9-stack">
        <div class="s9-sf-bubble" data-sf-bubble hidden>ModernBubble · 2 秒后自动消失</div>
        <div class="s9-row">${F.btn('轻提示气泡', { act: 'sf-bubble', variant: 'outline', small: true })}${F.btn('单按钮提示窗', { act: 'sf-toast', variant: 'outline', small: true })}</div>
        ${F.pkPop({
          target: 'sf-pop',
          text: 'Popover 触发器',
          content: `${F.pkGroup('OPTION GROUP · 行高 36')}
            ${F.pkOpt('按题号 ↑ <span class="s9-mono" style="margin-left:auto">↓↑</span>', { active: true })}
            ${F.pkOpt('按正确率 ↓')}${F.pkOpt('已禁用选项', { disabled: true })}`,
        })}
        <div class="s9-row">${F.chip('悬停 / 聚焦看气泡', { tag: 'span', act: 'sf-tip' })}<span class="s9-sf-tip" data-sf-tip hidden>md-tip-popup · 挂在 body 上</span></div>
        <div class="s9-note">Tooltip 真实触发：${F.mono('mouseover / focusin')} 即渲染（无入场延迟），${F.mono('mouseout / focusout / Esc / click')} 收起，退场 152ms；水平居中、优先上方、放不下落下方。${F.mono('aria-describedby')} 写到内部第一个可交互子元素。</div>
      </div></div>
    </div>

    <div class="s9-panel" ${S9.attrI(5)}>
      ${F.panelHead('MIcon / 20px 光学尺寸 · 1.8px 描边 · 24 网格', '界面图标集中在 kit_modern/icons.rs，页面不各自内联 svg')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-sf-icons">${icons.map(([name, d]) => F.iconCell(name, d)).join('')}</div>
        <div class="s9-note">判据是「细节在 20px 下连成一体」：设置图标从「圆 + 四根短线」改成齿轮（内圈 + 齿根圈 + 八齿）。图标按钮必填 ${F.mono('aria-label')}；纯装饰图标 ${F.mono('aria-hidden="true"')} 且不能是链接唯一内容；&lt;360 收品牌文字时站标靠 aria-label 保住可访问名。</div>
      </div>
    </div>

    <div class="s9-panel" ${S9.attrI(6)}>
      ${F.panelHead('外壳组件 / 库存对账', 'kit_modern/ 里非页面专属的通用件')}
      <div class="s9-panel-body"><div class="s9-cols" style="--cols: repeat(3, 1fr)">
        <div class="s9-stack"><div class="s9-sf-emblem">${F.iconSvg('star', { className: 's9-ico-inline' })}</div>${F.label('EMBLEM / 纹章')}<div class="s9-note">圆角方块 + 渐变环 + 居中 MIcon；成就与结算标记，怪物插画走 monster_art.rs</div></div>
        <div class="s9-stack"><div class="s9-layout-bar" data-kind="accent">MODERN DOCK · 5 入口</div>${F.label('DOCK / PAGEHEAD / FOOTER / NAV')}<div class="s9-note">dock 只在窄屏且不在练习 / 考试页；page_head 不吸顶、标题下沿 1px 墨线；footer 与 md-shell 同宽</div></div>
        <div class="s9-stack">${F.rule()}${F.label('RAIL / SHORTCUTHELP / MENU / PALETTE')}<div class="s9-note">rail 只在真的溢出时接管；shortcut_help 键帽表与像素版同源；menu 按 registry 分组；palette 只服务键盘用户</div></div>
      </div></div>
    </div>

    <div class="s9-panel" ${S9.attrI(7)}>
      ${F.panelHead('常用反馈组件 / 覆盖度补齐', 'C2 · 6 个新工厂 · 8 态矩阵')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-row" style="flex-wrap: wrap; gap: 10px">
          ${F.tooltip('悬停或聚焦查看说明；气泡带 role=tooltip 与 aria-describedby', { id: 's9-tip-c2', triggerLabel: '查看 Tooltip 说明' })}
          ${F.alert('信息提示：数据已在本机保存', { tone: 'info' })}
          ${F.alert('成功提示：已复制到剪贴板', { tone: 'success' })}
          ${F.copyButton('复制呼号', { value: 'BA4ST', ariaLabel: '复制呼号 BA4ST' })}
          ${F.breadcrumb([['首页', 'home'], ['练题', 'practice'], ['第 24 题']])}
        </div>
        ${F.wizard(['选波段', '设参数', '看结果', '导出'], { current: 1, ariaLabel: '计算器四步向导' })}
        ${F.contextMenu([['加入错题本', 'sf-toast'], ['标记已掌握', 'sf-toast'], ['删除（禁用）', 'sf-toast', true]], { open: true, ariaLabel: '题目更多操作' })}
        <div class="s9-row" style="flex-wrap: wrap; gap: 8px">
          ${['hover', 'active', 'focus', 'selected', 'disabled', 'loading', 'error', 'success'].map(d => F.copyButton(d, { demo: d, value: d, disabled: d === 'disabled' })).join('')}
        </div>
        <div class="s9-note">八个状态由 data-demo 驱动，供设计板目检；真实状态仍只走 data-state / disabled / aria-*。复制按钮点击后 ≤50ms 切勾 + 变绿，并在 S9.motion.toastDwell 后复位。</div>
      </div>
    </div>

    <div class="s9-note" ${S9.attrI(8)}>落地映射：${F.mono('Toast / Confirm / Dialog* / Sheet / Popover / Tooltip / ScrollBar / Progress')} 取 ${F.mono('crates/app/src/ui/')}；${F.mono('MIcon / ModernDock / ModernMenu / ModernPalette / ModernPageHead / ModernFooter / ModernRail / ModernShortcutHelp / ModernEmblem')} 取 ${F.mono('kit_modern/')}。像素风零影响。</div>
  </div>`;
};
