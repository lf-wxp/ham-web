PRESS.register({
  path: '/_spec/layout',
  title: '表格 · 布局 · 容器',
  group: '全局与组件',
  signature: 'kit',
  custom: true,
  render: () => `
  <div class="pp-master pp-kit">
    <header class="pp-master-hero">
      <span class="pp-kicker">GLOBAL KIT · K04 / S9 KITLAYOUT</span>
      <h1 class="pp-master-title pp-kit-title">表格 · 布局 · 容器</h1>
      <p class="pp-master-lede">数据容器与页面骨架：宽度、断点、吸顶与间距各只有一个来源；表格可排序、可切密度、可点行选中，与 S9 的 K04 布局板对应。</p>
      <div class="pp-master-row">
        <span class="pp-tag">--PAGE-MAX · 1200</span>
        <span class="pp-tag">2PX INK · 0 RADIUS</span>
      </div>
    </header>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">01 / 数据表格</h2><span class="pp-meta">SORT · SELECT · DENSITY · PAGER</span></div>
      <div class="pp-master-card">
        <div class="pp-master-row">
          <span class="pp-label" style="min-width:60px">密度</span>
          <div class="pp-check-group" role="radiogroup" aria-label="表格密度">
            <button class="pp-chip" type="button" role="radio" aria-checked="false" data-pp-set="#kit-table" data-pp-attr="data-density" data-pp-value="compact">紧凑</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="true" data-pp-set="#kit-table" data-pp-attr="data-density" data-pp-value="default">默认</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="false" data-pp-set="#kit-table" data-pp-attr="data-density" data-pp-value="loose">宽松</button>
          </div>
          <span class="pp-master-note">点表头切升降序 · 点行切选中 · 数值列右对齐等宽</span>
        </div>
        <table class="pp-table" id="kit-table" aria-label="通联记录">
          <thead>
            <tr>
              <th scope="col" data-sort aria-sort="none">呼号 / CALL</th>
              <th scope="col" data-sort aria-sort="none">波段 / BAND</th>
              <th scope="col" data-sort aria-sort="descending">S 表</th>
              <th scope="col" data-sort aria-sort="none">时间 / UTC</th>
            </tr>
          </thead>
          <tbody>
            <tr data-row="1" data-selected="1" aria-selected="true"><td>BA4ST</td><td>20 m / 14.200</td><td data-num="1">S9</td><td data-num="1">08:42</td></tr>
            <tr data-row="1" aria-selected="false"><td>K3XYZ</td><td>40 m / 7.050</td><td data-num="1">S7</td><td data-num="1">08:39</td></tr>
            <tr data-row="1" aria-selected="false"><td>JA1ABC</td><td>15 m / 21.200</td><td data-num="1">S9</td><td data-num="1">08:31</td></tr>
            <tr data-row="1" aria-selected="false"><td>DL9HQ</td><td>80 m / 3.750</td><td data-num="1">S5</td><td data-num="1">08:24</td></tr>
            <tr data-row="1" aria-selected="false"><td>VR2ZQ</td><td>10 m / 28.400</td><td data-num="1">S3</td><td data-num="1">08:17</td></tr>
          </tbody>
        </table>
        <div class="pp-master-row" style="justify-content:space-between">
          <span class="pp-label">共 186 条 · 每页 6 条 · 行按主键键控</span>
          <div class="pp-check-group" role="group" aria-label="分页">
            <button class="pp-chip" type="button" disabled>‹ 上一页</button>
            <button class="pp-chip" type="button" aria-pressed="true">1</button>
            <button class="pp-chip" type="button" aria-pressed="false">2</button>
            <button class="pp-chip" type="button" aria-pressed="false">3</button>
            <button class="pp-chip" type="button" aria-pressed="false">下一页 ›</button>
          </div>
        </div>
        <div class="pp-empty-block" style="margin-top:10px">NO SIGNAL · 没有匹配的记录 · 调整筛选后重试</div>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">02 / 页面骨架</h2><span class="pp-meta">PAGEHEADER · PAGECONTAINER · PANEL</span></div>
      <div class="pp-master-card">
        <div class="pp-window pp-kit-skel" id="kit-skel" data-bp="1024">
          <div class="pp-inner">
            <div class="pp-master-row">
              <span class="pp-label" style="min-width:60px">视口档</span>
              <div class="pp-check-group" role="radiogroup" aria-label="视口档">
                <button class="pp-chip" type="button" role="radio" aria-checked="false" data-pp-set="#kit-skel" data-pp-attr="data-bp" data-pp-value="640">640</button>
                <button class="pp-chip" type="button" role="radio" aria-checked="false" data-pp-set="#kit-skel" data-pp-attr="data-bp" data-pp-value="900">900</button>
                <button class="pp-chip" type="button" role="radio" aria-checked="true" data-pp-set="#kit-skel" data-pp-attr="data-bp" data-pp-value="1024">1024</button>
              </div>
              <span class="pp-master-note">断点只有 360 / 640 / 768 / 1024，外加外壳 768 / 360；窄屏档写 640 不写 639</span>
            </div>
            <div class="pp-master-row" style="margin-top:10px">
              <div class="pp-panel pp-panel--inner" style="width:100%">
                <div class="pp-inner">
                  <span class="pp-label">TOPBAR · 顶栏与版心同宽</span>
                </div>
              </div>
            </div>
            <div class="pp-master-row" style="margin-top:8px">
              <div class="pp-panel pp-panel--inner" style="width:100%">
                <div class="pp-inner">
                  <div class="pp-master-row" style="justify-content:space-between">
                    <b>PageHeader</b>
                    <span class="pp-meta">PAGE CONTAINER · max-w 1200px</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="pp-kit-split" style="margin-top:8px">
              <div class="pp-panel pp-panel--inner">
                <div class="pp-inner">
                  <span class="pp-label">主内容 / PANEL</span>
                  <p class="pp-master-note" style="margin-top:6px">页面只选行型，不新造间距与外壳。</p>
                </div>
              </div>
              <div class="pp-panel pp-panel--inner">
                <div class="pp-inner">
                  <span class="pp-label">侧栏 / STICKYPANEL</span>
                  <p class="pp-master-note" style="margin-top:6px">页内第二根吸顶栏唯一来源。</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">03 / 栅格与容器族</h2><span class="pp-meta">GRID · STACK · BENTO</span></div>
      <div class="pp-master-grid pp-master-grid--3">
        <article class="pp-master-card">
          <span class="pp-label">容器族</span>
          <b>Panel / Card / Field</b>
          <p>Panel 面板、Card 卡、Field 表单行、SectionHead 章节头、Separator 分隔线；页面里不写 max-w-* 或自造的 mx-auto 宽度容器。</p>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">排列原语</span>
          <b>Grid · Stack · Row · Spread</b>
          <p>12 列 / 4px 间隙；间距统一 8px 基准：区段 32、双栏 16、Bento 10、行内 4–8。</p>
          <span class="pp-strip" style="grid-template-columns:repeat(12,1fr);margin-top:10px" role="img" aria-label="12 列栅格"><i data-l="4"></i><i data-l="4"></i><i data-l="4"></i><i data-l="4"></i><i data-l="4"></i><i data-l="4"></i><i data-l="4"></i><i data-l="4"></i><i></i><i></i><i></i><i></i></span>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">反馈与导航件</span>
          <b>Tabs · Pager · Progress</b>
          <p>Tabs / Pagination / Progress / Separator / Tooltip / Toast / Dialog；焦点环统一 2px 断开虚线，弹层焦点与滚动锁各只有一份实现。</p>
        </article>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">04 / 其他基础件</h2><span class="pp-meta">TABS · TOOLTIP · TOAST · SEPARATOR</span></div>
      <div class="pp-master-card">
        <div class="pp-master-grid pp-master-grid--3">
          <div class="pp-field">
            <span class="pp-label">TABS / 点击切换</span>
            <div class="pp-check-group" role="tablist" aria-label="题目状态">
              <button class="pp-chip" type="button" role="tab" aria-selected="true">全部</button>
              <button class="pp-chip" type="button" role="tab" aria-selected="false">未做</button>
              <button class="pp-chip" type="button" role="tab" aria-selected="false">错题</button>
            </div>
            <div class="pp-panel pp-panel--inner">
              <div class="pp-inner"><span class="pp-label">TABPANEL</span><p class="pp-master-note">内容区高度锁定，切换不重排</p></div>
            </div>
          </div>
          <div class="pp-field">
            <span class="pp-label">PAGINATION / 分页</span>
            <div class="pp-check-group" role="group" aria-label="分页">
              <button class="pp-chip" type="button" disabled>‹</button>
              <button class="pp-chip" type="button" aria-pressed="true">1</button>
              <button class="pp-chip" type="button" aria-pressed="false">2</button>
              <button class="pp-chip" type="button" aria-pressed="true">3</button>
              <button class="pp-chip" type="button" aria-pressed="false">›</button>
            </div>
            <span class="pp-label">PROGRESS / 分格进度</span>
            <span class="pp-lab-xp" style="max-width:220px"><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i></span>
          </div>
          <div class="pp-field">
            <span class="pp-label">TOOLTIP / TOAST / SEPARATOR</span>
            <span class="pp-tip">
              <button class="pp-btn pp-btn--ghost pp-btn--sm" type="button">悬停提示</button>
              <span class="pp-tip-bubble" role="tooltip">延迟 320ms · 不遮挡焦点环</span>
            </span>
            <button class="pp-btn pp-btn--sm" type="button" data-pp-toast="LOCKED · 14.200 MHz" data-pp-toast-tone="ok">触发 Toast</button>
            <hr class="pp-kit-rule">
            <span class="pp-master-note">Separator · 2px 冷描边 · 只作分隔，不承担层级</span>
          </div>
        </div>
      </div>
    </section>

    <div class="pp-master-row">
      <a class="pp-btn pp-btn--sm" href="#/_spec/display">K07 只读展示 · 数据形态 →</a>
      <a class="pp-btn pp-btn--sm" href="#/_spec/overlays">K08 弹层 · 反馈 · 图标 →</a>
    </div>
  </div>`
});
