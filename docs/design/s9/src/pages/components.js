/* S9 CONSOLE · s9/src/pages/components.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
S9.B.components = () => {
  const btnStates = [
    ['DEFAULT', ''], ['HOVER', 'hover'], ['ACTIVE', 'active'], ['FOCUS', 'focus'],
    ['LOADING', ''], ['DISABLED', 'disabled'], ['SUCCESS', 'success'], ['ERROR', 'error'],
  ];
  return `
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}><div><h2 class="s9-h" style="font-size: 26px">组件与状态矩阵 / KIT</h2><div class="s9-note">同一几何、同一角色色；每个状态的差异在灰度模式下也能辨认（位置 / 描边 / 灯 / 文字至少其一变化）</div></div><span class="s9-tag s9-tag--accent">40 / 30PX · 8PX</span></div>

    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('按钮 / 8 态矩阵', '主 CTA 唯一实心橙 · 左端 3px 发射刻度条 · 右端单线箭头')}
      <div class="s9-panel-body"><div class="s9-matrix">
        ${btnStates.map(([name, demo]) => `<div class="s9-matrix-cell">
          ${name === 'LOADING'
            ? F.btn('开始练习', { variant: 'accent', tx: 1, loading: true, small: true })
            : F.btn(name === 'ERROR' ? '提交答案' : '开始练习', { variant: 'accent', tx: 1, demo, disabled: name === 'DISABLED', small: true })}
          <span class="s9-label">${name}</span>
        </div>`).join('')}
      </div>
      <div class="s9-row" style="margin-top: 12px">${F.btn('次级 / OUTLINE', { variant: 'outline', small: true })}${F.btn('幽灵 / GHOST', { variant: 'ghost', small: true })}${F.btn('危险 / DANGER', { variant: 'danger', small: true })}${F.note('loading 文案保留 + 16px 旋转扫描环；success 320ms 绿脉冲；error 红描边 + 噪尖，不与 disabled 同现')}</div>
      </div>
    </div>

    <div class="s9-cols" style="--cols: 1fr 1fr" ${S9.attrI(3)}>
      <div class="s9-panel">${F.panelHead('旋钮与滑块 / 带读数', 'IDLE · HOVER · DRAGGING · LOCKED')}<div class="s9-panel-body s9-stack">
        ${F.knob({ caption: '88px 拉丝铝盘 · 24 格刻度（每 5 格加长）· 橙指针 · 中心 RX 蓝灯' })}
        ${F.slider()}
        <div class="s9-row">${F.btn('SCAN 锁定', { act: 'scan', variant: 'accent', small: true, tx: 1 })}${F.note('拖动 / 滚轮 / 方向键步进，数值抖动后稳定 · 松手 180ms 回弹')}</div>
        <div class="s9-row" style="justify-content: space-between">${F.label('14px 六边形缺口游标')}${F.label('数值气泡带单位 MHz')}</div>
      </div></div>
      <div class="s9-panel">${F.panelHead('开关 / 波段键 / 指示灯', '灯旁必有文字标签')}<div class="s9-panel-body s9-stack">
        <div class="s9-cols" style="--cols: 1fr">
          <div class="s9-stack">${F.label('RX / TX 拨动开关')}${F.switch('theme', S9.state.theme === 'light', 'OFF · RX', 'ON · TX')}</div>
          <div class="s9-stack">${F.label('波段键 / CHIPGROUP')}${F.bandChips()}</div>
        </div>
        <div class="s9-cols" style="--cols: repeat(4, 1fr); gap: 6px">
          ${F.led('rx', 'RX 蓝常亮')}${F.led('tx', 'TX 橙常亮')}${F.led('warn', 'WARN 双闪')}${F.led('info', 'INFO 紫常亮')}
        </div>
        ${F.rule()}
        <div class="s9-row">${F.label('S 表三态')}${F.chip('S3', { act: 'meter', data: { s: 3 } })}${F.chip('S7', { act: 'meter', data: { s: 7 }, on: true })}${F.chip('S9+20', { act: 'meter', data: { s: 11 } })}${F.note('指针阻尼摆动 320ms')}</div>
        <div class="s9-row" style="justify-content: center">${F.meter('S-METER / 三态')}</div>
      </div></div>
    </div>

    <div class="s9-panel" ${S9.attrI(4)}>
      ${F.panelHead('数据显示套件', '全部带单位 / 坐标刻度 / 图例')}
      <div class="s9-panel-body"><div class="s9-cols" style="--cols: repeat(3, 1fr)">
        <div class="s9-stack">${F.label('七段读数屏')}<div class="s9-row">${F.seven('14.200')}${F.seven('028:36', { small: true })}</div>${F.note('读数只用一层数字 + 微光，不再叠暗段造成重影 · 只用于仪器读数，不用于正文')}</div>
        <div class="s9-stack">${F.label('频谱柱 / 一根橙框锁定')}${F.spectrum({ lock: 3 })}</div>
        <div class="s9-stack">${F.label('瀑布热力 / 绿→橙→红')}${F.waterfall(4, 28, 6)}${F.note('自上而下时间 · 右侧色阶尺与单位')}</div>
        <div class="s9-stack">${F.label('示波波形卡')}${F.scope({ h: 110, caption: '绿主波 / 蓝噪声底 / 红噪尖' })}</div>
        <div class="s9-stack">${F.label('分格进度条')}${F.progress(23, 24)}${F.note('每格 4px 间隙 · 已完成橙 / 当前闪烁 / 未完成网格')}</div>
        <div class="s9-stack">${F.label('Stat 卡 / sparkline')}${F.stat('82.4', '总正确率 / %', 'Δ +4.2')}${F.stat('1 284', '已答题数 / 题', '28D')}</div>
      </div></div>
    </div>
    <div class="s9-panel" ${S9.attrI(5)}>
      ${F.panelHead('交互状态 × 过渡口径 / STATE MOTION', 'press 120 · state 180 · expand 320 · 统一 cubic-bezier(.2,.7,.3,1)')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['状态类型', '涉及组件', '时长', '缓动', '图标响应'], [
          ['HOVER 悬停', 'Button / Chip / Option / 目录项 / 图标按钮', '120ms 位移 · 180ms 换色', 'var(--ease)', '箭头右移 2–3px · 灯放大 · 描边提亮'],
          ['ACTIVE 按下', 'Button / Chip / 开关 / 折叠头', '120ms', 'var(--ease)', '整体下沉 2px · 箭头回位'],
          ['FOCUS 焦点', '全部可交互控件', '180ms', 'var(--ease)', '2px 断开虚线环淡入'],
          ['SELECTED 选中', 'Checkbox / Radio / Chip / 选项 / 表格行 / 页签', '180ms', 'var(--ease)', '勾/圆点 0.35→1（--ease-pop 微弹）· 橙左条滑出'],
          ['EXPANDED 展开', '目录分组 / 下拉 / 抽屉子类 / 折叠块', '320ms', 'var(--ease)', 'chevron 旋转 -90°→0° · FAB 三横线→×'],
          ['DISABLED 禁用', 'Button / Chip / 输入框 / 选项', '180ms', 'var(--ease)', '图标降到 40% 不透明 · 饱和度归 0.4'],
          ['STATE 状态换色', '背景 / 描边 / 文字 / 阴影 / 灯', '180ms', 'var(--ease)', '颜色与透明度同步，不单独跳变'],
          ['ENTER / EXIT 弹层', '面板 / 遮罩 / Toast / 气泡 / Sheet / Drawer / Modal', '180ms 进 · 120ms 出', 'var(--ease)', 'data-state=closed 驱动 · presence 卸载 · 关闭态不拦截点击'],
          ['PICKER 浮层', 'Select / DatePicker / TimePicker / Popover', '180ms 进 · 120ms 出', 'var(--ease)', 'data-state 驱动 · 挂 body 避裁切 · 卸载延迟只有 presence 一份'],
          ['LIVE 波形', '首页实时传播 · 21 根数据柱', '2400ms 循环', 'ease-in-out', '负相位行波 · 只跑合成层 transform · 不写 height · 滚出视口暂停'],
          ['ICON 尺寸', '全部语义图标（SVG 与字符型）', '同一 --ico 20px 盒', '1.8px 描边 / 24 网格', '指示灯 6–8px、分镜微缩、品牌标与纹章不在此列'],
          ['TOWER 主视觉', '首页发射塔场景（电波 / 卫星 / EME / 月盘 / 极光 / 山峦 / 网格）', '4200 / 5000 / 7000 / 9000 / 18000ms 循环', '--ease / --ease-out', '整套复刻 modern UI hero.rs + 01-base / 03-atmosphere / 05-menu · 负相位错峰 · 航标灯静态 · 滚出视口暂停'],
        ], { density: 'compact', monoFirstCol: false, monoCols: [2, 3] })}
        <div class="s9-row" style="align-items: center; gap: 12px">
          ${F.chip('演示控件', { extra: 'data-mt-demo="1" data-state="default" aria-label="状态演示控件"', after: F.icon('chevron', { chevron: true }) })}
          <span class="s9-label" data-mt-label>DEFAULT</span>
          <span class="s9-mono" data-mt-token>120 / 180 / 320ms</span>
          ${F.btn(F.iconSvg('play', { className: 's9-ico-inline' }) + '播放状态序列', { act: 'mt-play', variant: 'outline', small: true, noArrow: true })}
          ${F.note('每态 520ms 停留，长于 320ms 上限，可看完整过渡；降级时全部压到 1ms 并停掉无限循环。')}
        </div>
      </div>
    </div>
    <div class="s9-note" ${S9.attrI(6)}>控件仍走 ${F.mono('crates/app/src/ui/')} 的 Knob / Slider / Led / Readout / Switch；本板只是这些控件在 S9 语言下的形态与状态定义，不另起一套。</div>
  </div>`;
};
