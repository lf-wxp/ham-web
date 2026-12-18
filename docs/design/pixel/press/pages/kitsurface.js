PRESS.register({
  path: '/_spec/overlays',
  title: '弹层 · 反馈 · 图标',
  group: '全局与组件',
  signature: 'kit',
  custom: true,
  render: () => `
  <div class="pp-master pp-kit">
    <header class="pp-master-hero">
      <span class="pp-kicker">GLOBAL KIT · K08 / S9 KITSURFACE</span>
      <h1 class="pp-master-title pp-kit-title">弹层 · 反馈 · 图标</h1>
      <p class="pp-master-lede">补齐 Dialog / Toast / Tooltip / Popover / Alert / Copy / Breadcrumb / Wizard / ContextMenu 与统一图标口径，与 S9 的 K08 弹层反馈板对应。</p>
      <div class="pp-master-row">
        <span class="pp-tag">KIT / OVERLAY</span>
        <span class="pp-tag">24 网格 · 18 本体</span>
      </div>
    </header>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">01 / Toast 三态</h2><span class="pp-meta">SUCCESS · INFO · ERROR</span></div>
      <div class="pp-master-card">
        <div class="pp-master-row">
          <span class="pp-toast" data-tone="ok"><i class="pp-lamp" style="--lamp:var(--mint)"></i><span>LOCKED · 14.200 MHz · 信号清晰</span></span>
          <span class="pp-toast"><i class="pp-lamp" style="--lamp:var(--cobalt)"></i><span>SCANNING · 正在检索 197 条路由</span></span>
          <span class="pp-toast" data-tone="error"><i class="pp-lamp" style="--lamp:var(--verm)"></i><span>QRM · 题库加载失败，请重试</span></span>
        </div>
        <div class="pp-master-row">
          <button class="pp-btn pp-btn--sm" type="button" data-pp-toast="INFO · 本条由设计板演示触发">触发一条 Toast</button>
          <button class="pp-btn pp-btn--sm" type="button" data-pp-toast="ERROR · 题库加载失败，请重试" data-pp-toast-tone="error">触发 Error Toast</button>
          <span class="pp-master-note">同类同文案合并；灯 + 文字双通道；退场读 token，关闭态不拦截点击</span>
        </div>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">02 / Dialog 家族</h2><span class="pp-meta">CONFIRM TONE · PORTAL</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        <article class="pp-master-card">
          <b>Dialog</b>
          <p>2px 外框 + 4px 内框 + 4px 硬投影；焦点先给弹层，Esc / 遮罩 / 关闭按钮同源收起。</p>
          <div class="pp-master-row">
            <button class="pp-btn pp-btn--primary" type="button" data-pp-dialog-open="ks-dialog">打开 Dialog</button>
            <button class="pp-btn" type="button" data-pp-dialog-open="ks-danger">打开 Danger Dialog</button>
          </div>
        </article>
        <article class="pp-master-card">
          <b>Toast / Tooltip</b>
          <p>Toast 灯色 + 文字双通道；Tooltip 不替代可见标签，数值另写 aria-label；Popover 挂 body 避裁切。</p>
          <div class="pp-master-row">
            <span class="pp-tip">
              <button class="pp-btn pp-btn--sm" type="button">悬停 / 聚焦看 Tooltip</button>
              <span class="pp-tip-bubble" role="tooltip">Tooltip · 无入场延迟，退场 120ms steps()</span>
            </span>
            <details class="pp-pop">
              <summary class="pp-btn pp-btn--sm">打开 Popover</summary>
              <div class="pp-pop-panel">
                <span class="pp-label">OPTION GROUP · 行高 32</span>
                <div class="pp-context-menu" role="menu" aria-label="排序方式">
                  <button class="pp-context-item" type="button" role="menuitem" data-pp-toast="已选择 · 按题号 ↑">按题号 ↑</button>
                  <button class="pp-context-item" type="button" role="menuitem" data-pp-toast="已选择 · 按正确率 ↓">按正确率 ↓</button>
                  <button class="pp-context-item" type="button" role="menuitem" disabled>已禁用选项</button>
                </div>
              </div>
            </details>
          </div>
        </article>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">03 / 图标与纹章</h2><span class="pp-meta">ICON SEAT · 24 GRID</span></div>
      <div class="pp-master-card">
        <div class="pp-master-row" style="gap:14px">
          <span class="pp-icon-seat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/><path d="M4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M17.7 6.3l-1.4 1.4M7.7 16.3l-1.4 1.4"/></svg></span>
          <span class="pp-icon-seat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12M14.5 14.5L20 20"/></svg></span>
          <span class="pp-icon-seat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></span>
          <span class="pp-icon-seat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z"/></svg></span>
          <span class="pp-icon-seat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M4 5h16v14H4zM4 12h16"/></svg></span>
          <span class="pp-icon-seat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19M4 12l5 5L20 6"/></svg></span>
          <span class="pp-icon-seat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M12 3l9 18H3z"/><path d="M12 10v5M12 18v1"/></svg></span>
          <span class="pp-icon-seat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg></span>
        </div>
        <p class="pp-master-note">图标本体 18×18，单色正墨；30×30 图标座 = 2px 墨框 + 2px 硬投影 + 2px 朱红套印副本；装饰副本 aria-hidden。图标按钮必填 aria-label，同一屏图标座 ≤5 个（Bento + 区段标记）。</p>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">04 / 常用反馈组件</h2><span class="pp-meta">ALERT · COPY · WIZARD · MENU</span></div>
      <div class="pp-master-card">
        <div class="pp-master-grid pp-master-grid--2">
          <div class="pp-field">
            <span class="pp-label">ALERT</span>
            <div class="pp-alert" data-tone="info"><i class="pp-lamp" style="--lamp:var(--cobalt)"></i><span>信息提示：数据已在本机保存</span></div>
            <div class="pp-alert" data-tone="ok"><i class="pp-lamp" style="--lamp:var(--mint)"></i><span>成功提示：已复制到剪贴板</span></div>
            <div class="pp-alert" data-tone="warn"><i class="pp-lamp" style="--lamp:var(--amber)"></i><span>提醒：仍有 12 题未作答</span></div>
            <div class="pp-alert" data-tone="bad"><i class="pp-lamp" style="--lamp:var(--verm)"></i><span>错误：题库加载失败，请重试</span></div>
          </div>
          <div class="pp-field">
            <span class="pp-label">COPY / BREADCRUMB / WIZARD</span>
            <div class="pp-master-row">
              <button class="pp-btn pp-btn--sm" type="button" data-pp-toast="已复制 · BA4ST" data-pp-toast-tone="ok">复制呼号</button>
              <button class="pp-btn pp-btn--sm" type="button" data-pp-toast="已复制 · 14.200 MHz" data-pp-toast-tone="ok">复制频率</button>
            </div>
            <div class="pp-breadcrumb" aria-label="面包屑">
              <a href="#/">首页</a><span>/</span><a href="#/practice">练题</a><span>/</span><span>第 24 题</span>
            </div>
            <div class="pp-wizard" aria-label="计算器四步向导">
              <span class="pp-wizard-step">01 选波段</span>
              <span class="pp-wizard-step" data-on="1">02 设参数</span>
              <span class="pp-wizard-step">03 看结果</span>
              <span class="pp-wizard-step">04 导出</span>
            </div>
            <div class="pp-context-menu" role="menu" aria-label="题目更多操作">
              <button class="pp-context-item" type="button" role="menuitem" data-pp-toast="已加入错题本">加入错题本</button>
              <button class="pp-context-item" type="button" role="menuitem" data-pp-toast="已标记为掌握">标记已掌握</button>
              <button class="pp-context-item" type="button" role="menuitem" disabled>删除（禁用）</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">05 / 状态覆盖</h2><span class="pp-meta">8 STATES</span></div>
      <div class="pp-master-card">
        <div class="pp-master-row">
          <button class="pp-chip" type="button" aria-pressed="false">HOVER</button>
          <button class="pp-chip" type="button" aria-pressed="true">SELECTED</button>
          <button class="pp-chip" type="button" disabled>DISABLED</button>
          <button class="pp-chip" type="button" aria-busy="true" data-pp-toast="LOADING · 保持 aria-busy">LOADING</button>
          <button class="pp-chip" type="button" data-pp-toast="ERROR · 请重试" data-pp-toast-tone="error">ERROR</button>
          <button class="pp-chip" type="button" data-pp-toast="SUCCESS · 已保存" data-pp-toast-tone="ok">SUCCESS</button>
        </div>
        <p class="pp-master-note">八个状态由真实属性驱动（aria-pressed / disabled / aria-busy / error），悬停、按下与焦点直接体验。</p>
      </div>
    </section>
  </div>

  <div class="pp-dialog-layer" id="ks-dialog" hidden>
    <div class="pp-dialog" role="dialog" aria-modal="true" aria-labelledby="ks-dialog-title">
      <div class="pp-dialog-head">
        <h3 class="pp-dialog-title" id="ks-dialog-title">DialogTitle · 确认交卷？</h3>
        <button class="pp-ico-btn" type="button" data-pp-dialog-close aria-label="关闭弹层">✕</button>
      </div>
      <p class="pp-dialog-body">DialogBody · 面板挂 body；关闭态保留退场语义；退场期连点保护。</p>
      <div class="pp-dialog-foot">
        <button class="pp-btn pp-btn--ghost" type="button" data-pp-dialog-close>取消</button>
        <button class="pp-btn pp-btn--primary" type="button" data-pp-dialog-close data-pp-toast="已确认交卷" data-pp-toast-tone="ok">确认交卷</button>
      </div>
    </div>
  </div>

  <div class="pp-dialog-layer" id="ks-danger" hidden>
    <div class="pp-dialog" data-tone="danger" role="dialog" aria-modal="true" aria-labelledby="ks-danger-title">
      <div class="pp-dialog-head">
        <h3 class="pp-dialog-title" id="ks-danger-title">ConfirmTone · danger</h3>
        <button class="pp-ico-btn" type="button" data-pp-dialog-close aria-label="关闭弹层">✕</button>
      </div>
      <p class="pp-dialog-body">ConfirmTone 决定执行按钮颜色：危险动作使用朱红描边与文字。</p>
      <div class="pp-dialog-foot">
        <button class="pp-btn pp-btn--ghost" type="button" data-pp-dialog-close>取消</button>
        <button class="pp-btn pp-btn--error" type="button" data-pp-dialog-close data-pp-toast="已清空记录" data-pp-toast-tone="error">清空记录</button>
      </div>
    </div>
  </div>`
});
