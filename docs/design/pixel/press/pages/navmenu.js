PRESS.register({
  path: '/_spec/navigation',
  title: '侧边导航 · 悬浮入口',
  group: '全局与组件',
  signature: 'kit',
  custom: true,
  render: () => `
  <div class="pp-master pp-kit">
    <header class="pp-master-hero">
      <span class="pp-kicker">GLOBAL KIT · K05 / S9 NAVMENU</span>
      <h1 class="pp-master-title pp-kit-title">侧边导航 · 悬浮入口</h1>
      <p class="pp-master-lede">工具目录与分类浏览共用一套组件：桌面是侧栏与目录行，窄屏收进悬浮按钮与抽屉；支持搜索过滤、分组折叠与动态选中，与 S9 的 K05 导航板对应。</p>
      <span class="pp-tag">768 · 互斥</span>
    </header>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">01 / 视口档与互斥</h2><span class="pp-meta">DESKTOP ≥768 / MOBILE</span></div>
      <div class="pp-master-card">
        <div class="pp-master-row">
          <div class="pp-check-group" role="radiogroup" aria-label="视口档">
            <button class="pp-chip" type="button" role="radio" aria-checked="true" data-pp-set="#k05-zones" data-pp-attr="data-vp" data-pp-value="all">并列展示</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="false" data-pp-set="#k05-zones" data-pp-attr="data-vp" data-pp-value="desktop">≥768 桌面侧栏</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="false" data-pp-set="#k05-zones" data-pp-attr="data-vp" data-pp-value="mobile">窄屏悬浮入口</button>
          </div>
          <span class="pp-master-note">768 是外壳断点：桌面侧栏与悬浮入口二选一，窄屏不叠第二份菜单</span>
        </div>
      </div>
    </section>

    <section class="pp-master-section pp-kit-zones" id="k05-zones" data-vp="all">
      <div class="pp-zone-desktop">
        <div class="pp-master-head"><h2 class="pp-title">02 / 桌面侧栏与目录</h2><span class="pp-meta">DIRECTORY · SEARCH · COLLAPSE</span></div>
        <div class="pp-master-grid pp-master-grid--2">
          <div class="pp-dir" data-pp-filter-root>
            <div class="pp-dir-head"><span class="pp-title">工具目录 / TOOL INDEX</span><span class="pp-label">80+ 计算器</span></div>
            <input class="pp-dir-search" type="search" placeholder="过滤工具目录…" aria-label="过滤工具目录" data-pp-filter>
            <div class="pp-dir-body" role="listbox" aria-label="工具目录">
              <details class="pp-dir-group" open>
                <summary class="pp-dir-summary">频率与波长 <span class="pp-label" style="margin-left:auto">3</span></summary>
                <button class="pp-dir-item" type="button" role="option" aria-selected="true" data-pp-filter-item>天线长度 <span class="pp-label" style="margin-left:auto">12</span></button>
                <button class="pp-dir-item" type="button" role="option" aria-selected="false" data-pp-filter-item>波长换算 <span class="pp-label" style="margin-left:auto">8</span></button>
                <button class="pp-dir-item" type="button" role="option" aria-selected="false" data-pp-filter-item>频段划分 <span class="pp-label" style="margin-left:auto">16</span></button>
              </details>
              <details class="pp-dir-group">
                <summary class="pp-dir-summary">电路与测量 <span class="pp-label" style="margin-left:auto">3</span></summary>
                <button class="pp-dir-item" type="button" role="option" aria-selected="false" data-pp-filter-item>欧姆定律 <span class="pp-label" style="margin-left:auto">9</span></button>
                <button class="pp-dir-item" type="button" role="option" aria-selected="false" data-pp-filter-item>驻波换算 <span class="pp-label" style="margin-left:auto">6</span></button>
                <button class="pp-dir-item" type="button" role="option" aria-selected="false" data-pp-filter-item>馈线损耗 <span class="pp-label" style="margin-left:auto">7</span></button>
              </details>
              <details class="pp-dir-group">
                <summary class="pp-dir-summary">传播与链路 <span class="pp-label" style="margin-left:auto">3</span></summary>
                <button class="pp-dir-item" type="button" role="option" aria-selected="false" data-pp-filter-item>链路预算 <span class="pp-label" style="margin-left:auto">5</span></button>
                <button class="pp-dir-item" type="button" role="option" aria-selected="false" data-pp-filter-item>MUF 估算 <span class="pp-label" style="margin-left:auto">4</span></button>
                <button class="pp-dir-item" type="button" role="option" aria-selected="false" data-pp-filter-item>噪声底 <span class="pp-label" style="margin-left:auto">3</span></button>
              </details>
            </div>
            <div class="pp-dir-foot">StickyPanel · 悬停换洗底 + 钴蓝左轨 · 落点高亮</div>
          </div>

          <div class="pp-dir" data-pp-filter-root>
            <div class="pp-dir-head"><span class="pp-title">分类浏览 / CATEGORY</span><span class="pp-label">按题库集合</span></div>
            <input class="pp-dir-search" type="search" placeholder="过滤分类…" aria-label="过滤分类目录" data-pp-filter>
            <div class="pp-dir-body" role="listbox" aria-label="分类目录">
              <details class="pp-dir-group" open>
                <summary class="pp-dir-summary">法规与操作 <span class="pp-label" style="margin-left:auto">3</span></summary>
                <button class="pp-dir-item" type="button" role="option" aria-selected="true" data-pp-filter-item>频率划分 <span class="pp-label" style="margin-left:auto">128</span></button>
                <button class="pp-dir-item" type="button" role="option" aria-selected="false" data-pp-filter-item>执照等级 <span class="pp-label" style="margin-left:auto">64</span></button>
                <button class="pp-dir-item" type="button" role="option" aria-selected="false" data-pp-filter-item>操作规范 <span class="pp-label" style="margin-left:auto">96</span></button>
              </details>
              <details class="pp-dir-group">
                <summary class="pp-dir-summary">设备与天线 <span class="pp-label" style="margin-left:auto">2</span></summary>
                <button class="pp-dir-item" type="button" role="option" aria-selected="false" data-pp-filter-item>收发信机 <span class="pp-label" style="margin-left:auto">84</span></button>
                <button class="pp-dir-item" type="button" role="option" aria-selected="false" data-pp-filter-item>馈线与天线 <span class="pp-label" style="margin-left:auto">72</span></button>
              </details>
              <details class="pp-dir-group">
                <summary class="pp-dir-summary">传播与模式 <span class="pp-label" style="margin-left:auto">2</span></summary>
                <button class="pp-dir-item" type="button" role="option" aria-selected="false" data-pp-filter-item>电离层 <span class="pp-label" style="margin-left:auto">48</span></button>
                <button class="pp-dir-item" type="button" role="option" aria-selected="false" data-pp-filter-item>数字模式 <span class="pp-label" style="margin-left:auto">36</span></button>
              </details>
            </div>
            <div class="pp-dir-foot">分类树 · 子类挂在当前目录下 · 同一份选中态</div>
          </div>
        </div>
      </div>

      <div class="pp-zone-mobile" style="margin-top:24px">
        <div class="pp-master-head"><h2 class="pp-title">04 / 窄屏悬浮入口</h2><span class="pp-meta">FAB → DRAWER</span></div>
        <div class="pp-master-row" style="align-items:flex-start">
          <div class="pp-kit-phone">
            <div class="pp-master-row" style="justify-content:space-between">
              <span class="pp-label">RX·9 / 分类浏览</span><span class="pp-label">390 × 844</span>
            </div>
            <div class="pp-kit-phone-screen">
              <b class="pp-title">题库分类</b>
              <div class="pp-master-row">
                <span class="pp-label">当前</span>
                <button class="pp-chip" type="button" role="radio" aria-checked="true">频率划分</button>
              </div>
              <div class="pp-rows">
                <div class="pp-task"><span class="pp-task-state">120</span><b>业余业务频段内的发射权限</b></div>
                <div class="pp-task"><span class="pp-task-state">124</span><b>SSB 信号占用带宽</b></div>
                <div class="pp-task"><span class="pp-task-state">128</span><b>同轴电缆损耗与频率关系</b></div>
              </div>
            </div>
            <div class="pp-kit-dock">
              <span data-on="1">首页</span><span>练题</span><span>复习</span><span>我的</span>
            </div>
            <button class="pp-kit-fab" type="button" data-pp-dialog-open="k05-drawer" aria-label="打开分类抽屉">+</button>
          </div>
          <div class="pp-master-grid pp-master-grid--3" style="flex:1;min-width:240px">
            <article class="pp-master-card"><span class="pp-label">收起态</span><b>40px 方形 FAB</b><p>抬到 dock 之上 16px · 默认右下 16 / 底 96 含安全区；按住可拖动，位移超过 6px 视为拖动不打开。</p></article>
            <article class="pp-master-card"><span class="pp-label">展开态</span><b>右侧抽屉</b><p>遮罩 120ms 淡入 · 抽屉 180ms 推入 · 行式列表与子类缩进挂在被选中的主类下。</p></article>
            <article class="pp-master-card"><span class="pp-label">收起与焦点</span><b>Esc / 遮罩 / 关闭</b><p>点叶子项自动收起；焦点与滚动锁与 Dialog 共用一套实现。点 FAB 试试打开抽屉。</p></article>
          </div>
        </div>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">03 / 目录项 8 态矩阵</h2><span class="pp-meta">DEFAULT → FLASH</span></div>
      <div class="pp-master-card">
        <div class="pp-kit-grid-4">
          <div class="pp-master-card"><span class="pp-label">DEFAULT</span><button class="pp-dir-item" type="button" role="option" aria-selected="false" style="padding-left:8px">频率划分 <span class="pp-label" style="margin-left:auto">128</span></button></div>
          <div class="pp-master-card"><span class="pp-label">HOVER / FOCUS</span><button class="pp-dir-item" type="button" role="option" aria-selected="false" style="padding-left:8px">悬停或聚焦 <span class="pp-label" style="margin-left:auto">128</span></button></div>
          <div class="pp-master-card"><span class="pp-label">ACTIVE</span><button class="pp-dir-item" type="button" role="option" aria-selected="true" style="padding-left:8px">频率划分 <span class="pp-label" style="margin-left:auto">128</span></button></div>
          <div class="pp-master-card"><span class="pp-label">EXPANDED</span><details class="pp-dir-group" open><summary class="pp-dir-summary">频率划分 <span class="pp-label" style="margin-left:auto">3</span></summary><button class="pp-dir-item" type="button" role="option" aria-selected="false" style="padding-left:22px">子类项</button></details></div>
          <div class="pp-master-card"><span class="pp-label">SUB ITEM</span><button class="pp-dir-item" type="button" role="option" aria-selected="true" style="padding-left:22px">└ 子类项 <span class="pp-label" style="margin-left:auto">64</span></button></div>
          <div class="pp-master-card"><span class="pp-label">DISABLED</span><button class="pp-dir-item" type="button" role="option" aria-selected="false" disabled style="padding-left:8px;opacity:.45">频率划分</button></div>
          <div class="pp-master-card"><span class="pp-label">FLASH</span><button class="pp-dir-item" type="button" role="option" aria-selected="false" style="padding-left:8px;box-shadow:inset 3px 0 0 var(--verm)">频率划分</button></div>
          <div class="pp-master-card"><span class="pp-label">COUNT</span><button class="pp-dir-item" type="button" role="option" aria-selected="false" style="padding-left:8px">计数用等宽数字 <span class="pp-label" style="margin-left:auto">128</span></button></div>
        </div>
        <p class="pp-master-note">HOVER 洗底 + 钴蓝左轨；FOCUS 2px 断开虚线；ACTIVE 洗底 + 钴蓝左条 + 钴蓝文字；EXPANDED 展开子列表；DISABLED 不响应；FLASH 只描边不位移。</p>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">05 / 层级与断点</h2><span class="pp-meta">Z-INDEX · 同一底边一层固定层</span></div>
      <div class="pp-master-card">
        <table class="pp-table" aria-label="层级与断点">
          <thead><tr><th scope="col">层</th><th scope="col">z</th><th scope="col">出现条件</th><th scope="col">让位 / 互斥</th></tr></thead>
          <tbody>
            <tr><td>底部 dock</td><td data-num="1">55</td><td>窄屏且不在练习 / 考试页</td><td>与练习底栏互斥</td></tr>
            <tr><td>悬浮 FAB</td><td data-num="1">56</td><td>窄屏且带分类 / 目录的页面</td><td>抬到 dock 之上 16px</td></tr>
            <tr><td>抽屉 Sheet</td><td data-num="1">60</td><td>FAB 展开时</td><td>压过 dock 与 FAB</td></tr>
            <tr><td>模态 Dialog</td><td data-num="1">70</td><td>弹层打开时</td><td>必须压过 dock</td></tr>
            <tr><td>气泡 / Toast</td><td data-num="1">80</td><td>反馈时</td><td>必须压过模态</td></tr>
          </tbody>
        </table>
        <p class="pp-master-note">768 是外壳断点：窄屏显示 dock 与页内菜单按钮，≥768 顶栏导航接管、按钮与抽屉一起退场。</p>
      </div>
    </section>

    <div class="pp-master-row">
      <a class="pp-btn pp-btn--sm" href="#/_spec/overlays">K08 弹层 · 反馈 · 图标 →</a>
    </div>
  </div>

  <div class="pp-dialog-layer" id="k05-drawer" hidden>
    <div class="pp-dialog" role="dialog" aria-modal="true" aria-labelledby="k05-drawer-title">
      <div class="pp-dialog-head">
        <h3 class="pp-dialog-title" id="k05-drawer-title">分类抽屉</h3>
        <button class="pp-ico-btn" type="button" data-pp-dialog-close aria-label="关闭抽屉">✕</button>
      </div>
      <div class="pp-dir-body" role="listbox" aria-label="分类抽屉">
        <button class="pp-dir-item" type="button" role="option" aria-selected="true" style="padding-left:8px">法规与操作 <span class="pp-label" style="margin-left:auto">3</span></button>
        <button class="pp-dir-item" type="button" role="option" aria-selected="false" style="padding-left:22px">频率划分</button>
        <button class="pp-dir-item" type="button" role="option" aria-selected="false" style="padding-left:22px">执照等级</button>
        <button class="pp-dir-item" type="button" role="option" aria-selected="false" style="padding-left:8px">设备与天线 <span class="pp-label" style="margin-left:auto">2</span></button>
        <button class="pp-dir-item" type="button" role="option" aria-selected="false" style="padding-left:8px">传播与模式 <span class="pp-label" style="margin-left:auto">2</span></button>
      </div>
      <div class="pp-dialog-foot">
        <button class="pp-btn pp-btn--ghost" type="button" data-pp-dialog-close>关闭</button>
        <button class="pp-btn pp-btn--primary" type="button" data-pp-dialog-close data-pp-toast="已选择 · 频率划分" data-pp-toast-tone="ok">选择并收起</button>
      </div>
    </div>
  </div>`
});
