/* S9 CONSOLE · s9/src/pages/pg_ft8_decode.js · FT8 / FT4 解码器（/ft8-decode）页面级板
   功能基线：crates/app/src/pages/ft8_decoder/{ft8_decoder_page,ft8_worker}.rs
   + crates/app/src/decode_session.rs（读取 / 解码 / 取消 / 超时 / 重置）
   + crates/app/src/ui/file_drop_zone.rs（单文件拖放）
   + crates/app/src/decode_worker.rs（错误码本地化）
   + crates/ft8-worker/src/lib.rs + crates/ft8/src/recording.rs（15 s / 7.5 s 逐时隙切片、
     text / freq_hz / time_sec / sync_db、unsupported、slots）
   + public/decode-worker.js 与 public/ft8-worker/*
   + data/i18n/{zh,en,es}/tools.json、common.json、radio.json、exam.json 的页面文案
   + 路由外壳：/ft8-decode 不在 topic_quiz::TOPIC_TOPS、related::RELATED；
     Ft8DecoderPage 未挂 ProvenanceNote，页尾 0 块。
   版面：页头（2 协议 + 时隙形态）→ 01 协议（2 选 1 + 录音条件 4 项）
        → 02 投递（空闲 + 读取 / 解码 / 错误三态）→ 03 抄收清单 / 回执
        → 04 页尾 0 块 → 状态 / 版式 / 数据契约 / 改版 / 族级。

   示例清单：第一时隙的文本 / 频率 / 同步强度取自真实 20m 样本
   crates/ft8/samples/ft8_20m_busy.wav 在本机的实测结果；第二时隙与时间为
   同一录音拼接后的形态示意，不是产品预置数据。真实口径与差异见
   docs/design/modern/s9-ft8-decoder-page-redesign.md。 */

/* 协议只有两个：ft8（默认）/ ft4；时隙长度来自 crates/ft8/src/monitor.rs::slot_time()。 */
S9.FT8D_PROTOCOLS = [
  { id: 'ft8', label: 'FT8', slot: '15 s', def: true },
  { id: 'ft4', label: 'FT4', slot: '7.5 s', def: false },
];

/* 五态是产品的真实分支：空闲 / 读取 / 解码 / 错误 / 结果。 */
S9.FT8D_STATES = [
  { key: 'idle', label: '空闲', en: 'IDLE', text: '未选文件；协议与拖放区可操作，无结果、无错误。' },
  { key: 'reading', label: '读取', en: 'READING', text: '正在读取文件…；显示已用时与取消，拖放区隐藏。' },
  { key: 'decoding', label: '解码', en: 'DECODING', text: '正在后台解码，请稍候…；显示已用时与取消，拖放区隐藏。' },
  { key: 'error', label: '错误', en: 'ERROR', text: '保留协议与输入区并给出原因；可重新选择文件。' },
  { key: 'result', label: '结果', en: 'RESULT', text: '替换上传区：文件名、协议、消息清单、「解码其他文件」。' },
];

/* 录音条件四项：协议 / 采样率 / 起点 / 体积，全部来自页面文案与解码器实现。 */
S9.FT8D_CONDITIONS = [
  { k: '协议', en: 'PROTOCOL', v: 'FT8 / FT4，必须与录音一致', src: '页面 · 协议选择' },
  { k: '采样率', en: 'SAMPLE RATE', v: '12000 Hz；其他采样率直接拒绝', src: 'tools.decode-err-ft8-sample-rate' },
  { k: '起点', en: 'SLOT START', v: '从时隙起点开始；录音从头按节切片', src: 'tools.upload-an-ft8-recording' },
  { k: '体积', en: 'SIZE', v: 'WAV 单文件 ≤ 8 MiB；超过在读取前拦截', src: 'decode_session::MAX_UPLOAD_BYTES' },
];

/* 八类回执、十二条文案逐字来自 tools.json / radio.json / decode_session.rs；
   {} 是产品的占位符（过大时填 MB 与上限，采样率填实际值），设计板不写死。 */
S9.FT8D_ERRORS = [
  {
    key: 'too-large',
    label: '文件过大',
    trigger: '读取前拦截',
    lines: [{ t: '文件过大（约 {} MB），上限 {} MB。请改用更短的 15 秒录音或压缩文件（须保持 12000 Hz 采样率）。', src: 'tools.json' }],
  },
  {
    key: 'sample-rate',
    label: '采样率不是 12 kHz',
    trigger: 'Worker 解码前',
    lines: [{ t: 'FT8 / FT4 需要 12000 Hz 采样率（当前 {} Hz）', src: 'tools.json' }],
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
    key: 'timeout',
    label: '解码超时',
    trigger: '会话超时',
    lines: [{ t: '解码超时：已终止（录音过长，或该模式下没有可解调的信号）', src: 'tools.json' }],
  },
  {
    key: 'failed',
    label: '解码失败',
    trigger: 'Worker 异常 / 协议错误',
    lines: [{ t: '解码失败，请确认录音格式（WAV）与所选参数与信号一致', src: 'tools.json' }],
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
S9.FT8D_SHELL = { quiz: 0, related: 0, provenance: 0 };

S9.FT8D_COUNT = {
  protocols: S9.FT8D_PROTOCOLS.length,
  conditions: S9.FT8D_CONDITIONS.length,
  fields: 4,
  states: S9.FT8D_STATES.length,
  errors: S9.FT8D_ERRORS.length,
  lines: S9.FT8D_ERRORS.reduce((n, e) => n + e.lines.length, 0),
  limit: '8 MiB',
  rate: '12000 Hz',
  upload: 1,
};

S9.ft8dNo = (i) => String(i + 1).padStart(2, '0');

/* 示例清单：第一时隙来自真实样本；第二时隙是拼接形态示意（见文件头）。 */
S9.FT8D_SAMPLE = {
  file: 'ft8_20m_busy.wav',
  protocol: 'FT8',
  slots: 2,
  unsupported: 3,
  groups: [
    {
      no: '01', span: '0.0–15.0 s', slot: '15 s',
      rows: [
        { t: '1.4', f: '1369', s: '+18.0', text: 'CQ OK6LZ JN99' },
        { t: '1.5', f: '709', s: '+15.5', text: 'CQ IK4LZH JN54' },
        { t: '1.4', f: '2328', s: '+15.5', text: 'CQ R8AU MO05' },
        { t: '1.4', f: '891', s: '+15.0', text: 'SA5QED IQ5PJ 73' },
        { t: '1.5', f: '1125', s: '+13.5', text: 'CQ HB9CUZ JN47' },
        { t: '1.4', f: '338', s: '+14.0', text: 'JO1COV PE1OYB JO21' },
      ],
    },
    {
      no: '02', span: '15.0–30.0 s', slot: '15 s',
      rows: [
        { t: '16.4', f: '1369', s: '+17.0', text: 'CQ OK6LZ JN99' },
        { t: '16.5', f: '709', s: '+14.0', text: 'CQ IK4LZH JN54' },
        { t: '16.4', f: '2328', s: '+14.5', text: 'CQ R8AU MO05' },
        { t: '16.3', f: '956', s: '+12.5', text: 'CQ IU8DMZ JN70' },
      ],
    },
  ],
};

S9.FT8D_SAMPLE.total = S9.FT8D_SAMPLE.groups.reduce((n, g) => n + g.rows.length, 0);

/* 页头刻度：15 个 1 秒刻线，0 / 5 / 10 / 15 为主刻度；三条竖线只表示节内位置。 */
S9.ft8dTicks = () => Array.from({ length: 16 }, (_, i) => `<i class="s9-ft8d-tick" data-major="${i % 5 === 0 ? '1' : '0'}" style="--p:${(i / 15 * 100).toFixed(2)}%">
  <span class="s9-mono" aria-hidden="true">${i % 5 === 0 ? i : ''}</span>
</i>`).join('');

S9.ft8dMarks = () => [[9.33, '1.4'], [41.33, '6.2'], [73.33, '11.0']].map(([p, label]) => `<span class="s9-ft8d-mark" style="--p:${p}%" aria-hidden="true">
  <b class="s9-mono">${label}</b><i></i><u></u>
</span>`).join('');

/* 拖放区的波形图标：三条递进的弧，与产品 FileDropZone 的 Waves 图标同义。 */
S9.ft8dDropIcon = () => `<svg class="s9-ft8d-drop-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M3 12c2.5-5 5-5 7.5 0s5 5 7.5 0"></path>
  <path d="M5.5 17c2-4 4-4 6 0s4 4 6 0"></path>
  <path d="M8 7c1.5-3 3-3 4.5 0s3 3 4.5 0"></path>
</svg>`;

/* 会话条左侧的节标：三根竖线 + 15 s 刻度，只表示「一节录音」的形态。 */
S9.ft8dSlotMark = () => `<span class="s9-ft8d-slotmark" aria-hidden="true">
  <i></i><i></i><i></i><b class="s9-mono">15 s</b>
</span>`;

S9.B.pg_ft8_decode = () => {
  const C = S9.FT8D_COUNT;
  const S = S9.FT8D_SAMPLE;
  const contract = S9.routeDataContract('/ft8-decode', 'toolCalc');

  /* ---------- 页头：身份 + 时隙收录卡 ---------- */
  const head = `<div class="s9-ft8d-head" ${S9.attrI(1)}>
    <div class="s9-ft8d-head-main">
      <span class="s9-ft8d-kicker s9-mono">TOOLS / DECODE · SLOT COPY</span>
      <div class="s9-ft8d-title-row">
        <h2 class="s9-h s9-ft8d-title">FT8 / FT4 解码器</h2>
        <span class="s9-ft8d-title-en s9-mono">SLOT-SYNCHRONISED WEAK-SIGNAL DECODE</span>
        <span class="s9-ft8d-count s9-mono">
          <span>${C.protocols} 协议<i>·</i></span>
          <span>15 s / 7.5 s 时隙<i>·</i></span>
          <span>${C.fields} 消息字段<i>·</i></span>
          <span>${C.limit} 上限</span>
        </span>
      </div>
      <p class="s9-ft8d-sub">上传录音，在浏览器里按 15 秒时隙逐个解码弱信号数字模式消息</p>
      <p class="s9-ft8d-scope">本页只做「选协议 → 选 WAV → 读取 → 逐时隙解码 → 读消息清单」：没有录音、播放、剪辑、下载音频、历史或服务端上传；解码结果只来自所选录音。页尾没有自测、相关主题或溯源行（路由未登记）。</p>
    </div>
    <div class="s9-ft8d-head-side">
      <div class="s9-ft8d-head-tools">
        <div class="s9-ft8d-tags">${F.tag('LOCAL · 本机')}${F.tag('SIG · LAB', { tone: 'blue' })}</div>
        ${F.btn(`FT8 / FT4 参考`, { variant: 'outline', small: true, noArrow: true, href: `#/pg_ft8`, act: 'go', board: 'pg_ft8' })}
      </div>
      <div class="s9-ft8d-slot" aria-label="FT8 / FT4 时隙收录示意：2 个协议、15 秒与 7.5 秒时隙、4 个消息字段、8 MiB 上限，音频不上传">
        <div class="s9-ft8d-slot-head">
          <span>时隙收录 / SLOT</span>
          <span class="s9-mono">15 s · 7.5 s</span>
        </div>
        <div class="s9-ft8d-proto-rows">
          ${S9.FT8D_PROTOCOLS.map((p) => `<div class="s9-ft8d-proto-row" data-on="${p.def ? '1' : '0'}">
            <span class="s9-ft8d-proto-name">${p.label}</span>
            <span class="s9-ft8d-proto-slot s9-mono">${p.slot}</span>
            ${p.def ? '<span class="s9-ft8d-proto-flag s9-mono">DEFAULT</span>' : '<span class="s9-ft8d-proto-flag s9-mono">可选</span>'}
          </div>`).join('')}
        </div>
        <div class="s9-ft8d-ruler" aria-hidden="true">
          <div class="s9-ft8d-ruler-axis">${S9.ft8dTicks()}${S9.ft8dMarks()}</div>
        </div>
        <div class="s9-ft8d-ruler-cap">
          <span class="s9-mono">0 s</span>
          <span>一节录音 · 逐条落在节内</span>
          <span class="s9-mono">15 s</span>
        </div>
        <div class="s9-ft8d-slot-grid">
          <div><span>协议</span><b class="s9-mono">${C.protocols}</b></div>
          <div><span>消息字段</span><b class="s9-mono">${C.fields}</b></div>
          <div><span>状态</span><b class="s9-mono">${C.states}</b></div>
          <div><span>音频上传</span><b class="s9-mono">0</b></div>
        </div>
      </div>
      ${F.note('刻度只表示「15 秒一节」的形态，不是实时时钟；FT4 的时隙是 7.5 s。三条竖线是节内位置示意，不表示频率。')}
    </div>
  </div>`;

  /* ---------- 01 协议：2 选 1 + 录音条件 4 项 ---------- */
  const protoCard = (p) => `<div class="s9-ft8d-proto-card" data-on="${p.def ? '1' : '0'}" role="listitem">
    <span class="s9-ft8d-proto-glyph s9-mono" aria-hidden="true">${p.slot.replace(' s', '')}</span>
    <div class="s9-ft8d-proto-copy">
      <div class="s9-ft8d-proto-name-row">
        <b>${p.label}</b>
        ${p.def ? '<span class="s9-ft8d-proto-tag s9-mono">DEFAULT</span>' : ''}
        <span class="s9-ft8d-proto-tag s9-mono">${p.slot} 时隙</span>
      </div>
      <p>${p.def ? '默认协议；15 秒一节，录音从头按节切片。' : '快速版；7.5 秒一节，同一段录音按更短的节切片。'}</p>
    </div>
    <span class="s9-ft8d-proto-state s9-mono" aria-hidden="true">${p.def ? '选中' : '可选'}</span>
  </div>`;

  const setup = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ft8d-setup-h">协议选择与录音条件：FT8 / FT4 二选一，录音须为 12000 Hz、从时隙起点开始、不超过 8 MiB</h3>
    <div class="s9-ft8d-setup-body">
      <div class="s9-ft8d-pick">
        <div class="s9-ft8d-k-row">
          <span class="s9-ft8d-k">协议</span>
          <span class="s9-ft8d-k-en s9-mono">PROTOCOL · 2 选 1</span>
        </div>
        <div class="s9-ft8d-proto-cards" role="list" aria-label="两个协议选项，FT8 为默认">
          ${S9.FT8D_PROTOCOLS.map(protoCard).join('')}
        </div>
        <p class="s9-ft8d-hint">协议必须与录音一致；同一段录音在另一个协议下通常解不出消息，但不会报错。</p>
        <p class="s9-ft8d-note">产品仍是一个 320px / 40px 的选择框（2 选 1，默认 FT8）；这里把两个选项摊开，不新增自动识别。</p>
        <div class="s9-ft8d-lock">
          <span class="s9-ft8d-lock-k s9-mono">FIXED</span>
          <div><b>采样率</b><span>12000 Hz，不自动重采样</span></div>
          <div><b>上限</b><span>8 MiB，读取前拦截</span></div>
          <div><b>节长</b><span>FT8 15 s / FT4 7.5 s</span></div>
        </div>
      </div>
      <div class="s9-ft8d-cond">
        <div class="s9-ft8d-k-row">
          <span class="s9-ft8d-k">录音条件</span>
          <span class="s9-ft8d-k-en s9-mono">RECORDING · ${C.conditions} 项</span>
        </div>
        <div class="s9-ft8d-cond-rows" role="list" aria-label="录音条件四项">
          ${S9.FT8D_CONDITIONS.map((c, i) => `<div class="s9-ft8d-cond-row" role="listitem">
            <span class="s9-ft8d-cond-no s9-mono" aria-hidden="true">${S9.ft8dNo(i)}</span>
            <div class="s9-ft8d-cond-main">
              <div class="s9-ft8d-cond-head"><b>${c.k}</b><span class="s9-mono">${c.en}</span></div>
              <p>${c.v}</p>
            </div>
            <span class="s9-ft8d-cond-src s9-mono">${c.src}</span>
          </div>`).join('')}
        </div>
        <p class="s9-ft8d-hint">超过一个时隙会逐个解码；同一条消息在下一个时隙重复出现会各列一条。</p>
        <p class="s9-ft8d-note">四项共同决定能否解出可读文本；本页不猜协议，也不自动重采样。</p>
      </div>
    </div>
    <div class="s9-ft8d-panel-foot">${F.note('协议与录音条件四项必须对齐；12 kHz 与 8 MiB 来自解码器与上传上限，默认值与选择框一致。')}</div>
  `, { className: 's9-ft8d-setup', attrs: `aria-labelledby="ft8d-setup-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 协议 / PROTOCOL', `${C.protocols} 选 1 · 默认 FT8 · 录音条件 ${C.conditions} 项`) })}`;

  /* ---------- 02 投递：拖放区 + 读取 / 解码 / 错误三态 ---------- */
  const mini = (state, body) => `<div class="s9-ft8d-mini" data-kind="${state.key}">
    <div class="s9-ft8d-mini-head">
      <span class="s9-ft8d-mini-no s9-mono" aria-hidden="true">${S9.ft8dNo(S9.FT8D_STATES.indexOf(state))}</span>
      <span class="s9-ft8d-mini-name">${state.label} / ${state.en}</span>
    </div>
    <div class="s9-ft8d-mini-body">${body}</div>
    <p class="s9-ft8d-mini-note">${state.text}</p>
  </div>`;

  const reading = mini(S9.FT8D_STATES[1], `<div class="s9-ft8d-line">
    <i class="s9-ft8d-spin" aria-hidden="true"></i>
    <span>正在读取文件…</span>
    <b class="s9-mono">0.0 s</b>
  </div>
  <div class="s9-ft8d-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const decoding = mini(S9.FT8D_STATES[2], `<div class="s9-ft8d-line">
    <i class="s9-ft8d-spin" aria-hidden="true"></i>
    <span>正在后台解码，请稍候…</span>
    <b class="s9-mono">1.4 s</b>
  </div>
  <div class="s9-ft8d-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const error = mini(S9.FT8D_STATES[3], `${F.alert('文件过大（约 {} MB），上限 {} MB。请改用更短的 15 秒录音或压缩文件（须保持 12000 Hz 采样率）。', { tone: 'error' })}
  <div class="s9-ft8d-mini-actions">${F.note('其余七类回执见 03。', { style: 'display: block' })}</div>`);

  const intake = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ft8d-intake-h">录音上传与读取、解码、错误状态</h3>
    <div class="s9-ft8d-intake-body">
      <div class="s9-ft8d-dropcol">
        <div class="s9-ft8d-drop">
          <span class="s9-ft8d-drop-mark">${S9.ft8dDropIcon()}</span>
          <span class="s9-ft8d-drop-title">选择 FT8 / FT4 录音</span>
          <span class="s9-ft8d-drop-hint">点击选择或拖拽音频文件到此处</span>
          <span class="s9-ft8d-drop-meta s9-mono">WAV · 单文件 · ≤ ${C.limit}</span>
        </div>
        <div class="s9-ft8d-drop-tags">${F.tag('WAV')}${F.tag('12000 Hz')}${F.tag(`≤ ${C.limit}`)}${F.tag('本机解码', { tone: 'green' })}</div>
        <p class="s9-ft8d-intake-copy">上传一段 FT8 / FT4 录音（WAV，12000 Hz，从时隙起点开始；超过一个时隙会逐个解码）。</p>
        <p class="s9-ft8d-intake-copy">解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。</p>
        <p class="s9-ft8d-note">产品只接受 audio/wav / .wav；没有播放、剪辑、录音或批量上传。</p>
        <div class="s9-ft8d-chain" aria-hidden="true">
          <span class="s9-ft8d-chain-node"><b class="s9-mono">WAV</b><i>录音</i></span>
          <span class="s9-ft8d-chain-arrow">→</span>
          <span class="s9-ft8d-chain-node"><b class="s9-mono">WORKER</b><i>本机解码</i></span>
          <span class="s9-ft8d-chain-arrow">→</span>
          <span class="s9-ft8d-chain-node"><b class="s9-mono">SLOT</b><i>逐节切片</i></span>
          <span class="s9-ft8d-chain-arrow">→</span>
          <span class="s9-ft8d-chain-node"><b class="s9-mono">COPY</b><i>消息清单</i></span>
        </div>
      </div>
      <div class="s9-ft8d-minis">
        ${reading}
        ${decoding}
        ${error}
      </div>
    </div>
    <div class="s9-ft8d-panel-foot">${F.note('空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取和解码都显示已用时与取消，取消后回到空闲。')}</div>
  `, { className: 's9-ft8d-intake', attrs: `aria-labelledby="ft8d-intake-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 投递 / INTAKE', '空闲 · 读取 · 解码 · 错误') })}`;

  /* ---------- 03 抄收清单 / 回执 ---------- */
  const copyRow = (r, i) => `<li class="s9-ft8d-copy-row">
    <span class="s9-ft8d-copy-no s9-mono" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
    <span class="s9-ft8d-copy-time s9-mono"><i class="s9-sr-only">时间</i>${r.t} s</span>
    <span class="s9-ft8d-copy-freq s9-mono"><i class="s9-sr-only">频率</i>${r.f} Hz</span>
    <span class="s9-ft8d-copy-msg s9-mono">${escText(r.text)}</span>
    <span class="s9-ft8d-copy-sync s9-mono"><i class="s9-sr-only">同步强度</i>${r.s} dB</span>
  </li>`;

  let rowNo = 0;
  const copyGroups = S.groups.map((g) => `<div class="s9-ft8d-slotgroup">
    <div class="s9-ft8d-slotrow">
      <span class="s9-ft8d-slotrow-k s9-mono">时隙 ${g.no}</span>
      <span class="s9-ft8d-slotrow-span s9-mono">${g.span}</span>
      <span class="s9-ft8d-slotrow-slot s9-mono">${g.slot} / 节</span>
    </div>
    <ol class="s9-ft8d-copylist" aria-label="时隙 ${g.no} 的消息">${g.rows.map((r) => copyRow(r, rowNo++)).join('')}</ol>
  </div>`).join('');

  const result = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ft8d-result-h">解码结果：文件名、协议、消息清单、同步强度与不支持类型提示</h3>
    ${F.sessionBar({
      prefix: 'ft8d',
      rawMark: true,
      mark: S9.ft8dSlotMark(),
      label: '输入文件 / INPUT',
      name: S.file,
      meta: [
        { kind: 'chip', mono: true, html: S.protocol, attrs: 'data-on="1"' },
        { kind: 'chip', mono: true, html: `${S.slots} 时隙` },
        { kind: 'chip', mono: true, html: `${S.total} 条` },
      ],
      action: F.btn('解码其他文件', { variant: 'outline', small: true, noArrow: true }),
    })}
    <div class="s9-ft8d-result-body">
      <p class="s9-ft8d-meta s9-mono">${S.file} · ${S.protocol} · 解码到 ${S.total} 条消息 · 共 ${S.slots} 个时隙</p>
      <div class="s9-ft8d-unsupported">
        <span class="s9-ft8d-unsupported-k s9-mono">SKIP</span>
        <p>另有 ${S.unsupported} 条消息的类型暂不支持解析（DXpedition / 欧洲 VHF / 竞赛 / Field Day 等）</p>
        <span class="s9-ft8d-sample s9-mono">示例计数</span>
      </div>
      <div class="s9-ft8d-copy-wrap">
        <div class="s9-ft8d-copy-head" aria-hidden="true">
          <span>#</span><span>时间</span><span>频率</span><span>消息</span><span>同步</span>
        </div>
        ${copyGroups}
      </div>
      <div class="s9-ft8d-empty">
        <div class="s9-ft8d-empty-head">
          <span class="s9-ft8d-empty-k s9-mono">EMPTY / 空态</span>
          <span class="s9-ft8d-sample s9-mono">0 条时替换清单</span>
        </div>
        <p>未解码到消息——信号可能太弱，或这不是一段 FT8 / FT4 录音。</p>
      </div>
    </div>
    <div class="s9-ft8d-panel-foot">${F.note('文件名、协议、条数、时隙数、消息与同步强度都来自 Worker；单时隙时不显示「N 时隙」。清单示例的 10 条是节选：第一时隙取自真实 20m 样本，第二时隙为拼接形态示意。同步强度不是 SNR，产品原文写「同步强度」。没有复制 / 下载音频 / 导出 / 分享；「解码其他文件」是产品既有重置。')}</div>
  `, { className: 's9-ft8d-result', attrs: `aria-labelledby="ft8d-result-h"`, rawBody: true, head: F.panelHead('03 抄收清单 / COPY', '结果态 · 替换上传区') })}`;

  const receipt = (e, i) => F.receiptRow('ft8d', { ...e, linesInMain: true }, { index: i });

  const receipts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ft8d-receipts-h">八类错误回执</h3>
    <div class="s9-ft8d-receipts-body">
      <div class="s9-ft8d-errors">${S9.FT8D_ERRORS.map(receipt).join('')}</div>
      <div class="s9-ft8d-local">${F.tag('Web Worker')}${F.tag('音频不上传', { tone: 'green' })}${F.tag(`${C.limit} 上限`)}${F.tag('12 kHz', { tone: 'blue' })}</div>
    </div>
    <div class="s9-ft8d-panel-foot">${F.note('错误文案逐字来自界面词典与会话实现；文件过大在读取前拦截，采样率与 WAV 解析在 Worker 回信，超时与失败来自会话。页面不提供重试按钮，重新选择文件即可。')}</div>
  `, { className: 's9-ft8d-receipts', attrs: `aria-labelledby="ft8d-receipts-h"`, rawBody: true, head: F.panelHead('回执 / RECEIPTS', `${C.errors} 类 · ${C.lines} 条 · 逐字照录`) })}`;

  const deck = `<div class="s9-ft8d-deck" ${S9.attrI(4)}>${result}${receipts}</div>`;

  /* ---------- 04 页尾：路由外壳没有追加任何块 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-ft8d-after-body">
      <div class="s9-ft8d-after-cell">
        <span class="s9-mono">自测</span>
        <b>${S9.FT8D_SHELL.quiz} · 未登记</b>
        <p>/ft8-decode 不在 topic_quiz::TOPIC_TOPS，路由外壳不追加自测。</p>
      </div>
      <div class="s9-ft8d-after-cell">
        <span class="s9-mono">相关主题</span>
        <b>${S9.FT8D_SHELL.related} · 未登记</b>
        <p>/ft8-decode 不在 related::RELATED，路由外壳不追加相关主题。</p>
      </div>
      <div class="s9-ft8d-after-cell">
        <span class="s9-mono">溯源行</span>
        <b>${S9.FT8D_SHELL.provenance} · 未挂载</b>
        <p>Ft8DecoderPage 没有挂 ProvenanceNote，页尾没有来源行。</p>
      </div>
    </div>
    <div class="s9-ft8d-panel-foot">${F.note('产品页在这里没有内容；本板不补题库、不画假链接。')}</div>
  `, { className: 's9-ft8d-after', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('04 页尾 / AFTER', '0 块 · 未登记外壳') })}`;

  /* ---------- 设计板专用：状态与空态 ---------- */
  const states = [
    ['空闲', '协议与拖放区可操作；无结果、无错误', '默认'],
    ['读取', '「正在读取文件…」+ 已用时 + 取消；拖放区隐藏', '子阶段'],
    ['解码', '「正在后台解码，请稍候…」+ 已用时 + 取消；拖放区隐藏', '子阶段'],
    ['结果', '文件名 + 协议 + 条数 + 时隙数 + 消息清单 +「解码其他文件」', '替换上传区'],
    ['空结果', '显示「未解码到消息——信号可能太弱…」；不补行', '结果分支'],
    ['多时隙', '清单按节分组，节头给「时隙 0N · 起止秒」；条数照旧', '结果分支'],
    ['不支持类型', '元信息下加一行「另有 N 条…暂不支持解析」；不加空行', '结果分支'],
    ['取消', '回到空闲；清空文件名 / 结果 / 错误', '操作'],
    ['文件过大', '读取前拦截；不读文件；协议与输入区保留', '页面回执'],
    ['采样率不符', 'Worker 拒绝并回 12 kHz 文案；协议与输入区保留', '解码器回执'],
    ['WAV 不合格', 'not-wav / 格式 / 数据不完整 / 无音频 四码之一', '解码器回执'],
    ['超时', 'Worker 终止；协议与输入区保留', '会话回执'],
    ['通用失败', '协议错误 / Worker 异常兜底', '会话回执'],
    ['读取 / 发送失败', '文件 IO / postMessage 失败', '会话回执'],
    ['Worker 未创建', '无法创建 Worker；刷新页面重试', '会话回执'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n === '默认' ? 'accent' : '')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('未选文件不预置消息；0 条时只显示空态句；失败显示错误而不是空清单；不支持类型只给计数行，不补空行。', { tone: 'info' })}
      <div class="s9-ft8d-table-wrap" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('五态来自 DecodeSession 的真实分支；其余是错误与结果分支。设计板并置快照，产品每次只显示一种。')}
    `, { className: 's9-ft8d-states', attrs: `data-ft8d-board-only="1"`, bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 会话 / 错误 / 结果分支`) })}`;

  /* ---------- 设计板专用：版式状态 ---------- */
  const wire = (kind) => `<div class="s9-ft8d-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-ft8d-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-ft8d-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-ft8d-layouts">
      ${layoutCard('桌面', '', '≥ 1200px', '页头左文右 340px 时隙卡；01 协议 1.06fr / 条件 .94fr；02 拖放区 1.08fr / 三态 1fr；03 清单 1.55fr / 回执 1fr；04 三格。', 'desktop')}
      ${layoutCard('平板', 'blue', '1024–1199px', '页头纵排，时隙卡整宽；01 / 02 / 03 全部单列；04 三格收窄。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '会话条换行；清单隐藏「#」列；协议卡与条件行单列；回执与页尾单列；0 横向滚。', 'mobile')}
      ${layoutCard('状态', 'gold', '5 种', '空闲 → 读取 → 解码 → 结果；错误与空结果是并列分支。产品每次只显示一种。', 'states')}
    </div>
    <div class="s9-ft8d-layouts-foot">${F.note('本页没有搜索、筛选、排序、详情抽屉、历史、收藏、导出或复制；「状态」只有会话状态机与版式重排。')}</div>
  `, { className: 's9-ft8d-layouts-panel', attrs: `data-ft8d-board-only="1"`, rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 5 种状态') })}`;

  /* ---------- 设计板专用：数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-ft8d-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 分组 / 签名；产品 PageSignature 为 Lab', 'crates/core/src/registry.rs · interaction.rs · S9.ROUTES', F.badge('已登记', 'accent')],
          [F.mono('页头入口'), '1 个「FT8 / FT4 参考」链接 → /ft8', 'ft8_decoder_page.rs · PageHeader actions', F.badge('已登记', 'accent')],
          [F.mono('上传入口'), `${C.upload} 个拖放区；accept audio/wav,.wav；上限 8 MiB`, 'FileDropZone + decode_session::MAX_UPLOAD_BYTES', F.badge('本机读取')],
          [F.mono('协议'), '2 项：ft8（默认）/ ft4；作为 params.protocol 发给 Worker', 'ft8_decoder_page.rs · ft8-worker/src/lib.rs', F.badge('静态数据', 'accent')],
          [F.mono('时隙长度'), 'FT8 15 s / FT4 7.5 s；录音从头按节切片，逐节解码', 'crates/ft8/src/monitor.rs::slot_time · recording.rs', F.badge('解码器', 'accent')],
          [F.mono('会话状态'), 'reading / processing / elapsed / error / file_name / result；cancel / reset', 'DecodeSession（decode_session.rs）', F.badge('本地异步')],
          [F.mono('消息字段'), 'text / freq_hz / time_sec / sync_db，四条都来自 Worker', 'ft8_worker.rs::parse_message', F.badge('随文件可得', 'accent')],
          [F.mono('时隙计数'), 'slots；仅在 > 1 时追加「共 N 个时隙」', 'ft8-worker/src/lib.rs（slots）', F.badge('随文件可得', 'accent')],
          [F.mono('不支持类型'), 'unsupported：CRC 通过但类型未解析的条数，不进消息清单', 'ft8-worker/src/lib.rs · tools.ft8-unsupported', F.badge('随文件可得', 'accent')],
          [F.mono('解码器'), 'public/decode-worker.js + public/ft8-worker/*', 'Web Worker · 音频不上传', F.badge('本机')],
          [F.mono('错误回执'), `${C.errors} 类 ${C.lines} 条：过大 / 采样率 / WAV 4 码 / 超时 / 失败 / Worker / IO / 未创建`, 'data/i18n/{zh,en,es}/{tools,radio}.json · decode_session.rs', F.badge('界面词典', 'accent')],
          [F.mono('空态策略'), '未选文件不预置消息；0 条只显示空态句；失败显示错误；不支持类型只给计数', '页面状态机', F.badge('必须保持')],
          [F.mono('页尾'), '自测 0 题 / 相关主题 0 条 / 溯源行 0 条', 'topic_quiz / related / ProvenanceNote 均未登记', F.badge('不适用')],
          [F.mono('多语言'), '标题 / 副标题 / 说明 / 错误 / 结果行经 t() / tf() / tp() 取词典', 'data/i18n/*/{tools,common,radio}.json', F.badge('译文层')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发业务请求；音频不出浏览器', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('派生层'), '时隙分组、节内位置刻度、协议卡、条件表、五态快照与回执卡', '设计板呈现 · 不改写 Worker 结果', F.badge('派生')],
          [F.mono('示例数据'), 'ft8_20m_busy.wav + 10 条消息 + 2 时隙 + 3 条不支持', '真实 20m 样本实测 + 拼接示意 · 非业务读数', F.badge('示意样本')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('时隙分组按 floor(time_sec / 节长) 与 Worker 的切片口径一致，只是呈现层；协议卡、条件表与回执卡不新增参数、不自动识别协议、不重采样。')}
    ${F.note('页尾自测 / 相关主题 / 溯源行未登记，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-ft8d-contract', attrs: `data-ft8d-board-only="1"`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 设计板专用：改版对照 ---------- */
  const changed = [
    ['页头', '标题 + 一行副标题，右侧一个「FT8 / FT4 参考」按钮', '身份 + **时隙收录卡**（2 协议 / 15·7.5 s / 4 字段 / 8 MiB）+ 4 项计数 + 边界'],
    ['说明', '一张通栏说明卡，三句话混在一起', '**01 协议**的 4 项录音条件 + **02 投递**的本机说明；三句话拆到对应位置'],
    ['协议', '一个 320×40px 选择框，只露出当前项', '**两张协议卡**：FT8 15 s DEFAULT / FT4 7.5 s；默认值与代码一致'],
    ['采样率', '只写在说明句里', '**FIXED 条**：12000 Hz，不自动重采样；错误回执逐字给出当前值'],
    ['时隙', '只在副标题里说「15 秒时隙」', '**节内刻度** + 结果按节分组；FT4 的 7.5 s 同时标出'],
    ['上传', '148px 虚线框 + 三行字', '**收件口**：波形图标、WAV / 12 kHz / 8 MiB / 本机解码标签、原文说明、四节点链路'],
    ['读取 / 解码', '一行 spinner + 已用时 + 取消', '**两张状态卡**并置：读取… / 后台解码…；都保留已用时与取消'],
    ['错误', '一条红色横条，只有当前错误', '**错误态卡** + **8 类 12 条回执**（过大 / 采样率 / WAV 4 码 / 超时 / 失败 / Worker / IO / 未创建），占位符不写死'],
    ['结果', '文件名 + 一行 meta + 35px 平铺行 + 重置', '**会话条**（文件 / 协议 / 时隙 / 条数）+ **按节分组的抄收清单** + 空态块'],
    ['消息行', '左侧消息 + 右侧一长串「Hz · s · 同步强度 dB」', '**五列读数**：时间 / 频率 / 消息 / 同步；同步强度不再冒充 SNR'],
    ['不支持类型', '仅当出现时一行灰字', '**SKIP 条**：计数 + 类型说明 + 示例标注；不加空行'],
    ['页尾', '没有内容，读者不知道是结束还是缺失', '**04 页尾**：自测 0 / 相关 0 / 溯源 0，三项都写明未登记'],
    ['手机', '文档 844px；说明 88px、配置 256px；结果与操作同列堆叠', '时隙卡整宽、协议卡单列、清单隐藏「#」列、纸带读数换行；0 横向滚'],
    ['能力', '1 个上传口 + 1 个协议选择 + 5 种状态 + 1 张清单', '**一条不多**：无播放 / 剪辑 / 下载音频 / 复制 / 导出 / 历史 / 收藏 / 自动识别 / 服务端上传'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-ft8d-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页实测与逐项对照见 docs/design/modern/s9-ft8-decoder-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-ft8d-changed', attrs: `data-ft8d-board-only="1"`, rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 14 条') })}`;

  /* ---------- 设计板专用：族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-ft8d-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 协议（参数）→ 02 投递（拖放 + 状态快照）→ 03 结果 / 回执 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.frame · F.panel · F.panelHead · F.tag · F.badge · F.alert · F.btn · F.table · F.note · F.iconSvg'],
          ['差异清单', `本页 = 2 协议（默认 FT8）+ 4 项录音条件 + 1 个上传口 + 4 个消息字段 + 2 个计数（slots / unsupported）+ ${C.states} 种状态 + ${C.errors} 类回执；无搜索、筛选、详情、导出、历史或本地存储。`],
          ['相邻页面', '/ft8 FT8 / FT4 操作参考；/mfsk-decode MFSK；/thor-decode THOR；/olivia-decode Olivia；/rtty-decode RTTY；/wspr-decode WSPR；/modes 数字模式。本页只解 FT8 / FT4 WAV。'],
          ['覆盖路由', '/ft8-decode · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-ft8d-family', attrs: `data-ft8d-board-only="1"`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-TL', 'tools 族 · 单文件解码') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-ft8d-page" data-route-board="pg_ft8_decode" data-sig="lab" data-data-source="${escText(contract.source)}" data-availability="${escText(contract.availability)}" data-api="0">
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
