(function () {
  const P = window.PRESS;
  const FREQ_MIN = 0.1;
  const FREQ_MAX = 10000;
  const INDEX_MAX = 1000;
  const POWER_MIN = 1;
  const POWER_MAX = 100;
  const HEIGHT_MIN = 10;
  const HEIGHT_MAX = 300;
  const GROUND_Y = 180;
  const TX_X = 110;
  const RX1_X = 300;
  const RX2_X = 370;

  const state = { freqIndex: 415, powerKw: 30, heightM: 80, night: false };

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const freqFromIndex = (i) => FREQ_MIN * Math.pow(FREQ_MAX / FREQ_MIN, clamp(i, 0, INDEX_MAX) / INDEX_MAX);
  const indexFromFreq = (f) => Math.log(clamp(f, FREQ_MIN, FREQ_MAX) / FREQ_MIN) / Math.log(FREQ_MAX / FREQ_MIN) * INDEX_MAX;

  const freqText = (f) => {
    let mhz = f;
    if (mhz < 1) {
      const khz = Math.round(mhz * 1000);
      if (khz < 1000) return khz + ' kHz';
      mhz = 1;
    }
    if (mhz < 10) {
      const v = Math.round(mhz * 100) / 100;
      if (v < 10) return v.toFixed(2) + ' MHz';
      mhz = 10;
    }
    if (mhz < 1000) {
      const v = Math.round(mhz);
      if (v < 1000) return v + ' MHz';
      mhz = 1000;
    }
    return (mhz / 1000).toFixed(2) + ' GHz';
  };

  const distText = (km) => Math.round(km) + ' km';
  const waveText = (m) => {
    let v = m;
    if (v < 10) {
      const r = Math.round(v * 100) / 100;
      if (r < 10) return r.toFixed(2) + ' m';
      v = 10;
    }
    if (v < 1000) {
      const r = Math.round(v * 10) / 10;
      if (r < 1000) return r.toFixed(1) + ' m';
      v = 1000;
    }
    return (v / 1000).toFixed(1) + ' km';
  };

  const reading = () => {
    const freq = freqFromIndex(state.freqIndex);
    const power = clamp(state.powerKw, POWER_MIN, POWER_MAX);
    const height = clamp(state.heightM, HEIGHT_MIN, HEIGHT_MAX);
    const mode = freq < 3 ? 'ground' : freq < 30 ? 'sky' : 'space';
    let coverage;
    let quality;
    if (mode === 'ground') {
      coverage = clamp(72 * Math.sqrt(power) / Math.pow(freq, 0.22), 30, 1800);
      quality = clamp(52 + power * 0.32 - freq * 3, 20, 98);
    } else if (mode === 'sky') {
      coverage = clamp((state.night ? 3100 : 1900) + power * 5 - (freq - 3) * 18, 500, 7000);
      quality = clamp((state.night ? 82 : 58) + power * 0.14 - Math.abs(freq - 10) * 0.8, 25, 98);
    } else {
      coverage = clamp(4.12 * (Math.sqrt(height) + Math.sqrt(20)) * (1 + Math.log10(power + 1) * 0.12) * 1.05, 10, 1200);
      quality = clamp(66 + height * 0.08 + power * 0.12 - freq / 250, 25, 98);
    }
    const referenceKm = Math.max(coverage * 0.28, 1);
    const lossDb = 32.44 + 20 * Math.log10(freq) + 20 * Math.log10(referenceKm);
    return { mode, freqMhz: freq, wavelengthM: 300 / freq, coverageKm: coverage, referenceKm, lossDb, qualityPct: quality };
  };

  const mast = () => 60 + (clamp(state.heightM, HEIGHT_MIN, HEIGHT_MAX) - HEIGHT_MIN) / (HEIGHT_MAX - HEIGHT_MIN) * 50;
  const top = () => GROUND_Y - mast();

  const paths = () => {
    const t = top();
    return {
      ground: `M110 176 L166 171 L222 175 L278 172 L334 175 L400 172`,
      sky: `M${TX_X} ${t.toFixed(1)} L154 ${(t - 22).toFixed(1)} L196 44 L256 50 L300 ${(t - 12).toFixed(1)} L336 142 L376 172`,
      skyEcho: `M${TX_X} ${(t + 4).toFixed(1)} L158 ${(t - 14).toFixed(1)} L200 56 L260 62 L304 ${(t - 2).toFixed(1)} L340 150 L380 175`,
      space: `M${TX_X} ${t.toFixed(1)} L162 ${(t - 48).toFixed(1)} L222 16 L282 56 L330 138 L376 172`,
      spaceEcho: `M${TX_X} ${(t + 6).toFixed(1)} L166 ${(t - 36).toFixed(1)} L228 30 L288 70 L334 146 L380 175`
    };
  };

  const rung = (i) => {
    const at = i / 5;
    const y = (GROUND_Y - mast() * at).toFixed(1);
    return `M${(TX_X - 15 + at * 15).toFixed(1)} ${y} L${(TX_X + 15 - at * 15).toFixed(1)} ${y}`;
  };

  const html = () => {
    const r = reading();
    const p = paths();
    const t = top().toFixed(1);
    const ringOpacity = (0.22 + state.powerKw / 320).toFixed(2);
    const live = `${r.mode === 'ground' ? '地波' : r.mode === 'sky' ? '天波' : '空间波'} · ${freqText(r.freqMhz)} · ${Math.round(state.powerKw)} kW`;
    return `
    <div class="pp-lab" data-lab>
        <div class="pp-lab-head">
          <h2 class="pp-title">传播模拟</h2>
          <span class="pp-lab-live" data-lab-out="live">${live}</span>
        </div>

        <div class="pp-lab-readouts">
          <div><span class="pp-label">示意覆盖</span><span class="pp-lab-value" data-lab-out="coverage">${distText(r.coverageKm)}</span></div>
          <div><span class="pp-label">路径损耗</span><span class="pp-lab-value" data-lab-out="loss">${Math.round(r.lossDb)} dB</span></div>
          <div><span class="pp-label">波长</span><span class="pp-lab-value" data-lab-out="wavelength">${waveText(r.wavelengthM)}</span></div>
          <div><span class="pp-label">质量</span><span class="pp-lab-value" data-lab-out="quality">${Math.round(r.qualityPct)}%</span></div>
        </div>

        <div class="pp-lab-scene" data-lab-scene data-night="${state.night ? '1' : '0'}" data-mode="${r.mode}" data-paused="0">
          <svg viewBox="0 0 420 210" shape-rendering="crispEdges" role="img" aria-label="无线电传播示意：${live}，示意覆盖 ${distText(r.coverageKm)}">
            <g class="pp-lab-stars" aria-hidden="true">
              <rect x="46" y="26" width="2" height="2"></rect>
              <rect x="92" y="18" width="2" height="2"></rect>
              <rect x="352" y="34" width="2" height="2"></rect>
              <rect x="392" y="20" width="2" height="2"></rect>
              <rect x="326" y="14" width="2" height="2"></rect>
              <rect x="24" y="76" width="2" height="2"></rect>
            </g>

            <g class="pp-lab-iono" aria-hidden="true">
              <path d="M8 42 L64 38 L124 44 L184 40 L244 46 L304 40 L364 44 L412 40"></path>
              <path d="M8 56 L64 52 L124 58 L184 54 L244 60 L304 54 L364 58 L412 54" stroke-dasharray="6 8"></path>
            </g>

            <g class="pp-lab-ground" aria-hidden="true">
              <path d="M8 180 H412"></path>
              ${Array.from({ length: 21 }, (_, i) => `<path d="M${8 + i * 20} 180 v6"></path>`).join('')}
            </g>

            <g class="pp-lab-waves" aria-hidden="true">
              <g class="pp-lab-wave" data-lab-wave="ground" data-active="${r.mode === 'ground' ? '1' : '0'}">
                <path class="pp-lab-path pp-lab-path--echo" d="${p.ground}"></path>
                <path class="pp-lab-path" d="${p.ground}"></path>
              </g>
              <g class="pp-lab-wave" data-lab-wave="sky" data-active="${r.mode === 'sky' ? '1' : '0'}">
                <path class="pp-lab-path pp-lab-path--echo" d="${p.skyEcho}"></path>
                <path class="pp-lab-path" d="${p.sky}"></path>
                <rect class="pp-lab-bounce" x="254" y="48" width="4" height="4"></rect>
                <rect class="pp-lab-sat" x="218" y="12" width="8" height="8"></rect>
              </g>
              <g class="pp-lab-wave" data-lab-wave="space" data-active="${r.mode === 'space' ? '1' : '0'}">
                <path class="pp-lab-path pp-lab-path--echo" d="${p.spaceEcho}"></path>
                <path class="pp-lab-path" d="${p.space}"></path>
              </g>
            </g>

            <g class="pp-lab-rings" aria-hidden="true">
              <circle cx="${TX_X}" cy="${t}" r="28" stroke-opacity="${ringOpacity}"></circle>
              <circle cx="${TX_X}" cy="${t}" r="46" stroke-opacity="${ringOpacity}"></circle>
              <circle cx="${TX_X}" cy="${t}" r="64" stroke-opacity="${ringOpacity}"></circle>
            </g>

            <g class="pp-lab-tower" aria-hidden="true">
              <rect x="${TX_X - 22}" y="176" width="44" height="8"></rect>
              <path data-lab-mast d="M${TX_X - 15} 180 L${TX_X} ${t} L${TX_X + 15} 180"></path>
              ${[1, 2, 3, 4].map((i) => `<path data-lab-rung="${i}" d="${rung(i)}"></path>`).join('')}
              <rect class="pp-lab-beacon" data-lab-beacon x="${TX_X - 3}" y="${top() - 3}" width="6" height="6"></rect>
              <rect class="pp-lab-beacon-ring" data-lab-beacon-ring x="${TX_X - 7}" y="${top() - 7}" width="14" height="14"></rect>
            </g>

            <g class="pp-lab-rx" aria-hidden="true">
              <rect x="${RX1_X}" y="170" width="12" height="8"></rect>
              <path d="M${RX1_X + 6} 170 v-10"></path>
              <rect class="pp-lab-rx-led" x="${RX1_X + 4}" y="156" width="4" height="4"></rect>
              <rect x="${RX2_X}" y="170" width="14" height="8"></rect>
              <path d="M${RX2_X + 7} 170 v-12"></path>
              <rect class="pp-lab-rx-led" x="${RX2_X + 5}" y="154" width="4" height="4"></rect>
            </g>
          </svg>
        </div>

        <div class="pp-lab-controls">
          <div class="pp-lab-group" role="group" aria-label="传播方式">
            <button class="pp-chip" type="button" data-lab-mode="ground" aria-pressed="${r.mode === 'ground'}">地波</button>
            <button class="pp-chip" type="button" data-lab-mode="sky" aria-pressed="${r.mode === 'sky'}">天波</button>
            <button class="pp-chip" type="button" data-lab-mode="space" aria-pressed="${r.mode === 'space'}">空间波</button>
          </div>
          <div class="pp-lab-group" role="group" aria-label="电离层环境">
            <button class="pp-chip" type="button" data-lab-period="day" aria-pressed="${state.night ? 'false' : 'true'}">白天</button>
            <button class="pp-chip" type="button" data-lab-period="night" aria-pressed="${state.night ? 'true' : 'false'}">夜间</button>
          </div>
        </div>

        <div class="pp-lab-sliders">
          <label class="pp-lab-field">
            <span class="pp-lab-field-head"><span class="pp-label">载波频率</span><span class="pp-lab-value" data-lab-out="freq">${freqText(r.freqMhz)}</span></span>
            <input class="pp-lab-range" type="range" min="0" max="1000" step="1" value="${Math.round(state.freqIndex)}" data-lab-range="freq" aria-label="载波频率" aria-valuetext="${freqText(r.freqMhz)}">
          </label>
          <label class="pp-lab-field">
            <span class="pp-lab-field-head"><span class="pp-label">发射功率</span><span class="pp-lab-value" data-lab-out="power">${Math.round(state.powerKw)} kW</span></span>
            <input class="pp-lab-range" type="range" min="1" max="100" step="1" value="${Math.round(state.powerKw)}" data-lab-range="power" aria-label="发射功率" aria-valuetext="${Math.round(state.powerKw)} kW">
          </label>
          <label class="pp-lab-field">
            <span class="pp-lab-field-head"><span class="pp-label">天线高度</span><span class="pp-lab-value" data-lab-out="height">${Math.round(state.heightM)} m</span></span>
            <input class="pp-lab-range" type="range" min="10" max="300" step="5" value="${Math.round(state.heightM)}" data-lab-range="height" aria-label="天线高度" aria-valuetext="${Math.round(state.heightM)} m">
          </label>
        </div>

        <p class="pp-note">参考距离 <span data-lab-out="ref">${distText(r.referenceKm)}</span>；覆盖与损耗用于对比三种传播方式，不是链路预算。</p>
    </div>`;
  };

  const paint = (root) => {
    const r = reading();
    const p = paths();
    const scene = root.querySelector('[data-lab-scene]');
    if (!scene) return;
    scene.dataset.night = state.night ? '1' : '0';
    scene.dataset.mode = r.mode;

    const setOut = (key, text) => {
      const el = root.querySelector(`[data-lab-out="${key}"]`);
      if (el) el.textContent = text;
    };
    const live = `${r.mode === 'ground' ? '地波' : r.mode === 'sky' ? '天波' : '空间波'} · ${freqText(r.freqMhz)} · ${Math.round(state.powerKw)} kW`;
    setOut('live', live);
    setOut('coverage', distText(r.coverageKm));
    setOut('loss', Math.round(r.lossDb) + ' dB');
    setOut('wavelength', waveText(r.wavelengthM));
    setOut('quality', Math.round(r.qualityPct) + '%');
    setOut('ref', distText(r.referenceKm));
    setOut('freq', freqText(r.freqMhz));
    setOut('power', Math.round(state.powerKw) + ' kW');
    setOut('height', Math.round(state.heightM) + ' m');

    const svg = scene.querySelector('svg');
    if (svg) {
      svg.setAttribute('aria-label', `无线电传播示意：${live}，示意覆盖 ${distText(r.coverageKm)}`);
    }

    scene.querySelectorAll('[data-lab-wave]').forEach((group) => {
      group.dataset.active = group.dataset.labWave === r.mode ? '1' : '0';
    });
    root.querySelectorAll('[data-lab-mode]').forEach((chip) => {
      chip.setAttribute('aria-pressed', String(chip.dataset.labMode === r.mode));
    });
    root.querySelectorAll('[data-lab-period]').forEach((chip) => {
      chip.setAttribute('aria-pressed', String((chip.dataset.labPeriod === 'night') === state.night));
    });

    const sky = scene.querySelector('[data-lab-wave="sky"] .pp-lab-path:not(.pp-lab-path--echo)');
    const skyEcho = scene.querySelector('[data-lab-wave="sky"] .pp-lab-path--echo');
    const space = scene.querySelector('[data-lab-wave="space"] .pp-lab-path:not(.pp-lab-path--echo)');
    const spaceEcho = scene.querySelector('[data-lab-wave="space"] .pp-lab-path--echo');
    if (sky) sky.setAttribute('d', p.sky);
    if (skyEcho) skyEcho.setAttribute('d', p.skyEcho);
    if (space) space.setAttribute('d', p.space);
    if (spaceEcho) spaceEcho.setAttribute('d', p.spaceEcho);

    scene.querySelector('[data-lab-mast]')?.setAttribute('d', `M${TX_X - 15} 180 L${TX_X} ${top().toFixed(1)} L${TX_X + 15} 180`);
    for (let i = 1; i <= 4; i += 1) {
      const rungEl = scene.querySelector(`[data-lab-rung="${i}"]`);
      if (rungEl) rungEl.setAttribute('d', rung(i));
    }
    const beacon = scene.querySelector('[data-lab-beacon]');
    const beaconRing = scene.querySelector('[data-lab-beacon-ring]');
    if (beacon) {
      beacon.setAttribute('y', String(top() - 3));
      beacon.setAttribute('x', String(TX_X - 3));
    }
    if (beaconRing) {
      beaconRing.setAttribute('y', String(top() - 7));
      beaconRing.setAttribute('x', String(TX_X - 7));
    }
    scene.querySelectorAll('.pp-lab-rings circle').forEach((ring) => {
      ring.setAttribute('cy', top().toFixed(1));
      ring.setAttribute('stroke-opacity', (0.22 + state.powerKw / 320).toFixed(2));
    });
    scene.querySelectorAll('.pp-lab-bounce').forEach((dot) => {
      dot.setAttribute('y', '48');
    });

    root.querySelectorAll('[data-lab-range]').forEach((input) => {
      const key = input.dataset.labRange;
      if (key === 'freq') input.setAttribute('aria-valuetext', freqText(r.freqMhz));
      if (key === 'power') input.setAttribute('aria-valuetext', Math.round(state.powerKw) + ' kW');
      if (key === 'height') input.setAttribute('aria-valuetext', Math.round(state.heightM) + ' m');
    });
  };

  const init = (root) => {
    if (!root) return;
    const lab = root.querySelector('[data-lab]');
    if (!lab) return;
    destroy();

    lab.querySelectorAll('[data-lab-range]').forEach((input) => {
      input.addEventListener('input', () => {
        const key = input.dataset.labRange;
        const value = Number(input.value);
        if (key === 'freq') state.freqIndex = value;
        if (key === 'power') state.powerKw = value;
        if (key === 'height') state.heightM = value;
        paint(lab);
      });
    });

    lab.querySelectorAll('[data-lab-mode]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const mode = chip.dataset.labMode;
        const preset = mode === 'ground' ? 1.2 : mode === 'sky' ? 12 : 450;
        state.freqIndex = indexFromFreq(preset);
        const input = lab.querySelector('[data-lab-range="freq"]');
        if (input) input.value = String(Math.round(state.freqIndex));
        paint(lab);
      });
    });

    lab.querySelectorAll('[data-lab-period]').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.night = chip.dataset.labPeriod === 'night';
        paint(lab);
      });
    });

    const scene = lab.querySelector('[data-lab-scene]');
    if (scene && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          scene.dataset.paused = entry.isIntersecting ? '0' : '1';
        });
      }, { threshold: 0.05 });
      io.observe(scene);
      P.lab._io = io;
    }
    paint(lab);
  };

  const destroy = () => {
    if (P.lab._io) {
      P.lab._io.disconnect();
      P.lab._io = null;
    }
  };

  P.lab = { state, html, init, destroy };
})();
