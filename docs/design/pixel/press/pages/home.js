PRESS.register({
  path: '/',
  title: '首页',
  group: '备考闭环',
  signature: 'landing',
  custom: true,
  mount: () => PRESS.lab.init(document.getElementById('board')),
  render: () => `
    <div class="pp-stack">
      <section class="pp-hero" aria-labelledby="home-title">
        <div class="pp-hero-copy">
          <span class="pp-kicker" data-band-display>ON AIR / 今日值机 · A 类</span>
          <h1 class="pp-display" id="home-title">从第一道题，<br>到你的<em>操作证</em></h1>
          <p class="pp-lede">无需注册，进度只存在本机。题库、模拟考、错题与卡片都在一次值机里。</p>
          <div class="pp-actions">
            <a class="pp-btn pp-btn--primary" href="#/practice">开始练习</a>
            <span class="pp-key" aria-hidden="true">↵</span>
            <a class="pp-btn pp-btn--ghost" href="#/practice">自定义组卷</a>
          </div>
          <div class="pp-status">
            <span><i class="pp-lamp" style="--lamp: var(--mint)"></i>RX 接收中</span>
            <span><i class="pp-lamp" style="--lamp: var(--verm)"></i>TX 待发射</span>
            <span><i class="pp-lamp" style="--lamp: var(--cobalt)"></i>S9 合格线</span>
          </div>
          <div class="pp-hero-copy-side">
            <div class="pp-operator">
              <span class="pp-label">OPERATOR · LV 07</span>
              <span class="pp-lab-xp" role="progressbar" aria-label="经验" aria-valuemin="0" aria-valuemax="100" aria-valuenow="52">
                <i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i>
                <i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i>
                <i data-lit="1"></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
              </span>
              <span class="pp-caption">42 / 80 XP</span>
              <span class="pp-caption">今日 24 · 连续 6 d</span>
            </div>
            <div class="pp-lab-legend">
              <span><i style="--l:var(--mint)"></i>地波 · &lt; 3 MHz</span>
              <span><i style="--l:var(--cobalt)"></i>天波 · 3–30 MHz</span>
              <span><i style="--l:var(--verm)"></i>空间波 · &gt; 30 MHz</span>
            </div>
          </div>
          <div class="pp-band">
            <span class="pp-label" id="band-label">BAND · 题库</span>
            <span role="radiogroup" aria-labelledby="band-label" style="display:contents">
            <button class="pp-chip" type="button" role="radio" aria-checked="true">A 类</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="false">B 类</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="false">C 类</button>
            </span>
            <select class="pp-select" aria-label="选择题库版本" data-pp-select-toast="题库版本">
              <option>2025 年 10 月版</option>
            </select>
            <button class="pp-ico-btn" type="button" aria-label="刷新题库版本" data-pp-refresh="题库版本已刷新 · 示意（未发请求）">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2 5"/><path d="M20 5v6h-6"/></svg>
            </button>
          </div>
        </div>

        ${PRESS.lab.html()}
      </section>

      <section class="pp-row2" aria-label="备考信号与知识频谱">
        <article class="pp-panel pp-panel--inner">
          <div class="pp-inner">
            <div class="pp-head">
              <h2 class="pp-title">备考信号 / S-METER</h2>
              <span class="pp-meta">PASS LINE S9</span>
            </div>
            <div class="pp-screen">
              <div class="pp-screen-top">
                <span class="pp-caption">A 类 · 最近 3 次</span>
                <span class="pp-num pp-num--sm">S7</span>
              </div>
              <div class="pp-meter" role="meter" aria-label="备考信号" aria-valuemin="0" aria-valuemax="13" aria-valuenow="7" aria-valuetext="S7">
                <i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i>
                <i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i></i>
                <i data-plus="1"></i><i data-plus="1"></i><i data-plus="1"></i><i data-plus="1"></i>
                <i data-plus="1"></i>
              </div>
              <div class="pp-scale"><span>1</span><span></span><span>3</span><span></span><span>5</span><span></span><span>7</span><span></span><span>9</span><span></span><span>+20</span><span></span><span>+40</span></div>
              <p class="pp-note">距合格线还差 2 格 · 平均 62% · S9 = 合格线</p>
            </div>
            <div class="pp-links">
              <a href="#/exam">去模拟考 →</a>
              <a href="#/mistake-topics">按 S 值重排 →</a>
            </div>
          </div>
        </article>

        <article class="pp-panel pp-panel--inner">
          <div class="pp-inner">
            <div class="pp-head">
              <h2 class="pp-title">知识频谱 / 10 分类</h2>
              <span class="pp-meta">1.8–28 MHz</span>
            </div>
            <div class="pp-screen">
              <div class="pp-screen-top">
                <span class="pp-caption">当前读数</span>
                <span class="pp-caption">TRM · S4</span>
              </div>
              <div class="pp-bars pp-bars--all" style="height:112px;border-bottom:1px solid var(--rule);padding-bottom:20px;margin-top:8px">
                <a class="pp-column" href="#/practice" title="REG · 点柱进入专项练习" aria-label="REG · 专项练习" style="height:52%"><span>REG</span></a>
                <a class="pp-column" href="#/practice" title="FRQ · 点柱进入专项练习" aria-label="FRQ · 专项练习" style="height:64%"><span>FRQ</span></a>
                <a class="pp-column" href="#/practice" title="OPS · 点柱进入专项练习" aria-label="OPS · 专项练习" style="height:46%"><span>OPS</span></a>
                <a class="pp-column" href="#/practice" title="TRM · 点柱进入专项练习" aria-label="TRM · 专项练习" data-weak="1" style="height:38%"><span>TRM</span></a>
                <a class="pp-column" href="#/practice" title="MOD · 点柱进入专项练习" aria-label="MOD · 专项练习" style="height:72%"><span>MOD</span></a>
                <a class="pp-column" href="#/practice" title="EQP · 点柱进入专项练习" aria-label="EQP · 专项练习" style="height:58%"><span>EQP</span></a>
                <a class="pp-column" href="#/practice" title="ANT · 点柱进入专项练习" aria-label="ANT · 专项练习" style="height:66%"><span>ANT</span></a>
                <a class="pp-column" href="#/practice" title="PRP · 点柱进入专项练习" aria-label="PRP · 专项练习" style="height:44%"><span>PRP</span></a>
                <a class="pp-column" href="#/practice" title="BAS · 点柱进入专项练习" aria-label="BAS · 专项练习" style="height:80%"><span>BAS</span></a>
                <a class="pp-column" href="#/practice" title="SAF · 点柱进入专项练习" aria-label="SAF · 专项练习" style="height:60%"><span>SAF</span></a>
              </div>
              <div class="pp-bars pp-bars--weak" style="height:112px;border-bottom:1px solid var(--rule);padding-bottom:20px;margin-top:8px">
                <a class="pp-column" href="#/practice" title="TRM · 点柱进入专项练习" aria-label="TRM · 专项练习" data-weak="1" style="height:38%"><span>TRM</span></a>
                <a class="pp-column" href="#/practice" title="PRP · 点柱进入专项练习" aria-label="PRP · 专项练习" style="height:44%"><span>PRP</span></a>
                <a class="pp-column" href="#/practice" title="OPS · 点柱进入专项练习" aria-label="OPS · 专项练习" style="height:46%"><span>OPS</span></a>
                <a class="pp-column" href="#/practice" title="REG · 点柱进入专项练习" aria-label="REG · 专项练习" style="height:52%"><span>REG</span></a>
                <a class="pp-column" href="#/practice" title="EQP · 点柱进入专项练习" aria-label="EQP · 专项练习" style="height:58%"><span>EQP</span></a>
              </div>
              <p class="pp-note"><span class="pp-only-d">每根柱 = 一个分类 · 点柱进专项练习</span><span class="pp-only-m">窄屏显示最弱 5 类 · 查看全部 →</span></p>
            </div>
          </div>
        </article>
      </section>

      <section class="pp-row2 pp-row2--even" aria-label="今日开台与学习记录">
        <article class="pp-panel pp-panel--inner">
          <div class="pp-inner">
            <div class="pp-head">
              <h2 class="pp-title">今日开台 / 三件事</h2>
              <span class="pp-meta">DAILY CHECKLIST</span>
            </div>
            <div class="pp-rows">
              <a class="pp-task" href="#/daily-challenge">
                <i class="pp-lamp" style="--lamp: var(--mint)"></i>
                <span class="pp-task-state">已完成</span>
                <b>每日挑战</b>
                <span class="pp-task-meta">9 / 10</span>
                <svg class="pp-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
              </a>
              <a class="pp-task" href="#/mistakes">
                <i class="pp-lamp" style="--lamp: var(--verm)"></i>
                <span class="pp-task-state">待发射</span>
                <b>排查到期干扰</b>
                <span class="pp-task-meta">32</span>
                <svg class="pp-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
              </a>
              <a class="pp-task" href="#/map">
                <i class="pp-lamp" style="--lamp: var(--cobalt)"></i>
                <span class="pp-task-state">随时可做</span>
                <b>推进通联路线</b>
                <span class="pp-task-meta">12 / 30</span>
                <svg class="pp-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
              </a>
            </div>
            <div class="pp-links">
              <a href="#/daily-challenge">每日一题 →</a>
              <a href="#/cards">知识卡片 4 张 →</a>
              <a href="#/study-calendar">备考计划 · 今日 20 题 →</a>
            </div>
          </div>
        </article>

        <article class="pp-panel pp-panel--inner">
          <div class="pp-inner">
            <div class="pp-head">
              <h2 class="pp-title">学习记录 / 近 28 天</h2>
              <span class="pp-meta">WATERFALL · 单位：题</span>
            </div>
            <div class="pp-counts">
              <div>
                <span class="pp-label">已答题数</span>
                <span class="pp-num">1,284</span>
              </div>
              <div>
                <span class="pp-label">连续天数</span>
                <span class="pp-num">18<span class="pp-unit"> d</span></span>
              </div>
            </div>
            <div class="pp-strip" role="img" aria-label="最近 28 天每日作答量">
              <i data-l="1"></i><i data-l="2"></i><i data-l="3"></i><i data-l="2"></i><i data-l="1"></i><i data-l="0"></i><i data-l="2"></i>
              <i data-l="3"></i><i data-l="4"></i><i data-l="3"></i><i data-l="2"></i><i data-l="3"></i><i data-l="1"></i><i data-l="0"></i>
              <i data-l="2"></i><i data-l="3"></i><i data-l="4"></i><i data-l="4"></i><i data-l="3"></i><i data-l="2"></i><i data-l="3"></i>
              <i data-l="2"></i><i data-l="1"></i><i data-l="3"></i><i data-l="4"></i><i data-l="3"></i><i data-l="4"></i><i data-l="2"></i>
            </div>
            <div class="pp-legend"><span>低</span><i style="background:var(--panel)"></i><i style="background:color-mix(in srgb, var(--cobalt) 22%, var(--panel))"></i><i style="background:color-mix(in srgb, var(--cobalt) 40%, var(--panel))"></i><i style="background:color-mix(in srgb, var(--cobalt) 62%, var(--panel))"></i><i style="background:var(--cobalt)"></i><span>高</span></div>
          </div>
        </article>
      </section>

      <section class="pp-panel pp-panel--inner" aria-labelledby="live-title">
        <div class="pp-inner">
          <div class="pp-head">
            <h2 class="pp-title" id="live-title">实时传播条件</h2>
            <span class="pp-meta">更新于 08:42 UTC</span>
          </div>
          <div class="pp-triple">
            <div class="pp-live-card">
              <div class="pp-live-top"><span class="pp-label">太阳通量</span><span class="pp-tag" data-tone="good">GOOD</span></div>
              <span class="pp-num pp-num--sm">SFI 142</span>
              <span class="pp-spark"><i style="height:32%"></i><i style="height:48%"></i><i style="height:40%"></i><i style="height:66%"></i><i style="height:54%"></i><i style="height:78%"></i><i style="height:60%"></i></span>
            </div>
            <div class="pp-live-card">
              <div class="pp-live-top"><span class="pp-label">地磁</span><span class="pp-tag" data-tone="quiet">QUIET</span></div>
              <span class="pp-num pp-num--sm">Kp 2</span>
              <span class="pp-spark"><i style="height:24%"></i><i style="height:38%"></i><i style="height:52%"></i><i style="height:44%"></i><i style="height:60%"></i><i style="height:50%"></i><i style="height:36%"></i></span>
            </div>
            <div class="pp-live-card">
              <div class="pp-live-top"><span class="pp-label">最佳波段</span><span class="pp-tag" data-tone="open">OPEN</span></div>
              <span class="pp-num pp-num--sm">20 m</span>
              <span class="pp-spark"><i style="height:44%"></i><i style="height:58%"></i><i style="height:70%"></i><i style="height:62%"></i><i style="height:78%"></i><i style="height:66%"></i><i style="height:54%"></i></span>
            </div>
          </div>
          <p class="pp-live-foot">传播条件：良好 · 追台建议：10 / 12 / 15 m 活跃 · 最想要：P5 · 9M2 · VK9</p>
        </div>
      </section>

      <section aria-labelledby="quick-title">
        <div class="pp-section-head">
          <h2 id="quick-title">快速入口</h2>
          <span class="pp-meta">常用动作，一步直达</span>
        </div>
        <div class="pp-bento">
          <a class="pp-tile pp-tile--accent" href="#/exam">
            <span class="pp-tile-top">
              <span class="pp-label">01 / QUICK</span>
              <span class="pp-tile-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M4 6h16v12H4z"/><path d="M8 10h8M8 14h5"/></svg></span>
            </span>
            <span class="pp-name">模拟考试</span>
            <span class="pp-meta2">TX WINDOW · 40 题 / 60 min</span>
          </a>
          <a class="pp-tile pp-tile--wide" href="#/mistakes">
            <span class="pp-tile-top">
              <span class="pp-label">02 / QUICK</span>
              <span class="pp-tile-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M5 4h14v16H5z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg></span>
            </span>
            <span class="pp-name">错题集</span>
            <span class="pp-meta2">按遗忘曲线排序</span>
            <span class="pp-tile-stat" aria-hidden="true">32</span>
          </a>
          <a class="pp-tile" href="#/waveform-lab">
            <span class="pp-tile-top">
              <span class="pp-label">03 / QUICK</span>
              <span class="pp-tile-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg></span>
            </span>
            <span class="pp-name">波形实验室</span>
            <span class="pp-meta2">RUN / STOP · 波形与瀑布</span>
          </a>
          <a class="pp-tile" href="#/progress">
            <span class="pp-tile-top">
              <span class="pp-label">04 / QUICK</span>
              <span class="pp-tile-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></span>
            </span>
            <span class="pp-name">学习进度</span>
            <span class="pp-meta2">28 天值机日志</span>
          </a>
          <a class="pp-tile" href="#/reference">
            <span class="pp-tile-top">
              <span class="pp-label">05 / QUICK</span>
              <span class="pp-tile-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg></span>
            </span>
            <span class="pp-name">考试速查</span>
            <span class="pp-meta2">法规 / 公式 / 术语</span>
          </a>
        </div>
      </section>

      <section class="pp-closing" aria-labelledby="closing-title">
        <div>
          <h2 id="closing-title">今天，先把信号调到 S9</h2>
          <p>一次 10 分钟的定时练习，就够了。</p>
        </div>
        <a class="pp-btn" href="#/daily-challenge">每日挑战</a>
      </section>

    </div>
  `
});
