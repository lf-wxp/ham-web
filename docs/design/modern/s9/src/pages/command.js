/* S9 CONSOLE · s9/src/pages/command.js · 逻辑模块见 docs/design/modern/s9-console-design-structure.md */
S9.B.command = () => `
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}><div><h2 class="s9-h" style="font-size: 26px">⌘K 调谐台 / 设置弹层</h2><div class="s9-note">两个 Portal 打开态，悬浮在带 24px 工程网格的暗化页面之上</div></div><div class="s9-row">${F.btn('真实打开 ⌘K（路由跳转）', { act: 'palette', variant: 'accent', small: true, tx: 1 })}${F.btn('打开全站搜索（静态内容 /）', { act: 'global-search', variant: 'outline', small: true })}${F.btn('打开设置抽屉', { act: 'drawer', small: true })}</div></div>
    <div class="s9-cols" style="--cols: 7fr 5fr" ${S9.attrI(2)}>
      ${F.panel('', '', `
        ${F.label('PORTAL A / F.commandDialog · source=routes · 同一壳')}
        ${F.panel('', '', F.commandDialog({ source: 'routes', query: '频段', readonly: true, state: 'scanning', inputId: 'cmd-demo-routes', resultsId: 'cmd-demo-routes-results', detailId: 'cmd-demo-routes-detail', countId: 'cmd-demo-routes-count', stateId: 'cmd-demo-routes-state' }), { attrs: 'style="margin-top: 10px"', rawBody: true })}
      `, { className: 's9-panel--inset', attrs: 'style="padding: 14px"', rawBody: true })}
      ${F.panel('', '', `
        ${F.label('PORTAL B / 设置抽屉 · 420px')}
        ${F.panel('', '', `
          <div class="s9-panel-body s9-stack">
            <div>${F.label('界面风格')}<div class="s9-row" style="margin-top: 6px">${F.chip('像素 PXL', { on: 0 })}${F.chip('现代 MODERN', { on: 1 })}</div></div>
            <div>${F.label('语言')}<div class="s9-row" style="margin-top: 6px">${F.chips(['zh', 'en', 'es'].map(l => ({ text: l.toUpperCase(), data: { lang: l }, on: S9.state.lang === l })), { act: 'lang' })}</div></div>
            <div class="s9-spread">${F.label('明暗 / RX · TX')}${F.switch('theme', S9.state.theme === 'light', 'DARK', 'LIGHT')}</div>
            <div>${F.label('数据色阶 / 11 档')}${F.scaleSwatches({ style: 'margin-top: 6px' })}</div>
            ${F.btn('数据备份', { act: 'print', small: true })}
          </div>
        `, { attrs: 'style="margin-top: 10px"', rawBody: true })}
      `, { className: 's9-panel--inset', attrs: 'style="padding: 14px"', rawBody: true })}
    </div>
    <div class="s9-cols" style="--cols: repeat(3, 1fr)" ${S9.attrI(3)}>
      ${[['① SCANNING', '橙色 1px 扫描线自左向右扫过频谱与结果区，命中柱体依次亮起，结果按信号强度降序出现', '560ms'], ['② LOCKED', '↑↓ 游标落在目标行：蓝底 + 橙顶线 + 左端游标，回车锁定后扫描线收束成一行橙细线', '320ms'], ['③ NO SIGNAL', '无结果：屏内显示底噪 -118 dBm 与引导文案；Esc 时扫描线反向收束', '120ms']].map(([a, b, c]) => `<div class="s9-card"><div class="s9-spread"><span class="s9-label">${a}</span><span class="s9-mono" style="font-size: 10px; color: var(--accent-ink)">${c}</span></div><p class="s9-note" style="margin-top: 8px">${b}</p></div>`).join('')}
    </div>
    ${F.panel('', '', `
        <div class="s9-cols" style="--cols: 7fr 5fr">
          <div class="s9-stack">
            ${F.label('DESKTOP / F.commandDialog · source=content · 居中 720px')}
            <div class="s9-dlg-stage">
              ${F.commandDialog({ source: 'content', query: '', readonly: true, state: 'idle', inputId: 'cmd-demo-content', resultsId: 'cmd-demo-content-results', detailId: 'cmd-demo-content-detail', countId: 'cmd-demo-content-count', stateId: 'cmd-demo-content-state' })}
            </div>
          </div>
          <div class="s9-stack">
            ${F.label('MOBILE / 屏内全屏 Sheet · 盖过 dock')}
            <div class="s9-dlg-stage s9-dlg-stage--phone">
              ${F.dialog({ variant: 'search', title: '全站搜索', placeholder: '搜术语 / 题号 / 法条…', results: S9.searchRows('', 5), footNote: '/ 键 · 目录面板 chip 唤起', cancel: false, confirm: false })}
            </div>
          </div>
        </div>
        ${F.table(['状态', '桌面 / 移动共同行为', '视觉'], [
          ['IDLE', '输入为空，展示常用与最近；焦点落输入框', '1px 冷描边 · 搜索图标 20px'],
          ['SCANNING', '输入即过滤（无入场延迟），同名→前缀→包含→仅正文四档排序，总 30 条 / 页面组 8 条', '结果逐行淡入 · 命中高亮'],
          ['LOCKED', '点结果直达（带 ?q= / #锚点）；↑↓ 与 aria-activedescendant 目前只在调谐台，内容搜索待补', '蓝洗底 + 橙左条'],
          ['NO SIGNAL', '无结果给底噪空态与清除关键词引导', '等宽空态文案'],
          ['ERROR', '加载失败用与表单错误态同档红块 + 重试', '危险色掺 7%'],
          ['CLOSED', 'Esc / 遮罩 / 关闭按钮同源；退场 120ms 后卸载，焦点归还触发者', '淡出下滑 6px'],
        ], { density: 'compact' })}
        <div class="s9-row">${F.btn('真实打开 ⌘K', { act: 'palette', small: true })}${F.btn('在移动端打开屏内搜索', { act: 'mobile-search', variant: 'outline', small: true })}${F.note('遮罩 120ms · 面板 180ms 淡入下滑 8px · Sheet 从底 320ms 推入 · 2px 断开虚线焦点环 · 移动端浮层落在手机屏内并盖过 dock')}</div>
      `, { attrs: `${S9.attrI(4)}`, bodyClassName: 's9-stack', head: F.panelHead('全局搜索 Dialog / 桌面 · 移动双态', '同一 F.commandDialog 组件 · source=content') })}
    ${F.panel('', '', `
        ${F.table(['入口', '服务', '搜什么', '上限 / 排序'], [
          ['⌘K 调谐台', '键盘用户', '只按页名 / 路由 / 白话别名跳页面', '40 条 · match_rank 0–3'],
          ['目录面板搜索框', '触屏用户', '只过滤三大板块目录的页名 / 路由 / 译文', '186 条 · 分块 24'],
          ['/ 站内搜索', '全部用户', '内容 + 页面：术语 / 电码 / 公式频段 / 题库解析 / 页面法规', '总 30 · 页面组 8 · 四档排序'],
          ['⌘K 调谐台', '键盘用户', '只按页面标题 / 路由跳转，不搜静态内容', '186 条路由 · 8 条结果'],
        ], { density: 'compact' })}
        <div class="s9-row">${F.chips(['全部', ...GROUP_ORDER], { act: 'search-src', sm: true, active: 0 })}${F.btn('试搜 QRM', { act: 'site-search', variant: 'outline', small: true })}</div>
        <div class="s9-search-demo">
          ${F.input({ id: 'site-search-input', placeholder: '搜术语 / 题号 / 法条 / 频段…', ariaLabel: '全站静态数据搜索' })}
          <div class="s9-dlg-results" role="listbox" aria-label="全站静态搜索结果" id="site-search-results">${S9.searchRows('', 8, S9.state.searchSrc)}</div>
          <div class="s9-dlg-detail" id="site-search-detail" hidden></div>
        </div>
        ${F.table(['数据集', '条目数', '字段', '落点'], S9.searchGroups, { density: 'compact' })}
        <div class="s9-note">结果按数据集分组（组头 + 横线），每行显示高亮标题、命中片段、来源路由与分类标签；短对照表（摩尔斯 / RST / 频段 / 公式）点开就地展开详情卡以保留命中上下文，题目 / 术语 / 法条走带参深链 ${F.mono('/browse?bank=&amp;q=')}、${F.mono('/glossary?q=')}、${F.mono('/radio-law#锚点')}。${F.mono('/callsign?call=')} 是外部在线查询，不接搜索结果。真实实现：${F.mono('components/search_dialog.rs')} + ${F.mono('core/src/search.rs')}。</div>
      `, { attrs: `${S9.attrI(5)}`, bodyClassName: 's9-stack', head: F.panelHead('全站静态数据搜索 / 内容 + 页面', '/ 键 · SearchDialog · 与 ⌘K、目录面板分工') })}
    <div class="s9-note" ${S9.attrI(6)}>两表面都用 2px 断开虚线蓝焦点环；无毛玻璃大模糊；关闭态不拦截点击；弹层焦点先给面板、关闭归还触发者、背景滚动锁只有一份实现。</div>
  </div>`;
