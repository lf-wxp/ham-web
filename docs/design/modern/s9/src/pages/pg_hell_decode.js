/* S9 CONSOLE · s9/src/pages/pg_hell_decode.js · Feld Hell 解码器（/hell-decode）页面级板
   功能基线：crates/app/src/pages/hell_decoder/{hell_decoder_page,hell_worker}.rs
   + crates/app/src/decode_session.rs（读取 / 解码 / 取消 / 超时 / 重置）
   + crates/app/src/ui/file_drop_zone.rs（单文件拖放）
   + crates/hell/src/lib.rs（AM 点阵、5×7 自绘字库、7×7 网格）
   + data/i18n/{zh,en,es}/{tools,common,radio}.json 的页面文案
   + 路由外壳：/hell-decode 不在 topic_quiz::TOPIC_TOPS、related::RELATED；
     HellDecoderPage 未挂 ProvenanceNote，页尾 0 块。
   版面：页头（信号口径 + 解码前提）→ 01 收件口（空闲 + 读取 / 解码 / 错误三态）
        → 02 结果（会话条 + 解码纸带）/ 03 读法（7×7 字形窗 + 三条前提）
        → 04 页尾 0 块 → 状态 / 版式 / 数据契约 / 改版 / 族级。

   结果态的 hell-sample.wav 与「CQ CQ DE BG1AAA」是设计板示意样本，不是产品预置数据；
   980 Hz / 122.5 像素/秒 / 7×7 / 5×7 与错误回执都是页面说明、发端参数与词典的逐字快照。
   真实口径与差异见 docs/design/modern/s9-hell-decoder-page-redesign.md。 */

/* 五态是产品的真实分支：空闲 / 读取 / 解码 / 错误 / 结果。
   读取与解码共用同一条状态区；结果态替换整块输入区。 */
S9.HL_STATES = [
  { key: 'idle', label: '空闲', en: 'IDLE', text: '未选文件；拖放区可点击、可拖放。' },
  { key: 'reading', label: '读取', en: 'READING', text: '读文件阶段；显示已用时与取消，拖放区隐藏。' },
  { key: 'decoding', label: '解码', en: 'DECODING', text: 'Worker 后台解码；显示已用时与取消，拖放区隐藏。' },
  { key: 'error', label: '错误', en: 'ERROR', text: '失败分支；输入区不消失，可重新选择文件。' },
  { key: 'result', label: '结果', en: 'RESULT', text: '替换输入区：文件名、解码文本与「解码其他文件」。' },
];

/* 回执逐字来自 tools.json / radio.json；{} 是产品的占位符（文件过大时填实际 MB 与上限 MB）。 */
S9.HL_RECEIPTS = [
  {
    key: 'too-large',
    label: '文件过大',
    trigger: '读取前拦截',
    text: '文件过大（约 {} MB），上限 {} MB。请先降采样到 8–16 kHz 单声道。',
    source: 'tools.json',
  },
  {
    key: 'timeout',
    label: '解码超时',
    trigger: '300 s 会话超时',
    text: '解码超时：已终止（录音过长，或该模式下没有可解调的信号）',
    source: 'tools.json',
  },
  {
    key: 'failed',
    label: '通用失败',
    trigger: 'Worker 异常 / 协议损坏',
    text: '解码失败，请确认录音格式（WAV）与所选参数与信号一致',
    source: 'tools.json',
  },
  {
    key: 'no-signal',
    label: '未识别出有效信号',
    trigger: 'no-signal:HELL',
    text: '解码失败：未识别出有效的 HELL 信号',
    source: 'tools.json',
  },
  {
    key: 'io',
    label: '读取 / 发送失败',
    trigger: '文件 IO / postMessage',
    text: '文件读取或发送失败（{}）',
    source: 'tools.json',
  },
  {
    key: 'worker',
    label: 'Worker 未创建',
    trigger: 'Worker 启动失败',
    text: '无法创建解码 Worker，请刷新页面重试',
    source: 'radio.json',
  },
  {
    key: 'wav',
    label: 'WAV 解析失败',
    trigger: 'not-wav / truncated / no-audio',
    text: '音频文件数据不完整 / 文件中没有可解码的音频数据（按错误码本地化）',
    source: 'tools.json',
  },
];

/* 页尾外壳口径：三项都未登记。 */
S9.HL_SHELL = {
  quiz: 0,
  related: 0,
  provenance: 0,
};

S9.HL_COUNT = {
  upload: 1,
  states: S9.HL_STATES.length,
  receipts: S9.HL_RECEIPTS.length,
  limit: '8 MiB',
  timeout: '300 s',
};

/* 5×7 自绘字库的 H，左右各空一列嵌入 7×7 网格（与页面说明、crates/hell 口径一致）。 */
S9.HL_GLYPH = [
  '.#...#.',
  '.#...#.',
  '.#...#.',
  '.#####.',
  '.#...#.',
  '.#...#.',
  '.#...#.',
];

S9.HL_SAMPLE = 'CQ CQ DE BG1AAA';

S9.hlNo = (i) => String(i + 1).padStart(2, '0');

/* 7×7 点阵只画字形，不是解码中间结果；aria-hidden 由调用点给出。 */
S9.hlGlyph = (opt = {}) => `<span class="s9-hl-glyph${opt.cls ? ` ${opt.cls}` : ''}" aria-hidden="true">${S9.HL_GLYPH
  .map((row) => [...row].map((c) => `<i data-on="${c === '#' ? '1' : '0'}"></i>`).join(''))
  .join('')}</span>`;

/* 980 Hz 开关键控只画形态：不标幅度、不标频率，也不是实测频谱。 */
S9.hlWave = () => `<svg viewBox="0 0 200 30" fill="none" aria-hidden="true">
  <path d="M0 26h200" stroke="currentColor" stroke-opacity=".18" stroke-dasharray="2 4"></path>
  <path d="M0 22h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13h5V9h4v13" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"></path>
</svg>`;

/* 拖放区的波形图标：三条递进的弧，与产品 FileDropZone 的 Waves 图标同义。 */
S9.hlDropIcon = () => `<svg class="s9-hl-drop-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M3 12c2.5-5 5-5 7.5 0s5 5 7.5 0"></path>
  <path d="M5.5 17c2-4 4-4 6 0s4 4 6 0"></path>
  <path d="M8 7c1.5-3 3-3 4.5 0s3 3 4.5 0"></path>
</svg>`;

S9.B.pg_hell_decode = () => {
  const C = S9.HL_COUNT;
  const contract = S9.routeDataContract('/hell-decode', 'toolCalc');

  /* ---------- 页头：身份 + 信号口径 + 解码前提 ---------- */
  const head = `<div class="s9-hl-head" ${S9.attrI(1)}>
    <div class="s9-hl-head-main">
      <span class="s9-hl-kicker s9-mono">TOOLS / DECODE · HELLSCHREIBER</span>
      <div class="s9-hl-title-row">
        <h2 class="s9-h s9-hl-title">Feld Hell 解码器</h2>
        <span class="s9-hl-title-en s9-mono">FELD HELL / DOT-MATRIX FAX</span>
        <span class="s9-hl-count s9-mono">
          <span>${C.upload} 个上传口<i>·</i></span>
          <span>${C.states} 种状态<i>·</i></span>
          <span>${C.limit} 上限</span>
        </span>
      </div>
      <p class="s9-hl-sub">上传 Feld Hell 录音（WAV），在浏览器里离线解码出文本（AM 点阵、7×7 网格）</p>
      <p class="s9-hl-scope">本页只做「选 WAV → 读取 → 解码 → 读文本」四步：没有频率、增益或阈值参数；文件读取与解码都在本机，音频不出浏览器。页尾没有自测、相关主题或溯源行（路由未登记）。</p>
      <div class="s9-hl-premise">
        <span class="s9-hl-premise-label s9-mono">前提 / PREMISE</span>
        <span>本站自绘 5×7 点阵</span>
        <span>字符边界假设对齐</span>
        <span class="s9-hl-premise-warn">标准 Hell 字库可能解不出</span>
      </div>
    </div>
    <div class="s9-hl-head-side">
      <div class="s9-hl-head-tools">
        <div class="s9-hl-tags">${F.tag('LOCAL · 本机')}${F.tag('SIG · LAB', { tone: 'blue' })}</div>
        ${F.btn(`数字模式速查`, { variant: 'outline', small: true, noArrow: true, href: `#/knowledge`, act: 'go', board: 'knowledge' })}
      </div>
      <div class="s9-hl-signal" role="group" aria-label="Feld Hell 信号口径：AM 点阵、980 Hz 载波、122.5 像素每秒、7×7 网格、5×7 自绘字库、8 MiB 上限，音频不上传">
        <div class="s9-hl-signal-head">
          <span>信号口径 / SIGNAL</span>
          <span class="s9-mono">AM · OOK</span>
        </div>
        <div class="s9-hl-signal-hero">
          ${S9.hlGlyph()}
          <div class="s9-hl-signal-freq">
            <span class="s9-hl-signal-label s9-mono">CARRIER</span>
            <span class="s9-hl-signal-value"><b class="s9-mono">980</b><i>Hz</i></span>
            <span class="s9-hl-lamp" aria-hidden="true"></span>
            <span class="s9-hl-lamp-label s9-mono">RECEIVE</span>
          </div>
        </div>
        <div class="s9-hl-signal-wave">
          ${S9.hlWave()}
          <span class="s9-hl-signal-wave-label s9-mono">开关键控 · 形态示意 · 非实测频谱</span>
        </div>
        <div class="s9-hl-signal-grid">
          <div><span>像素率</span><b class="s9-mono">122.5 /s</b></div>
          <div><span>网格</span><b class="s9-mono">7×7</b></div>
          <div><span>字库</span><b class="s9-mono">5×7</b></div>
          <div><span>外传</span><b class="s9-mono">0</b></div>
        </div>
      </div>
      ${F.note('980 Hz / 122.5 像素/秒 / 7×7 网格取自页面说明；5×7 是本站自绘字库，不是标准 Hell 字库。口径是只读说明，不是可调参数。')}
    </div>
  </div>`;

  /* ---------- 01 收件口：空闲拖放区 + 读取 / 解码 / 错误三态 ---------- */
  const mini = (state, body) => `<div class="s9-hl-mini" data-kind="${state.key}">
    <div class="s9-hl-mini-head">
      <span class="s9-hl-mini-lamp" aria-hidden="true"></span>
      <span class="s9-hl-mini-name">${state.label} / ${state.en}</span>
    </div>
    <div class="s9-hl-mini-body">${body}</div>
    <p class="s9-hl-mini-note">${state.text}</p>
  </div>`;

  const reading = mini(S9.HL_STATES[1], `<div class="s9-hl-line">
    <i class="s9-hl-spin" aria-hidden="true"></i>
    <span>正在读取文件…</span>
    <b class="s9-mono">0.0 s</b>
  </div>
  <div class="s9-hl-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const decoding = mini(S9.HL_STATES[2], `<div class="s9-hl-line">
    <i class="s9-hl-spin" aria-hidden="true"></i>
    <span>正在后台解码，请稍候…</span>
    <b class="s9-mono">1.4 s</b>
  </div>
  <div class="s9-hl-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const error = mini(S9.HL_STATES[3], `${F.alert('解码失败：未识别出有效的 HELL 信号', { tone: 'error' })}
  <div class="s9-hl-mini-actions">${F.note('其余回执见状态表。', { style: 'display: block' })}</div>`);

  const intake = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="hl-intake-h">录音上传与读取、解码、错误状态</h3>
    <div class="s9-hl-intake-body">
      <div class="s9-hl-dropcol">
        <div class="s9-hl-drop" role="button" tabindex="0" aria-label="选择一段 Feld Hell 录音">
          <span class="s9-hl-drop-mark">${S9.hlDropIcon()}</span>
          <span class="s9-hl-drop-title">选择一段 Feld Hell 录音</span>
          <span class="s9-hl-drop-hint">点击选择或拖拽音频文件到此处</span>
          <span class="s9-hl-drop-meta s9-mono">WAV · 单文件 · ≤ ${C.limit}</span>
        </div>
        <div class="s9-hl-drop-tags">${F.tag('WAV')}${F.tag(`≤ ${C.limit}`)}${F.tag('本机解码', { tone: 'green' })}</div>
        <p class="s9-hl-intake-copy">上传一段 Feld Hell 录音（AM、980 Hz 载波、122.5 像素/秒）。字库是本站自绘的 5×7 点阵、并假设字符边界对齐，标准 Hell 字库的真实录音可能解不出来。</p>
        <p class="s9-hl-note">产品只接受 audio/wav / .wav；没有播放、剪辑、录音或批量上传。</p>
        <div class="s9-hl-chain" aria-hidden="true">
          <span class="s9-hl-chain-node"><b class="s9-mono">WAV</b><i>录音</i></span>
          <span class="s9-hl-chain-arrow">→</span>
          <span class="s9-hl-chain-node"><b class="s9-mono">WORKER</b><i>本机解码</i></span>
          <span class="s9-hl-chain-arrow">→</span>
          <span class="s9-hl-chain-node"><b class="s9-mono">TEXT</b><i>点阵文本</i></span>
        </div>
      </div>
      <div class="s9-hl-minis">
        ${reading}
        ${decoding}
        ${error}
      </div>
    </div>
    <div class="s9-hl-panel-foot">${F.note('空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取与解码都显示已用时与取消，取消后回到空闲；错误态保留输入区。')}</div>
  `, { className: 's9-hl-intake', attrs: `aria-labelledby="hl-intake-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 收件口 / INTAKE', '空闲 · 读取 · 解码 · 错误') })}`;

  /* ---------- 02 结果：会话条 + 解码纸带 ---------- */
  const result = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="hl-result-h">解码结果：文件名、解码文本与「解码其他文件」</h3>
    ${F.sessionBar({
      prefix: 'hl',
      mark: S9.hlGlyph({ cls: 's9-hl-glyph--sm' }),
      label: '输入文件 / INPUT',
      name: 'hell-sample.wav',
      meta: [{ kind: 'chip', text: '已解码' }],
      action: F.btn('解码其他文件', { variant: 'outline', small: true, noArrow: true }),
    })}
    <div class="s9-hl-result-body">
      <div class="s9-hl-tape">
        <div class="s9-hl-tape-head">
          <span class="s9-mono">TRANSCRIPT / 解码纸带</span>
          <span class="s9-hl-tape-flag s9-mono">原样输出 · 保留换行 · 长行断行</span>
        </div>
        <pre>${escText(S9.HL_SAMPLE)}</pre>
      </div>
    </div>
    <div class="s9-hl-panel-foot">${F.note('文件名、正文与「已解码」状态都来自 Worker 与页面；hell-sample.wav 与示例文本只用于画版式。没有复制 / 下载 / 分享按钮。')}</div>
  `, { className: 's9-hl-result', attrs: `aria-labelledby="hl-result-h"`, rawBody: true, head: F.panelHead('02 结果 / RESULT', '结果态 · 替换输入区') })}`;

  /* ---------- 03 读法：7×7 字形窗 + 三条前提 ---------- */
  const premiseRow = (key, label, text) => `<div class="s9-hl-premise-row">
    <span class="s9-hl-premise-key s9-mono" aria-hidden="true">${key}</span>
    <div class="s9-hl-premise-copy">
      <b>${label}</b>
      <span>${text}</span>
    </div>
  </div>`;

  const read = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="hl-read-h">结果读法：7×7 字形窗与三条解码前提</h3>
    <div class="s9-hl-read-body">
      <div class="s9-hl-glyph-card">
        ${S9.hlGlyph({ cls: 's9-hl-glyph--lg' })}
        <div class="s9-hl-glyph-copy">
          <span class="s9-hl-glyph-kicker s9-mono">GLYPH / 5×7</span>
          <b>5×7 字形嵌入 7×7 网格</b>
          <p>左右各空一列；解码按 7×7 网格逐像素判读。字形窗只是示意，不是解码中间结果。</p>
        </div>
      </div>
      <div class="s9-hl-premises">
        ${premiseRow('01', '字库', '本站自绘 5×7 点阵，不是标准 Hell 字库。')}
        ${premiseRow('02', '边界', '假设字符边界对齐；解端不做列相位搜索。')}
        ${premiseRow('03', '未命中', '单字匹配不到字形时输出 <b class="s9-mono">?</b>；整段命中率过低报「无信号」。')}
      </div>
      ${F.alert('标准 Hell 字库的真实录音可能解不出来；换字库与列相位搜索不在本页范围。', { tone: 'warn' })}
    </div>
    <div class="s9-hl-panel-foot">${F.note('字形窗是呈现示意，不是解码中间结果；? 与无信号门限来自解码器规则，不改写正文。')}</div>
  `, { className: 's9-hl-read', attrs: `aria-labelledby="hl-read-h"`, rawBody: true, head: F.panelHead('03 读法 / HOW IT READS', '5×7 字库 · 7×7 网格') })}`;

  const deck = `<div class="s9-hl-deck" ${S9.attrI(3)}>${result}${read}</div>`;

  /* ---------- 04 页尾：路由外壳没有追加任何块 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-hl-after-body">
      <div class="s9-hl-after-cell">
        <span class="s9-mono">自测 / QUIZ</span>
        <b>${S9.HL_SHELL.quiz} · 未登记</b>
        <p>/hell-decode 不在 topic_quiz::TOPIC_TOPS，路由外壳不追加自测。</p>
      </div>
      <div class="s9-hl-after-cell">
        <span class="s9-mono">相关主题 / RELATED</span>
        <b>${S9.HL_SHELL.related} · 未登记</b>
        <p>/hell-decode 不在 related::RELATED，路由外壳不追加相关主题。</p>
      </div>
      <div class="s9-hl-after-cell">
        <span class="s9-mono">溯源行 / PROVENANCE</span>
        <b>${S9.HL_SHELL.provenance} · 未挂载</b>
        <p>HellDecoderPage 没有挂 ProvenanceNote，页尾没有来源行。</p>
      </div>
    </div>
    <div class="s9-hl-panel-foot">${F.note('产品页在这里没有内容；本板不补题库、不画假链接。')}</div>
  `, { className: 's9-hl-after', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('04 页尾 / AFTER', '0 块 · 未登记外壳') })}`;

  /* ---------- 设计板专用：状态与回执 ---------- */
  const states = [
    ['空闲', '拖放区可操作；无结果、无错误', '默认'],
    ['读取', '「正在读取文件…」+ 已用时 + 取消；拖放区隐藏', '子阶段'],
    ['解码', '「正在后台解码，请稍候…」+ 已用时 + 取消；拖放区隐藏', '子阶段'],
    ['结果', '文件名 + 解码文本 +「解码其他文件」；输入区隐藏', '替换输入区'],
    ['错误', '错误回执；输入区不消失；可重新选择', '并列分支'],
    ['文件过大', '读取前拦截；不读文件；提示实际 / 上限 MB', '页面回执'],
    ['解码超时', `${C.timeout} 后终止 Worker；错误位写入超时文案`, '会话回执'],
    ['通用失败', 'Worker 异常或协议损坏；显示兜底文案', '页面回执'],
    ['未识别信号', 'no-signal:HELL；无法给出有效文本时显示', 'Worker 回执'],
    ['读取 / 发送失败', '文件 IO 或 postMessage 失败；显示错误', '会话回执'],
    ['Worker 未创建', 'Worker 启动失败；刷新页面重试', '会话回执'],
    ['取消', '回到空闲；清空文件名 / 错误；结果在 start 时已清空', '操作'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n === '默认' ? 'accent' : '')]);
  const statePanel = `${F.panel('', '', `
    <div class="s9-hl-panel-body s9-stack">
      ${F.alert('未选文件不预置文本；失败显示错误而不是空文本；取消是正常出口，不留下文件名、结果或错误。', { tone: 'info' })}
      <div class="s9-hl-table-wrap" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      <div class="s9-hl-receipts">
        ${S9.HL_RECEIPTS.map((r, i) => `<div class="s9-hl-receipt">
          <span class="s9-hl-receipt-key s9-mono" aria-hidden="true">R${i + 1}</span>
          <div class="s9-hl-receipt-main">
            <b>${r.label}</b>
            <span class="s9-hl-receipt-trigger s9-mono">${r.trigger}</span>
            <p>${r.text}</p>
          </div>
        </div>`).join('')}
      </div>
      ${F.note('五态来自 DecodeSession 的真实分支；7 类回执分别来自页面、会话与 Worker。设计板并置快照，产品每次只显示一种；{} 是产品的占位符，不写死示例值。')}
    </div>
  `, { className: 's9-hl-states', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('状态与回执 / STATES', `${C.states} 种状态 · ${C.receipts} 类回执`) })}`;

  /* ---------- 设计板专用：版式状态 ---------- */
  const wire = (kind) => `<div class="s9-hl-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-hl-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-hl-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-hl-layouts">
      ${layoutCard('桌面', '', '≥ 1200px', '页头左文右 330px 信号口径；01 收件口两列（拖放区 + 三态快照）；02 结果与 03 读法 1.7 : 1；04 页尾三格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1199px', '页头纵排，信号口径整宽；01 / 02 / 03 全部单列；04 三格收窄。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '会话条换行、纸带字号 12.5px；三态快照单列；字形窗纵排；01 / 02 / 03 / 04 全部单列。', 'mobile')}
      ${layoutCard('状态', 'gold', `${C.states} 种`, '空闲 → 读取 → 解码 → 结果；错误是读取 / 解码 / 结果之外的并列分支。产品每次只显示一种，设计板并置快照。', 'states')}
    </div>
    <div class="s9-hl-layouts-foot">${F.note('本页没有筛选、排序、详情抽屉、历史、收藏、导出或复制；「状态」只有会话状态机与版式重排。')}</div>
  `, { className: 's9-hl-layouts-panel', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 5 种状态') })}`;

  /* ---------- 设计板专用：数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-hl-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 分组 / 签名；产品 PageSignature 为 Lab', 'crates/core/src/registry.rs · interaction.rs · S9.ROUTES', F.badge('已登记', 'accent')],
          [F.mono('上传入口'), `${C.upload} 个拖放区；accept .wav,audio/wav,audio/x-wav,audio/*；上限 8 MiB`, 'FileDropZone + decode_session::MAX_UPLOAD_BYTES', F.badge('本机读取')],
          [F.mono('会话状态'), 'reading / processing / elapsed / cancel / reset；300 s 超时', 'DecodeSession（decode_session.rs）', F.badge('本地异步')],
          [F.mono('解码结果'), 'text（唯一结果字段；无参数，页面发 null）', 'hell_worker.rs::parse_message · codec = hell', F.badge('随文件可得', 'accent')],
          [F.mono('解码器'), 'public/decode-worker.js + public/hell-worker/*', 'Web Worker · 音频不上传', F.badge('本机')],
          [F.mono('信号口径'), 'AM 点阵 · 980 Hz 载波 · 122.5 像素/秒 · 7×7 网格 · 5×7 自绘字库 · 8 kHz 发端', 'tools.hell-audio-note · tools.upload-a-hell-recording · crates/hell/src/lib.rs', F.badge('只读说明')],
          [F.mono('错误回执'), `${C.receipts} 类：文件过大 / 超时 / 通用失败 / 无信号 / 读取或发送失败 / Worker 未创建 / WAV 解析失败`, 'data/i18n/{zh,en,es}/{tools,radio}.json · decode_session.rs', F.badge('界面词典', 'accent')],
          [F.mono('空态策略'), '未选文件不预置文本；失败显示错误而不是空文本；取消不留下文件名 / 结果 / 错误', '页面状态机', F.badge('必须保持')],
          [F.mono('页尾'), '自测 0 题 / 相关主题 0 条 / 溯源行 0 条', 'topic_quiz / related / ProvenanceNote 均未登记', F.badge('不适用')],
          [F.mono('多语言'), '页面文案经 t() / tf() 取界面词典（en / es）', 'data/i18n/*/{tools,common,radio}.json', F.badge('译文层')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；音频不出浏览器', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('派生层'), '7×7 字形窗、信号口径卡、三态快照、纸带与前提行', '设计板呈现 · 不改写 Worker 结果', F.badge('派生')],
          [F.mono('示例数据'), 'hell-sample.wav +「CQ CQ DE BG1AAA」', '设计板示意样本 · 非业务读数', F.badge('示意样本')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('字形窗、信号口径卡与三态快照都是版式层：核心提供的是 DecodeSession 的状态与 Worker 返回的 text；不新增频率、增益、阈值、自动识别或图像输出。')}
    ${F.note('页尾自测 / 相关主题 / 溯源行未登记，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-hl-contract', attrs: `${S9.attrI(7)}`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 设计板专用：改版对照 ---------- */
  const changed = [
    ['页头', '标题 + 一行副标题，右侧一个「数字模式速查」按钮', '身份 + **信号口径卡** + 3 项计数 + 解码前提条'],
    ['说明', '一张 70px 通栏说明卡，四句话混在一起', '**页头 scope** + **01 收件口**的本机说明 + **03 读法**的字库前提；四句话拆到对应位置'],
    ['上传', '156px 虚线框 + 两行字', '**点阵拖放区**：波形图标、WAV / 单文件 / 8 MiB、本机解码标签、WAV → WORKER → TEXT 链'],
    ['读取 / 解码', '一行 spinner + 已用时 + 取消', '**两张状态卡**并置：读取… / 后台解码…；都保留已用时与取消'],
    ['错误', '拖放区下一条红色横条，只有当前错误', '**错误态卡** + **7 类回执表**（页面 / 会话 / Worker），占位符不写死'],
    ['结果', '文件名 + 一行「解码其他文件」+ 一块 pre 文本', '**会话条**（输入文件 / 已解码 / 重置）+ **解码纸带**（穿孔边 / 保留换行 / 长行断行）'],
    ['结果动作', '居中按钮，与文本分离', '「解码其他文件」回到**会话条右侧**，与文件名同一行'],
    ['技术前提', '混在说明块里，读者容易跳过', '**页头前提条** + **03 三条前提**（字库 / 边界 / 未命中）'],
    ['字形', '没有', '**7×7 字形窗**：5×7 字形嵌入 7×7 网格，左右各空一列'],
    ['页尾', '没有内容，读者不知道是结束还是缺失', '**04 页尾**：自测 0 / 相关 0 / 溯源 0，三项都写明未登记'],
    ['手机', '说明卡 124px、拖放区 156px；操作与结果同列堆叠', '信号口径整宽、状态卡单列、纸带 12.5px；0 横向滚'],
    ['能力', '1 个上传口 + 5 种状态', '**一条不多**：无播放 / 剪辑 / 下载 / 复制 / 历史 / 收藏 / 自动识别 / 图像输出 / 服务端上传'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-hl-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-hell-decoder-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-hl-changed', attrs: `${S9.attrI(8)}`, rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 12 条') })}`;

  /* ---------- 设计板专用：族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-hl-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 收件口（拖放 + 状态快照）→ 02 结果 / 03 读法 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.frame · F.panel · F.panelHead · F.tag · F.badge · F.alert · F.btn · F.table · F.note · F.iconSvg'],
          ['差异清单', `本页 = ${C.upload} 个上传口 + ${C.states} 种状态 + ${C.receipts} 类回执 + 1 个解码文本；无参数、搜索、筛选、详情、导出、历史或本地存储。`],
          ['相邻页面', '/tools Hell 发端；/navtex-decode NAVTEX；/dominoex-decode DominoEX；/thor-decode THOR；/mfsk-decode MFSK；/modes 数字模式。本页只解 Feld Hell WAV。'],
          ['覆盖路由', '/hell-decode · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-hl-family', attrs: `${S9.attrI(9)}`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-TL', 'tools 族 · 单文件解码') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-hl-page" data-route-board="pg_hell_decode" data-sig="lab" data-data-source="${escText(contract.source)}" data-availability="${escText(contract.availability)}" data-api="0">
    ${head}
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
