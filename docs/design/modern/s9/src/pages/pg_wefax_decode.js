/* S9 CONSOLE · s9/src/pages/pg_wefax_decode.js · WEFAX 解码器（/wefax-decode）页面级板
   功能基线：crates/app/src/pages/wefax_decoder/{wefax_decoder_page,wefax_worker}.rs
   + crates/app/src/decode_session.rs（读取 / 解码 / 取消 / 超时 / 重置）
   + crates/app/src/ui/file_drop_zone.rs（单文件拖放）
   + crates/wefax/src/{lib,fax}.rs（真实传真 / 简化模型两套格式、6 档 LPM、2 档 IOC、3 种解调）
   + data/i18n/{zh,en,es}/{tools,common,radio}.json 的页面文案
   + 路由外壳：/wefax-decode 不在 topic_quiz::TOPIC_TOPS、related::RELATED；
     WefaxDecoderPage 未挂 ProvenanceNote，页尾 0 块。
   版面：页头（收片条件 + 纸带示意）→ 01 参数台（2 格式 / 传真 6+2 / 简化 3 解调）
        → 02 收件口（拖放 + 读取 / 解码 / 错误三态）
        → 03 结果（纸面 + 读数 + 无相位线对齐）/ 04 回执 → 05 页尾 0 块
        → 状态 / 版式 / 数据契约 / 改版 / 族级。

   结果态的文件名、尺寸、LPM、黑 / 白电平与相位线条数是设计板示意样本，
   不是产品预置数据；格式、LPM、IOC、解调、24 MiB、错误回执与文案都是页面 / 词典的逐字快照。
   真实口径与差异见 docs/design/modern/s9-wefax-decoder-page-redesign.md。 */

/* data/i18n/zh/tools.json 的两项格式（顺序照录，默认第 1 项）。 */
S9.WF_FORMATS = [
  {
    id: 'fax',
    label: '真实传真（调频，IOC 576 / 288）',
    tag: 'DEFAULT',
    note: '解真实电台的录音选这一项',
    glyph: 'fax',
  },
  {
    id: 'simplified',
    label: '简化模型（自拟口径，仅合成录音）',
    tag: '仅合成录音',
    note: '本站最初自拟的简化口径',
    glyph: 'simplified',
  },
];

/* crates/app/src/pages/wefax_decoder/wefax_decoder_page.rs::LPM_CHOICES（6 档，默认 120）。 */
S9.WF_LPM = [60, 90, 100, 120, 180, 240];
S9.WF_IOC = [
  { code: '576', def: true },
  { code: '288', def: false },
];

/* 简化模型的三种解调方式（顺序照录，默认自动判断）。 */
S9.WF_MODS = [
  { id: 'auto', label: '自动判断', tag: 'DEFAULT' },
  { id: 'fm', label: '调频副载波（1500 / 2300 Hz）', tag: 'FM' },
  { id: 'am', label: '调幅视频（幅度 = 亮度）', tag: 'AM' },
];

/* 五态是产品的真实分支：空闲 / 读取 / 解码 / 错误 / 结果；
   无相位线与简化模型是结果态的两个分支，取消是回到空闲的正常出口。 */
S9.WF_STATES = [
  { key: 'idle', label: '空闲', en: 'IDLE', text: '未选文件；参数与拖放区可操作，无结果、无错误。', tag: '默认' },
  { key: 'reading', label: '读取', en: 'READING', text: '正在读取文件…；显示已用时与取消，拖放区隐藏。', tag: '子阶段' },
  { key: 'decoding', label: '解码', en: 'DECODING', text: '正在后台解码，请稍候…；显示已用时与取消，拖放区隐藏。', tag: '子阶段' },
  { key: 'error', label: '错误', en: 'ERROR', text: '保留参数与拖放区并给出原因；可重新选择文件。', tag: '页面 / 会话 / 解码回执' },
  { key: 'result', label: '结果', en: 'RESULT', text: '替换输入区：文件名、尺寸、读数、相位线与灰度图 +「解码其他文件」。', tag: '替换输入区' },
  { key: 'no-phasing', label: '无相位线', en: 'NO PHASING', text: '结果多一行「没有找到相位线」与行首位置滑块；图并排两份，平移只改显示。', tag: '结果分支' },
  { key: 'simplified-result', label: '简化结果', en: 'SIMPLIFIED', text: '只显示实际采用的解调方式（调频 / 调幅），没有 LPM / IOC / 相位线读数。', tag: '结果分支' },
  { key: 'render-failed', label: '出图失败', en: 'RENDER FAILED', text: '图已解出但 canvas 编码失败；显示「解码失败」+ 详情 +「解码其他文件」。', tag: '错误分支' },
  { key: 'cancel', label: '取消', en: 'CANCEL', text: '回到空闲；清空文件名 / 错误；结果在 start 时已清空。', tag: '操作' },
  { key: 'too-large', label: '文件过大', en: 'TOO LARGE', text: '读取前拦截；参数仍在，可直接重选文件。', tag: '页面回执' },
  { key: 'branch', label: '参数分支', en: 'BRANCH', text: '真实传真显示 LPM / IOC；简化模型改为解调方式，两组互斥。', tag: '参数分支' },
];

/* 页面回执：tools.json 逐字。{} 是产品占位符，设计板不写死示例值。 */
S9.WF_PAGE_ERRORS = [
  {
    key: 'too-large',
    label: '文件过大',
    trigger: '读取前拦截',
    text: '文件过大（约 {} MB），上限 {} MB。请先降采样到 8–16 kHz 单声道。',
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
    text: '解码失败，请确认录音格式（WAV）与所选参数与信号一致',
  },
];

/* 解码器回执：ham_web_wefax::Error::code() → tools.json。 */
S9.WF_DECODE_ERRORS = [
  { key: 'no-signal', label: '未识别 WEFAX', text: '解码失败：未识别出有效的 WEFAX 信号' },
  { key: 'unsupported-format', label: '格式不支持', text: '不支持的音频格式（仅支持 PCM / IEEE float WAV）' },
  { key: 'truncated', label: '数据不完整', text: '音频文件数据不完整' },
  { key: 'no-audio', label: '没有音频', text: '文件中没有可解码的音频数据' },
  { key: 'too-short', label: '音频过短', text: '音频过短，无法解码出图像' },
];

/* 会话回执：DecodeSession / radio.json 逐字。 */
S9.WF_SESSION_ERRORS = [
  { key: 'io', label: '读取 / 发送失败', text: '文件读取或发送失败（{}）' },
  { key: 'worker-create', label: 'Worker 未创建', text: '无法创建解码 Worker，请刷新页面重试' },
  { key: 'worker-load', label: 'Worker 加载失败', text: '解码模块加载失败，请刷新页面后重试（若在开发环境，请确认已构建解码 Worker）' },
  { key: 'worker-run', label: 'Worker 运行失败', text: '解码模块运行失败（{}），请重新选择文件重试' },
];

/* 结果读数的三种电平来源；页面只显示实际采用的那一种。 */
S9.WF_LEVELS = [
  { id: 'phasing', label: '取自相位线', note: '找到相位线时优先采用' },
  { id: 'nominal', label: '按标称值', note: '1500 / 2300 Hz 标称' },
  { id: 'stretched', label: '按整段频率分布拉伸', note: '没有相位线时的兜底' },
];

S9.WF_SHELL = { quiz: 0, related: 0, provenance: 0 };

S9.WF_COUNT = {
  formats: S9.WF_FORMATS.length,
  lpm: S9.WF_LPM.length,
  ioc: S9.WF_IOC.length,
  mods: S9.WF_MODS.length,
  states: S9.WF_STATES.length,
  pageErrors: S9.WF_PAGE_ERRORS.length,
  decodeErrors: S9.WF_DECODE_ERRORS.length,
  sessionErrors: S9.WF_SESSION_ERRORS.length,
  allErrors: S9.WF_PAGE_ERRORS.length + S9.WF_DECODE_ERRORS.length + S9.WF_SESSION_ERRORS.length,
  limit: '24 MiB',
  upload: 1,
};

S9.wfNo = (i) => String(i + 1).padStart(2, '0');

/* 纸面形态图：等压线 / 海岸线 / 锋面 / 网格。只表达「传真纸」的形态，
   不编码真实站点、时间、气压值或天气；paper / ink 由页面级 token 提供。 */
S9.wfChart = () => `<svg class="s9-wf-chart-svg" viewBox="0 0 360 240" fill="none" aria-hidden="true">
  <g stroke="currentColor" stroke-opacity=".16">
    <path d="M0 40h360M0 80h360M0 120h360M0 160h360M0 200h360"></path>
    <path d="M40 0v240M80 0v240M120 0v240M160 0v240M200 0v240M240 0v240M280 0v240M320 0v240"></path>
  </g>
  <rect x=".5" y=".5" width="359" height="239" stroke="currentColor" stroke-opacity=".55"></rect>
  <g stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M18 202c26-10 38-31 56-33s31 13 49 2 23-38 44-42 31 12 51 8 36-22 62-21 44 18 62 22"></path>
    <path d="M18 208c28-9 40-27 57-28s29 12 48 2 24-34 44-38 30 11 50 7 35-20 60-19 45 17 65 21"></path>
    <path d="M72 58c18-22 48-26 64-8s4 39-18 45-42-2-48-15 -5-15 2-22z"></path>
    <path d="M82 66c12-15 32-18 43-6s3 27-12 31-28-1-32-10 -1-10 1-15z"></path>
    <path d="M86 73c7-9 19-11 26-4s2 16-7 19-17-1-20-7 0-6 1-8z"></path>
    <path d="M244 86c16-18 44-20 58-4s2 36-19 41-39-4-43-17 -1-13 4-20z"></path>
    <path d="M254 94c10-12 30-14 39-3s1 25-13 28-27-3-30-13 0-9 4-12z"></path>
    <path d="M232 168h88"></path>
    <path d="M244 168l7-6 7 6M266 168l7-6 7 6M288 168l7-6 7 6"></path>
  </g>
  <g fill="currentColor" fill-opacity=".75" font-family="var(--font-mono)" font-size="9">
    <text x="112" y="74">L</text>
    <text x="270" y="106">H</text>
  </g>
  <g stroke="currentColor" stroke-opacity=".2" stroke-dasharray="3 5">
    <path d="M18 228h324"></path>
  </g>
</svg>`;

/* 页头纸带：6 条相位线（行首 5% 白脉冲）+ 扫描头 + 一段纸面。
   5% 取自 ham_web_wefax::SYNC_FRACTION；只画形态，不是当前解码结果。 */
S9.wfStrip = () => `<svg class="s9-wf-strip-svg" viewBox="0 0 300 116" fill="none" aria-hidden="true">
  <rect class="s9-wf-strip-paper" x=".5" y=".5" width="299" height="115" stroke="currentColor" stroke-opacity=".5"></rect>
  <g fill="currentColor">
    <g opacity=".82">
      <rect x="16" y="14" width="238" height="7"></rect>
      <rect x="16" y="30" width="238" height="7"></rect>
      <rect x="16" y="46" width="238" height="7"></rect>
      <rect x="16" y="62" width="238" height="7"></rect>
      <rect x="16" y="78" width="238" height="7"></rect>
    </g>
    <g class="s9-wf-strip-pulse">
      <rect x="16" y="14" width="11" height="7"></rect>
      <rect x="16" y="30" width="11" height="7"></rect>
      <rect x="16" y="46" width="11" height="7"></rect>
      <rect x="16" y="62" width="11" height="7"></rect>
      <rect x="16" y="78" width="11" height="7"></rect>
    </g>
  </g>
  <path d="M16 97c18-6 26 5 42-1s23-10 38-3 25 9 40 2 30-8 45-1 34 7 50 0" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-opacity=".7"></path>
  <path d="M16 104c20-4 30 4 46-1s27-7 42-1 28 6 44 1 32-5 48 0 30 2 42-1" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-opacity=".35"></path>
  <path d="M250 8v98" stroke="currentColor" stroke-opacity=".5" stroke-dasharray="2 4"></path>
  <path d="M246 8h8M250 8v6" stroke="currentColor" stroke-opacity=".85" stroke-width="1.4"></path>
  <g fill="currentColor" font-family="var(--font-mono)" font-size="8" letter-spacing=".06em">
    <text x="16" y="112" fill-opacity=".62">PHASING · 5%</text>
    <text x="292" y="16" text-anchor="end" fill-opacity=".62">SCAN</text>
  </g>
</svg>`;

/* 两项格式的形态图：真实传真 = 相位线 + 纸面；简化 = 正弦 / 幅度包络。 */
S9.wfGlyph = (kind) => {
  const base = '<svg class="s9-wf-glyph" viewBox="0 0 64 44" fill="none" aria-hidden="true">';
  if (kind === 'simplified') {
    return `${base}
      <path d="M6 22h52" stroke="currentColor" stroke-opacity=".2" stroke-dasharray="2 4"></path>
      <path d="M6 22c4-14 8-14 12 0s8 14 12 0 8-14 12 0 8 14 12 0 8-14 10 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"></path>
      <path d="M8 36h48" stroke="currentColor" stroke-opacity=".3"></path>
      <path d="M12 36v-4M20 36v-6M28 36v-3M36 36v-7M44 36v-4M52 36v-6" stroke="currentColor" stroke-opacity=".55"></path>
    </svg>`;
  }
  return `${base}
    <rect x="9" y="5" width="40" height="34" rx="1" stroke="currentColor" stroke-opacity=".55"></rect>
    <path d="M13 13h32M13 19h32M13 25h32M13 31h20" stroke="currentColor" stroke-opacity=".28"></path>
    <path d="M13 10h4M13 16h4M13 22h4M13 28h4" stroke="currentColor" stroke-width="1.6"></path>
    <path d="M55 11v26" stroke="currentColor" stroke-opacity=".4" stroke-dasharray="2 3"></path>
    <path d="M52 11h6M55 11v4" stroke="currentColor" stroke-opacity=".8" stroke-width="1.4"></path>
  </svg>`;
};

/* 拖放区的波形图标：与产品 FileDropZone 的 Waves 图标同义。 */
S9.wfDropIcon = () => `<svg class="s9-wf-drop-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M3 12c2.5-5 5-5 7.5 0s5 5 7.5 0"></path>
  <path d="M5.5 17c2-4 4-4 6 0s4 4 6 0"></path>
  <path d="M8 7c1.5-3 3-3 4.5 0s3 3 4.5 0"></path>
</svg>`;

S9.B.pg_wefax_decode = () => {
  const C = S9.WF_COUNT;
  const contract = S9.routeDataContract('/wefax-decode', 'toolCalc');

  const boardOf = (path) => {
    const hit = S9.pages.find((p) => p.route === path);
    return hit ? ` data-board="${hit.id}"` : '';
  };
  const pageLink = (path, text) => `<a href="#${path}" data-act="go"${boardOf(path)}>${text}</a>`;

  /* ---------- 页头：身份 + 收片条件 ---------- */
  const head = `<div class="s9-wf-head" ${S9.attrI(1)}>
    <div class="s9-wf-head-main">
      <span class="s9-wf-kicker s9-mono">TOOLS / WEFAX DECODE · HF WEATHER FAX</span>
      <div class="s9-wf-title-row">
        <h2 class="s9-h s9-wf-title">WEFAX 解码器</h2>
        <span class="s9-wf-title-en s9-mono">WEFAX CHART RECORDER</span>
        <span class="s9-wf-count s9-mono">
          <span>${C.formats} 种格式<i>·</i></span>
          <span>${C.lpm} 档行速率<i>·</i></span>
          <span>${C.ioc} 档 IOC<i>·</i></span>
          <span>${C.mods} 种解调</span>
        </span>
      </div>
      <p class="s9-wf-sub">上传短波气象传真录音（WAV），在浏览器里离线解码出灰度图（真实传真的调频副载波，自动找相位线、修斜率）</p>
      <p class="s9-wf-scope">本页只做「选格式 / 行速率 / IOC → 选 WAV → 读取 → 解码 → 读图」：没有播放、剪辑、下载、历史或服务端上传，结果只来自所选录音。设备与软件归 ${pageLink('/sdr', 'SDR')}，模式与频点归 ${pageLink('/modes', '数字模式')}，相邻解码器见 ${pageLink('/sstv-decode', 'SSTV')}、${pageLink('/apt-decoder', 'APT')}、${pageLink('/lrpt-decode', 'LRPT')}。页尾没有自测、相关主题或溯源行（路由未登记）。</p>
      <div class="s9-wf-index" aria-hidden="true">
        <span class="s9-wf-index-item"><span class="s9-wf-index-tag s9-mono">A</span><span class="s9-wf-index-name">真实传真 · 默认</span></span>
        <span class="s9-wf-index-item"><span class="s9-wf-index-tag s9-mono">B</span><span class="s9-wf-index-name">简化模型 · 仅合成录音</span></span>
        <span class="s9-wf-index-item"><span class="s9-wf-index-tag s9-mono">120</span><span class="s9-wf-index-name">LPM · IOC 576 最常见</span></span>
        <span class="s9-wf-index-item"><span class="s9-wf-index-tag s9-mono">${C.limit}</span><span class="s9-wf-index-name">单人录音 · 本机解码</span></span>
      </div>
    </div>
    <div class="s9-wf-head-side">
      <div class="s9-wf-head-tools">
        <div class="s9-wf-tags">${F.tag('LOCAL · 本机')}${F.tag('SIG · LAB', { tone: 'blue' })}</div>
        ${F.btn(`数字模式速查`, { variant: 'outline', small: true, noArrow: true, href: `#/knowledge`, act: 'go', board: 'knowledge' })}
      </div>
      <div class="s9-wf-rx" role="group" aria-label="收片条件示意：120 LPM、IOC 576、1500 与 2300 Hz、24 MiB 上限">
        <div class="s9-wf-rx-head">
          <span>收片条件 / RX</span>
          <span class="s9-mono">HF FAX</span>
        </div>
        <div class="s9-wf-rx-screen">${S9.wfStrip()}</div>
        <div class="s9-wf-rx-grid">
          <div><span>行速率</span><b class="s9-mono">120 LPM</b></div>
          <div><span>IOC</span><b class="s9-mono">576</b></div>
          <div><span>副载波</span><b class="s9-mono">1500 / 2300 Hz</b></div>
          <div><span>上限</span><b class="s9-mono">${C.limit}</b></div>
        </div>
        <div class="s9-wf-rx-legend">
          <span class="s9-wf-rx-lamp" aria-hidden="true"></span>
          <span>音频不上传</span>
          <span class="s9-mono">WORKER · 本机</span>
        </div>
      </div>
      ${F.note('纸带只画相位线、5% 同步脉冲与等压线的形态，不是解码结果；120 LPM 与 IOC 576 取自「最常见」提示。')}
    </div>
  </div>`;

  /* ---------- 01 参数台 ---------- */
  const formatCard = (item) => `<div class="s9-wf-format-card" role="listitem" data-on="${item.id === 'fax' ? '1' : '0'}">
    <span class="s9-wf-radio" data-on="${item.id === 'fax' ? '1' : '0'}" aria-hidden="true"></span>
    <span class="s9-wf-format-glyph" aria-hidden="true">${S9.wfGlyph(item.glyph)}</span>
    <div class="s9-wf-format-copy">
      <div class="s9-wf-format-head">
        <b>${escText(item.label)}</b>
        <span class="s9-wf-flag s9-mono">${escText(item.tag)}</span>
      </div>
      <p>${escText(item.note)}</p>
    </div>
  </div>`;

  const speedCell = (lpm) => `<div class="s9-wf-speed" role="listitem" data-on="${lpm === 120 ? '1' : '0'}">
    <b class="s9-mono">${lpm}</b>
    <span class="s9-mono">LPM</span>
    ${lpm === 120 ? '<i class="s9-wf-speed-def s9-mono">默认</i>' : ''}
  </div>`;

  const iocCell = (ioc) => `<div class="s9-wf-ioc" role="listitem" data-on="${ioc.def ? '1' : '0'}">
    <span class="s9-wf-k-inline">IOC</span>
    <b class="s9-mono">${ioc.code}</b>
    ${ioc.def ? '<i class="s9-wf-speed-def s9-mono">默认 · 最常见</i>' : ''}
  </div>`;

  const modRow = (mod) => `<div class="s9-wf-mod" role="listitem" data-on="${mod.id === 'auto' ? '1' : '0'}">
    <span class="s9-wf-radio" data-on="${mod.id === 'auto' ? '1' : '0'}" aria-hidden="true"></span>
    <div class="s9-wf-mod-copy">
      <b>${escText(mod.label)}</b>
      <span class="s9-wf-flag s9-mono">${escText(mod.tag)}</span>
    </div>
  </div>`;

  const setup = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="wf-setup-h">收片参数：两种格式、六档行速率、两档 IOC 与三种解调</h3>
    <div class="s9-wf-setup-body">
      <div class="s9-wf-format">
        <div class="s9-wf-k-row">
          <span class="s9-wf-k">格式</span>
          <span class="s9-wf-k-en s9-mono">FORMAT · ${C.formats} 选 1</span>
        </div>
        <div class="s9-wf-format-rack" role="list" aria-label="两种格式，真实传真为默认">
          ${S9.WF_FORMATS.map(formatCard).join('')}
        </div>
        <p class="s9-wf-hint">解真实电台的录音选第一项；第二项是本站最初自拟的简化口径，只用来解本站生成的合成录音。</p>
        <p class="s9-wf-note">产品仍是一个选择框；这里把两项摊开，默认与口径都写在卡上。</p>
        <div class="s9-wf-check">
          <div class="s9-wf-check-head s9-mono">录前核对 / BEFORE FEED</div>
          <div class="s9-wf-check-row">
            <span class="s9-mono" aria-hidden="true">01</span>
            <div><b>格式</b><p>真实电台录音 → 真实传真；本站合成录音 → 简化模型。</p></div>
          </div>
          <div class="s9-wf-check-row">
            <span class="s9-mono" aria-hidden="true">02</span>
            <div><b>行速率 / IOC</b><p>写在电台的广播时刻表上；最常见 120 LPM、IOC 576。</p></div>
          </div>
          <div class="s9-wf-check-row">
            <span class="s9-mono" aria-hidden="true">03</span>
            <div><b>边带</b><p>用 USB 接收；LSB 会让黑白倒过来。</p></div>
          </div>
          <p class="s9-wf-note">三行只是把上面的提示与录音边界收在一起，不是待办，不保存勾选。</p>
        </div>
      </div>
      <div class="s9-wf-params">
        <div class="s9-wf-branch" data-branch="fax">
          <div class="s9-wf-branch-head">
            <span class="s9-wf-branch-tag s9-mono">A</span>
            <b>真实传真 / FAX</b>
            <span class="s9-wf-flag s9-mono">DEFAULT</span>
            <span class="s9-wf-branch-meta s9-mono">调频 · IOC 576 / 288</span>
          </div>
          <div class="s9-wf-field">
            <div class="s9-wf-k-row">
              <span class="s9-wf-k">行速率（LPM）</span>
              <span class="s9-wf-k-en s9-mono">${C.lpm} 档</span>
            </div>
            <div class="s9-wf-speed-rack" role="list" aria-label="六档行速率，120 LPM 为默认">
              ${S9.WF_LPM.map(speedCell).join('')}
            </div>
          </div>
          <div class="s9-wf-field">
            <div class="s9-wf-k-row">
              <span class="s9-wf-k">合作指数（IOC）</span>
              <span class="s9-wf-k-en s9-mono">${C.ioc} 档</span>
            </div>
            <div class="s9-wf-ioc-rack" role="list" aria-label="两档合作指数，IOC 576 为默认">
              ${S9.WF_IOC.map(iocCell).join('')}
            </div>
          </div>
          <p class="s9-wf-hint">行速率与 IOC 写在电台的广播时刻表上，最常见的是 120 LPM、IOC 576。</p>
        </div>
        <div class="s9-wf-branch s9-wf-branch--b" data-branch="simplified">
          <div class="s9-wf-branch-head">
            <span class="s9-wf-branch-tag s9-mono">B</span>
            <b>简化模型 / SIMPLIFIED</b>
            <span class="s9-wf-branch-meta s9-mono">选中 B 时替换以上两项</span>
          </div>
          <div class="s9-wf-field">
            <div class="s9-wf-k-row">
              <span class="s9-wf-k">解调方式</span>
              <span class="s9-wf-k-en s9-mono">${C.mods} 选 1</span>
            </div>
            <div class="s9-wf-mod-rack" role="list" aria-label="三种解调方式，自动判断为默认">
              ${S9.WF_MODS.map(modRow).join('')}
            </div>
          </div>
          <p class="s9-wf-hint">自动判断不准时（比如噪声很大的录音）再手选。</p>
          <p class="s9-wf-note">分支快照：产品只显示当前格式的一组参数；这里并置是为了让评审同时看到两套口径。</p>
        </div>
      </div>
    </div>
    <div class="s9-wf-panel-foot">${F.note('格式、行速率、IOC 与解调选项逐字照录页面与工具词典；默认值是 真实传真 / 120 LPM / IOC 576 / 自动判断。本页不猜录音的参数，也不自动尝试多组 LPM。')}</div>
  `, { className: 's9-wf-setup', attrs: `aria-labelledby="wf-setup-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 参数台 / SETUP', `${C.formats} 种格式 · 传真 ${C.lpm} + ${C.ioc} · 简化 ${C.mods} 种解调`) })}`;

  /* ---------- 02 收件口 ---------- */
  const mini = (state, body) => `<div class="s9-wf-mini" data-kind="${state.key}">
    <div class="s9-wf-mini-head">
      <span class="s9-wf-mini-no s9-mono" aria-hidden="true">${S9.wfNo(S9.WF_STATES.indexOf(state))}</span>
      <span class="s9-wf-mini-name">${state.label} / ${state.en}</span>
    </div>
    <div class="s9-wf-mini-body">${body}</div>
    <p class="s9-wf-mini-note">${state.text}</p>
  </div>`;

  const reading = mini(S9.WF_STATES[1], `<div class="s9-wf-mini-line">
    <i class="s9-wf-spin" aria-hidden="true"></i>
    <span>正在读取文件…</span>
    <b class="s9-mono">0.0 s</b>
  </div>
  <div class="s9-wf-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const decoding = mini(S9.WF_STATES[2], `<div class="s9-wf-mini-line">
    <i class="s9-wf-spin" aria-hidden="true"></i>
    <span>正在后台解码，请稍候…</span>
    <b class="s9-mono">1.4 s</b>
  </div>
  <div class="s9-wf-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const error = mini(S9.WF_STATES[3], `${F.alert('文件过大（约 {} MB），上限 {} MB。请先降采样到 8–16 kHz 单声道。', { tone: 'error' })}
  <div class="s9-wf-mini-actions">${F.note('其余回执见 04；参数与拖放区随后回来。', { style: 'display: block' })}</div>`);

  const specRow = (k, v) => `<div class="s9-wf-spec-row">
    <span class="s9-wf-spec-k s9-mono">${k}</span>
    <span class="s9-wf-spec-v">${v}</span>
  </div>`;

  const intake = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="wf-intake-h">录音上传与读取、解码、错误状态</h3>
    <div class="s9-wf-intake-body">
      <div class="s9-wf-dropcol">
        <div class="s9-wf-drop">
          <span class="s9-wf-drop-mark">${S9.wfDropIcon()}</span>
          <span class="s9-wf-drop-title">选择一段 WEFAX 录音</span>
          <span class="s9-wf-drop-hint">点击选择或拖拽音频文件到此处</span>
          <span class="s9-wf-drop-meta s9-mono">WAV · 单文件 · ≤ ${C.limit}</span>
        </div>
        <div class="s9-wf-drop-tags">${F.tag('WAV')}${F.tag(`≤ ${C.limit}`)}${F.tag('本机解码', { tone: 'green' })}${F.tag('音频不上传', { tone: 'green' })}</div>
        <div class="s9-wf-spec">
          <div class="s9-wf-spec-head s9-mono">录音口径 / RECORDING</div>
          ${specRow('信号', '上传一段 WEFAX 录音：USB 接收的 1500 / 2300 Hz 调频副载波，选对行速率与 IOC 即可（电台的广播时刻表上有）。')}
          ${specRow('核对', '已用四段公开的真实录音核对过相位线、行周期与黑白电平，解出的气象图能读；但没有解码后的标准图可逐像素对照。')}
          ${specRow('边界', '起始音不参与触发，LSB 接收会让黑白倒过来，暂不支持彩色传真。')}
        </div>
        <p class="s9-wf-hint">解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。</p>
        <p class="s9-wf-note">三行按原句拆行，措辞未改；产品只接受 audio/wav / .wav，没有播放、剪辑、录音或批量上传。</p>
        <div class="s9-wf-chain" aria-hidden="true">
          <span class="s9-wf-chain-node"><b class="s9-mono">WAV</b><i>录音</i></span>
          <span class="s9-wf-chain-arrow">→</span>
          <span class="s9-wf-chain-node"><b class="s9-mono">WORKER</b><i>本机解码</i></span>
          <span class="s9-wf-chain-arrow">→</span>
          <span class="s9-wf-chain-node"><b class="s9-mono">GRAY</b><i>灰度图</i></span>
        </div>
      </div>
      <div class="s9-wf-minis">
        ${reading}
        ${decoding}
        ${error}
      </div>
    </div>
    <div class="s9-wf-panel-foot">${F.note('空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取和解码都显示已用时与取消；取消后回到空闲。')}</div>
  `, { className: 's9-wf-intake', attrs: `aria-labelledby="wf-intake-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 收件口 / INTAKE', '1 个拖放区 · 读取 / 解码 / 错误') })}`;

  /* ---------- 03 结果 ---------- */
  const usedLine = `<span>按真实传真格式解调：实测行速率 <b class="s9-mono">120.22</b> LPM，黑电平 <b class="s9-mono">1747</b> Hz、白电平 <b class="s9-mono">2051</b> Hz（<b>取自相位线</b>）。</span>`;

  const result = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="wf-result-h">解码结果：文件名、读数、相位线与灰度传真图</h3>
    ${F.sessionBar({
      prefix: 'wf',
      mark: S9.wfDropIcon(),
      label: '输入文件 / INPUT',
      labelMono: true,
      name: 'fax-120lpm.wav',
      meta: [
        { kind: 'dim', mono: true, text: '1810 × 1200' },
        { kind: 'flag', mono: true, text: '结果 · 示例样本' },
      ],
    })}
    <div class="s9-wf-result-body">
      <div class="s9-wf-chartcol">
        <div class="s9-wf-readout">
          <div class="s9-wf-readout-head s9-mono"><span>读数 / READOUT</span><span>FAX · PHASING</span></div>
          <div class="s9-wf-readout-row">${usedLine}</div>
          <div class="s9-wf-readout-row">检测到的相位线行数：<b class="s9-mono">35</b>，行首位置与行周期以它们为准。</div>
        </div>
        <div class="s9-wf-paper">
          <div class="s9-wf-paper-frame" role="img" aria-label="WEFAX 解码图像">
            ${S9.wfChart()}
            <span class="s9-wf-paper-stamp s9-mono">示例 · 非解码结果</span>
          </div>
          <div class="s9-wf-paper-caption">
            <span class="s9-mono">GRAY · 灰度图</span>
            <span>纸面尺寸与图像高度由解码结果决定；板内以 1810 × 1200 示例，短录音会得到很薄的纸条。</span>
          </div>
        </div>
        <div class="s9-wf-result-actions">${F.btn('解码其他文件', { variant: 'outline', small: true, noArrow: true })}</div>
      </div>
      <div class="s9-wf-align">
        <div class="s9-wf-align-head">
          <span class="s9-mono">结果 B · 无相位线 / ALIGN</span>
          <span class="s9-wf-flag s9-mono">只在 0 条相位线时出现</span>
        </div>
        <p class="s9-wf-align-copy">没有找到相位线：行首位置没有依据，图可能左右错开，可拖动下面的滑块转正。</p>
        <div class="s9-wf-align-k"><b>行首位置</b><span class="s9-mono">SHIFT · 0–99</span></div>
        <div class="s9-wf-slider" role="img" aria-label="行首位置滑块示意：当前 50%，范围 0 到 99">
          <div class="s9-wf-slider-track">
            <i class="s9-wf-slider-fill" style="width:50%"></i>
            <b class="s9-wf-slider-thumb" style="left:50%"></b>
          </div>
          <div class="s9-wf-slider-scale s9-mono"><span>0%</span><span>50%</span><span>99%</span></div>
        </div>
        <div class="s9-wf-tile" role="img" aria-label="WEFAX 解码图像并排两份的显示示意，第二份对读屏隐藏">
          <div class="s9-wf-tile-half">${S9.wfChart()}</div>
          <span class="s9-wf-tile-seam"></span>
          <div class="s9-wf-tile-half">${S9.wfChart()}</div>
        </div>
        <p class="s9-wf-align-copy s9-wf-align-copy--note">图并排两份，滑块只平移显示：50% → 内层 25%；不重新解码。第二份不带替代文字，读屏不会念两遍。</p>
        <div class="s9-wf-levels">
          <span class="s9-wf-levels-head s9-mono">电平来源 / LEVELS · 只显示实际采用的一种</span>
          ${S9.WF_LEVELS.map((lv) => `<span class="s9-wf-level" data-on="${lv.id === 'phasing' ? '1' : '0'}"><b>${escText(lv.label)}</b><i>${escText(lv.note)}</i></span>`).join('')}
        </div>
        <div class="s9-wf-simplified">
          <span class="s9-wf-levels-head s9-mono">简化模型结果 / SIMPLIFIED · 只出现其中一行</span>
          <p>已按调频副载波解调（黑 1500 Hz、白 +800 Hz，黑电平取自同步脉冲）。</p>
          <p>已按调幅视频解调（幅度 = 亮度）。</p>
          <p class="s9-wf-note">没有 LPM / IOC / 相位线读数；这两句取自 tools.json。</p>
        </div>
      </div>
    </div>
    <div class="s9-wf-panel-foot">${F.note('结果与无相位线分支在板上并置，产品每次只显示一种。文件名、尺寸与读数来自 Worker；板内的 fax-120lpm.wav、120.22 LPM、1747 / 2051 Hz 与 35 条相位线只是示意样本，不写入产品。没有下载 / 复制 / 分享 / 重新解码按钮；要改参数请「解码其他文件」。')}</div>
  `, { className: 's9-wf-result', attrs: `aria-labelledby="wf-result-h"`, rawBody: true, head: F.panelHead('03 结果 / RESULT', '结果态 · 替换输入区') })}`;

  /* ---------- 04 回执 ---------- */
  const receipt = (e, i) => F.receiptRow('wf', e, { index: i });

  const decodeError = (e, i) => F.receiptRow('wf', { ...e, no: '', modifier: 'decode', trigger: e.key }, { index: i });

  const sessionLine = (e, i) => F.receiptRow('wf', e, { index: i, session: true });

  const receipts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="wf-receipts-h">页面、解码器与会话的错误回执</h3>
    <div class="s9-wf-receipts-body">
      <div class="s9-wf-errs">
        <span class="s9-wf-receipts-k s9-mono">页面回执 / PAGE</span>
        ${S9.WF_PAGE_ERRORS.map(receipt).join('')}
      </div>
      <div class="s9-wf-errs s9-wf-errs--decode">
        <span class="s9-wf-receipts-k s9-mono">解码器回执 / DECODER</span>
        ${S9.WF_DECODE_ERRORS.map(decodeError).join('')}
      </div>
      <div class="s9-wf-sess">
        <span class="s9-wf-receipts-k s9-mono">会话级 / SESSION</span>
        ${S9.WF_SESSION_ERRORS.map(sessionLine).join('')}
      </div>
      <div class="s9-wf-receipts-local">${F.tag('Web Worker')}${F.tag('音频不上传', { tone: 'green' })}${F.tag(`${C.limit} 上限`)}${F.tag('300 s 超时')}</div>
    </div>
    <div class="s9-wf-panel-foot">${F.note('回执是设计板并置的参考，产品每次只显示当前错误的一条。页面回执逐字来自 tools.json；解码回执由 ham_web_wefax::Error::code() 映射；会话回执来自 DecodeSession 与 radio.json。文件过大在读取前拦截，其余共用同一个错误位；页面不提供重试按钮，重新选择文件即可。')}</div>
  `, { className: 's9-wf-receipts', attrs: `aria-labelledby="wf-receipts-h"`, rawBody: true, head: F.panelHead('04 回执 / RECEIPTS', `${C.pageErrors} 页面 · ${C.decodeErrors} 解码 · ${C.sessionErrors} 会话`) })}`;

  const deck = `<div class="s9-wf-deck" ${S9.attrI(4)}>${result}${receipts}</div>`;

  /* ---------- 05 页尾：路由外壳没有追加任何块 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-wf-after-body">
      <div class="s9-wf-after-cell">
        <span class="s9-wf-after-k s9-mono">自测</span>
        <b>${S9.WF_SHELL.quiz} · 未登记</b>
        <p>/wefax-decode 不在 topic_quiz::TOPIC_TOPS，路由外壳不追加自测。</p>
      </div>
      <div class="s9-wf-after-cell">
        <span class="s9-wf-after-k s9-mono">相关主题</span>
        <b>${S9.WF_SHELL.related} · 未登记</b>
        <p>/wefax-decode 不在 related::RELATED，路由外壳不追加相关主题。</p>
      </div>
      <div class="s9-wf-after-cell">
        <span class="s9-wf-after-k s9-mono">溯源行</span>
        <b>${S9.WF_SHELL.provenance} · 未挂载</b>
        <p>WefaxDecoderPage 没有挂 ProvenanceNote，页尾没有来源行。</p>
      </div>
    </div>
    <div class="s9-wf-panel-foot">${F.note('产品页在这里没有内容；本板不补题库、不画假链接。')}</div>
  `, { className: 's9-wf-after', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('05 页尾 / AFTER', '0 块 · 未登记外壳') })}`;

  /* ---------- 设计板专用：状态与空态 ---------- */
  const stateRows = S9.WF_STATES.map((s) => [F.mono(s.label), s.text, F.badge(s.tag, s.tag === '默认' ? 'accent' : '')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('未选文件不预置图；失败显示错误而不是空图；没有相位线时才出现滑块；取消是正常出口，不留下文件名、结果或错误。', { tone: 'info' })}
      <div class="s9-wf-table-wrap" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['状态', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('五态来自 DecodeSession 的真实分支；文件过大 / 超时 / 通用失败是页面回执，解码器与会话回执见 04。设计板并置快照，产品每次只显示一种。')}
    `, { className: 's9-wf-states', attrs: `data-wf-board-only="1"`, bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${C.states} 条 · 五态 + 两个结果分支 + 四种错误出口`) })}`;

  /* ---------- 设计板专用：版式状态 ---------- */
  const wire = (kind) => `<div class="s9-wf-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-wf-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-wf-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-wf-layouts">
      ${layoutCard('桌面', '', '≥ 1200px', '页头左文右 340px 收片条件；01 格式 380 / 参数 1fr；02 拖放 1.06fr / 三态 1fr；03 纸面 1.35fr / 对齐 1fr；04 三列；05 三格。', 'desktop')}
      ${layoutCard('平板', 'blue', '1024–1199px', '页头纵排；01 / 02 / 03 / 04 单列；03 纸面整宽、对齐条移到底部；05 三格收窄。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', 'LPM 3×2、IOC 2 列；三态单列；会话条换行；纸面整宽；滑块与电平来源纵排；05 单列。', 'mobile')}
      ${layoutCard('状态', 'gold', '5 种', '空闲 → 读取 → 解码 → 结果；错误是并列分支；无相位线与简化模型是结果分支。产品每次只显示一种。', 'states')}
    </div>
    <div class="s9-wf-layouts-foot">${F.note('本页没有筛选、排序、详情抽屉、历史、收藏、导出或复制；「状态」只有会话状态机、参数分支与版式重排。')}</div>
  `, { className: 's9-wf-layouts-panel', attrs: `data-wf-board-only="1"`, rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 5 种状态') })}`;

  /* ---------- 设计板专用：数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-wf-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 分组 / 签名；产品 PageSignature 为 Lab', 'crates/core/src/registry.rs · interaction.rs · S9.ROUTES', F.badge('已登记', 'accent')],
          [F.mono('上传入口'), `${C.upload} 个拖放区；accept .wav / audio/wav；上限 ${C.limit}；单文件`, 'FileDropZone + wefax_decoder_page.rs::MAX_BYTES', F.badge('本机读取')],
          [F.mono('格式'), `${C.formats} 项：真实传真（默认）/ 简化模型；后者只解合成录音`, 'wefax_decoder_page.rs · tools.json', F.badge('用户选择')],
          [F.mono('行速率'), `${C.lpm} 档：${S9.WF_LPM.join(' / ')} LPM；默认 120`, 'LPM_CHOICES · fax::LPM_CHOICES', F.badge('静态数据', 'accent')],
          [F.mono('合作指数'), `${C.ioc} 档：IOC 576（默认）/ 288`, 'Ioc::from_code', F.badge('静态数据', 'accent')],
          [F.mono('解调方式'), `${C.mods} 项：自动判断（默认）/ 调频副载波 / 调幅视频；只对简化模型有效`, 'wefax::decode_with · tools.json', F.badge('用户选择')],
          [F.mono('会话状态'), 'reading / processing / elapsed / cancel / reset；300 s 超时', 'DecodeSession（decode_session.rs）', F.badge('本地异步')],
          [F.mono('结果字段'), 'width / height / gray → PNG；format；lpm / phasingLines / blackHz / whiteHz / levels；modulation', 'wefax-worker::decode · parse_message', F.badge('随文件可得', 'accent')],
          [F.mono('结果读数'), '实测 LPM、黑白电平与来源；相位线条数；简化模型只显示解调方式', 'tools.wefax-used-* / levels-* / phasing-*', F.badge('Worker 结果', 'accent')],
          [F.mono('错误回执'), `${C.pageErrors} 页面 + ${C.decodeErrors} 解码 + ${C.sessionErrors} 会话；另有 canvas 出图失败`, 'tools.json · decode_session.rs · Error::code()', F.badge('界面词典', 'accent')],
          [F.mono('空态策略'), '未选文件不预置图；失败显示错误而不是空图；没有相位线时才出现滑块', '页面状态机', F.badge('必须保持')],
          [F.mono('页尾'), '自测 0 题 / 相关主题 0 条 / 溯源行 0 条', 'topic_quiz / related / ProvenanceNote 均未登记', F.badge('不适用')],
          [F.mono('多语言'), '页面文案经 t() / tf() 取界面词典（en / es）', 'data/i18n/*/tools.json · common.json · radio.json', F.badge('译文层')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；音频不出浏览器', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('派生层'), '格式卡、6 + 2 参数架、电平来源、纸面图、对齐条、三态快照', '设计板呈现 · 不改写 Worker 结果', F.badge('派生')],
          [F.mono('示例数据'), 'fax-120lpm.wav · 1810 × 1200 · 120.22 LPM · 1747 / 2051 Hz · 35 条相位线', '设计板示意样本 · 非业务读数', F.badge('示意样本')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('格式卡、参数架、电平来源、纸面图与对齐条都是版式层：核心提供的是格式 / LPM / IOC / 解调选项与 Worker 返回的图与读数；不新增自动识别 LPM、彩色传真、LSB 反转或站表。')}
    ${F.note('页尾自测 / 相关主题 / 溯源行未登记，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-wf-contract', attrs: `data-wf-board-only="1"`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 设计板专用：改版对照 ---------- */
  const changed = [
    ['页头', '标题 + 一行副标题，右侧一个「数字模式速查」按钮', '身份 + **收片条件卡** + 4 项计数 + 纸带示意 + 能力边界'],
    ['说明', '一张通栏说明卡，四句话混在一起', '**01 参数台** 与 **02 收件口** 分开；录音口径按「信号 / 核对 / 边界」拆行，本机两句话独立'],
    ['格式', '一个选择框，看不到第二项的口径', '**两张格式卡**：真实传真（DEFAULT）/ 简化模型（仅合成录音），标签与提示逐字'],
    ['行速率', '一个 320px 选择框，只看到 120 LPM', '**6 档速度架**：60 / 90 / 100 / 120 / 180 / 240，120 标默认'],
    ['IOC', '一个选择框', '**2 档 IOC 架**：576 标「默认 · 最常见」/ 288'],
    ['解调', '选中简化模型后才出现的一个选择框', '**3 行解调架**：自动判断（默认）/ 调频副载波 / 调幅视频；并标明是分支 B'],
    ['上传', '148px 虚线框 + 两行字', '**收件口**：波形图标、WAV / 单文件 / 24 MiB、本机与不上传标签、WAV → WORKER → GRAY 链路'],
    ['读取 / 解码', '一行 spinner + 已用时 + 取消', '**两张状态卡**并置：读取… / 后台解码…；都保留已用时与取消'],
    ['错误', '一条红色横条，只有当前错误', '**错误态卡** + **3 页面 / 5 解码 / 4 会话回执**，占位符不写死'],
    ['结果', '文件名 + 两行灰字 + 一张裸图 + 重置', '**会话条** + **读数块** + **纸面样本**（1810 × 1200 示例）+ 「解码其他文件」'],
    ['无相位线', '条件出现的一行提示 + 一个无刻度滑块', '**对齐条**：原句 + 0–99 刻度 + 50% 滑块 + 并排两份纸面 + 电平来源'],
    ['页尾', '没有内容，读者不知道是结束还是缺失', '**05 页尾**：自测 0 / 相关 0 / 溯源 0，三项都写明未登记'],
    ['手机', '说明卡 160px、参数卡 494px；表单与上传同列堆叠', '收片条件整宽、LPM 3×2、IOC 2 列、三态单列、纸面整宽；0 横向滚'],
    ['能力', '1 个上传口 + 3 个选择框 + 5 种状态', '**一条不多**：无播放 / 剪辑 / 下载 / 复制 / 历史 / 收藏 / 自动识别 / 服务端上传'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-wf-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-wefax-decoder-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-wf-changed', attrs: `data-wf-board-only="1"`, rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 14 条') })}`;

  /* ---------- 设计板专用：族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-wf-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 参数台 → 02 收件口（拖放 + 状态快照）→ 03 结果 / 对齐 → 04 回执 → 05 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.frame · F.panel · F.panelHead · F.tag · F.badge · F.alert · F.btn · F.table · F.note · F.iconSvg · 页内 SVG'],
          ['差异清单', `本页 = ${C.formats} 格式 + ${C.lpm} LPM + ${C.ioc} IOC + ${C.mods} 解调 + 1 个上传口 + ${C.states} 条状态 + ${C.allErrors} 种回执；无搜索、筛选、详情、导出、历史或本地存储。`],
          ['相邻页面', '/sstv-decode SSTV；/apt-decoder APT 云图；/lrpt-decode LRPT；/navtex-decode NAVTEX；/modes 数字模式。本页只解 WEFAX WAV。'],
          ['覆盖路由', '/wefax-decode · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-wf-family', attrs: `data-wf-board-only="1"`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-TL', 'tools 族 · 单文件解码') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-wf-page" data-route-board="pg_wefax_decode" data-sig="lab" data-data-source="${escText(contract.source)}" data-availability="${escText(contract.availability)}" data-api="0">
    ${head}
    ${setup}
    ${intake}
    ${deck}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
