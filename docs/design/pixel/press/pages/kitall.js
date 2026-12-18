PRESS.register({
  path: '/_spec/components',
  title: '基础组件总览',
  group: '全局与组件',
  signature: 'kit',
  custom: true,
  render: () => `
  <div class="pp-master pp-kit">
    <header class="pp-master-hero">
      <span class="pp-kicker">GLOBAL KIT · K02 / S9 KITALL</span>
      <h1 class="pp-master-title pp-kit-title">基础组件总览</h1>
      <p class="pp-master-lede">七个组件族集中一页，控件本身可直接交互；每族都有独立的下钻板，与 S9 的 K02 基础组件总览对应。</p>
      <div class="pp-master-row">
        <a class="pp-chip" href="#/_spec/forms">K03 表单输入</a>
        <a class="pp-chip" href="#/_spec/pickers">K06 选择器</a>
        <a class="pp-chip" href="#/_spec/layout">K04 表格布局</a>
        <a class="pp-chip" href="#/_spec/display">K07 只读展示</a>
        <a class="pp-chip" href="#/_spec/overlays">K08 弹层反馈</a>
      </div>
    </header>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">01 / 组件板索引</h2><span class="pp-meta">BENTO · 5 QUICK</span></div>
      <div class="pp-bento">
        <a class="pp-tile pp-tile--accent" href="#/_spec/forms">
          <span class="pp-tile-top"><span class="pp-label">K03 / FORMS</span><span class="pp-tile-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M4 5h16v14H4z"/><path d="M8 9h8M8 13h5"/></svg></span></span>
          <span class="pp-name">表单输入</span>
          <span class="pp-meta2">Button · Field · Select · Upload</span>
        </a>
        <a class="pp-tile pp-tile--wide" href="#/_spec/layout">
          <span class="pp-tile-top"><span class="pp-label">K04 / LAYOUT</span><span class="pp-tile-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M4 4h16v16H4zM4 10h16M10 10v10"/></svg></span></span>
          <span class="pp-name">表格 · 布局 · 容器</span>
          <span class="pp-meta2">Table · PageHeader · Bento</span>
          <span class="pp-tile-stat" aria-hidden="true">04</span>
        </a>
        <a class="pp-tile" href="#/_spec/pickers">
          <span class="pp-tile-top"><span class="pp-label">K06 / PICKERS</span><span class="pp-tile-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M5 6h14v12H5z"/><path d="M9 10l3 3 3-3"/></svg></span></span>
          <span class="pp-name">输入补全 · 选择器</span>
          <span class="pp-meta2">Number · Date · Select · LED</span>
        </a>
        <a class="pp-tile" href="#/_spec/display">
          <span class="pp-tile-top"><span class="pp-label">K07 / DISPLAY</span><span class="pp-tile-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M4 6h16v12H4z"/><path d="M8 14h8"/></svg></span></span>
          <span class="pp-name">只读展示</span>
          <span class="pp-meta2">Readout · Badge · Stat</span>
        </a>
        <a class="pp-tile" href="#/_spec/overlays">
          <span class="pp-tile-top"><span class="pp-label">K08 / OVERLAYS</span><span class="pp-tile-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M4 5h16v11H4z"/><path d="M9 20h6"/></svg></span></span>
          <span class="pp-name">弹层 · 反馈 · 图标</span>
          <span class="pp-meta2">Toast · Dialog · Tooltip</span>
        </a>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">02 / 按钮与 Chip</h2><span class="pp-meta">BUTTON · CHIP · CHIPGROUP</span></div>
      <div class="pp-master-card">
        <div class="pp-master-row">
          <button class="pp-btn pp-btn--primary" type="button" data-pp-toast="主操作已触发">主操作</button>
          <button class="pp-btn" type="button" data-pp-toast="次操作已触发">次操作</button>
          <button class="pp-btn pp-btn--ghost" type="button" data-pp-toast="幽灵按钮已触发">幽灵</button>
          <button class="pp-btn pp-btn--sm" type="button" data-pp-toast="小按钮已触发">小按钮</button>
          <button class="pp-btn" type="button" disabled>禁用</button>
        </div>
        <div class="pp-master-row">
          <div class="pp-check-group" role="radiogroup" aria-label="操作证类别">
            <button class="pp-chip" type="button" role="radio" aria-checked="true">A 类</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="false">B 类</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="false">C 类</button>
          </div>
          <button class="pp-chip" type="button" aria-pressed="false">可切换 chip</button>
          <button class="pp-chip" type="button" disabled>禁用 chip</button>
        </div>
        <p class="pp-master-note">主 CTA 一屏只给一个；选中态为钴蓝实底 + 深色内底边；全部按钮都有悬停、按下、焦点与禁用态。</p>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">03 / 选择控件</h2><span class="pp-meta">CHECKBOX · RADIO · SWITCH</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        <article class="pp-master-card">
          <span class="pp-label">CHECKBOX / RADIO</span>
          <div class="pp-check-group" role="group" aria-label="标记">
            <button class="pp-choice" type="button" role="checkbox" aria-checked="true"><span class="pp-choice-box" aria-hidden="true"></span>已选中</button>
            <button class="pp-choice" type="button" role="checkbox" aria-checked="false"><span class="pp-choice-box" aria-hidden="true"></span>未选中</button>
            <button class="pp-choice" type="button" role="checkbox" aria-checked="false" disabled><span class="pp-choice-box" aria-hidden="true"></span>禁用</button>
          </div>
          <div class="pp-check-group" role="radiogroup" aria-label="执照等级">
            <button class="pp-choice" type="button" role="radio" aria-checked="true" data-shape="radio"><span class="pp-choice-box" aria-hidden="true"></span>A 类</button>
            <button class="pp-choice" type="button" role="radio" aria-checked="false" data-shape="radio"><span class="pp-choice-box" aria-hidden="true"></span>B 类</button>
            <button class="pp-choice" type="button" role="radio" aria-checked="false" data-shape="radio"><span class="pp-choice-box" aria-hidden="true"></span>C 类</button>
          </div>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">SWITCH / 立即生效</span>
          <div class="pp-check-group">
            <button class="pp-switch" type="button" role="switch" aria-checked="true" aria-label="RX 接收"><span class="pp-switch-track" aria-hidden="true"><span class="pp-switch-thumb"></span></span>RX ON</button>
            <button class="pp-switch" type="button" role="switch" aria-checked="false" aria-label="TX 发射"><span class="pp-switch-track" aria-hidden="true"><span class="pp-switch-thumb"></span></span>TX OFF</button>
          </div>
          <p class="pp-master-note">复选框表达「待提交」，开关表达「立即生效」；错误态只认 aria-invalid。</p>
        </article>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">04 / 表单与选择器</h2><span class="pp-meta">FIELD · SELECT · TEXTAREA</span></div>
      <div class="pp-master-grid pp-master-grid--3">
        <div class="pp-field">
          <label class="pp-field-label" for="ka-call">呼号 / REQUIRED</label>
          <input class="pp-input" id="ka-call" value="BA4ST" autocomplete="off">
          <span class="pp-field-hint">大写字母与数字</span>
        </div>
        <div class="pp-field">
          <label class="pp-field-label" for="ka-ver">题库版本</label>
          <span class="pp-select-wrap">
            <select class="pp-select-field" id="ka-ver" data-pp-select-toast="题库版本">
              <option>2025 年 10 月版</option>
              <option>2024 年 4 月版</option>
            </select>
          </span>
          <span class="pp-field-hint">原生 select 也可键盘操作</span>
        </div>
        <div class="pp-field">
          <label class="pp-field-label" for="ka-note">值机备注</label>
          <textarea class="pp-textarea" id="ka-note" placeholder="记录通联情况…"></textarea>
        </div>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">05 / 数据与表格</h2><span class="pp-meta">READOUT · TABLE · PROGRESS</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        <article class="pp-master-card">
          <span class="pp-label">S 表读数</span>
          <div class="pp-screen" style="margin-top:0;padding:12px">
            <div class="pp-screen-top"><span class="pp-caption">当前信号</span><span class="pp-caption">PASS LINE S9</span></div>
            <div class="pp-num">S7</div>
          </div>
          <div class="pp-master-row">
            <span class="pp-tag" data-tone="good">GOOD</span>
            <span class="pp-tag" data-tone="quiet">QUIET</span>
            <span class="pp-tag" data-tone="open">OPEN</span>
          </div>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">表格 / 点击行选中</span>
          <table class="pp-table" aria-label="呼号表">
            <thead><tr><th scope="col">呼号</th><th scope="col">波段</th><th scope="col">S 表</th></tr></thead>
            <tbody>
              <tr data-row="1"><td>BA4ST</td><td>20 m</td><td data-num="1">S9</td></tr>
              <tr data-row="1"><td>K3XYZ</td><td>40 m</td><td data-num="1">S7</td></tr>
              <tr data-row="1"><td>JA1ABC</td><td>15 m</td><td data-num="1">S9</td></tr>
            </tbody>
          </table>
        </article>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">06 / 浮层与反馈</h2><span class="pp-meta">DIALOG · TOAST · TOOLTIP</span></div>
      <div class="pp-master-card">
        <div class="pp-master-row">
          <button class="pp-btn pp-btn--primary" type="button" data-pp-dialog-open="ka-dialog">打开 Dialog</button>
          <button class="pp-btn" type="button" data-pp-toast="LOCKED · 14.200 MHz" data-pp-toast-tone="ok">触发 Toast</button>
          <span class="pp-tip">
            <button class="pp-btn pp-btn--ghost pp-btn--sm" type="button">悬停 / 聚焦看气泡</button>
            <span class="pp-tip-bubble" role="tooltip">Tooltip 不替代可见标签，数值另写 aria-label。</span>
          </span>
        </div>
        <p class="pp-master-note">四形态：Dialog / Toast / Tooltip / Popover，进场 180ms、退场 120ms，关闭态不拦截点击。</p>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">07 / 图标与状态口径</h2><span class="pp-meta">ICON SEAT · LAMP · PROGRESS</span></div>
      <div class="pp-master-card">
        <div class="pp-master-row">
          <span class="pp-icon-seat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/><path d="M4 12h2M18 12h2M12 4v2M12 18v2"/></svg></span>
          <span class="pp-icon-seat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12M14.5 14.5L20 20"/></svg></span>
          <span class="pp-icon-seat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M12 3l9 18H3z"/><path d="M12 10v5M12 18v1"/></svg></span>
          <span class="pp-lamp" style="--lamp:var(--mint)"></span><span class="pp-label">RX</span>
          <span class="pp-lamp" style="--lamp:var(--verm)"></span><span class="pp-label">TX</span>
          <span class="pp-lamp" style="--lamp:var(--amber)" data-blink="1"></span><span class="pp-label">WARN</span>
          <span class="pp-lab-xp" style="max-width:180px"><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
        </div>
        <p class="pp-master-note">图标统一 24×24 网格 / 18px 本体，座位 30px + 2px 朱红套印；灯旁必有文字。</p>
      </div>
    </section>
  </div>

  <div class="pp-dialog-layer" id="ka-dialog" hidden>
    <div class="pp-dialog" role="dialog" aria-modal="true" aria-labelledby="ka-dialog-title">
      <div class="pp-dialog-head">
        <h3 class="pp-dialog-title" id="ka-dialog-title">确认交卷？</h3>
        <button class="pp-ico-btn" type="button" data-pp-dialog-close aria-label="关闭弹层">✕</button>
      </div>
      <p class="pp-dialog-body">还有 12 题未作答，交卷后不可返回。Esc / 遮罩 / 关闭按钮同源收起。</p>
      <div class="pp-dialog-foot">
        <button class="pp-btn pp-btn--ghost" type="button" data-pp-dialog-close>取消</button>
        <button class="pp-btn pp-btn--primary" type="button" data-pp-dialog-close data-pp-toast="已确认交卷" data-pp-toast-tone="ok">确认交卷</button>
      </div>
    </div>
  </div>`
});
