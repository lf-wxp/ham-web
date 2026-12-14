/* S9 CONSOLE · s9/src/pages/pg_psk_decode.js · PSK31 解码器（/psk-decode）页面级板
   功能基线：crates/app/src/pages/psk_decode.rs（单文件主线程解码：读 WAV → parse_wav →
   ham_web_core::psk31::decode_psk31 → 文本；没有 Web Worker / 取消 / 超时 / 已用时）
   + crates/core/src/psk31.rs（31.25 Bd / 8000 Hz 工作采样 / 256 采样每符号 / Varicode）
   + crates/wav/src/lib.rs（PCM 8/16/24/32 与 IEEE float 32/64；4–384 kHz）
   + crates/app/src/ui/{file_drop_zone,number_field}.rs
   + crates/core/src/related.rs（/psk-decode 的 3 条相关主题，由路由外壳追加）
   + data/i18n/{zh,en,es}/{radio,tools}.json 的页面文案。
   版面：页头（相位星座 + Varicode 例）→ 01 调谐（唯一载波输入 + 4 项固定协议）
        → 02 收件口（空闲 / 解码 / 错误三态）→ 03 结果（纸带 + 解码链）
        → 04 回执（3 类 + 同一错误位）→ 05 页尾（自测 0 / 相关 3 / 溯源 0）
        → 状态 / 版式 / 数据契约 / 改版 / 族级。
   「psk31.wav」与「示例文本」是设计板示意样本，不是产品预置数据；
   1000 Hz、13 条页面文案与 3 类回执都是页面 / 词典 / 解码器的逐字快照。
   真实口径与差异见 docs/design/modern/s9-psk31-decoder-page-redesign.md。 */

/* 四项固定协议来自 crates/core/src/psk31.rs 的常量与模块注释。 */
S9.PSK_PROTOCOL = [
  { label: '调制', value: 'BPSK', unit: '差分', en: 'DIFFERENTIAL' },
  { label: '波特', value: '31.25', unit: 'Bd', en: 'BAUD' },
  { label: '编码', value: 'Varicode', unit: '变长', en: '00 SEPARATED' },
  { label: '内部采样', value: '8', unit: 'kHz', en: 'WORK RATE · 256 采样/符号' },
];

/* 产品只有四种页面状态：空闲 / 解码 / 错误 / 结果。
   读取与解码共用 processing 一位；错误态与结果态都替换输入区。 */
S9.PSK_STATES = [
  { key: 'idle', label: '空闲', en: 'IDLE', text: '载波输入与拖放区可操作；无结果、无错误。' },
  { key: 'decoding', label: '解码', en: 'DECODING', text: '「正在解码，请稍候…」；输入区隐藏，没有取消、用时或进度百分比。' },
  { key: 'error', label: '错误', en: 'ERROR', text: '「解码失败」+ 具体原因；输入区隐藏，本设计保留「重新选择录音」出口。' },
  { key: 'result', label: '结果', en: 'RESULT', text: '替换输入区：文件名、正文与「重新选择」。' },
];

/* 三类回执逐字来自 psk_decode.rs 与 radio.json；
   标题一律是「解码失败」，页面每次只显示当前一条。 */
S9.PSK_ERRORS = [
  {
    key: 'read',
    label: '读取失败',
    trigger: 'read_file_bytes 拒绝',
    text: '详情是浏览器原文（文件不可读 / 读取被拒绝）；页面不翻译。',
    note: '没有文件过大拦截；读取失败才进入这一条。',
  },
  {
    key: 'wav',
    label: '不是 WAV',
    trigger: 'parse_wav 失败',
    text: '不是有效的 WAV 文件',
    note: 'NotWav / UnsupportedFormat / NoAudio / Truncated 四类解析错误在页面上合并成同一句。',
  },
  {
    key: 'no-text',
    label: '未解出文本',
    trigger: 'decode_psk31 返回空串',
    text: '未解出文本，请确认是 PSK31 音频（BPSK），或调整载波频率。',
    note: '采样太短、载波 ≤ 0 或没有可解的 Varicode 时都走这一条；不会出现空结果框。',
  },
];

/* 外壳：自测未登记；相关主题 3 条；页面未挂 ProvenanceNote。 */
S9.PSK_SHELL = {
  quiz: 0,
  related: 3,
  provenance: 0,
};

S9.PSK_RELATED = [
  { label: '数字模式', board: 'knowledge', href: '#/knowledge' },
  { label: 'RTTY / PSK31', board: 'pg_rtty', href: '#/pg_rtty' },
  { label: 'PSK Reporter', board: 'pg_psk_reporter', href: '#/pg_psk_reporter' },
];

S9.PSK_COUNT = {
  params: 1,
  protocol: S9.PSK_PROTOCOL.length,
  states: S9.PSK_STATES.length,
  receipts: S9.PSK_ERRORS.length,
  related: S9.PSK_SHELL.related,
};

S9.pskNo = (i) => String(i + 1).padStart(2, '0');

/* 差分 BPSK 的两个相位点：位 1 保持相位，位 0 反转 180°。 */
S9.pskConstellation = () => `<div class="s9-psk-const" role="img" aria-label="差分 BPSK 相位星座示意：两个相位点相隔 180 度；位 1 保持相位，位 0 反转 180 度">
  <span class="s9-psk-const-axis" data-axis="i" aria-hidden="true"></span>
  <span class="s9-psk-const-axis" data-axis="q" aria-hidden="true"></span>
  <span class="s9-psk-const-chord" aria-hidden="true"></span>
  <span class="s9-psk-const-dot" data-phase="0" aria-hidden="true"></span>
  <span class="s9-psk-const-dot" data-phase="180" aria-hidden="true"></span>
  <span class="s9-psk-const-label s9-mono" data-phase="0" aria-hidden="true">0°</span>
  <span class="s9-psk-const-label s9-mono" data-phase="180" aria-hidden="true">180°</span>
  <span class="s9-psk-const-center s9-mono" aria-hidden="true">I/Q</span>
</div>`;

/* Varicode 例：C = 10101101，字符间至少两个 0，Q = 111011101。
   只画变长与 00 分隔的结构，不是完整编码表。 */
S9.pskVaricode = () => {
  const bits = (s) => s
    .split('')
    .map((b) => `<span class="s9-psk-vari-bit" data-bit="${b}"></span>`)
    .join('');
  return `<div class="s9-psk-vari" role="img" aria-label="Varicode 变长编码示例：C 等于 10101101，字符间至少两个 0，Q 等于 111011101">
    <div class="s9-psk-vari-head">
      <span class="s9-mono">VARICODE 例 / C · 00 · Q</span>
      <span class="s9-mono">变长编码</span>
    </div>
    <div class="s9-psk-vari-bits" aria-hidden="true">
      ${bits('10101101')}
      <span class="s9-psk-vari-sep s9-mono">00</span>
      ${bits('111011101')}
    </div>
    <div class="s9-psk-vari-legend" aria-hidden="true">
      <span>C = 10101101</span>
      <span>字符间至少两个 0</span>
      <span>Q = 111011101</span>
    </div>
  </div>`;
};

/* 载波范围尺：200–3000 Hz，默认 1000 Hz 在 28.57% 处；只表示范围，不是频谱。 */
S9.pskCarrier = () => `<div class="s9-psk-carrier" role="img" aria-label="载波频率范围示意：可调 200 到 3000 Hz，步进 10 Hz，默认 1000 Hz">
  <div class="s9-psk-carrier-head">
    <span class="s9-mono">CARRIER / 200–3000 Hz</span>
    <span class="s9-psk-carrier-step s9-mono">STEP 10</span>
  </div>
  <div class="s9-psk-carrier-track" aria-hidden="true">
    <span class="s9-psk-carrier-band"></span>
    <span class="s9-psk-carrier-mark" data-freq="default"></span>
    <span class="s9-psk-carrier-flag s9-mono">1000 · DEFAULT</span>
  </div>
  <div class="s9-psk-carrier-axis s9-mono" aria-hidden="true">
    <span>200</span><span>1000</span><span>2000</span><span>3000 Hz</span>
  </div>
</div>`;

/* 拖放区的波形图标：三条递进的弧，与产品 FileDropZone 的 AudioLines 图标同义。 */
S9.pskDropIcon = () => `<svg class="s9-psk-drop-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M3 12c2.5-5 5-5 7.5 0s5 5 7.5 0"></path>
  <path d="M5.5 17c2-4 4-4 6 0s4 4 6 0"></path>
  <path d="M8 7c1.5-3 3-3 4.5 0s3 3 4.5 0"></path>
</svg>`;

/* 结果会话条的小相位图标：两个相位点 + 一条弦，表示「差分相位」。 */
S9.pskWave = () => `<svg viewBox="0 0 64 20" fill="none" aria-hidden="true">
  <circle cx="10" cy="10" r="2.2" fill="currentColor"></circle>
  <circle cx="54" cy="10" r="2.2" fill="currentColor" opacity=".55"></circle>
  <path d="M12 10h40" stroke="currentColor" stroke-width="1" stroke-dasharray="2 3" opacity=".65"></path>
</svg>`;

S9.pskProtocolRow = (p, i) => `<div class="s9-psk-proto" role="listitem">
  <span class="s9-psk-proto-no s9-mono" aria-hidden="true">${S9.pskNo(i)}</span>
  <span class="s9-psk-proto-label">${escText(p.label)}<i class="s9-mono">${p.en}</i></span>
  <b class="s9-psk-proto-value s9-mono">${p.value}<small>${p.unit}</small></b>
  <span class="s9-psk-proto-flag">固定</span>
</div>`;

S9.B.pg_psk_decode = () => {
  const C = S9.PSK_COUNT;
  const contract = S9.routeDataContract('/psk-decode', 'toolCalc');

  /* ---------- 页头：身份 + 相位星座卡 ---------- */
  const head = `<div class="s9-psk-head" ${S9.attrI(1)}>
    <div class="s9-psk-head-main">
      <span class="s9-psk-kicker s9-mono">TOOLS / DECODE · BPSK PHASE DESK</span>
      <div class="s9-psk-title-row">
        <h2 class="s9-h s9-psk-title">PSK31 解码器</h2>
        <span class="s9-psk-title-en s9-mono">BPSK · 31.25 BAUD · VARICODE</span>
        <span class="s9-psk-count s9-mono">
          <span>${C.params} 参数<i>·</i></span>
          <span>${C.protocol} 固定项<i>·</i></span>
          <span>${C.states} 状态<i>·</i></span>
          <span>${C.receipts} 回执</span>
        </span>
      </div>
      <p class="s9-psk-sub">BPSK 31.25 波特 · Varicode · 纯本地解码</p>
      <p class="s9-psk-scope">本页只做「填载波频率 → 选 WAV → 读取 → 解码 → 读文本」：差分 BPSK、31.25 波特、Varicode 与 8 kHz 工作采样都是解码器的固定协议，页面只有载波频率一个输入；没有播放、剪辑、下载、复制、历史或服务端上传。解码跑在页面主线程（不走 Web Worker），所以没有取消、超时或已用时；读取与解码共用一句「正在解码，请稍候…」。页尾只有外壳追加的 3 条相关主题。</p>
    </div>
    <div class="s9-psk-head-side">
      <div class="s9-psk-head-tools">
        <div class="s9-psk-tags">${F.tag('LOCAL · 本机')}${F.tag('MAIN · 主线程', { tone: 'blue' })}${F.tag('SIG · LAB', { tone: 'blue' })}</div>
        ${F.btn(`数字模式速查`, { variant: 'outline', small: true, noArrow: true, href: `#/knowledge`, act: 'go', board: 'knowledge' })}
      </div>
      <div class="s9-psk-rx" role="group" aria-label="差分 BPSK 相位星座与 Varicode 示例；31.25 波特、默认载波 1000 Hz，音频不上传">
        <div class="s9-psk-rx-head">
          <span>BPSK 相位星座 / PHASE PLANE</span>
          <span class="s9-mono">31.25 Bd</span>
        </div>
        <div class="s9-psk-rx-top">
          ${S9.pskConstellation()}
          <div class="s9-psk-const-rule">
            <span data-bit="1"><b class="s9-mono">1</b>保持相位</span>
            <span data-bit="0"><b class="s9-mono">0</b>反转 180°</span>
            <p>差分判决：相邻符号点积 ≥ 0 记为 1。</p>
          </div>
        </div>
        ${S9.pskVaricode()}
        <div class="s9-psk-rx-grid">
          <div><span>载波默认</span><b class="s9-mono">1000 Hz</b></div>
          <div><span>内部采样</span><b class="s9-mono">8 kHz</b></div>
          <div><span>每符号</span><b class="s9-mono">256 采样</b></div>
          <div><span>音频上传</span><b class="s9-mono">0</b></div>
        </div>
      </div>
      ${F.note('相位星座只表示差分 BPSK 的两个相位：位 1 保持、位 0 反转 180°；Varicode 例只画变长与「00」分隔，不是本页可编辑的编码表。')}
    </div>
  </div>`;

  /* ---------- 01 调谐：唯一的载波输入 + 范围尺 + 4 项固定协议 ---------- */
  const setup = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="psk-setup-h">载波频率与解码器固定协议</h3>
    <div class="s9-psk-setup-body">
      <div class="s9-psk-carrier-col">
        <div class="s9-psk-k-row">
          <span class="s9-psk-k">载波频率（Hz）</span>
          <span class="s9-psk-k-en s9-mono">CARRIER · Hz · 可改</span>
        </div>
        <div class="s9-psk-field" aria-hidden="true">
          <span class="s9-psk-field-input s9-mono">1000</span>
          <span class="s9-psk-field-unit s9-mono">Hz</span>
          <span class="s9-psk-field-def s9-mono">DEFAULT</span>
        </div>
        <p class="s9-psk-hint">产品原文：载波频率通常为 1000 Hz，若解不出文字可微调。</p>
        ${S9.pskCarrier()}
        <p class="s9-psk-note">输入框带 min 200 / max 3000 / step 10；超过 3000 会被夹到 3000，最小值不在输入时强制。页面只接受可解析为数字的值。</p>
        <p class="s9-psk-note">本页按这个固定载波解调，不做自动频偏搜索（core 里有 decode_psk31_auto，但页面没有接线）。</p>
      </div>
      <div class="s9-psk-protocol-col">
        <div class="s9-psk-k-row">
          <span class="s9-psk-k">固定协议</span>
          <span class="s9-psk-k-en s9-mono">FIXED · ${C.protocol} 项</span>
        </div>
        <div class="s9-psk-rack" role="list" aria-label="解码器固定协议：差分 BPSK、31.25 波特、Varicode、8 kHz 内部采样">
          ${S9.PSK_PROTOCOL.map(S9.pskProtocolRow).join('')}
        </div>
        <p class="s9-psk-hint">这些不是本页参数：解码器按固定协议解调，本页只让用户改载波频率。</p>
        <div class="s9-psk-lock">
          <span class="s9-psk-lock-k s9-mono">FIXED</span>
          <div><b>调制 / 波特</b><span>差分 BPSK · 31.25 Bd，不可改</span></div>
          <div><b>编码 / 采样</b><span>Varicode · 8 kHz 内部采样，不可改</span></div>
        </div>
        <p class="s9-psk-note">页面没有波特率、频偏、编码或采样率输入；唯一可改的是载波频率。</p>
      </div>
    </div>
    <div class="s9-psk-panel-foot">${F.note('唯一可改的是载波频率；其余四项来自 crates/core/src/psk31.rs 的固定常量。范围尺只表示可调区间，不是实测频谱。')}</div>
  `, { className: 's9-psk-setup', attrs: `aria-labelledby="psk-setup-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 调谐 / SETUP', `${C.params} 个参数 · ${C.protocol} 项固定协议 · 默认 1000 Hz`) })}`;

  /* ---------- 02 收件口：拖放区 + 空闲 / 解码 / 错误三态 ---------- */
  const mini = (state, body) => `<div class="s9-psk-mini" data-kind="${state.key}">
    <div class="s9-psk-mini-head">
      <span class="s9-psk-mini-no s9-mono" aria-hidden="true">${S9.pskNo(S9.PSK_STATES.indexOf(state))}</span>
      <span class="s9-psk-mini-name">${state.label} / ${state.en}</span>
    </div>
    <div class="s9-psk-mini-body">${body}</div>
    <p class="s9-psk-mini-note">${state.text}</p>
  </div>`;

  const idle = mini(S9.PSK_STATES[0], `<div class="s9-psk-line">
    <span>载波</span><b class="s9-mono">1000 Hz</b>
    <span class="s9-psk-mini-flag s9-mono">READY</span>
  </div>
  <div class="s9-psk-line">
    <span>录音</span><b class="s9-mono">未选择</b>
  </div>
  <div class="s9-psk-mini-actions">${F.btn('选择录音', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const decoding = mini(S9.PSK_STATES[1], `<div class="s9-psk-line">
    <i class="s9-psk-spin" aria-hidden="true"></i>
    <span>正在解码，请稍候…</span>
    <b class="s9-mono">主线程</b>
  </div>
  <div class="s9-psk-mini-actions">${F.note('无取消 · 无用时 · 无进度百分比', { style: 'display: block' })}</div>`);

  const error = mini(S9.PSK_STATES[2], `<div class="s9-psk-mini-err-title">解码失败</div>
  ${F.alert('未解出文本，请确认是 PSK31 音频（BPSK），或调整载波频率。', { tone: 'error' })}
  <div class="s9-psk-mini-actions">${F.btn('重新选择录音', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const intake = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="psk-intake-h">录音上传与解码、错误状态</h3>
    <div class="s9-psk-intake-body">
      <div class="s9-psk-dropcol">
        <div class="s9-psk-drop">
          <span class="s9-psk-drop-mark">${S9.pskDropIcon()}</span>
          <span class="s9-psk-drop-title">选择 PSK31 录音（WAV）</span>
          <span class="s9-psk-drop-hint">点击选择或拖拽音频文件到此处</span>
          <span class="s9-psk-drop-meta s9-mono">WAV · 单文件 · 本机读取</span>
        </div>
        <div class="s9-psk-drop-tags">${F.tag('WAV')}${F.tag('PCM / FLOAT')}${F.tag('主线程解码', { tone: 'blue' })}${F.tag('音频不上传', { tone: 'green' })}</div>
        <p class="s9-psk-intake-copy">上传一段 PSK31 音频（短波下边带解调后的 WAV），即可在浏览器本地解调出文本。 载波频率通常为 1000 Hz，若解不出文字可微调。音频不会上传到服务器。</p>
        <p class="s9-psk-note">产品接受 .wav / audio/wav / audio/x-wav / audio/*；没有播放、剪辑、录音或批量上传。页面没有显式大小上限，读取失败时把浏览器原文显示在错误态。</p>
        <p class="s9-psk-note">WAV 解析支持 PCM 8 / 16 / 24 / 32 位与 IEEE float 32 / 64 位，采样率 4–384 kHz。</p>
        <div class="s9-psk-chain" role="group" aria-label="解码链路：WAV 录音在本机主线程解码为文本">
          <span class="s9-psk-chain-node"><b class="s9-mono">WAV</b><i>录音</i></span>
          <span class="s9-psk-chain-arrow" aria-hidden="true">→</span>
          <span class="s9-psk-chain-node"><b class="s9-mono">MAIN</b><i>主线程 DSP</i></span>
          <span class="s9-psk-chain-arrow" aria-hidden="true">→</span>
          <span class="s9-psk-chain-node"><b class="s9-mono">TEXT</b><i>正文</i></span>
        </div>
      </div>
      <div class="s9-psk-minis">
        ${idle}
        ${decoding}
        ${error}
      </div>
    </div>
    <div class="s9-psk-panel-foot">${F.note('空闲态是唯一可操作区；解码 / 错误是同一区域的静态快照，产品每次只显示一种。错误态旧页会替换输入区且没有出口；本设计保留「重新选择录音」，复用同一个拖放区与 reset，不新增解码能力。')}</div>
  `, { className: 's9-psk-intake', attrs: `aria-labelledby="psk-intake-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 收件口 / INTAKE', '空闲 · 解码 · 错误') })}`;

  /* ---------- 03 结果：会话条 + 相位纸带 + 三项读法 + 解码链 ---------- */
  const chainSteps = [
    ['01', '重采样'],
    ['02', 'I/Q 下变频'],
    ['03', 'FIR 低通'],
    ['04', '符号积分'],
    ['05', '差分判决'],
    ['06', 'Varicode'],
  ];
  const chain = `<div class="s9-psk-chain-grid" role="list" aria-label="解码链：重采样、I/Q 下变频、FIR 低通、符号积分、差分判决、Varicode">
    ${chainSteps.map(([no, label]) => `<div class="s9-psk-chain-step" role="listitem">
      <span class="s9-mono" aria-hidden="true">${no}</span>
      <b>${label}</b>
    </div>`).join('')}
  </div>`;

  const result = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="psk-result-h">解码结果：文件名与正文</h3>
    ${F.sessionBar({
      prefix: 'psk',
      mark: S9.pskWave(),
      label: '输入文件 / INPUT',
      name: 'psk31.wav',
      meta: [
        {
          kind: 'read',
          html: '<span class="s9-psk-session-label">解码 / DECODE</span><b class="s9-mono">主线程 · 本机</b>',
        },
        { kind: 'chip', text: '结果' },
      ],
      action: F.btn('重新选择', { variant: 'outline', small: true, noArrow: true }),
    })}
    <div class="s9-psk-result-body">
      <div class="s9-psk-tape">
        <div class="s9-psk-tape-head">
          <span class="s9-mono">TRANSCRIPT / 正文</span>
          <span class="s9-psk-tape-flag s9-mono">保留换行 · 长行断行</span>
        </div>
        <pre>（示例文本 · 非真实解码结果）
CQ CQ DE BG1AAA BG1AAA
PSE K</pre>
      </div>
      <div class="s9-psk-readout">
        <div class="s9-psk-readout-row">
          <span class="s9-mono">FILE</span>
          <b>文件名</b>
          <span>来自所选文件，原样显示</span>
        </div>
        <div class="s9-psk-readout-row">
          <span class="s9-mono">TEXT</span>
          <b>正文</b>
          <span>解码器返回的字符串，保留换行，不截断</span>
        </div>
        <div class="s9-psk-readout-row">
          <span class="s9-mono">EMPTY</span>
          <b>空文本</b>
          <span>未解出时不显示结果框，改为「解码失败」</span>
        </div>
      </div>
      ${chain}
    </div>
    <div class="s9-psk-panel-foot">${F.note('旧页结果行只有「已解码 · 文件名」；本设计不新增载波快照（页面没有保存解码时的载波值）。示例文件名与示例文本只画版式，不是产品预置数据；没有复制 / 下载 / 分享按钮。')}</div>
  `, { className: 's9-psk-result', attrs: `aria-labelledby="psk-result-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 结果 / RESULT', '结果态 · 替换输入区') })}`;

  /* ---------- 04 回执：三类 + 同一错误位 ---------- */
  const receipt = (e, i) => F.receiptRow('psk', e, { index: i });

  const receipts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="psk-receipts-h">三类解码失败回执：读取失败、不是 WAV、未解出文本</h3>
    <div class="s9-psk-receipts-body">
      ${S9.PSK_ERRORS.map(receipt).join('')}
      <div class="s9-psk-bus">
        <span class="s9-psk-bus-label s9-mono">共同错误位 / ONE SLOT</span>
        <div class="s9-psk-bus-line">
          <span>读取失败</span>
          <span>不是 WAV</span>
          <span>未解出文本</span>
        </div>
        <div class="s9-psk-bus-flow">
          <i aria-hidden="true">→</i><b class="s9-mono">ERROR</b><i aria-hidden="true">→</i><span>ErrorState · 标题恒为「解码失败」</span>
        </div>
        <div class="s9-psk-local">${F.tag('主线程')}${F.tag('音频不上传', { tone: 'green' })}${F.tag('无超时 / 取消')}</div>
      </div>
    </div>
    <div class="s9-psk-panel-foot">${F.note('三类回执共用同一个错误位：页面每次只显示当前的一条；本板并置全部文案。本页不走 Web Worker，所以没有模块加载失败、运行失败、超时或会话取消回执。')}</div>
  `, { className: 's9-psk-receipts', attrs: `aria-labelledby="psk-receipts-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('04 回执 / RECEIPTS', `${C.receipts} 类 · 同一错误位`) })}`;

  /* ---------- 05 页尾：自测 0 / 相关 3 / 溯源 0 ---------- */
  const relatedChips = S9.PSK_RELATED.map((r) => `<a class="s9-psk-rel-chip" href="${r.href}" data-act="go" data-board="${r.board}">${r.label}</a>`).join('');
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="psk-after-h">页尾：自测、相关主题与溯源</h3>
    <div class="s9-psk-after-body">
      <div class="s9-psk-after-cell">
        <span class="s9-mono">自测</span>
        <b>${S9.PSK_SHELL.quiz} · 未登记</b>
        <p>/psk-decode 不在 topic_quiz::TOPIC_TOPS，路由外壳不追加自测。</p>
      </div>
      <div class="s9-psk-after-cell">
        <span class="s9-mono">相关主题</span>
        <b>${S9.PSK_SHELL.related} · 外壳追加</b>
        <p>related::RELATED 提供 3 条：数字模式 / RTTY · PSK31 / PSK Reporter。</p>
      </div>
      <div class="s9-psk-after-cell">
        <span class="s9-mono">溯源行</span>
        <b>${S9.PSK_SHELL.provenance} · 未挂载</b>
        <p>PskDecodePage 没有挂 ProvenanceNote，页尾没有来源行。</p>
      </div>
    </div>
    <div class="s9-psk-related">
      <span class="s9-psk-related-label s9-mono">RELATED / 相关主题 · 外壳渲染</span>
      <div class="s9-psk-related-chips">${relatedChips}</div>
      <p class="s9-psk-note">按 related::RELATED 的原文；由路由外壳追加，不属于页面组件。产品页尾只有这一块，没有自测与溯源。</p>
    </div>
    <div class="s9-psk-panel-foot">${F.note('产品页在这里没有题库、也不画假链接；本板只把「为什么是 0 / 3 / 0」写清楚。')}</div>
  `, { className: 's9-psk-after', attrs: `aria-labelledby="psk-after-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead('05 页尾 / AFTER', `自测 ${S9.PSK_SHELL.quiz} · 相关 ${S9.PSK_SHELL.related} · 溯源 ${S9.PSK_SHELL.provenance}`) })}`;

  /* ---------- 设计板专用：状态与空态 ---------- */
  const states = [
    ['空闲', '载波输入与拖放区可操作；无结果、无错误', '默认'],
    ['解码', '「正在解码，请稍候…」；输入区隐藏；无取消 / 用时 / 进度', '子阶段'],
    ['错误', '「解码失败」+ 三类原因之一；输入区隐藏；本设计保留「重新选择录音」', '错误分支'],
    ['结果', '文件名 +「重新选择」+ 正文；输入区隐藏', '替换输入区'],
    ['读取失败', '文件读取被拒绝；详情为浏览器原文', '页面回执'],
    ['不是 WAV', 'WAV 解析失败；四类解析错误合并成一句', '页面回执'],
    ['未解出文本', '解码器返回空串；不显示空结果', '页面回执'],
    ['重新选择', '清空文件名 / 结果 / 错误；载波值保留', '操作'],
    ['空结果', '不存在：空文本一律转为「未解出文本」错误', '必须保持'],
    ['取消 / 超时', '不存在：本页不走 Worker，也没有取消 / 超时', '不适用'],
    ['相关主题', '3 条由路由外壳追加；自测与溯源不出现', '外壳'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n === '默认' ? 'accent' : '')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('未选文件不预置文本；读取 / WAV 解析 / 空文本都显示错误而不是空结果。错误态旧页没有出口，本设计用同一个 reset 回到空闲；载波值在重置后保留。', { tone: 'info' })}
      <div class="s9-psk-table-wrap" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('四态来自 psk_decode.rs 的 processing / error / result 分支；读取与解码共用 processing 一位，没有单独的子阶段。设计板并置快照，产品每次只显示一种。')}
    `, { className: 's9-psk-states', attrs: `data-psk-board-only="1"`, bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 四态 + 三类回执 + 外壳`) })}`;

  /* ---------- 设计板专用：版式状态 ---------- */
  const wire = (kind) => `<div class="s9-psk-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-psk-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-psk-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-psk-layouts">
      ${layoutCard('桌面', '', '≥ 1200px', '页头左文右 340px 相位卡；01 载波 1.05fr / 固定协议 .95fr；02 拖放区 1.08fr / 三态 1fr；03 纸带整宽，读法三列，解码链六列；04 三张回执 + 共同错误位；05 三格 + 相关主题。', 'desktop')}
      ${layoutCard('平板', 'blue', '1024–1199px', '页头纵排，相位卡整宽；01 / 02 / 04 全部单列；03 读法三列收窄，解码链三列；05 三格。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '会话条换行；纸带字号 12px；读法单列；解码链两列；回执与页尾单列；相关主题 chip 换行。', 'mobile')}
      ${layoutCard('状态', 'gold', '4 种', '空闲 → 解码 → 结果；错误是并列分支。产品每次只显示一种，设计板并置快照。', 'states')}
    </div>
    <div class="s9-psk-layouts-foot">${F.note('本页没有筛选、排序、详情抽屉、历史、收藏、导出或复制；「状态」只有 processing / error / result 与版式重排。')}</div>
  `, { className: 's9-psk-layouts-panel', attrs: `data-psk-board-only="1"`, rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 4 种状态') })}`;

  /* ---------- 设计板专用：数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-psk-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 分组 / 签名；产品 PageSignature 为 Lab', 'crates/core/src/registry.rs · interaction.rs · S9.ROUTES', F.badge('已登记', 'accent')],
          [F.mono('上传入口'), '1 个拖放区；accept .wav,audio/wav,audio/x-wav,audio/*；单文件；无显式大小上限', 'FileDropZone + psk_decode.rs', F.badge('本机读取')],
          [F.mono('调谐参数'), '1 个数字输入（原生 number）；默认 1000 Hz；min 200 / max 3000 / step 10；无加减控件', 'psk_decode.rs · NumberField', F.badge('用户输入', 'accent')],
          [F.mono('固定协议'), '差分 BPSK / 31.25 Bd / Varicode（00 分隔）/ 8 kHz 工作采样（256 采样每符号）', 'crates/core/src/psk31.rs::{BAUD, WORK_RATE, SYMBOL_LEN, VARICODE}', F.badge('固定常量')],
          [F.mono('解码执行'), '读文件后在页面主线程同步调用 decode_psk31；不创建 Worker', 'psk_decode.rs · spawn_local', F.badge('本机')],
          [F.mono('WAV 解析'), 'PCM 8 / 16 / 24 / 32 位与 IEEE float 32 / 64 位；采样率 4–384 kHz', 'crates/wav/src/lib.rs', F.badge('本机解析')],
          [F.mono('解码结果'), 'text（String；保留换行与空格）', 'psk31::decode_psk31', F.badge('随文件可得', 'accent')],
          [F.mono('空文本策略'), '空串 → 错误「未解出文本」；不显示空结果框', 'psk_decode.rs', F.badge('必须保持')],
          [F.mono('错误回执'), '3 类：读取失败 / 不是 WAV / 未解出文本；标题恒为「解码失败」', 'psk_decode.rs · data/i18n/{zh,en,es}/radio.json', F.badge('界面词典', 'accent')],
          [F.mono('页尾'), '自测 0 题 / 相关主题 3 条 / 溯源行 0 条', 'topic_quiz::TOPIC_TOPS / related::RELATED / ProvenanceNote', F.badge('外壳')],
          [F.mono('相关主题'), '数字模式 / RTTY · PSK31 / PSK Reporter', 'crates/core/src/related.rs', F.badge('外壳追加')],
          [F.mono('多语言'), '13 条页面文案 + 1 条拖放提示经 t() / tf() 取界面词典（en / es）', 'data/i18n/*/{radio,tools}.json', F.badge('译文层')],
          [F.mono('搜索'), '标题与分组进入 core::search；正文不登记', 'crates/core/src/search.rs', F.badge('外壳')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；音频不出浏览器', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('派生层'), '相位星座、Varicode 条、载波范围尺、三态快照、纸带、解码链与回执分组', '设计板呈现 · 不改写解码结果', F.badge('派生')],
          [F.mono('示例数据'), 'psk31.wav +「示例文本」；1000 Hz 是页面默认值，不是示例读数', '设计板示意样本 · 非业务读数', F.badge('示意样本')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('相位星座、Varicode 条、载波范围尺、三态快照、纸带、解码链与回执分组都是版式层：核心提供的是载波输入、固定协议常量与 decode_psk31 返回的 text；不新增波特率、频偏、带宽、自动识别或频谱。')}
    ${F.note('页尾相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-psk-contract', attrs: `data-psk-board-only="1"`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 设计板专用：改版对照 ---------- */
  const changed = [
    ['页头', '标题 + 一行副标题，右侧一个「数字模式速查」按钮', '身份 + **相位星座卡** + 4 项计数 + 读法 + 能力边界'],
    ['说明', '一张通栏说明卡，三句话混在一起', '**01 调谐**的载波说明与 **02 收件口**的本机说明；三句拆到对应位置'],
    ['参数', '标签 + 112px 输入框 + 一行灰字「通常为 1000 Hz」', '**载波台**：默认值 chip + 200–3000 范围尺 + step 10 + 两条校验说明'],
    ['固定协议', '只出现在副标题里的「BPSK 31.25 波特 Varicode」', '**4 行固定协议架**：调制 / 波特 / 编码 / 内部采样，全部标「固定」'],
    ['上传', '122 / 148px 虚线框 + 两行字', '**收件口**：波形图标、WAV / PCM·FLOAT / 单文件、本机解码与主线程标签、原文说明'],
    ['解码', '一行 spinner「正在解码，请稍候…」', '**解码态卡**：明确主线程、无取消 / 无用时 / 无进度；输入区隐藏'],
    ['错误', '一条红色 ErrorState，错误后没有出口', '**错误态卡** + **3 类回执** + 同一错误位 + 「重新选择录音」出口'],
    ['结果', '文件名 + 一行重置 + 一块 pre 文本', '**会话条**（文件 + 主线程）+ **相位纸带** + FILE / TEXT / EMPTY 读法 + 六步解码链'],
    ['空文本', '只显示「未解出文本」的原因', '**独立读法**：明确空文本不显示结果框，一律转为错误'],
    ['页尾', '只有外壳追加的相关主题，没有自测 / 溯源说明', '**05 页尾**：自测 0 / 相关 3 / 溯源 0，并画出 3 条相关主题 chip'],
    ['手机', '首屏只有标题与长说明；112px 输入与拖放同列堆叠', '相位卡整宽、范围尺、三态卡单列、纸带 12px；0 横向滚'],
    ['能力', '1 个上传口 + 1 个参数 + 4 种状态 + 3 类错误', '**一条不多**：无播放 / 剪辑 / 下载 / 复制 / 历史 / 收藏 / 自动识别 / 服务端上传'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-psk-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-psk31-decoder-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-psk-changed', attrs: `data-psk-board-only="1"`, rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 12 条') })}`;

  /* ---------- 设计板专用：族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-psk-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 调谐 → 02 收件口（拖放 + 状态快照）→ 03 结果 → 04 回执 → 05 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.frame · F.panel · F.panelHead · F.tag · F.badge · F.alert · F.btn · F.table · F.note · F.iconSvg'],
          ['差异清单', `本页 = ${C.params} 个载波输入 + ${C.protocol} 项只读固定协议 + 1 个上传口 + ${C.states} 种状态 + ${C.receipts} 条错误回执 + ${C.related} 条相关主题；无搜索、筛选、详情、导出、历史或本地存储；主线程解码，不走 Worker。`],
          ['相邻页面', '/rtty RTTY / PSK31 速查；/rtty-decode RTTY 解码；/psk-reporter PSK 接收报告；/modes 数字模式；/signal-id 信号听辨（其中一条会跳到本页）。本页只解 PSK31 WAV。'],
          ['覆盖路由', '/psk-decode · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-psk-family', attrs: `data-psk-board-only="1"`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-TL', 'tools 族 · 单文件解码') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-psk-page" data-route-board="pg_psk_decode" data-sig="lab" data-data-source="${escText(contract.source)}" data-availability="${escText(contract.availability)}" data-api="0">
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
