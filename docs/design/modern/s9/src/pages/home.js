/* S9 CONSOLE · s9/src/pages/home.js · 逻辑模块见 docs/design/modern/s9-console-design-structure.md */

/* ---------- 首页传播模拟：与 modern UI 的 PropagationLab 同一套取值与公式 ----------
   输入是频率（0–1000 对数刻度）/ 功率 / 天线高度 / 昼夜，输出方式、覆盖、参考点损耗、
   波长与质量。公式只表达各变量把结果往哪边推，是教学示意，不是链路预算；完整口径见
   `crates/core/src/propagation.rs` 与 `data/i18n/zh/home.json` 的 home.prop-* 词条。 */
S9.LAB = {
  FREQ_MIN_MHZ: 0.1,
  FREQ_MAX_MHZ: 10000,
  FREQ_INDEX_MAX: 1000,
  POWER_MIN_KW: 1,
  POWER_MAX_KW: 100,
  HEIGHT_MIN_M: 10,
  HEIGHT_MAX_M: 300,
  GROUND_Y: 200,
  TX_X: 210,
  RX1_X: 302,
  RX2_X: 368,
};
S9.LAB_MODE_LABEL = { ground: '地波', sky: '天波', space: '空间波' };
/* 切换方式时的代表频率：1.2 MHz（中波，地波主导）/ 12 MHz（短波）/ 450 MHz（UHF）。 */
S9.LAB_MODE_PRESET = { ground: 1.2, sky: 12, space: 450 };
S9.LAB_DISCLAIMER = '教学示意值：覆盖与损耗用于对比三种传播方式；损耗是标注参考距离处的自由空间损耗，不是链路预算或传播预测。';

S9.labFreqFromIndex = (index) => S9.LAB.FREQ_MIN_MHZ
  * Math.pow(S9.LAB.FREQ_MAX_MHZ / S9.LAB.FREQ_MIN_MHZ, clamp(index, 0, S9.LAB.FREQ_INDEX_MAX) / S9.LAB.FREQ_INDEX_MAX);
S9.labIndexFromFreq = (freq) => Math.log(clamp(freq, S9.LAB.FREQ_MIN_MHZ, S9.LAB.FREQ_MAX_MHZ) / S9.LAB.FREQ_MIN_MHZ)
  / Math.log(S9.LAB.FREQ_MAX_MHZ / S9.LAB.FREQ_MIN_MHZ) * S9.LAB.FREQ_INDEX_MAX;

/* 显示先按精度舍入、再决定单位：0.9996 MHz 显示成 1.00 MHz，不是 1000 kHz。 */
S9.labFreqText = (freqMhz) => {
  let f = freqMhz;
  if (f < 1) {
    const khz = Math.round(f * 1000);
    if (khz < 1000) return `${khz} kHz`;
    f = 1;
  }
  if (f < 10) {
    const mhz = Math.round(f * 100) / 100;
    if (mhz < 10) return `${mhz.toFixed(2)} MHz`;
    f = 10;
  }
  if (f < 1000) {
    const mhz = Math.round(f);
    if (mhz < 1000) return `${mhz} MHz`;
    f = 1000;
  }
  return `${(f / 1000).toFixed(2)} GHz`;
};

S9.labDistText = (km) => `${Math.round(km)} km`;

S9.labWaveText = (meters) => {
  let m = meters;
  if (m < 10) {
    const r = Math.round(m * 100) / 100;
    if (r < 10) return `${r.toFixed(2)} m`;
    m = 10;
  }
  if (m < 1000) {
    const r = Math.round(m * 10) / 10;
    if (r < 1000) return `${r.toFixed(1)} m`;
    m = 1000;
  }
  return `${(m / 1000).toFixed(1)} km`;
};

S9.labState = {
  freqIndex: S9.labIndexFromFreq(S9.LAB_MODE_PRESET.sky),
  powerKw: 30,
  heightM: 80,
  night: true,
};

/* 天线高度决定塔高：10 m 时 80px，300 m 时 140px（viewBox 坐标）。 */
S9.labMast = () => 80
  + (clamp(S9.labState.heightM, S9.LAB.HEIGHT_MIN_M, S9.LAB.HEIGHT_MAX_M) - S9.LAB.HEIGHT_MIN_M)
  / (S9.LAB.HEIGHT_MAX_M - S9.LAB.HEIGHT_MIN_M) * 60;

S9.labReading = () => {
  const s = S9.labState;
  const freq = S9.labFreqFromIndex(s.freqIndex);
  const power = clamp(s.powerKw, S9.LAB.POWER_MIN_KW, S9.LAB.POWER_MAX_KW);
  const height = clamp(s.heightM, S9.LAB.HEIGHT_MIN_M, S9.LAB.HEIGHT_MAX_M);
  const mode = freq < 3 ? 'ground' : freq < 30 ? 'sky' : 'space';
  let coverage;
  let quality;
  if (mode === 'ground') {
    coverage = clamp(72 * Math.sqrt(power) / Math.pow(freq, 0.22), 30, 1800);
    quality = clamp(52 + power * 0.32 - freq * 3, 20, 98);
  } else if (mode === 'sky') {
    coverage = clamp((s.night ? 3100 : 1900) + power * 5 - (freq - 3) * 18, 500, 7000);
    quality = clamp((s.night ? 82 : 58) + power * 0.14 - Math.abs(freq - 10) * 0.8, 25, 98);
  } else {
    coverage = clamp(4.12 * (Math.sqrt(height) + Math.sqrt(20)) * (1 + Math.log10(power + 1) * 0.12) * 1.05, 10, 1200);
    quality = clamp(66 + height * 0.08 + power * 0.12 - freq / 250, 25, 98);
  }
  const referenceKm = Math.max(coverage * 0.28, 1);
  const lossDb = 32.44 + 20 * Math.log10(freq) + 20 * Math.log10(referenceKm);
  return {
    mode,
    freqMhz: freq,
    wavelengthM: 300 / freq,
    coverageKm: coverage,
    referenceKm,
    lossDb,
    qualityPct: quality,
  };
};

S9.labSetRange = (key, value) => {
  if (!Number.isFinite(value)) return;
  const s = S9.labState;
  if (key === 'freq') s.freqIndex = clamp(value, 0, S9.LAB.FREQ_INDEX_MAX);
  else if (key === 'power') s.powerKw = clamp(value, S9.LAB.POWER_MIN_KW, S9.LAB.POWER_MAX_KW);
  else if (key === 'height') s.heightM = clamp(value, S9.LAB.HEIGHT_MIN_M, S9.LAB.HEIGHT_MAX_M);
  S9.labPaint();
};

S9.labPickMode = (mode) => {
  const freq = S9.LAB_MODE_PRESET[mode];
  if (!freq) return;
  S9.labState.freqIndex = S9.labIndexFromFreq(freq);
  S9.labPaint();
};

S9.labPickPeriod = (night) => {
  S9.labState.night = !!night;
  S9.labPaint();
};

/* 只改当前板的 DOM，不重建整板：拖动共享滑杆时焦点与指针捕获都不丢。 */
S9.labPaint = (root = $('#board .s9-home')) => {
  const lab = root ? $('[data-lab]', root) : null;
  if (!lab) return;
  const s = S9.labState;
  const r = S9.labReading();
  const mast = S9.labMast();
  const top = S9.LAB.GROUND_Y - mast;
  const freqText = S9.labFreqText(r.freqMhz);
  const setOut = (key, text) => {
    const el = $(`[data-lab-out="${key}"]`, lab);
    if (el) el.textContent = text;
  };

  setOut('live', `${S9.LAB_MODE_LABEL[r.mode]} · ${freqText} · ${Math.round(s.powerKw)} kW`);
  setOut('freq', freqText);
  setOut('power', `${Math.round(s.powerKw)} kW`);
  setOut('height', `${Math.round(s.heightM)} m`);
  setOut('coverage', S9.labDistText(r.coverageKm));
  setOut('loss', `${Math.round(r.lossDb)} dB`);
  setOut('wavelength', S9.labWaveText(r.wavelengthM));
  setOut('quality', `${Math.round(r.qualityPct)}%`);
  setOut('ref', S9.labDistText(r.referenceKm));
  setOut('loss-ref', `@ ${S9.labDistText(r.referenceKm)}`);

  const dot = $('.s9-lab-dot', lab);
  if (dot) dot.dataset.mode = r.mode;

  $$('[data-act="lab-mode"]', lab).forEach((el) => {
    const on = el.dataset.mode === r.mode;
    el.dataset.on = on ? '1' : '0';
    el.setAttribute('aria-pressed', String(on));
  });
  $$('[data-act="lab-period"]', lab).forEach((el) => {
    const on = s.night === (el.dataset.period === 'night');
    el.dataset.on = on ? '1' : '0';
    el.setAttribute('aria-pressed', String(on));
  });

  const scene = $('[data-lab-scene]', lab);
  if (scene) {
    scene.dataset.night = s.night ? '1' : '0';
    scene.setAttribute('aria-label', `无线电传播示意：${S9.LAB_MODE_LABEL[r.mode]} · ${freqText}，示意覆盖 ${S9.labDistText(r.coverageKm)}`);
    $$('[data-lab-iono]', scene).forEach((el) => {
      const solid = el.dataset.labIono === 'solid';
      el.setAttribute('opacity', r.mode === 'sky' ? (solid ? '.8' : '.45') : (solid ? '.28' : '.16'));
    });
    $$('[data-lab-wave]', scene).forEach((el) => {
      el.dataset.active = el.dataset.labWave === r.mode ? '1' : '0';
    });

    const sky = `M210 ${top.toFixed(1)} C232 ${(top - 24).toFixed(1)} 252 84 274 76 C308 84 342 150 368 196`;
    $$('[data-lab-sky-path]', scene).forEach((el) => el.setAttribute('d', sky));
    const space = `M210 ${top.toFixed(1)} Q262 ${(top - 20).toFixed(1)} 302 194`;
    $$('[data-lab-space-path]', scene).forEach((el) => el.setAttribute('d', space));
    $$('[data-lab-space-echo]', scene).forEach((el) => el.setAttribute('d', `M210 ${top.toFixed(1)} Q292 ${(top + 50).toFixed(1)} 404 196`));

    const mastBody = $('[data-lab-mast]', scene);
    if (mastBody) mastBody.setAttribute('d', `M196 ${S9.LAB.GROUND_Y} L210 ${top.toFixed(1)} L224 ${S9.LAB.GROUND_Y}`);
    $$('[data-lab-rung]', scene).forEach((el) => {
      const at = Number(el.dataset.labRung) / 5;
      el.setAttribute('d', `M${(S9.LAB.TX_X - 14 + at * 14).toFixed(1)} ${(S9.LAB.GROUND_Y - mast * at).toFixed(1)} L${(S9.LAB.TX_X + 14 - at * 14).toFixed(1)} ${(S9.LAB.GROUND_Y - mast * at).toFixed(1)}`);
    });
    $$('[data-lab-beacon], [data-lab-beacon-ring], [data-lab-ring-echo], [data-lab-ring]', scene).forEach((el) => {
      el.setAttribute('cy', top.toFixed(1));
    });
    $$('[data-lab-ring]', scene).forEach((el) => {
      el.setAttribute('stroke-opacity', (0.28 + s.powerKw / 260).toFixed(3));
    });
  }

  const ranges = [
    ['freq', s.freqIndex, freqText],
    ['power', s.powerKw, `${Math.round(s.powerKw)} kW`],
    ['height', s.heightM, `${Math.round(s.heightM)} m`],
  ];
  ranges.forEach(([key, value, text]) => {
    const slider = $(`[data-lab-range="${key}"]`, lab);
    if (slider) S9.syncSliderDom(slider, value, text);
  });
};

S9.B.home = () => `
  ${F.frame('首页')}
  <div class="s9-page s9-home" data-enter="1" data-offscreen="0">
    <div class="s9-hero s9-home-hero" ${S9.attrI(1)}>
      <div class="s9-home-copy">
        <span class="s9-home-kicker"><span class="s9-label">ON AIR / 今日值机 · ${S9.state.band === '全部' ? '全部' : `${S9.state.band} 类`}</span></span>
        <h2 class="s9-hero-title s9-display">从第一道题，<br>到你的<em>操作证</em></h2>
        <p class="s9-home-lede">无需注册，进度只存在本机。题库、模拟考、错题与卡片都在一次值机里。</p>
        <div class="s9-hero-copy">
          ${F.btn(S9.t('start'), { act: 'go', board: 'practice', variant: 'accent', tx: 1 })}
          <span class="s9-key">↵</span>
          ${F.btn('自定义组卷', { act: 'go', board: 'exam', noArrow: true, extra: 'title="示意：产品跳 /exam?mode=custom"' })}
        </div>
        <div class="s9-row s9-home-eq">${F.led('rx', 'RX 接收中')}${F.led('tx', 'TX 待发射')}${F.led('info', 'S9 合格线')}</div>
        <div class="s9-home-copy-side">
          <div class="s9-home-operator">
            ${F.label('OPERATOR · LV 07')}
            <span class="s9-home-xp" role="progressbar" aria-label="经验" aria-valuemin="0" aria-valuemax="100" aria-valuenow="52">
              ${Array.from({ length: 16 }, (_, i) => `<i data-lit="${i < 9 ? '1' : '0'}"></i>`).join('')}
            </span>
            ${F.note('42 / 80 XP')}
            ${F.note('今日 24 · 连续 6 d')}
          </div>
          <div class="s9-home-legend">
            <span><i style="--l:var(--accent)"></i>地波 · &lt; 3 MHz</span>
            <span><i style="--l:var(--violet)"></i>天波 · 3–30 MHz</span>
            <span><i style="--l:var(--blue)"></i>空间波 · &gt; 30 MHz</span>
          </div>
        </div>
        <div class="s9-home-band">
          ${F.label('BAND · 题库')}
          <span class="s9-home-band-group" role="group" aria-label="题库类别">
            ${['A', 'B', 'C'].map(b => F.chip(`${b} 类`, {
              act: 'band',
              data: { band: b },
              on: S9.state.band === b,
              extra: `aria-pressed="${S9.state.band === b}"`,
            })).join('')}
          </span>
          ${F.select({
            id: 'home-bank-version',
            label: '选择题库版本',
            value: '2025 年 10 月版',
            options: ['2025 年 10 月版'],
          })}
          ${F.btn(F.iconSvg('refresh'), { act: 'bank-refresh', small: true, icon: true, noArrow: true, ariaLabel: '刷新题库版本' })}
        </div>
      </div>
      ${F.propLab()}
    </div>
    <div class="s9-hero-line" ${S9.attrI(2)}></div>

    <div class="s9-cols" style="--cols: 5fr 7fr" ${S9.attrI(3)} data-home-reveal="1" data-reveal-key="sig">
      ${F.panel('', '', `${F.meter()}`, { bodyClassName: '', head: F.panelHead('备考信号 / S-METER', 'PASS LINE S9') })}
      ${F.panel('', '', `${F.spectrum()}<div class="s9-row" style="margin-top: 10px">${F.btn('扫描并重排', { act: 'scan', small: true, variant: 'outline' })}</div>`, { bodyClassName: '', head: F.panelHead('知识频谱 / 10 分类', '1.8–28 MHz') })}
    </div>

    <div class="s9-cols" style="--cols: 1fr 1fr" ${S9.attrI(4)} data-home-reveal="1" data-reveal-key="rec">
      ${F.panel('', '', `
        <div class="s9-panel-body" style="padding: 0">
          <div class="s9-task-row">${F.led('rx', '已完成')}<span>分类练题 20 题</span>${F.note('12 min')}<span class="s9-task-arrow">${F.iconSvg('chevronRight', { className: 's9-ico-inline' })}</span></div>
          <div class="s9-task-row">${F.led('tx', '待发射')}<span>今日挑战</span>${F.note('10 题')}<span class="s9-task-arrow">${F.iconSvg('chevronRight', { className: 's9-ico-inline' })}</span></div>
          <div class="s9-task-row">${F.led('info', '随时可做')}<span>错题排查</span>${F.note('32 条')}<span class="s9-task-arrow">${F.iconSvg('chevronRight', { className: 's9-ico-inline' })}</span></div>
        </div>`, { rawBody: true, head: F.panelHead('今日开台 / 三件事', 'DAILY CHECKLIST') })}
      ${F.panel('', '', `
          <div class="s9-row" style="gap: 22px"><div>${F.label('已答题数')}<div class="s9-num" style="font-size: 22px" data-count="1 284">1 284</div></div><div>${F.label('连续天数')}<div class="s9-num" style="font-size: 22px"><span data-count="18">18</span> d</div></div></div>
          ${F.waterfall(5, 28, 2)}
          <div class="s9-wf-legend">${F.label('低')}<i style="background:var(--surface-2)"></i><i data-lv="1" style="background:var(--blue-flash)"></i><i data-lv="2" style="background:var(--green-lv2)"></i><i data-lv="3" style="background:var(--gold)"></i><i data-lv="4" style="background:var(--accent)"></i>${F.label('高')}</div>
        `, { bodyClassName: 's9-stack', head: F.panelHead('学习记录 / 近 7 天', 'WATERFALL · 单位：题') })}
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
