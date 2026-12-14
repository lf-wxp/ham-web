/* S9 CONSOLE · s9/src/pages/pg_rtty_decode.js · RTTY 解码器（/rtty-decode）页面级板
   功能基线：crates/app/src/pages/rtty_decoder/{rtty_decoder_page,rtty_worker}.rs
   + crates/app/src/decode_session.rs（读取 / 解码 / 取消 / 超时 / 重置）
   + crates/app/src/ui/file_drop_zone.rs（单文件拖放，accept .wav,audio/*）
   + crates/rtty/src/lib.rs（固定协议：45.45 波特 / 170 Hz 频移 / ITA2 / 1.5 停止位）
   + crates/rtty-worker/src/lib.rs 与 crates/app/src/decode_worker.rs（markHz 校验、错误码）
   + data/i18n/{zh,en,es}/{tools,common,radio,exam}.json 的页面文案
   + 路由外壳：/rtty-decode 不在 topic_quiz::TOPIC_TOPS、related::RELATED；
     RttyDecoderPage 未挂 ProvenanceNote，页尾 0 块。
   版面：页头（ITA2 字符帧 + 本机边界）→ 01 调谐（传号频率 + 双音标尺 + 固定协议）
        → 02 收件口（空闲 + 读取 / 解码 / 错误三态）→ 03 结果（会话条 + 电传纸带）
        → 04 回执（页面 / 解码器 / 会话）→ 05 页尾 0 块
        → 状态 / 版式 / 数据契约 / 改版 / 族级。
   「recording.wav」与「示例文本」是设计板示意样本，不是产品预置数据；
   传号默认 2125 Hz、8 MiB、五态与回执文案都是页面 / 词典 / 解码器的逐字快照。
   真实口径与差异见 docs/design/modern/s9-rtty-decode-page-redesign.md。 */

/* crates/rtty/src/lib.rs 的四项固定协议：页面不可改，只作只读读数。 */
S9.RTD_PROTOCOL = [
  { label: '波特', value: '45.45', unit: 'Bd', en: 'BAUD' },
  { label: '频移', value: '170', unit: 'Hz', en: 'SHIFT' },
  { label: '编码', value: 'ITA2', unit: '5 位', en: 'CCITT-2' },
  { label: '停止位', value: '1.5', unit: '符号', en: 'STOP' },
];

/* 五态是产品的真实分支：空闲 / 读取 / 解码 / 错误 / 结果。
   读取与解码共用同一条状态区；结果态替换整块输入区。 */
S9.RTD_STATES = [
  { key: 'idle', label: '空闲', en: 'IDLE', text: '传号频率与拖放区可操作；无结果、无错误。' },
  { key: 'reading', label: '读取', en: 'READING', text: '正在读取文件…；显示已用时与取消，拖放区隐藏。' },
  { key: 'decoding', label: '解码', en: 'DECODING', text: '正在后台解码，请稍候…；显示已用时与取消，拖放区隐藏。' },
  { key: 'error', label: '错误', en: 'ERROR', text: '保留参数与输入区并给出原因；可重新选择文件。' },
  { key: 'result', label: '结果', en: 'RESULT', text: '替换输入区：文件名、传号快照、正文与「解码其他文件」。' },
];

/* 四种页面回执逐字来自 data/i18n/zh/tools.json；{} 是产品的占位符。 */
S9.RTD_PAGE_ERRORS = [
  {
    key: 'mark',
    label: '传号越界',
    trigger: '提交前解析 / Worker 复核',
    text: '传号频率越界（须在 0 与采样率的一半之间）：{}',
  },
  {
    key: 'too-large',
    label: '文件过大',
    trigger: '读取前拦截',
    text: '文件过大（约 {} MB），上限 {} MB。请先降采样到 8–16 kHz 单声道。',
  },
  {
    key: 'timeout',
    label: '解码超时',
    trigger: '会话超时',
    text: '解码超时：已终止（录音过长，或该模式下没有可解调的信号）',
  },
  {
    key: 'failed',
    label: '通用失败',
    trigger: 'Worker 异常 / 协议错误',
    text: '解码失败，请确认录音格式（WAV）与所选参数与信号一致',
  },
];

/* 六类解码器回执由 Worker 错误码经 decode_worker::localize_error 取词条；
   「模块故障」一类含加载 / 运行两条文案。 */
S9.RTD_DECODER_ERRORS = [
  { key: 'no-signal', label: '未识别信号', text: '解码失败：未识别出有效的 RTTY 信号' },
  { key: 'not-wav', label: '不是 WAV', text: '不是有效的 WAV 文件' },
  { key: 'format', label: '不支持的格式', text: '不支持的音频格式（仅支持 PCM / IEEE float WAV）' },
  { key: 'truncated', label: '数据不完整', text: '音频文件数据不完整' },
  { key: 'no-audio', label: '没有音频', text: '文件中没有可解码的音频数据' },
  {
    key: 'module',
    label: '模块故障',
    text: '解码模块加载失败，请刷新页面后重试（若在开发环境，请确认已构建解码 Worker）',
    extra: '解码模块运行失败（{}），请重新选择文件重试',
  },
];

/* 两种会话级回执由 DecodeSession 直接写入同一个错误位；页面原样显示。 */
S9.RTD_SESSION_ERRORS = [
  { key: 'io', label: '读取 / 发送失败', text: '文件读取或发送失败（{}）' },
  { key: 'worker', label: 'Worker 未创建', text: '无法创建解码 Worker，请刷新页面重试' },
];

/* 页尾外壳口径：三项都未登记。 */
S9.RTD_SHELL = {
  quiz: 0,
  related: 0,
  provenance: 0,
};

S9.RTD_COUNT = {
  params: 1,
  protocol: S9.RTD_PROTOCOL.length,
  states: S9.RTD_STATES.length,
  pageErrors: S9.RTD_PAGE_ERRORS.length,
  decoderErrors: S9.RTD_DECODER_ERRORS.length,
  sessionErrors: S9.RTD_SESSION_ERRORS.length,
  allErrors: S9.RTD_PAGE_ERRORS.length + S9.RTD_DECODER_ERRORS.length + S9.RTD_SESSION_ERRORS.length,
  limit: '8 MiB',
  upload: 1,
};

S9.rtdNo = (i) => String(i + 1).padStart(2, '0');

/* ITA2 字符帧只画形态：1 起始（Space）+ 5 数据 + 1 停止 + 0.5 停止。
   数据位的 0 / 1 内容随字符而变，板内不绑定具体字符。 */
S9.rtdFrame = () => `<div class="s9-rtd-frame" aria-hidden="true">
  <span class="s9-rtd-frame-cell" data-bit="space" data-role="start"></span>
  <span class="s9-rtd-frame-cell" data-bit="mark"></span>
  <span class="s9-rtd-frame-cell" data-bit="space"></span>
  <span class="s9-rtd-frame-cell" data-bit="mark"></span>
  <span class="s9-rtd-frame-cell" data-bit="mark"></span>
  <span class="s9-rtd-frame-cell" data-bit="space"></span>
  <span class="s9-rtd-frame-cell" data-bit="mark" data-role="stop"></span>
  <span class="s9-rtd-frame-cell" data-bit="mark" data-role="half"></span>
</div>`;

/* 迷你 FSK 方波：只表示传号 / 空号两电平，不表示频率高低。 */
S9.rtdWave = () => `<svg viewBox="0 0 84 22" fill="none" aria-hidden="true">
  <path d="M0 16h10v-9h8v9h9V7h9v9h8v-9h9v9h9V7h8v9h4" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"></path>
</svg>`;

/* 拖放区的波形图标：三条递进的弧，与产品 FileDropZone 的 Waves 图标同义。 */
S9.rtdDropIcon = () => `<svg class="s9-rtd-drop-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M3 12c2.5-5 5-5 7.5 0s5 5 7.5 0"></path>
  <path d="M5.5 17c2-4 4-4 6 0s4 4 6 0"></path>
  <path d="M8 7c1.5-3 3-3 4.5 0s3 3 4.5 0"></path>
</svg>`;

/* 双音标尺：2000–2400 Hz 只作形态坐标，2125 / 2295 是默认传号与
   「传号 + 170 Hz」的空号；不是实测频谱。 */
S9.rtdTone = () => `<div class="s9-rtd-tone" role="img" aria-label="双音标尺示意：传号 2125 Hz，空号 2295 Hz，相差 170 Hz">
  <div class="s9-rtd-tone-head">
    <span class="s9-rtd-tone-label s9-mono" data-freq="mark">MARK 2125</span>
    <span class="s9-rtd-tone-bracket s9-mono">+170 Hz</span>
    <span class="s9-rtd-tone-label s9-mono" data-freq="space">SPACE 2295</span>
  </div>
  <div class="s9-rtd-tone-track" aria-hidden="true">
    <span class="s9-rtd-tone-delta"></span>
    <span class="s9-rtd-tone-peak" data-freq="mark"></span>
    <span class="s9-rtd-tone-peak" data-freq="space"></span>
  </div>
  <div class="s9-rtd-tone-axis s9-mono" aria-hidden="true">
    <span>2000</span><span>2100</span><span>2200</span><span>2300</span><span>2400 Hz</span>
  </div>
</div>`;

S9.rtdProtocolRow = (p, i) => `<div class="s9-rtd-proto" role="listitem">
  <span class="s9-rtd-proto-no s9-mono" aria-hidden="true">${S9.rtdNo(i)}</span>
  <span class="s9-rtd-proto-label">${escText(p.label)}<i class="s9-mono">${p.en}</i></span>
  <b class="s9-rtd-proto-value s9-mono">${p.value}<small>${p.unit}</small></b>
  <span class="s9-rtd-proto-flag">固定</span>
</div>`;

S9.B.pg_rtty_decode = () => {
  const C = S9.RTD_COUNT;
  const contract = S9.routeDataContract('/rtty-decode', 'toolCalc');

  /* ---------- 页头：身份 + ITA2 字符帧 ---------- */
  const head = `<div class="s9-rtd-head" ${S9.attrI(1)}>
    <div class="s9-rtd-head-main">
      <span class="s9-rtd-kicker s9-mono">TOOLS / DECODE · FSK TELETYPE</span>
      <div class="s9-rtd-title-row">
        <h2 class="s9-h s9-rtd-title">RTTY 解码器</h2>
        <span class="s9-rtd-title-en s9-mono">RADIOTELETYPE / ITA2 · 45.45 BAUD</span>
        <span class="s9-rtd-count s9-mono">
          <span>${C.params} 参数<i>·</i></span>
          <span>${C.protocol} 固定协议<i>·</i></span>
          <span>${C.states} 状态<i>·</i></span>
          <span>${C.limit} 上限</span>
        </span>
      </div>
      <p class="s9-rtd-sub">上传 RTTY 录音（WAV），在浏览器里离线解码出文本</p>
      <p class="s9-rtd-scope">本页只做「填传号频率 → 选 WAV → 读取 → 解码 → 读文本」：波特、频移、ITA2 与停止位都是解码器的固定协议，页面只有传号频率一个输入；没有播放、剪辑、下载、历史或服务端上传。页尾没有自测、相关主题或溯源行（路由未登记）。</p>
    </div>
    <div class="s9-rtd-head-side">
      <div class="s9-rtd-head-tools">
        <div class="s9-rtd-tags">${F.tag('LOCAL · 本机')}${F.tag('SIG · LAB', { tone: 'blue' })}</div>
        ${F.btn(`RTTY 知识`, { variant: 'outline', small: true, noArrow: true, href: `#/pg_rtty`, act: 'go', board: 'pg_rtty' })}
      </div>
      <div class="s9-rtd-rx" aria-label="ITA2 字符帧示意：1 起始位、5 数据位、1.5 停止位；45.45 波特、170 Hz 频移，音频不上传">
        <div class="s9-rtd-rx-head">
          <span>ITA2 字符帧 / CHARACTER FRAME</span>
          <span class="s9-mono">7.5 符号</span>
        </div>
        <div class="s9-rtd-rx-default">
          <span class="s9-rtd-rx-label s9-mono">BAUD</span>
          <b class="s9-mono">45.45</b>
          <span class="s9-rtd-rx-def s9-mono">FIXED</span>
          <span class="s9-rtd-rx-lamp" aria-hidden="true"></span>
          <span class="s9-rtd-rx-lamp-label s9-mono">READY</span>
        </div>
        ${S9.rtdFrame()}
        <div class="s9-rtd-frame-legend" aria-hidden="true">
          <span data-span="1">起始</span>
          <span data-span="5">5 数据</span>
          <span data-span="1.5">1.5 停止</span>
        </div>
        <div class="s9-rtd-rx-grid">
          <div><span>频移</span><b class="s9-mono">170 Hz</b></div>
          <div><span>编码</span><b class="s9-mono">ITA2 · 5 位</b></div>
          <div><span>停止位</span><b class="s9-mono">1.5 符号</b></div>
          <div><span>音频上传</span><b class="s9-mono">0</b></div>
        </div>
      </div>
      ${F.note('字符帧只表示 1 起始 + 5 数据 + 1.5 停止的形态；数据位内容随字符而变，波形不是实测频谱。')}
    </div>
  </div>`;

  /* ---------- 01 调谐：唯一的输入参数 + 双音标尺 + 固定协议 ---------- */
  const setup = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rtd-setup-h">传号频率与解码器固定协议</h3>
    <div class="s9-rtd-setup-body">
      <div class="s9-rtd-mark">
        <div class="s9-rtd-k-row">
          <span class="s9-rtd-k">传号（Mark）频率，Hz（默认 2125）</span>
          <span class="s9-rtd-k-en s9-mono">MARK · Hz · 可改</span>
        </div>
        <div class="s9-rtd-field" aria-hidden="true">
          <span class="s9-rtd-field-input s9-mono">2125</span>
          <span class="s9-rtd-field-unit s9-mono">Hz</span>
          <span class="s9-rtd-field-def s9-mono">DEFAULT</span>
        </div>
        <p class="s9-rtd-hint">空号（Space）= 传号 + 170 Hz。</p>
        ${S9.rtdTone()}
        <p class="s9-rtd-note">只读：空号由解码器按 +170 Hz 推出，本页只填传号；标尺只表示双音间距，不是实测频谱。</p>
        <p class="s9-rtd-note">校验：传号须大于 0，且「传号 + 170 Hz」低于采样率的一半；不合法就不发往 Worker。</p>
      </div>
      <div class="s9-rtd-protocol">
        <div class="s9-rtd-k-row">
          <span class="s9-rtd-k">固定协议</span>
          <span class="s9-rtd-k-en s9-mono">FIXED · ${C.protocol} 项</span>
        </div>
        <div class="s9-rtd-rack" role="list" aria-label="解码器固定协议：45.45 波特、170 Hz 频移、ITA2 5 位、1.5 停止位">
          ${S9.RTD_PROTOCOL.map(S9.rtdProtocolRow).join('')}
        </div>
        <p class="s9-rtd-hint">这些不是本页参数：解码器按固定协议解调，本页只让用户改传号频率。</p>
        <div class="s9-rtd-lock">
          <span class="s9-rtd-lock-k s9-mono">FIXED</span>
          <div><b>波特 / 频移</b><span>45.45 Bd · 170 Hz，不可改</span></div>
          <div><b>编码 / 停止位</b><span>ITA2 5 位 · 1.5 停止，不可改</span></div>
        </div>
        <p class="s9-rtd-note">页面没有「波特率」「频移」或「编码」输入；设置只需要对上录音的传号频率。</p>
      </div>
    </div>
    <div class="s9-rtd-panel-foot">${F.note('唯一可改的是传号频率；其余四项来自 crates/rtty 的固定常量。')}</div>
  `, { className: 's9-rtd-setup', attrs: `aria-labelledby="rtd-setup-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 调谐 / SETUP', `${C.params} 个参数 · ${C.protocol} 项固定协议 · 默认 2125 Hz`) })}`;

  /* ---------- 02 收件口：空闲拖放区 + 读取 / 解码 / 错误三态 ---------- */
  const mini = (state, body) => `<div class="s9-rtd-mini" data-kind="${state.key}">
    <div class="s9-rtd-mini-head">
      <span class="s9-rtd-mini-no s9-mono" aria-hidden="true">${S9.rtdNo(S9.RTD_STATES.indexOf(state))}</span>
      <span class="s9-rtd-mini-name">${state.label} / ${state.en}</span>
    </div>
    <div class="s9-rtd-mini-body">${body}</div>
    <p class="s9-rtd-mini-note">${state.text}</p>
  </div>`;

  const reading = mini(S9.RTD_STATES[1], `<div class="s9-rtd-line">
    <i class="s9-rtd-spin" aria-hidden="true"></i>
    <span>正在读取文件…</span>
    <b class="s9-mono">0.0 s</b>
  </div>
  <div class="s9-rtd-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const decoding = mini(S9.RTD_STATES[2], `<div class="s9-rtd-line">
    <i class="s9-rtd-spin" aria-hidden="true"></i>
    <span>正在后台解码，请稍候…</span>
    <b class="s9-mono">1.4 s</b>
  </div>
  <div class="s9-rtd-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const error = mini(S9.RTD_STATES[3], `<div class="s9-rtd-mini-err-title">解码失败</div>
  ${F.alert('传号频率越界（须在 0 与采样率的一半之间）：{}', { tone: 'error' })}
  <div class="s9-rtd-mini-actions">${F.note('其余回执见 04。', { style: 'display: block' })}</div>`);

  const intake = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rtd-intake-h">录音上传与读取、解码、错误状态</h3>
    <div class="s9-rtd-intake-body">
      <div class="s9-rtd-dropcol">
        <div class="s9-rtd-drop">
          <span class="s9-rtd-drop-mark">${S9.rtdDropIcon()}</span>
          <span class="s9-rtd-drop-title">选择一段 RTTY 录音</span>
          <span class="s9-rtd-drop-hint">点击选择或拖拽音频文件到此处</span>
          <span class="s9-rtd-drop-meta s9-mono">WAV · 单文件 · ≤ ${C.limit}</span>
        </div>
        <div class="s9-rtd-drop-tags">${F.tag('WAV')}${F.tag(`≤ ${C.limit}`)}${F.tag('本机解码', { tone: 'green' })}</div>
        <p class="s9-rtd-intake-copy">上传一段 RTTY 录音（45.45 波特、170 Hz 频移、ITA2 编码）。解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。</p>
        <p class="s9-rtd-note">产品接受 .wav / audio/wav / audio/x-wav / audio/*；没有播放、剪辑、录音或批量上传。</p>
        <div class="s9-rtd-chain" aria-hidden="true">
          <span class="s9-rtd-chain-node"><b class="s9-mono">WAV</b><i>录音</i></span>
          <span class="s9-rtd-chain-arrow">→</span>
          <span class="s9-rtd-chain-node"><b class="s9-mono">WORKER</b><i>本机解码</i></span>
          <span class="s9-rtd-chain-arrow">→</span>
          <span class="s9-rtd-chain-node"><b class="s9-mono">TEXT</b><i>正文</i></span>
        </div>
      </div>
      <div class="s9-rtd-minis">
        ${reading}
        ${decoding}
        ${error}
      </div>
    </div>
    <div class="s9-rtd-panel-foot">${F.note('空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取和解码都显示已用时与取消，取消后回到空闲。')}</div>
  `, { className: 's9-rtd-intake', attrs: `aria-labelledby="rtd-intake-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 收件口 / INTAKE', '空闲 · 读取 · 解码 · 错误') })}`;

  /* ---------- 03 结果：会话条 + 电传纸带 + 三项读法 ---------- */
  const result = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rtd-result-h">解码结果：文件名、传号快照与正文</h3>
    ${F.sessionBar({
      prefix: 'rtd',
      mark: S9.rtdWave(),
      label: '输入文件 / INPUT',
      name: 'recording.wav',
      meta: [
        {
          kind: 'mark-read',
          html: '<span class="s9-rtd-session-label">本次传号 / MARK</span><b class="s9-mono">2125 Hz</b>',
        },
        { kind: 'chip', text: '结果' },
      ],
      action: F.btn('解码其他文件', { variant: 'outline', small: true, noArrow: true }),
    })}
    <div class="s9-rtd-result-body">
      <div class="s9-rtd-tape">
        <div class="s9-rtd-tape-head">
          <span class="s9-mono">TRANSCRIPT / 正文</span>
          <span class="s9-rtd-tape-flag s9-mono">保留换行 · 长行断行</span>
        </div>
        <pre>（示例文本 · 非真实解码结果）
CQ CQ DE BG1AAA BG1AAA
599 599 K
73 ES GL</pre>
      </div>
      <div class="s9-rtd-readout">
        <div class="s9-rtd-readout-row">
          <span class="s9-mono">FILE</span>
          <b>文件名</b>
          <span>来自所选文件，原样显示</span>
        </div>
        <div class="s9-rtd-readout-row">
          <span class="s9-mono">MARK</span>
          <b>本次传号</b>
          <span>解码那一刻的输入快照；之后改输入不改这里</span>
        </div>
        <div class="s9-rtd-readout-row">
          <span class="s9-mono">TEXT</span>
          <b>正文</b>
          <span>Worker 原文，保留换行，不截断</span>
        </div>
      </div>
    </div>
    <div class="s9-rtd-panel-foot">${F.note('结果行按产品格式「文件名 · 传号 N Hz」；示例文件名与示例文本只画版式，不是产品预置数据。没有复制 / 下载 / 分享按钮。')}</div>
  `, { className: 's9-rtd-result', attrs: `aria-labelledby="rtd-result-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 结果 / RESULT', '结果态 · 替换输入区') })}`;

  /* ---------- 04 回执：页面 / 解码器 / 会话 ---------- */
  const receipt = (e, i) => F.receiptRow('rtd', e, { index: i });

  const decoderRow = (e, i) => `<div class="s9-rtd-dec-row" data-kind="${e.key}">
    <span class="s9-rtd-dec-no s9-mono" aria-hidden="true">D${i + 1}</span>
    <div class="s9-rtd-dec-main">
      <b>${e.label}</b>
      <p>${e.text}</p>
      ${e.extra ? `<p>${e.extra}</p>` : ''}
    </div>
  </div>`;

  const sessionLine = (e, i) => F.receiptRow('rtd', e, { index: i, session: true });

  const receipts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rtd-receipts-h">页面、解码器与会话的错误回执</h3>
    <div class="s9-rtd-receipts-body">
      <div class="s9-rtd-err-col">
        <div class="s9-rtd-col-head">
          <span class="s9-mono">页面 / PAGE</span>
          <b class="s9-mono">${C.pageErrors}</b>
        </div>
        ${S9.RTD_PAGE_ERRORS.map(receipt).join('')}
      </div>
      <div class="s9-rtd-err-col">
        <div class="s9-rtd-col-head">
          <span class="s9-mono">解码器 / DECODER</span>
          <b class="s9-mono">${C.decoderErrors}</b>
        </div>
        ${S9.RTD_DECODER_ERRORS.map(decoderRow).join('')}
      </div>
      <div class="s9-rtd-err-col">
        <div class="s9-rtd-col-head">
          <span class="s9-mono">会话 / SESSION</span>
          <b class="s9-mono">${C.sessionErrors}</b>
        </div>
        ${S9.RTD_SESSION_ERRORS.map(sessionLine).join('')}
        <div class="s9-rtd-bus" aria-hidden="true">
          <span class="s9-rtd-bus-label s9-mono">共同错误位 / ONE SLOT</span>
          <div class="s9-rtd-bus-line">
            <span>页面 ${C.pageErrors}</span>
            <span>解码器 ${C.decoderErrors}</span>
            <span>会话 ${C.sessionErrors}</span>
          </div>
          <div class="s9-rtd-bus-flow">
            <i>→</i><b class="s9-mono">ERROR</b><i>→</i><span>ErrorState</span>
          </div>
        </div>
        <div class="s9-rtd-local">${F.tag('Web Worker')}${F.tag('音频不上传', { tone: 'green' })}${F.tag(`${C.limit} 上限`)}</div>
        <p class="s9-rtd-note">三种回执共用同一个错误位：页面每次只显示当前的一条；本板并置全部文案。没有重试按钮，重新选择文件即可。</p>
      </div>
    </div>
    <div class="s9-rtd-panel-foot">${F.note('页面回执逐字来自 tools.json；解码器回执由 Worker 错误码经 decode_worker 取词条；会话回执来自 DecodeSession。文件过大在读取前拦截，传号越界在提交前解析、Worker 再复核；占位符 {} 不写死示例值。')}</div>
  `, { className: 's9-rtd-receipts', attrs: `aria-labelledby="rtd-receipts-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('04 回执 / RECEIPTS', `${C.pageErrors} 页面 · ${C.decoderErrors} 解码器 · ${C.sessionErrors} 会话`) })}`;

  /* ---------- 05 页尾：路由外壳没有追加任何块 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-rtd-after-body">
      <div class="s9-rtd-after-cell">
        <span class="s9-mono">自测</span>
        <b>${S9.RTD_SHELL.quiz} · 未登记</b>
        <p>/rtty-decode 不在 topic_quiz::TOPIC_TOPS，路由外壳不追加自测。</p>
      </div>
      <div class="s9-rtd-after-cell">
        <span class="s9-mono">相关主题</span>
        <b>${S9.RTD_SHELL.related} · 未登记</b>
        <p>/rtty-decode 不在 related::RELATED，路由外壳不追加相关主题。</p>
      </div>
      <div class="s9-rtd-after-cell">
        <span class="s9-mono">溯源行</span>
        <b>${S9.RTD_SHELL.provenance} · 未挂载</b>
        <p>RttyDecoderPage 没有挂 ProvenanceNote，页尾没有来源行。</p>
      </div>
    </div>
    <div class="s9-rtd-panel-foot">${F.note('产品页在这里没有内容；本板不补题库、不画假链接。')}</div>
  `, { className: 's9-rtd-after', attrs: `${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead('05 页尾 / AFTER', '0 块 · 未登记外壳') })}`;

  /* ---------- 设计板专用：状态与空态 ---------- */
  const states = [
    ['空闲', '传号频率与拖放区可操作；无结果、无错误', '默认'],
    ['读取', '「正在读取文件…」+ 已用时 + 取消；拖放区隐藏', '子阶段'],
    ['解码', '「正在后台解码，请稍候…」+ 已用时 + 取消；拖放区隐藏', '子阶段'],
    ['结果', '文件名 + 传号快照 + 正文 +「解码其他文件」', '替换输入区'],
    ['传号越界', '错误回执；不发往 Worker；参数仍在', '页面回执'],
    ['文件过大', '错误回执；文件不被读取；参数仍在', '页面回执'],
    ['超时', '错误回执；Worker 已终止；参数仍在', '页面回执'],
    ['未识别信号', '错误回执；解码器没有解出像样文本', '解码器回执'],
    ['通用失败', '错误回执；协议错误 / Worker 异常', '页面回执'],
    ['取消', '回到空闲；清空文件名 / 错误；结果在 start 时已清空', '操作'],
    ['传号快照', '解码后改输入框不改结果行的「传号 N Hz」', '结果分支'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n === '默认' ? 'accent' : '')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('未选文件不预置文本；失败显示错误而不是空文本；没解出像样文本时解码器回「未识别出有效的 RTTY 信号」，不显示空结果。取消是正常出口，不留下文件名、结果或错误。', { tone: 'info' })}
      <div class="s9-rtd-table-wrap" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('五态来自 DecodeSession 的真实分支；传号越界 / 文件过大 / 超时 / 通用失败是页面回执，未识别信号等是解码器回执。设计板并置快照，产品每次只显示一种。')}
    `, { className: 's9-rtd-states', attrs: `data-rtd-board-only="1"`, bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 五态 + 四种页面回执 + 解码器与取消`) })}`;

  /* ---------- 设计板专用：版式状态 ---------- */
  const wire = (kind) => `<div class="s9-rtd-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-rtd-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-rtd-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-rtd-layouts">
      ${layoutCard('桌面', '', '≥ 1200px', '页头左文右 340px 字符帧；01 传号 1.05fr / 固定协议 .95fr；02 拖放区 1.08fr / 三态 1fr；03 纸带整宽，读法三列；04 回执三列；05 三格。', 'desktop')}
      ${layoutCard('平板', 'blue', '1024–1199px', '页头纵排，字符帧整宽；01 / 02 / 04 全部单列；03 读法三列收窄，纸带仍是整宽。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '会话条换行；纸带字号 12px；回执行与读法单列；01 / 02 / 04 / 05 全部单列。', 'mobile')}
      ${layoutCard('状态', 'gold', '5 种', '空闲 → 读取 → 解码 → 结果；错误是并列分支。产品每次只显示一种，设计板并置快照。', 'states')}
    </div>
    <div class="s9-rtd-layouts-foot">${F.note('本页没有筛选、排序、详情抽屉、历史、收藏、导出或复制；「状态」只有会话状态机与版式重排。')}</div>
  `, { className: 's9-rtd-layouts-panel', attrs: `data-rtd-board-only="1"`, rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 5 种状态') })}`;

  /* ---------- 设计板专用：数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-rtd-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 分组 / 签名；产品 PageSignature 为 Lab', 'crates/core/src/registry.rs · interaction.rs · S9.ROUTES', F.badge('已登记', 'accent')],
          [F.mono('上传入口'), `${C.upload} 个拖放区；accept .wav,audio/wav,audio/x-wav,audio/*；上限 8 MiB`, 'FileDropZone + decode_session::MAX_UPLOAD_BYTES', F.badge('本机读取')],
          [F.mono('调谐参数'), `${C.params} 个数字输入（Decimal）；默认 2125 Hz；须 > 0 且传号 + 170 Hz 低于 Nyquist`, 'rtty_decoder_page.rs · NumberField', F.badge('用户输入', 'accent')],
          [F.mono('固定协议'), `${C.protocol} 项：45.45 Bd / 170 Hz / ITA2 5 位 / 1.5 停止位`, 'crates/rtty/src/lib.rs::{BAUD, SHIFT_HZ, STOP_BITS, LTRS, FIGS}', F.badge('固定常量')],
          [F.mono('会话状态'), 'reading / processing / elapsed / cancel / reset', 'DecodeSession（decode_session.rs）', F.badge('本地异步')],
          [F.mono('解码结果'), 'text（Worker 原文，保留换行）', 'rtty_worker.rs::parse_message', F.badge('随文件可得', 'accent')],
          [F.mono('解码器'), 'public/decode-worker.js + public/rtty-worker/*', 'Web Worker · 音频不上传', F.badge('本机')],
          [F.mono('错误回执'), `${C.pageErrors} 页面 + ${C.decoderErrors} 解码器 + ${C.sessionErrors} 会话：传号越界 / 文件过大 / 超时 / 通用失败 / 未识别信号 / WAV 解析 / 模块故障 / 读取失败 / Worker 创建失败`, 'data/i18n/{zh,en,es}/{tools,radio}.json · decode_worker.rs', F.badge('界面词典', 'accent')],
          [F.mono('空态策略'), '未选文件不预置文本；失败显示错误而不是空文本；解不出像样文本时回 no-signal', '页面状态机 + rtty_worker.rs', F.badge('必须保持')],
          [F.mono('页尾'), '自测 0 题 / 相关主题 0 条 / 溯源行 0 条', 'topic_quiz / related / ProvenanceNote 均未登记', F.badge('不适用')],
          [F.mono('多语言'), '页面文案经 t() / tf() 取界面词典（en / es）', 'data/i18n/*/{tools,common,radio,exam}.json', F.badge('译文层')],
          [F.mono('搜索'), '标题与分组进入 core::search；搜索是外壳能力', 'crates/core/src/search.rs', F.badge('外壳')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；音频不出浏览器', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('派生层'), '字符帧、双音标尺、五态快照、纸带、三项读法与回执分组', '设计板呈现 · 不改写 Worker 结果', F.badge('派生')],
          [F.mono('示例数据'), 'recording.wav +「示例文本」+ 传号 2125 Hz', '设计板示意样本 · 非业务读数', F.badge('示意样本')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('字符帧、双音标尺、五态快照与回执分组都是版式层：核心提供的是传号输入、固定协议常量与 Worker 返回的 text；不新增波特、带宽、频谱或自动识别。')}
    ${F.note('页尾自测 / 相关主题 / 溯源行未登记，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-rtd-contract', attrs: `data-rtd-board-only="1"`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 设计板专用：改版对照 ---------- */
  const changed = [
    ['页头', '标题 + 一行副标题，右侧一个「RTTY 知识」按钮', '身份 + **ITA2 字符帧卡** + 4 项计数 + 读法 + 能力边界'],
    ['说明', '一张通栏说明卡，三句话混在一起', '**01 调谐**的传号说明与 **02 收件口**的本机说明；三句拆到对应位置'],
    ['参数', '标签 + 320px 输入框 + 一行灰字「空号 = 传号 + 170 Hz」', '**传号频率台**：默认值 chip + 双音标尺 + 170 Hz 推导 + 校验条件'],
    ['固定协议', '只出现在说明句里的「45.45 波特、170 Hz 频移、ITA2」', '**4 行固定协议架**：波特 / 频移 / 编码 / 停止位，全部标「固定」'],
    ['上传', '148 / 122px 虚线框 + 两行字', '**收件口**：波形图标、WAV / 单文件 / 8 MiB、本机解码标签、原文说明'],
    ['读取 / 解码', '一行 spinner + 已用时 + 取消', '**两张状态卡**并置：读取… / 后台解码…；都保留已用时与取消'],
    ['错误', '一条红色横条，只有当前错误', '**错误态卡** + **4 页面回执** + **6 解码器回执** + **2 会话回执**，占位符不写死'],
    ['结果', '文件名 + 一行重置 + 一块 pre 文本', '**会话条**（文件 + 传号快照）+ **电传纸带** + **FILE / MARK / TEXT 三项读法**'],
    ['传号快照', '结果行里的「传号 N Hz」埋在 12px 灰字里', '**独立读数**：明确「解码那一刻的输入快照；之后改输入不改这里」'],
    ['页尾', '没有内容，读者不知道是结束还是缺失', '**05 页尾**：自测 0 / 相关 0 / 溯源 0，三项都写明未登记'],
    ['手机', '说明 88px、配置 289px；270 / 261px 的输入与拖放同列堆叠', '字符帧整宽、协议架单列、状态卡单列、纸带 12px；0 横向滚'],
    ['能力', '1 个上传口 + 1 个参数 + 5 种状态', '**一条不多**：无播放 / 剪辑 / 下载 / 复制 / 历史 / 收藏 / 自动识别 / 服务端上传'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-rtd-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-rtty-decode-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-rtd-changed', attrs: `data-rtd-board-only="1"`, rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 12 条') })}`;

  /* ---------- 设计板专用：族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-rtd-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 调谐 → 02 收件口（拖放 + 状态快照）→ 03 结果 → 04 回执 → 05 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.frame · F.panel · F.panelHead · F.tag · F.badge · F.alert · F.btn · F.table · F.note · F.iconSvg'],
          ['差异清单', `本页 = ${C.params} 个传号输入 + ${C.protocol} 项只读固定协议 + 1 个上传口 + ${C.states} 种状态 + ${C.allErrors} 条错误回执；无搜索、筛选、详情、导出、历史或本地存储。`],
          ['相邻页面', '/rtty RTTY / PSK31 速查；/navtex-decode NAVTEX 解码；/dominoex-decode DominoEX 解码；/psk-decode PSK31 解码；/modes 数字模式。本页只解 RTTY WAV。'],
          ['覆盖路由', '/rtty-decode · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-rtd-family', attrs: `data-rtd-board-only="1"`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-TL', 'tools 族 · 单文件解码') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-rtd-page" data-route-board="pg_rtty_decode" data-sig="lab" data-data-source="${escText(contract.source)}" data-availability="${escText(contract.availability)}" data-api="0">
    ${head}
    ${setup}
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
