PRESS.register({
  path: '/_spec/pickers',
  title: '输入补全 · 选择器',
  group: '全局与组件',
  signature: 'kit',
  custom: true,
  render: () => `
  <div class="pp-master pp-kit">
    <header class="pp-master-hero">
      <span class="pp-kicker">GLOBAL KIT · K06 / S9 KITPICK</span>
      <h1 class="pp-master-title pp-kit-title">输入补全 · 选择器</h1>
      <p class="pp-master-lede">补齐数字 / 日期 / 时间 / 下拉 / 表单子态 / 尺寸档 / 指示灯的真实交互，与 S9 的 K06 选择器板对应。</p>
      <span class="pp-tag">KIT / PICKERS</span>
    </header>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">01 / 尺寸档</h2><span class="pp-meta">40 / 32 / 24 / ICON</span></div>
      <div class="pp-master-card">
        <div class="pp-master-row">
          <span class="pp-label" style="min-width:96px">40 DEFAULT</span>
          <button class="pp-btn pp-btn--primary" type="button" data-pp-toast="开始练习">开始练习</button>
          <span class="pp-master-note">主 CTA 一屏只给一个</span>
        </div>
        <div class="pp-master-row">
          <span class="pp-label" style="min-width:96px">32 SM</span>
          <button class="pp-btn pp-btn--sm" type="button" data-pp-toast="次操作">次操作</button>
          <span class="pp-master-note">一排平级动作同形态同高度</span>
        </div>
        <div class="pp-master-row">
          <span class="pp-label" style="min-width:96px">24 XS</span>
          <button class="pp-btn pp-btn--xs" type="button" data-pp-toast="紧凑动作">紧凑</button>
          <span class="pp-master-note">真实站点为 26，本设计收到 24</span>
        </div>
        <div class="pp-master-row">
          <span class="pp-label" style="min-width:96px">ICON 40</span>
          <button class="pp-ico-btn" type="button" aria-label="设置"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/><path d="M4 12h2M18 12h2M12 4v2M12 18v2"/></svg></button>
          <span class="pp-master-note">图标按钮必填 aria-label；纯装饰图标 aria-hidden</span>
        </div>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">02 / NumberField · 数字输入</h2><span class="pp-meta">NUMBER · DECIMAL</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        <article class="pp-master-card">
          <span class="pp-label">NUMBER · 步进</span>
          <div class="pp-master-row">
            <button class="pp-ico-btn" type="button" aria-label="减一" data-pp-step="kp-num" data-pp-step-dir="-1">−</button>
            <input class="pp-input" id="kp-num" type="number" value="14" min="-999" max="999" step="1" aria-label="频率数值" style="width:96px;text-align:center">
            <button class="pp-ico-btn" type="button" aria-label="加一" data-pp-step="kp-num" data-pp-step-dir="1">+</button>
          </div>
          <span class="pp-field-hint">步进按钮可直接加减；半截输入（- / 1.）会拿到空串</span>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">DECIMAL · 可输入小数点</span>
          <input class="pp-input" id="kp-dec" type="text" inputmode="decimal" value="-126." aria-label="十进制数值">
          <span class="pp-field-hint">「敲到一半也算数」必须用文本 + inputmode=decimal；校验交给调用方 + aria-invalid</span>
        </article>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">03 / Date · Time · Select</h2><span class="pp-meta">DATE · TIME · POPOVER</span></div>
      <div class="pp-master-grid pp-master-grid--3">
        <div class="pp-field">
          <label class="pp-field-label" for="kp-date">日期</label>
          <input class="pp-input" id="kp-date" type="date" value="2026-12-18">
          <span class="pp-field-hint">YYYY-MM-DD · 固定 42 格日历</span>
        </div>
        <div class="pp-field">
          <label class="pp-field-label" for="kp-time">时间</label>
          <input class="pp-input" id="kp-time" type="time" value="14:20">
          <span class="pp-field-hint">HH:MM · 24 小时制</span>
        </div>
        <div class="pp-field">
          <label class="pp-field-label" for="kp-select">常用波段</label>
          <span class="pp-select-wrap">
            <select class="pp-select-field" id="kp-select" data-pp-select-toast="常用波段">
              <option>14.200 MHz · 20 m</option>
              <option>7.050 MHz · 40 m</option>
              <option>21.200 MHz · 15 m</option>
              <option>28.400 MHz · 10 m</option>
              <option>430.000 MHz · UHF</option>
            </select>
          </span>
          <span class="pp-field-hint">原生 select 共用同一套像素外框与焦点环</span>
        </div>
      </div>
      <div class="pp-master-card">
        <div class="pp-master-row">
          <details class="pp-pop">
            <summary class="pp-btn pp-btn--sm" aria-haspopup="listbox">弹层式下拉 · 展开 / 收起</summary>
            <div class="pp-pop-panel">
              <span class="pp-label">常用波段</span>
              <div class="pp-context-menu" role="listbox" aria-label="常用波段">
                <button class="pp-context-item" type="button" data-pp-toast="已选择 · 1.800 MHz · 160 m">1.800 MHz · 160 m</button>
                <button class="pp-context-item" type="button" data-pp-toast="已选择 · 7.050 MHz · 40 m">7.050 MHz · 40 m</button>
                <button class="pp-context-item" type="button" data-pp-toast="已选择 · 14.200 MHz · 20 m">14.200 MHz · 20 m</button>
                <button class="pp-context-item" type="button" data-pp-toast="已选择 · 21.200 MHz · 15 m">21.200 MHz · 15 m</button>
                <button class="pp-context-item" type="button" disabled>430.000 MHz · UHF（禁用）</button>
              </div>
            </div>
          </details>
          <span class="pp-master-note">分组下拉 · 键盘 ↓↑ 移动 · Enter/Space 选中 · Esc 收起 · 焦点留触发器</span>
        </div>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">04 / Field 四态</h2><span class="pp-meta">DEFAULT · HINT · ERROR · DISABLED</span></div>
      <div class="pp-master-card">
        <div class="pp-master-grid pp-master-grid--2">
          <div class="pp-field">
            <label class="pp-field-label" for="kp-f1">呼号 / REQUIRED</label>
            <input class="pp-input" id="kp-f1" value="BA4ST" autocomplete="off">
            <span class="pp-field-hint">大写字母与数字 · hint</span>
          </div>
          <div class="pp-field">
            <label class="pp-field-label" for="kp-f2">频率 / ERROR</label>
            <input class="pp-input" id="kp-f2" value="99.9" inputmode="decimal" aria-invalid="true" aria-describedby="kp-f2-err" data-pp-freq="kp-f2-err" autocomplete="off">
            <span class="pp-field-err" id="kp-f2-err">超出 1.8–28 MHz · 红描边 + 标签同步转红</span>
          </div>
          <div class="pp-field">
            <label class="pp-field-label" for="kp-f3">备注 / DISABLED</label>
            <input class="pp-input" id="kp-f3" value="只读禁用" disabled>
            <span class="pp-field-hint">禁用不与错误态同现</span>
          </div>
          <div class="pp-field">
            <label class="pp-field-label" for="kp-f4">波段 / HINT</label>
            <input class="pp-input" id="kp-f4" value="14.200" placeholder="输入频率…">
            <span class="pp-field-hint">标签 12px · 间距 6px · Label 必须带 for</span>
          </div>
        </div>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">05 / RadioGroup · LED 指示灯</h2><span class="pp-meta">4 TONES × 3 STATES</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        <article class="pp-master-card">
          <span class="pp-label">RADIOGROUP</span>
          <div class="pp-check-group" role="radiogroup" aria-label="执照等级">
            <button class="pp-choice" type="button" role="radio" aria-checked="true" data-shape="radio"><span class="pp-choice-box" aria-hidden="true"></span>A 类</button>
            <button class="pp-choice" type="button" role="radio" aria-checked="false" data-shape="radio"><span class="pp-choice-box" aria-hidden="true"></span>B 类</button>
            <button class="pp-choice" type="button" role="radio" aria-checked="false" data-shape="radio"><span class="pp-choice-box" aria-hidden="true"></span>C 类</button>
          </div>
          <p class="pp-master-note">与 ChipGroup 的判据：下面那块是「换了一块」还是「过滤同一份数据」；前者用 Tabs，后者用 ChipGroup。</p>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">LED / TONE × STATE</span>
          <div class="pp-kit-grid-4" style="gap:8px">
            <div class="pp-master-card">
              <span class="pp-label">RX</span>
              <span class="pp-master-row"><span class="pp-lamp" data-off="1" style="--lamp:var(--mint)"></span><span class="pp-label">OFF</span></span>
              <span class="pp-master-row"><span class="pp-lamp" style="--lamp:var(--mint)"></span><span class="pp-label">ON</span></span>
              <span class="pp-master-row"><span class="pp-lamp" data-blink="1" style="--lamp:var(--mint)"></span><span class="pp-label">BLINK</span></span>
            </div>
            <div class="pp-master-card">
              <span class="pp-label">TX</span>
              <span class="pp-master-row"><span class="pp-lamp" data-off="1" style="--lamp:var(--verm)"></span><span class="pp-label">OFF</span></span>
              <span class="pp-master-row"><span class="pp-lamp" style="--lamp:var(--verm)"></span><span class="pp-label">ON</span></span>
              <span class="pp-master-row"><span class="pp-lamp" data-blink="1" style="--lamp:var(--verm)"></span><span class="pp-label">BLINK</span></span>
            </div>
            <div class="pp-master-card">
              <span class="pp-label">WARN</span>
              <span class="pp-master-row"><span class="pp-lamp" data-off="1" style="--lamp:var(--amber)"></span><span class="pp-label">OFF</span></span>
              <span class="pp-master-row"><span class="pp-lamp" style="--lamp:var(--amber)"></span><span class="pp-label">ON</span></span>
              <span class="pp-master-row"><span class="pp-lamp" data-blink="1" style="--lamp:var(--amber)"></span><span class="pp-label">BLINK</span></span>
            </div>
            <div class="pp-master-card">
              <span class="pp-label">INFO</span>
              <span class="pp-master-row"><span class="pp-lamp" data-off="1" style="--lamp:var(--cobalt)"></span><span class="pp-label">OFF</span></span>
              <span class="pp-master-row"><span class="pp-lamp" style="--lamp:var(--cobalt)"></span><span class="pp-label">ON</span></span>
              <span class="pp-master-row"><span class="pp-lamp" data-blink="1" style="--lamp:var(--cobalt)"></span><span class="pp-label">BLINK</span></span>
            </div>
          </div>
          <p class="pp-master-note">LED 状态差异不靠颜色单独承载：OFF / ON / BLINK 有文字标签；BLINK 只给进行中，降级常亮。</p>
        </article>
      </div>
    </section>
  </div>`
});
