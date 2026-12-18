PRESS.register({
  path: '/_spec/shell',
  title: '⌘K 调谐台 · 设置弹层',
  group: '全局与组件',
  signature: 'kit',
  custom: true,
  render: () => `
  <div class="pp-master pp-kit">
    <header class="pp-master-hero">
      <span class="pp-kicker">GLOBAL KIT · K01 / S9 COMMAND</span>
      <h1 class="pp-master-title pp-kit-title">⌘K 调谐台 · 设置弹层</h1>
      <p class="pp-master-lede">两个 Portal 打开态：⌘K 调谐台只按页名 / 路由跳转，设置弹层收拢主题、网格、动效与视口；与 S9 的 K01 组件板对应。</p>
      <div class="pp-master-row">
        <button class="pp-btn pp-btn--primary" type="button" data-page-act="palette">打开 ⌘K 调谐台</button>
        <button class="pp-btn" type="button" data-page-act="search">打开全站搜索 /</button>
        <button class="pp-btn pp-btn--ghost" type="button" data-page-act="settings">打开显示设置</button>
      </div>
    </header>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">01 / 两个 Portal</h2><span class="pp-meta">PALETTE · SETTINGS</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        <article class="pp-panel pp-panel--inner">
          <div class="pp-inner">
            <div class="pp-head">
              <h2 class="pp-title">PORTAL A · ⌘K 调谐台</h2>
              <span class="pp-meta">source=routes</span>
            </div>
            <div class="pp-field" style="margin-top:12px">
              <label class="pp-field-label" for="k01-palette-q">搜索页面 / 路由 / 分组</label>
              <input class="pp-input" id="k01-palette-q" placeholder="输入页面名或路由…" autocomplete="off">
            </div>
            <div class="pp-rows">
              <a class="pp-task" href="#/practice"><span class="pp-task-state">02</span><b>练习</b><span class="pp-task-meta">/practice</span><span class="pp-arrow">›</span></a>
              <a class="pp-task" href="#/exam"><span class="pp-task-state">03</span><b>模拟考试</b><span class="pp-task-meta">/exam</span><span class="pp-arrow">›</span></a>
              <a class="pp-task" href="#/glossary"><span class="pp-task-state">43</span><b>术语表</b><span class="pp-task-meta">/glossary</span><span class="pp-arrow">›</span></a>
              <a class="pp-task" href="#/tools"><span class="pp-task-state">10</span><b>小工具</b><span class="pp-task-meta">/tools</span><span class="pp-arrow">›</span></a>
            </div>
            <p class="pp-note">↑↓ 移动游标 · Enter 锁定跳转 · Esc 归还焦点；扫描线只在等待时出现，命中用钴蓝左轨标出。</p>
          </div>
        </article>

        <article class="pp-panel pp-panel--inner">
          <div class="pp-inner">
            <div class="pp-head">
              <h2 class="pp-title">PORTAL B · 设置弹层</h2>
              <span class="pp-meta">DISPLAY · 420PX</span>
            </div>
            <div class="pp-field" style="margin-top:12px">
              <label class="pp-field-label" for="k01-scheme">配色方案</label>
              <span class="pp-select-wrap">
                <select class="pp-select-field" id="k01-scheme" data-pp-select-toast="配色方案">
                  <option>经典像素</option>
                  <option>森林</option>
                  <option>海洋</option>
                  <option>晚霞</option>
                  <option>石墨</option>
                </select>
              </span>
            </div>
            <div class="pp-check-group" style="margin-top:12px">
              <button class="pp-switch" type="button" role="switch" aria-checked="true" aria-label="8px 网格纸"><span class="pp-switch-track" aria-hidden="true"><span class="pp-switch-thumb"></span></span>8px 网格纸</button>
              <button class="pp-switch" type="button" role="switch" aria-checked="false" aria-label="逐帧动效"><span class="pp-switch-track" aria-hidden="true"><span class="pp-switch-thumb"></span></span>逐帧动效</button>
            </div>
            <div class="pp-lab-field" style="margin-top:12px">
              <span class="pp-lab-field-head"><span class="pp-label">视口宽度</span><span class="pp-lab-value" id="k01-view-out">1280 PX</span></span>
              <input class="pp-lab-range" type="range" min="320" max="1600" step="10" value="1280" aria-label="视口宽度" data-pp-range-out="k01-view-out" data-pp-unit=" PX">
            </div>
            <div class="pp-master-row" style="margin-top:12px">
              <button class="pp-btn pp-btn--sm" type="button" data-pp-click="theme" data-pp-click-toast="主题已切换">切换明暗主题</button>
              <button class="pp-btn pp-btn--sm" type="button" data-page-act="settings">打开真实设置</button>
            </div>
          </div>
        </article>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">02 / 搜索分工与键盘</h2><span class="pp-meta">ROUTES · CONTENT</span></div>
      <div class="pp-master-card">
        <table class="pp-table" aria-label="搜索入口与快捷键">
          <thead>
            <tr><th scope="col">入口</th><th scope="col">服务对象</th><th scope="col">搜什么</th><th scope="col">上限 / 排序</th></tr>
          </thead>
          <tbody>
            <tr><td>⌘K 调谐台</td><td>键盘用户</td><td>按页名 / 路由 / 白话别名跳页面</td><td data-num="1">197 条</td></tr>
            <tr><td>/ 站内搜索</td><td>全部用户</td><td>内容 + 页面：术语 / 电码 / 公式频段 / 题库法规</td><td data-num="1">30 条</td></tr>
            <tr><td>目录面板搜索框</td><td>触屏用户</td><td>过滤侧栏目录的页名 / 路由</td><td data-num="1">197 条</td></tr>
            <tr><td>VIEWPORT 快捷键 M</td><td>评审用户</td><td>进入 / 退出当前页视口预览</td><td data-num="1">320–1600</td></tr>
          </tbody>
        </table>
        <p class="pp-master-note">搜索只做过滤与跳转，不在设计板里发请求；Esc 收束最上层弹层，关闭后焦点归还触发按钮。</p>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">03 / Portal 状态</h2><span class="pp-meta">SCANNING → LOCKED → CLOSED</span></div>
      <div class="pp-master-grid pp-master-grid--3">
        <article class="pp-master-card"><span class="pp-label">SCANNING</span><b>输入即过滤</b><p>0 延迟过滤；命中按页名 → 路由 → 分组三档排序，结果行逐行出现。</p></article>
        <article class="pp-master-card"><span class="pp-label">LOCKED</span><b>钴蓝左轨游标</b><p>选中行换洗底并带 4px 钴蓝左轨；Enter 跳转后焦点归还来源按钮。</p></article>
        <article class="pp-master-card"><span class="pp-label">NO SIGNAL</span><b>空态给出口</b><p>无结果时显示等宽空态与清空关键词引导，不把面板留白。</p></article>
      </div>
    </section>
  </div>`
});
