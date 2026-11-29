/* S9 CONSOLE · s9/src/pages/kitlayout.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
S9.B.kitlayout = () => {
  const rows = [
    ['BA4ST', '20 m / 14.200', 'S9', '08:42', '1'],
    ['K3XYZ', '40 m / 7.050', 'S7', '08:39', '0'],
    ['JA1ABC', '15 m / 21.200', 'S9', '08:31', '0'],
    ['DL9HQ', '80 m / 3.750', 'S5', '08:24', '0'],
    ['VR2ZQ', '10 m / 28.400', 'S3', '08:17', '0'],
  ];
  return `
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">表格 · 布局 · 容器 / TABLE &amp; LAYOUT</h2>
      <div class="s9-note">数据容器与页面骨架：宽度、断点、吸顶与间距各只有一个来源，页面里不写第二套</div></div>
      <span class="s9-tag s9-tag--blue">--PAGE-MAX</span>
    </div>

    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('数据表格 / Table', 'Table / TableHeader / TableRow · 排序 · 行选中 · 密度 · 空态 · 分页')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-row">
          <span class="s9-label" style="min-width: 60px">密度</span>
          ${F.chip('紧凑', { act: 'kit-density', data: { density: 'compact' } })}
          ${F.chip('默认', { act: 'kit-density', data: { density: 'default' }, on: true })}
          ${F.chip('宽松', { act: 'kit-density', data: { density: 'loose' } })}
          ${F.note('点表头切升降序 · 点行切选中 · 数值列右对齐等宽')}
        </div>
        ${F.table([{ text: '', attrs: 'style="width: 26px"' }, '呼号 / CALL', '波段 / BAND', 'S 表', '时间 / UTC'],
          rows.map(r => r.slice(0, 4)), {
            density: 'default',
            tbodyId: 'kit-tbody',
            rowAct: 'kit-row',
            firstColBox: true,
            numHeadCols: [3, 4],
            numBodyCols: [2, 3],
            rowData: rows.map(r => ({ selected: r[4] })),
            headAttrs: ['',
              'data-act="kit-sort" data-col="1" data-sort=""',
              'data-act="kit-sort" data-col="2" data-sort=""',
              'data-act="kit-sort" data-col="3" data-sort="desc"',
              'data-act="kit-sort" data-col="4" data-sort=""'],
          })}
        <div class="s9-row" style="justify-content: space-between">
          ${F.label('共 186 条 · 每页 6 条 · 行按主键键控')}
          ${F.pager(1, 3, 'kit-page', { prevDisabled: true })}
        </div>
        <div class="s9-card" style="padding: 0; overflow: hidden">${F.tableEmpty('NO SIGNAL · 没有匹配的记录 · 调整筛选后重试')}</div>
      </div>
    </div>

    <div class="s9-panel" ${S9.attrI(3)}>
      ${F.panelHead('页面骨架 / PageHeader · PageContainer · Panel', '版心只有一个来源：max-w-5xl = var(--page-max) = var(--md-page-max)')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-layout-box s9-stack">
          <div class="s9-layout-bar" data-kind="accent">TOP BAR · 顶栏与版心同宽 · 品牌文字在 360px 折叠</div>
          <div class="s9-layout-viewport s9-stack" data-bp="1024">
            <div class="s9-layout-bar">PageHeader · 页头「一把尺」从左侧 scaleX 展开</div>
            <div class="s9-layout-bar">PageContainer · 两套皮肤同宽 · 页面里不写 max-w-*</div>
            <div class="s9-cols" style="--cols: 2fr 1fr">
              <div class="s9-layout-bar">主内容 / Panel · 8–14px 圆角</div>
              <div class="s9-layout-bar">侧栏 / StickyPanel</div>
            </div>
            <div class="s9-sticky-note">StickyPanel · 页内第二根吸顶栏的唯一来源，页面里不手写 sticky top-[…px]</div>
          </div>
        </div>
        <div class="s9-row">
          <span class="s9-label" style="min-width: 60px">视口档</span>
          ${F.chip('640', { act: 'kit-bp', data: { bp: 640 } })}
          ${F.chip('900', { act: 'kit-bp', data: { bp: 900 } })}
          ${F.chip('1024', { act: 'kit-bp', data: { bp: 1024 }, on: true })}
          ${F.note('断点只有五档 480 / 640 / 720 / 900 / 1024，外加外壳两档 768 / 360；窄屏档写 640 不写 639')}
        </div>
      </div>
    </div>

    <div class="s9-panel" ${S9.attrI(4)}>
      ${F.panelHead('栅格与容器族 / Grid · Stack · Divider · SectionHead', '12 列 · 4px 间隙 · 圆角 4 / 6 / 8 / 10 / 14px')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-layout-grid">${Array.from({ length: 12 }, (_, i) => `<i data-fill="${i < 8 ? 1 : 0}"></i>`).join('')}</div>
        <div class="s9-ruler"><span>480</span><span>640</span><span>720</span><span>900</span><span>1024</span></div>
        <div class="s9-cols" style="--cols: repeat(3, 1fr)">
          <div class="s9-stack">${F.label('容器族')}<div class="s9-note">Panel 面板 / Card 卡 / Field 表单行 / SectionHead 章节头 / Separator 分隔线；页面里不写 ${F.mono('max-w-*')} 或自造的 ${F.mono('mx-auto')} 宽度容器。</div></div>
          <div class="s9-stack">${F.label('排列原语')}<div class="s9-note">${F.mono('s9-cols')} 网格（--cols 变量）/ ${F.mono('s9-stack')} 纵向 / ${F.mono('s9-row')} 横向 / ${F.mono('s9-spread')} 两端对齐；间距统一 8px 基准。</div></div>
          <div class="s9-stack">${F.label('反馈与导航件')}<div class="s9-note">Tabs / Pagination / Progress / Separator / Tooltip / Toast / Dialog · Sheet；焦点环统一 2px 断开虚线，弹层焦点与滚动锁各只有一份实现。</div></div>
        </div>
      </div>
    </div>

    <div class="s9-panel" ${S9.attrI(5)}>
      ${F.panelHead('其他基础件', 'Tabs · Pagination · Progress · Tooltip · Toast · Separator')}
      <div class="s9-panel-body"><div class="s9-cols" style="--cols: repeat(3, 1fr)">
        <div class="s9-stack">
          ${F.label('TABS / 点击切换')}
          <div class="s9-row" style="gap: 6px">
            ${F.chip('全部', { act: 'kit-tab', on: true })}
            ${F.chip('未做', { act: 'kit-tab' })}
            ${F.chip('错题', { act: 'kit-tab' })}
          </div>
          <div class="s9-card s9-card--accent" style="padding: 10px">${F.note('TabPanel · 内容区高度锁定，切换不重排')}</div>
        </div>
        <div class="s9-stack">
          ${F.label('PAGINATION / 分页')}
          ${F.pager(1, 3, 'kit-page', { prevDisabled: true })}
          ${F.label('PROGRESS / 分格进度')}
          ${F.progress(23, 24)}
        </div>
        <div class="s9-stack">
          ${F.label('TOOLTIP / TOAST / SEPARATOR')}
          <div class="s9-row">${F.chip('悬停提示', { tag: 'span' })}${F.note('延迟 320ms · 不遮挡焦点环')}</div>
          <div class="s9-card" style="padding: 10px; border-color: var(--green)">${F.note('TOAST · LOCKED 14.200 MHz · 视觉 + 文字 + ARIA 三通道')}</div>
          ${F.rule()}
          ${F.note('Separator · 1px 冷描边 · 只作分隔，不承担层级')}
        </div>
      </div></div>
    </div>

    <div class="s9-note" ${S9.attrI(6)}>落地映射：${F.mono('Table* / Pagination / Tabs / Progress / Separator / Tooltip / Toast / Dialog / Sheet')} 取 ${F.mono('crates/app/src/ui/')}；${F.mono('PageHeader / PageContainer / StickyPanel')} 取 ${F.mono('kit_modern/')}。页面级动效仍只有 ${F.mono('interaction.css')} 的 ${F.mono('#route-content[data-sig=…]')} 一条来源；像素风零影响。</div>
    <div class="s9-row" ${S9.attrI(7)}>${F.btn('只读展示 · 数据形态', { act: 'go', board: 'kitdisplay', variant: 'outline', small: true })}${F.btn('弹层 · 反馈 · 图标', { act: 'go', board: 'kitsurface', variant: 'outline', small: true })}${F.note('补齐 Readout / Badge / Tile / QRow / TableDensity / SortOrder 与 Toast / Dialog / MIcon')}</div>
  </div>`;
};
