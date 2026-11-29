/* S9 CONSOLE · s9/src/pages/navmenu.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
S9.B.navmenu = () => {
  const toolGroups = [
    ['频率与波长', [['天线长度', '12'], ['波长换算', '8'], ['频段划分', '16']]],
    ['电路与测量', [['欧姆定律', '9'], ['驻波换算', '6'], ['馈线损耗', '7']]],
    ['传播与链路', [['链路预算', '5'], ['MUF 估算', '4'], ['噪声底', '3']]],
  ];
  const catGroups = [
    ['法规与操作 / REG', [['频率划分', '128'], ['执照等级', '64'], ['操作规范', '96']]],
    ['设备与天线 / EQP', [['收发信机', '84'], ['馈线与天线', '72']]],
    ['传播与模式 / PRP', [['电离层', '48'], ['数字模式', '36']]],
  ];
  const dirPanel = (id, title, meta, groups, foot) => `
    <div class="s9-dir" data-dir="${id}">
      <div class="s9-dir-head"><span class="s9-panel-title">${title}</span><span class="s9-label" style="margin-left: auto">${meta}</span></div>
      ${F.dirSearch({ id, ariaLabel: `${title}过滤` })}
      <div class="s9-dir-body">
        ${groups.map(([g, items], gi) => `
          <div class="s9-dir-group">
            ${F.dirItem(g, { act: 'dir-group', data: { dir: id, g: gi }, expanded: gi === 0 ? 'true' : 'false', caret: F.icon('chevron', { chevron: true, caret: true }), count: items.length })}
            ${F.dirSub(`${id}-${gi}`, items.map(([name, n], ii) => F.dirSubItem(name, {
              act: 'dir-item', data: { dir: id, name }, on: gi === 0 && ii === 0, count: n,
            })).join(''), { hidden: gi !== 0 })}
          </div>`).join('')}
      </div>
      <div class="s9-dir-foot">${foot}</div>
    </div>`;
  const fabDrawer = (open) => `
    ${F.fabMask()}
    <div class="s9-fab-sheet" role="dialog" aria-label="分类抽屉">
      <div class="s9-fab-sheet-head"><span class="s9-panel-title">分类目录</span>${F.fabClose()}</div>
      <div class="s9-fab-sheet-body">
        ${[['法规与操作', 'reg', ['频率划分', '执照等级', '操作规范']], ['设备与天线', 'eqp', ['收发信机', '馈线与天线']], ['传播与模式', 'prp', ['电离层', '数字模式']]].map(([g, k, subs], i) => `
          ${F.fabRow(g, { k, on: i === 0, expanded: i === 0 })}
          ${F.fabSub(k, subs.map(x => F.fabSubItem(x)).join(''), { hidden: !(i === 0 && open) })}`).join('')}
      </div>
      <div class="s9-fab-sheet-foot">md-drawer-list · 子类挂在主类下 · 点叶子自动收起</div>
    </div>`;
  const phone = (open) => `
    <div class="s9-phone s9-phone--fab" data-open="${open ? 1 : 0}">
      <div class="s9-phone-notch"></div>
      <div class="s9-phone-screen">
        <div class="s9-spread">${F.label('RX·9 / 分类浏览')}${F.label('390 × 844')}</div>
        <div class="s9-phone-title" style="font-size: 16px">题库分类</div>
        <div class="s9-row" style="gap: 6px">${F.label('当前')}${F.chip('频率划分', { tag: 'span', sm: true, on: true, extra: 'data-fab-current' })}</div>
        <div class="s9-panel s9-panel--inset" style="padding: 8px">${F.label('题目列表 / 128 条')}
          ${['业余业务频段内的发射权限', 'SSB 信号占用带宽', '同轴电缆损耗与频率关系'].map((x, i) => `<div class="s9-list-row" data-row="1" style="padding: 7px 0; font-size: 11px"><span class="s9-mono" style="color: var(--accent-ink)">${pad(120 + i * 4)}</span><span style="flex: 1">${x}</span></div>`).join('')}
        </div>
        <div class="s9-note" style="margin-top: auto; padding-right: 44px">窄屏侧栏整块隐藏，导航交给右下悬浮按钮；不退回横滚胶囊。</div>
      </div>
      ${F.phoneDock()}
      ${F.fabToggle(open)}
      ${fabDrawer(open)}
    </div>`;
  return `
  <div class="s9-page s9-navmenu" data-vp="all">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">侧边导航 · 悬浮入口 / NAVIGATION</h2>
      <div class="s9-note">工具目录与分类浏览共用一套组件：桌面是吸顶侧栏与胶囊行，窄屏收进可拖动的悬浮按钮与右侧抽屉</div></div>
      <span class="s9-tag s9-tag--accent">768 · 互斥</span>
    </div>

    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('视口档与互斥', '768 是外壳断点：桌面侧栏与悬浮入口二选一')}
      <div class="s9-panel-body s9-row">
        ${F.chip('并列展示', { act: 'nav-vp', data: { vp: 'all' }, on: true })}
        ${F.chip('≥768 桌面侧栏', { act: 'nav-vp', data: { vp: 'desktop' } })}
        ${F.chip('窄屏悬浮入口', { act: 'nav-vp', data: { vp: 'mobile' } })}
        ${F.note('默认并列展示两档；单切一档时另一档降饱和作示意，真实实现里另一档整块隐藏，不叠第二份菜单。')}
      </div>
    </div>

    <div class="s9-nav-zone" data-zone="desktop" data-muted="0" ${S9.attrI(3)}>
      <div class="s9-cols" style="--cols: 1fr 1fr 1.2fr">
        ${dirPanel('tools', '工具目录 / TOOL INDEX', '80+ 计算器', toolGroups, 'StickyPanel · 悬停右移 2px · 落点蓝环')}
        ${dirPanel('cat', '分类浏览 / CATEGORY', '按题库集合', catGroups, '分类树 · 子类挂选中类下 · 桌面胶囊行')}
        <div class="s9-stack">
          <div class="s9-panel">${F.panelHead('目标面板 / 落点反馈', 'scroll-spy · data-flash')}
            <div class="s9-panel-body s9-stack">
              <div class="s9-flash-target" data-dir-target="tools">${F.label('当前工具面板')}<div class="s9-h" style="font-size: 18px; margin-top: 6px">天线长度计算器</div><div class="s9-note">点左侧目录项，这一块闪一圈蓝环 320ms ——「跳过去之后目标面板亮一下」</div></div>
              <div class="s9-flash-target" data-dir-target="cat">${F.label('当前分类面板')}<div class="s9-h" style="font-size: 18px; margin-top: 6px">频率划分 · 按分类集合</div><div class="s9-note">滚动联动 use_scroll_spy 高亮当前目录项；目录项与面板是同一份数据</div></div>
              ${F.rule()}
              <div class="s9-note">两类侧栏长得一样：同一份行高、同一份选中态（3px 橙左条 + 洗底）、同一份计数等宽数字。题库分类 / 术语分类 / 工具目录三处不允许各画一套。</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="s9-panel" ${S9.attrI(4)}>
      ${F.panelHead('目录项 / 8 态矩阵', '差异在灰度下也能辨认：位移 / 描边 / 左条 / 折叠符 / 文字')}
      <div class="s9-panel-body"><div class="s9-dir-states">
        ${[['DEFAULT', ''], ['HOVER', 'hover'], ['FOCUS', 'focus'], ['ACTIVE', 'on'], ['EXPANDED', 'caret'], ['SUB ITEM', 'sub'], ['DISABLED', 'disabled'], ['FLASH', 'flash']].map(([name, st]) => `
          <div class="s9-dir-state"><span class="s9-label">${name}</span>
            ${st === 'sub'
              ? F.dirSubItem('└ 子类项', { tag: 'div', on: true, count: 64, extra: 'style="animation: none"' })
              : F.dirItem('频率划分', {
                tag: 'div',
                demo: ['hover', 'focus', 'disabled', 'flash'].includes(st) ? st : '',
                on: st === 'on',
                caret: `<span class="s9-dir-caret">${st === 'caret' ? F.iconSvg('minus', { className: 's9-ico-inline' }) : F.iconSvg('chevronRight', { className: 's9-ico-inline' })}</span>`,
                count: 128,
                extra: 'style="animation: none"',
              })}
          </div>`).join('')}
      </div>
      <div class="s9-note" style="margin-top: 10px">HOVER 右移 2px + 蓝洗底；FOCUS 2px 断开虚线；ACTIVE 3px 橙左条；EXPANDED 同一行换折叠符并挂出子列表；FLASH 只描边不位移；SUB ITEM 缩进挂在主类下。</div>
      </div>
    </div>

    <div class="s9-nav-zone" data-zone="mobile" data-muted="0" ${S9.attrI(5)}>
      <div class="s9-spread" style="margin-bottom: 10px"><div><h3 class="s9-h" style="font-size: 18px">窄屏悬浮入口 / FAB → SHEET</h3><div class="s9-note">点悬浮按钮展开右侧抽屉；点遮罩 / 关闭 / Esc 收起；点分类项自动收起并锁定 · 图标取 ${F.mono('--on-accent')}、浮起阴影取 ${F.mono('--fab-shadow')}，亮色不叠橙色光晕</div></div>
        <div class="s9-row">${F.btn('演示拖动位置', { act: 'fab-drag', variant: 'outline', small: true })}${F.tag('40PX · 右下 16 / 底 96')}</div>
      </div>
      <div class="s9-phone-row">
        ${phone(false)}
        ${phone(true)}
      </div>
      <div class="s9-cols" style="--cols: repeat(3, 1fr); margin-top: 12px">
        <div class="s9-card">${F.label('收起态')}<p class="s9-note" style="margin-top: 8px">40px 圆形行动色按钮 · z 56（dock 55 + 1）· 抬到 dock 之上 16px · 默认右下 16 / 底 96 含 safe-area。按住可拖动，位移超过 6px 视为拖动不打开；位置存 fab-position，三页与两套皮肤共用同一个 key。</p></div>
        <div class="s9-card">${F.label('展开态')}<p class="s9-note" style="margin-top: 8px">遮罩淡入 120ms · 右侧 Sheet 180ms 推入 · FAB 被遮罩盖住 · 行式列表 + 子类缩进挂在被选中的主类下（淡入下滑 6px，收起直接卸载不播退场）· 退场 120ms 淡出后卸载。</p></div>
        <div class="s9-card">${F.label('收起与焦点')}<p class="s9-note" style="margin-top: 8px">点叶子项后 open.set(false) 自动收起；Esc / 遮罩 / 关闭按钮同源；焦点与滚动锁走 use_modal_focus 与 use_scroll_lock，抽屉不自己写 body.style.overflow。</p></div>
      </div>
    </div>

    <div class="s9-panel" ${S9.attrI(6)}>
      ${F.panelHead('展开分镜 / 4 帧', '120ms 遮罩 · 180ms 推入 · 120ms 退场')}
      <div class="s9-panel-body"><div class="s9-story">
        ${[
          ['01 IDLE', '<i class="s9-mini-dock"></i><i class="s9-mini-fab"></i>'],
          ['02 PRESS', '<i class="s9-mini-dock"></i><i class="s9-mini-ring"></i><i class="s9-mini-fab"></i>'],
          ['03 SHEET OPEN', '<i class="s9-mini-mask"></i><i class="s9-mini-sheet"></i>'],
          ['04 SELECT & CLOSE', `<i class="s9-mini-dock"></i><i class="s9-mini-fab"></i><span class="s9-mini-tick">${F.iconSvg('check', { className: 's9-ico-inline' })}</span>`],
        ].map(([n, art]) => `<div class="s9-story-frame"><span class="s9-story-state">${n}</span><div class="s9-story-art">${art}</div></div>`).join('')}
      </div></div>
    </div>

    <div class="s9-panel" ${S9.attrI(7)}>
      ${F.panelHead('层级与断点 / 同一底边一层固定层', 'z 档用变量，不写游离数值')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['层', 'z', '出现条件', '让位 / 互斥'], [
          ['底部 dock', '55', '窄屏且不在练习 / 考试页', 'data-fixed-bottom 让出滚动条 · 与练习底栏互斥'],
          ['悬浮 FAB', '56', '窄屏且带分类 / 目录的页面', '抬到 dock 之上 16px · 开抽屉时被遮罩盖住'],
          ['抽屉 Sheet', '60', 'FAB 展开时', '压过 dock 与 FAB'],
          ['模态 Dialog', '70', '弹层打开时', '必须压过 dock'],
          ['气泡 / Toast', '80', '反馈时', '必须压过模态'],
        ], { density: 'compact', numCols: [1], monoFirstCol: false })}
        <div class="s9-note">768 是外壳断点：窄屏显示 dock 与页内菜单按钮，≥768 顶栏导航接管、按钮与抽屉一起退场；边界用范围语法让 768 只属于一边。五档视口 480 / 640 / 720 / 900 / 1024 不参与这条判定。</div>
      </div>
    </div>

    <div class="s9-note" ${S9.attrI(8)}>落地映射：${F.mono('kit_modern::ModernMenuDrawer')} / ${F.mono('ui::MobileNavDrawer')} / ${F.mono('common::StickyPanel')} / ${F.mono('motion::use_scroll_spy')} / ${F.mono('crate::fab')} 与 ${F.mono('ham_web_core::fab::FabDrag')}；类名 ${F.mono('.md-drawer-fab / .md-sheet / .md-drawer-list / .md-drawer-item / .md-drawer-sublist / .md-menu-chips / .md-tool-link')}。页面只提供抽屉里的行式列表，不自己写 position: fixed、断点或抽屉三件套；像素风零影响。</div>
    <div class="s9-row" ${S9.attrI(9)}>${F.btn('弹层 · 反馈 · 图标', { act: 'go', board: 'kitsurface', variant: 'outline', small: true })}${F.note('补齐 Dialog 家族 / Confirm 语气 / Popover / Tooltip / Sheet 与外壳组件对账')}</div>
  </div>`;
};
