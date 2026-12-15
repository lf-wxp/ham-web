/* S9 CONSOLE · home-visual/propagationLab.js · F.propLab · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
/* 首页传播模拟：场景几何对齐 modern UI `kit_modern/home/{hero,propagation_lab,lab_readout}.rs`
   与 `style/modern/kit/01-base.css` 的 `.md-lab-*`；首页上半布局参考 PIXEL PRESS 首页：
   左文案纵排，右栏按「标题与状态 → 四列读数 → 场景 → 方式与昼夜 → 三列滑杆 → 说明」顺序排布，
   不再把控制条压在插画上。场景取 420×360 中有几何的 y=20–230 区间（viewBox 0 20 420 210）。三根滑杆走共享
   `F.slider`（data-lab-range），发射塔组引用带序号的 `-mast` 渐变描边。
   数值在 `pages/home.js`（S9.lab*），这里只出标记；渐变 id 带序号，避免打印栈副本同 id。 */
F.propLab = () => {
  const s = S9.labState;
  const r = S9.labReading();
  const u = `s9-lab-${++labSeq}`;
  const top = S9.LAB.GROUND_Y - S9.labMast();
  const active = (m) => (r.mode === m ? 1 : 0);
  const modeChip = (m) => F.chip(S9.LAB_MODE_LABEL[m], {
    sm: true,
    act: 'lab-mode',
    data: { mode: m },
    on: r.mode === m,
    extra: `aria-pressed="${r.mode === m}"`,
  });
  const periodChip = (text, night) => F.chip(text, {
    sm: true,
    act: 'lab-period',
    data: { period: night ? 'night' : 'day' },
    on: s.night === night,
    extra: `aria-pressed="${s.night === night}"`,
  });
  // sub：读数下一行的小字（损耗要和它的参考距离成对出现，只给 dB 会被读成覆盖距离处的损耗）。
  const readout = (key, label, value, sub = '') => `<div class="s9-lab-readout"><span class="s9-label">${label}</span><span class="s9-lab-readout-value" data-lab-out="${key}">${value}</span>${sub ? `<span class="s9-note" data-lab-out="${key}-ref">${sub}</span>` : ''}</div>`;
  const control = (key, label, min, max, step, value, text) => `<div class="s9-lab-control">
      <div class="s9-lab-control-head"><span class="s9-label">${label}</span><span class="s9-lab-control-value" data-lab-out="${key}" aria-hidden="true">${text}</span></div>
      ${F.slider({ min, max, step, value, ariaLabel: label, ariaValueText: text, data: { labRange: key } })}
    </div>`;
  const skyPath = `M210 ${top.toFixed(1)} C232 ${(top - 24).toFixed(1)} 252 84 274 76 C308 84 342 150 368 196`;
  const spacePath = `M210 ${top.toFixed(1)} Q262 ${(top - 20).toFixed(1)} 302 194`;
  const spaceEcho = `M210 ${top.toFixed(1)} Q292 ${(top + 50).toFixed(1)} 404 196`;
  const mast = S9.labMast();
  const rung = (i) => {
    const at = i / 5;
    return `M${(S9.LAB.TX_X - 14 + at * 14).toFixed(1)} ${(S9.LAB.GROUND_Y - mast * at).toFixed(1)} L${(S9.LAB.TX_X + 14 - at * 14).toFixed(1)} ${(S9.LAB.GROUND_Y - mast * at).toFixed(1)}`;
  };
  const ringOpacity = (0.28 + s.powerKw / 260).toFixed(3);
  const sceneLabel = `无线电传播示意：${S9.LAB_MODE_LABEL[r.mode]} · ${S9.labFreqText(r.freqMhz)}，示意覆盖 ${S9.labDistText(r.coverageKm)}`;

  return `
  <div class="s9-lab" data-lab>
    <div class="s9-lab-head" title="${S9.LAB_DISCLAIMER}" aria-describedby="${u}-disclaimer">
      <span class="s9-sr-only" id="${u}-disclaimer">${S9.LAB_DISCLAIMER}</span>
      <h2 class="s9-lab-title">传播模拟</h2>
      <span class="s9-lab-live">
        <i class="s9-lab-dot" data-mode="${r.mode}" aria-hidden="true"></i>
        <span data-lab-out="live">${S9.LAB_MODE_LABEL[r.mode]} · ${S9.labFreqText(r.freqMhz)} · ${Math.round(s.powerKw)} kW</span>
      </span>
    </div>

    <div class="s9-lab-readouts">
      ${readout('coverage', '示意覆盖', S9.labDistText(r.coverageKm))}
      ${readout('loss', '路径损耗', `${Math.round(r.lossDb)} dB`, `@ ${S9.labDistText(r.referenceKm)}`)}
      ${readout('wavelength', '波长', S9.labWaveText(r.wavelengthM))}
      ${readout('quality', '质量', `${Math.round(r.qualityPct)}%`)}
    </div>

    <div class="s9-tower s9-tower--hero s9-home-art s9-lab-art">
      <div class="s9-aurora" aria-hidden="true"></div>
      <svg class="s9-lab-scene" data-lab-scene viewBox="0 20 420 210" role="img" aria-label="${sceneLabel}" data-night="${s.night ? '1' : '0'}">
        <defs>
          <linearGradient id="${u}-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="var(--blue)" stop-opacity=".85"></stop>
            <stop offset="100%" stop-color="var(--violet)" stop-opacity=".1"></stop>
          </linearGradient>
          <linearGradient id="${u}-mast" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--blue)" stop-opacity=".95"></stop>
            <stop offset="100%" stop-color="var(--blue)" stop-opacity=".25"></stop>
          </linearGradient>
          <linearGradient id="${u}-horizon" gradientUnits="userSpaceOnUse" x1="8" y1="0" x2="412" y2="0">
            <stop offset="0%" stop-color="var(--violet)" stop-opacity="0"></stop>
            <stop offset="50%" stop-color="var(--blue)" stop-opacity=".55"></stop>
            <stop offset="100%" stop-color="var(--violet)" stop-opacity="0"></stop>
          </linearGradient>
          <linearGradient id="${u}-axis" gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="0" y2="230">
            <stop offset="0%" stop-color="var(--blue)" stop-opacity="0"></stop>
            <stop offset="22%" stop-color="var(--blue)" stop-opacity=".18"></stop>
            <stop offset="78%" stop-color="var(--blue)" stop-opacity=".18"></stop>
            <stop offset="100%" stop-color="var(--blue)" stop-opacity="0"></stop>
          </linearGradient>
          <radialGradient id="${u}-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="var(--lab-halo)" stop-opacity=".5"></stop>
            <stop offset="42%" stop-color="var(--violet)" stop-opacity=".14"></stop>
            <stop offset="72%" stop-color="var(--violet)" stop-opacity="0"></stop>
            <stop offset="100%" stop-color="var(--violet)" stop-opacity="0"></stop>
          </radialGradient>
        </defs>

        <!-- 几何底盘保持正圆不拉伸成椭圆：按 2:1 宽画幅收小半径，完整落在 y=20..230 内。 -->
        <circle class="s9-lab-chassis" cx="210" cy="125" r="98"></circle>
        <line class="s9-lab-axis" x1="210" y1="20" x2="210" y2="230" stroke="url(#${u}-axis)" stroke-width="1"></line>
        <circle class="s9-lab-chassis-dash" cx="210" cy="125" r="74"></circle>
        <circle class="s9-lab-halo" cx="210" cy="110" r="88" fill="url(#${u}-halo)"></circle>

        <g class="s9-lab-stars" aria-hidden="true">
          <circle cx="52" cy="50" r="1.6"></circle>
          <circle cx="96" cy="34" r="1.1"></circle>
          <circle cx="352" cy="58" r="1.6"></circle>
          <circle cx="392" cy="38" r="1.1"></circle>
          <circle cx="330" cy="26" r="1"></circle>
          <circle cx="24" cy="112" r="1"></circle>
        </g>

        <g aria-hidden="true">
          <path class="s9-lab-iono-line" data-lab-iono="solid" d="M8 66 C78 50 140 76 210 62 S342 76 412 58" opacity="${r.mode === 'sky' ? '.8' : '.28'}"></path>
          <path class="s9-lab-iono-line" data-lab-iono="dash" d="M8 82 C78 68 140 92 210 80 S342 92 412 76" stroke-dasharray="5 8" opacity="${r.mode === 'sky' ? '.45' : '.16'}"></path>
        </g>

        <path d="M0 200 L60 168 L108 186 L150 162 L210 192 L268 158 L322 188 L368 170 L420 200 Z" fill="var(--blue)" opacity=".10"></path>
        <path d="M0 200 L52 182 L96 196 L150 176 L210 198 L270 180 L330 196 L378 184 L420 200 Z" fill="var(--violet)" opacity=".12"></path>
        <path class="s9-lab-horizon" d="M8 200h404" stroke="url(#${u}-horizon)" stroke-width="1.2"></path>

        <g class="s9-lab-wave-group" data-lab-wave="ground" data-active="${active('ground')}">
          <path class="s9-lab-glow s9-lab-wave-ground" d="M196 198 C242 184 300 186 368 196"></path>
          <path class="s9-lab-wave s9-lab-wave-ground" d="M196 198 C242 184 300 186 368 196"></path>
          <path class="s9-lab-wave s9-lab-wave-ground s9-lab-wave-echo" d="M196 198 C254 176 330 190 404 196"></path>
        </g>

        <g class="s9-lab-wave-group" data-lab-wave="sky" data-active="${active('sky')}">
          <path class="s9-lab-glow s9-lab-wave-sky" data-lab-sky-path d="${skyPath}"></path>
          <path class="s9-lab-wave s9-lab-wave-sky" data-lab-sky-path d="${skyPath}"></path>
          <path class="s9-lab-wave s9-lab-wave-sky s9-lab-wave-echo" d="M274 76 C312 92 342 150 368 196"></path>
          <circle class="s9-lab-bounce" cx="274" cy="76" r="3.4"></circle>
        </g>

        <g class="s9-lab-wave-group" data-lab-wave="space" data-active="${active('space')}">
          <path class="s9-lab-glow s9-lab-wave-space" data-lab-space-path d="${spacePath}"></path>
          <path class="s9-lab-wave s9-lab-wave-space" data-lab-space-path d="${spacePath}"></path>
          <path class="s9-lab-wave s9-lab-wave-space s9-lab-wave-echo" data-lab-space-echo d="${spaceEcho}"></path>
        </g>

        <g class="s9-lab-tower" stroke="url(#${u}-mast)" aria-hidden="true">
          <rect x="${S9.LAB.TX_X - 19}" y="${S9.LAB.GROUND_Y - 4}" width="38" height="7" rx="2" fill="var(--surface-3)"></rect>
          <path data-lab-mast d="M196 ${S9.LAB.GROUND_Y} L210 ${top.toFixed(1)} L224 ${S9.LAB.GROUND_Y}"></path>
          ${[1, 2, 3, 4].map((i) => `<path class="s9-lab-tower-rung" data-lab-rung="${i}" d="${rung(i)}"></path>`).join('')}
          <circle class="s9-lab-beacon" data-lab-beacon cx="210" cy="${top.toFixed(1)}" r="4.5"></circle>
          <circle class="s9-lab-beacon-ring" data-lab-beacon-ring cx="210" cy="${top.toFixed(1)}" r="9"></circle>
          <circle class="s9-lab-ring-echo" data-lab-ring-echo cx="210" cy="${top.toFixed(1)}" r="26" opacity=".4" stroke="url(#${u}-ring)"></circle>
          <circle class="s9-lab-ring-echo" data-lab-ring-echo cx="210" cy="${top.toFixed(1)}" r="39" opacity=".22" stroke="url(#${u}-ring)"></circle>
        </g>

        <g fill="none" aria-hidden="true">
          ${[0, 1, 2].map(() => `<circle class="s9-lab-ring" data-lab-ring cx="210" cy="${top.toFixed(1)}" r="28" stroke-opacity="${ringOpacity}"></circle>`).join('')}
        </g>

        <g class="s9-lab-rx" aria-hidden="true">
          <path d="M${S9.LAB.RX1_X} 199 L${S9.LAB.RX1_X} 186 L${S9.LAB.RX1_X + 6} 181 L${S9.LAB.RX1_X + 12} 186 L${S9.LAB.RX1_X + 12} 199 Z"></path>
          <path d="M${S9.LAB.RX1_X + 6} 181 L${S9.LAB.RX1_X + 6} 170"></path>
          <circle class="s9-lab-rx-led" cx="${S9.LAB.RX1_X + 6}" cy="168" r="2.4"></circle>

          <path d="M${S9.LAB.RX2_X} 199 L${S9.LAB.RX2_X} 176 L${S9.LAB.RX2_X + 7} 170 L${S9.LAB.RX2_X + 14} 176 L${S9.LAB.RX2_X + 14} 199 Z"></path>
          <path d="M${S9.LAB.RX2_X + 7} 176 L${S9.LAB.RX2_X + 7} 158"></path>
          <circle class="s9-lab-rx-led" cx="${S9.LAB.RX2_X + 7}" cy="155" r="3"></circle>
        </g>
      </svg>
    </div>

    <div class="s9-lab-chips">
      <span class="s9-lab-group" role="group" aria-label="传播方式">
        ${modeChip('ground')}${modeChip('sky')}${modeChip('space')}
      </span>
      <span class="s9-lab-group" role="group" aria-label="电离层环境">
        ${periodChip('白天', false)}${periodChip('夜间', true)}
      </span>
    </div>
    <div class="s9-lab-controls">
      ${control('freq', '载波频率', 0, 1000, 1, s.freqIndex, S9.labFreqText(r.freqMhz))}
      ${control('power', '发射功率', 1, 100, 1, s.powerKw, `${Math.round(s.powerKw)} kW`)}
      ${control('height', '天线高度', 10, 300, 5, s.heightM, `${Math.round(s.heightM)} m`)}
    </div>
    <p class="s9-note s9-lab-note">参考距离 <span data-lab-out="ref">${S9.labDistText(r.referenceKm)}</span>；覆盖与损耗用于对比三种传播方式，不是链路预算。</p>
  </div>`;
};
