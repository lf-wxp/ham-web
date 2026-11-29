/* S9 CONSOLE · s9/src/pages/kitbase.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
S9.B.kitbase = () => `
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">基础通用组件 / FOUNDATION</h2>
      <div class="s9-note">表单、选择与输入：同一控件族共用一套几何与状态词表；按钮 8 态与仪器件见「组件与状态矩阵」板</div></div>
      <span class="s9-tag s9-tag--accent">40 / 30 / 24PX</span>
    </div>

    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('按钮 / 尺寸 · 层级 · 组合', 'Button · ButtonLink · ControlSize · 主 CTA 唯一实心橙')}
      <div class="s9-panel-body s9-stack">
        ${[['40PX / 主尺寸', {}], ['30PX / 次尺寸', { small: true }], ['24PX / 紧凑', { xs: true }]].map(([label, size]) => `
          <div class="s9-row">${F.label(label, { style: 'min-width: 104px' })}
            ${F.btn('主操作', { variant: 'accent', tx: 1, ...size })}
            ${F.btn('次操作', { variant: 'outline', ...size })}
            ${F.btn('幽灵', { variant: 'ghost', ...size })}
            ${F.btn('危险', { variant: 'danger', ...size })}
            ${F.btn('禁用', { disabled: true, ...size })}
          </div>`).join('')}
        ${F.rule()}
        <div class="s9-row">${F.label('组合 / GROUP', { style: 'min-width: 104px' })}
          <div class="s9-btn-group">
            ${F.btn('顺序', { variant: 'outline', small: true })}
            ${F.btn('随机', { variant: 'outline', small: true, demo: 'hover' })}
            ${F.btn('错题', { variant: 'outline', small: true })}
          </div>
          ${F.btn(F.iconSvg('gear'), { variant: 'ghost', icon: true, small: true, extra: 'aria-label="设置"' })}
          ${F.btn(F.iconSvg('plus', { className: 's9-ico-inline' }) + '新建', { variant: 'accent', small: true, tx: 1, noArrow: true })}
        </div>
        <div class="s9-row">${F.btn('全宽主按钮 / BLOCK · 移动端底部动作', { variant: 'accent', tx: 1, block: true })}</div>
        <div class="s9-note">40 / 30 / 24px 三档 · 圆角 8 / 6 / 4px · 左端 3px 发射刻度条 · 右端单线箭头 · 主按钮带 TX 灯；加载保留文案 + 16px 旋转环，禁用不与错误态同现。</div>
      </div>
    </div>

    <div class="s9-panel" ${S9.attrI(3)}>
      ${F.panelHead('Chip / 标签 · 筛选 · 计数', 'Chip · ChipToggle · ChipGroup · 4px 圆角 · 选中态橙上边框')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-row">
          ${F.chip('默认')}
          ${F.chip('选中', { on: true })}
          ${F.chip('状态点', { dot: true })}
          ${F.chip('20 M OPEN', { on: true, dot: true, count: 12 })}
          ${F.chip('24PX 小号', { sm: true })}
          ${F.chip('禁用', { disabled: true })}
          ${F.chip('可关闭', { tag: 'div', close: true })}
        </div>
        ${F.rule()}
        <div class="s9-row">${F.label('CHIPGROUP', { style: 'min-width: 104px' })}${F.bandChips('kit-chip')}${F.note('单选组：一组只有一个 data-on=\'1\'')}</div>
        <div class="s9-note">选中态用「真实 2px 橙上边框」而非贴上去的矩形伪元素，端头沿 4px 圆角连续收口；灯旁必有文字，计数用等宽数字。</div>
      </div>
    </div>

    <div class="s9-panel" ${S9.attrI(4)}>
      ${F.panelHead('选择控件 / Checkbox · Radio · Switch', 'Checkbox · RadioGroup · Switch · 状态差异至少两个可辨通道')}
      <div class="s9-panel-body"><div class="s9-cols" style="--cols: 1fr 1fr 1fr">
        <div class="s9-stack">
          ${F.label('CHECKBOX / 点击切换')}
          ${F.choice('未选中', { state: 'off' })}
          ${F.choice('已选中', { state: 'on' })}
          ${F.choice('半选 / INDETERMINATE', { state: 'mixed', cycle: 'tri' })}
          ${F.choice('错误态 aria-invalid', { state: 'error', invalid: true })}
          ${F.choice('禁用', { act: '', state: 'off', disabled: true, extra: 'data-disabled="1"' })}
        </div>
        <div class="s9-stack">
          ${F.label('RADIO / 单选组')}
          ${[['A 类', 'on'], ['B 类', 'off'], ['C 类', 'off']].map(([t, st]) => F.choice(t, { kind: 'radio', state: st })).join('')}
          ${F.rule()}
          ${F.label('焦点环 / 2px 断开虚线')}
          <div class="s9-note">复选框 4px 圆角方框 + 勾；单选圆点；半选横杠。错误态只认 ${F.mono('aria-invalid')}，不另造类名。</div>
        </div>
        <div class="s9-stack">
          ${F.label('SWITCH / 拨动')}
          ${F.switch('kit-switch', false, 'RX', 'TX')}
          ${F.switch('kit-switch', true, 'OFF', 'ON')}
          <div class="s9-note">48×26px · 120ms 扫描线 · 拨片位移 22px · 3 条刻度把拨片分成 4 等格；ON 态轨道洗底、拨片填行动色、刻度转 ${F.mono('--on-accent')}，色值随主题换肤。开关表达「立即生效」，复选框表达「待提交」，不要互换。</div>
        </div>
      </div></div>
    </div>

    <div class="s9-panel s9-has-pop" ${S9.attrI(5)}>
      ${F.panelHead('表单 / Field · Input · Select · Textarea', 'Field 的 for 与控件 id 配对 · 错误态只认 aria-invalid · Select 为弹层式通用组件')}
      <div class="s9-panel-body"><div class="s9-cols" style="--cols: 1fr 1fr">
        ${F.field({ id: 'kb-call', label: '呼号 / CALLSIGN', headExtra: '必填', value: 'BA4ST', hint: '大写字母与数字，不含空格' })}
        ${F.field({ id: 'kb-freq', label: '频率', headExtra: 'MHz', control: F.inputAddon({ id: 'kb-freq', value: '14.200', addon: 'MHz' }), hint: '1.8 – 28 MHz · 等宽 tabular-nums' })}
        ${F.field({ id: 'kb-level', label: '执照等级', headExtra: 'SELECT', control: F.select({ id: 'kb-level', label: '执照等级', target: 'kb-level-panel', value: '请选择等级', invalid: true, options: ['请选择等级', 'A 类', 'B 类', 'C 类'] }), error: '请选择执照等级 · 红描边由 aria-invalid 驱动 · 选中后自动消除' })}
        ${F.field({ id: 'kb-note', label: '值机备注', headExtra: 'TEXTAREA', control: F.textarea({ id: 'kb-note', placeholder: '记录通联情况…' }), hint: '最多 200 字 · 帮助文字永远在控件下方' })}
      </div></div>
    </div>

    <div class="s9-panel" ${S9.attrI(6)}>
      ${F.panelHead('上传 / FileDropZone · FileInput', '拖拽 → 校验 → 进度 → 完成 / 失败重试 · 不露原生文件选择器外观')}
      <div class="s9-panel-body"><div class="s9-cols" style="--cols: 1fr 1fr">
        <div class="s9-stack">
          ${F.dropZone({ text: '拖入题库 JSON / CSV，或点击选择', note: '≤ 5 MB · .json / .csv · 单次 1 个文件' })}
          <div class="s9-row">${F.btn('模拟上传', { act: 'kit-upload', variant: 'accent', small: true, tx: 1 })}${F.note('进度 320ms 推进 · 完成转绿 · 失败可重试')}</div>
        </div>
        ${F.fileList([
          F.fileRow({ state: 'done', name: 'questions-A.json', size: '1.8 MB', stateText: 'DONE' }),
          F.fileRow({ state: 'uploading', dataFile: true, name: 'questions-B.csv', size: '842 KB', stateText: '45%' }),
          F.fileRow({ state: 'error', name: 'log-2026.adif', size: '3.1 MB', retry: true }),
        ].join(''))}
      </div></div>
    </div>

    <div class="s9-note" ${S9.attrI(7)}>落地映射：${F.mono('Button / ButtonLink / Chip / ChipToggle / Checkbox / RadioGroup / Switch / Field / Input / SimpleSelect / Textarea / NumberField / FileDropZone / FileInput')} 全部取 ${F.mono('crates/app/src/ui/')}；${F.mono('Select / SimpleSelect')} 共用弹层引擎，本板不再渲染原生 ${F.mono('&lt;select&gt;')}，与「输入补全 · 选择器」板同源。页面不写原生控件、不新增本地类名工厂。本板控件也全部由 ${F.mono('F.*')} 工厂渲染，与页面板共用同一份几何与状态词表；错误态只认 ${F.mono('aria-invalid')}，标签 ${F.mono('for')} 与控件 ${F.mono('id')} 一一配对；像素风零影响。</div>
    <div class="s9-row" ${S9.attrI(8)}>${F.btn('输入补全 · 选择器', { act: 'go', board: 'kitpick', variant: 'outline', small: true })}${F.note('按真实库存补齐 NumberField / DatePicker / TimePicker / Select / Field 子态 / 尺寸档 / Led 三态')}</div>
  </div>`;
