/* S9 CONSOLE · s9/src/pages/pg_apt_decoder.js · NOAA APT 解码器（/apt-decoder）页面级板
   功能基线：crates/app/src/pages/apt_decoder/{apt_decoder_page,apt_result_view,channel_view,apt_worker}.rs
   + crates/app/src/decode_session.rs（读取 / 解码 / 取消 / 超时 / 重置）
   + crates/app/src/ui/file_drop_zone.rs（单文件拖放）
   + crates/apt/src/{lib,demod,sync,image}.rs（2400 Hz 副载波 · 4160 字/s · 2 行/s · 909 px/通道 · 遥测楔形校准）
   + data/i18n/{zh,en,es}/{tools,common,radio}.json 的页面文案
   + 路由外壳追加的「自测 3 题」（/apt-decoder → 传播）与「相关主题」。
   版面：页头（接收口径 + 双通道扫描带）→ 01 接收台（4 项口径 + 3 步核对）
        → 02 收件口（拖放 + 读取 / 解码 / 错误三态）→ 03 结果（会话条 + 灰度 A/B + 假彩色 + 读数）
        → 04 回执（3 页面 + 5 解码 + 4 会话）→ 05 页尾（自测 3 + 相关 3 + 溯源 0）
        → 状态 / 版式 / 数据契约 / 改版 / 族级。

   结果态的文件名、尺寸、行数、采样率、时长与示例云图是设计板示意样本，
   不是产品预置数据；2400 Hz / 4160 字/s / 2 行/s / 909 px / 1040 Hz 是 crates/apt 的编译期常量，
   96 MiB 是页面 MAX_BYTES，错误文案与选项都是页面 / 词典的逐字快照。
   真实口径与差异见 docs/design/modern/s9-apt-decoder-page-redesign.md。 */

/* 结果态示意样本：640 行 × 2 行/s = 320 s；909 = ham_web_apt::IMAGE_WORDS。 */
S9.APT_SAMPLE = {
  file: 'noaa19-apt-137100.wav',
  width: 909,
  height: 640,
  lines: 640,
  rate: 20800,
  duration: 320.0,
};

/* 五态是产品的真实分支：空闲 / 读取 / 解码 / 错误 / 结果；
   取消、文件过大、出图失败与显示分支是并列出口。 */
S9.APT_STATES = [
  { key: 'idle', label: '空闲', en: 'IDLE', text: '未选文件；拖放区与接收口径可读，无结果、无错误。', tag: '默认' },
  { key: 'reading', label: '读取', en: 'READING', text: '正在读取文件…；显示已用时与取消，拖放区隐藏。', tag: '子阶段' },
  { key: 'decoding', label: '解码', en: 'DECODING', text: '正在后台解码，请稍候…；显示已用时与取消，拖放区隐藏。', tag: '子阶段' },
  { key: 'error', label: '错误', en: 'ERROR', text: '保留拖放区并给出原因；可重新选择文件。', tag: '页面 / 会话 / 解码回执' },
  { key: 'result', label: '结果', en: 'RESULT', text: '替换输入区：会话条、灰度 A/B 或假彩色、读数与「解码其他文件」。', tag: '替换输入区' },
  { key: 'cancel', label: '取消', en: 'CANCEL', text: '回到空闲；清空文件名 / 错误；结果在 start 时已清空。', tag: '操作' },
  { key: 'too-large', label: '文件过大', en: 'TOO LARGE', text: '读取前拦截；拖放区仍在，可直接重选文件。', tag: '页面回执' },
  { key: 'render-failed', label: '出图失败', en: 'RENDER FAILED', text: '图已解出但 canvas 编码失败；走错误态，拖放区回来，可重选文件。', tag: '错误分支' },
  { key: 'gray', label: '灰度 A/B', en: 'GRAY', text: '默认显示；两通道并排，同一高度，各自「下载 PNG」。', tag: '结果分支' },
  { key: 'false-colour', label: '假彩色', en: 'FALSE COLOUR', text: '一张合成图；只换显示，不重新解码，没有额外参数。', tag: '结果分支' },
];

/* 页面回执：tools.json / radio.json 逐字。{} 是产品占位符，设计板不写死示例值。 */
S9.APT_PAGE_ERRORS = [
  {
    key: 'too-large',
    label: '文件过大',
    trigger: '读取前拦截',
    text: '文件过大（约 {} MB），上限 {} MB。解码需要把整段音频载入内存，建议先降采样到 8–16 kHz 单声道，或只截取过境那一段。',
  },
  {
    key: 'timeout',
    label: '解码超时',
    trigger: '300 s 会话超时',
    text: '解码超时：已终止（录音过长，或该模式下没有可解调的信号）',
  },
  {
    key: 'failed',
    label: '解码失败（通用）',
    trigger: 'Worker 异常 / 协议错误',
    text: '解码失败，请确认是 APT 音频（WAV）',
  },
];

/* 解码器回执：ham_web_apt::Error::code() → 界面词典。 */
S9.APT_DECODE_ERRORS = [
  { key: 'not-wav', label: '不是 WAV', text: '不是有效的 WAV 文件' },
  { key: 'unsupported-format', label: '格式不支持', text: '不支持的音频格式（仅支持 PCM / IEEE float WAV）' },
  { key: 'truncated', label: '数据不完整', text: '音频文件数据不完整' },
  { key: 'no-audio', label: '没有音频', text: '文件中没有可解码的音频数据' },
  { key: 'too-short', label: '音频过短', text: '音频过短，无法解码出图像' },
];

/* 会话回执：DecodeSession / tools.json / radio.json 逐字。 */
S9.APT_SESSION_ERRORS = [
  { key: 'io', label: '读取 / 发送失败', text: '文件读取或发送失败（{}）' },
  { key: 'worker-create', label: 'Worker 未创建', text: '无法创建解码 Worker，请刷新页面重试' },
  { key: 'worker-load', label: 'Worker 加载失败', text: '解码模块加载失败，请刷新页面后重试（若在开发环境，请确认已构建解码 Worker）' },
  { key: 'worker-run', label: 'Worker 运行失败', text: '解码模块运行失败（{}），请重新选择文件重试' },
];

/* 01 接收台的四项口径：全部按页面原句拆分，不新增步骤。 */
S9.APT_RECEIVE = [
  {
    key: 'signal',
    no: '01',
    label: '信号',
    en: 'SIGNAL',
    value: '137 MHz · FM',
    text: '上传一段从 NOAA 气象卫星接收的 APT 音频（137 MHz FM 解调后的 WAV）',
    tone: 'gold',
  },
  {
    key: 'decode',
    no: '02',
    label: '解码',
    en: 'DECODE',
    value: '2400 Hz · AM',
    text: '在浏览器本地解调 2400 Hz 副载波并重建可见光 / 红外云图',
    tone: 'accent',
  },
  {
    key: 'pass',
    no: '03',
    label: '时机',
    en: 'PASS',
    value: '10–15 min',
    text: '典型过境约 10–15 分钟，建议配合过境预报提前录制。',
    tone: 'blue',
  },
  {
    key: 'local',
    no: '04',
    label: '本机',
    en: 'LOCAL',
    value: 'WORKER',
    text: '解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。',
    tone: 'green',
  },
];

S9.APT_COUNT = {
  states: S9.APT_STATES.length,
  receive: S9.APT_RECEIVE.length,
  pageErrors: S9.APT_PAGE_ERRORS.length,
  decodeErrors: S9.APT_DECODE_ERRORS.length,
  sessionErrors: S9.APT_SESSION_ERRORS.length,
  allErrors: S9.APT_PAGE_ERRORS.length + S9.APT_DECODE_ERRORS.length + S9.APT_SESSION_ERRORS.length,
  channels: 2,
  limit: '96 MiB',
  upload: 1,
};

S9.aptNo = (i) => String(i + 1).padStart(2, '0');

/* 页头双通道扫描带：137 MHz 下行 → 2400 Hz AM → 两条 909 px 扫描行。
   只画形态：不编码真实卫星、时间、地理或天气。 */
S9.aptScan = () => `<svg class="s9-apt-scan-svg" viewBox="0 0 300 142" fill="none" aria-hidden="true">
  <rect x=".5" y=".5" width="299" height="141" stroke="currentColor" stroke-opacity=".42"></rect>
  <g stroke="currentColor" stroke-opacity=".06">
    <path d="M0 30h300M0 60h300M0 90h300M0 120h300"></path>
    <path d="M60 0v142M120 0v142M180 0v142M240 0v142"></path>
  </g>
  <g fill="currentColor" font-family="var(--font-mono)" font-size="8" letter-spacing=".06em">
    <text x="12" y="16" fill-opacity=".62">137 MHz · FM</text>
    <text x="288" y="16" text-anchor="end" fill-opacity=".62">APT · 2400 Hz</text>
  </g>
  <g stroke="currentColor" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M236 27l5-5 5 5-5 5z"></path>
    <path d="M231 22l-4-4M246 32l4 4"></path>
    <path d="M241 27v6"></path>
  </g>
  <path d="M236 35c-2 10-14 16-28 18" stroke="currentColor" stroke-opacity=".45" stroke-dasharray="2 4"></path>
  <path d="M18 37h264M18 84h264" stroke="currentColor" stroke-opacity=".22"></path>
  <g fill="currentColor" font-family="var(--font-mono)" font-size="8" letter-spacing=".06em">
    <text x="12" y="34" fill-opacity=".78">A · VIS</text>
    <text x="12" y="81" fill-opacity=".78">B · IR</text>
  </g>
  <g stroke="currentColor">
    <rect x="44" y="42" width="238" height="26" stroke-opacity=".35"></rect>
    <rect x="44" y="84" width="238" height="26" stroke-opacity=".35"></rect>
    <rect x="49" y="48" width="13" height="7" fill="currentColor" fill-opacity=".92" stroke="none"></rect>
    <rect x="49" y="90" width="13" height="7" fill="currentColor" fill-opacity=".92" stroke="none"></rect>
    <g stroke-opacity=".55" stroke-linecap="round">
      <path d="M68 56c14-6 22 4 34-1s20-9 32-3 20 8 32 2 24-8 36-2 20 8 32 2 22-8 28-4"></path>
      <path d="M68 62c12-4 20 3 30-1s18-7 28-2 18 7 28 2 20-6 30-1 20 7 30 2 22-5 26-2"></path>
      <path d="M68 98c14-6 22 4 34-1s20-9 32-3 20 8 32 2 24-8 36-2 20 8 32 2 22-8 28-4"></path>
      <path d="M68 104c12-4 20 3 30-1s18-7 28-2 18 7 28 2 20-6 30-1 20 7 30 2 22-5 26-2"></path>
    </g>
    <g stroke-opacity=".3" stroke-dasharray="1 3">
      <path d="M232 44v22M238 44v22M244 44v22M250 44v22M256 44v22M262 44v22M268 44v22"></path>
      <path d="M232 86v22M238 86v22M244 86v22M250 86v22M256 86v22M262 86v22M268 86v22"></path>
    </g>
  </g>
  <path d="M250 36v98" stroke="currentColor" stroke-opacity=".6" stroke-dasharray="2 4"></path>
  <path d="M246 36h8M250 36v5" stroke="currentColor" stroke-opacity=".9" stroke-width="1.2"></path>
  <g stroke="currentColor" stroke-opacity=".45">
    <path d="M44 124h238M44 124v4M163 124v4M282 124v4"></path>
  </g>
  <g fill="currentColor" font-family="var(--font-mono)" font-size="8" letter-spacing=".05em">
    <text x="44" y="138" fill-opacity=".62">0</text>
    <text x="163" y="138" text-anchor="middle" fill-opacity=".62">455</text>
    <text x="282" y="138" text-anchor="end" fill-opacity=".62">909 px / LINE</text>
  </g>
</svg>`;

/* 示例云图：只表达云带、海岸与冷云顶的形态，不编码真实卫星 / 时间 / 地理 / 天气。
   kind = a（可见光）/ b（红外）/ fc（假彩色：红 = A，绿 = 蓝 = B）。 */
S9.aptSample = (kind) => {
  const id = `apt-${kind}`;
  const stars = [
    [26, 20], [54, 34], [88, 16], [126, 28], [164, 18], [202, 32], [238, 20], [272, 30],
    [40, 64], [110, 54], [186, 62], [250, 56], [70, 102], [148, 96], [222, 104], [282, 96],
  ].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".7"></circle>`).join('');

  const bands = `
    <path d="M-12 50c30-14 54-4 78-16s46-14 66 0 38 10 56 2 44-5 60 6 34 8 52 2v30H-12z" fill="currentColor" opacity=".22"></path>
    <path d="M-12 120c30-18 58-6 82-20s48-16 70-2 40 12 62 4 42-8 62 2 30 10 46 4v46H-12z" fill="currentColor" opacity=".36"></path>
    <path d="M12 196c20-26 46-16 66-30s44-18 66-4 36 20 58 12 34-12 52 2 22 14 36 12v34H12z" fill="currentColor" opacity=".5"></path>
    <path d="M28 84c16-18 40-16 54-4s10 30-8 38-38 6-48-8-6-18 2-26z" fill="currentColor" opacity=".28"></path>
    <path d="M170 118c18-20 46-18 62-4s12 34-9 43-44 7-56-8-7-20 3-31z" fill="currentColor" opacity=".32"></path>`;

  const fronts = `
    <path d="M-6 74c34-10 52 6 82-2s40-12 70-2 40 12 70 2 52-8 92 2" stroke="currentColor" stroke-opacity=".42" stroke-width="1"></path>
    <path d="M-6 150c34-10 52 6 82-2s40-12 70-2 40 12 70 2 52-8 92 2" stroke="currentColor" stroke-opacity=".3" stroke-width="1" stroke-dasharray="3 4"></path>
    <path d="M0 172c34-8 56 6 86 0s46-10 74-2 40 10 68 2 48-6 78 0" stroke="currentColor" stroke-opacity=".22" stroke-width="1"></path>`;

  const land = `
    <path d="M0 178c30-8 54 8 84 0s48-12 78-2 44 10 72 2 46-6 72 2" stroke="currentColor" stroke-opacity=".2"></path>
    <path d="M18 188c18-6 34 6 54 2s30-8 50-2 30 8 50 2 34-6 54 2" stroke="currentColor" stroke-opacity=".14"></path>`;

  if (kind === 'fc') {
    return `<svg class="s9-apt-frame-svg" viewBox="0 0 300 212" fill="none" aria-hidden="true">
      <defs>
        <clipPath id="${id}-clip"><rect width="300" height="212"></rect></clipPath>
        <linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="var(--apt-plate)"></stop>
          <stop offset="1" stop-color="var(--apt-sea)"></stop>
        </linearGradient>
      </defs>
      <rect width="300" height="212" fill="var(--apt-plate)"></rect>
      <g clip-path="url(#${id}-clip)">
        <rect width="300" height="212" fill="url(#${id}-sky)"></rect>
        <g fill="currentColor" opacity=".5">${stars}</g>
        <path d="M-12 156c30-16 60-6 92-18s54-14 82 0 48 12 76 2 56-6 74 4v68H-12z" fill="var(--apt-b)" opacity=".2"></path>
        <path d="M150 196c22-24 52-18 74-30s50-16 76-2 30 18 30 18v30H150z" fill="var(--apt-a)" opacity=".16"></path>
        <g fill="currentColor" opacity=".78">${bands}</g>
        <g stroke="var(--apt-b)" stroke-opacity=".66" stroke-linecap="round">
          <path d="M58 88c12-16 34-16 46-6s8 26-8 32-32 4-40-8-4-12 2-18"></path>
          <path d="M180 120c14-18 38-16 52-4s10 30-8 38-38 4-48-8-4-16 4-26"></path>
        </g>
        <g stroke="var(--apt-a)" stroke-opacity=".5" stroke-linecap="round">
          <path d="M70 152c16-8 28 2 42-2s24-8 38-2 24 6 36 2"></path>
        </g>
        <g stroke="currentColor" stroke-opacity=".18">
          ${land}
        </g>
      </g>
    </svg>`;
  }

  const ir = kind === 'b';
  return `<svg class="s9-apt-frame-svg" viewBox="0 0 300 212" fill="none" aria-hidden="true">
    <defs>
      <clipPath id="${id}-clip"><rect width="300" height="212"></rect></clipPath>
      <linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="var(--apt-plate)"></stop>
        <stop offset="1" stop-color="var(--apt-sea)"></stop>
      </linearGradient>
    </defs>
    <rect width="300" height="212" fill="var(--apt-plate)"></rect>
    <g clip-path="url(#${id}-clip)">
      <rect width="300" height="212" fill="url(#${id}-sky)"></rect>
      <g fill="currentColor" opacity="${ir ? '.62' : '.5'}">${stars}</g>
      <g fill="currentColor" opacity="${ir ? '1' : '.92'}">${bands}</g>
      <g stroke="currentColor" stroke-opacity="${ir ? '.72' : '.5'}">
        <path d="M56 78c12-18 36-18 50-6s10 30-8 38-36 4-46-8-6-14 4-24"></path>
        <path d="M184 108c16-20 42-18 56-4s10 34-9 43-42 6-54-8-6-18 7-31"></path>
      </g>
      <g stroke="currentColor" stroke-opacity="${ir ? '.5' : '.36'}" stroke-dasharray="3 4">
        <path d="M-6 74c34-10 52 6 82-2s40-12 70-2 40 12 70 2 52-8 92 2"></path>
        <path d="M-6 150c34-10 52 6 82-2s40-12 70-2 40 12 70 2 52-8 92 2"></path>
      </g>
      <g stroke="currentColor" stroke-opacity=".18">
        ${fronts}
        ${land}
      </g>
    </g>
  </svg>`;
};

/* 拖放区图标：与产品 FileDropZone 的 Satellite 图标同义。 */
S9.aptDropIcon = () => `<svg class="s9-apt-drop-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M13 7 9 3 5 7l4 4"></path>
  <path d="M17 11l4 4-4 4-4-4"></path>
  <path d="M8 12l4 4 6-6-4-4"></path>
  <path d="M16 8l3-3"></path>
  <path d="M9 21a6 6 0 0 0-6-6"></path>
</svg>`;

S9.aptRefreshIcon = () => `<svg class="s9-apt-btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M20 11a8 8 0 1 0-2.4 6"></path>
  <path d="M20 5v6h-6"></path>
</svg>`;

S9.B.pg_apt_decoder = () => {
  const C = S9.APT_COUNT;
  const sample = S9.APT_SAMPLE;
  const contract = S9.routeDataContract('/apt-decoder', 'toolCalc');

  const boardOf = (path) => {
    const hit = S9.pages.find((p) => p.route === path);
    return hit ? ` data-board="${hit.id}"` : '';
  };
  const pageLink = (path, text) => `<a href="#${path}" data-act="go"${boardOf(path)}>${text}</a>`;

  /* ---------- 页头：身份 + 接收口径 ---------- */
  const head = `<div class="s9-apt-head" ${S9.attrI(1)}>
    <div class="s9-apt-head-main">
      <span class="s9-apt-kicker s9-mono">TOOLS / APT DECODE · NOAA WEATHER SAT</span>
      <div class="s9-apt-title-row">
        <h2 class="s9-h s9-apt-title">NOAA APT 解码器</h2>
        <span class="s9-apt-title-en s9-mono">NOAA APT IMAGE DESK</span>
        <span class="s9-apt-count s9-mono">
          <span>1 个 WAV<i>·</i></span>
          <span>${C.channels} 通道<i>·</i></span>
          <span>909 px / 行<i>·</i></span>
          <span>2 行 / s</span>
        </span>
      </div>
      <p class="s9-apt-sub">音频 AM 解调 + 图像重建 · 后台线程离线处理</p>
      <p class="s9-apt-scope">本页只做「选 WAV → 读取 → 解码 → 看双通道 / 假彩色」：没有播放、剪辑、过境预报、历史或服务端上传；结果只来自所选录音。接收条件与卫星速查归 ${pageLink('/weather-sat', '气象卫星接收')}，过境时间归 ${pageLink('/satellites', '过境预报')}；相邻页面见 ${pageLink('/sstv', 'SSTV 慢扫描电视')}、${pageLink('/sdr', 'SDR')}，页尾自测 / 相关主题与溯源行照实登记。</p>
      <div class="s9-apt-index" aria-hidden="true">
        <span class="s9-apt-index-item"><span class="s9-apt-index-tag s9-mono">A/B</span><span class="s9-apt-index-name">双通道灰度</span></span>
        <span class="s9-apt-index-item"><span class="s9-apt-index-tag s9-mono">FC</span><span class="s9-apt-index-name">假彩色（IR 增强）</span></span>
        <span class="s9-apt-index-item"><span class="s9-apt-index-tag s9-mono">PNG</span><span class="s9-apt-index-name">逐通道下载</span></span>
        <span class="s9-apt-index-item"><span class="s9-apt-index-tag s9-mono">0</span><span class="s9-apt-index-name">用户参数</span></span>
      </div>
    </div>
    <div class="s9-apt-head-side">
      <div class="s9-apt-head-tools">
        <div class="s9-apt-tags">${F.tag('LOCAL · 本机')}${F.tag('SIG · LAB', { tone: 'blue' })}</div>
        ${F.btn(`接收速查`, { variant: 'outline', small: true, noArrow: true, href: `#/weather-sat`, act: 'go', extra: `${boardOf('/weather-sat')}` })}
      </div>
      <div class="s9-apt-rx" role="group" aria-label="接收口径示意：137 MHz FM、2400 Hz 副载波、2 行每秒、909 像素每通道、96 MiB 上限">
        <div class="s9-apt-rx-head">
          <span>接收口径 / RX</span>
          <span class="s9-mono">APT · 137 MHz</span>
        </div>
        <div class="s9-apt-rx-screen">${S9.aptScan()}</div>
        <div class="s9-apt-rx-grid">
          <div><span>副载波</span><b class="s9-mono">2400 Hz</b></div>
          <div><span>行速率</span><b class="s9-mono">2 行 / s</b></div>
          <div><span>每行</span><b class="s9-mono">2 × 909 px</b></div>
          <div><span>上限</span><b class="s9-mono">${C.limit}</b></div>
        </div>
        <div class="s9-apt-rx-legend">
          <span class="s9-apt-rx-lamp" aria-hidden="true"></span>
          <span>音频不上传</span>
          <span class="s9-mono">WORKER · 本机</span>
        </div>
      </div>
      ${F.note('扫描带只画 137 MHz 下行、2400 Hz 副载波与两条 909 px 扫描行的形态，不是解码结果，也不预测过境；10–15 分钟取自页面原句。')}
    </div>
  </div>`;

  /* ---------- 01 接收台 ---------- */
  const receiveCard = (item) => `<article class="s9-apt-recv-card" data-tone="${item.tone}">
    <div class="s9-apt-recv-head">
      <span class="s9-apt-recv-no s9-mono" aria-hidden="true">${item.no}</span>
      <span class="s9-apt-recv-label">${item.label}</span>
      <span class="s9-apt-flag s9-mono">${item.en}</span>
    </div>
    <div class="s9-apt-recv-value s9-mono">${escText(item.value)}</div>
    <p class="s9-apt-recv-copy">${item.key === 'pass'
      ? `${escText(item.text.split('过境预报')[0])}<a href="#/satellites" data-act="go"${boardOf('/satellites')}>过境预报</a>${escText(item.text.split('过境预报')[1])}`
      : escText(item.text)}</p>
    <div class="s9-apt-recv-wire" aria-hidden="true"></div>
  </article>`;

  const checkRow = (no, title, text) => `<div class="s9-apt-check-row">
    <span class="s9-mono" aria-hidden="true">${no}</span>
    <div><b>${title}</b><p>${text}</p></div>
  </div>`;

  const receive = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="apt-recv-h">APT 接收条件：信号、解码、时机与本机处理</h3>
    <div class="s9-apt-recv-body">
      <div class="s9-apt-recv-grid">${S9.APT_RECEIVE.map(receiveCard).join('')}</div>
      <div class="s9-apt-check">
        <div class="s9-apt-check-head s9-mono">录前核对 / BEFORE PASS</div>
        ${checkRow('01', '频率', '137 MHz FM 解调后的音频，WAV 单文件。')}
        ${checkRow('02', '时机', '一次过境约 10–15 分钟；提前查过境预报，录制完整过境。')}
        ${checkRow('03', '录音', 'RTL-SDR + SDR# / rtl_fm，11025 / 20800 Hz 单声道 WAV；单文件 ≤ 96 MiB。')}
        <p class="s9-apt-note">三行只是把上面的原句与录音提示收在一起，不是新增步骤，也不保存勾选。</p>
      </div>
    </div>
    <div class="s9-apt-panel-foot">${F.note('信号、解码、时机与本机四段全部来自页面说明的原文，只按分句拆开；2400 Hz / 2 行 / s / 909 px 取自 ham_web_apt 常量，96 MiB 是页面 MAX_BYTES。本页没有参数选择，也不自动识别录音。')}</div>
  `, { className: 's9-apt-recv', attrs: `aria-labelledby="apt-recv-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 接收台 / RECEIVE', `${C.receive} 项口径 · 3 步核对 · 0 个用户参数`) })}`;

  /* ---------- 02 收件口 ---------- */
  const mini = (key, body) => {
    const state = S9.APT_STATES.find((s) => s.key === key);
    return `<div class="s9-apt-mini" data-kind="${state.key}">
      <div class="s9-apt-mini-head">
        <span class="s9-apt-mini-no s9-mono" aria-hidden="true">${S9.aptNo(S9.APT_STATES.indexOf(state))}</span>
        <span class="s9-apt-mini-name">${state.label} / ${state.en}</span>
      </div>
      <div class="s9-apt-mini-body">${body}</div>
      <p class="s9-apt-mini-note">${escText(state.text)}</p>
    </div>`;
  };

  const reading = mini('reading', `<div class="s9-apt-mini-line">
    <i class="s9-apt-spin" aria-hidden="true"></i>
    <span>正在读取文件…</span>
    <b class="s9-mono">0.0 s</b>
  </div>
  <span class="s9-apt-mini-file s9-mono">${escText(sample.file)}</span>
  <div class="s9-apt-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const decoding = mini('decoding', `<div class="s9-apt-mini-line">
    <i class="s9-apt-spin" aria-hidden="true"></i>
    <span>正在后台解码，请稍候…</span>
    <b class="s9-mono">1.4 s</b>
  </div>
  <span class="s9-apt-mini-file s9-mono">${escText(sample.file)}</span>
  <div class="s9-apt-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const errorMini = mini('error', `${F.alert('文件过大（约 {} MB），上限 {} MB。解码需要把整段音频载入内存，建议先降采样到 8–16 kHz 单声道，或只截取过境那一段。', { tone: 'error' })}
  <div class="s9-apt-mini-actions">${F.note('其余回执见 04；拖放区随后回来，重新选择文件即可。', { style: 'display: block' })}</div>`);

  const specRow = (k, v) => `<div class="s9-apt-spec-row">
    <span class="s9-apt-spec-k s9-mono">${k}</span>
    <span class="s9-apt-spec-v">${v}</span>
  </div>`;

  const intake = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="apt-intake-h">APT 录音上传与读取、解码、错误状态</h3>
    <div class="s9-apt-intake-body">
      <div class="s9-apt-dropcol">
        <div class="s9-apt-drop">
          <span class="s9-apt-drop-mark">${S9.aptDropIcon()}</span>
          <span class="s9-apt-drop-title">选择 APT 录音（WAV）</span>
          <span class="s9-apt-drop-hint">点击选择或拖拽音频文件到此处</span>
          <span class="s9-apt-drop-meta s9-mono">WAV · 单文件 · ≤ ${C.limit}</span>
        </div>
        <div class="s9-apt-drop-tags">${F.tag('WAV')}${F.tag(`≤ ${C.limit}`)}${F.tag('本机解码', { tone: 'green' })}${F.tag('音频不上传', { tone: 'green' })}</div>
        <div class="s9-apt-spec">
          <div class="s9-apt-spec-head s9-mono">录音口径 / RECORDING</div>
          ${specRow('推荐', 'RTL-SDR + SDR# / rtl_fm 录制，11025 / 20800 Hz 单声道 WAV')}
          ${specRow('上限', '单文件 ≤ 96 MiB；超过在读取前拦截，不上传、不解码。')}
          ${specRow('本机', '解码在 Web Worker 后台线程完成，不阻塞页面；音频不会上传到服务器。')}
        </div>
        <p class="s9-apt-note">产品只接受 .wav / audio/wav / audio/x-wav / audio/* 单文件；没有播放、剪辑、录音、批量上传或第二个入口。</p>
        <div class="s9-apt-chain" aria-hidden="true">
          <span class="s9-apt-chain-node"><b class="s9-mono">WAV</b><i>录音</i></span>
          <span class="s9-apt-chain-arrow">→</span>
          <span class="s9-apt-chain-node"><b class="s9-mono">WORKER</b><i>本机解码</i></span>
          <span class="s9-apt-chain-arrow">→</span>
          <span class="s9-apt-chain-node"><b class="s9-mono">2 CH</b><i>909 px × N</i></span>
        </div>
      </div>
      <div class="s9-apt-minis">
        ${reading}
        ${decoding}
        ${errorMini}
      </div>
    </div>
    <div class="s9-apt-panel-foot">${F.note('空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取和解码都显示已用时与取消；取消后回到空闲。')}</div>
  `, { className: 's9-apt-intake', attrs: `aria-labelledby="apt-intake-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 收件口 / INTAKE', '1 个拖放区 · 读取 / 解码 / 错误') })}`;

  /* ---------- 03 结果 ---------- */
  const modeButton = (on, label, en) => `<button class="s9-apt-mode" type="button" data-on="${on ? '1' : '0'}" aria-pressed="${on ? 'true' : 'false'}">
    <i class="s9-apt-mode-dot" aria-hidden="true"></i>
    <span>${label}</span>
    <span class="s9-mono">${en}</span>
  </button>`;

  const channelPlate = (ch) => {
    const a = ch === 'a';
    const title = a ? '通道 A' : '通道 B';
    const alt = a ? '通道 A 解码图像示例：909 × 640，白点为云带' : '通道 B 解码图像示例：909 × 640，红外云顶';
    return `<article class="s9-apt-plate" data-channel="${ch}">
      <div class="s9-apt-plate-head">
        <div class="s9-apt-plate-titles">
          <div class="s9-apt-plate-title">
            <b>${title}</b>
            <span class="s9-apt-flag s9-mono">${a ? 'VIS · 可见光' : 'IR · 红外'}</span>
          </div>
          <div class="s9-apt-plate-dim s9-mono">909 × 640 · 640 行</div>
        </div>
        ${F.btn(`下载 PNG`, { variant: 'outline', small: true, noArrow: true })}
      </div>
      <div class="s9-apt-frame" role="img" aria-label="${alt}">
        ${S9.aptSample(ch)}
        <span class="s9-apt-frame-stamp s9-mono">示例 · 非解码结果</span>
      </div>
      <p class="s9-apt-plate-note">alt =「${title}」；下载文件名 <span class="s9-mono">apt-channel-${ch}.png</span>。</p>
    </article>`;
  };

  const readoutCell = (k, v, tone = '') => `<div class="s9-apt-readout-cell"${tone ? ` data-tone="${tone}"` : ''}>
    <span class="s9-apt-readout-k">${k}</span>
    <b class="s9-apt-readout-v s9-mono">${v}</b>
  </div>`;

  const result = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="apt-result-h">解码结果：文件名、尺寸、双通道灰度图、假彩色图与读数</h3>
    ${F.sessionBar({
      prefix: 'apt',
      mark: S9.aptDropIcon(),
      label: '输入文件 / INPUT',
      labelMono: true,
      name: sample.file,
      meta: [
        {
          kind: 'meta',
          html: '<span class="s9-apt-session-dim s9-mono">909 × 640</span><span class="s9-apt-session-extra s9-mono"><span>640&nbsp;行</span><span>20800&nbsp;Hz</span><span>320.0&nbsp;s</span></span>',
        },
        { kind: 'flag', mono: true, text: '结果 · 示例样本' },
      ],
    })}
    <div class="s9-apt-modebar" role="group" aria-label="显示模式快照：灰度 A/B 为默认，假彩色为另一分支">
      ${modeButton(true, '灰度（A / B）', 'GRAY')}
      ${modeButton(false, '假彩色（IR 增强）', 'FALSE COLOUR')}
      <span class="s9-apt-mode-note">两个分支只换显示，不重新解码</span>
    </div>
    <div class="s9-apt-result-body">
      <div class="s9-apt-branch" data-branch="gray">
        <div class="s9-apt-branch-head">
          <span class="s9-apt-branch-tag s9-mono" aria-hidden="true">A</span>
          <b>灰度（A / B）/ GRAY</b>
          <span class="s9-apt-flag s9-mono">默认显示</span>
          <span class="s9-apt-branch-meta s9-mono">两通道同一高度 · 各自下载</span>
        </div>
        <div class="s9-apt-plates">${channelPlate('a')}${channelPlate('b')}</div>
      </div>
      <div class="s9-apt-branch s9-apt-branch--fc" data-branch="false-colour">
        <div class="s9-apt-branch-head">
          <span class="s9-apt-branch-tag s9-mono" aria-hidden="true">B</span>
          <b>假彩色（IR 增强）/ FALSE COLOUR</b>
          <span class="s9-apt-flag s9-mono">结果分支 · 只显示一种</span>
          <span class="s9-apt-branch-meta s9-mono">一张合成图 · 不重新解码</span>
        </div>
        <div class="s9-apt-fc-body">
          <div class="s9-apt-fc-frame">
            <div class="s9-apt-frame" role="img" aria-label="假彩色解码图像示例：红 = 通道 A，绿 / 蓝 = 通道 B">
              ${S9.aptSample('fc')}
              <span class="s9-apt-frame-stamp s9-mono">示例 · 非解码结果</span>
            </div>
            <div class="s9-apt-fc-actions">
              <span class="s9-apt-plate-dim s9-mono">909 × 640 · 640 行</span>
              ${F.btn(`下载 PNG`, { variant: 'outline', small: true, noArrow: true })}
            </div>
          </div>
          <div class="s9-apt-fc-copy">
            <div class="s9-apt-fc-k s9-mono">合成口径 / SYNTHESIS</div>
            <p>红 = 通道 A、绿 = 通道 B、蓝 = 通道 B（<span class="s9-mono">apt/src/image.rs::false_color</span>）。云在双通道都亮，偏白；海面在双通道都暗，偏黑。</p>
            <div class="s9-apt-swatches" aria-hidden="true">
              <span class="s9-apt-swatch" data-swatch="r"><i></i><b class="s9-mono">R</b><span>通道 A</span></span>
              <span class="s9-apt-swatch" data-swatch="g"><i></i><b class="s9-mono">G</b><span>通道 B</span></span>
              <span class="s9-apt-swatch" data-swatch="b"><i></i><b class="s9-mono">B</b><span>通道 B</span></span>
            </div>
            <ul class="s9-apt-fc-key">
              <li><b>云</b><span>双通道均亮 → 偏白</span></li>
              <li><b>海面</b><span>双通道均暗 → 偏黑</span></li>
              <li><b>陆表 / 植被</b><span>通道 B 更亮 → 偏青绿</span></li>
            </ul>
            <p class="s9-apt-note">页面标签只有「假彩色（IR 增强）」；三色公式与明暗读法取自解码器实现，不新增产品参数。下载文件名 <span class="s9-mono">apt-false-color.png</span>。</p>
          </div>
        </div>
      </div>
      <div class="s9-apt-readout">
        <div class="s9-apt-readout-head s9-mono"><span>读数 / READOUT</span><span>WORKER → PNG · 只读</span></div>
        <div class="s9-apt-readout-grid">
          ${readoutCell('帧尺寸', '909 × 640', 'worker')}
          ${readoutCell('行数', '640 行', 'worker')}
          ${readoutCell('源采样率', '20800 Hz', 'worker')}
          ${readoutCell('时长', '320.0 s', 'worker')}
          ${readoutCell('副载波', '2400 Hz', 'const')}
          ${readoutCell('字速率', '4160 字 / s', 'const')}
          ${readoutCell('行速率', '2 行 / s', 'const')}
          ${readoutCell('同步 A', '1040 Hz', 'const')}
          ${readoutCell('每行', '2 × 909 px', 'const')}
        </div>
        <div class="s9-apt-decode-chain" aria-hidden="true">
          <span class="s9-apt-chain-node"><b class="s9-mono">WAV</b><i>录音</i></span>
          <span class="s9-apt-chain-arrow">→</span>
          <span class="s9-apt-chain-node"><b class="s9-mono">2400 Hz</b><i>AM 解调</i></span>
          <span class="s9-apt-chain-arrow">→</span>
          <span class="s9-apt-chain-node"><b class="s9-mono">4160 字/s</b><i>同步重建</i></span>
          <span class="s9-apt-chain-arrow">→</span>
          <span class="s9-apt-chain-node"><b class="s9-mono">909 px × 2</b><i>PNG</i></span>
        </div>
        <p class="s9-apt-note">前四项由 Worker 返回；后五项取自 <span class="s9-mono">crates/apt</span> 的编译期常量。每行用遥测楔形校准黑白端点；640 行 = 320.0 s × 2 行/s，是示意样本，不是业务读数。</p>
      </div>
      <div class="s9-apt-result-actions">
        ${F.btn(`${S9.aptRefreshIcon()}<span>解码其他文件</span>`, { variant: 'accent', noArrow: true })}
      </div>
    </div>
    <div class="s9-apt-panel-foot">${F.note('灰度与假彩色在板上并置，产品每次只显示一种；切换只改显示，不重新解码。文件名、尺寸、行数、采样率与时长来自 Worker；板内的 noaa19-apt-137100.wav、909 × 640、20800 Hz 与 320.0 s 只是示意样本。没有全选下载、播放、复制或分享按钮。')}</div>
  `, { className: 's9-apt-result', attrs: `aria-labelledby="apt-result-h"`, rawBody: true, tag: 'section', head: F.panelHead('03 结果 / RESULT', `结果态 · 替换输入区 · ${C.channels} 通道 + 假彩色`) })}`;

  /* ---------- 04 回执 ---------- */
  const receipt = (e, i) => F.receiptRow('apt', e, { index: i });

  const decodeError = (e, i) => F.receiptRow('apt', { ...e, no: '', modifier: 'decode', trigger: e.key }, { index: i });

  const sessionLine = (e, i) => F.receiptRow('apt', e, { index: i, session: true });

  const receipts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="apt-receipts-h">页面、解码器与会话的错误回执</h3>
    <div class="s9-apt-receipts-body">
      <div class="s9-apt-errs">
        <span class="s9-apt-receipts-k s9-mono">页面回执 / PAGE</span>
        ${S9.APT_PAGE_ERRORS.map(receipt).join('')}
      </div>
      <div class="s9-apt-errs s9-apt-errs--decode">
        <span class="s9-apt-receipts-k s9-mono">解码器回执 / DECODER</span>
        ${S9.APT_DECODE_ERRORS.map(decodeError).join('')}
      </div>
      <div class="s9-apt-sess">
        <span class="s9-apt-receipts-k s9-mono">会话级 / SESSION</span>
        ${S9.APT_SESSION_ERRORS.map(sessionLine).join('')}
      </div>
      <div class="s9-apt-receipts-local">${F.tag('Web Worker')}${F.tag('音频不上传', { tone: 'green' })}${F.tag(`${C.limit} 上限`)}${F.tag('300 s 超时')}${F.tag('canvas 出图失败另计')}</div>
    </div>
    <div class="s9-apt-panel-foot">${F.note('回执是设计板并置的参考，产品每次只显示当前错误的一条。页面回执逐字来自 tools.json；解码回执由 ham_web_apt::Error::code() 映射；会话回执来自 DecodeSession 与 radio.json / tools.json。文件过大在读取前拦截，其余共用同一个错误位；页面不提供重试按钮，重新选择文件即可。')}
    ${F.note('「文件过大」词条里的「8–16 kHz」是共享文案，与本页推荐的 11025 / 20800 Hz 两个口径并存；本次只照录，不改文案，产品落地时可合并为 APT 专用提示。')}</div>
  `, { className: 's9-apt-receipts', attrs: `aria-labelledby="apt-receipts-h"`, rawBody: true, tag: 'section', head: F.panelHead('04 回执 / RECEIPTS', `${C.pageErrors} 页面 · ${C.decodeErrors} 解码 · ${C.sessionErrors} 会话`) })}`;

  /* ---------- 05 页尾：自测 3 + 相关 3 + 溯源 0 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="apt-after-h">页尾：自测三题、相关主题与未挂载的溯源行</h3>
    <div class="s9-apt-after-body">
      <div class="s9-apt-after-cell">
        <div class="s9-apt-after-top">
          <span class="s9-apt-after-no s9-mono">01</span>
          <span class="s9-apt-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-apt-after-figure"><span class="s9-apt-after-num">3</span><span class="s9-apt-after-unit s9-mono">题</span></div>
        <h4>自测 3 题</h4>
        <p class="s9-note">按 /apt-decoder → 传播 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-apt-after-cell">
        <div class="s9-apt-after-top">
          <span class="s9-apt-after-no s9-mono">02</span>
          <span class="s9-apt-after-flag s9-mono">静态登记</span>
        </div>
        <h4>相关主题</h4>
        <div class="s9-apt-topics">
          <a class="s9-tag" href="#/weather-sat" data-act="go"${boardOf('/weather-sat')}>气象卫星接收</a>
          <a class="s9-tag" href="#/sstv" data-act="go"${boardOf('/sstv')}>SSTV 慢扫描电视</a>
          <a class="s9-tag" href="#/sdr" data-act="go"${boardOf('/sdr')}>SDR</a>
        </div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
      <div class="s9-apt-after-cell">
        <div class="s9-apt-after-top">
          <span class="s9-apt-after-no s9-mono">03</span>
          <span class="s9-apt-after-flag s9-mono">未挂载</span>
        </div>
        <div class="s9-apt-after-figure"><span class="s9-apt-after-num">0</span><span class="s9-apt-after-unit s9-mono">行</span></div>
        <h4>溯源行</h4>
        <p class="s9-note">AptDecoderPage 没有挂 ProvenanceNote；页尾不显示来源行。0 是未挂载，不是候选不足。</p>
      </div>
    </div>
    <div class="s9-apt-panel-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-apt-after', attrs: `aria-labelledby="apt-after-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('05 页尾 / AFTER', '路由外壳 · 3 题 + 3 条 · 溯源 0') })}`;

  /* ---------- 设计板专用：状态与空态 ---------- */
  const stateRows = S9.APT_STATES.map((s) => [F.mono(s.label), s.text, F.badge(s.tag, s.tag === '默认' ? 'accent' : '')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('未选文件不预置图；失败显示错误而不是空图；显示分支只换显示、不重新解码；取消是正常出口，不留下文件名、结果或错误。', { tone: 'info' })}
      <div class="s9-apt-table-wrap" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['状态', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('五态来自 DecodeSession 的真实分支；文件过大 / 超时 / 通用失败是页面回执，解码器与会话回执见 04。设计板并置快照，产品每次只显示一种。')}
    `, { className: 's9-apt-states', attrs: `data-apt-board-only="1"`, bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${C.states} 条 · 五态 + 取消 / 过大 / 出图失败 + 两个显示分支`) })}`;

  /* ---------- 设计板专用：版式状态 ---------- */
  const wire = (kind) => `<div class="s9-apt-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-apt-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-apt-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-apt-layouts">
      ${layoutCard('桌面', '', '≥ 1200px', '页头左文右 340px 接收口径；01 四卡 2×2 + 三行核对；02 拖放 1.06fr / 三态 1fr；03 会话条 + 双图并排 + 假彩色左右分栏 + 九格读数；04 三列；05 三格。', 'desktop')}
      ${layoutCard('平板', 'blue', '1024–1199px', '页头纵排；01 四卡 2×2；02 / 03 / 04 单列；双图仍并排；假彩色上下排；05 三格收窄。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '接收口径整宽、读数 2 列；四卡单列；三态单列；会话条换行；双图纵排；假彩色整宽；04 / 05 单列。', 'mobile')}
      ${layoutCard('状态', 'gold', '5 种', '空闲 → 读取 → 解码 → 结果；错误是并列分支；无相位线没有，假彩色与灰度是结果分支。产品每次只显示一种。', 'states')}
    </div>
    <div class="s9-apt-layouts-foot">${F.note('本页没有筛选、排序、详情抽屉、历史、收藏、导出或复制；「状态」只有会话状态机、显示分支与版式重排。')}</div>
  `, { className: 's9-apt-layouts-panel', attrs: `data-apt-board-only="1"`, rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 5 种状态') })}`;

  /* ---------- 设计板专用：数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-apt-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 /apt-decoder；注册表标题「APT 云图解码」/ 页面标题「NOAA APT 解码器」；分组 toolCalc；产品 PageSignature 为 Lab', 'crates/core/src/registry.rs · interaction.rs · S9.ROUTES', F.badge('已登记', 'accent')],
          [F.mono('上传入口'), `${C.upload} 个拖放区；accept .wav / audio/wav / audio/x-wav / audio/*；上限 ${C.limit}；单文件`, 'FileDropZone + apt_decoder_page.rs::MAX_BYTES', F.badge('本机读取')],
          [F.mono('解码参数'), '0 项用户参数；固定 2400 Hz 副载波 / 4160 字每秒 / 2 行每秒 / 909 px 每通道 / sync A 1040 Hz', 'crates/apt/src/{lib,demod,sync,image}.rs', F.badge('编译期常量', 'accent')],
          [F.mono('会话状态'), 'reading / processing / elapsed / cancel / reset；300 s 超时；卸载终止 Worker', 'DecodeSession（decode_session.rs）', F.badge('本地异步')],
          [F.mono('结果字段'), 'width / height / lines / source_sample_rate / duration_seconds / channel_a / channel_b / false_color', 'apt-worker::decode · apt_worker.rs::parse_message', F.badge('随文件可得', 'accent')],
          [F.mono('结果显示'), '灰度 A/B 两张 PNG；假彩色一张 PNG；逐通道「下载 PNG」；「解码其他文件」', 'apt_result_view.rs · channel_view.rs', F.badge('Worker 结果', 'accent')],
          [F.mono('错误回执'), `${C.pageErrors} 页面 + ${C.decodeErrors} 解码 + ${C.sessionErrors} 会话；另有 canvas 出图失败`, 'tools.json · decode_session.rs · Error::code()', F.badge('界面词典', 'accent')],
          [F.mono('页尾'), '自测 3 题（/apt-decoder → 传播）+ 相关主题 3 条 + 溯源行 0', 'topic_quiz::TOPIC_TOPS · related::RELATED · 无 ProvenanceNote', F.badge('外壳追加')],
          [F.mono('多语言'), '页面文案经 t() / tf() 取界面词典（en / es）；错误码在 decode_worker.rs 本地化', 'data/i18n/*/{tools,common,radio}.json', F.badge('译文层')],
          [F.mono('空态策略'), '未选文件不预置图；失败显示错误而不是空图；结果态替换输入区', '页面状态机', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；音频不出浏览器', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('派生层'), '接收口径卡、双通道扫描带、录前核对、会话条、通道语义、合成口径、读数与状态快照', '设计板呈现 · 不改写 Worker 结果', F.badge('派生')],
          [F.mono('示例数据'), 'noaa19-apt-137100.wav · 909 × 640 · 640 行 · 20800 Hz · 320.0 s', '设计板示意样本 · 非业务读数', F.badge('示意样本')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('接收口径、扫描带、录前核对、通道语义、合成公式与读数分组都是版式层：核心提供的是 1 个拖放区、2400 Hz / 4160 字/s / 2 行/s / 909 px 的固定解码链、Worker 返回的像素与元信息；不新增自动过境、播放、剪辑、批量或站表。')}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-apt-contract', attrs: `data-apt-board-only="1"`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 设计板专用：改版对照 ---------- */
  const changed = [
    ['页头', '标题 + 一行副标题 + 一个「接收速查」按钮', '身份 + **接收口径卡**（2400 Hz / 2 行/s / 2×909 px / 96 MiB）+ 双通道扫描带 + 能力边界'],
    ['说明', '一张通栏说明卡，四句话混成一段', '**01 接收台**：4 张口径卡（信号 / 解码 / 时机 / 本机）+ 3 步录前核对，原句按分句拆开'],
    ['上传', '148px 虚线框 + 两行字', '**02 收件口**：卫星图标、WAV / 单文件 / 96 MiB、录音口径、WAV → WORKER → 2 CH 链路'],
    ['读取 / 解码', '一行 spinner + 已用时 + 取消', '**两张状态卡**并置：读取… / 后台解码…；都保留文件名、已用时与取消'],
    ['错误', '一条红色横条，只有当前错误', '**错误态卡** + **3 页面 / 5 解码 / 4 会话回执** + canvas 出图失败另计；占位符不写死'],
    ['结果元信息', '一条灰底小字：文件名 · 尺寸 · 行数 · 采样率 · 时长', '**会话条**：输入图标、文件名、尺寸、行数 / 采样率 / 时长、示例样本标记'],
    ['显示模式', '两个 ChipToggle，选中后替换图像', '**模式条** + **两个结果分支并置**：灰度 A/B 默认；假彩色独立说明，只换显示'],
    ['灰度图', '两张裸图，各带一行标题 + 下载按钮', '**两张通道板**：A/B 标题、VIS / IR 注解、尺寸、逐通道下载、示例戳与扫描线'],
    ['假彩色', '一张图 + 一个下载按钮', '**假彩色分支**：合成公式 R=A / G=B / B=B、三色图例、下载文件名、与灰度的区别'],
    ['读数', '只有文件名 / 尺寸 / 行数 / 采样率 / 时长', '**九格读数**：4 项 Worker 读数 + 5 项解码常量；WAV → AM → 同步 → PNG 链路'],
    ['重置', '「解码其他文件」按钮', '保留在结果底部；没有重试按钮，重新选择文件即可'],
    ['页尾', '自测 3 题与相关主题在路由外壳里，页面本身没有说明', '**05 页尾**：自测 3 / 相关 3 / 溯源 0，三项都写明来源或未挂载'],
    ['手机', '说明卡与表单同列堆叠，双图并排', '接收口径整宽、四卡单列、三态单列、双图纵排、假彩色整宽；0 横向滚'],
    ['能力', '1 个上传口 + 2 个显示 chip + 5 种状态', '**一条不多**：无播放 / 剪辑 / 过境预报 / 历史 / 收藏 / 批量 / 服务端上传'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-apt-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页结构与逐项对照见 docs/design/modern/s9-apt-decoder-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-apt-changed', attrs: `data-apt-board-only="1"`, rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 14 条') })}`;

  /* ---------- 设计板专用：族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-apt-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（接收口径 + 双通道扫描带）→ 01 接收台 → 02 收件口（拖放 + 状态快照）→ 03 结果（灰度 A/B + 假彩色 + 读数）→ 04 回执 → 05 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.frame · F.panel · F.panelHead · F.tag · F.badge · F.alert · F.btn · F.table · F.note · 页内 SVG'],
          ['差异清单', `本页 = 1 个 WAV 口 + 0 个参数 + 2 通道 + 1 张假彩色 + ${C.states} 条状态 + ${C.allErrors} 种回执；无搜索、筛选、详情、导出、历史或本地存储。`],
          ['相邻页面', '/weather-sat 接收速查；/satellites 过境预报；/sstv 慢扫描电视；/sdr SDR。本页只解 APT WAV。'],
          ['覆盖路由', '/apt-decoder · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-apt-family', attrs: `data-apt-board-only="1"`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-TL', 'tools 族 · 单文件解码') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-apt-page" data-route-board="pg_apt_decoder" data-sig="lab" data-data-source="${escText(contract.source)}" data-availability="${escText(contract.availability)}" data-api="0">
    ${head}
    ${receive}
    ${intake}
    ${result}
    ${receipts}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
