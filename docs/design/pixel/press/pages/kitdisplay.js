PRESS.register({
  path: '/_spec/display',
  title: '只读展示 · 数据形态',
  group: '全局与组件',
  signature: 'kit',
  custom: true,
  render: () => `
  <div class="pp-master pp-kit">
    <header class="pp-master-hero">
      <span class="pp-kicker">GLOBAL KIT · K07 / S9 KITDISPLAY</span>
      <h1 class="pp-master-title pp-kit-title">只读展示 · 数据形态</h1>
      <p class="pp-master-lede">补齐只读与可编辑必须一眼可分的组件族：Readout / Badge / Tile / Formula / QRow / TableDensity / Progress / Skeleton，与 S9 的 K07 展示板对应。</p>
      <span class="pp-tag">KIT / DISPLAY</span>
    </header>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">01 / 只读 ≠ 可编辑</h2><span class="pp-meta">READOUT · INPUT</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        <article class="pp-master-card">
          <span class="pp-label">READOUT / 只读结果条</span>
          <div class="pp-screen" style="margin-top:0;padding:12px">
            <div class="pp-screen-top"><span class="pp-caption">半波振子单臂</span><span class="pp-caption">λ / 2</span></div>
            <div class="pp-num">10.03<span class="pp-unit"> m</span></div>
          </div>
          <p>只读结果：2px 墨框 + 半调点阵底 + 等宽像素数字；不用输入框假装读数。</p>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">INPUT / 可编辑</span>
          <div class="pp-field" style="margin-top:4px">
            <label class="pp-field-label" for="kd-freq">频率 / MHz</label>
            <input class="pp-input" id="kd-freq" value="14.200" inputmode="decimal" aria-label="可编辑频率">
            <span class="pp-field-hint">可编辑控件有悬停描边、焦点虚线环与错误态；与只读结果条不同形</span>
          </div>
          <p>只读与可编辑若同形，用户会去点它；这是必须避免的第一类混淆。</p>
        </article>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">02 / Badge 静态 vs Chip 可点</h2><span class="pp-meta">STATIC · INTERACTIVE</span></div>
      <div class="pp-master-card">
        <div class="pp-master-row">
          <span class="pp-label" style="min-width:96px">BADGE</span>
          <span class="pp-tag">REG</span>
          <span class="pp-tag" data-tone="quiet">S9 PASS</span>
          <span class="pp-tag" data-tone="good">CLEAR</span>
          <span class="pp-tag" data-tone="open">GOLD</span>
          <span class="pp-master-note">静态标记，不响应点击</span>
        </div>
        <div class="pp-master-row">
          <span class="pp-label" style="min-width:96px">CHIP</span>
          <div class="pp-check-group" role="radiogroup" aria-label="波段">
            <button class="pp-chip" type="button" role="radio" aria-checked="true">BAND A</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="false">BAND B</button>
          </div>
          <button class="pp-chip" type="button" aria-pressed="false">可切换</button>
          <span class="pp-master-note">可点控件：悬停 / 按下 / 选中 / 禁用都有状态</span>
        </div>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">03 / Tile · Formula · Stat</h2><span class="pp-meta">SMALL BLOCKS</span></div>
      <div class="pp-grid-3">
        <div class="pp-stat-card"><span class="pp-label">λ 波长</span><span class="pp-num pp-num--sm">21.13<span class="pp-unit"> m</span></span><span class="pp-stat-line"></span></div>
        <div class="pp-stat-card"><span class="pp-label">L 单臂</span><span class="pp-num pp-num--sm">10.03<span class="pp-unit"> m</span></span><span class="pp-stat-line"></span></div>
        <div class="pp-stat-card" data-tone="mint"><span class="pp-label">总长</span><span class="pp-num pp-num--sm">20.06<span class="pp-unit"> m</span></span><span class="pp-stat-line"></span></div>
      </div>
      <div class="pp-master-card">
        <span class="pp-label">FORMULA / 等宽墨色，不用行动色</span>
        <pre class="pp-master-code">L = (300 / f) × k / 2   ·   SWR = (1 + |Γ|) / (1 − |Γ|)</pre>
        <p>公式是只读文本，不是控件；不写按钮描边，也不加悬浮位移。</p>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">04 / QRow · 题目卡族</h2><span class="pp-meta">QUESTION · OPTION · FACTS</span></div>
      <div class="pp-panel pp-panel--inner">
        <div class="pp-inner">
          <div class="pp-master-row">
            <span class="pp-tag">Q 024</span>
            <span class="pp-tag" data-tone="quiet">REG</span>
            <span class="pp-tag" data-tone="good">已收录</span>
          </div>
          <p style="margin:12px 0 10px;font-size:18px;line-height:1.55">关于在 14.200 MHz 附近进行业余无线电通信，下列说法正确的是？</p>
          <div class="pp-options" role="radiogroup" aria-label="选项">
            <button class="pp-option" type="button" role="radio" aria-checked="false" data-state="off"><span>A</span>在指定的业余业务频段内工作，且不干扰其他业务</button>
            <button class="pp-option" type="button" role="radio" aria-checked="false" data-state="off"><span>B</span>任意频率上均可发射，只要功率不超过 5 W</button>
            <button class="pp-option" type="button" role="radio" aria-checked="false" data-state="off"><span>C</span>只在夜间工作即可，不需要考虑频段划分</button>
            <button class="pp-option" type="button" role="radio" aria-checked="false" data-state="off"><span>D</span>只要持有操作证书即可在所有业务频段发射</button>
          </div>
          <div class="pp-question-foot">
            <span class="pp-note">选项组内单选；选中态 = 钴蓝内轨 + 浅底，答案标记保留薄荷色。</span>
            <span class="pp-links"><a href="#/_spec/forms">关联表单板 →</a><a href="#/_spec/states">状态矩阵 →</a></span>
          </div>
        </div>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">05 / 表格密度 · 排序 · 空态</h2><span class="pp-meta">TABLE DENSITY · SORTORDER</span></div>
      <div class="pp-master-card">
        <div class="pp-master-row">
          <span class="pp-label" style="min-width:60px">密度</span>
          <div class="pp-check-group" role="radiogroup" aria-label="表格密度">
            <button class="pp-chip" type="button" role="radio" aria-checked="false" data-pp-set="#kd-table" data-pp-attr="data-density" data-pp-value="compact">COMPACT 4/6</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="true" data-pp-set="#kd-table" data-pp-attr="data-density" data-pp-value="default">STANDARD 6/8</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="false" data-pp-set="#kd-table" data-pp-attr="data-density" data-pp-value="loose">LOOSE 10/12</button>
          </div>
          <span class="pp-master-note">行数 ≥ 15 用紧凑档；点表头切 aria-sort 三态并重排</span>
        </div>
        <table class="pp-table" id="kd-table" aria-label="展示数据样例">
          <thead>
            <tr>
              <th scope="col" data-sort aria-sort="none">呼号 / CALL</th>
              <th scope="col" data-sort aria-sort="none">波段</th>
              <th scope="col" data-sort aria-sort="none">S 表</th>
            </tr>
          </thead>
          <tbody>
            <tr data-row="1" aria-selected="false"><td>BA4ST</td><td>20 m / 14.200</td><td data-num="1">S9</td></tr>
            <tr data-row="1" aria-selected="false"><td>K3XYZ</td><td>40 m / 7.050</td><td data-num="1">S7</td></tr>
            <tr data-row="1" aria-selected="false"><td>JA1ABC</td><td>15 m / 21.200</td><td data-num="1">S9</td></tr>
          </tbody>
        </table>
        <div class="pp-empty-block" style="margin-top:10px">TABLE EMPTY · 没有匹配的记录</div>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">06 / Separator · Progress · Skeleton</h2><span class="pp-meta">READ-ONLY STATES</span></div>
      <div class="pp-master-grid pp-master-grid--3">
        <article class="pp-master-card">
          <span class="pp-label">SEPARATOR</span>
          <hr class="pp-kit-rule">
          <p>2px 冷描边，只作分隔，不承担层级。</p>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">PROGRESS / data-low</span>
          <span class="pp-lab-xp" style="max-width:100%"><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i data-lit="1"></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
          <p>role=progressbar · aria-valuenow；低水位转朱红警示。</p>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">SKELETON</span>
          <div class="pp-field">
            <span class="pp-skel" style="width:100%"></span>
            <span class="pp-skel" style="width:72%"></span>
            <span class="pp-skel" style="width:88%"></span>
          </div>
          <p>按三位数字预留宽度；降级为静态条纹。</p>
        </article>
      </div>
    </section>
  </div>`
});
