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
      <p class="pp-master-lede">S9 的分区与栅格不动；配色、字体、图标、间距、材质与页面 chrome 全部重做。左侧目录与 S9 共用 197 个条目、7 个分组、M / 01–186 / K01–K10 numbering。</p>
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
      <p class="pp-master-note">硬投影只有 2 / 3 / 4px 三档，零模糊；不做圆角、渐变、柔影、玻璃。按钮悬停上移 2px、按下沉 2px；焦点统一 2px 虚线钴蓝环、偏移 3px。</p>
    </section>

    <section class="pp-master-section" id="master-components">
      <div class="pp-master-head"><h2 class="pp-title">05 / 基础组件</h2><span class="pp-meta">BUTTON · CHIP · LAMP · READOUT</span></div>
      <div class="pp-master-card">
        <div class="pp-master-row">
          <button class="pp-btn pp-btn--primary" type="button" data-pp-toast="开始练习 · 主行动已触发">开始练习</button>
          <button class="pp-btn" type="button" data-pp-toast="自定义组卷 · 次操作已触发">自定义组卷</button>
          <button class="pp-btn pp-btn--ghost" type="button" data-pp-toast="干扰图鉴 · Ghost 已触发">干扰图鉴</button>
          <button class="pp-btn pp-btn--sm" type="button" data-pp-toast="小按钮已触发">小按钮</button>
          <button class="pp-btn" type="button" disabled>禁用</button>
        </div>
        <div class="pp-master-row">
          <div class="pp-check-group" role="radiogroup" aria-label="操作证类别">
            <button class="pp-chip" type="button" role="radio" aria-checked="true">A 类</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="false">B 类</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="false">C 类</button>
          </div>
          <button class="pp-chip" type="button" aria-pressed="false">toggle chip</button>
          <button class="pp-chip" type="button" disabled>禁用 chip</button>
          <span class="pp-lamp" style="--lamp:var(--mint)"></span><span class="pp-label">RX</span>
          <span class="pp-lamp" style="--lamp:var(--verm)"></span><span class="pp-label">TX</span>
        </div>
        <div class="pp-master-row">
          <span class="pp-icon-seat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/><path d="M4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M17.7 6.3l-1.4 1.4M7.7 16.3l-1.4 1.4"/></svg></span>
          <span class="pp-label">ICON SEAT · 30px 座 + 2px 套印</span>
          <span class="pp-tag" data-tone="good">GOOD</span>
          <span class="pp-tag" data-tone="quiet">QUIET</span>
          <span class="pp-tag" data-tone="open">OPEN</span>
        </div>
        <div class="pp-master-row">
          <span class="pp-screen" style="padding:8px 12px"><span class="pp-num pp-num--sm">S7</span></span>
          <span class="pp-meter-bar" style="width:160px"><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i></i><i data-plus="1"></i><i data-plus="1"></i></span>
          <span class="pp-stat-line" style="width:120px"></span>
        </div>
        <p class="pp-master-note">按钮 / chip 都有真实的悬停、按下、焦点与禁用态；点击有板内 Toast 反馈。灯旁必有文字，选中态为钴蓝实底。</p>
      </div>
    </section>

    <section class="pp-master-section" id="master-forms">
      <div class="pp-master-head"><h2 class="pp-title">06 / 表单与选择</h2><span class="pp-meta">FIELD · CHIP · SELECT · SWITCH</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        <article class="pp-master-card">
          <span class="pp-label">FIELD · 输入与校验</span>
          <div class="pp-field">
            <label class="pp-field-label" for="spec-call">呼号</label>
            <input class="pp-input" id="spec-call" value="BG7XXX" autocomplete="off" spellcheck="false">
            <span class="pp-field-hint">大写字母与数字</span>
          </div>
          <div class="pp-field">
            <label class="pp-field-label" for="spec-freq">频率 / MHz</label>
            <input class="pp-input" id="spec-freq" value="99.9" inputmode="decimal" aria-invalid="true" aria-describedby="spec-freq-err" data-pp-freq="spec-freq-err" autocomplete="off">
            <span class="pp-field-err" id="spec-freq-err">请输入 1.8–30 MHz</span>
            <span class="pp-field-hint">输入 1.8–30 之间的值，错误态就地消除</span>
          </div>
          <div class="pp-field">
            <label class="pp-field-label" for="spec-note">值机备注</label>
            <textarea class="pp-textarea" id="spec-note" placeholder="记录通联情况…"></textarea>
          </div>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">SELECT / SLIDER</span>
          <div class="pp-field">
            <label class="pp-field-label" for="spec-version">题库版本</label>
            <span class="pp-select-wrap">
              <select class="pp-select-field" id="spec-version" data-pp-select-toast="题库版本">
                <option>2025 年 10 月版</option>
                <option>2024 年 4 月版</option>
                <option>2023 年 10 月版</option>
              </select>
            </span>
          </div>
          <div class="pp-lab-field">
            <span class="pp-lab-field-head"><span class="pp-label">载波频率</span><span class="pp-lab-value" id="spec-freq-out">12 MHz</span></span>
            <input class="pp-lab-range" type="range" min="1" max="30" step="0.5" value="12" aria-label="载波频率" data-pp-range-out="spec-freq-out" data-pp-unit=" MHz">
          </div>
          <span class="pp-label">CHECKBOX · RADIO · SWITCH</span>
          <div class="pp-check-group" role="group" aria-label="选择题标记">
            <button class="pp-choice" type="button" role="checkbox" aria-checked="true"><span class="pp-choice-box" aria-hidden="true"></span>已选中</button>
            <button class="pp-choice" type="button" role="checkbox" aria-checked="false"><span class="pp-choice-box" aria-hidden="true"></span>未选中</button>
            <button class="pp-choice" type="button" role="checkbox" aria-checked="false" disabled><span class="pp-choice-box" aria-hidden="true"></span>禁用</button>
          </div>
          <div class="pp-check-group" role="radiogroup" aria-label="操作证等级">
            <button class="pp-choice" type="button" role="radio" aria-checked="true" data-shape="radio"><span class="pp-choice-box" aria-hidden="true"></span>A 类</button>
            <button class="pp-choice" type="button" role="radio" aria-checked="false" data-shape="radio"><span class="pp-choice-box" aria-hidden="true"></span>B 类</button>
            <button class="pp-choice" type="button" role="radio" aria-checked="false" data-shape="radio"><span class="pp-choice-box" aria-hidden="true"></span>C 类</button>
          </div>
          <div class="pp-check-group">
            <button class="pp-switch" type="button" role="switch" aria-checked="true" aria-label="RX 接收"><span class="pp-switch-track" aria-hidden="true"><span class="pp-switch-thumb"></span></span>RX ON</button>
            <button class="pp-switch" type="button" role="switch" aria-checked="false" aria-label="TX 发射"><span class="pp-switch-track" aria-hidden="true"><span class="pp-switch-thumb"></span></span>TX OFF</button>
          </div>
        </article>
      </div>
    </section>

    <section class="pp-master-section" id="master-readouts">
      <div class="pp-master-head"><h2 class="pp-title">07 / 读数与数据形态</h2><span class="pp-meta">SCREEN · STAT · TABLE</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        <article class="pp-master-card">
          <span class="pp-label">READOUT / 屏幕</span>
          <div class="pp-screen" style="margin-top:0;padding:12px">
            <div class="pp-screen-top"><span class="pp-caption">当前信号</span><span class="pp-caption">PASS LINE S9</span></div>
            <div class="pp-num">S7</div>
            <div class="pp-scale"><span>1</span><span></span><span>3</span><span></span><span>5</span><span></span><span>7</span><span></span><span>9</span><span></span><span>+20</span><span></span><span>+40</span></div>
          </div>
          <p>等宽像素数字只放屏幕与读数位；屏幕是半调点阵底，不写普通文字假装读数。</p>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">TABLE · 点表头排序</span>
          <table class="pp-table" aria-label="波段状态表">
            <thead>
              <tr>
                <th scope="col" data-sort aria-sort="none">波段</th>
                <th scope="col" data-sort aria-sort="none">频率</th>
                <th scope="col" data-sort aria-sort="none">状态</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>20m</td><td data-num="1">14.074</td><td>OPEN</td></tr>
              <tr><td>40m</td><td data-num="1">7.074</td><td>QUIET</td></tr>
              <tr><td>15m</td><td data-num="1">21.074</td><td>OPEN</td></tr>
            </tbody>
          </table>
          <p>表头可点、可键盘聚焦：aria-sort 在 none → ascending → descending 之间切换并重排；行悬停洗底，整表 2px 墨框。</p>
        </article>
      </div>
    </section>

    <section class="pp-master-section" id="master-overlays">
      <div class="pp-master-head"><h2 class="pp-title">08 / 弹层与反馈</h2><span class="pp-meta">DIALOG · TOAST · TOOLTIP</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        <article class="pp-master-card">
          <b>Dialog</b>
          <p>2px 外框 + 4px 硬投影；焦点锁、Esc、点遮罩关闭；退场读 --motion-fast。</p>
          <div class="pp-master-row">
            <button class="pp-btn pp-btn--primary" type="button" data-pp-dialog-open="spec-dialog">打开 Dialog</button>
            <span class="pp-label">真实弹层</span>
          </div>
        </article>
        <article class="pp-master-card">
          <b>Toast / Tooltip</b>
          <p>Toast 灯色 + 形状字符双通道；Tooltip 不替代可见标签，数值另写 aria-label。</p>
          <div class="pp-master-row">
            <button class="pp-btn" type="button" data-pp-toast="INFO · 本条由设计板演示触发">触发 Toast</button>
            <span class="pp-tip">
              <button class="pp-btn pp-btn--ghost pp-btn--sm" type="button">悬停 / 聚焦看气泡</button>
              <span class="pp-tip-bubble" role="tooltip">Tooltip 不替代可见标签；数值另写 aria-label，退场读 steps()。</span>
            </span>
          </div>
        </article>
      </div>
    </section>

    <section class="pp-master-section" id="master-layout">
      <div class="pp-master-head"><h2 class="pp-title">09 / 版式语法</h2><span class="pp-meta">SIX SECTIONS · SIX ROWS</span></div>
      <div class="pp-master-card">
        <pre class="pp-master-code">Hero → 5fr/7fr → 1fr/1fr → Triple → Bento → Closing
24 / 16 / 12 / 8     区段 / 双栏 / Bento / 行内
360 · 400 · 640 · 768 · 900 · 1024 · 1280</pre>
        <p>六种行型：Hero / Split / SplitEven / Triple / Bento / Closing；页面只挑行型，不新造间距与外壳。</p>
        <div class="pp-master-grid pp-master-grid--2">
          <div class="pp-window">
            <div class="pp-inner">
              <span class="pp-label">L2 WINDOW</span>
              <b>角标窗口</b>
              <p>2px 外框 + 4px 内缩内框 + 四角 L 形角标；一屏只有一处。</p>
            </div>
          </div>
          <div class="pp-panel pp-panel--inner">
            <div class="pp-inner">
              <span class="pp-label">L1 PANEL</span>
              <b>双层框面板</b>
              <p>2px 外框 + 4px 内缩 1px 内框；所有列表、读数与任务卡用它。</p>
            </div>
          </div>
        </div>
        <div class="pp-master-row">
          <a class="pp-chip" href="#/practice">打开练习页 · 5fr/7fr</a>
          <a class="pp-chip" href="#/exam">打开模拟考 · 考场原型</a>
          <a class="pp-chip" href="#/glossary">打开术语表 · 检索台</a>
        </div>
      </div>
    </section>

    <section class="pp-master-section" id="master-states">
      <div class="pp-master-head"><h2 class="pp-title">10 / 状态矩阵</h2><span class="pp-meta">8 STATES</span></div>
      <div class="pp-master-card">
        <div class="pp-master-row">
          <button class="pp-btn" type="button" data-pp-toast="default · 点击已接收">default</button>
          <button class="pp-btn" type="button" aria-pressed="true" data-act="toggle">selected</button>
          <button class="pp-btn" type="button" disabled>disabled</button>
          <button class="pp-btn pp-btn--loading" type="button" aria-busy="true" data-pp-toast="loading · 保留文案">loading</button>
          <button class="pp-btn pp-btn--error" type="button" data-pp-toast="error · 请重试" data-pp-toast-tone="error">error</button>
        </div>
        <div class="pp-master-row">
          <button class="pp-chip" type="button" aria-pressed="false">chip default</button>
          <button class="pp-chip" type="button" aria-pressed="true">chip selected</button>
          <button class="pp-chip" type="button" disabled>chip disabled</button>
          <button class="pp-chip" type="button" aria-busy="true" data-pp-toast="loading · 保持 aria-busy">chip loading</button>
        </div>
        <div class="pp-master-grid pp-master-grid--2">
          <div class="pp-empty-block">NO SIGNAL · 空态：屏幕全灭 + -- + 一行灰字</div>
          <div class="pp-error-block">
            <span>QRM · 题库加载失败，请重试</span>
            <button class="pp-btn pp-btn--sm" type="button" data-pp-toast="重试已接收">重试</button>
          </div>
        </div>
        <p>选中 = 钴蓝实底；悬停 = 洗底；焦点 = 2px 虚线 + 3px 偏移；按下沉 2px；禁用转灰；加载 aria-busy；空 / 错分行说明。所有状态都可直接悬停、按下与键盘聚焦体验。</p>
      </div>
    </section>

    <section class="pp-master-section" id="master-motion">
      <div class="pp-master-head"><h2 class="pp-title">11 / 交互与动效</h2><span class="pp-meta">STEPS ONLY · 点卡片重播</span></div>
      <div class="pp-master-card">
        <div class="pp-motion-grid">
          <button class="pp-motion-card" type="button" data-motion="press" aria-label="播放按压动效"><span class="pp-motion-stage"><span class="pp-motion-box" aria-hidden="true"></span></span><span class="pp-label">按压 120ms</span></button>
          <button class="pp-motion-card" type="button" data-motion="tune" aria-label="播放调谐动效"><span class="pp-motion-stage"><span class="pp-motion-box" aria-hidden="true"></span></span><span class="pp-label">调谐 240ms</span></button>
          <button class="pp-motion-card" type="button" data-motion="scan" aria-label="播放扫描动效"><span class="pp-motion-stage"><span class="pp-motion-box" aria-hidden="true"></span></span><span class="pp-label">扫描 480ms</span></button>
          <button class="pp-motion-card" type="button" data-motion="lock" aria-label="播放锁定动效"><span class="pp-motion-stage"><span class="pp-motion-box" aria-hidden="true"></span></span><span class="pp-label">锁定 240ms</span></button>
          <button class="pp-motion-card" type="button" data-motion="qrm" aria-label="播放干扰动效"><span class="pp-motion-stage"><span class="pp-motion-box" aria-hidden="true"></span></span><span class="pp-label">干扰 120ms</span></button>
          <button class="pp-motion-card" type="button" data-motion="switch" aria-label="播放换台动效"><span class="pp-motion-stage"><span class="pp-motion-box" aria-hidden="true"></span></span><span class="pp-label">换台 240ms</span></button>
          <button class="pp-motion-card" type="button" data-motion="fade" aria-label="播放衰减动效"><span class="pp-motion-stage"><span class="pp-motion-box" aria-hidden="true"></span></span><span class="pp-label">衰减 480ms</span></button>
          <button class="pp-motion-card" type="button" data-motion="blink" aria-label="播放闪烁动效"><span class="pp-motion-stage"><span class="pp-motion-box" aria-hidden="true"></span></span><span class="pp-label">闪烁 1s</span></button>
        </div>
        <p>只用 motion.css 的八类动作；全部 steps()；不做视差 / 缩放 / 平滑缓动；滚出视口暂停，reduced-motion 静止。</p>
      </div>
    </section>

    <section class="pp-master-section" id="master-shell">
      <div class="pp-master-head"><h2 class="pp-title">12 / 设计板外壳</h2><span class="pp-meta">260 RAIL / 60 BAR</span></div>
      <div class="pp-master-card">
        <p>外壳：260px 侧栏 + 60px 固定 header；页面层 header 吸顶在外壳 header 下方，footer 随页面。核心切换区固定顺序 <code>MOBILE · DARK/LIGHT · S9|PIXEL</code>。</p>
        <p>页面层 header：品牌 + 六导航 +「更多」（186 条全站路由目录）+ <code>⌘K</code> 调谐台 + 全站搜索（<code>/</code> 键，静态内容 + 页面）+ 设置；移动端只留品牌 + 搜索 + 设置，底部 dock 的「更多」打开同一份目录。</p>
        <p>跨版契约：<code>route / board / theme / view</code>；页面、主题、视口一致。设计板条目编号：<code>M</code> 总版、<code>01–186</code> 产品页、<code>K01–K10</code> 组件 / 规范板。</p>
        <div class="pp-master-row">
          <button class="pp-btn" type="button" data-page-act="palette">打开 ⌘K 调谐台</button>
          <button class="pp-btn" type="button" data-page-act="search">打开全站搜索 /</button>
          <button class="pp-btn" type="button" data-page-act="settings">打开显示设置</button>
        </div>
      </div>
    </section>

    <section class="pp-master-section" id="master-coverage">
      <div class="pp-master-head"><h2 class="pp-title">13 / 页面覆盖</h2><span class="pp-meta">186 ROUTES</span></div>
      <div class="pp-master-card">
        <div class="pp-spec-table pp-spec-table--coverage"><span>备考闭环</span><span>19</span><span>知识与速查</span><span>50</span><span>传播与设备</span><span>67</span><span>工具与实时</span><span>46</span><span>站点直链</span><span>4</span><span>规格与思路 / 全局与组件</span><span>1 + 10</span></div>
        <p>186 个产品路由各有一个页面文件（首页手写 + 185 页 1:1 嵌入 S9 布局与图表；经 <code>press/s9-embed.css</code> 与生成的 <code>press/s9-embed-base.css</code> / 逐页 <code>press/s9-pages/&lt;file&gt;.css</code> 覆盖为 Pixel Press 皮肤与像素组件）。嵌入页控件可交互：选择态切换、折叠、选择器、滑杆与旋钮、链接跳转与按钮反馈（见 <code>press/kit.js</code>）。K01–K10 在 Pixel 打开本总版的对应章节，在 S9 打开对应组件板。</p>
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
  </div>

  <div class="pp-dialog-layer" id="spec-dialog" hidden>
    <div class="pp-dialog" role="dialog" aria-modal="true" aria-labelledby="spec-dialog-title">
      <div class="pp-dialog-head">
        <h3 class="pp-dialog-title" id="spec-dialog-title">确认交卷？</h3>
        <button class="pp-ico-btn" type="button" data-pp-dialog-close aria-label="关闭弹层">✕</button>
      </div>
      <p class="pp-dialog-body">2px 外框 + 4px 硬投影；焦点先给弹层，Esc / 遮罩 / 关闭按钮同源收起。</p>
      <div class="pp-dialog-foot">
        <button class="pp-btn pp-btn--ghost" type="button" data-pp-dialog-close>取消</button>
        <button class="pp-btn pp-btn--primary" type="button" data-pp-dialog-close data-pp-toast="已确认交卷" data-pp-toast-tone="ok">确认交卷</button>
      </div>
    </div>
  </div>`
});
