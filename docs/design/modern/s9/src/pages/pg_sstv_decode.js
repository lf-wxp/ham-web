/* S9 CONSOLE · s9/src/pages/pg_sstv_decode.js · SSTV 解码器（/sstv-decode）页面级板
   功能基线：crates/app/src/pages/sstv_decoder/{sstv_decoder_page,sstv_worker}.rs
   + crates/app/src/decode_session.rs（读取 / 解码 / 取消 / 300 s 超时 / 重置）
   + crates/app/src/ui/file_drop_zone.rs（单文件拖放）
   + crates/sstv/src/{lib,modes,vis,decode}.rs（VIS 自动识别 7 模式、8 kHz 工作采样、错误码）
   + data/i18n/{zh,en,es}/{tools,common,radio}.json 的页面文案
   + 路由外壳：/sstv-decode 不在 topic_quiz::TOPIC_TOPS、related::RELATED；
     SstvDecoderPage 未挂 ProvenanceNote，页尾 0 块。
   版面：页头（显影监视器 + 4 项读数）→ 01 收件口（拖放 + 读取 / 解码 / 错误三态）
        → 02 结果（1× 帧 + 读数 + 下载 / 重置）
        → 03 模式表（VIS 带 + 3 族 7 模式）/ 04 回执 → 05 页尾 0 块
        → 状态 / 版式 / 数据契约 / 改版 / 族级。

   结果态的文件名、尺寸、采样率、时长与帧图是设计板示意样本，不是产品预置数据；
   7 个 VIS / 分辨率 / 时长 / 行时间、32 MiB、300 s、13 条回执与文案都是页面 / crate / 词典的逐字快照。
   真实口径与差异见 docs/design/modern/s9-sstv-decoder-page-redesign.md。 */

/* crates/sstv/src/modes.rs::MODES（7 条；名称 / VIS / 分辨率 / 行时间按结构体，帧时长取 core 的「约 N 秒」）。
   evidence：真实录音已验证 2（Martin M1 / Robot 36），按规格实现 5。 */
S9.SD_MODES = [
  {
    id: 'robot36',
    family: 'ROBOT',
    name: 'Robot 36',
    vis: 8,
    res: '320 × 240',
    time: '≈ 36 s',
    line: '150 ms/line',
    evidence: 'verified',
    note: '快速彩色，入门首选。',
  },
  {
    id: 'robot72',
    family: 'ROBOT',
    name: 'Robot 72',
    vis: 12,
    res: '320 × 240',
    time: '≈ 72 s',
    line: '300 ms/line',
    evidence: 'spec',
    note: '比 Robot 36 更抗噪声。',
  },
  {
    id: 'martin1',
    family: 'MARTIN',
    name: 'Martin M1',
    vis: 44,
    res: '320 × 256',
    time: '≈ 114 s',
    line: '446 ms/line',
    evidence: 'verified',
    note: '欧洲常用彩色模式。',
  },
  {
    id: 'martin2',
    family: 'MARTIN',
    name: 'Martin M2',
    vis: 40,
    res: '320 × 256',
    time: '≈ 58 s',
    line: '227 ms/line',
    evidence: 'spec',
    note: 'Martin 1 的快速版。',
  },
  {
    id: 'scottie1',
    family: 'SCOTTIE',
    name: 'Scottie S1',
    vis: 60,
    res: '320 × 256',
    time: '≈ 110 s',
    line: '428 ms/line',
    evidence: 'spec',
    note: '经典彩色模式，色彩还原好。',
  },
  {
    id: 'scottie2',
    family: 'SCOTTIE',
    name: 'Scottie S2',
    vis: 56,
    res: '320 × 256',
    time: '≈ 71 s',
    line: '278 ms/line',
    evidence: 'spec',
    note: 'Scottie 1 的快速版。',
  },
  {
    id: 'scottiedx',
    family: 'SCOTTIE',
    name: 'Scottie DX',
    vis: 76,
    res: '320 × 256',
    time: '≈ 269 s',
    line: '1050 ms/line',
    evidence: 'spec',
    note: '慢速高抗噪：分辨率与 Scottie 1 相同，每像素时长约 2.5 倍。',
  },
];

S9.SD_FAMILIES = [
  { id: 'ROBOT', label: 'Robot', note: '320×240 · Y/C 色度' },
  { id: 'MARTIN', label: 'Martin', note: '320×256 · RGB 顺序扫描' },
  { id: 'SCOTTIE', label: 'Scottie', note: '320×256 · RGB 顺序扫描' },
];

/* crates/core/src/sstv.rs::SSTV_TONES（5 条，逐字照录；本页只用它解释 VIS 读法，不新增解码能力）。 */
S9.SD_TONES = [
  ['1200 Hz', '同步头（每行起始的同步脉冲）'],
  ['1500 Hz', '黑电平'],
  ['2300 Hz', '白电平'],
  ['1900 Hz', 'VIS 前导音（Leader，识别码之前的标记音）'],
  ['1100 / 1300 Hz', 'VIS 数据位（1100=0、1300=1，共 7 位数据 + 1 位偶校验）'],
];

/* 七态是产品的真实分支：空闲 / 读取 / 解码 / 错误 / 结果 / 取消 / 出图失败。 */
S9.SD_STATES = [
  { key: 'idle', label: '空闲', en: 'IDLE', text: '未选文件；说明与拖放区可操作，无结果、无错误。', tag: '默认' },
  { key: 'reading', label: '读取', en: 'READING', text: '正在读取文件…；显示已用时与取消，拖放区隐藏。', tag: '子阶段' },
  { key: 'decoding', label: '解码', en: 'DECODING', text: '正在后台解码，请稍候…；显示已用时与取消，拖放区隐藏。', tag: '子阶段' },
  { key: 'error', label: '错误', en: 'ERROR', text: '保留说明与拖放区并给出原因；可重新选择文件。', tag: '页面 / 会话 / 解码回执' },
  { key: 'result', label: '结果', en: 'RESULT', text: '替换输入区：文件名、模式、尺寸、采样率、时长、帧图与两个动作。', tag: '替换输入区' },
  { key: 'cancel', label: '取消', en: 'CANCEL', text: '回到空闲；清空文件名 / 错误；结果在 start 时已清空。', tag: '操作' },
  { key: 'render-failed', label: '出图失败', en: 'RENDER FAILED', text: '图已解出但 PNG 编码失败；按错误态显示「解码失败」+ 详情，说明与拖放区回来，可重新选文件。', tag: '错误分支' },
];

/* 页面回执：tools.json / radio.json 逐字。{} 是产品占位符，设计板不写死示例值。 */
S9.SD_PAGE_ERRORS = [
  {
    key: 'too-large',
    label: '文件过大',
    trigger: '读取前拦截 · 32 MiB',
    text: '文件过大（约 {} MB），上限 {} MB。请先降采样到 8–16 kHz 单声道，或只截取图像那一段。',
  },
  {
    key: 'timeout',
    label: '解码超时',
    trigger: '300 s 会话超时',
    text: '解码超时：已终止（录音过长，或该模式下没有可解调的信号）',
  },
  {
    key: 'failed',
    label: '解码失败',
    trigger: 'Worker 异常 / 协议错误',
    text: '解码失败，请确认是 SSTV 音频（WAV）',
  },
];

/* 解码器回执：ham_web_sstv::Error::code() → tools.json / radio.json。 */
S9.SD_DECODE_ERRORS = [
  { key: 'not-wav', label: '不是 WAV', text: '不是有效的 WAV 文件' },
  { key: 'unsupported-format', label: '格式不支持', text: '不支持的音频格式（仅支持 PCM / IEEE float WAV）' },
  { key: 'truncated', label: '数据不完整', text: '音频文件数据不完整' },
  { key: 'no-audio', label: '没有音频', text: '文件中没有可解码的音频数据' },
  { key: 'too-short', label: '音频过短', text: '音频过短，无法解码出图像' },
  { key: 'no-vis', label: '未识别 VIS', text: '未检测到 VIS 头，请确认是 SSTV 音频（WAV）' },
];

/* 会话回执：DecodeSession / decode_worker.rs / radio.json 逐字。 */
S9.SD_SESSION_ERRORS = [
  { key: 'io', label: '读取 / 发送失败', text: '文件读取或发送失败（{}）' },
  { key: 'worker-create', label: 'Worker 未创建', text: '无法创建解码 Worker，请刷新页面重试' },
  { key: 'worker-load', label: 'Worker 加载失败', text: '解码模块加载失败，请刷新页面后重试（若在开发环境，请确认已构建解码 Worker）' },
  { key: 'worker-run', label: 'Worker 运行失败', text: '解码模块运行失败（{}），请重新选择文件重试' },
];

S9.SD_SHELL = { quiz: 0, related: 0, provenance: 0 };

S9.SD_COUNT = {
  modes: S9.SD_MODES.length,
  verified: S9.SD_MODES.filter((m) => m.evidence === 'verified').length,
  spec: S9.SD_MODES.filter((m) => m.evidence === 'spec').length,
  families: S9.SD_FAMILIES.length,
  states: S9.SD_STATES.length,
  pageErrors: S9.SD_PAGE_ERRORS.length,
  decodeErrors: S9.SD_DECODE_ERRORS.length,
  sessionErrors: S9.SD_SESSION_ERRORS.length,
  allErrors: S9.SD_PAGE_ERRORS.length + S9.SD_DECODE_ERRORS.length + S9.SD_SESSION_ERRORS.length,
  limit: '32 MiB',
  upload: 1,
};

S9.sdNo = (i) => String(i + 1).padStart(2, '0');
S9.sdVisCode = (n) => String(n).padStart(2, '0');

/* 拖放区图标：与产品 FileDropZone 的 Camera 图标同义。 */
S9.sdCamera = () => `<svg class="s9-sd-drop-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h3l1.5-2h6l1.5 2h3A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z"></path>
  <circle cx="12" cy="13" r="3.6"></circle>
  <path d="M18 10.5h.01"></path>
</svg>`;

/* 测试帧：彩条 + 灰阶 + 十字线 + 扫描线。只表达「一帧 320×240 的画面」，
   不编码任何真实接收图像；result / monitor 两处复用。 */
S9.sdFrameSeq = 0;
S9.sdFrame = () => {
  // 同一页会画两次（页头监视器 + 结果帧），渐变 / 图案 id 每次唯一，避免重复 id 让 url(#…) 指错。
  const uid = `sd-frame-${++S9.sdFrameSeq}`;
  return `<svg class="s9-sd-frame-svg" viewBox="0 0 320 240" fill="none" aria-hidden="true">
  <defs>
    <linearGradient id="${uid}-beam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="currentColor" stop-opacity="0"></stop>
      <stop offset=".7" stop-color="currentColor" stop-opacity=".14"></stop>
      <stop offset="1" stop-color="currentColor" stop-opacity=".34"></stop>
    </linearGradient>
    <pattern id="${uid}-scan" width="4" height="4" patternUnits="userSpaceOnUse">
      <path d="M0 3.5h4" stroke="currentColor" stroke-opacity=".08"></path>
    </pattern>
  </defs>
  <rect width="320" height="240" fill="#05070c"></rect>
  <rect width="320" height="240" fill="url(#${uid}-scan)"></rect>
  <g opacity=".92">
    <rect x="0" y="0" width="46" height="32" fill="#cfd3d9"></rect>
    <rect x="46" y="0" width="46" height="32" fill="#e8df49"></rect>
    <rect x="92" y="0" width="45" height="32" fill="#3fd3c9"></rect>
    <rect x="137" y="0" width="46" height="32" fill="#46cf6d"></rect>
    <rect x="183" y="0" width="46" height="32" fill="#df59d4"></rect>
    <rect x="229" y="0" width="46" height="32" fill="#e04a4a"></rect>
    <rect x="275" y="0" width="45" height="32" fill="#3a56d8"></rect>
    <rect x="0" y="208" width="46" height="32" fill="#cfd3d9"></rect>
    <rect x="46" y="208" width="46" height="32" fill="#e8df49"></rect>
    <rect x="92" y="208" width="45" height="32" fill="#3fd3c9"></rect>
    <rect x="137" y="208" width="46" height="32" fill="#46cf6d"></rect>
    <rect x="183" y="208" width="46" height="32" fill="#df59d4"></rect>
    <rect x="229" y="208" width="46" height="32" fill="#e04a4a"></rect>
    <rect x="275" y="208" width="45" height="32" fill="#3a56d8"></rect>
  </g>
  <g opacity=".9">
    <rect x="56" y="104" width="26" height="20" fill="#1b1f28"></rect>
    <rect x="82" y="104" width="26" height="20" fill="#3c424f"></rect>
    <rect x="108" y="104" width="26" height="20" fill="#5c6372"></rect>
    <rect x="134" y="104" width="26" height="20" fill="#7c8494"></rect>
    <rect x="160" y="104" width="26" height="20" fill="#9aa2b1"></rect>
    <rect x="186" y="104" width="26" height="20" fill="#b8bfcc"></rect>
    <rect x="212" y="104" width="26" height="20" fill="#d6dbe4"></rect>
    <rect x="238" y="104" width="26" height="20" fill="#eef1f6"></rect>
  </g>
  <circle cx="160" cy="160" r="18" stroke="currentColor" stroke-opacity=".45"></circle>
  <path d="M160 136v-10M160 184v10M136 160h-10M184 160h10" stroke="currentColor" stroke-opacity=".45"></path>
  <g fill="currentColor" font-family="var(--font-mono)" letter-spacing=".12em">
    <text x="160" y="70" text-anchor="middle" fill-opacity=".7" font-size="9">TEST FRAME</text>
    <text x="160" y="86" text-anchor="middle" fill-opacity=".42" font-size="8">320 × 240</text>
    <text x="160" y="196" text-anchor="middle" fill-opacity=".5" font-size="8">SSTV / SLOW SCAN</text>
  </g>
  <rect x="0" y="136" width="320" height="34" fill="url(#${uid}-beam)"></rect>
  <path d="M0 153h320" stroke="currentColor" stroke-opacity=".55"></path>
</svg>`;
};

/* 页头监视器：测试帧 + 扫描头 + 行号，形状是「正在逐行显影」的取景框。 */
S9.sdMonitor = () => `<div class="s9-sd-monitor-frame">
  ${S9.sdFrame()}
  <span class="s9-sd-monitor-line s9-mono">LINE 072 / 240</span>
  <span class="s9-sd-monitor-tag s9-mono">TEST / SAMPLE</span>
  <span class="s9-sd-monitor-head" aria-hidden="true"></span>
</div>`;

/* VIS 时序带：前导 → 10 ms 间隔 → 30 ms 起始位 → 8 位（7 数据 + 1 偶校验）。
   位型按 VIS 44（Martin M1）示例，只表达「1100=0 / 1300=1」的读法。 */
S9.sdVis = () => {
  const bits = [0, 0, 1, 1, 0, 1, 0, 1];
  const cells = bits.map((bit, i) => `<g>
    <rect x="${112 + i * 12}" y="${bit ? 26 : 46}" width="10" height="${bit ? 20 : 20}" fill="${bit ? 'currentColor' : 'none'}" stroke="currentColor" stroke-opacity="${bit ? '.8' : '.55'}"></rect>
    <text x="${117 + i * 12}" y="80" text-anchor="middle" font-size="7" fill="currentColor" fill-opacity=".55">${bit}</text>
  </g>`).join('');
  return `<svg class="s9-sd-vis-svg" viewBox="0 0 224 92" fill="none" aria-hidden="true">
    <path d="M8 66h208" stroke="currentColor" stroke-opacity=".22"></path>
    <g stroke="currentColor" stroke-opacity=".55">
      <path d="M8 34h88M8 34v32M96 34v32"></path>
      <path d="M99 46h6M105 46v20M105 66h7"></path>
      <path d="M112 46v20"></path>
      <path d="M207 46v20M207 56h9"></path>
    </g>
    <rect x="8" y="26" width="88" height="8" fill="currentColor" fill-opacity=".16"></rect>
    <text x="8" y="20" font-size="7" fill="currentColor" fill-opacity=".62">LEADER · 1900 Hz</text>
    <text x="99" y="86" font-size="7" fill="currentColor" fill-opacity=".55">START</text>
    ${cells}
    <text x="112" y="20" font-size="7" fill="currentColor" fill-opacity=".62">7 BIT + PARITY</text>
    <text x="207" y="86" font-size="7" fill="currentColor" fill-opacity=".55">STOP</text>
    <g fill="currentColor" font-family="var(--font-mono)" font-size="7" fill-opacity=".42">
      <text x="8" y="90">1200 Hz</text>
      <text x="150" y="90">1100 = 0 · 1300 = 1</text>
    </g>
  </svg>`;
};

S9.B.pg_sstv_decode = () => {
  const C = S9.SD_COUNT;
  const contract = S9.routeDataContract('/sstv-decode', 'toolCalc');

  const boardOf = (path) => {
    const hit = S9.pages.find((p) => p.route === path);
    return hit ? ` data-board="${hit.id}"` : '';
  };
  const pageLink = (path, text) => `<a href="#${path}" data-act="go"${boardOf(path)}>${text}</a>`;

  /* ---------- 页头：身份 + 显影监视器 ---------- */
  const indexItem = (tag, name) => `<span class="s9-sd-index-item">
    <span class="s9-sd-index-tag s9-mono">${tag}</span>
    <span class="s9-sd-index-name">${name}</span>
  </span>`;

  const head = `<div class="s9-sd-head" ${S9.attrI(1)}>
    <div class="s9-sd-head-main">
      <span class="s9-sd-kicker s9-mono">TOOLS / SSTV DECODE · SLOW-SCAN TELEVISION</span>
      <div class="s9-sd-title-row">
        <h2 class="s9-h s9-sd-title">SSTV 解码器</h2>
        <span class="s9-sd-title-en s9-mono">SSTV FRAME DECODER</span>
        <span class="s9-sd-count s9-mono">
          <span>${C.modes} 种模式<i>·</i></span>
          <span>${C.modes} 个 VIS<i>·</i></span>
          <span>${C.upload} 个上传口<i>·</i></span>
          <span>${C.limit}</span>
        </span>
      </div>
      <p class="s9-sd-sub">音频 FM 解调 + VIS 识别 · 后台线程离线处理</p>
      <p class="s9-sd-scope">本页只做「选 WAV → 读取 → 本机解码 → 读帧 / 下载 PNG」：没有播放、剪辑、录音、批量上传、历史或服务端解码，结果只来自所选录音。模式由 VIS 自动识别，页面不提供模式选择；模式 / 频点速查归 ${pageLink('/sstv', 'SSTV 速查')}，相邻解码器见 ${pageLink('/wefax-decode', 'WEFAX')}、${pageLink('/apt-decoder', 'APT')}。页尾没有自测、相关主题或溯源行（路由未登记）。</p>
      <div class="s9-sd-index" aria-hidden="true">
        ${indexItem('VIS 08–76', '7 个模式标识')}
        ${indexItem('320×240', 'Robot · 320×256 Martin / Scottie')}
        ${indexItem('8 kHz', '工作采样率 · 单声道 WAV')}
        ${indexItem(C.limit, '单文件 · 本机解码')}
      </div>
      <div class="s9-sd-flow" aria-hidden="true">
        <span><b class="s9-mono">A</b>选一段 WAV</span>
        <i>→</i>
        <span><b class="s9-mono">B</b>VIS 自动识别</span>
        <i>→</i>
        <span><b class="s9-mono">C</b>1× 帧 + PNG</span>
      </div>
      <div class="s9-sd-checks">
        <div class="s9-sd-check">
          <span class="s9-mono">A</span>
          <div><b>音频</b><p>SSTV 录音（WAV），不是语音或数传录音。</p></div>
        </div>
        <div class="s9-sd-check">
          <span class="s9-mono">B</span>
          <div><b>模式</b><p>VIS 自动识别 7 种；页面没有手动指定。</p></div>
        </div>
        <div class="s9-sd-check">
          <span class="s9-mono">C</span>
          <div><b>边界</b><p>单文件 ≤ 32 MiB · 300 s 超时 · 音频不上传。</p></div>
        </div>
      </div>
    </div>
    <div class="s9-sd-head-side">
      <div class="s9-sd-head-tools">
        <div class="s9-sd-tags">${F.tag('LOCAL · 本机')}${F.tag('SIG · LAB', { tone: 'blue' })}</div>
        ${F.btn(`SSTV 速查`, { variant: 'outline', small: true, noArrow: true, href: `#/sstv`, act: 'go', board: 'pg_sstv' })}
      </div>
      <div class="s9-sd-monitor" role="group" aria-label="显影监视器示意：一帧 320 × 240 的测试画面，VIS 08 到 76，32 MiB 上限">
        <div class="s9-sd-monitor-head-row">
          <span>显影监视器 / FRAME</span>
          <span class="s9-mono">SCAN / LINE</span>
        </div>
        <div class="s9-sd-monitor-screen">${S9.sdMonitor()}</div>
        <div class="s9-sd-rx-grid">
          <div><span>模式标识</span><b class="s9-mono">VIS 08–76</b></div>
          <div><span>模式数</span><b class="s9-mono">${C.modes}</b></div>
          <div><span>频偏</span><b class="s9-mono">1200 → 2300 Hz</b></div>
          <div><span>上限</span><b class="s9-mono">${C.limit}</b></div>
        </div>
        <div class="s9-sd-monitor-legend">
          <span class="s9-sd-lamp" aria-hidden="true"></span>
          <span>本机解码</span>
          <span class="s9-mono">WORKER · 音频不上传</span>
        </div>
      </div>
      ${F.note('监视器只画测试帧、扫描头与行号，不是解码结果；示例帧不入产品。')}
    </div>
  </div>`;

  /* ---------- 03 模式表 ---------- */
  const modeRow = (m) => `<div class="s9-sd-mode" data-evidence="${m.evidence}" aria-label="${escText(m.name)}，VIS ${m.vis}，${escText(m.res)}，${escText(m.time)}，${m.evidence === 'verified' ? '真实录音已验证' : '按规格实现'}">
    <span class="s9-sd-mode-vis s9-mono">VIS ${S9.sdVisCode(m.vis)}</span>
    <span class="s9-sd-mode-name">${escText(m.name)}</span>
    <span class="s9-sd-mode-res s9-mono">${escText(m.res)}</span>
    <span class="s9-sd-mode-time s9-mono">${escText(m.time)} · ${escText(m.line)}</span>
    <span class="s9-sd-mode-evidence">${m.evidence === 'verified' ? '真实录音已验证' : '按规格实现'}</span>
  </div>`;

  const family = (f) => {
    const rows = S9.SD_MODES.filter((m) => m.family === f.id);
    return `<div class="s9-sd-family" data-family="${f.id}">
      <div class="s9-sd-family-head">
        <span class="s9-sd-family-tag s9-mono">${f.id}</span>
        <b>${escText(f.label)}</b>
        <span class="s9-sd-family-count s9-mono">${rows.length} 模式</span>
        <span class="s9-sd-family-note">${escText(f.note)}</span>
      </div>
      <div class="s9-sd-mode-list">
        ${rows.map(modeRow).join('')}
      </div>
    </div>`;
  };

  const setup = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sd-setup-h">解码器支持的 7 种 SSTV 模式与 VIS 识别读法</h3>
    <div class="s9-sd-setup-body">
      <div class="s9-sd-vis">
        <div class="s9-sd-k-row">
          <span class="s9-sd-k">VIS 识别带</span>
          <span class="s9-sd-k-en s9-mono">VISION IDENTIFICATION</span>
        </div>
        <div class="s9-sd-vis-strip">${S9.sdVis()}</div>
        <p class="s9-sd-hint">图像开始前的数字标识，接收端据此自动识别模式；页面没有模式选择器，也没有「手动指定模式」。</p>
        <div class="s9-sd-vis-stats">
          <div><b class="s9-mono">${C.verified}</b><span>已验证</span></div>
          <div><b class="s9-mono">${C.spec}</b><span>按规格</span></div>
          <div><b class="s9-mono">${C.modes}</b><span>VIS 总数</span></div>
        </div>
        <div class="s9-sd-tones">
          <div class="s9-sd-tones-head s9-mono">频率约定 / TONES</div>
          ${S9.SD_TONES.map(([hz, text]) => `<div class="s9-sd-tone">
            <span class="s9-mono">${escText(hz)}</span>
            <p>${escText(text)}</p>
          </div>`).join('')}
        </div>
        <p class="s9-sd-note">频率约定取自 crates/core 的 SSTV_TONES，只解释 VIS 与同步读法，不新增解码能力。</p>
      </div>
      <div class="s9-sd-modes">
        ${S9.SD_FAMILIES.map(family).join('')}
        <div class="s9-sd-modes-foot">
          ${F.tag('2 已验证', { tone: 'gold' })}${F.tag('5 按规格', { tone: 'blue' })}${F.tag('PD120 不支持', { tone: 'red' })}
          <p>速查页的 8 种模式含 PD120（640 × 496）；解码器的 VIS 表没有 PD120，遇到会按「未检测到 VIS 头」处理。</p>
        </div>
      </div>
    </div>
    <div class="s9-sd-panel-foot">${F.note('模式名、VIS 码、分辨率与行时间取自 crates/sstv/src/modes.rs；帧时长取 core 的「约 N 秒」。2 / 5 的验证状态逐字来自拖放区提示：Martin M1、Robot 36 已用真实录音验证，其余按规格实现。')}</div>
  `, { className: 's9-sd-setup', attrs: `aria-labelledby="sd-setup-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 模式表 / VIS RACK', `${C.modes} 模式 · ${C.modes} 个 VIS · 自动识别，不可选`) })}`;

  /* ---------- 01 收件口 ---------- */
  const mini = (state, body) => `<div class="s9-sd-mini" data-kind="${state.key}">
    <div class="s9-sd-mini-head">
      <span class="s9-sd-mini-no s9-mono" aria-hidden="true">${S9.sdNo(S9.SD_STATES.indexOf(state))}</span>
      <span class="s9-sd-mini-name">${state.label} / ${state.en}</span>
    </div>
    <div class="s9-sd-mini-body">${body}</div>
    <p class="s9-sd-mini-note">${state.text}</p>
  </div>`;

  const reading = mini(S9.SD_STATES[1], `<div class="s9-sd-mini-line">
    <i class="s9-sd-spin" aria-hidden="true"></i>
    <span>正在读取文件…</span>
    <b class="s9-mono">0.0 s</b>
  </div>
  <div class="s9-sd-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const decoding = mini(S9.SD_STATES[2], `<div class="s9-sd-mini-line">
    <i class="s9-sd-spin" aria-hidden="true"></i>
    <span>正在后台解码，请稍候…</span>
    <b class="s9-mono">1.4 s</b>
  </div>
  <div class="s9-sd-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const error = mini(S9.SD_STATES[3], `${F.alert('文件过大（约 {} MB），上限 {} MB。请先降采样到 8–16 kHz 单声道，或只截取图像那一段。', { tone: 'error' })}
  <div class="s9-sd-mini-actions">${F.note('其余回执见 04；说明与拖放区随后回来。', { style: 'display: block' })}</div>`);

  const specRow = (k, v) => `<div class="s9-sd-spec-row">
    <span class="s9-sd-spec-k s9-mono">${k}</span>
    <span class="s9-sd-spec-v">${v}</span>
  </div>`;

  const intake = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sd-intake-h">录音上传与读取、解码、错误状态</h3>
    <div class="s9-sd-intake-body">
      <div class="s9-sd-dropcol">
        <div class="s9-sd-drop">
          <span class="s9-sd-drop-mark">${S9.sdCamera()}</span>
          <span class="s9-sd-drop-title">选择 SSTV 录音（WAV）</span>
          <span class="s9-sd-drop-hint">点击选择或拖拽音频文件到此处</span>
          <span class="s9-sd-drop-meta s9-mono">WAV · 单文件 · ≤ ${C.limit}</span>
        </div>
        <div class="s9-sd-drop-tags">${F.tag('WAV')}${F.tag(`≤ ${C.limit}`)}${F.tag('本机解码', { tone: 'green' })}${F.tag('音频不上传', { tone: 'green' })}</div>
        <div class="s9-sd-spec">
          <div class="s9-sd-spec-head s9-mono">录音口径 / RECORDING</div>
          ${specRow('信号', '上传一段 SSTV 慢扫描电视音频（WAV），即可在浏览器本地解调并重建图像，支持 Martin / Scottie / Robot 系列模式。')}
          ${specRow('验证', '已用真实录音验证 Martin M1、Robot 36；Martin M2、Scottie S1/S2/DX、Robot 72 按规格实现，尚未经真实录音验证；推荐 8–16 kHz 单声道 WAV')}
          ${specRow('边界', '解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。')}
        </div>
        <p class="s9-sd-hint">读取与解码都显示已用时和取消；取消回到空闲。不提供播放、剪辑、录音或批量上传。</p>
        <p class="s9-sd-note">三行把说明卡与拖放区提示按「信号 / 验证 / 边界」拆开，措辞未改；产品只接受 WAV。</p>
        <div class="s9-sd-chain" aria-hidden="true">
          <span class="s9-sd-chain-node"><b class="s9-mono">WAV</b><i>录音</i></span>
          <span class="s9-sd-chain-arrow">→</span>
          <span class="s9-sd-chain-node"><b class="s9-mono">FM</b><i>8 kHz 解调</i></span>
          <span class="s9-sd-chain-arrow">→</span>
          <span class="s9-sd-chain-node"><b class="s9-mono">VIS</b><i>识别模式</i></span>
          <span class="s9-sd-chain-arrow">→</span>
          <span class="s9-sd-chain-node"><b class="s9-mono">RGBA</b><i>逐行重建</i></span>
        </div>
      </div>
      <div class="s9-sd-minis">
        ${reading}
        ${decoding}
        ${error}
      </div>
    </div>
    <div class="s9-sd-panel-foot">${F.note('空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取和解码都显示已用时与取消；取消后回到空闲。')}</div>
  `, { className: 's9-sd-intake', attrs: `aria-labelledby="sd-intake-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 收件口 / INTAKE', `1 个拖放区 · ${C.limit} · 读取 / 解码 / 错误`) })}`;

  /* ---------- 02 结果 ---------- */
  const readoutRow = (k, v) => `<div class="s9-sd-readout-row">
    <span class="s9-sd-readout-k s9-mono">${k}</span>
    <span class="s9-sd-readout-v">${v}</span>
  </div>`;

  const result = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sd-result-h">解码结果：文件名、模式身份、读数、1× 帧图与下载 / 重置</h3>
    ${F.sessionBar({
      prefix: 'sd',
      mark: S9.sdCamera(),
      label: '输入文件 / INPUT',
      labelMono: true,
      name: 'robot36_wikipedia_fr.wav',
      meta: [
        { kind: 'dim', mono: true, text: '320 × 240' },
        { kind: 'flag', mono: true, text: '结果 · 示例样本' },
      ],
    })}
    <div class="s9-sd-result-body">
      <div class="s9-sd-framecol">
        <div class="s9-sd-readout">
          <div class="s9-sd-readout-head s9-mono"><span>读数 / READOUT</span><span>ROBOT 36 · VIS 08</span></div>
          ${readoutRow('模式', '<b>Robot 36</b><em>Robot 族 · Y/C 色度</em>')}
          ${readoutRow('VIS', '<b class="s9-mono">08</b><em>7 数据位 + 偶校验，自动识别</em>')}
          ${readoutRow('帧', '<b class="s9-mono">320 × 240</b><em>240 行 · 150 ms/行 · 标称约 36 s</em>')}
          ${readoutRow('录音', '<b class="s9-mono">8000 Hz · 38.3 s</b><em>单声道 · 实际时长来自文件</em>')}
        </div>
        <div class="s9-sd-frame">
          <div class="s9-sd-frame-bezel">
            <div class="s9-sd-frame-screen" role="img" aria-label="SSTV 解码结果示意：320 × 240 的测试帧，按原始尺寸显示">
              ${S9.sdFrame()}
              <span class="s9-sd-frame-stamp s9-mono">示例 · 非解码结果</span>
            </div>
            <span class="s9-sd-frame-scale s9-mono">1× · 320 × 240</span>
          </div>
          <div class="s9-sd-frame-caption">
            <span class="s9-mono">RGBA · 逐行重建</span>
            <span>按 320 × 240 原始尺寸显示，不放大；窄屏按容器等比缩小。下载仍是 PNG。</span>
          </div>
        </div>
        <div class="s9-sd-result-actions">
          ${F.btn('下载 PNG', { variant: 'accent', small: true, noArrow: true })}
          ${F.btn('解码其他文件', { variant: 'outline', small: true, noArrow: true })}
        </div>
      </div>
      <div class="s9-sd-aside">
        <div class="s9-sd-aside-block">
          <div class="s9-sd-aside-head s9-mono">模式身份 / MODE IDENTITY</div>
          <div class="s9-sd-identity">
            <span class="s9-sd-identity-vis s9-mono">VIS<br><b>08</b></span>
            <div>
              <b>Robot 36</b>
              <p>快速彩色，入门首选。240 行，每行 150 ms；Robot 36 的色度按奇偶行交错。</p>
            </div>
          </div>
          <div class="s9-sd-evidence">
            <span class="s9-sd-evidence-tag" data-evidence="verified">真实录音已验证</span>
            <p>Martin M1 与 Robot 36 有公开真实录音；这一档的 VIS、行结构与同步定位已在真实信号上成立。</p>
          </div>
        </div>
        <div class="s9-sd-aside-block">
          <div class="s9-sd-aside-head s9-mono">输出 / OUTPUT</div>
          <div class="s9-sd-output">
            <div><span>文件</span><b class="s9-mono">sstv.png</b></div>
            <div><span>尺寸</span><b class="s9-mono">320 × 240</b></div>
            <div><span>格式</span><b class="s9-mono">PNG · RGBA</b></div>
            <div><span>动作</span><b>下载 / 换一个文件</b></div>
          </div>
          <p class="s9-sd-note">没有复制、分享、打印、历史或重新解码；要改参数只能重新选择文件。</p>
        </div>
        <div class="s9-sd-aside-block">
          <div class="s9-sd-aside-head s9-mono">能力边界 / SCOPE</div>
          <div class="s9-sd-boundary">
            ${F.tag('无模式选择', { tone: 'blue' })}${F.tag('无播放', { tone: 'blue' })}${F.tag('无批量', { tone: 'blue' })}${F.tag('无历史', { tone: 'blue' })}
            <p>VIS 决定模式；页面只做「一段录音 → 一帧图」。PD120、彩色传真扩展与 LSB 反转都不在解码器里。</p>
          </div>
        </div>
      </div>
    </div>
    <div class="s9-sd-panel-foot">${F.note('结果与三态在板上并置，产品每次只显示一种。文件名、尺寸、采样率、时长与模式来自 Worker；板内的 robot36_wikipedia_fr.wav、38.3 s、8000 Hz 与测试帧只是示意样本，不写入产品。')}</div>
  `, { className: 's9-sd-result', attrs: `aria-labelledby="sd-result-h" ${S9.attrI(3)}`, rawBody: true, head: F.panelHead('02 结果 / FRAME', '结果态 · 替换输入区') })}`;

  /* ---------- 04 回执 ---------- */
  const receipt = (e, i) => F.receiptRow('sd', e, { index: i });

  const decodeError = (e, i) => F.receiptRow('sd', { ...e, no: '', modifier: 'decode', trigger: e.key }, { index: i });

  const sessionLine = (e, i) => F.receiptRow('sd', e, { index: i, session: true });

  const receipts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sd-receipts-h">页面、解码器与会话的错误回执</h3>
    <div class="s9-sd-receipts-body">
      <div class="s9-sd-errs">
        <span class="s9-sd-receipts-k s9-mono">页面回执 / PAGE</span>
        ${S9.SD_PAGE_ERRORS.map(receipt).join('')}
      </div>
      <div class="s9-sd-errs s9-sd-errs--decode">
        <span class="s9-sd-receipts-k s9-mono">解码器回执 / DECODER</span>
        ${S9.SD_DECODE_ERRORS.map(decodeError).join('')}
      </div>
      <div class="s9-sd-sess">
        <span class="s9-sd-receipts-k s9-mono">会话级 / SESSION</span>
        ${S9.SD_SESSION_ERRORS.map(sessionLine).join('')}
      </div>
      <div class="s9-sd-receipts-local">${F.tag('Web Worker')}${F.tag('音频不上传', { tone: 'green' })}${F.tag(`${C.limit} 上限`)}${F.tag('300 s 超时')}</div>
    </div>
    <div class="s9-sd-panel-foot">${F.note('回执是设计板并置的参考，产品每次只显示当前错误的一条。页面回执逐字来自 tools.json；解码回执由 ham_web_sstv::Error::code() 映射；会话回执来自 DecodeSession 与 radio.json。文件过大在读取前拦截，其余共用同一个错误位；页面不提供重试按钮，重新选择文件即可。')}</div>
  `, { className: 's9-sd-receipts', attrs: `aria-labelledby="sd-receipts-h" ${S9.attrI(5)}`, rawBody: true, head: F.panelHead('04 回执 / RECEIPTS', `${C.pageErrors} 页面 · ${C.decodeErrors} 解码 · ${C.sessionErrors} 会话`) })}`;

  /* ---------- 05 页尾：路由外壳没有追加任何块 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-sd-after-body">
      <div class="s9-sd-after-cell">
        <span class="s9-sd-after-k s9-mono">自测</span>
        <b>${S9.SD_SHELL.quiz} · 未登记</b>
        <p>/sstv-decode 不在 topic_quiz::TOPIC_TOPS，路由外壳不追加自测。</p>
      </div>
      <div class="s9-sd-after-cell">
        <span class="s9-sd-after-k s9-mono">相关主题</span>
        <b>${S9.SD_SHELL.related} · 未登记</b>
        <p>/sstv-decode 不在 related::RELATED，路由外壳不追加相关主题。</p>
      </div>
      <div class="s9-sd-after-cell">
        <span class="s9-sd-after-k s9-mono">溯源行</span>
        <b>${S9.SD_SHELL.provenance} · 未挂载</b>
        <p>SstvDecoderPage 没有挂 ProvenanceNote，页尾没有来源行。</p>
      </div>
    </div>
    <div class="s9-sd-panel-foot">${F.note('产品页在这里没有内容；本板不补题库、不画假链接。')}</div>
  `, { className: 's9-sd-after', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('05 页尾 / AFTER', '0 块 · 未登记外壳') })}`;

  /* ---------- 设计板专用：状态与空态 ---------- */
  const stateRows = S9.SD_STATES.map((s) => [F.mono(s.label), s.text, F.badge(s.tag, s.tag === '默认' ? 'accent' : '')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('未选文件不预置图；失败显示错误而不是空图；取消是正常出口，不留下文件名、结果或错误；出图失败仍停留在结果态。', { tone: 'info' })}
      <div class="s9-sd-table-wrap" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['状态', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('七态来自 DecodeSession 与页面渲染的真实分支；文件过大 / 超时 / 通用失败是页面回执，解码器与会话回执见 04。设计板并置快照，产品每次只显示一种。')}
    `, { className: 's9-sd-states', attrs: `data-sd-board-only="1"`, bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${C.states} 条 · 五态 + 取消 + 出图失败`) })}`;

  /* ---------- 设计板专用：版式状态 ---------- */
  const wire = (kind) => `<div class="s9-sd-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-sd-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-sd-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-sd-layouts">
      ${layoutCard('桌面', '', '≥ 1200px', '页头左文右 340px 监视器；01 拖放 1.06fr / 三态 1fr；02 帧 1.12fr / 读数 .88fr；03 VIS 340 / 模式 1fr；04 三列；05 三格。', 'desktop')}
      ${layoutCard('平板', 'blue', '1024–1199px', '页头纵排；01 / 02 单列；03 帧在上、读数在下；04 两列；05 三格收窄。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '≤640 页头收测试帧 / 流程 / 核对；01 三态单列；02 帧整宽等比；03 VIS 带整宽、族头换行、模式行 2 列；回执单列；05 单列。', 'mobile')}
      ${layoutCard('状态', 'gold', '7 种', '空闲 → 读取 → 解码 → 结果；错误是并列分支；取消回到空闲；出图失败回到错误态。产品每次只显示一种。', 'states')}
    </div>
    <div class="s9-sd-layouts-foot">${F.note('本页没有筛选、排序、详情抽屉、历史、收藏、导出或复制；「状态」只有会话状态机与版式重排。')}</div>
  `, { className: 's9-sd-layouts-panel', attrs: `data-sd-board-only="1"`, rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 7 种状态') })}`;

  /* ---------- 设计板专用：数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-sd-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 分组 / 签名；产品 PageSignature 为 Lab', 'crates/core/src/registry.rs · interaction.rs · S9.ROUTES', F.badge('已登记', 'accent')],
          [F.mono('上传入口'), `${C.upload} 个拖放区；accept .wav / audio/wav；上限 ${C.limit}；单文件`, 'FileDropZone + sstv_decoder_page.rs::MAX_BYTES', F.badge('本机读取')],
          [F.mono('模式识别'), `${C.modes} 个 VIS：8 / 12 / 40 / 44 / 56 / 60 / 76；页面不可选`, 'crates/sstv/src/{vis,modes}.rs', F.badge('自动识别', 'accent')],
          [F.mono('模式参数'), 'Robot 36/72：320×240；Martin M1/M2、Scottie S1/S2/DX：320×256；行时间 150–1050 ms', 'Mode::width / height / line_ms', F.badge('静态数据', 'accent')],
          [F.mono('验证范围'), '2 已验证（Martin M1 / Robot 36）+ 5 按规格实现', '拖放区提示 tools.supports-martin-m1-m2', F.badge('原文可核对')],
          [F.mono('工作采样'), '8 kHz；输入只接受 PCM / IEEE float WAV；推荐 8–16 kHz 单声道', 'sstv::WORK_RATE · ham_web_wav', F.badge('解码器口径')],
          [F.mono('会话状态'), 'reading / processing / elapsed / cancel / reset；300 s 超时', 'DecodeSession（decode_session.rs）', F.badge('本地异步')],
          [F.mono('结果字段'), 'width / height / mode / rgba / source_sample_rate / duration_seconds', 'sstv-worker::decode · parse_message', F.badge('随文件可得', 'accent')],
          [F.mono('结果呈现'), '文件名 / 模式 / 尺寸 / 采样率 / 时长 + PNG + 下载 / 重置', 'SstvDecoderPage 结果分支', F.badge('Worker 结果', 'accent')],
          [F.mono('错误回执'), `${C.pageErrors} 页面 + ${C.decodeErrors} 解码 + ${C.sessionErrors} 会话；另有 canvas 出图失败`, 'tools.json · radio.json · Error::code()', F.badge('界面词典', 'accent')],
          [F.mono('空态策略'), '未选文件不预置帧；失败显示错误而不是空图；取消回到空闲', '页面状态机', F.badge('必须保持')],
          [F.mono('页尾'), '自测 0 题 / 相关主题 0 条 / 溯源行 0 条', 'topic_quiz / related / ProvenanceNote 均未登记', F.badge('不适用')],
          [F.mono('多语言'), '页面文案经 t() / tf() 取界面词典（en / es）', 'data/i18n/*/{tools,common,radio}.json', F.badge('译文层')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；音频不出浏览器', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('派生层'), 'VIS 带、7 模式架、1× 帧、读数块、三态快照、回执分组', '设计板呈现 · 不改写 Worker 结果', F.badge('派生')],
          [F.mono('示例数据'), 'robot36_wikipedia_fr.wav · Robot 36 · 320×240 · 8000 Hz · 38.3 s · 测试帧', '设计板示意样本 · 非业务读数', F.badge('示意样本')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('VIS 带、模式架、1× 帧、读数块与回执分组都是版式层：核心提供的是 7 个 VIS / 模式参数与 Worker 返回的图与元信息；不新增自动重试、手动指定模式、彩色传真或站表。')}
    ${F.note('页尾自测 / 相关主题 / 溯源行未登记，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-sd-contract', attrs: `data-sd-board-only="1"`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 设计板专用：改版对照 ---------- */
  const changed = [
    ['页头', '标题 + 一行副标题，右侧一个「SSTV 速查」按钮', '身份 + **显影监视器** + 4 项读数 + 能力边界'],
    ['说明', '一张 52px 通栏说明卡，三句话连成一段', '**01 收件口** 与 **03 模式表** 分开；录音口径按「信号 / 验证 / 边界」拆行'],
    ['模式', '只在拖放区灰字里写「Martin / Scottie / Robot 系列」', '**VIS 带 + 3 族 7 模式**：VIS 码、分辨率、帧时长、行时间、验证状态'],
    ['模式选择', '没有模式选择（VIS 自动识别）', '**仍然没有**；模式架只读，明写「自动识别，不可选」'],
    ['验证边界', '一整句 60 字灰字，藏在拖放区', '**2 已验证 / 5 按规格** 两组读数 + 每行证据标签 + PD120 不支持'],
    ['上传', '148px 虚线框 + 两行字', '**收件口**：相机图标、WAV / 单文件 / 32 MiB、本机与不上传标签、WAV → FM → VIS → RGBA 链路'],
    ['读取 / 解码', '一行 spinner + 已用时 + 取消', '**两张状态卡**并置：读取… / 后台解码…；都保留已用时与取消'],
    ['错误', '一条红色横条，只有当前错误', '**错误态卡** + **3 页面 / 6 解码 / 4 会话回执**，占位符不写死'],
    ['结果元信息', '一条 12px 灰字：文件名 · 模式 · 尺寸 · 采样率 · 时长', '**会话条** + **模式身份** + **4 行读数**：模式 / VIS / 帧 / 录音'],
    ['结果图像', '320×240 的帧被拉到 1102×827（现代风）显示', '**按 1× 原始尺寸** 显示；窄屏等比缩小；不放大、不插值'],
    ['结果动作', '下载 PNG 为主按钮 + 解码其他文件', '保持两个动作；新增输出块（文件名 / 尺寸 / 格式）与能力边界'],
    ['页尾', '没有内容，读者不知道是结束还是缺失', '**05 页尾**：自测 0 / 相关 0 / 溯源 0，三项都写明未登记'],
    ['手机', '说明 106px、上传 218px；结果卡 394px，图 308×232', '监视器整宽、模式行 2 列、三态单列、帧等比、回执单列；0 横向滚'],
    ['能力', '1 个上传口 + 1 个结果图 + 2 个动作', '**一条不多**：无播放 / 剪辑 / 录音 / 批量 / 历史 / 收藏 / 复制 / 手动指定模式 / 服务端上传'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-sd-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-sstv-decoder-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-sd-changed', attrs: `data-sd-board-only="1"`, rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 14 条') })}`;

  /* ---------- 设计板专用：族级参考 ---------- */
  const familyPanel = `${F.panel('', '', `
    <div class="s9-sd-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 收件口（拖放 + 状态快照）→ 02 结果 / 读数 → 03 模式表 → 04 回执 → 05 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.frame · F.panel · F.panelHead · F.tag · F.badge · F.alert · F.btn · F.table · F.note · 页内 SVG'],
          ['差异清单', `本页 = ${C.modes} 模式 + ${C.modes} VIS + 1 个上传口 + ${C.states} 条状态 + ${C.allErrors} 种回执；无搜索、筛选、详情、导出、历史或本地存储。`],
          ['相邻页面', '/sstv SSTV 速查；/wefax-decode WEFAX；/apt-decoder APT 云图；/lrpt-decode LRPT；/modes 数字模式。本页只解 SSTV WAV。'],
          ['覆盖路由', '/sstv-decode · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-sd-family-ref', attrs: `data-sd-board-only="1"`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-TL', 'tools 族 · 单文件解码') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-sd-page" data-route-board="pg_sstv_decode" data-sig="lab" data-data-source="${escText(contract.source)}" data-availability="${escText(contract.availability)}" data-api="0">
    ${head}
    ${intake}
    ${result}
    ${setup}
    ${receipts}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${familyPanel}
  </div>`;
};
