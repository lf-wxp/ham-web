PRESS.register({
  path: '/_spec/states',
  title: '组件与状态矩阵',
  group: '全局与组件',
  signature: 'kit',
  custom: true,
  render: () => `
  <div class="pp-master pp-kit">
    <header class="pp-master-hero">
      <span class="pp-kicker">GLOBAL KIT · K09 / S9 COMPONENTS</span>
      <h1 class="pp-master-title pp-kit-title">组件与状态矩阵</h1>
      <p class="pp-master-lede">同一几何、同一角色色；每个状态的差异在灰度模式下也能辨认（位置 / 描边 / 灯 / 文字至少其一变化），与 S9 的 K09 状态矩阵板对应。</p>
      <div class="pp-master-row">
        <span class="pp-tag">40 / 32 / 24PX</span>
        <span class="pp-tag">STEPS() ONLY</span>
      </div>
    </header>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">01 / 按钮 8 态矩阵</h2><span class="pp-meta">DEFAULT → ERROR</span></div>
      <div class="pp-master-card">
        <div class="pp-kit-grid-4">
          <div class="pp-master-card"><span class="pp-label">DEFAULT</span><button class="pp-btn pp-btn--primary" type="button" data-pp-toast="默认态点击已接收">开始练习</button></div>
          <div class="pp-master-card"><span class="pp-label">HOVER / 悬停</span><button class="pp-btn pp-btn--primary" type="button" data-pp-toast="悬停上移 2px · 投影 5px">开始练习</button></div>
          <div class="pp-master-card"><span class="pp-label">ACTIVE / 按下</span><button class="pp-btn pp-btn--primary" type="button" data-pp-toast="按下沉 2px · 投影 0">开始练习</button></div>
          <div class="pp-master-card"><span class="pp-label">FOCUS / 焦点</span><button class="pp-btn pp-btn--primary" type="button" data-pp-toast="Tab 聚焦看虚线环">开始练习</button></div>
          <div class="pp-master-card"><span class="pp-label">LOADING</span><button class="pp-btn pp-btn--primary pp-btn--loading" type="button" aria-busy="true" data-pp-toast="loading · 文案保留">开始练习</button></div>
          <div class="pp-master-card"><span class="pp-label">DISABLED</span><button class="pp-btn pp-btn--primary" type="button" disabled>开始练习</button></div>
          <div class="pp-master-card"><span class="pp-label">SUCCESS</span><button class="pp-btn pp-btn--ok" type="button" data-pp-toast="已保存" data-pp-toast-tone="ok">已提交</button></div>
          <div class="pp-master-card"><span class="pp-label">ERROR</span><button class="pp-btn pp-btn--error" type="button" data-pp-toast="错误 · 请重试" data-pp-toast-tone="error">提交答案</button></div>
        </div>
        <div class="pp-master-row" style="margin-top:14px">
          <button class="pp-btn pp-btn--primary" type="button" data-pp-toast="主操作（实心）">主操作</button>
          <button class="pp-btn" type="button" data-pp-toast="次操作（描边）">次操作</button>
          <button class="pp-btn pp-btn--ghost" type="button" data-pp-toast="幽灵（文字）">幽灵</button>
          <button class="pp-btn pp-btn--error" type="button" data-pp-toast="危险" data-pp-toast-tone="error">危险</button>
        </div>
        <p class="pp-master-note">loading 文案保留 + 方块脉冲；success 薄荷描边；error 朱红描边，不与 disabled 同现；主 CTA 一屏只给一个。</p>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">02 / 旋钮与滑块 · 带读数</h2><span class="pp-meta">KNOB · SLIDER · SCAN</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        <article class="pp-master-card">
          <span class="pp-label">KNOB / 拖动或方向键</span>
          <div class="pp-kit-knob-wrap">
            <button class="pp-knob" type="button" role="slider" aria-label="调频旋钮" aria-valuemin="1.8" aria-valuemax="28" aria-valuenow="14.2" data-min="1.8" data-max="28" data-step="0.1" data-decimals="3" data-unit=" MHz" data-pp-knob-out="k09-knob-out"><span class="pp-knob-pointer"></span><span class="pp-knob-core">RX</span></button>
            <div class="pp-screen" style="margin-top:0;padding:12px;min-width:150px">
              <div class="pp-screen-top"><span class="pp-caption">TUNE / 主调谐</span><span class="pp-caption">MHz</span></div>
              <span class="pp-num pp-num--sm" id="k09-knob-out">14.200 MHz</span>
            </div>
          </div>
          <p class="pp-master-note">拖动旋钮 / 方向键步进 / Home-End 到边界；指针旋转与读数同步更新，读数只上屏幕。</p>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">SLIDER / 刻度与气泡</span>
          <div class="pp-lab-field">
            <span class="pp-lab-field-head"><span class="pp-label">频率刻度</span><span class="pp-lab-value" id="k09-slider-out">14.2 MHz</span></span>
            <input class="pp-lab-range" type="range" min="1.8" max="28" step="0.1" value="14.2" aria-label="波段频率刻度滑块" data-pp-range-out="k09-slider-out" data-pp-unit=" MHz">
          </div>
          <div class="pp-master-row">
            <button class="pp-btn pp-btn--sm" type="button" data-pp-toast="SCAN · 扫描线 560ms · TX 灯亮">SCAN 锁定</button>
            <span class="pp-master-note">拖动 / 滚轮 / 方向键步进；松手 180ms 回弹；锁定态描边转钴蓝。</span>
          </div>
        </article>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">03 / 开关 · 波段键 · 指示灯</h2><span class="pp-meta">SWITCH · CHIPGROUP · LED · S-METER</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        <article class="pp-master-card">
          <span class="pp-label">RX / TX 拨动开关</span>
          <div class="pp-check-group">
            <button class="pp-switch" type="button" role="switch" aria-checked="true" aria-label="RX"><span class="pp-switch-track" aria-hidden="true"><span class="pp-switch-thumb"></span></span>RX</button>
            <button class="pp-switch" type="button" role="switch" aria-checked="false" aria-label="TX"><span class="pp-switch-track" aria-hidden="true"><span class="pp-switch-thumb"></span></span>TX</button>
          </div>
          <span class="pp-label">波段键 / CHIPGROUP</span>
          <div class="pp-check-group" role="radiogroup" aria-label="波段">
            <button class="pp-chip" type="button" role="radio" aria-checked="true">7 MHz</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="false">14 MHz</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="false">21 MHz</button>
          </div>
          <span class="pp-label">LED / RX · TX · WARN · INFO</span>
          <div class="pp-master-row">
            <span class="pp-lamp" style="--lamp:var(--mint)"></span><span class="pp-label">RX 接收</span>
            <span class="pp-lamp" style="--lamp:var(--verm)"></span><span class="pp-label">TX 发射</span>
            <span class="pp-lamp" data-blink="1" style="--lamp:var(--amber)"></span><span class="pp-label">WARN 告警</span>
            <span class="pp-lamp" style="--lamp:var(--cobalt)"></span><span class="pp-label">INFO 当前</span>
          </div>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">S-METER / 三态</span>
          <div class="pp-screen" style="margin-top:0;padding:12px">
            <div class="pp-screen-top"><span class="pp-caption">备考信号 / S-METER</span><span class="pp-caption">PASS LINE S9</span></div>
            <div class="pp-meter" id="k09-meter" role="meter" aria-label="备考信号" aria-valuemin="0" aria-valuemax="13" aria-valuenow="7" aria-valuetext="S7">
              <i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i></i><i data-plus="1"></i><i data-plus="1"></i><i data-plus="1"></i><i data-plus="1"></i><i data-plus="1"></i>
            </div>
            <div class="pp-scale"><span>1</span><span></span><span>3</span><span></span><span>5</span><span></span><span>7</span><span></span><span>9</span><span></span><span>+20</span><span></span><span>+40</span></div>
          </div>
          <div class="pp-check-group" role="radiogroup" aria-label="S 表读数">
            <button class="pp-chip" type="button" role="radio" aria-checked="false" data-pp-meter-set="k09-meter" data-pp-meter-val="3">S3</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="true" data-pp-meter-set="k09-meter" data-pp-meter-val="7">S7</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="false" data-pp-meter-set="k09-meter" data-pp-meter-val="11">S9+20</button>
          </div>
          <p class="pp-master-note">点 S3 / S7 / S9+20 直接更新格数与读屏值；指针只用格，不用模糊发光。</p>
        </article>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">04 / 数据显示套件</h2><span class="pp-meta">SEVEN · SPECTRUM · WATERFALL · SCOPE · PROGRESS</span></div>
      <div class="pp-master-grid pp-master-grid--3">
        <article class="pp-master-card">
          <span class="pp-label">七段读数屏</span>
          <div class="pp-screen" style="margin-top:0;padding:12px">
            <span class="pp-num">14.200</span>
            <span class="pp-num pp-num--sm" style="margin-left:8px">028:36</span>
          </div>
          <p>读数只用等宽像素数字；只用于仪器读数，不用于正文。</p>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">频谱柱 / 锁定一根</span>
          <div class="pp-bars" style="height:112px;margin-top:8px;border-bottom:2px solid var(--ink);padding-bottom:18px">
            <div class="pp-column" style="height:42%"><span>7</span></div>
            <div class="pp-column" style="height:58%"><span>14</span></div>
            <div class="pp-column" data-weak="1" style="height:34%"><span>21</span></div>
            <div class="pp-column" style="height:72%"><span>28</span></div>
            <div class="pp-column" style="height:50%"><span>50</span></div>
          </div>
          <p>硬边方柱 + 2px 墨框；选中档用朱红第二墨。</p>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">瀑布记录 / 28 格</span>
          <div class="pp-strip" role="img" aria-label="最近 28 天记录">
            <i data-l="1"></i><i data-l="2"></i><i data-l="3"></i><i data-l="2"></i><i data-l="4"></i><i data-l="3"></i><i data-l="2"></i><i data-l="1"></i><i data-l="0"></i><i data-l="2"></i><i data-l="3"></i><i data-l="4"></i><i data-l="3"></i><i data-l="2"></i>
            <i data-l="2"></i><i data-l="3"></i><i data-l="4"></i><i data-l="3"></i><i data-l="2"></i><i data-l="1"></i><i data-l="2"></i><i data-l="3"></i><i data-l="2"></i><i data-l="4"></i><i data-l="3"></i><i data-l="2"></i><i data-l="1"></i><i data-l="0"></i>
          </div>
          <p>整条 role=img + aria-label；每格给日期与题数。</p>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">示波波形卡</span>
          <div class="pp-spark" style="height:70px">
            <i style="height:35%"></i><i style="height:60%"></i><i style="height:45%"></i><i style="height:80%"></i><i style="height:30%"></i><i style="height:65%"></i><i style="height:55%"></i><i style="height:90%"></i><i style="height:40%"></i><i style="height:70%"></i><i style="height:25%"></i><i style="height:58%"></i><i style="height:48%"></i><i style="height:76%"></i><i style="height:36%"></i><i style="height:62%"></i>
          </div>
          <p>硬边柱形波形；不做平滑曲线与模糊光晕。</p>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">分格进度条</span>
          <span class="pp-lab-xp" style="max-width:100%"><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i></i><i></i><i></i><i></i></span>
          <p>已完成钴蓝 / 当前闪烁 / 未完成纸色；每格 1px 墨框。</p>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">STAT / 统计卡</span>
          <div class="pp-grid-3" style="grid-template-columns:1fr;gap:8px">
            <div class="pp-stat-card"><span class="pp-label">总正确率 / %</span><span class="pp-num pp-num--sm">82.4</span><span class="pp-stat-line"></span></div>
          </div>
          <p>value 是等宽数字 + tabular-nums；不塞进卡片里再套卡。</p>
        </article>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">05 / 状态序列演示</h2><span class="pp-meta">PRESS 120 · STATE 180 · EXPAND 320</span></div>
      <div class="pp-master-card">
        <div class="pp-master-row">
          <button class="pp-btn pp-btn--sm" type="button" data-pp-toast="每态 520ms 停留，长于 320ms 上限；降级压到 1ms">播放状态序列</button>
          <span class="pp-label">HOVER → ACTIVE → FOCUS → SELECTED → DISABLED → EXPANDED</span>
        </div>
        <div class="pp-master-row">
          <button class="pp-chip" type="button" aria-pressed="false">HOVER</button>
          <button class="pp-chip" type="button" aria-pressed="false">ACTIVE</button>
          <button class="pp-chip" type="button" aria-pressed="false">FOCUS</button>
          <button class="pp-chip" type="button" aria-pressed="true">SELECTED</button>
          <button class="pp-chip" type="button" disabled>DISABLED</button>
          <details class="pp-pop">
            <summary class="pp-chip">EXPANDED</summary>
            <div class="pp-pop-panel">展开态挂出子内容，关闭态直接卸载。</div>
          </details>
        </div>
        <p class="pp-master-note">所有状态都走 steps() 过渡；降级时全部压到 1ms 并停掉无限循环；状态词表统一小写 slug。</p>
      </div>
    </section>
  </div>`
});
