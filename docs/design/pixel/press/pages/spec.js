PRESS.register({
  path: '/_spec',
  title: '设计总版',
  group: '规格与思路',
  signature: 'system',
  custom: true,
  render: () => `
  <div class="pp-master">
    <header class="pp-master-hero" id="master-top">
      <span class="pp-kicker">DESIGN MASTER · PIXEL PRESS V1</span>
      <h1 class="pp-master-title">一台值机台，<br>一套可执行的像素设计</h1>
      <p class="pp-master-lede">S9 的分区与栅格不动；配色、字体、图标、间距、材质与页面 chrome 全部重做。左侧目录与 S9 共用 197 个条目、7 个分组、M / 01–186 / K01–K10  numbering。</p>
      <div class="pp-master-stats">
        <div><span class="pp-label">PRODUCT ROUTES</span><span class="pp-num pp-num--sm">186</span></div>
        <div><span class="pp-label">SECTIONS</span><span class="pp-num pp-num--sm">5</span></div>
        <div><span class="pp-label">ARCHETYPES</span><span class="pp-num pp-num--sm">6</span></div>
        <div><span class="pp-label">RAIL ENTRIES</span><span class="pp-num pp-num--sm">197</span></div>
      </div>
    </header>

    <section class="pp-master-section" id="master-principles">
      <div class="pp-master-head"><h2 class="pp-title">01 / 设计原则</h2><span class="pp-meta">PRINCIPLES</span></div>
      <div class="pp-master-grid pp-master-grid--3">
        <article class="pp-master-card"><span class="pp-label">纸与墨</span><b>冷纸 + 双墨</b><p>纸 / 面板 / 正墨 / 次墨四基色；钴蓝、朱红、薄荷、琥珀四支墨。不用渐变、光晕、玻璃。</p></article>
        <article class="pp-master-card"><span class="pp-label">套印</span><b>2px 错位</b><p>标题关键词与图标带一份 2px 偏移的朱红副本；副本 aria-hidden，文字本体保持实色。</p></article>
        <article class="pp-master-card"><span class="pp-label">栅格</span><b>8px 基</b><p>纸面 8px 网格；面板 2px 外框 + 4px 内缩 1px 内框；间距 4 / 8 / 16 / 20 / 24 / 32 / 64。</p></article>
      </div>
    </section>

    <section class="pp-master-section" id="master-color">
      <div class="pp-master-head"><h2 class="pp-title">02 / 色彩</h2><span class="pp-meta">DAY / NIGHT · AA</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        <article class="pp-master-card">
          <span class="pp-label">DAY WATCH</span>
          <div class="pp-swatches">
            <i style="background:#e9edf2;color:#131a24">纸</i>
            <i style="background:#f8fafc;color:#131a24">面板</i>
            <i style="background:#131a24;color:#f8fafc">正墨</i>
            <i style="background:#1f3fb8;color:#fff">钴蓝</i>
            <i style="background:#bb3a1b;color:#fff">朱红</i>
            <i style="background:#0f7a5c;color:#fff">薄荷</i>
            <i style="background:#8a5a00;color:#fff">琥珀</i>
          </div>
          <p>正墨 16.7:1、次墨 7.0:1、钴蓝 8.2:1、朱红 4.8:1。</p>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">NIGHT WATCH</span>
          <div class="pp-swatches">
            <i style="background:#080d15;color:#dbe5f1">纸</i>
            <i style="background:#111a27;color:#dbe5f1">面板</i>
            <i style="background:#dbe5f1;color:#080d15">正墨</i>
            <i style="background:#7aa2ff;color:#080d15">钴蓝</i>
            <i style="background:#ff8159;color:#080d15">朱红</i>
            <i style="background:#45e0a0;color:#080d15">薄荷</i>
            <i style="background:#ffc857;color:#080d15">琥珀</i>
          </div>
          <p>同四支墨；实心主行动用深色字（7.8:1），屏幕改用青色荧光。</p>
        </article>
      </div>
    </section>

    <section class="pp-master-section" id="master-type">
      <div class="pp-master-head"><h2 class="pp-title">03 / 字体</h2><span class="pp-meta">3 ROLES</span></div>
      <div class="pp-master-card">
        <div class="pp-type-row"><span class="pp-label">DISPLAY 36</span><span class="pp-master-display">从第一道题，到你的操作证</span></div>
        <div class="pp-type-row"><span class="pp-label">TITLE 18</span><span class="pp-title" style="font-size:18px">备考信号 / S-METER</span></div>
        <div class="pp-type-row"><span class="pp-label">LABEL 12</span><span class="pp-label">PASS LINE S9 · MAIN · QUICK</span></div>
        <div class="pp-type-row"><span class="pp-label">BODY 18</span><span style="font-size:18px">题干、导语与知识库正文；点阵中文体，无粗体。</span></div>
        <div class="pp-type-row"><span class="pp-label">META 12</span><span style="font-size:12px;color:var(--ink-2)">说明、元信息、表格与空态；一屏能多读几条。</span></div>
        <div class="pp-type-row"><span class="pp-label">NUMBER 36</span><span class="pp-num">1,284 <span class="pp-unit">题</span></span></div>
      </div>
    </section>

    <section class="pp-master-section" id="master-geometry">
      <div class="pp-master-head"><h2 class="pp-title">04 / 几何与材质</h2><span class="pp-meta">2PX / 0 RADIUS</span></div>
      <div class="pp-master-grid pp-master-grid--3">
        <article class="pp-master-card"><b>双层框</b><div class="pp-spec-frame"><span>2px 外框 + 4px 内缩 1px 内框</span></div></article>
        <article class="pp-master-card"><b>角标</b><div class="pp-spec-tick"><span>L 形 10px</span></div></article>
        <article class="pp-master-card"><b>半调屏</b><div class="pp-master-screen"><span class="pp-num pp-num--sm">S7</span></div></article>
      </div>
      <p class="pp-master-note">硬投影只有 2 / 3 / 4px 三档，零模糊；不做圆角、渐变、柔影、玻璃。</p>
    </section>

    <section class="pp-master-section" id="master-components">
      <div class="pp-master-head"><h2 class="pp-title">05 / 基础组件</h2><span class="pp-meta">BUTTON · CHIP · LAMP · READOUT</span></div>
      <div class="pp-master-card">
        <div class="pp-master-row">
          <button class="pp-btn pp-btn--primary" type="button">开始练习</button>
          <button class="pp-btn" type="button">自定义组卷</button>
          <button class="pp-btn pp-btn--ghost" type="button">干扰图鉴</button>
          <button class="pp-btn pp-btn--sm" type="button">小按钮</button>
        </div>
        <div class="pp-master-row">
          <div class="pp-master-row" role="radiogroup" aria-label="操作证类别">
            <button class="pp-chip" type="button" role="radio" aria-checked="true">A 类</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="false">B 类</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="false">C 类</button>
          </div>
          <span class="pp-lamp" style="--lamp:var(--mint)"></span><span class="pp-label">RX</span>
          <span class="pp-lamp" style="--lamp:var(--verm)"></span><span class="pp-label">TX</span>
        </div>
        <div class="pp-master-row">
          <span class="pp-screen" style="padding:8px 12px"><span class="pp-num pp-num--sm">S7</span></span>
          <span class="pp-meter-bar" style="width:160px"><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i></i><i data-plus="1"></i><i data-plus="1"></i></span>
          <span class="pp-stat-line" style="width:120px"></span>
        </div>
      </div>
    </section>

    <section class="pp-master-section" id="master-forms">
      <div class="pp-master-head"><h2 class="pp-title">06 / 表单与选择</h2><span class="pp-meta">FIELD · CHIP · SELECT</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        <article class="pp-master-card">
          <span class="pp-label">FIELD</span>
          <div class="pp-spec-field"><span>呼号</span><i>BG7XXX</i></div>
          <div class="pp-spec-field" data-invalid="1"><span>频率</span><i>14.074</i><em>请输入 1.8–30 MHz</em></div>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">SELECT / SLIDER</span>
          <div class="pp-spec-field"><span>题库版本</span><i>2025 年 10 月版</i></div>
          <div class="pp-lab-field"><span class="pp-lab-field-head"><span class="pp-label">载波频率</span><span class="pp-lab-value">12 MHz</span></span><input class="pp-lab-range" type="range" min="0" max="1000" value="415" aria-label="载波频率"></div>
        </article>
      </div>
    </section>

    <section class="pp-master-section" id="master-readouts">
      <div class="pp-master-head"><h2 class="pp-title">07 / 读数与数据形态</h2><span class="pp-meta">SCREEN · STAT · TABLE</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        <article class="pp-master-card">
          <span class="pp-label">READOUT</span>
          <div class="pp-num">S7</div>
          <p>七段 / 等宽数字只放屏幕与读数位；不写普通文字假装读数。</p>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">TABLE</span>
          <div class="pp-spec-table"><span>波段</span><span>频率</span><span>状态</span><span>20m</span><span>14.074</span><span>OPEN</span><span>40m</span><span>7.074</span><span>QUIET</span></div>
        </article>
      </div>
    </section>

    <section class="pp-master-section" id="master-overlays">
      <div class="pp-master-head"><h2 class="pp-title">08 / 弹层与反馈</h2><span class="pp-meta">DIALOG · TOAST · TOOLTIP</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        <article class="pp-master-card"><b>Dialog</b><p>2px 外框 + 4px 硬投影；焦点锁、Esc、点遮罩关闭；退场读 <code>--motion-fast</code>。</p></article>
        <article class="pp-master-card"><b>Toast / Tooltip</b><p>Toast 灯色 + 形状字符双通道；Tooltip 不替代可见标签，数值另写 aria-label。</p></article>
      </div>
    </section>

    <section class="pp-master-section" id="master-layout">
      <div class="pp-master-head"><h2 class="pp-title">09 / 版式语法</h2><span class="pp-meta">SIX SECTIONS · SIX ROWS</span></div>
      <div class="pp-master-card">
        <pre class="pp-master-code">Hero → 5fr/7fr → 1fr/1fr → Triple → Bento → Closing
24 / 16 / 12 / 8     区段 / 双栏 / Bento / 行内
360 · 400 · 640 · 768 · 900 · 1024 · 1280</pre>
        <p>六种行型：Hero / Split / SplitEven / Triple / Bento / Closing；页面只挑行型，不新造间距与外壳。</p>
      </div>
    </section>

    <section class="pp-master-section" id="master-states">
      <div class="pp-master-head"><h2 class="pp-title">10 / 状态矩阵</h2><span class="pp-meta">8 STATES</span></div>
      <div class="pp-master-card">
        <div class="pp-master-row">
          <button class="pp-chip" type="button" aria-pressed="false">default</button>
          <button class="pp-chip" type="button" aria-pressed="true">selected</button>
          <button class="pp-chip" type="button" aria-pressed="false" disabled>disabled</button>
          <button class="pp-chip" type="button" aria-pressed="false" aria-busy="true">loading</button>
          <button class="pp-chip" type="button" aria-pressed="false">empty</button>
          <button class="pp-chip" type="button" aria-pressed="false">error</button>
        </div>
        <p>选中 = 钴蓝实底；悬停 = 洗底；焦点 = 2px 虚线 + 3px 偏移；按下沉 2px；禁用转灰；加载 aria-busy；空 / 错分行说明。</p>
      </div>
    </section>

    <section class="pp-master-section" id="master-motion">
      <div class="pp-master-head"><h2 class="pp-title">11 / 交互与动效</h2><span class="pp-meta">STEPS ONLY</span></div>
      <div class="pp-master-card">
        <div class="pp-master-row">
          <span class="pp-label">按压 120ms</span><span class="pp-label">调谐 240ms</span><span class="pp-label">扫描 480ms</span><span class="pp-label">闪烁 1s</span>
        </div>
        <p>只用 motion.css 的八类动作；全部 <code>steps()</code>；不做视差 / 缩放 / 平滑缓动；滚出视口暂停，reduced-motion 静止。</p>
      </div>
    </section>

    <section class="pp-master-section" id="master-shell">
      <div class="pp-master-head"><h2 class="pp-title">12 / 设计板外壳</h2><span class="pp-meta">260 RAIL / 60 BAR</span></div>
      <div class="pp-master-card">
        <p>外壳：260px 侧栏 + 60px 固定 header；页面层 header 吸顶在外壳 header 下方，footer 随页面。核心切换区固定顺序 <code>MOBILE · DARK/LIGHT · S9|PIXEL</code>。</p>
        <p>页面层 header：品牌 + 六导航 +「更多」（186 条全站路由目录）+ <code>⌘K</code> 调谐台 + 全站搜索（<code>/</code> 键，静态内容 + 页面）+ 设置；移动端只留品牌 + 搜索 + 设置，底部 dock 的「更多」打开同一份目录。</p>
        <p>跨版契约：<code>route / board / theme / view</code>；页面、主题、视口一致。设计板条目编号：<code>M</code> 总版、<code>01–186</code> 产品页、<code>K01–K10</code> 组件 / 规范板。</p>
      </div>
    </section>

    <section class="pp-master-section" id="master-coverage">
      <div class="pp-master-head"><h2 class="pp-title">13 / 页面覆盖</h2><span class="pp-meta">186 ROUTES</span></div>
      <div class="pp-master-card">
        <div class="pp-spec-table pp-spec-table--coverage"><span>备考闭环</span><span>19</span><span>知识与速查</span><span>50</span><span>传播与设备</span><span>67</span><span>工具与实时</span><span>46</span><span>站点直链</span><span>4</span><span>规格与思路 / 全局与组件</span><span>1 + 10</span></div>
        <p>186 个产品路由各有一个页面文件（首页手写 + 185 页 1:1 嵌入 S9 布局与图表，静态展示；经 <code>press/s9-embed.css</code> 与生成的 <code>press/s9-embed-base.css</code> / 逐页 <code>press/s9-pages/&lt;file&gt;.css</code> 覆盖为 Pixel Press 皮肤）；K01–K10 在 Pixel 打开本总版的对应章节，在 S9 打开对应组件板。</p>
      </div>
    </section>

    <section class="pp-master-section" id="master-acceptance">
      <div class="pp-master-head"><h2 class="pp-title">14 / 验收</h2><span class="pp-meta">CHECKLIST</span></div>
      <div class="pp-master-card">
        <ul class="pp-master-check">
          <li>左侧 197 条 / 7 组，编号 M、01–186、K01–K10；与 S9 同结构、同命名、同顺序。</li>
          <li>页面自带站点 header（吸顶）与 footer；外壳 header 固定在顶。</li>
          <li>页面 header 与 S9 对齐：六导航 +「更多」路由目录 + ⌘K 调谐台 + 全站搜索（/）+ 设置；移动端 dock 的「更多」打开同一份目录。</li>
          <li>一屏一个落点；读数上屏、说明上纸；无全宽卡堆叠。</li>
          <li>色彩 / 字体 / 图标 / 间距 / 材质都从本总版的 token 取；页面不写死色值。</li>
          <li>响应式 320 / 390 / 768 / 1024 / 1440 无横向滚动。</li>
          <li>跨版切换保持页 / 主题 / 视口；锚点条目在 Pixel 打开本页对应章节。</li>
        </ul>
      </div>
    </section>
  </div>`
});
