/* S9 CONSOLE · s9/src/pages/kitpick.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
S9.B.kitpick = () => {
  const leds = ['rx', 'tx', 'warn', 'info'].flatMap(k =>
    ['off', 'on', 'blink'].map(st => F.ledRow(k, st, `${k.toUpperCase()} / ${st}`))).join('');
  return `
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">输入补全 · 选择器 / PICKERS</h2>
      <div class="s9-note">按 ${F.mono('crates/app/src/ui/')} 的真实枚举补齐：数字 / 日期 / 时间 / 弹层下拉 / 表单子态 / 尺寸档 / 指示灯</div></div>
      <span class="s9-tag s9-tag--accent">KIT / PICKERS</span>
    </div>

    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('真实库存 → 本板落点', '读 ui/ 导出 + docs/ui/modern.md §4 后的对照')}
      <div class="s9-panel-body">${F.table(['真实组件', '真实取值', '本板形态'], [
        ['NumberField / NumberKind', 'Number · Decimal', '步进输入 + 半截输入对照'],
        ['DatePicker', '固定 6×7 = 42 格 · YYYY-MM-DD', '年份视图 + 年月导航的弹层日历'],
        ['TimePicker', '时 / 分双列 · HH:MM', '两列各自独立滚动'],
        ['Select / SelectGroup / SelectItem', 'md-option 行高 36 · aria-activedescendant', '分组下拉 + 键盘高亮'],
        ['Field / Label / ValidateOn', 'label 12px · hint · error · required', '四态表单行'],
        ['ControlSize / Size', '32 / 40 / 48 · sm30 / xs26 / lg48 / icon40', '尺寸档全表'],
        ['RadioGroup / Led / ChipLamp', 'LedTone 4 × LedState 3', '组项结构 + 12 格灯矩阵'],
      ], { density: 'compact', monoFirstCol: false })}</div>
    </div>

    <div class="s9-panel" ${S9.attrI(3)}>
      ${F.panelHead('尺寸档 / Button 6 档 · ControlSize 3 档', '真实取值：40 / 30 / 26 / 48 / icon 40；S9 提案用 40 / 30 / 24 三档')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-pk-sizes"><span class="s9-pk-size-label">40 DEFAULT</span>${F.btn('开始练习', { variant: 'accent', tx: 1 })}${F.note('主 CTA 一屏只给一个')}</div>
        <div class="s9-pk-sizes"><span class="s9-pk-size-label">30 SM</span>${F.btn('次操作', { variant: 'outline', small: true })}${F.note('一排平级动作同形态同高度')}</div>
        <div class="s9-pk-sizes"><span class="s9-pk-size-label">24 XS</span>${F.btn('紧凑', { variant: 'ghost', xs: true })}${F.note('真实站点为 26（md-btn-xs），S9 收到 24')}</div>
        <div class="s9-pk-sizes"><span class="s9-pk-size-label">ICON 40</span>${F.btn(F.iconSvg('gear'), { variant: 'ghost', icon: true, extra: 'aria-label="设置"' })}${F.note('--ico 20px / 1.8px 描边 / 24 网格，全站语义图标同一尺寸；图标按钮必填 aria-label，纯装饰图标 aria-hidden')}</div>
        ${F.rule()}
        <div class="s9-note">Variant 六变体 ${F.mono('Default / Destructive / Outline / Secondary / Ghost / Text')} → S9 映射主 / 危险 / 次 / 幽灵 / 文本；ButtonKind 决定 ${F.mono('type=button|submit|reset')}；loading 保留文案并置 ${F.mono('aria-busy')}。</div>
      </div>
    </div>

    <div class="s9-cols" style="--cols: 1fr 1fr 1fr" ${S9.attrI(4)}>
      <div class="s9-panel">${F.panelHead('NumberField / NumberKind', 'Number · Decimal · 可选步进')}<div class="s9-panel-body s9-stack">
        <div class="s9-stack">${F.label('NUMBER · type=number')}${F.pkStep({ value: '14', ariaLabel: '频率数值' })}<span class="s9-note">半截输入（${F.mono('-')} / ${F.mono('1.')}）会拿到空串</span></div>
        <div class="s9-stack">${F.label('DECIMAL · type=text + inputmode=decimal')}${F.pkStep({ value: '-126.', ariaLabel: '十进制数值', inputMode: 'decimal', data: { pkDecimal: '1' } })}${F.note('「敲到一半也算数」必须用这个；校验交给调用方 + invalid')}</div>
        <div class="s9-note">props：${F.mono('step=1.0 · min/max · controls=true · clamp_typed=true')}（负数上界字段须关）</div>
      </div></div>
      <div class="s9-panel s9-has-pop">${F.panelHead('DatePicker / 年月 · 6 × 7 = 42 格', 'YYYY-MM-DD · 年份视图 · 宽松解析校验真实日期')}<div class="s9-panel-body s9-stack">
        ${F.pkPop({
          target: 'pk-date', key: 'date', icon: 'calendar',
          text: `${S9.state.pkYear}-${pad(S9.state.pkMonth + 1)}-${pad(S9.state.pkDay)}`,
          triggerAttrs: 'aria-haspopup="dialog" aria-expanded="false" aria-controls="pk-date"',
          panelAttrs: 'role="dialog" aria-label="选择日期"',
          content: F.pkCalendar(),
        })}
        <span class="s9-note">触发器用 ${F.mono('MIcon::Calendar')}、面板 ${F.mono('role=dialog')}；点年月标题切到 12 年一页的年份视图，左右箭头翻月 / 翻年段；固定 42 格按 ${F.mono('new Date(y, m, 1)')} 重算，切月高度不跳；点日期回填完整 ${F.mono('YYYY-MM-DD')}</span>
      </div></div>
      <div class="s9-panel s9-has-pop">${F.panelHead('TimePicker / 双列独立滚动', 'HH:MM · 24 小时制 · overscroll-behavior: contain')}<div class="s9-panel-body s9-stack">
        ${F.pkPop({
          target: 'pk-time', key: 'time', icon: 'clock',
          text: `${pad(S9.state.pkHour)}:${pad(S9.state.pkMinute)}`,
          triggerAttrs: 'aria-haspopup="dialog" aria-expanded="false" aria-controls="pk-time"',
          panelAttrs: 'role="dialog" aria-label="选择时间"',
          content: F.pkClock(),
        })}
        <span class="s9-note">触发器用 ${F.mono('MIcon::Clock')}；时 24 项 / 分 12 项各包一层 ${F.mono('overflow-y:auto')}，滚一列不带动另一列，也不 chained 到页面；打开时把选中项滚到列中央，点选即回填 ${F.mono('HH:MM')}</span>
      </div></div>
    </div>

    <div class="s9-cols" style="--cols: 1fr 1fr" ${S9.attrI(5)}>
      <div class="s9-panel s9-has-pop">${F.panelHead('Select / 弹层式下拉', 'md-popover · md-option 行高 36 · 分组 · 浮层挂 body')}<div class="s9-panel-body s9-stack">
        ${F.select({
          target: 'pk-select',
          value: '14.200 MHz · 20 m',
          groups: [
            { label: '常用波段', items: [
              ['1.800 MHz · 160 m', '', false], ['7.050 MHz · 40 m', '', false],
              ['14.200 MHz · 20 m', 'checked', false], ['21.200 MHz · 15 m', '', false],
            ] },
            { label: '其他', items: [
              ['28.400 MHz · 10 m', '', false], ['430.000 MHz · UHF', '', true],
            ] },
          ],
        })}
        <div class="s9-note">键盘 ↓↑ 打开并移动 · Home/End · Enter/Space 选中 · Esc 收起 · Tab 离开收起；焦点留触发器靠 ${F.mono('aria-activedescendant')}。${F.mono('SimpleSelect')} 只是数据式封装，共用同一引擎。选中态只用一个指示：行动色文字 + 右侧 ✓ 图标，由 ${F.mono('data-checked')} 驱动；蓝色描边只是键盘游标 ${F.mono('data-active')}，不代表已选，也不与 ✓ 叠加。</div>
        <div class="s9-row">${F.btn('展开 / 收起', { act: 'pk-toggle', variant: 'outline', small: true, extra: 'data-target="pk-select"' })}${F.label('点选项即回填触发器')}</div>
      </div></div>
      <div class="s9-panel">${F.panelHead('Field / 四态 · Label · ValidateOn', '错误态唯一来源 aria-invalid，常态不写 false')}<div class="s9-panel-body s9-stack">
        ${F.field({ id: 'pk-f1', label: '呼号 / REQUIRED', headExtra: '必填', headTone: 'error', value: 'BA4ST', hint: '大写字母与数字 · hint' })}
        ${F.field({ id: 'pk-f2', label: '频率 / ERROR', value: '99.9', invalid: true, error: '超出 1.8–28 MHz · 圆形感叹号 + 标签同步转红' })}
        ${F.field({ id: 'pk-f3', label: '备注 / DISABLED', value: '只读禁用', disabled: true })}
        ${F.rule()}
        <div class="s9-note">有文案传 ${F.mono('Field(error=…)')}，只判断能否解析传 ${F.mono('Field(invalid=…)')}；${F.mono('ValidateOn')} 决定何时校验。标签 12px / 间距 6px，${F.mono('Label')} 必须带 for。</div>
      </div></div>
    </div>

    <div class="s9-panel" ${S9.attrI(6)}>
      ${F.panelHead('RadioGroup / 组项结构 · LedTone 4 × LedState 3', 'ChipLamp 只在像素风亮绿灯；现代风不渲染')}
      <div class="s9-panel-body"><div class="s9-cols" style="--cols: 1fr 2fr">
        <div class="s9-stack">
          ${F.label('RADIOGROUP / radiogroup + radio')}
          <div role="radiogroup" aria-label="执照等级" class="s9-stack" style="gap: 4px">
            ${[['A 类', 'on'], ['B 类', 'off'], ['C 类', 'off']].map(([t, st]) => F.choice(t, { kind: 'radio', state: st })).join('')}
          </div>
          <div class="s9-note">与 ${F.mono('ChipGroup')} 的判据：下面那块是「换了一块」还是「过滤同一份数据」。前者用 Tabs，后者用 ChipGroup。</div>
        </div>
        <div class="s9-stack">${F.label('LED / 12px（small 8px）· 状态差异不靠颜色单独承载')}
          <div class="s9-cols" style="--cols: repeat(6, 1fr); gap: 6px">${leds}</div>
          <div class="s9-note">LedTone：Rx 绿（锁定 / 正确 / 开）· Tx 红（发射 / 错误 / 告急）· Warn 琥珀（忙 / 已标记）· Info 蓝（当前 / 信息）；LedState：Off / On / Blink（闪烁只给进行中，降级常亮）。</div>
        </div>
      </div></div>
    </div>

    <div class="s9-note" ${S9.attrI(7)}>落地映射：${F.mono('NumberField / DatePicker / TimePicker / Select / SelectGroup / SelectItem / SimpleSelect / Field / Label / RadioGroup / RadioGroupItem / Led / ChipLamp / ControlSize')} 全部取 ${F.mono('crates/app/src/ui/')}；本板控件也全部由 ${F.mono('F.*')} 工厂渲染，与页面板同源。S9 几何（24px 紧凑档 / 40-30-24 三档）是设计提案，与真实站点的 26 / 36×20 不冲突；像素风零影响。</div>
  </div>`;
};
