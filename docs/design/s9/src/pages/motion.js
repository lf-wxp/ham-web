/* S9 CONSOLE · s9/src/pages/motion.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
S9.B.motion = () => {
  const groups = [
    { title: '① 调频 TUNE', sig: 'BAND / TUNE / LOCK', frames: [
      ['选择波段 A', '波段键亮起 · 底噪平缓 · 7.000 MHz', '180ms'],
      ['拖动旋钮', '指针旋转 · 刻度逐格亮 · 读数滚动到 14.200', '760ms'],
      ['扫描线扫过', '1px 橙线自左向右 · 命中柱依次亮起', '560ms'],
      ['锁定 LOCK', '橙细框 + 锁 · RX→TX · S 表上扬', '320ms'],
    ] },
    { title: '② 信号搜索 SCAN', sig: '⌘K / IDLE → LOCKED', frames: [
      ['⌘K 打开', '输入框空 · 低幅蓝噪声底 · IDLE', '180ms'],
      ['输入关键词', '扫描线扫过频谱与结果区 · SCANNING', '560ms'],
      ['↑↓ 选择', '蓝底 + 橙顶线 + 左端游标 · 8 条结果', '120ms'],
      ['↵ 锁定跳转', '扫描线收束 · 面板淡出后卸载 · 焦点归还', '120ms'],
    ] },
    { title: '③ 状态切换 MODE', sig: '同一组件 / 只换角色色与文案', frames: [
      ['风格 像素→现代', '橙指示线在波段键间滑动', '180ms'],
      ['深色→浅色', '辉光收起 · 扫描线 4% · 几何不变', '180ms'],
      ['语言 zh→en→es', '标签宽度锁在固定栅格 · 按钮高 40px', '180ms'],
      ['降级终态', '动效压到 1ms · 内容始终可见', '1ms'],
    ] },
    { title: '④ 答题反馈', sig: '视觉 + 文字 + ARIA 三通道', frames: [
      ['选中', '蓝底 + 2px 橙线 + 左端锁图标', '120ms'],
      ['判对', '绿脉冲扩散一次 · S 表上扬一格 · RX 短亮', '320ms'],
      ['判错', '红描边 + 噪尖 · WARN 双闪 · 解析卡推入', '320ms'],
      ['换页 / 弹层', '一层淡入 + translate · 弹层 180 / 120ms', '220ms'],
    ] },
  ];
  return `
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}><div><h2 class="s9-h" style="font-size: 26px">交互流程与动效分镜</h2><div class="s9-note">四组动作分镜：TUNE / SCAN / MODE / 答题反馈 · 每组帧上标注状态词与时长</div></div><div class="s9-row">${F.btn('真实触发 SCAN', { act: 'scan', variant: 'accent', small: true, tx: 1 })}${F.btn('切换明暗', { act: 'theme', small: true })}${F.btn('动效降级', { act: 'reduce', small: true })}</div></div>
    ${groups.map((g, gi) => `
    <div class="s9-panel" ${S9.attrI(gi + 2)}>
      ${F.panelHead(g.title, g.sig)}
      <div class="s9-panel-body"><div class="s9-story">
        ${g.frames.map(([a, b, c], i) => `<div class="s9-story-frame">
          <div class="s9-story-art">
            <div class="s9-row" style="justify-content: center; gap: 4px; position: relative">
              ${Array.from({ length: 6 }, (_, j) => `<i style="display:block; width: 6px; height: ${18 + ((j * 7 + gi * 5 + i * 9) % 38)}px; background: ${j === Math.min(i, 5) ? 'var(--accent)' : 'var(--blue)'}; opacity: ${j <= i ? '.9' : '.35'}"></i>`).join('')}
            </div>
            <span class="s9-scanline" data-on="${i === 2 ? '1' : '0'}"></span>
          </div>
          <span class="s9-story-state">FRAME ${pad(i + 1)} · ${a}</span>
          <span class="s9-note">${b}</span>
          <span class="s9-label" style="margin-top: auto">${c} · ${['IDLE', 'SCANNING', 'LOCKED', 'DONE'][i]}</span>
        </div>`).join('')}
      </div></div>
    </div>`).join('')}
    <div class="s9-cols" style="--cols: 1fr 1fr" ${S9.attrI(6)}>
      <div class="s9-card">${F.label('页面级动效只有一条来源')}<p class="s9-note" style="margin-top: 8px">逐页动作写在 ${F.mono('interaction.css')} 的 ${F.mono('#route-content[data-sig="…"]')} 分支；12 个页面签名各有一个主动作，禁止同时播两个主动作。</p></div>
      <div class="s9-card">${F.label('换页 / 弹层 / 降级')}<p class="s9-note" style="margin-top: 8px">换页 220ms 淡入 + translate（按导航深度前推 / 后退 / 横移），内容区不缩放；弹层进场 180ms、退场 120ms 播完再卸载；${F.mono('prefers-reduced-motion')} 压到 1ms。</p></div>
    </div>
  </div>`;
};
