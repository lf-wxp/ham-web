/* S9 CONSOLE · s9/src/pages/pg_lrpt_decode.js · LRPT 解码器（/lrpt-decode）页面级板
   功能基线：crates/app/src/pages/lrpt_decoder/{lrpt_decoder_page,lrpt_worker}.rs
   + crates/app/src/decode_session.rs（读取 / 解码 / 已用时 / 取消 / 超时 / 重置）
   + crates/app/src/ui/file_drop_zone.rs（单文件拖放）
   + crates/lrpt-worker/src/lib.rs（OQPSK / QPSK → Viterbi → RS → JPEG → RGB）
   + data/i18n/{zh,en,es}/tools.json 的 tools.lrpt-* / tools.decode-err-lrpt-* 文案
   + 路由外壳：/lrpt-decode 不在 topic_quiz::TOPIC_TOPS、related::RELATED；
     LrptDecoderPage 未挂 ProvenanceNote，页尾 0 块。
   版面：页头（身份 + 下行监视器）→ 01 任务简报（4 条约束 + 原文）
        → 02 输入 / 03 成像（结果态双栏）→ 04 解码链 → 05 实验告示 → 06 页尾 0 块
        → 状态 / 版式 / 数据契约 / 改版 / 族级。
   设计板中的图像、文件名、尺寸、体积与已用时都是示意样本，不是产品预置数据；
   约束、错误、链路与实验说明逐字来自页面文案与 worker / 会话实现。
   真实口径与差异见 docs/design/modern/s9-lrpt-decoder-page-redesign.md。 */

/* 四条硬约束：都能在页面文案或实现里找到原句。 */
S9.LRPT_LIMITS = [
  {
    key: 'symbol',
    tone: 'accent',
    no: '01',
    label: '符号率',
    value: '72k',
    unit: '符号/s',
    note: 'Meteor-M 系列 LRPT',
  },
  {
    key: 'iq',
    tone: 'blue',
    no: '02',
    label: '输入',
    value: 'I / Q',
    unit: '立体声',
    note: '左声道 I · 右声道 Q',
  },
  {
    key: 'rate',
    tone: 'gold',
    no: '03',
    label: '采样率',
    value: '≥ 144',
    unit: 'kHz',
    note: '288 kHz 是常见录制档',
  },
  {
    key: 'size',
    tone: 'green',
    no: '04',
    label: '上限',
    value: '128',
    unit: 'MB',
    note: '只读本机 · 不转单声道',
  },
];

/* 四段链路 + 输出。名称与顺序取自 tools.lrpt-takes-a-while 的
   「解调 → Viterbi → RS → JPEG」；细节取自 lrpt-worker 的模块文档。 */
S9.LRPT_STAGES = [
  {
    no: '01',
    name: '解调',
    en: 'DEMOD',
    tone: 'accent',
    note: 'OQPSK / QPSK 前端；288 kHz 走 OQPSK，其余走 QPSK。',
  },
  {
    no: '02',
    name: 'Viterbi',
    en: 'VITERBI',
    tone: 'blue',
    note: '卷积码译码，恢复比特流。',
  },
  {
    no: '03',
    name: 'RS',
    en: 'REED–SOLOMON',
    tone: 'blue',
    note: 'RS 纠错；纠正不了的帧跳过。',
  },
  {
    no: '04',
    name: 'JPEG',
    en: 'JPEG',
    tone: 'gold',
    note: '逐段解码；不完整行整行丢弃。',
  },
  {
    no: 'OUT',
    name: '图像',
    en: 'RGB',
    tone: 'green',
    out: true,
    note: '三通道合成 RGB → PNG。',
  },
];

/* 五种会话状态是产品的真实分支：空闲 / 读取 / 解码 / 错误 / 结果。
   3 个中间态共用同一条状态区，结果态替换整块输入区。 */
S9.LRPT_STATES = [
  { key: 'idle', label: '空态', en: 'IDLE', text: '未选文件；上传区是唯一可操作控件，右侧等待帧。' },
  { key: 'reading', label: '读取', en: 'READING', text: '读文件阶段；显示已用时，可取消。' },
  { key: 'decoding', label: '解码', en: 'DECODING', text: 'Worker 后台解码；无中间进度，只显示已用时，可取消。' },
  { key: 'error', label: '错误', en: 'ERROR', text: '失败分支；输入区不消失，可直接换一段录音重试。' },
  { key: 'result', label: '结果', en: 'RESULT', text: '输入区换成文件卡；成像台显示图像、尺寸与导出。' },
];

/* 错误分支：全部来自 decode_session / decode_worker / lrpt-worker 的既有文案。 */
S9.LRPT_ERRORS = [
  ['文件过大', '「文件过大（约 X MB），上限 128 MB…」；不读入，不进入解码。'],
  ['超时', '「解码超时已终止…」；回到可重试状态。'],
  ['采样率不足', '「需要采样率不低于 144 kHz 的立体声 I/Q WAV…当前录音是 X Hz」。'],
  ['非双声道', '「需要立体声 WAV（左 I 右 Q），当前录音是 X 声道」。'],
  ['图像不完整', '「帧层通过（N 帧）但图像层不完整…」；不显示半张假图。'],
  ['WAV / Worker', 'not-wav / truncated / worker-load-failed / worker-run-failed…；通用兜底只给原因。'],
];

/* 示意帧：用 SVG 画一张带云带、海岸、经纬网与气旋的彩色合成图。
   只表达「一张 LRPT 图像长什么样」；不写真实坐标、时间、卫星编号或通道读数。
   每个实例的渐变 / 滤镜 id 带序号，主图与状态卡里的缩略图同页时不撞 id。 */
let lrptFrameSeq = 0;
S9.lrptFrame = () => {
  const u = `lrpt${++lrptFrameSeq}`;
  return `<svg class="s9-lrpt-frame-svg" viewBox="0 0 760 520" role="img" aria-label="LRPT 解码示意图：云带、海岸与气旋的彩色合成帧（示意样本）">
  <defs>
    <radialGradient id="${u}-ocean" cx="46%" cy="38%" r="80%">
      <stop offset="0" stop-color="#1b5261"/>
      <stop offset=".55" stop-color="#0d2b38"/>
      <stop offset="1" stop-color="#06121a"/>
    </radialGradient>
    <linearGradient id="${u}-limb" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#02050a" stop-opacity="0"/>
      <stop offset=".8" stop-color="#02050a" stop-opacity="0"/>
      <stop offset="1" stop-color="#02050a"/>
    </linearGradient>
    <linearGradient id="${u}-edge" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#02050a"/>
      <stop offset=".12" stop-color="#02050a" stop-opacity="0"/>
      <stop offset=".88" stop-color="#02050a" stop-opacity="0"/>
      <stop offset="1" stop-color="#02050a"/>
    </linearGradient>
    <filter id="${u}-cloud" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.006 0.011" numOctaves="5" seed="11" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 .91  0 0 0 0 .95  0 0 0 0 .94  1.35 0 0 0 -.58"/>
    </filter>
    <filter id="${u}-cloud2" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="4" seed="4" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 .88  0 0 0 0 .92  0 0 0 0 .92  1 0 0 0 -.5"/>
    </filter>
    <filter id="${u}-soft"><feGaussianBlur stdDeviation="26"/></filter>
    <filter id="${u}-soft2"><feGaussianBlur stdDeviation="8"/></filter>
    <mask id="${u}-band">
      <rect width="760" height="520" fill="black"/>
      <ellipse cx="360" cy="220" rx="380" ry="130" fill="white" filter="url(#${u}-soft)" opacity=".95"/>
      <ellipse cx="580" cy="330" rx="230" ry="110" fill="white" filter="url(#${u}-soft)" opacity=".8"/>
      <ellipse cx="180" cy="390" rx="240" ry="90" fill="white" filter="url(#${u}-soft)" opacity=".65"/>
      <ellipse cx="440" cy="90" rx="260" ry="80" fill="white" filter="url(#${u}-soft)" opacity=".55"/>
      <ellipse cx="250" cy="90" rx="130" ry="40" fill="white" filter="url(#${u}-soft)" opacity=".9"/>
    </mask>
    <pattern id="${u}-scan" width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="1" fill="#ffffff" opacity=".045"/>
    </pattern>
    <radialGradient id="${u}-vignette" cx="50%" cy="48%" r="72%">
      <stop offset=".6" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".55"/>
    </radialGradient>
  </defs>
  <rect width="760" height="520" fill="url(#${u}-ocean)"/>
  <g opacity=".75">
    <path d="M0 60 L70 40 L120 72 L150 54 L205 88 L180 150 L130 168 L92 230 L40 250 L0 238 Z" fill="#4c4a32"/>
    <path d="M0 60 L70 40 L120 72 L150 54 L205 88 L180 150 L130 168 L92 230 L40 250 L0 238 Z" fill="#79613b" opacity=".5"/>
    <path d="M156 292 L214 274 L258 300 L250 348 L206 366 L158 340 Z" fill="#6b5c39" opacity=".8"/>
    <path d="M590 410 L648 392 L706 420 L730 470 L672 502 L604 480 L576 444 Z" fill="#5b5032" opacity=".8"/>
  </g>
  <rect width="760" height="520" filter="url(#${u}-cloud)" mask="url(#${u}-band)" opacity=".9"/>
  <rect width="760" height="520" filter="url(#${u}-cloud2)" mask="url(#${u}-band)" opacity=".45"/>
  <g transform="translate(566 220)" opacity=".8" filter="url(#${u}-soft2)" fill="none" stroke="#f2f6f4" stroke-linecap="round">
    <path d="M0 0 C34 -8 66 16 58 48 C50 82 8 94 -22 74 C-56 52 -58 4 -24 -26 C18 -62 82 -48 102 -4" stroke-width="9"/>
    <path d="M-2 4 C-28 12 -48 -8 -40 -30 C-32 -54 -2 -62 18 -48 C44 -30 42 6 12 22 C-22 40 -62 22 -70 -10" stroke-width="6" opacity=".7"/>
  </g>
  <g stroke="#cfe4e8" stroke-opacity=".10" fill="none">
    <path d="M0 130h760M0 260h760M0 390h760M190 0v520M380 0v520M570 0v520"/>
  </g>
  <rect width="760" height="520" fill="url(#${u}-edge)"/>
  <rect width="760" height="520" fill="url(#${u}-vignette)"/>
  <rect width="760" height="520" fill="url(#${u}-limb)"/>
  <rect width="760" height="520" fill="url(#${u}-scan)"/>
  <path d="M10 10h18M10 10v18M750 10h-18M750 10v18M10 510h18M10 510v-18M750 510h-18M750 510v-18" stroke="#8fb4ff" stroke-width="1.2" fill="none" opacity=".7"/>
</svg>`;
};

/* 页头监视器：轨道弧 + I/Q 双波 + 三通道灯。全部 aria-hidden，只表示流程。 */
S9.lrptMonitor = () => `<div class="s9-lrpt-monitor" aria-hidden="true">
  <div class="s9-lrpt-monitor-head">
    <span>PASS / 下行</span>
    <span class="s9-mono">72k sym/s</span>
  </div>
  <div class="s9-lrpt-orbit">
    <svg viewBox="0 0 300 112" fill="none" aria-hidden="true">
      <path class="s9-lrpt-orb-grid" d="M12 96h276M44 18v78M112 18v78M188 18v78M256 18v78"/>
      <path class="s9-lrpt-orb-grid" d="M12 46h276"/>
      <path class="s9-lrpt-orb-arc" d="M26 86C74 8 214 4 272 78"/>
      <circle class="s9-lrpt-orb-planet" cx="150" cy="96" r="30"/>
      <path class="s9-lrpt-orb-link" d="M222 44 44 82"/>
      <g class="s9-lrpt-orb-sat" transform="translate(222 44)">
        <rect x="-10" y="-5" width="20" height="10" rx="1"/>
        <path d="M-18-5h8v10h-8zM10-5h8v10h-8z"/>
        <path d="M0-5V-9"/>
      </g>
      <g class="s9-lrpt-orb-gnd" transform="translate(44 82)">
        <path d="M0 0v14M-7 0h14M0 0l-5-9M0 0l5-9"/>
        <circle cx="0" cy="16" r="2"/>
      </g>
      <text class="s9-lrpt-orb-label" x="232" y="34">SAT</text>
      <text class="s9-lrpt-orb-label" x="18" y="108">GND</text>
    </svg>
  </div>
  <div class="s9-lrpt-monitor-foot">
    <div class="s9-lrpt-iq">
      <span class="s9-mono">I / Q</span>
      <svg viewBox="0 0 150 30" fill="none" aria-hidden="true">
        <path class="s9-lrpt-iq-axis" d="M2 15h146"/>
        <path class="s9-lrpt-iq-i" d="M2 15c10-11 18-11 28 0s18 11 28 0 18-11 28 0 18 11 28 0 18-11 28 0"/>
        <path class="s9-lrpt-iq-q" d="M2 15c10 11 18 11 28 0s18-11 28 0 18 11 28 0 18-11 28 0 18 11 28 0"/>
      </svg>
    </div>
    <div class="s9-lrpt-rgb">
      <span class="s9-mono">3 CH</span>
      <i data-ch="r">R</i><i data-ch="g">G</i><i data-ch="b">B</i>
      <b class="s9-mono">→ RGB</b>
    </div>
  </div>
  <div class="s9-lrpt-monitor-note s9-mono">示意 · 非业务读数</div>
</div>`;

S9.B.pg_lrpt_decode = () => {
  const contract = S9.routeDataContract('/lrpt-decode', 'toolCalc');
  const limits = S9.LRPT_LIMITS;
  const stages = S9.LRPT_STAGES;
  const states = S9.LRPT_STATES;
  const errors = S9.LRPT_ERRORS;

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-lrpt-head" ${S9.attrI(1)}>
    <div class="s9-lrpt-head-main">
      <span class="s9-lrpt-kicker s9-mono">TOOLS / LRPT DOWNLINK</span>
      <div class="s9-lrpt-title-row">
        <h2 class="s9-h s9-lrpt-title">LRPT 解码器</h2>
        <span class="s9-lrpt-title-en s9-mono">METEOR LRPT</span>
        <span class="s9-lrpt-count s9-mono">
          <span>1 个上传口<i>·</i></span>
          <span>3 通道<i>·</i></span>
          <span>4 段链路<i>·</i></span>
          <span>128 MB 上限</span>
        </span>
      </div>
      <p class="s9-lrpt-sub">上传气象卫星过境录音（288 kHz 立体声 I/Q），离线解码出三通道图像</p>
      <p class="s9-lrpt-scope">
        <span class="s9-lrpt-scope-kicker s9-mono">READ PATH</span>
        选录音 → 本地读取 → Worker 解码 → 取走 PNG
        <span class="s9-lrpt-scope-dot" aria-hidden="true"></span>
        音频不出浏览器
      </p>
      <div class="s9-lrpt-tags">
        ${F.tag('LOCAL · 本机', { tone: 'green' })}
        ${F.tag('SIG · LAB', { tone: 'blue' })}
        ${F.tag('WAV · 立体声 I/Q')}
      </div>
    </div>
    <div class="s9-lrpt-head-side">
      <div class="s9-lrpt-head-tools">
        <span class="s9-lrpt-head-tools-note s9-mono">0 外传 · 0 落盘</span>
        ${F.btn(`数字模式知识`, { variant: 'outline', small: true, noArrow: true, href: `#/knowledge`, act: 'go', board: 'knowledge' })}
      </div>
      ${S9.lrptMonitor()}
      ${F.note('轨道、I/Q 波形与通道灯只表示「输入 → 解码 → 三通道图像」的流程，不表示真实过境、频率或信号强度。')}
    </div>
  </div>`;

  /* ---------- 01 任务简报 ---------- */
  const limitCell = (l) => `<div class="s9-lrpt-limit" data-tone="${l.tone}">
    <div class="s9-lrpt-limit-head">
      <span class="s9-lrpt-limit-no s9-mono" aria-hidden="true">${l.no}</span>
      <span class="s9-lrpt-limit-label">${escText(l.label)}</span>
    </div>
    <div class="s9-lrpt-limit-value">
      <b class="s9-mono">${escText(l.value)}</b>
      <i class="s9-mono">${escText(l.unit)}</i>
    </div>
    <p class="s9-lrpt-limit-note">${escText(l.note)}</p>
  </div>`;

  const brief = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="lrpt-brief-h">LRPT 录音的四条硬约束与上传说明</h3>
    <div class="s9-lrpt-brief-body">
      <div class="s9-lrpt-limits">${limits.map(limitCell).join('')}</div>
      <blockquote class="s9-lrpt-quote">
        <span class="s9-lrpt-quote-mark" aria-hidden="true">“</span>
        <p>上传一段 Meteor-M 系列的 LRPT 过境录音（72k 符号/s）。录音需是立体声 I/Q WAV（左声道 I、右声道 Q），采样率不低于 144 kHz —— SDR# 等软件直接录下的基带即可。</p>
        <footer class="s9-mono">tools.upload-an-lrpt-recording</footer>
      </blockquote>
    </div>
    <div class="s9-lrpt-panel-foot">${F.note('读取前先检查体积，Worker 里再检查 WAV / 采样率 / 声道；不合格直接给出原因，不进入解码。')}</div>
  `, { className: 's9-lrpt-brief', attrs: `aria-labelledby="lrpt-brief-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 任务简报 / BRIEF', '原文 1 段 · 4 条硬约束') })}`;

  /* ---------- 02 输入 / 03 成像 ---------- */
  const accept = [
    ['格式', 'WAV'],
    ['声道', '2 · I / Q'],
    ['采样率', '≥ 144 kHz'],
    ['上限', '128 MB'],
    ['输出', 'PNG'],
  ];
  const acceptCell = ([k, v]) => `<div class="s9-lrpt-accept-cell">
    <span>${escText(k)}</span>
    <b class="s9-mono">${escText(v)}</b>
  </div>`;

  const intake = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="lrpt-intake-h">输入：本次解码的录音与接受条件</h3>
    <div class="s9-lrpt-intake-body">
      <div class="s9-lrpt-file" data-state="done">
        <span class="s9-lrpt-file-icon" aria-hidden="true">${F.iconSvg('satellite')}</span>
        <div class="s9-lrpt-file-main">
          <span class="s9-lrpt-file-name s9-mono">meteor-m2_pass_示意.wav</span>
          <span class="s9-lrpt-file-meta s9-mono">WAV · 2 CH · 288 kHz · 示意 36.8 MB</span>
        </div>
        <span class="s9-lrpt-file-state"><i aria-hidden="true"></i>已解码</span>
      </div>
      <p class="s9-lrpt-intake-note">成品在右侧「成像」。要换一段，点成像台底部的「解码其他文件」重置，输入区会回到上传口。</p>
      <div class="s9-lrpt-accept" role="group" aria-label="接受条件">${accept.map(acceptCell).join('')}</div>
      <div class="s9-lrpt-session" role="group" aria-label="本次会话状态">
        <div class="s9-lrpt-session-head">
          <span>会话 / SESSION</span>
          <b class="s9-mono">DONE</b>
        </div>
        <ol class="s9-lrpt-session-steps">
          <li data-state="done"><i aria-hidden="true"></i><span>选录音</span><b class="s9-mono">01</b></li>
          <li data-state="done"><i aria-hidden="true"></i><span>读取</span><b class="s9-mono">02</b></li>
          <li data-state="done"><i aria-hidden="true"></i><span>解码</span><b class="s9-mono">03</b></li>
          <li data-state="ready"><i aria-hidden="true"></i><span>导出 PNG</span><b class="s9-mono">04</b></li>
        </ol>
        <p class="s9-lrpt-session-note">读取与解码都已完成；导出是浏览器下载动作。</p>
      </div>
      <div class="s9-lrpt-local">
        <i aria-hidden="true"></i>
        <b class="s9-mono">LOCAL ONLY</b>
        <span>音频字节只在本机读取与解码，不上传。</span>
      </div>
    </div>
    <div class="s9-lrpt-panel-foot">${F.note('上传口只取第一个文件；读取完成后的 ArrayBuffer 直接转移给 Worker，主线程不留副本。结果出来后输入区不显示上传口。')}</div>
  `, { className: 's9-lrpt-intake', attrs: `aria-labelledby="lrpt-intake-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 输入 / INTAKE', '1 个 WAV · 只读本机') })}`;

  const image = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="lrpt-image-h">成像结果：三通道合成图与导出</h3>
    <div class="s9-lrpt-plate">
      <div class="s9-lrpt-frame">
        <div class="s9-lrpt-frame-top">
          <span class="s9-mono">FRAME · 示意</span>
          <span class="s9-lrpt-frame-ch">
            <i data-ch="r">R</i><i data-ch="g">G</i><i data-ch="b">B</i>
            <b class="s9-mono">→ RGB</b>
          </span>
        </div>
        <div class="s9-lrpt-frame-art">${S9.lrptFrame()}</div>
        <div class="s9-lrpt-frame-foot">
          <span class="s9-mono">METEOR LRPT · 3 CH</span>
          <span class="s9-mono">1180 × 780（示意）</span>
        </div>
      </div>
      <div class="s9-lrpt-receipt">
        <div class="s9-lrpt-receipt-cell"><span>文件</span><b class="s9-mono">meteor-m2_pass_示意.wav</b></div>
        <div class="s9-lrpt-receipt-cell"><span>尺寸</span><b class="s9-mono">示意 1180 × 780</b></div>
        <div class="s9-lrpt-receipt-cell"><span>输出</span><b class="s9-mono">PNG</b></div>
      </div>
      <div class="s9-lrpt-image-actions">
        ${F.btn('下载 PNG', { variant: 'accent', small: true, noArrow: true, extra: 'type="button"' })}
        ${F.btn('解码其他文件', { variant: 'outline', small: true, noArrow: true, extra: 'type="button"' })}
      </div>
      <p class="s9-lrpt-image-note">三通道在 Worker 内合成为 RGB；页面只收到 width / height / rgb。图像按返回尺寸显示，不拉伸、不裁切；示例为一张完整帧。</p>
    </div>
    <div class="s9-lrpt-panel-foot">${F.note('下载是浏览器对 PNG data URL 的下载动作；图像只在内存里生成，不写本地存储。示例帧、文件名、尺寸与体积都是设计板示意样本。')}</div>
  `, { className: 's9-lrpt-image', attrs: `aria-labelledby="lrpt-image-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 成像 / IMAGE', 'RGB → PNG · 示意帧') })}`;

  const deck = `<div class="s9-lrpt-deck">${intake}${image}</div>`;

  /* ---------- 04 解码链 ---------- */
  const stage = (s) => `<li class="s9-lrpt-stage" data-tone="${s.tone}" data-out="${s.out ? '1' : '0'}">
    <span class="s9-lrpt-stage-no s9-mono" aria-hidden="true">${s.no}</span>
    <div class="s9-lrpt-stage-main">
      <div class="s9-lrpt-stage-head">
        <h4 class="s9-lrpt-stage-name">${escText(s.name)}</h4>
        <span class="s9-lrpt-stage-en s9-mono">${escText(s.en)}</span>
      </div>
      <p class="s9-lrpt-stage-note">${escText(s.note)}</p>
    </div>
  </li>`;

  const pipeline = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="lrpt-pipeline-h">解码链：解调、Viterbi、RS、JPEG 与图像</h3>
    <ol class="s9-lrpt-stages">${stages.map(stage).join('')}</ol>
    <div class="s9-lrpt-panel-foot">${F.note('整条链路在 Web Worker 里一次算完；协议没有中间进度，页面只显示「已用时」，不画百分比。')}</div>
  `, { className: 's9-lrpt-pipeline', attrs: `aria-labelledby="lrpt-pipeline-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('04 解码链 / PIPELINE', '4 段 + 输出 · 一次 Worker 调用') })}`;

  /* ---------- 05 实验告示 ---------- */
  const lab = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="lrpt-lab-h">实验性说明：QPSK 真实基带、OQPSK 合成信号与硬判决限制</h3>
    <div class="s9-lrpt-lab-body">
      <div class="s9-lrpt-lab-tags">
        ${F.tag('QPSK · 真实基带 187.5 kHz', { tone: 'green' })}
        ${F.tag('OQPSK · 合成 288 kHz', { tone: 'gold' })}
        ${F.tag('硬判决 · 尽力而为', { tone: 'blue' })}
      </div>
      <p class="s9-lrpt-lab-copy">实验性功能：Meteor-M2 的 QPSK 过境录音已在一段公开的真实基带（187.5 kHz）上验证出图（定时与载波环路跟踪、逐帧解相位模糊、跳过 RS 无法纠正的帧）；M2-3 / M2-4 的 OQPSK 目前只在 lrpt-encoder 合成的 288 kHz 信号上验证过。仍是硬判决译码，弱信号录音可能只得到不完整的图像。</p>
    </div>
    <div class="s9-lrpt-panel-foot">${F.note('整段原文照录 tools.lrpt-experimental-note；三个标签只摘原文里的验证条件，不改写结论。')}</div>
  `, { className: 's9-lrpt-lab', attrs: `aria-labelledby="lrpt-lab-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead('05 实验告示 / LAB NOTE', 'QPSK 已验证 · OQPSK 仅合成 · 硬判决') })}`;

  /* ---------- 06 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="lrpt-after-h">页尾：自测、相关主题与溯源都没有登记</h3>
    <div class="s9-lrpt-after-body">
      <div class="s9-lrpt-after-cell">
        <span class="s9-mono">自测 / QUIZ</span>
        <b>未登记</b>
        <p>/lrpt-decode 不在 topic_quiz::TOPIC_TOPS，路由外壳不追加自测。</p>
      </div>
      <div class="s9-lrpt-after-cell">
        <span class="s9-mono">相关主题 / RELATED</span>
        <b>未登记</b>
        <p>/lrpt-decode 不在 related::RELATED，路由外壳不追加相关主题。</p>
      </div>
      <div class="s9-lrpt-after-cell">
        <span class="s9-mono">溯源 / PROVENANCE</span>
        <b>未挂载</b>
        <p>LrptDecoderPage 没有挂 ProvenanceNote，页尾没有来源行。</p>
      </div>
    </div>
    <div class="s9-lrpt-panel-foot">${F.note('产品页在这里没有内容；本板不补题库、不画假链接。')}</div>
  `, { className: 's9-lrpt-after', attrs: `aria-labelledby="lrpt-after-h" ${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead('06 页尾 / AFTER', '0 块 · 未登记外壳') })}`;

  /* ---------- 设计板专用：状态矩阵 ---------- */
  const stateBody = (key) => {
    if (key === 'idle') {
      return `<div class="s9-lrpt-mini-drop">
        <span class="s9-lrpt-mini-drop-icon" aria-hidden="true">${F.iconSvg('arrowUp')}</span>
        <b>选择一段 LRPT 过境录音</b>
        <span>点击选择或拖拽音频文件到此处</span>
      </div>
      <div class="s9-lrpt-mini-screen" aria-hidden="true">
        <i></i><i></i><i></i><span class="s9-mono">NO SIGNAL</span>
      </div>`;
    }
    if (key === 'reading' || key === 'decoding') {
      return `<div class="s9-lrpt-mini-line">
        <i class="s9-lrpt-spin" aria-hidden="true"></i>
        <span>${key === 'reading' ? '正在读取文件…' : '正在后台解码，请稍候…'}</span>
        <b class="s9-mono">${key === 'reading' ? '0.2 s' : '12.4 s'}</b>
      </div>
      <div class="s9-lrpt-mini-scan" aria-hidden="true">
        <i class="s9-lrpt-mini-scanline"></i>
        <span class="s9-mono">${key === 'reading' ? 'READ' : 'DECODE'}</span>
        <span class="s9-lrpt-mini-lamps"><i data-ch="r"></i><i data-ch="g"></i><i data-ch="b"></i></span>
      </div>
      <div class="s9-lrpt-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true, extra: 'type="button"' })}</div>`;
    }
    if (key === 'error') {
      return `<div class="s9-lrpt-mini-alert">${F.alert('需要采样率不低于 144 kHz 的立体声 I/Q WAV…当前录音是 44100 Hz（示意）。', { tone: 'error' })}</div>
        <div class="s9-lrpt-mini-drop s9-lrpt-mini-drop--retry">
          <span class="s9-lrpt-mini-drop-icon" aria-hidden="true">${F.iconSvg('arrowUp')}</span>
          <b>换一段录音</b>
          <span>输入区不消失，可直接重试</span>
        </div>`;
    }
    return `<div class="s9-lrpt-mini-result">
      <div class="s9-lrpt-mini-result-frame" aria-hidden="true">${S9.lrptFrame()}</div>
      <div class="s9-lrpt-mini-result-main">
        <span class="s9-mono">meteor-m2_pass_示意.wav</span>
        <b class="s9-mono">示意 1180 × 780</b>
        <div>${F.btn('下载 PNG', { variant: 'accent', small: true, noArrow: true, extra: 'type="button"' })}${F.btn('解码其他文件', { variant: 'outline', small: true, noArrow: true, extra: 'type="button"' })}</div>
      </div>
    </div>`;
  };

  const stateCard = (s) => `<article class="s9-lrpt-state" data-kind="${s.key}">
    <header class="s9-lrpt-state-head">
      <span class="s9-lrpt-state-lamp" aria-hidden="true"></span>
      <span class="s9-lrpt-state-name">${s.label} / ${s.en}</span>
    </header>
    <div class="s9-lrpt-state-body">${stateBody(s.key)}</div>
    <p class="s9-lrpt-state-note">${escText(s.text)}</p>
  </article>`;

  const stateRows = errors.map(([k, v]) => [F.mono(k), v, F.badge(k === 'WAV / Worker' ? '兜底' : '既有文案', k === 'WAV / Worker' ? '' : 'accent')]);
  const statesPanel = `${F.panel('', '', `
    <div class="s9-lrpt-state-grid">${states.map(stateCard).join('')}</div>
    <div class="s9-lrpt-errors">
      <span class="s9-label">错误分支 / ERRORS</span>
      <div class="s9-lrpt-table-wrap" tabindex="0" role="region" aria-label="错误分支表（可横向滚动）">
        ${F.table(['分支', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
    </div>
    ${F.note('读取 / 解码两态共用同一条状态区；错误态保留输入区；结果态替换输入区。设计板把五种状态并置，产品每次只显示一种。')}
  `, { className: 's9-lrpt-states', attrs: `data-lrpt-board-only="1"`, rawBody: true, head: F.panelHead('状态矩阵 / STATES', '5 种会话状态 · 1 组错误分支') })}`;

  /* ---------- 设计板专用：版式 ---------- */
  const wire = (kind) => `<div class="s9-lrpt-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-lrpt-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-lrpt-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-lrpt-layouts">
      ${layoutCard('桌面', '', '≥ 1200px', '页头左文右 340px 监视器；01 四条约束横排；02 / 03 为 5 : 7 双栏；04 五段横排；05 / 06 整宽。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1199px', '页头纵排，监视器整宽；01 约束 2 × 2；02 / 03 在 900 以上仍是双栏，900 以下单列；04 五段改两行。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '全部单列；约束 2 × 2；成像帧满宽；收据三格纵排；解码链竖排；页尾三格纵排。', 'mobile')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '文件名可换行；成像帧不裁切；按钮整宽 40px；0 横向滚。', 'states')}
    </div>
    <div class="s9-lrpt-layouts-foot">${F.note('本页没有筛选、排序、详情抽屉、历史或收藏；「版式状态」只描述重排与五种会话状态，不新增可操作能力。')}</div>
  `, { className: 's9-lrpt-layouts-panel', attrs: `data-lrpt-board-only="1"`, rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 2 栏工作台') })}`;

  /* ---------- 设计板专用：数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-lrpt-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 /lrpt-decode · 标题 / 分组 计算 · 解码 / 产品签名 Lab', 'crates/core/src/registry.rs · S9.ROUTES', F.badge('已登记', 'accent')],
          [F.mono('上传入口'), '1 个拖放区；accept audio/wav,.wav；≤ 128 MiB；只取第一个文件', 'FileDropZone + lrpt_decoder_page.rs::MAX_BYTES', F.badge('本机读取')],
          [F.mono('会话状态'), 'reading / processing / elapsed / cancel / reset', 'DecodeSession（decode_session.rs）', F.badge('本地异步')],
          [F.mono('解码器'), 'public/decode-worker.js + public/lrpt-worker/lrpt_worker_bg.wasm', 'Web Worker · 音频不上传', F.badge('本机')],
          [F.mono('结果形态'), '{ width, height, rgb }；RGB 三平面交错', 'lrpt_worker.rs::parse_message', F.badge('随文件可得', 'accent')],
          [F.mono('渲染'), 'RGB → RGBA → ImageData → canvas.toDataURL(image/png)', 'lrpt_decoder_page.rs::render_rgb', F.badge('内存')],
          [F.mono('链路'), '解调 → Viterbi → RS → JPEG → 三通道合成', 'crates/lrpt-worker/src/lib.rs', F.badge('Worker')],
          [F.mono('限制'), '128 MiB / 300 s 超时 / ≥ 144 kHz / 2 声道', 'MAX_BYTES · DECODE_TIMEOUT_SECS · lrpt-worker', F.badge('已登记')],
          [F.mono('错误回执'), '过大 / 超时 / 采样率 / 声道 / 图像不完整 / WAV / Worker', 'decode_session.rs · decode_worker.rs · tools.json', F.badge('界面词典', 'accent')],
          [F.mono('空态策略'), '未选文件不预置录音或图像；错误态保留上传区；不补示例帧', '页面状态机', F.badge('必须保持')],
          [F.mono('页尾'), '自测 0 题 / 相关主题 0 条 / 溯源行 0 条', 'topic_quiz / related / ProvenanceNote 均未登记', F.badge('不适用')],
          [F.mono('多语言'), '中文文案经 t() / tf() 取 en / es 界面词典', 'data/i18n/*/tools.json · common.json · radio.json', F.badge('译文层')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发业务请求', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('派生层'), '约束条、轨道监视器、解码链、状态快照、错误表', '设计板呈现 · 不改写 Worker 结果', F.badge('派生')],
          [F.mono('示例数据'), 'meteor-m2_pass_示意.wav · 1180 × 780 · 36.8 MB · 12.4 s', '设计板示意样本 · 非业务读数', F.badge('示意样本')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('约束条、监视器、解码链与状态快照都是版式层：产品只有 width / height / rgb、已用时与错误文案；不新增通道预览、参数、进度百分比或历史。')}
    ${F.note('页尾自测 / 相关主题 / 溯源行未登记，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-lrpt-contract', attrs: `data-lrpt-board-only="1"`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 设计板专用：改版对照 ---------- */
  const changed = [
    ['页头', '标题 + 副标题 + 一个「数字模式知识」按钮', '身份 + **4 项计数 + 下行监视器** + 读法 + 本机标签'],
    ['说明', '一张卡里两段文字', '**01 任务简报**：4 条硬约束 + 原文引用'],
    ['上传', '一个大虚线框，结果出来后消失', '**02 输入**：结果态文件卡 + 接受条件 + LOCAL 印章'],
    ['读取 / 解码', '一行 spinner + 文案 + 取消', '**状态矩阵**：读取 / 解码分态，已用时一处读数，扫描舱不停'],
    ['结果', '文件名 + 尺寸 + 两个按钮 + 一张图', '**03 成像**：框线帧 + 收据 + 主次动作 + 通道说明'],
    ['链路', '只藏在「解调 → Viterbi → RS → JPEG」提示里', '**04 解码链**：4 段 + 输出，明说「无中间进度」'],
    ['实验说明', '小字一段', '**05 实验告示**：三枚验证标签 + 原文整段'],
    ['页尾', '没有内容', '**06 页尾 0 块**：自测 / 相关 / 溯源都标「未登记」'],
    ['手机', '单列，上传区 324 宽', '单列，约束 2 × 2，成像帧满宽，按钮整宽，0 横向滚'],
    ['能力', '上传 / 解码 / 下载 / 重置', '**一条不多**：无参数、通道切换、进度百分比、历史、收藏或第二个题库'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-lrpt-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-lrpt-decoder-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-lrpt-changed', attrs: `data-lrpt-board-only="1"`, rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 设计板专用：族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-lrpt-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 监视器）→ 01 简报 → 02 输入 / 03 成像 → 04 解码链 → 05 实验告示 → 06 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.frame · F.panel · F.panelHead · F.dropZone · F.tag · F.badge · F.alert · F.btn · F.table · F.note · F.iconSvg'],
          ['差异清单', `本页 = 1 个上传口 + 5 种状态 + 1 张结果帧；无参数、搜索、筛选、详情、历史、收藏、通道切换或进度百分比。`],
          ['相邻页面', '/modes 数字模式；/tools 计算器目录；/apt-decoder APT 云图；/sstv-decode SSTV；/weather-sat 气象卫星；/sdr SDR。本页只解 Meteor LRPT WAV。'],
          ['覆盖路由', '/lrpt-decode · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-lrpt-family', attrs: `data-lrpt-board-only="1"`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-LAB', 'toolCalc 族 · 单文件图像解码') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-lrpt-page" data-route-board="pg_lrpt_decode" data-sig="lab" data-data-source="${escText(contract.source)}" data-availability="${escText(contract.availability)}" data-api="0">
    ${head}
    ${brief}
    ${deck}
    ${pipeline}
    ${lab}
    ${after}
    ${statesPanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
