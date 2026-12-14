/* S9 CONSOLE · s9/src/pages/lab.js · SDR 瀑布图（/sdr-waterfall）页面级板
   功能基线：crates/app/src/pages/sdr_waterfall/{mod,sdr_waterfall_page,file_waterfall}.rs
   + crates/core/src/{spectrum,noise_floor,mode_audio}.rs
   + 路由外壳：/sdr-waterfall 未登记 TOPIC_TOPS 与 RELATED，页尾不追加自测 / 相关主题。
   版面：页头（信号链）→ 01 观测台（走带 / 屏幕 / 瀑布）→ 02 噪声本底
        → 03 离线分析 → 04 运行状态 → 05 读法 → 版式 / 契约 / 族级。

   页面真实能力：麦克风实时频谱 + 瀑布、显示增益、录音（≤120 s 导出 WAV）、
   噪声本底记录（10% 分位 / 最多 100 条 / localStorage）、WAV 离线分析（≤32 MB / PNG）。
   板上频谱、瀑布、底噪读数与结果图都是「示意 · 非业务读数」，产品不显示 dBm 绝对值。
   真实口径与差异见 docs/design/modern/s9-sdr-waterfall-page-redesign.md。 */

/* 频谱示意：固定振幅序列，三个峰分别代表弱载波 / 主载波 / 邻道。
   序列是绘图样本，不来自 FFT，也不代表任何真实频率。 */
const swfSpecAmps = (() => {
  const amps = [];
  const peaks = [[17, 32, 2.6], [43, 62, 4.4], [68, 25, 2.8]];
  for (let i = 0; i < 96; i += 1) {
    let amp = 10 + ((i * 13) % 9) * 0.9;
    peaks.forEach(([center, height, width]) => {
      amp = Math.max(amp, height - Math.abs(i - center) * width);
    });
    amps.push(clamp(amp, 6, 96));
  }
  return amps;
})();

/* 频谱与瀑布共用的横轴：产品给的是 0–Nyquist 相对频率，不写绝对 MHz。 */
const SWF_AXIS = ['0', '¼', '½', '¾', 'Nyq.'];

/* 瀑布单元格：0 底噪 / 1 蓝 / 2 青 / 3 绿 / 4 黄 / 5 红 / 6 白。
   主载波固定在 43.75%，一条弱信号随行数缓慢左移，其余是散点噪声。 */
const swfFall = (rows, cols, shift = 0, mini = false) => Array.from({ length: rows }, (_, r) => {
  const cells = Array.from({ length: cols }, (_, c) => {
    const drift = 30 - Math.floor(r * 0.55);
    let lv = 0;
    if (Math.abs(c - Math.round(cols * 0.4375)) <= (mini ? 0 : 1)) lv = 6;
    else if (Math.abs(c - drift) <= (mini ? 0 : 1)) lv = 3 + ((r + shift) % 4 === 0 ? 1 : 0);
    else if ((r * 11 + c * 7 + shift) % 17 < 2) lv = 1;
    else if ((r * 5 + c * 13 + shift) % 29 < 1) lv = 2;
    return `<i class="s9-swf-cell" data-lv="${lv}"></i>`;
  }).join('');
  return `<div class="s9-swf-fall-row">${cells}</div>`;
}).join('');

const swfLegend = () => [0, 1, 2, 3, 4, 5, 6]
  .map(lv => `<i class="s9-swf-swatch" data-lv="${lv}" aria-hidden="true"></i>`)
  .join('');

S9.B.lab = () => {
  const run = !!S9.state.run;
  const rec = !!S9.state.rec && run;
  const contract = S9.routeDataContract('/sdr-waterfall', 'toolCalc');
  const runLabel = run ? (rec ? 'RECORDING' : 'LISTENING') : 'IDLE';
  const runNote = run ? '麦克风已连接 · 48,000 Hz' : '麦克风未开启';
  const specPath = (() => {
    const w = 640;
    const h = 170;
    const x = i => (i / (swfSpecAmps.length - 1) * w).toFixed(1);
    const y = a => (h - (a / 100) * h).toFixed(1);
    const d = swfSpecAmps.map((a, i) => `${i === 0 ? 'M' : 'L'}${x(i)} ${y(a)}`).join(' ');
    return { line: d, area: `${d} L${w} ${h} L0 ${h} Z`, w, h };
  })();

  const head = `<div class="s9-swf-head" ${S9.attrI(1)}>
    <div class="s9-swf-head-main">
      <span class="s9-swf-kicker s9-mono">TOOLS / SDR WATERFALL</span>
      <div class="s9-swf-title-row">
        <h2 class="s9-h s9-swf-title">SDR 瀑布图</h2>
        <span class="s9-swf-title-en s9-mono">SPECTRUM / WATERFALL</span>
        <span class="s9-swf-count s9-mono"><span>实时频谱 <i>·</i></span><span>下滑瀑布 <i>·</i></span><span>噪声本底 <i>·</i></span><span>WAV 离线分析</span></span>
      </div>
      <p class="s9-swf-sub">把电台或 SDR 的音频输出接入麦克风，实时查看频谱与瀑布图。</p>
      <p class="s9-swf-range">只做本地观测：麦克风实时频谱 / 瀑布、噪声本底记录与 WAV 离线分析；音频不上传，读数只做相对比较，不给 dBm 绝对值。页尾未登记自测与相关主题，外壳不追加块。</p>
      <div class="s9-swf-tags">
        ${F.tag('LOCAL · 浏览器本地')}
        ${F.tag('SIG · LAB', { tone: 'blue' })}
        ${F.tag('RELATIVE · 相对读数')}
      </div>
      <div class="s9-swf-head-foot s9-mono">
        <span>20 fps</span><span>瀑布 256 行</span><span>录音 120 s</span><span>WAV 32 MB</span><span>底噪 100 条</span>
      </div>
    </div>
    <div class="s9-swf-head-side">
      <div class="s9-swf-path">
        <div class="s9-swf-path-head"><span>信号链 / SIGNAL PATH</span><span class="s9-mono">麦克风 → 屏幕</span></div>
        <div class="s9-swf-path-nodes">
          <div class="s9-swf-node">
            <span class="s9-swf-node-no s9-mono">01</span>
            <span class="s9-swf-node-icon">${F.icon('volume')}</span>
            <div class="s9-swf-node-text"><b>输入 / INPUT</b><span>麦克风 · getUserMedia</span></div>
            <span class="s9-swf-node-val s9-mono">MIC</span>
          </div>
          <div class="s9-swf-node">
            <span class="s9-swf-node-no s9-mono">02</span>
            <span class="s9-swf-node-icon">${F.icon('gear')}</span>
            <div class="s9-swf-node-text"><b>前置 / GAIN</b><span>显示增益 −40 … +40 dB</span></div>
            <span class="s9-swf-node-val s9-mono">+6</span>
          </div>
          <div class="s9-swf-node">
            <span class="s9-swf-node-no s9-mono">03</span>
            <span class="s9-swf-node-icon">${F.icon('reduce')}</span>
            <div class="s9-swf-node-text"><b>变换 / FFT</b><span>2048 点 → 1024 bins</span></div>
            <span class="s9-swf-node-val s9-mono">20 fps</span>
          </div>
          <div class="s9-swf-node">
            <span class="s9-swf-node-no s9-mono">04</span>
            <span class="s9-swf-node-icon">${F.icon('scan')}</span>
            <div class="s9-swf-node-text"><b>显示 / VIEW</b><span>频谱 160px · 瀑布 256 行</span></div>
            <span class="s9-swf-node-val s9-mono">VIEW</span>
          </div>
        </div>
        <div class="s9-swf-path-mini" aria-hidden="true"><div class="s9-swf-path-mini-head"><span>瀑布小样</span><span>t ↓</span></div>${swfFall(8, 24, 3, true)}</div>
        <div class="s9-swf-path-foot s9-mono">示意 · 非业务读数</div>
      </div>
    </div>
  </div>`;

  const transport = `<div class="s9-swf-transport">
    <div class="s9-swf-cellblock s9-swf-run">
      ${F.btn(run ? '停止' : '开始监听', { act: 'swf-run', variant: run ? 'outline' : 'accent', noArrow: true })}
      <div class="s9-swf-status" data-state="${rec ? 'rec' : run ? 'listening' : 'idle'}">
        <i class="s9-swf-lamp" aria-hidden="true"></i>
        <div><b class="s9-mono">${runLabel}</b><span>${runNote}</span></div>
      </div>
    </div>
    <div class="s9-swf-cellblock s9-swf-param">
      <div class="s9-swf-param-head"><span>显示增益</span><b class="s9-mono">+6 dB</b></div>
      <div class="s9-swf-fader" role="img" aria-label="显示增益示意：+6 dB，范围 −40 到 +40 dB">
        <span class="s9-swf-fader-rail" aria-hidden="true"></span>
        <span class="s9-swf-fader-zero" aria-hidden="true"></span>
        <span class="s9-swf-fader-thumb" style="left:57.5%" aria-hidden="true"></span>
        <span class="s9-swf-fader-scale s9-mono" aria-hidden="true"><i>−40</i><i>0</i><i>+40</i></span>
      </div>
      <span class="s9-swf-param-note">只抬升显示对比度，不改变录音</span>
    </div>
    <div class="s9-swf-cellblock s9-swf-param">
      <div class="s9-swf-param-head"><span>频率范围</span><b class="s9-mono">${run ? '0 – 24,000 Hz' : '—'}</b></div>
      <div class="s9-swf-chips s9-mono"><span>FFT 2048</span><span>BINS 1024</span><span>20 fps</span></div>
      <span class="s9-swf-param-note">${run ? '采样率 / 2 · 开始监听后更新' : '开始监听后按实际采样率显示'}</span>
    </div>
    <div class="s9-swf-cellblock s9-swf-param s9-swf-record">
      <div class="s9-swf-param-head"><span>录音</span><b class="s9-mono">${rec ? '0:12 / 02:00' : '0:00 / 02:00'}</b></div>
      ${F.btn(rec ? '结束并保存' : '录音', { act: 'swf-rec', variant: 'outline', small: true, noArrow: true, disabled: !run })}
      <span class="s9-swf-param-note">最长 2 分钟 · 停止时导出 WAV，可交给对应解码器</span>
    </div>
  </div>`;

  const spec = `<section class="s9-swf-screen s9-swf-screen--spec">
    <header class="s9-swf-screen-head">
      <span class="s9-swf-screen-name">实时频谱 <i class="s9-mono">/ SPECTRUM</i></span>
      <span class="s9-swf-screen-meta s9-mono">FFT 2048 · 1024 BINS</span>
      <span class="s9-swf-screen-tag">相对幅度 · 非 dBm</span>
    </header>
    <div class="s9-swf-plot" role="img" aria-label="${run ? '实时频谱示意：横轴为相对频率，纵轴为 −100 到 0 dB 的相对幅度' : '实时频谱空态：等待麦克风输入'}">
      <div class="s9-swf-plot-y s9-mono" aria-hidden="true"><span>0 dB</span><span>−50</span><span>−100</span></div>
      <svg class="s9-swf-spec-svg" viewBox="0 0 ${specPath.w} ${specPath.h}" preserveAspectRatio="none" aria-hidden="true">
        ${run ? `<path class="s9-swf-spec-area" d="${specPath.area}"></path>
        <path class="s9-swf-spec-line" d="${specPath.line}"></path>
        <line class="s9-swf-carrier-line" x1="287" y1="0" x2="287" y2="170"></line>` : ''}
      </svg>
      ${run ? `<span class="s9-swf-peak s9-mono" style="left:47%; top:9%">PEAK（相对）</span>` : ''}
      <span class="s9-swf-plot-x s9-mono" aria-hidden="true">相对频率 →</span>
      ${run ? '' : `<div class="s9-swf-nosignal s9-swf-nosignal--spec"><b class="s9-mono">NO SIGNAL</b><span>等待麦克风输入</span><small>点「开始监听」并允许麦克风</small></div>`}
    </div>
  </section>`;

  const fall = `<section class="s9-swf-screen s9-swf-screen--fall">
    <header class="s9-swf-screen-head">
      <span class="s9-swf-screen-name">瀑布 <i class="s9-mono">/ WATERFALL</i></span>
      <span class="s9-swf-screen-meta s9-mono">顶部为最新 · 向下为时间</span>
      <span class="s9-swf-screen-tag s9-mono">256 行</span>
    </header>
    <div class="s9-swf-fall${run ? '' : ' s9-swf-fall--empty'}" role="img" aria-label="${run ? '瀑布示意：顶部为最新时间，向下为历史；颜色由深到亮表示信号由弱到强' : '瀑布空态：等待麦克风输入'}">
      ${run ? swfFall(14, 48, 0, false) : ''}
      ${run ? `<span class="s9-swf-fall-carrier" aria-hidden="true"></span>
      <span class="s9-swf-fall-time s9-mono" aria-hidden="true">t ↓</span>` : ''}
      ${run ? '' : `<div class="s9-swf-nosignal s9-swf-nosignal--fall"><b class="s9-mono">NO SIGNAL</b><span>等待麦克风输入</span></div>`}
    </div>
    <div class="s9-swf-legend">
      <span class="s9-swf-legend-end">弱</span>
      ${swfLegend()}
      <span class="s9-swf-legend-end">强</span>
      <span class="s9-swf-legend-note">黑 → 蓝 → 青 → 绿 → 黄 → 红 → 白</span>
    </div>
  </section>`;

  const axis = `<div class="s9-swf-axis s9-mono" aria-hidden="true">
    ${SWF_AXIS.map((tick, i) => `<span style="left:${i * 25}%">${tick}</span>`).join('')}
  </div>`;

  const consolePanel = `${F.panel('', '', `
    <div class="s9-swf-console-body">
      ${transport}
      <div class="s9-swf-spec-line s9-mono">
        <span>输入源 <b>麦克风</b></span>
        <span>显示窗口 <b>−100 – 0 dB</b></span>
        <span>刷新 <b>20 fps</b></span>
        <span>瀑布 <b>256 行</b></span>
        <span>音频 <b>不上传</b></span>
      </div>
      <div class="s9-swf-display">
        ${spec}
        ${fall}
        ${axis}
      </div>
      <div class="s9-swf-console-foot">
        <span>颜色由深到亮代表信号由弱到强（黑 → 蓝 → 青 → 绿 → 黄 → 红 → 白）。增益可整体抬升弱信号以改善显示对比度。</span>
        <span class="s9-swf-sample-tag">示意 · 非业务读数</span>
      </div>
    </div>
    <div class="s9-swf-panel-foot">${F.note('FFT 由浏览器原生 AnalyserNode 完成（2048 点 → 1024 bins，20 fps）；纵轴只画显示窗口 −100 – 0 dB 的相对幅度，不换算 dBm。')}</div>
  `, { className: 's9-swf-console', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('观测台 / OBSERVATION', '实时 · 本地 · 20 fps') })}`;

  const floorRows = [
    ['2026-12-13 09:42', '20m 夜', '−62.4 dB', '18%'],
    ['2026-12-13 09:12', '20m 夜', '−63.6 dB', '15%'],
    ['2026-12-12 22:05', '换天线前', '−58.1 dB', '27%'],
  ];

  const noisePanel = `${F.panel('', '', `
    <div class="s9-swf-noise-body">
      <div class="s9-swf-noise-main">
        <div class="s9-swf-noise-form">
          ${F.field({
            id: 'swf-floor-label',
            label: '记录标签',
            hint: '可留空 · 记为「未命名」',
            control: F.input({ id: 'swf-floor-label', placeholder: '如：20m 夜 / 换天线前', ariaLabel: '记录标签' }),
          })}
          <div class="s9-swf-noise-actions">
            ${F.btn('记录当前本底', { act: 'swf-floor', variant: 'outline', small: true, noArrow: true })}
            <span class="s9-note">当前帧 10% 分位</span>
          </div>
        </div>
        <div class="s9-swf-noise-readouts">
          <div class="s9-swf-readout"><span>本底</span><b class="s9-mono">−62.4</b><i>dB</i></div>
          <div class="s9-swf-readout"><span>占用率</span><b class="s9-mono">18</b><i>%</i></div>
          <div class="s9-swf-readout"><span>与同标签上一条</span><b class="s9-mono">+1.2</b><i>dB</i></div>
        </div>
        <div class="s9-swf-meter" role="img" aria-label="本底示意 −62.4 dB，显示窗口 −100 到 0 dB；占用率 18%">
          <div class="s9-swf-meter-scale s9-mono"><span>−100</span><span>−50</span><span>0 dB</span></div>
          <div class="s9-swf-meter-rail"><i class="s9-swf-meter-marker" style="left:37.6%"></i></div>
          <div class="s9-swf-occ"><i style="width:18%"></i><span class="s9-mono">占用率 18%</span></div>
        </div>
        <p class="s9-swf-noise-hint">点「记录」把当前这一帧的本底存下来——取 10% 分位，强信号不会把它抬上去。给不同条件起不同标签（如「20m 夜」「换天线前」），相邻两次就能看出差别。</p>
      </div>
      <div class="s9-swf-noise-side">
        <div class="s9-swf-table-head"><span>记录 / HISTORY</span><span class="s9-swf-sample-tag">示意样本</span></div>
        <div class="s9-swf-table-wrap" tabindex="0" role="region" aria-label="噪声本底记录（示意样本，可横向滚动）">
          ${F.table(
            ['记录时间（UTC）', '记录标签', '本底', '占用率'],
            floorRows.map(row => row.map(cell => escText(cell))),
            { density: 'compact', monoFirstCol: false, monoCols: [0, 2, 3], numCols: [2, 3] },
          )}
        </div>
        <span class="s9-swf-scroll-hint s9-mono">横向滑动 →</span>
        <div class="s9-swf-empty">
          <span class="s9-swf-empty-label s9-mono">产品初始态</span>
          <div><b>还没有记录。</b><span>开始监听后点「记录当前本底」。</span></div>
        </div>
        <p class="s9-note">记录时间按 UTC；最多保留 100 条，超出丢最早；存在本机 localStorage 的 noise-floor-samples。</p>
      </div>
    </div>
    <div class="s9-swf-panel-foot">${F.note('本底与占用率由 noise_floor::estimate 从当前帧频谱计算；差值按同标签相邻两条用 last_delta 计算。板上读数与表格为示意样本，产品初始态为空。')}</div>
  `, { className: 's9-swf-noise', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('噪声本底 / NOISE FLOOR', '10% 分位 · 最多 100 条 · 本地存储') })}`;

  const miniBars = [18, 22, 16, 20, 26, 30, 24, 18, 22, 28, 34, 30, 24, 20, 26, 32, 38, 34, 28, 22, 24, 30, 26, 20, 18, 22, 28, 24, 20, 16, 20, 24];

  const offlinePanel = `${F.panel('', '', `
    <div class="s9-swf-offline-body">
      <div class="s9-swf-offline-input">
        ${F.dropZone({
          act: 'kit-drop',
          ariaLabel: '选择或拖入 WAV 音频文件（设计板演示）',
          text: '选择音频文件（WAV）',
          note: '点击选择或拖拽音频文件到此处 · 可用 cargo make spectrum-sample 生成测试样本',
        })}
        <div class="s9-swf-limit-row s9-mono"><span>≤ 32 MB</span><span>.wav / audio</span><span>≥ 0.05 s</span><span>本地解码</span></div>
        <div class="s9-swf-steps">
          ${['读取文件', '浏览器解码', '逐帧 FFT', '生成 PNG'].map((step, i) => `<span data-state="${i === 0 ? 'on' : 'idle'}"><i aria-hidden="true"></i>${step}</span>`).join('')}
        </div>
        <div class="s9-swf-running s9-mono">
          <span class="s9-swf-running-ring" aria-hidden="true"></span>
          <span>正在分析频谱…</span>
          <i>上传区隐藏 · 完成后显示结果</i>
        </div>
        <div class="s9-swf-errors">
          <b class="s9-mono">错误态示例 / ERRORS</b>
          <ul>
            <li>文件过大（约 41 MB），上限 32 MB。</li>
            <li>音频解码失败，请确认是有效的 WAV 文件。</li>
            <li>音频太短，无法分析（至少需要约 0.05 秒）。</li>
          </ul>
        </div>
        <p class="s9-note">分析中隐藏上传区，只显示扫描线与「正在分析频谱…」；完成后显示右侧结果，失败时保留上传区并给出错误条。</p>
      </div>
      <div class="s9-swf-offline-result">
        <div class="s9-swf-result-head"><span>结果态示例 / RESULT</span><span class="s9-swf-sample-tag">示意样本</span></div>
        <div class="s9-swf-file-row">
          <b>20m-sample.wav</b>
          <span class="s9-mono">48,000 Hz</span>
          <span class="s9-mono">12.4 s</span>
          <span class="s9-mono">1024 × 512</span>
        </div>
        <div class="s9-swf-thumb">
          <div class="s9-swf-thumb-head"><span>瀑布图（顶部为最新时间）</span><span class="s9-mono">1024 × 512</span></div>
          <div class="s9-swf-mini-fall" aria-hidden="true">${swfFall(8, 32, 5, true)}</div>
        </div>
        <div class="s9-swf-thumb">
          <div class="s9-swf-thumb-head"><span>平均频谱</span><span class="s9-mono">1024 × 160</span></div>
          <div class="s9-swf-mini-spec" aria-hidden="true">${miniBars.map(h => `<i style="height:${h}%"></i>`).join('')}</div>
        </div>
        <div class="s9-swf-result-actions">
          ${F.btn('下载瀑布图 PNG', { act: 'swf-download', variant: 'outline', small: true, noArrow: true })}
          ${F.btn('分析其他文件', { act: 'swf-reset', variant: 'ghost', small: true, noArrow: true })}
        </div>
        <p class="s9-note">瀑布 1024 × 512、平均频谱 1024 × 160；图片由整段 WAV 一次算出，不上传。</p>
      </div>
    </div>
    <div class="s9-swf-panel-foot">${F.note('读取 → 解码 → FFT → 出图四步都在浏览器本地完成；文件上限 32 MB，音频至少约 0.05 秒。产品在分析中隐藏上传区、完成后显示结果与下载 / 重置两个动作。')}</div>
  `, { className: 's9-swf-offline', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('离线分析 / WAV ANALYSIS', '上传 WAV → 频谱 + 瀑布 → PNG') })}`;

  const stateCard = (no, code, title, tone, screen, rows) => `<article class="s9-swf-state" data-tone="${tone}">
    <header class="s9-swf-state-head">
      <span class="s9-swf-state-no s9-mono" aria-hidden="true">${no}</span>
      <i class="s9-swf-lamp" aria-hidden="true"></i>
      <b class="s9-mono">${code}</b>
      <span class="s9-swf-state-title">${title}</span>
    </header>
    <div class="s9-swf-state-screen" aria-hidden="true">${screen}</div>
    <dl class="s9-swf-state-rows">
      ${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}
    </dl>
  </article>`;

  const miniWave = (tone) => `<svg class="s9-swf-mini-svg" viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true">
    <path class="s9-swf-mini-grid" d="M0 20H120 M0 10H120 M0 30H120"></path>
    <path class="s9-swf-mini-line" data-tone="${tone}" d="M0 22c6-10 10-10 16 0s10 10 16 0 10-10 16 0 10 10 16 0 10-10 16 0 10 10 16 0 10-10 16 0 10 10 16 0"></path>
  </svg>`;

  const statesPanel = `${F.panel('', '', `
    <div class="s9-swf-state-grid">
      ${stateCard('01', 'IDLE', '待输入信号', 'off', `${miniWave('off')}<span class="s9-swf-mini-msg s9-mono">NO SIGNAL</span>`, [
        ['主按钮', '开始'],
        ['显示', '屏幕空态 · 等待麦克风'],
        ['可做', '开始监听 / 上传 WAV'],
      ])}
      ${stateCard('02', 'STARTING', '请求麦克风', 'gold', `${miniWave('scan')}<span class="s9-swf-mini-msg s9-mono">PERMISSION</span>`, [
        ['主按钮', '请求麦克风…（禁用）'],
        ['显示', '屏幕空态 · 权限弹窗'],
        ['可做', '等待授权 / 画布就绪'],
      ])}
      ${stateCard('03', 'LISTENING', '监听中', 'green', `${miniWave('live')}<span class="s9-swf-mini-msg s9-mono">LIVE</span>`, [
        ['主按钮', '停止'],
        ['显示', '实时频谱 + 下滑瀑布'],
        ['可做', '录音 / 记录本底 / 调增益'],
      ])}
      ${stateCard('04', 'RECORDING', '录音中', 'red', `${miniWave('live')}<span class="s9-swf-mini-rec" aria-hidden="true"></span><span class="s9-swf-mini-msg s9-mono">REC 0:12</span>`, [
        ['主按钮', '结束并保存'],
        ['显示', '屏幕继续刷新 · REC 计时'],
        ['可做', '结束导出 WAV / 到 120 s 自动收尾'],
      ])}
      ${stateCard('05', 'ERROR', '麦克风或画布错误', 'red', `<span class="s9-swf-mini-alert s9-mono">权限被拒 / 画布未就绪</span>`, [
        ['主按钮', '开始（重试）'],
        ['显示', '面板内告警条'],
        ['可做', '允许权限后重试'],
      ])}
      ${stateCard('06', 'OFFLINE', '离线分析', 'blue', `<div class="s9-swf-mini-file s9-mono"><span>WAV</span><i>→</i><span>PNG</span></div>`, [
        ['主按钮', '下载 PNG / 分析其他文件'],
        ['显示', '分析中 / 结果 / 错误'],
        ['可做', '选择 WAV · 重置'],
      ])}
    </div>
    <div class="s9-swf-matrix-wrap">
      ${F.table(
        ['控件', '启用条件', '关闭 / 禁用时'],
        [
          ['开始监听', 'IDLE 且浏览器支持媒体设备', 'STARTING / LISTENING 时按钮换成「停止」'],
          ['停止', 'LISTENING', '先结束录音，再停轨道、断节点、关闭音频上下文'],
          ['录音 / 结束并保存', 'LISTENING', '非监听态禁用；停止监听也会触发收尾'],
          ['记录当前本底', '始终可点', '没有可用频谱时提示，300 ms 后自动重试一次'],
          ['上传 WAV', '空闲 / 错误 / 完成后', '分析中隐藏上传区；文件 > 32 MB 直接报错'],
          ['下载 PNG / 分析其他文件', '结果态', '空态与错误态不显示'],
          ['显示增益', '始终可调', '只改变显示对比度，不改变录音与离线分析'],
        ],
        { density: 'compact' },
      )}
    </div>
    <div class="s9-swf-panel-foot">${F.note('状态与按钮行为逐条对应 sdr_waterfall_page.rs / file_waterfall.rs；页面不持久化监听状态，刷新后回到 IDLE。')}</div>
  `, { className: 's9-swf-states', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('运行状态 / STATES', '设计板专用 · 产品不渲染') })}`;

  const facts = [
    ['01', '只在本地', '麦克风音频、WAV 与频谱都留在浏览器里，不发请求、不上传。'],
    ['02', '只做相对', '显示窗口 −100 – 0 dB；产品明确不给 dBm 绝对读数，板上也没有频率刻度。'],
    ['03', '采集口径', 'FFT 2048 点 → 1024 bins，约 20 fps；频谱 160px、瀑布 256 行。'],
    ['04', '颜色即强度', '黑 → 蓝 → 青 → 绿 → 黄 → 红 → 白；增益只抬升显示对比度。'],
    ['05', '录音上限', '最长 120 秒，到顶自动停止并导出 WAV；停止监听也会收尾，文件可交给对应解码器。'],
    ['06', '本底记录', '10% 分位，最多 100 条，同标签相邻两条给差值；存本地 localStorage。'],
    ['07', '离线分析', 'WAV ≤ 32 MB、≥ 0.05 秒；瀑布 1024 × 512、平均频谱 1024 × 160，PNG 下载。'],
    ['08', '环境要求', '需要 HTTPS 与较新的浏览器；权限被拒或缺少画布时给面板内告警。'],
  ];

  const readmePanel = `${F.panel('', '', `
    <div class="s9-swf-facts">
      ${facts.map(([no, title, text]) => `<div class="s9-swf-fact">
        <span class="s9-swf-fact-no s9-mono" aria-hidden="true">${no}</span>
        <div><b>${title}</b><p>${text}</p></div>
      </div>`).join('')}
    </div>
    <div class="s9-swf-panel-foot">${F.note('以上八条都来自页面常量与文案：−100 / 0 dB、2048 / 1024、160 / 256、20 fps、120 s、32 MB、0.05 s、1024 × 512 / 160、100 条。')}</div>
  `, { className: 's9-swf-readme', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('读法 / READ ME', '设计板专用 · 产品不渲染') })}`;

  const after = `<div class="s9-swf-after" ${S9.attrI(7)}>
    <span class="s9-swf-after-label s9-mono">AFTER / 页尾</span>
    <p>产品内容到 03 离线分析为止：01–03 是产品区块，04 运行状态 / 05 读法 / 版式 / 契约 / 族级是设计板专用。本路由未登记 <span class="s9-mono">topic_quiz::TOPIC_TOPS</span> 与 <span class="s9-mono">core::related::RELATED</span>，产品外壳不追加「自测 3 题」与「相关主题」。</p>
  </div>`;

  const wire = (kind) => `<div class="s9-swf-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-swf-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-swf-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-swf-layouts">
      ${layoutCard('桌面', '', '≥ 1100px', '页头左文右信号链；走带四格横排；频谱 / 瀑布上下叠放共用横轴；噪声本底左右分栏；离线分析左输入右结果；状态 3 列。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '1024 内容宽 698px：页头纵排、信号链移到下方；走带 2×2；显示屏幕收窄；噪声与离线分析改单列；状态 2 列。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '标题 26px；走带单列；屏幕 150 / 220px；底噪表横向滚动；结果动作换行；状态单列；版式 / 契约 / 族级单列。', 'mobile')}
      ${layoutCard('页尾', 'blue', '0 块', '未登记自测与相关主题，产品外壳不追加；设计板只标位置，不画假题、不画假链接。', 'after')}
    </div>
    <div class="s9-swf-layouts-foot">${F.note('断点沿用设计板既有的 1100 / 1023 / 720 / 480 四档，不新增视口断点。手机预览另有一份容器规则；板上 04–09 为设计板专用，产品只渲染页头与 01–03。')}</div>
  `, { className: 's9-swf-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-swf-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('实时频谱'), '1024 bins × 160px；FFT 2048；20 fps；窗口 −100 – 0 dB', 'getUserMedia + AnalyserNode.getFloatFrequencyData', F.badge('浏览器实时', 'accent')],
          [F.mono('瀑布'), '1024 bins × 256 行；顶部最新；7 档色阶', 'ham_web_core::spectrum::waterfall_color', F.badge('浏览器实时', 'accent')],
          [F.mono('显示增益'), '−40 … +40 dB，步进 1；只影响显示', 'sdr_waterfall_page.rs · Knob', F.badge('本地交互')],
          [F.mono('录音'), '≤ 120 s；停止生成 WAV；到顶自动停止并提示', 'ScriptProcessorNode + mode_audio::to_wav', F.badge('本地 · 需监听')],
          [F.mono('噪声本底'), '10% 分位 · 本底 dB + 占用率；同标签差值；≤ 100 条；UTC；最新在前', 'noise_floor::estimate / last_delta · localStorage noise-floor-samples', F.badge('本地存储 · 可空')],
          [F.mono('离线分析'), 'WAV ≤ 32 MB；≥ 0.05 s；瀑布 1024 × 512 + 平均频谱 1024 × 160；PNG', 'spectrum::analyze_waterfall / spectrum_to_rgba', F.badge('本机文件 · 4 态')],
          [F.mono('错误文案'), '权限 / 媒体设备 / 画布 / 2D 上下文 / 文件过大 / 解码失败 / 太短 / 空录音 / 无频谱', '49 条 zh / en / es 界面词条', F.badge('字符串')],
          [F.mono('页尾'), '自测 0 题 · 相关主题 0 条', 'TOPIC_TOPS / RELATED 均未登记本路由', F.badge('不出现')],
          [F.mono('写入边界'), '只写 localStorage noise-floor-samples；不写 URL / 不发请求', 'sdr_waterfall_page.rs / file_waterfall.rs', F.badge('本地只读')],
          [F.mono('多语言'), '标题 / 控件 / 提示 / 错误 / 表头全部走 t() 或 tf()', 'data/i18n/{zh,en,es}/{common,tools,radio,morse}.json', F.badge('译文层')],
          [F.mono('空态策略'), '未开始 → NO SIGNAL；未记录 → 空态句；无结果 → 仅上传区', '页面状态机', F.badge('可空')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
  `, { className: 's9-swf-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-swf-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头信号链 → 观测台（走带 / 屏幕）→ 噪声本底 → 离线分析 → 状态 → 读法 → 页尾'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.dropZone · F.field · F.input · F.note'],
          ['差异清单', '本页只做麦克风 / WAV 的频谱与瀑布；不解码 FT8，不画绝对 dBm、频率刻度或在线状态。'],
          ['相邻页面', '/sdr SDR 概念与软件；/sdr-map 在线接收站；/noise 接收环境与噪声；/ft8-decode FT8 解码。'],
          ['覆盖路由', '/sdr-waterfall · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('本页原为频谱实验室族级板；13 个解码器已有各自页面级板，/sdr-waterfall 是唯一落板路由，因此原位重画为页面级板。')}
  `, { className: 's9-swf-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-LAB', 'lab 族 · 本地观测') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-swf-page" data-route-board="lab" data-sig="lab">
    ${head}
    ${consolePanel}
    ${noisePanel}
    ${offlinePanel}
    ${statesPanel}
    ${readmePanel}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
