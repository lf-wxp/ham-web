/* S9 CONSOLE · layout/pageFoot.js · F.pageFoot · 页面内的站点 footer（每张板都挂一份） */
F.pageFoot = () => `
  <footer class="s9-page-foot">
    <div class="s9-page-foot-top">
      <div class="s9-page-foot-brand">
        ${F.brand()}
        <div>
          <div class="s9-page-foot-name">RX·9 / HAM</div>
          <p class="s9-note">业余无线电考试训练 · 从第一道题，到你的操作证。</p>
        </div>
      </div>
      <div class="s9-page-foot-cols">
        <div class="s9-page-foot-col">
          <span class="s9-label">练题</span>
          <button data-act="go" data-board="practice">练习</button>
          <button data-act="go" data-board="exam">模拟考试</button>
          <button data-act="go" data-board="pg_daily_challenge">每日挑战</button>
          <button data-act="go" data-board="mistakes">错题集</button>
        </div>
        <div class="s9-page-foot-col">
          <span class="s9-label">资料</span>
          <button data-act="go" data-board="reference">考试速查</button>
          <button data-act="go" data-board="pg_glossary">术语表</button>
          <button data-act="go" data-board="pg_prefixes">呼号前缀</button>
          <button data-act="go" data-board="pg_bands">频段</button>
        </div>
        <div class="s9-page-foot-col">
          <span class="s9-label">关于</span>
          <button data-act="go" data-board="progress">学习进度</button>
          <button data-act="go" data-board="achievements">成就墙</button>
          <button data-act="go" data-board="pg_license_html">许可与源码</button>
          <button data-act="go" data-board="pg_backup">数据备份</button>
        </div>
      </div>
    </div>
    <div class="s9-page-foot-base">
      <span>© 2026 RX·9 / HAM</span>
      <span>无需注册 · 进度只存在本机</span>
      <span class="s9-note">S9 CONSOLE · DESIGN BOARD</span>
    </div>
  </footer>`;
