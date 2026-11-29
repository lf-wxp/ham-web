/* S9 CONSOLE · s9/src/pages/home.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
S9.B.home = () => `
  ${F.frame('首页')}
  <div class="s9-page s9-home" data-enter="1" data-offscreen="0">
    <div class="s9-hero s9-home-hero" ${S9.attrI(1)}>
      <div class="s9-stack s9-home-copy" style="gap: 14px">
        <span class="s9-label">ON AIR / 今日值机 · 频率 — MHz · BAND ${S9.state.band}</span>
        ${F.note('频率需 CAT 读数；无串口时保持 —，不伪造。')}
        <h2 class="s9-hero-title s9-display">从第一道题，<br>到你的<em>操作证</em></h2>
        <div class="s9-hero-copy">
          ${F.note('无需注册 · 进度只存在本机')}
          ${F.btn(S9.t('start'), { act: 'go', board: 'practice', variant: 'accent', tx: 1 })}
          <span class="s9-key">↵</span>
        </div>
        <div class="s9-row s9-home-eq" style="gap: 16px">${F.led('rx', 'RX 接收中')}${F.led('tx', 'TX 待发射')}${F.led('info', 'S9 合格线')}</div>
      </div>
      <div class="s9-tower s9-tower--hero s9-home-art">${F.tower()}</div>
    </div>
    <div class="s9-hero-line" ${S9.attrI(2)}></div>

    <div class="s9-cols" style="--cols: 5fr 7fr" ${S9.attrI(3)} data-home-reveal="1" data-reveal-key="sig">
      <div class="s9-panel">${F.panelHead('备考信号 / S-METER', 'PASS LINE S9')}
        <div class="s9-panel-body">${F.meter()}</div></div>
      <div class="s9-panel">${F.panelHead('知识频谱 / 10 分类', '1.8–28 MHz')}
        <div class="s9-panel-body">${F.spectrum()}<div class="s9-row" style="margin-top: 10px">${F.btn('扫描并重排', { act: 'scan', small: true, variant: 'outline' })}</div></div></div>
    </div>

    <div class="s9-cols" style="--cols: 1fr 1fr" ${S9.attrI(4)} data-home-reveal="1" data-reveal-key="rec">
      <div class="s9-panel">${F.panelHead('今日开台 / 三件事', 'DAILY CHECKLIST')}
        <div class="s9-panel-body" style="padding: 0">
          <div class="s9-task-row">${F.led('rx', '已完成')}<span>分类练题 20 题</span>${F.note('12 min')}<span class="s9-task-arrow">${F.iconSvg('chevronRight', { className: 's9-ico-inline' })}</span></div>
          <div class="s9-task-row">${F.led('tx', '待发射')}<span>今日挑战</span>${F.note('10 题')}<span class="s9-task-arrow">${F.iconSvg('chevronRight', { className: 's9-ico-inline' })}</span></div>
          <div class="s9-task-row">${F.led('info', '随时可做')}<span>错题排查</span>${F.note('32 条')}<span class="s9-task-arrow">${F.iconSvg('chevronRight', { className: 's9-ico-inline' })}</span></div>
        </div></div>
      <div class="s9-panel">${F.panelHead('学习记录 / 近 7 天', 'WATERFALL · 单位：题')}
        <div class="s9-panel-body s9-stack">
          <div class="s9-row" style="gap: 22px"><div>${F.label('已答题数')}<div class="s9-num" style="font-size: 22px" data-count="1 284">1 284</div></div><div>${F.label('连续天数')}<div class="s9-num" style="font-size: 22px"><span data-count="18">18</span> d</div></div></div>
          ${F.waterfall(5, 28, 2)}
          <div class="s9-wf-legend">${F.label('低')}<i style="background:var(--surface-2)"></i><i data-lv="1" style="background:var(--blue-flash)"></i><i data-lv="2" style="background:var(--green-lv2)"></i><i data-lv="3" style="background:var(--gold)"></i><i data-lv="4" style="background:var(--accent)"></i>${F.label('高')}</div>
        </div></div>
    </div>

    <div class="s9-section" ${S9.attrI(5)} data-home-reveal="1" data-reveal-key="live">
      ${F.sectionHead('实时传播', '每项一条细波形 · 更新于 <span class="s9-mono" data-home-clock>08:42 UTC</span>')}
      <div class="s9-cols" style="--cols: repeat(3, 1fr)">
        ${[['太阳通量', 'SFI 142', 'GOOD'], ['地磁', 'Kp 2', 'QUIET'], ['20 m 波段', 'OPEN', 'S7']].map(([a, b, c], i) => `<div class="s9-card s9-home-live-card" data-live="${i}"><div class="s9-spread"><span class="s9-label">${a}</span><span class="s9-tag ${i === 0 ? 's9-tag--accent' : ''}">${c}</span></div><div class="s9-num" style="font-size: 20px; margin: 6px 0" data-count="${b}">${b}</div>${F.bars([30, 45, 38, 62, 55, 70, 48].map(v => v + i * 4))}</div>`).join('')}
      </div>
    </div>

    <div class="s9-section" ${S9.attrI(6)} data-home-reveal="1" data-reveal-key="quick">
      ${F.sectionHead('快速入口', '不等大 Bento · 只一块带橙描边')}
      <div class="s9-bento">
        ${[['模拟考', 'TX WINDOW · 40 题 / 60 min', 'go', 'exam'], ['错题本', 'QRM 32 条待排查', 'go', 'mistakes'], ['频谱实验室', 'RUN / STOP · 波形与瀑布', 'go', 'lab'], ['学习统计', '28 天值机日志', 'go', 'progress'], ['备考速查', '法规 / 公式 / 术语', 'go', 'reference']].map(([a, b, act, board], i) => `<button class="s9-bento-cell" data-act="${act}" data-board="${board}" data-accent="${i === 0 ? '1' : '0'}"><span class="s9-label">${pad(i + 1)} / QUICK</span><span style="font-size: 14px; font-weight: 600">${a}</span><span class="s9-note">${b}</span><span class="s9-mono s9-glyph" style="margin-top: auto; color: var(--accent)">${F.iconSvg('external', { className: 's9-ico-inline' })}</span></button>`).join('')}
      </div>
    </div>

    <div class="s9-spread" ${S9.attrI(7)} data-home-reveal="1" data-reveal-key="closing" style="border-top: 1px solid var(--line); padding-top: 16px">
      <div><div class="s9-h" style="font-size: 18px">今天，先把信号调到 S9</div><div class="s9-note">一次 10 分钟的定时练习，就够了</div></div>
      ${F.btn('每日挑战', { act: 'go', board: 'practice', variant: 'outline' })}
    </div>
  </div>`;
