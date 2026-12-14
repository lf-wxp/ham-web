/* S9 CONSOLE · s9/src/pages/pg_wspr_decode.js · WSPR 解码器（/wspr-decode）页面级板
   功能基线：crates/app/src/pages/wspr_decoder/{wspr_decoder_page,wspr_worker}.rs
   + crates/app/src/decode_session.rs（读取 / 解码 / 取消 / 300 s 超时 / 重置）
   + crates/app/src/decode_worker.rs（错误码本地化）
   + crates/app/src/ui/file_drop_zone.rs（单文件拖放）
   + crates/wspr-worker/src/lib.rs（baseHz 校验、parse_wav、decode_audio）
   + crates/wspr/src/{lib,encode,decode,audio}.rs（110.592 s / 162 符号 / 4-FSK /
     1.46484375 Hz 音调间隔 / 呼号 28 bit + 网格 15 bit + 功率 7 bit / 19 档功率）
   + public/decode-worker.js 与 public/wspr-worker/*
   + data/i18n/{zh,en,es}/{tools,common,radio}.json
   + 路由外壳：/wspr-decode 不在 topic_quiz::TOPIC_TOPS、related::RELATED；
     WsprDecoderPage 未挂 ProvenanceNote，页尾 0 块。
   版面：页头（单节抄收卡）→ 01 调谐（基准频率 + 四音调 + 解码条件）
        → 02 投递（拖放 + 读取 / 解码 / 错误三态）→ 03 抄收单（单条报文 + 三字段 + 功率档位）
        → 04 回执（9 类 13 条）→ 05 页尾 0 块 → 状态 / 版式 / 契约 / 改版 / 族级。

   示例报文 AA0NT EM18 20 取自 crates/wspr/src/audio.rs 的音频回环单测；
   文件名、1500.0 Hz 与「1 条」是设计板示意样本，不是产品预置数据。
   真实口径与差异见 docs/design/modern/s9-wspr-decoder-page-redesign.md。 */

/* 协议常量：lib.rs 的 162 符号 / 1.46484375 Hz / 110.592 s，
   encode.rs 的 28 + 15 + 7 bit 与 19 档功率；页面 MAX_BYTES = 32 MiB。 */
S9.WSPRD_SLOT = {
  seconds: 110.592,
  symbols: 162,
  toneSpacing: 1.46484375,
  tones: [1500, 1501.46, 1502.93, 1504.39],
  window: [1400, 1600],
  base: 1500,
  bits: { call: 28, grid: 15, power: 7 },
  levels: [0, 3, 7, 10, 13, 17, 20, 23, 27, 30, 33, 37, 40, 43, 47, 50, 53, 57, 60],
  limit: '32 MiB',
  timeout: '300 s',
};

/* 五态是产品的真实分支：空闲 / 读取 / 解码 / 错误 / 结果。 */
S9.WSPRD_STATES = [
  { key: 'idle', label: '空闲', en: 'IDLE', text: '未选文件；基准频率与拖放区可操作，无结果、无错误。' },
  { key: 'reading', label: '读取', en: 'READING', text: '正在读取文件…；显示已用时与取消，拖放区隐藏。' },
  { key: 'decoding', label: '解码', en: 'DECODING', text: '正在后台解码，请稍候…；显示已用时与取消，拖放区隐藏。' },
  { key: 'error', label: '错误', en: 'ERROR', text: '保留基准频率与输入区并给出原因；可重新选择文件。' },
  { key: 'result', label: '结果', en: 'RESULT', text: '替换上传区：文件名、基准频率、单条报文与三个字段、「解码其他文件」。' },
];

/* 解码条件四项：格式 / 时长 / 上限 / 采样率，全部来自页面与解码器实现。 */
S9.WSPRD_CONDITIONS = [
  { k: '格式', en: 'FORMAT', v: 'WAV 单文件；接受 .wav / audio/wav / audio/x-wav', src: 'FileDropZone accept' },
  { k: '时长', en: 'LENGTH', v: '至少 110.592 s（162 符号）；更短按「未识别出信号」处理', src: 'wspr/src/audio.rs' },
  { k: '上限', en: 'SIZE', v: '32 MiB；读取前拦截，不进入 Worker', src: 'wspr_decoder_page.rs · MAX_BYTES' },
  { k: '采样率', en: 'SAMPLE RATE', v: '不限；Worker 只校验 base < fs/2，不自动重采样', src: 'wspr-worker/src/lib.rs' },
];

/* 九类回执、十三条文案逐字来自 tools.json / radio.json / decode_session.rs；
   {} 是产品的占位符（过大时填 MB 与上限，非法频率填原值），设计板不写死。 */
S9.WSPRD_ERRORS = [
  {
    key: 'too-large',
    label: '文件过大',
    trigger: '读取前拦截',
    lines: [{ t: '文件过大（约 {} MB），上限 {} MB。请先降采样到 8–16 kHz 单声道。', src: 'tools.json' }],
  },
  {
    key: 'base-hz',
    label: '基准频率不合法',
    trigger: '读完后 / Worker',
    lines: [{ t: '基带频率越界（须在 0 与采样率的一半之间）：{}', src: 'tools.json' }],
  },
  {
    key: 'wav',
    label: 'WAV 不合格',
    trigger: 'WAV 解析（4 码）',
    lines: [
      { t: '不是有效的 WAV 文件', src: 'radio.json' },
      { t: '不支持的音频格式（仅支持 PCM / IEEE float WAV）', src: 'tools.json' },
      { t: '音频文件数据不完整', src: 'tools.json' },
      { t: '文件中没有可解码的音频数据', src: 'tools.json' },
    ],
  },
  {
    key: 'no-signal',
    label: '未识别出 WSPR',
    trigger: '解码后',
    lines: [{ t: '解码失败：未识别出有效的 WSPR 信号', src: 'tools.json' }],
  },
  {
    key: 'timeout',
    label: '解码超时',
    trigger: '会话 300 s',
    lines: [{ t: '解码超时：已终止（录音过长，或该模式下没有可解调的信号）', src: 'tools.json' }],
  },
  {
    key: 'failed',
    label: '解码失败',
    trigger: 'Worker 异常 / 协议错误',
    lines: [{ t: '解码失败，请确认是 WSPR 音频（WAV）且基准频率正确', src: 'tools.json' }],
  },
  {
    key: 'worker',
    label: '解码模块加载 / 运行失败',
    trigger: 'Worker 启动与运行',
    lines: [
      { t: '解码模块加载失败，请刷新页面后重试（若在开发环境，请确认已构建解码 Worker）', src: 'tools.json' },
      { t: '解码模块运行失败（{}），请重新选择文件重试', src: 'tools.json' },
    ],
  },
  {
    key: 'io',
    label: '读取 / 发送失败',
    trigger: '文件 IO / postMessage',
    lines: [{ t: '文件读取或发送失败（{}）', src: 'tools.json' }],
  },
  {
    key: 'no-worker',
    label: 'Worker 未创建',
    trigger: 'Worker 启动失败',
    lines: [{ t: '无法创建解码 Worker，请刷新页面重试', src: 'radio.json' }],
  },
];

/* 页尾外壳口径：三项都未登记。 */
S9.WSPRD_SHELL = { quiz: 0, related: 0, provenance: 0 };

S9.WSPRD_COUNT = {
  tones: S9.WSPRD_SLOT.tones.length,
  fields: 3,
  conditions: S9.WSPRD_CONDITIONS.length,
  states: S9.WSPRD_STATES.length,
  errors: S9.WSPRD_ERRORS.length,
  lines: S9.WSPRD_ERRORS.reduce((n, e) => n + e.lines.length, 0),
  levels: S9.WSPRD_SLOT.levels.length,
  limit: S9.WSPRD_SLOT.limit,
  seconds: '110.592 s',
  bits: S9.WSPRD_SLOT.bits.call + S9.WSPRD_SLOT.bits.grid + S9.WSPRD_SLOT.bits.power,
};

/* 示例报文：呼号 / 网格 / 功率与音频回环单测一致（AA0NT EM18 20）。 */
S9.WSPRD_SAMPLE = {
  file: 'wspr_20m_slot.wav',
  base: '1500.0',
  call: 'AA0NT',
  grid: 'EM18',
  power: 20,
  text: 'AA0NT EM18 20',
};

S9.wsprdNo = (i) => String(i + 1).padStart(2, '0');

/* 页头单节刻度：41 根刻线（每 4 个符号），三处主刻度写秒数；首尾秒数交给下方 cap，
   避免 1px 刻线上的文字贴着卡片边缘。只表示形态。 */
S9.wsprdTicks = () => Array.from({ length: 41 }, (_, i) => {
  const major = i % 10 === 0;
  const sec = (S9.WSPRD_SLOT.seconds * i / 40).toFixed(1);
  const label = major && i > 0 && i < 40 ? sec : '';
  return `<i class="s9-wsprd-tick" data-major="${major ? '1' : '0'}" style="--p:${(i / 40 * 100).toFixed(2)}%">
  <span class="s9-mono" aria-hidden="true">${label}</span>
</i>`;
}).join('');

/* 四音调梯：T0 为基准，其余逐级 +1.4648 Hz；四格亮起的数量只表达音调序号。 */
S9.wsprdToneRows = () => S9.WSPRD_SLOT.tones.map((f, i) => `<div class="s9-wsprd-trow" data-on="${i === 0 ? '1' : '0'}">
  <span class="s9-wsprd-trow-k s9-mono">T${i}</span>
  <span class="s9-wsprd-trow-f s9-mono">${f.toFixed(2)}</span>
  <span class="s9-wsprd-trow-bar" aria-hidden="true">${[0, 1, 2, 3].map((n) => `<i data-on="${n <= i ? '1' : '0'}"></i>`).join('')}</span>
</div>`).join('');

/* 音频窗口：200 Hz 轴，11 根 20 Hz 刻线；基准 1500 在正中，四音调只占 4.4 Hz。
   刻度不写字：秒数 / Hz 数写在下方 cap，避免 1px 刻线上叠一堆绝对定位文字。 */
S9.wsprdWindow = () => {
  const ticks = Array.from({ length: 11 }, (_, i) => `<i class="s9-wsprd-wtick" data-major="${i % 5 === 0 ? '1' : '0'}" style="--p:${i * 10}%"></i>`).join('');
  return `<div class="s9-wsprd-window" role="img" aria-label="音频窗口 1400 到 1600 Hz，基准 1500 Hz，四个音调只占 4.4 Hz">
    <div class="s9-wsprd-window-head"><span>音频窗口 / AUDIO WINDOW</span><span class="s9-mono">1400–1600 Hz</span></div>
    <div class="s9-wsprd-waxis">
      ${ticks}
      <span class="s9-wsprd-wbracket" style="--p:50%" aria-hidden="true"><i></i><b class="s9-mono">T0–T3 · 4.4 Hz</b></span>
      <span class="s9-wsprd-wcursor" style="--p:50%" aria-hidden="true"><i></i></span>
    </div>
    <div class="s9-wsprd-window-cap"><span class="s9-mono">1400</span><span>基准 1500 · 四音调 4.4 Hz</span><span class="s9-mono">1600</span></div>
  </div>`;
};

/* 放大后的四音调梳：1.46 Hz 间隔，T0 1500 → T3 1504.39；柱高只表达音调序号，不是幅度。 */
S9.wsprdComb = () => `<div class="s9-wsprd-comb" role="img" aria-label="四个音调间隔 1.4648 Hz：1500.00、1501.46、1502.93、1504.39 Hz；柱高只表达音调序号，不是幅度">
  ${S9.WSPRD_SLOT.tones.map((f, i) => `<div class="s9-wsprd-comb-col" data-on="${i === 0 ? '1' : '0'}">
    <span class="s9-wsprd-comb-up s9-mono" aria-hidden="true">${i === 0 ? '+0' : `+${(i * S9.WSPRD_SLOT.toneSpacing).toFixed(2)}`}</span>
    <i class="s9-wsprd-comb-bar" style="--h:${38 + i * 16}%" aria-hidden="true"></i>
    <span class="s9-wsprd-comb-k s9-mono">T${i}</span>
    <span class="s9-wsprd-comb-f s9-mono">${f.toFixed(2)}</span>
  </div>`).join('')}
  <span class="s9-wsprd-comb-cap s9-mono">+1.4648 Hz / 音调</span>
</div>`;

/* 功率梯：19 档 0–60 dBm，示例选中 20 dBm（第 7 档）。 */
S9.wsprdPower = () => {
  const sel = S9.WSPRD_SLOT.levels.indexOf(S9.WSPRD_SAMPLE.power);
  return `<div class="s9-wsprd-power">
    <div class="s9-wsprd-power-head"><span>功率档位 / POWER</span><span class="s9-mono">${S9.WSPRD_COUNT.levels} 档 · 0–60 dBm · 示例 20</span></div>
    <div class="s9-wsprd-power-scale" role="img" aria-label="19 档标准功率 0 到 60 dBm，示例选中 20 dBm">
      ${S9.WSPRD_SLOT.levels.map((v, i) => `<i data-on="${i === sel ? '1' : '0'}" style="--h:${(i + 1) / 19 * 100}%"><b class="s9-mono" aria-hidden="true">${i === sel ? v : ''}</b></i>`).join('')}
    </div>
    <div class="s9-wsprd-power-cap"><span class="s9-mono">0 dBm · 1 mW</span><span class="s9-mono">60 dBm</span></div>
    <p class="s9-wsprd-note">功率是发端在报文里声明的档位，不是接收电平，也不是 SNR；本页不计算信噪比。</p>
  </div>`;
};

/* 拖放区的波形图标：四根音调柱 + 一条节线，与产品 Waves 图标同义。 */
S9.wsprdDropIcon = () => `<svg class="s9-wsprd-drop-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M4 18V9 M8 18V6 M12 18V8 M16 18V11 M20 18V13"></path>
  <path d="M3 21h18"></path>
</svg>`;

/* 会话条左侧的节标：三根竖线 + 110.6 s，只表示「一节录音」的形态。 */
S9.wsprdSlotMark = () => `<span class="s9-wsprd-slotmark" aria-hidden="true">
  <i></i><i></i><i></i><b class="s9-mono">110.6 s</b>
</span>`;

S9.wsprdRefreshIcon = () => `<svg class="s9-wsprd-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M20 11a8 8 0 1 0-2.3 5.7 M20 4v7h-7"></path>
</svg>`;

S9.B.pg_wspr_decode = () => {
  const C = S9.WSPRD_COUNT;
  const S = S9.WSPRD_SAMPLE;
  const contract = S9.routeDataContract('/wspr-decode', 'toolCalc');

  /* ---------- 页头：身份 + 单节抄收卡 ---------- */
  const head = `<div class="s9-wsprd-head" ${S9.attrI(1)}>
    <div class="s9-wsprd-head-main">
      <span class="s9-wsprd-kicker s9-mono">TOOLS / DECODE · ONE-SLOT COPY</span>
      <div class="s9-wsprd-title-row">
        <h2 class="s9-h s9-wsprd-title">WSPR 解码器</h2>
        <span class="s9-wsprd-title-en s9-mono">WEAK-SIGNAL PROPAGATION REPORT</span>
        <span class="s9-wsprd-count s9-mono">
          <span>1 条消息<i>·</i></span>
          <span>${C.seconds} 节<i>·</i></span>
          <span>${C.tones} 音调<i>·</i></span>
          <span>${C.fields} 字段<i>·</i></span>
          <span>${C.limit} 上限</span>
        </span>
      </div>
      <p class="s9-wsprd-sub">上传一段 WSPR 录音，在浏览器里解出一节 110.592 秒的单条报文</p>
      <p class="s9-wsprd-scope">本页只做「填基准频率 → 选 WAV → 读取 → 解出 1 条消息 → 读呼号 / 网格 / 功率」：没有录音、播放、剪辑、下载音频、历史或服务端上传；结果只来自所选录音。页尾没有自测、相关主题或溯源行（路由未登记）。</p>
      <div class="s9-wsprd-facts" role="list" aria-label="WSPR 协议三项常量：4-FSK 调制、1.4648 Hz 音调间隔、50 bit 载荷">
        <div role="listitem">
          <span class="s9-mono">调制 / MOD</span>
          <b class="s9-mono">4-FSK</b>
          <i>连续相位</i>
        </div>
        <div role="listitem">
          <span class="s9-mono">音调间隔 / SPACING</span>
          <b class="s9-mono">1.4648 Hz</b>
          <i>162 符号</i>
        </div>
        <div role="listitem">
          <span class="s9-mono">载荷 / PAYLOAD</span>
          <b class="s9-mono">50 bit</b>
          <i>28 + 15 + 7</i>
        </div>
      </div>
      <p class="s9-wsprd-facts-note s9-mono">协议常量 · 不是本页读数</p>
    </div>
    <div class="s9-wsprd-head-side">
      <div class="s9-wsprd-head-tools">
        <div class="s9-wsprd-tags">${F.tag('LOCAL · 本机')}${F.tag('SIG · LAB', { tone: 'blue' })}</div>
        ${F.btn(`WSPR 速查`, { variant: 'outline', small: true, noArrow: true, href: `#/pg_wspr`, act: 'go', board: 'pg_wspr' })}
      </div>
      <div class="s9-wsprd-slot" role="img" aria-label="单节抄收示意：110.592 秒、162 个符号、4 个音调、1 条消息、3 个字段、32 MiB 上限，音频不上传">
        <div class="s9-wsprd-slot-head">
          <span>单节抄收 / ONE SLOT</span>
          <span class="s9-mono">110.592 s</span>
        </div>
        <div class="s9-wsprd-tape">
          <div class="s9-wsprd-tape-axis">${S9.wsprdTicks()}</div>
          <div class="s9-wsprd-tape-cap"><span class="s9-mono">0 s</span><span>162 符号 · 一节一条</span><span class="s9-mono">110.6 s</span></div>
        </div>
        <div class="s9-wsprd-tone-rows">${S9.wsprdToneRows()}</div>
        <div class="s9-wsprd-slot-grid">
          <div><span>消息</span><b class="s9-mono">1</b></div>
          <div><span>字段</span><b class="s9-mono">${C.fields}</b></div>
          <div><span>音调</span><b class="s9-mono">${C.tones}</b></div>
          <div><span>音频上传</span><b class="s9-mono">0</b></div>
        </div>
        <p class="s9-wsprd-slot-note">刻度只表示「110.592 秒 = 一条报文」的形态，不是实时时钟；音调间隔 1.4648 Hz 来自协议，不表示信号频率。</p>
      </div>
    </div>
  </div>`;

  /* ---------- 01 调谐：基准频率 + 音频窗口 + 四音调 + 解码条件 ---------- */
  const tune = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="wsprd-tune-h">基准频率与解码条件：默认 1500 Hz，信号位于 1400–1600 Hz 音频窗口，录音须为 WAV、至少 110.592 秒、不超过 32 MiB</h3>
    <div class="s9-wsprd-tune-body">
      <div class="s9-wsprd-base">
        <div class="s9-wsprd-k-row">
          <span class="s9-wsprd-k">基准频率</span>
          <span class="s9-wsprd-k-en s9-mono">BASE FREQUENCY · Hz</span>
        </div>
        <div class="s9-wsprd-base-field">
          ${F.field({
            id: 'wsprd-base',
            label: '基准频率（Hz，默认 1500）',
            control: F.inputAddon({
              id: 'wsprd-base',
              value: '1500',
              addon: 'Hz',
              inputMode: 'decimal',
              ariaLabel: '基准频率，单位赫兹，默认 1500',
            }),
            hint: 'WSPR 信号位于 1400–1600 Hz 音频窗口，通常取电台拨号频率对应的音频 1500 Hz。',
          })}
        </div>
        ${S9.wsprdWindow()}
        ${S9.wsprdComb()}
        <p class="s9-wsprd-hint">基准频率是四个音调里最低的一个（T0），不是拨号频率；它是解调后音频的起点。</p>
        <p class="s9-wsprd-note">产品仍是一个 320×40px 的十进制输入框（默认 1500，无步进器）；这里把窗口与四音调摊开，不新增自动检测。</p>
      </div>
      <div class="s9-wsprd-cond">
        <div class="s9-wsprd-k-row">
          <span class="s9-wsprd-k">解码条件</span>
          <span class="s9-wsprd-k-en s9-mono">RECORDING · ${C.conditions} 项</span>
        </div>
        <div class="s9-wsprd-cond-rows" role="list" aria-label="解码条件四项">
          ${S9.WSPRD_CONDITIONS.map((c, i) => `<div class="s9-wsprd-cond-row" role="listitem">
            <span class="s9-wsprd-cond-no s9-mono" aria-hidden="true">${S9.wsprdNo(i)}</span>
            <div class="s9-wsprd-cond-main">
              <div class="s9-wsprd-cond-head"><b>${c.k}</b><span class="s9-mono">${c.en}</span></div>
              <p>${c.v}</p>
            </div>
            <span class="s9-wsprd-cond-src s9-mono">${c.src}</span>
          </div>`).join('')}
        </div>
        <p class="s9-wsprd-hint">四项共同决定能不能解出报文；本页不猜基准频率，也不重采样。</p>
        <p class="s9-wsprd-note">时长不足不会单独报「音频太短」，而是与「不是 WSPR」合并成同一条「未识别出 WSPR 信号」。</p>
        <div class="s9-wsprd-fixed-row">
          <span>${F.tag('本机 Web Worker', { tone: 'green' })}${F.tag('音频不上传', { tone: 'green' })}${F.tag(`${S9.WSPRD_SLOT.timeout} 超时`, { tone: 'blue' })}</span>
        </div>
        <div class="s9-wsprd-lock">
          <span class="s9-wsprd-lock-k s9-mono">FIXED</span>
          <div><b>默认</b><span>1500 Hz，输入框原文</span></div>
          <div><b>窗口</b><span>1400–1600 Hz 音频</span></div>
          <div><b>上限</b><span>32 MiB，读取前拦截</span></div>
        </div>
      </div>
    </div>
    <div class="s9-wsprd-panel-foot">${F.note('基准频率输入为空、0 或负数会在发给 Worker 前拦下；大于等于采样率一半由 Worker 拒绝。1400–1600 Hz 与默认 1500 来自页面提示文案，不是解码器硬限制。')}</div>
  `, { className: 's9-wsprd-tune', attrs: `aria-labelledby="wsprd-tune-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 调谐 / TUNE', `基准频率 1 个输入 · 窗口 1400–1600 Hz · 条件 ${C.conditions} 项`) })}`;

  /* ---------- 02 投递：拖放区 + 读取 / 解码 / 错误三态 ---------- */
  const mini = (state, body) => `<div class="s9-wsprd-mini" data-kind="${state.key}">
    <div class="s9-wsprd-mini-head">
      <span class="s9-wsprd-mini-no s9-mono" aria-hidden="true">${S9.wsprdNo(S9.WSPRD_STATES.indexOf(state))}</span>
      <span class="s9-wsprd-mini-name">${state.label} / ${state.en}</span>
    </div>
    <div class="s9-wsprd-mini-body">${body}</div>
    <p class="s9-wsprd-mini-note">${state.text}</p>
  </div>`;

  const reading = mini(S9.WSPRD_STATES[1], `<div class="s9-wsprd-line">
    <i class="s9-wsprd-spin" aria-hidden="true"></i>
    <span>正在读取文件…</span>
    <b class="s9-mono">0.0 s</b>
  </div>
  <div class="s9-wsprd-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const decoding = mini(S9.WSPRD_STATES[2], `<div class="s9-wsprd-line">
    <i class="s9-wsprd-spin" aria-hidden="true"></i>
    <span>正在后台解码，请稍候…</span>
    <b class="s9-mono">4.2 s</b>
  </div>
  <div class="s9-wsprd-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const error = mini(S9.WSPRD_STATES[3], `${F.alert('文件过大（约 {} MB），上限 {} MB。请先降采样到 8–16 kHz 单声道。', { tone: 'error' })}
  <div class="s9-wsprd-mini-actions">${F.note('其余八类回执见 04。', { style: 'display: block' })}</div>`);

  const intake = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="wsprd-intake-h">录音上传与读取、解码、错误状态</h3>
    <div class="s9-wsprd-intake-body">
      <div class="s9-wsprd-dropcol">
        <div class="s9-wsprd-drop">
          <span class="s9-wsprd-drop-mark">${S9.wsprdDropIcon()}</span>
          <span class="s9-wsprd-drop-title">选择 WSPR 录音（WAV）</span>
          <span class="s9-wsprd-drop-hint">点击选择或拖拽音频文件到此处</span>
          <span class="s9-wsprd-drop-meta s9-mono">WAV · 单文件 · ≤ ${C.limit}</span>
        </div>
        <div class="s9-wsprd-drop-tags">${F.tag('WAV')}${F.tag('单文件')}${F.tag(`≤ ${C.limit}`)}${F.tag('本机解码', { tone: 'green' })}</div>
        <p class="s9-wsprd-intake-copy">上传一段 WSPR 弱信号传播报告录音（WAV），在浏览器本地解调并解码出呼号 / 网格 / 功率。</p>
        <p class="s9-wsprd-intake-copy">解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。</p>
        <p class="s9-wsprd-note">产品接受 .wav / audio/wav / audio/x-wav；解码器只认 WAV。没有播放、剪辑、录音或批量上传。</p>
        <div class="s9-wsprd-chain" aria-hidden="true">
          <span class="s9-wsprd-chain-node"><b class="s9-mono">WAV</b><i>录音</i></span>
          <span class="s9-wsprd-chain-arrow">→</span>
          <span class="s9-wsprd-chain-node"><b class="s9-mono">WORKER</b><i>本机解码</i></span>
          <span class="s9-wsprd-chain-arrow">→</span>
          <span class="s9-wsprd-chain-node"><b class="s9-mono">162</b><i>符号</i></span>
          <span class="s9-wsprd-chain-arrow">→</span>
          <span class="s9-wsprd-chain-node"><b class="s9-mono">1</b><i>条消息</i></span>
        </div>
      </div>
      <div class="s9-wsprd-minis">
        ${reading}
        ${decoding}
        ${error}
      </div>
    </div>
    <div class="s9-wsprd-panel-foot">${F.note('空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取和解码都显示已用时与取消，取消后回到空闲。')}</div>
  `, { className: 's9-wsprd-intake', attrs: `aria-labelledby="wsprd-intake-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 投递 / INTAKE', '空闲 · 读取 · 解码 · 错误') })}`;

  /* ---------- 03 抄收单：单条报文 + 三字段 + 功率档位 ---------- */
  const fieldRow = (no, k, en, val, bits, copy) => `<div class="s9-wsprd-field" role="listitem">
    <span class="s9-wsprd-field-no s9-mono" aria-hidden="true">${no}</span>
    <div class="s9-wsprd-field-main">
      <div class="s9-wsprd-field-head"><b>${k}</b><span class="s9-mono">/ ${en}</span><span class="s9-wsprd-field-bits s9-mono">${bits}</span></div>
      <span class="s9-wsprd-field-val s9-mono">${val}</span>
      <p>${copy}</p>
    </div>
  </div>`;

  const result = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="wsprd-result-h">解码结果：文件名、基准频率、单条报文、呼号 / 网格 / 功率三个字段与功率档位</h3>
    ${F.sessionBar({
      prefix: 'wsprd',
      rawMark: true,
      mark: S9.wsprdSlotMark(),
      label: '输入文件 / INPUT',
      name: S.file,
      meta: [
        { kind: 'chip', mono: true, html: `${S.base} Hz`, attrs: 'data-on="1"' },
        { kind: 'chip', mono: true, text: '1 条' },
      ],
      action: F.btn(`${S9.wsprdRefreshIcon()}解码其他文件`, { variant: 'outline', small: true, noArrow: true }),
    })}
    <div class="s9-wsprd-result-body">
      <div class="s9-wsprd-slip">
        <div class="s9-wsprd-slip-head"><span>报文 / MESSAGE</span><span class="s9-mono">1 条 · 单节</span></div>
        <div class="s9-wsprd-slip-screen"><span class="s9-mono">${escText(S.text)}</span></div>
        <p class="s9-wsprd-meta s9-mono">${S.file} · ${S.base} Hz · 解出 1 条消息</p>
        <p class="s9-wsprd-slip-note">报文就是 Worker 返回的 text：呼号 + 网格 + 功率，空格分隔。</p>
      </div>
      <div class="s9-wsprd-fields" role="list" aria-label="抄收字段三项">
        ${fieldRow('01', '呼号', 'CALLSIGN', S.call, `${S9.WSPRD_SLOT.bits.call} bit`, '最多 6 字符；报文第一个空格前的部分。')}
        ${fieldRow('02', '网格', 'LOCATOR', S.grid, `${S9.WSPRD_SLOT.bits.grid} bit`, '4 字符网格；与功率合占 22 bit。')}
        ${fieldRow('03', '功率', 'POWER', `${S.power} dBm`, `${S9.WSPRD_SLOT.bits.power} bit`, '发端声明的档位；不是接收电平。')}
      </div>
    </div>
    ${S9.wsprdPower()}
    <div class="s9-wsprd-void">
      <div class="s9-wsprd-void-head">
        <span class="s9-wsprd-void-k s9-mono">NO SIGNAL / 无结果</span>
        <span class="s9-wsprd-sample s9-mono">错误分支 · 不是空清单</span>
      </div>
      <p>解码失败：未识别出有效的 WSPR 信号</p>
      <p class="s9-wsprd-note">录音不足 110.6 s、不是 WSPR，或基准频率与信号不一致时都落到这一条；产品显示错误而不是空结果。</p>
    </div>
    <div class="s9-wsprd-panel-foot">${F.note('文件名、基准频率、报文与三个字段都来自页面状态与 Worker；示例报文 AA0NT EM18 20 取自 crates/wspr 的音频回环单测，文件名是示意。单条结果没有清单、排序、筛选、复制或导出；「解码其他文件」是产品既有重置。')}</div>
  `, { className: 's9-wsprd-result', attrs: `aria-labelledby="wsprd-result-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 抄收单 / COPY', '结果态 · 一节一条 · 替换上传区') })}`;

  /* ---------- 04 回执：九类十三条 ---------- */
  const receipt = (e, i) => F.receiptRow('wsprd', e, { index: i });

  const receipts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="wsprd-receipts-h">九类错误回执</h3>
    <div class="s9-wsprd-receipts-body">
      <div class="s9-wsprd-errors">${S9.WSPRD_ERRORS.map(receipt).join('')}</div>
      <div class="s9-wsprd-local">${F.tag('Web Worker')}${F.tag('音频不上传', { tone: 'green' })}${F.tag(`${C.limit} 上限`)}${F.tag('300 s 超时', { tone: 'blue' })}</div>
    </div>
    <div class="s9-wsprd-panel-foot">${F.note('错误文案逐字来自界面词典与会话实现；文件过大在读取前拦截，基准频率与 WAV 解析在 Worker 回信，超时与失败来自会话。页面不提供重试按钮，重新选择文件即可。')}</div>
  `, { className: 's9-wsprd-receipts', attrs: `aria-labelledby="wsprd-receipts-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('04 回执 / RECEIPTS', `${C.errors} 类 · ${C.lines} 条 · 逐字照录`) })}`;

  /* ---------- 05 页尾：路由外壳没有追加任何块 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-wsprd-after-body">
      <div class="s9-wsprd-after-cell">
        <span class="s9-mono">自测</span>
        <b>${S9.WSPRD_SHELL.quiz} · 未登记</b>
        <p>/wspr-decode 不在 topic_quiz::TOPIC_TOPS，路由外壳不追加自测。</p>
      </div>
      <div class="s9-wsprd-after-cell">
        <span class="s9-mono">相关主题</span>
        <b>${S9.WSPRD_SHELL.related} · 未登记</b>
        <p>/wspr-decode 不在 related::RELATED，路由外壳不追加相关主题。</p>
      </div>
      <div class="s9-wsprd-after-cell">
        <span class="s9-mono">溯源行</span>
        <b>${S9.WSPRD_SHELL.provenance} · 未挂载</b>
        <p>WsprDecoderPage 没有挂 ProvenanceNote，页尾没有来源行。</p>
      </div>
    </div>
    <div class="s9-wsprd-panel-foot">${F.note('产品页在这里没有内容；本板不补题库、不画假链接。')}</div>
  `, { className: 's9-wsprd-after', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('05 页尾 / AFTER', '0 块 · 未登记外壳') })}`;

  /* ---------- 设计板专用：状态与空态 ---------- */
  const states = [
    ['空闲', '基准频率与拖放区可操作；无结果、无错误', '默认'],
    ['读取', '「正在读取文件…」+ 已用时 + 取消；拖放区隐藏', '子阶段'],
    ['解码', '「正在后台解码，请稍候…」+ 已用时 + 取消；拖放区隐藏', '子阶段'],
    ['结果', '文件名 + 基准频率 + 1 条报文 + 三字段 +「解码其他文件」', '替换上传区'],
    ['取消', '回到空闲；清空文件名 / 结果 / 错误', '操作'],
    ['文件过大', '读取前拦截；不读文件；基准频率与输入区保留', '页面回执'],
    ['基准频率为空 / 非正数', '读完后拦下；不发给 Worker', '页面回执'],
    ['基准频率 ≥ fs/2', 'Worker 拒绝并回「基带频率越界」', '解码器回执'],
    ['WAV 不合格', 'not-wav / 格式 / 数据不完整 / 无音频 四码之一', '解码器回执'],
    ['未识别出 WSPR', '录音不足 110.6 s、不是 WSPR 或基准频率不符；显示错误而不是空清单', '结果分支'],
    ['超时', '300 s 后终止 Worker；基准频率与输入区保留', '会话回执'],
    ['通用失败', '协议错误 / Worker 异常兜底', '会话回执'],
    ['读取 / 发送失败', '文件 IO / postMessage 失败', '会话回执'],
    ['Worker 未创建', '无法创建 Worker；刷新页面重试', '会话回执'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n === '默认' ? 'accent' : '')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('未选文件不预置报文；没有「成功但 0 条」的空态，未识别出信号按错误显示；失败显示错误而不是空抄收单。', { tone: 'info' })}
      <div class="s9-wsprd-table-wrap" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('五态来自 DecodeSession 的真实分支；其余是错误与结果分支。设计板并置快照，产品每次只显示一种。')}
    `, { className: 's9-wsprd-states', attrs: `data-wsprd-board-only="1"`, bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 会话 / 错误 / 结果分支`) })}`;

  /* ---------- 设计板专用：版式状态 ---------- */
  const wire = (kind) => `<div class="s9-wsprd-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-wsprd-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-wsprd-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-wsprd-layouts">
      ${layoutCard('桌面', '', '≥ 1200px', '页头左文右 340px 单节卡；01 基准频率 1.08fr / 条件 .92fr；02 拖放区 1.08fr / 三态 1fr；03 报文屏 1.25fr / 三字段 1fr，功率梯整宽；04 回执 3 列；05 三格。', 'desktop')}
      ${layoutCard('平板', 'blue', '1024–1199px', '页头纵排，单节卡整宽；01 / 02 单列；03 报文屏与字段单列，功率梯整宽；04 回执 2 列；05 三格收窄。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '单节卡整宽；四音调梳与窗口轴换行；拖放区单列；报文屏字号收敛；回执与页尾单列；0 横向滚。', 'mobile')}
      ${layoutCard('状态', 'gold', '14 条', '空闲 → 读取 → 解码 → 结果；取消回到空闲；错误 / 未识别 / 超时 / Worker 是并列分支。产品每次只显示一种。', 'states')}
    </div>
    <div class="s9-wsprd-layouts-foot">${F.note('本页没有搜索、筛选、排序、详情抽屉、历史、收藏、复制或导出；「状态」只有会话状态机与版式重排。')}</div>
  `, { className: 's9-wsprd-layouts-panel', attrs: `data-wsprd-board-only="1"`, rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 5 态 + 错误分支') })}`;

  /* ---------- 设计板专用：数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-wsprd-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 分组 / 签名；产品 PageSignature 为 Lab', 'crates/core/src/registry.rs · interaction.rs · S9.ROUTES', F.badge('已登记', 'accent')],
          [F.mono('页头入口'), '1 个「WSPR 速查」链接 → /wspr', 'wspr_decoder_page.rs · PageHeader actions', F.badge('已登记', 'accent')],
          [F.mono('基准频率'), '1 个十进制输入；默认 1500 Hz；作为 params.baseHz 发给 Worker', 'wspr_decoder_page.rs · wspr-worker/src/lib.rs', F.badge('静态默认', 'accent')],
          [F.mono('上传入口'), '1 个拖放区；accept .wav,audio/wav,audio/x-wav,audio/*；上限 32 MiB', 'FileDropZone + wspr_decoder_page.rs::MAX_BYTES', F.badge('本机读取')],
          [F.mono('会话状态'), 'reading / processing / elapsed / error / file_name / result；cancel / reset', 'DecodeSession（decode_session.rs）', F.badge('本地异步')],
          [F.mono('协议形态'), '110.592 s · 162 符号 · 4-FSK · 1.46484375 Hz 音调间隔', 'crates/wspr/src/lib.rs', F.badge('解码器', 'accent')],
          [F.mono('消息字段'), 'callsign / locator / power / text；单条结果，不是清单', 'wspr_worker.rs::parse_message · decode.rs', F.badge('随文件可得', 'accent')],
          [F.mono('位宽'), '呼号 28 bit + 网格 15 bit + 功率 7 bit = 50 bit 载荷', 'crates/wspr/src/lib.rs · encode.rs', F.badge('静态协议', 'accent')],
          [F.mono('功率档位'), '19 档标准值 0–60 dBm；报文里的发端声明值', 'encode.rs::POWER_LEVELS', F.badge('静态表', 'accent')],
          [F.mono('时长门槛'), '样本数 < 162 × 每符号样本数时直接返回无信号', 'crates/wspr/src/audio.rs::decode_audio', F.badge('解码器', 'accent')],
          [F.mono('基准频率校验'), '发给 Worker 前：有限且 > 0；Worker：< 采样率一半', 'wspr_decoder_page.rs · wspr-worker/src/lib.rs', F.badge('两层校验', 'accent')],
          [F.mono('超时'), `${S9.WSPRD_SLOT.timeout} 后终止 Worker 并回文案`, 'decode_worker.rs::DECODE_TIMEOUT_SECS', F.badge('会话')],
          [F.mono('错误回执'), `${C.errors} 类 ${C.lines} 条：过大 / 频率 / WAV 4 码 / 无信号 / 超时 / 失败 / Worker / IO / 未创建`, 'data/i18n/{zh,en,es}/{tools,radio}.json', F.badge('界面词典', 'accent')],
          [F.mono('结果策略'), '成功恒为 1 条；没有成功空态；未识别出信号按错误显示', '页面状态机', F.badge('必须保持')],
          [F.mono('页尾'), '自测 0 题 / 相关主题 0 条 / 溯源行 0 条', 'topic_quiz / related / ProvenanceNote 均未登记', F.badge('不适用')],
          [F.mono('多语言'), '标题 / 副标题 / 说明 / 错误 / 结果行经 t() / tf() 取词典', 'data/i18n/*/{tools,common,radio}.json', F.badge('译文层')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发业务请求；音频不出浏览器', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('派生层'), '单节刻度、四音调梳、窗口轴、功率梯、三字段卡、五态快照与回执卡', '设计板呈现 · 不改写 Worker 结果', F.badge('派生')],
          [F.mono('示例数据'), 'AA0NT EM18 20 + wspr_20m_slot.wav + 1500.0 Hz', '音频回环单测报文 + 示意文件名 · 非业务读数', F.badge('示意样本')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('单节刻度按 162 符号 / 110.592 s 等距分段，只表示形态；四音调梳与功率梯来自协议常量，不改写 Worker 返回的 callsign / locator / power / text。')}
    ${F.note('页尾自测 / 相关主题 / 溯源行未登记，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-wsprd-contract', attrs: `data-wsprd-board-only="1"`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 设计板专用：改版对照 ---------- */
  const changed = [
    ['页头', '标题 + 一行副标题，右侧一个「WSPR 速查」按钮', '身份 + **单节抄收卡**（110.592 s / 162 符号 / 4 音调 / 1 条 / 32 MiB）+ 5 项计数 + 边界'],
    ['说明', '一张通栏说明卡，四句话混在一起', '**01 调谐**的提示与 **02 投递**的本机说明；四句话拆到对应位置'],
    ['基准频率', '一个 320×40px 输入框 + 一行灰字', '**调谐台**：输入框 + 1400–1600 Hz 窗口轴 + 四音调梳 + 固定项；默认值照录'],
    ['采样率', '不写；只在过大文案里提「降采样」', '**条件表第 4 项**：不限；Worker 只校验 base < fs/2，不自动重采样'],
    ['时长', '不写', '**条件表第 2 项**：至少 110.592 s；不足与「不是 WSPR」合并成未识别'],
    ['上传', '148px 虚线框 + 三行字', '**收件口**：四音调图标、WAV / 单文件 / 32 MiB / 本机解码标签、原文说明、四节点链路'],
    ['读取 / 解码', '一行 spinner + 已用时 + 取消', '**两张状态卡**并置：读取… / 后台解码…；都保留已用时与取消'],
    ['错误', '一条红色横条，只有当前错误', '**错误态卡** + **9 类 13 条回执**（过大 / 频率 / WAV 4 码 / 无信号 / 超时 / 失败 / Worker / IO / 未创建），占位符不写死'],
    ['结果', '3xl 报文 + 三个 inline 徽标 + 重置', '**抄收单**：会话条 + 报文屏 + 三字段卡 + 功率梯 + 无信号分支'],
    ['报文', '一行大字，没有出处', '**屏内报文** + 「就是 Worker 返回的 text」说明；单节一条，不分组'],
    ['功率', '「功率：{} dBm」挤在徽标里', '**独立字段卡** + 19 档标准梯；明确写「不是接收电平，也不是 SNR」'],
    ['无结果', '红色「解码失败」+ 原因', '**NO SIGNAL 块**：逐字引原文；写明不足 110.6 s / 不是 WSPR / 频率不符都落到这条'],
    ['页尾', '没有内容，读者不知道是结束还是缺失', '**05 页尾**：自测 0 / 相关 0 / 溯源 0，三项都写明未登记'],
    ['手机', '文档 844px；说明 88px、配置 316px；拖放区 324×148', '单节卡整宽、窗口 / 音调梳换行、报文屏收敛、回执单列；0 横向滚'],
    ['能力', '1 个上传口 + 1 个频率输入 + 5 种状态 + 1 条结果', '**一条不多**：无播放 / 剪辑 / 下载音频 / 复制 / 导出 / 历史 / 收藏 / 自动检测 / 服务端上传'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-wsprd-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页实测与逐项对照见 docs/design/modern/s9-wspr-decoder-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-wsprd-changed', attrs: `data-wsprd-board-only="1"`, rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 15 条') })}`;

  /* ---------- 设计板专用：族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-wsprd-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 参数（基准频率）→ 02 投递（拖放 + 状态快照）→ 03 结果 / 回执 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.frame · F.panel · F.panelHead · F.field · F.inputAddon · F.tag · F.badge · F.alert · F.btn · F.table · F.note'],
          ['差异清单', `本页 = 1 个基准频率 + 1 个上传口 + 1 条消息（呼号 / 网格 / 功率）+ 110.592 s 单节 + 4 音调 + 19 档功率 + ${C.states} 种状态 + ${C.errors} 类回执；无搜索、筛选、详情、导出、历史或本地存储。`],
          ['相邻页面', '/wspr WSPR 原理与使用；/ft8-decode FT8 / FT4 时隙清单；/mfsk-decode MFSK；/signal-id 信号听辨；/modes 数字模式。本页只解 WSPR WAV，出 1 条消息。'],
          ['覆盖路由', '/wspr-decode · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-wsprd-family', attrs: `data-wsprd-board-only="1"`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-DEC', 'tools 族 · 单文件解码 · 单条结果') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-wsprd-page" data-route-board="pg_wspr_decode" data-sig="lab" data-data-source="${escText(contract.source)}" data-availability="${escText(contract.availability)}" data-api="0">
    ${head}
    ${tune}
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
