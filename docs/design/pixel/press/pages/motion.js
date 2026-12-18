PRESS.register({
  path: '/_spec/motion',
  title: '交互流程与动效分镜',
  group: '全局与组件',
  signature: 'kit',
  custom: true,
  render: () => {
    const frames = [
      { title: '① 调频 TUNE', sig: 'BAND / TUNE / LOCK', items: [
        ['press', '选择波段 A', '波段键亮起 · 底噪平缓 · 7.000 MHz', '180ms'],
        ['tune', '拖动旋钮', '指针旋转 · 读数滚动到 14.200', '760ms'],
        ['scan', '扫描线扫过', '命中柱依次亮起', '560ms'],
        ['lock', '锁定 LOCK', 'RX→TX · S 表上扬', '320ms'],
      ] },
      { title: '② 信号搜索 SCAN', sig: '⌘K / IDLE → LOCKED', items: [
        ['press', '⌘K 打开', '输入框空 · 低幅噪声底 · IDLE', '180ms'],
        ['scan', '输入关键词', '扫描线扫过频谱与结果区', '560ms'],
        ['switch', '↑↓ 选择', '钴蓝洗底 + 左端游标', '120ms'],
        ['fade', '↵ 锁定跳转', '扫描线收束 · 焦点归还', '120ms'],
      ] },
      { title: '③ 状态切换 MODE', sig: '同一组件 / 只换角色色与文案', items: [
        ['switch', '风格 像素→现代', '指示线在波段键间滑动', '180ms'],
        ['fade', '深色→浅色', '扫描线收束 · 几何不变', '180ms'],
        ['press', '语言 zh→en→es', '标签宽度锁在固定栅格', '180ms'],
        ['blink', '降级终态', '动效压到 1ms · 内容始终可见', '1ms'],
      ] },
      { title: '④ 答题反馈', sig: '视觉 + 文字 + ARIA 三通道', items: [
        ['press', '选中', '钴蓝洗底 + 左轨 + 选项标记', '120ms'],
        ['lock', '判对', '薄荷描边扩散一次 · S 表上扬一格', '320ms'],
        ['qrm', '判错', '朱红描边 + WARN 双闪 · 解析卡推入', '320ms'],
        ['switch', '换页 / 弹层', '淡入 + translate · 弹层 180 / 120ms', '220ms'],
      ] },
    ];
    const cards = frames.map((group) => `
      <article class="pp-panel pp-panel--inner">
        <div class="pp-inner">
          <div class="pp-head">
            <h2 class="pp-title">${group.title}</h2>
            <span class="pp-meta">${group.sig}</span>
          </div>
          <div class="pp-motion-grid" style="margin-top:14px">
            ${group.items.map(([motion, name, desc, time]) => `
              <button class="pp-motion-card" type="button" data-motion="${motion}" aria-label="播放 ${name} 动效">
                <span class="pp-motion-stage"><span class="pp-motion-box" aria-hidden="true"></span></span>
                <span class="pp-label">${name}</span>
                <span class="pp-master-note" style="text-align:center">${desc}</span>
                <span class="pp-label">${time}</span>
              </button>`).join('')}
          </div>
        </div>
      </article>`).join('');

    return `
  <div class="pp-master pp-kit">
    <header class="pp-master-hero">
      <span class="pp-kicker">GLOBAL KIT · K10 / S9 MOTION</span>
      <h1 class="pp-master-title pp-kit-title">交互流程与动效分镜</h1>
      <p class="pp-master-lede">四组动作分镜：TUNE / SCAN / MODE / 答题反馈；每张卡片可点击重播，只走 steps() 逐帧动效，与 S9 的 K10 动效分镜板对应。</p>
      <div class="pp-master-row">
        <button class="pp-btn pp-btn--primary" type="button" data-pp-click="theme" data-pp-click-toast="已切换明暗主题">切换明暗</button>
        <button class="pp-btn" type="button" data-pp-click="reduce" data-pp-click-toast="已切换动效降级">动效降级</button>
        <button class="pp-btn" type="button" data-page-act="palette">真实触发 ⌘K</button>
        <button class="pp-btn pp-btn--ghost" type="button" data-page-act="search">打开全站搜索 /</button>
      </div>
    </header>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">01 / 四组动作分镜</h2><span class="pp-meta">CLICK TO REPLAY</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        ${cards}
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">02 / 动效口径</h2><span class="pp-meta">STEPS ONLY · TOKEN ONLY</span></div>
      <div class="pp-master-card">
        <table class="pp-table" aria-label="动效口径">
          <thead><tr><th scope="col">项</th><th scope="col">规则</th><th scope="col">本板落点</th></tr></thead>
          <tbody>
            <tr><td>时长</td><td>按压 120 / 换态 180 / 展开 320 / 扫描 480 / 闪烁 1s</td><td><code>--motion-fast</code> / token</td></tr>
            <tr><td>缓动</td><td>只用 steps()，不做视差、缩放、平滑缓动</td><td><code>steps(2, end)</code> 起</td></tr>
            <tr><td>循环</td><td>只跑合成层或步进；滚出视口暂停</td><td>首页传播模拟 / 信号灯</td></tr>
            <tr><td>降级</td><td>reduced-motion / REDUCE 压成单帧，内容不隐藏</td><td>顶栏 REDUCE</td></tr>
            <tr><td>弹层</td><td>进 180ms / 退 120ms；关闭态不拦截点击</td><td><code>crate::presence</code></td></tr>
            <tr><td>页面级动效</td><td>逐页动作只写在 interaction.css 的页面签名分支</td><td>12 个页面签名各一个主动作</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">03 / 约定</h2><span class="pp-meta">PAGE MOTION · OVERLAY · REDUCE</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        <article class="pp-master-card">
          <span class="pp-label">页面级动效只有一条来源</span>
          <b>逐页动作</b>
          <p>逐页动作写在 interaction.css 的 #route-content[data-sig='…'] 分支；12 个页面签名各有一个主动作，禁止同时播两个主动作。</p>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">换页 / 弹层 / 降级</span>
          <b>收束与降级</b>
          <p>换页 220ms 淡入 + translate，内容区不缩放；弹层进场 180ms、退场 120ms 播完再卸载；prefers-reduced-motion 压到 1ms。</p>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">状态词表</span>
          <b>统一小写 slug</b>
          <p>DOM 状态一律小写 slug；面板显示文案沿用大写仪器字；CSS 与 JS 都从同一份状态词表取值。</p>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">素材来源</span>
          <b>与 K09 状态矩阵互链</b>
          <p>状态与过渡口径见「组件与状态矩阵」板；弹层与 Toast 节奏见「弹层 · 反馈 · 图标」板。</p>
          <div class="pp-master-row">
            <a class="pp-chip" href="#/_spec/states">K09 状态矩阵</a>
            <a class="pp-chip" href="#/_spec/overlays">K08 弹层反馈</a>
          </div>
        </article>
      </div>
    </section>
  </div>`;
  }
});
