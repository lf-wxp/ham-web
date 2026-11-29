/* S9 CONSOLE · s9/src/pages/spec.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
S9.B.spec = () => {
  const colors = [
    ['--bg', '#04050a', '夜航底'], ['--surface', '#0b0d13', '面板'], ['--line', '#222839', '1px 冷描边'],
    ['--accent', '#ff6a3d', '唯一行动色'], ['--blue', '#6f8cff', '选中 / 位置'], ['--green', '#35e39f', '正确 / 波形'],
    ['--violet', '#a97bff', '氛围 <5%'], ['--red', '#ff5d5d', '告警 / 噪尖'], ['--gold', '#ffcf6b', '成就描边'],
  ];
  const mapping = [
    ['A / B / C 题库 · 分类', '波段 / 频点'], ['练习 · 筛选 · 切题', '调谐 TUNE · 扫描 SCAN'],
    ['选中 · 答对', '捕获 LOCK · 信号清晰'], ['正确率 · 备考水平', 'S 表 S1–S9 +20dB'],
    ['错题 · 薄弱项', '噪声底 · QRM 干扰尖峰'], ['复习 · 滤波器', '降噪 · FILTER ON'],
    ['模拟考', '通联窗口 TX WINDOW'], ['28 天记录 · 成就', '瀑布图日志 · QSL 勋章'],
  ];
  return `
  <div class="s9-page s9-cards-mobile" ${S9.attrI(1)}>
    <div class="s9-panel" style="padding: 18px">
      <div class="s9-cols" style="--cols: 7fr 5fr">
        <div class="s9-stack">
          ${F.label('CONCEPT / 设计思路')}
          <h2 class="s9-h" style="font-size: 30px; line-height: 1.25">S9 值机台：把备考做成一次调谐<br><em style="font-style: normal; color: var(--accent)">搜索 → 锁定 → 读数 → 通联</em></h2>
          <p class="s9-p" style="font-size: 13px">站点早把进度写成电台读数（「备考信号」「S9 = 合格线」「知识频谱」「值机记录」），但完整仪表语义长在像素风上。重设计不是贴皮，也不是把像素面板放大，而是<b style="color: var(--fg)">把仪表语义迁进现代风</b>：正交平视、无透视、无设备外壳；仪器感来自刻度、读数与阻尼，克制、精密、适合长时间阅读。</p>
          <div class="s9-row">
            <span class="s9-tag s9-tag--accent">DUAL THEME</span>
            ${F.tag('24px 工程网格 4%')}
            ${F.tag('1px 扫描线 ≤15%')}
            ${F.tag('单一顶部柔光')}
          </div>
        </div>
        <div class="s9-panel s9-panel--inset" style="padding: 14px">
          ${F.label('三层信息密度 / 文字永远在最上层')}
          <div class="s9-stack" style="margin-top: 10px; gap: 6px">
            <div class="s9-list-row">${F.mono('01')}<span>底噪层</span><span class="s9-note" style="margin-left: auto">网格 / 扫描线，只在仪器区</span></div>
            <div class="s9-list-row">${F.mono('02')}<span>仪器层</span><span class="s9-note" style="margin-left: auto">面板 / 刻度 / 读数</span></div>
            <div class="s9-list-row">${F.mono('03')}<span>内容层</span><span class="s9-note" style="margin-left: auto">题干正文，最高对比、零装饰</span></div>
          </div>
          ${F.rule({ style: 'margin: 12px 0' })}
          <ul class="s9-spec-list">
            <li><b>单一行动色</b>：橙只给开始 / 提交 / 发射；蓝=选中，绿=正确，红=告警，金=成就</li>
            <li><b>单一组件语法</b>：控件 40 / 30px，圆角 4/6/8/10/14px，120/180/320ms，2px 断开虚线焦点环</li>
            <li><b>直观性</b>：旋钮旁必有读数与单位，灯旁必有文字；颜色永不单独承载状态</li>
          </ul>
        </div>
      </div>
    </div>

    <div class="s9-cols" style="--cols: 1fr 1fr 1fr" ${S9.attrI(2)}>
      <div class="s9-panel">
        ${F.panelHead('配色方案 / 角色', 'DARK / LIGHT 双档')}
        <div class="s9-panel-body s9-stack">
          <div class="s9-swatch-row">${colors.map(([v, c, name]) => `<span class="s9-swatch" style="background:${c}" title="DARK ${v} ${c} · ${name}"></span>`).join('')}</div>
          <div class="s9-note">深色 ${F.mono('#04050a / #0b0d13 / #12151e')}；浅色 ${F.mono('#e8ecf3 / #f7f9fc / #edf1f7')} 同为冷灰梯度（不用纯白），语义色降饱和压明度；去辉光、扫描线降至 4%。辉光只出现在描边 / 指针 / 峰值 / 指示灯，半径 &lt;8px；紫不作大面积背景。</div>
          <ul class="s9-spec-list">
            <li><b>橙 深 #ff6a3d / 浅 #c2410c</b>：唯一 CTA、峰值游标、S9 合格线、扫描线</li>
            <li><b>蓝 深 #6f8cff / 浅 #2f5bd8</b>：选中与当前位置；<b>绿 深 #35e39f / 浅 #0f7a5a</b>：判对与主波形</li>
            <li><b>状态色按承载面取 token</b>，字面色值只在 :root 与主题块出现</li>
          </ul>
        </div>
      </div>
      <div class="s9-panel">
        ${F.panelHead('字体体系 / 三个声部', 'TABULAR-NUMS')}
        <div class="s9-panel-body s9-stack">
          <div class="s9-type-row">${F.label('DISPLAY ≥26px')}<span class="s9-display" style="font-size: 22px">备考信号 S9</span></div>
          <div class="s9-type-row">${F.label('BODY 15–17.5px')}<span style="font-size: 15px">从第一道题，到你的操作证</span></div>
          <div class="s9-type-row">${F.label('MONO / 仪器')}<span class="s9-mono" style="font-size: 15px">14.200 MHz · Q 024/040</span></div>
          <div class="s9-type-row">${F.label('MICRO LABEL')}${F.label('RX / TX · 10px · .12em')}</div>
          <div class="s9-note">Bricolage Grotesque + Noto Sans SC Display 900（标题）／ Geist + 中文系统黑体（正文）／ IBM Plex Mono（全部数字、频率、题号、倒计时、呼号）。禁止 Inter / Roboto / Arial 与假字乱码。</div>
        </div>
      </div>
      <div class="s9-panel">
        ${F.panelHead('几何 / 动效 / 状态', '120 · 180 · 320MS')}
        <div class="s9-panel-body s9-stack">
          <div class="s9-table" style="--cols: 1fr auto">
            <div class="s9-tr" data-head="1"><span>动作</span><span>时长 / 取值</span></div>
            ${[['按压快反馈', '120ms'], ['状态 / 波段切换', '180ms'], ['锁定 / 弹层进场', '320ms / 180ms'], ['扫描线 / 声呐环', '560ms'], ['数字滚动', '760ms / 16 步'], ['首页首帧编排', '560 / 520 / 420ms · 70ms 错峰'], ['滚动浮现 / 三层视差', '520ms · .18 / .30 / .15'], ['循环电波 / 实时波形', '3.2s / 2.4s · 离屏暂停'], ['换页补登记', '220ms / 640ms'], ['缓动', 'cubic-bezier(.2,.7,.3,1)'], ['降级', '1ms · 内容始终可见']].map(([a, b]) => `<div class="s9-tr"><span>${a}</span><span class="s9-mono">${b}</span></div>`).join('')}
          </div>
          <div class="s9-note">按钮 8 态：default / hover / active / focus / loading / disabled / success / error；错误态只认 ${F.mono('aria-invalid')}，反馈走视觉 + 文字 + ARIA 三通道。各组件状态类型、时长与缓动的完整口径见「组件与状态矩阵」板的「交互状态 × 过渡口径」。</div>
        </div>
      </div>
    </div>

    <div class="s9-cols" style="--cols: 1fr 1fr" ${S9.attrI(3)}>
      <div class="s9-panel">
        ${F.panelHead('功能 → 电台语义', 'METAPHOR')}
        <div class="s9-panel-body"><div class="s9-table" style="--cols: 1fr 1fr">
          <div class="s9-tr" data-head="1"><span>站点功能</span><span>视觉语义</span></div>
          ${mapping.map(([a, b]) => `<div class="s9-tr"><span>${a}</span><span class="s9-mono" style="font-size: 11px">${b}</span></div>`).join('')}
        </div></div>
      </div>
      <div class="s9-panel">
        ${F.panelHead('关键组件形态', 'COMPONENT KIT')}
        <ul class="s9-panel-body s9-spec-list">
          <li><b>按钮</b>：40/30px · 8px 圆角 · 左端 3px 发射刻度条 · 右端单线箭头 · 主 CTA 带 TX 灯</li>
          <li><b>旋钮</b>：88px 拉丝铝盘 · 24 格刻度 · 橙指针 · 中心 RX 蓝灯 · 拖动阻尼 / 松手 180ms 回弹</li>
          <li><b>滑块</b>：1px 频率刻度尺 · 14px 六边形缺口游标 · 等宽数值气泡 · LOCK 橙细框</li>
          <li><b>开关</b>：48×26px 拨片 · OFF=RX 蓝 / ON=TX 橙 · 120ms 扫描线</li>
          <li><b>指示灯</b>：8px 灯 + 1px 外圈 · RX / TX / WARN 双闪 / INFO / Off · 旁必有文字</li>
          <li><b>数据显示</b>：S 表半圆 · 七段屏 · 频谱柱 · 瀑布热力 · 示波波形 · 分格进度 · Stat 卡</li>
          <li><b>基础通用件</b>：Button 40/30/24px 三档与按钮组 · Chip 可关闭/计数 · Checkbox 半选 · Radio · Field 错误态 · 上传区 · Table 排序/密度/空态 · 版心与栅格容器</li>
          <li><b>导航与目录</b>：桌面吸顶侧栏 / 分类树 / 目录项 8 态 / 落点蓝环 · 窄屏可拖动 40px 悬浮 FAB 与右侧 Sheet · 768 互斥档与 z 55/56/60/70/80</li>
          <li><b>真实库存对账</b>：按 ${F.mono('crates/app/src/ui/')} 的 40+ 导出与 ${F.mono('docs/ui/modern.md')} §4 逐类补齐 —— 选择器 / 只读展示 / 弹层反馈 / 图标外壳，各板首屏附「真实取值 → S9 形态」对照表</li>
        </ul>
      </div>
    </div>

    <div class="s9-panel" ${S9.attrI(4)}>
      ${F.panelHead('主要交互流程 / 学习闭环', 'FLOW')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-flow">
          ${[['01 值机', '首页 / 选波段'], ['02 调谐', 'TUNE · SCAN'], ['03 通联', '练习 · 模拟考'], ['04 排查', '错题 · 滤波复习'], ['05 归档', '统计 · QSL']].map(([a, b], i) => `<div class="s9-flow-step" data-on="${i === 1 ? '1' : '0'}"><span class="s9-label">${a}</span><span style="font-size: 13px">${b}</span><span class="s9-note">${['IDLE', 'SCANNING → LOCKED', 'RX / TX', 'QRM → FILTER ON', 'LOG / PASS'][i]}</span></div>`).join('')}
        </div>
        <div class="s9-row" style="margin-top: 4px">
          ${[
            ['基础组件总览', { act: 'go', board: 'kitall', variant: 'accent', small: true, tx: 1 }],
            ['查看四组动效分镜', { act: 'go', board: 'motion', small: true }],
            ['组件状态矩阵', { act: 'go', board: 'components', small: true }],
            ['基础通用组件', { act: 'go', board: 'kitbase', small: true }],
            ['表格与布局', { act: 'go', board: 'kitlayout', small: true }],
            ['侧栏与悬浮入口', { act: 'go', board: 'navmenu', small: true }],
            ['输入补全', { act: 'go', board: 'kitpick', small: true }],
            ['只读展示', { act: 'go', board: 'kitdisplay', small: true }],
            ['弹层与图标', { act: 'go', board: 'kitsurface', small: true }],
            ['闯关战斗', { act: 'go', board: 'quest', small: true }],
            ['速查索引', { act: 'go', board: 'indexref', small: true }],
            ['知识库', { act: 'go', board: 'knowledge', small: true }],
            ['日志与辅助', { act: 'go', board: 'aux', small: true }],
            ['复杂工具工作台', { act: 'go', board: 'toolworkbench', small: true }],
            ['打开 ⌘K 调谐台', { act: 'palette', small: true }],
          ].map(([label, o]) => F.btn(label, o)).join('')}
          ${F.note('⌘K 在任意页全局搜索并锁定跳转；TUNE / SCAN / MODE 三套动作在总状态条实时联动。')}
        </div>
      </div>
    </div>

    <div class="s9-cols" style="--cols: 1fr 1fr 1fr" ${S9.attrI(5)}>
      <div class="s9-card">${F.label('无线电元素 / 结构性使用')}<p class="s9-note" style="margin-top: 8px">同心电波弧 · 频率刻度尺 · 频谱柱与瀑布图 · S 表与 S9 合格线 · 示波波形与噪声底 · 1px 扫描线 · 滚花旋钮 · RX/TX/WARN/INFO 灯 · 七段屏 · 发射塔细线 · QSL 勋章。</p></div>
      <div class="s9-card">${F.label('页面密度三档')}<p class="s9-note" style="margin-top: 8px">Landing 沉浸 / Practice · Lab 仪器 / Read 长文 · Index 速查 · Board 看板。留白自上而下递减，禁止满屏同重量卡片；所有数据带单位、坐标刻度与图例。</p></div>
      <div class="s9-card">${F.label('覆盖口径与落地映射')}<p class="s9-note" style="margin-top: 8px">28 张页面级 + 158 张路由骨架，族级矩阵只作组件契约参考、不参与覆盖判定；逐项映射见 s9-console-page-coverage.md §6。落地走 ${F.mono('style/modern/')} 与 ${F.mono('kit_modern/')}，控件仍取 ${F.mono('crates/app/src/ui/')}；像素风零影响。</p></div>
    </div>`;
};
