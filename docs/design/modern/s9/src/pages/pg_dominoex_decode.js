/* S9 CONSOLE · s9/src/pages/pg_dominoex_decode.js · DominoEX 解码器（/dominoex-decode）页面级板
   功能基线：crates/app/src/pages/dominoex_decoder/{dominoex_decoder_page,dominoex_worker}.rs
   + crates/app/src/decode_session.rs（读取 / 解码 / 取消 / 超时 / 重置）
   + crates/app/src/ui/file_drop_zone.rs（单文件拖放）
   + crates/app/src/codec_modes.rs::DOMINOEX_MODES（6 个子模式：8 / 16 / 11 / 4 / 22 / 5，默认 8）
   + data/i18n/{zh,en,es}/tools.json、common.json、radio.json 的页面文案
   + 路由外壳：/dominoex-decode 不在 topic_quiz::TOPIC_TOPS、related::RELATED；
     DominoexDecoderPage 未挂 ProvenanceNote，页尾 0 块。
   版面：页头（IFK+ 收信条件 + 本机边界）→ 01 调谐（6 子模式 + FEC 两态）
        → 02 收件口（空闲 + 读取 / 解码 / 错误三态）
        → 03 结果（会话条 + 主信道纸条 + 可选 ID）/ 回执与读法 → 04 页尾 0 块
        → 状态 / 版式 / 数据契约 / 改版 / 族级。

   结果态的文件名 recording.wav 与「示例文本」是设计板示意样本，不是产品预置数据；
   子模式、FEC、8 MiB、错误回执与文案都是页面 / 词典的逐字快照。
   真实口径与差异见 docs/design/modern/s9-dominoex-page-redesign.md。 */

/* crates/app/src/codec_modes.rs::DOMINOEX_MODES（6 条，顺序照录；默认第 1 条）。 */
S9.DOM_MODES = [
  { label: 'DominoEX 8', short: '08', def: true },
  { label: 'DominoEX 16', short: '16', def: false },
  { label: 'DominoEX 11', short: '11', def: false },
  { label: 'DominoEX 4', short: '04', def: false },
  { label: 'DominoEX 22', short: '22', def: false },
  { label: 'DominoEX 5', short: '05', def: false },
];

/* 五态是产品的真实分支：空闲 / 读取 / 解码 / 错误 / 结果。
   读取与解码共用同一条状态区；结果态替换整块输入区。 */
S9.DOM_STATES = [
  { key: 'idle', label: '空闲', en: 'IDLE', text: '未选文件；参数与拖放区可操作，无结果、无错误。' },
  { key: 'reading', label: '读取', en: 'READING', text: '正在读取文件…；显示已用时与取消，拖放区隐藏。' },
  { key: 'decoding', label: '解码', en: 'DECODING', text: '正在后台解码，请稍候…；显示已用时与取消，拖放区隐藏。' },
  { key: 'error', label: '错误', en: 'ERROR', text: '保留参数与输入区并给出原因；可重新选择文件。' },
  { key: 'result', label: '结果', en: 'RESULT', text: '替换输入区：文件名、主信道文本、可选 ID 与「解码其他文件」。' },
];

/* 三种页面回执逐字来自 data/i18n/zh/tools.json / common.json；
   {} 是产品的占位符（文件过大时填实际 MB 与上限），设计板不写死示例值。 */
S9.DOM_ERRORS = [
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
    label: '解码失败',
    trigger: 'Worker 异常 / 协议错误',
    text: '解码失败，请确认录音格式（WAV）与所选参数与信号一致',
  },
];

/* 两种会话级回执由 DecodeSession 直接写入同一个错误位；页面原样显示。 */
S9.DOM_SESSION_ERRORS = [
  {
    key: 'io',
    label: '读取 / 发送失败',
    trigger: '文件 IO / postMessage',
    text: '文件读取或发送失败（{}）',
  },
  {
    key: 'worker',
    label: 'Worker 未创建',
    trigger: 'Worker 启动失败',
    text: '无法创建解码 Worker，请刷新页面重试',
  },
];

/* 页尾外壳口径：三项都未登记。 */
S9.DOM_SHELL = {
  quiz: 0,
  related: 0,
  provenance: 0,
};

S9.DOM_COUNT = {
  modes: S9.DOM_MODES.length,
  fec: 2,
  states: S9.DOM_STATES.length,
  errors: S9.DOM_ERRORS.length,
  sessionErrors: S9.DOM_SESSION_ERRORS.length,
  allErrors: S9.DOM_ERRORS.length + S9.DOM_SESSION_ERRORS.length,
  limit: '8 MiB',
  upload: 1,
};

S9.domNo = (i) => String(i + 1).padStart(2, '0');

/* IFK+ 阶梯只画形态：不标频率、不标波特，也不表示各子模式的相对速度。 */
S9.domWave = () => `<svg viewBox="0 0 200 34" fill="none" aria-hidden="true">
  <path d="M0 28h200" stroke="currentColor" stroke-opacity=".18" stroke-dasharray="2 4"></path>
  <path d="M0 22h14V14h14v5h14V8h14v9h14V18h14V4h14v14h14V10h14v8h14V16h14v6h14V6h14" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"></path>
</svg>`;

/* 拖放区的波形图标：三条递进的弧，与产品 FileDropZone 的 Waves 图标同义。 */
S9.domDropIcon = () => `<svg class="s9-dom-drop-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M3 12c2.5-5 5-5 7.5 0s5 5 7.5 0"></path>
  <path d="M5.5 17c2-4 4-4 6 0s4 4 6 0"></path>
  <path d="M8 7c1.5-3 3-3 4.5 0s3 3 4.5 0"></path>
</svg>`;

S9.domModeRow = (mode, i) => `<div class="s9-dom-mode" role="listitem" data-on="${mode.def ? '1' : '0'}">
  <span class="s9-dom-mode-no s9-mono" aria-hidden="true">${S9.domNo(i)}</span>
  <span class="s9-dom-mode-name">${escText(mode.label)}</span>
  <span class="s9-dom-mode-short s9-mono" aria-hidden="true">${mode.short}</span>
  ${mode.def ? '<span class="s9-dom-mode-flag">DEFAULT</span>' : ''}
</div>`;

S9.B.pg_dominoex_decode = () => {
  const C = S9.DOM_COUNT;
  const contract = S9.routeDataContract('/dominoex-decode', 'toolCalc');

  /* ---------- 页头：身份 + IFK+ 收信条件 ---------- */
  const reel = S9.DOM_MODES.map((m) => `<span class="s9-dom-reel-cell${m.def ? ' is-on' : ''}" aria-hidden="true">
    <b class="s9-mono">${m.short}</b>
  </span>`).join('');

  const head = `<div class="s9-dom-head" ${S9.attrI(1)}>
    <div class="s9-dom-head-main">
      <span class="s9-dom-kicker s9-mono">TOOLS / DECODE · IFK+ WEAK SIGNAL</span>
      <div class="s9-dom-title-row">
        <h2 class="s9-h s9-dom-title">DominoEX 解码器</h2>
        <span class="s9-dom-title-en s9-mono">DOMINOEX / INCREMENTAL FSK</span>
        <span class="s9-dom-count s9-mono">
          <span>${C.modes} 子模式<i>·</i></span>
          <span>${C.fec} 档 FEC<i>·</i></span>
          <span>${C.states} 状态<i>·</i></span>
          <span>${C.limit} 上限</span>
        </span>
      </div>
      <p class="s9-dom-sub">上传 DominoEX 录音（WAV），在浏览器里离线解码出文本</p>
      <p class="s9-dom-scope">本页只做「选子模式 → 选 FEC → 选 WAV → 读取 → 解码 → 读文本」：没有播放、剪辑、下载、历史或服务端上传；解码结果只来自所选录音。页尾没有自测、相关主题或溯源行（路由未登记）。</p>
    </div>
    <div class="s9-dom-head-side">
      <div class="s9-dom-head-tools">
        <div class="s9-dom-tags">${F.tag('LOCAL · 本机')}${F.tag('SIG · LAB', { tone: 'blue' })}</div>
        ${F.btn(`数字模式知识`, { variant: 'outline', small: true, noArrow: true, href: `#/knowledge`, act: 'go', board: 'knowledge' })}
      </div>
      <div class="s9-dom-rx" aria-label="IFK+ 收信条件示意：6 个子模式、2 档 FEC、8 MiB 上限，音频不上传">
        <div class="s9-dom-rx-head">
          <span>IFK+ 收信 / WEAK SIGNAL</span>
          <span class="s9-mono">${C.modes} CH</span>
        </div>
        <div class="s9-dom-rx-default">
          <span class="s9-dom-rx-label s9-mono">SUBMODE</span>
          <b class="s9-mono">08</b>
          <span class="s9-dom-rx-def s9-mono">DEFAULT</span>
          <span class="s9-dom-rx-lamp" aria-hidden="true"></span>
          <span class="s9-dom-rx-lamp-label s9-mono">READY</span>
        </div>
        <div class="s9-dom-reel" aria-hidden="true">${reel}</div>
        <div class="s9-dom-rx-wave">
          ${S9.domWave()}
          <span class="s9-dom-rx-wave-label s9-mono">IFK+ 阶梯 · 形态示意 · 非实测频谱</span>
        </div>
        <div class="s9-dom-rx-grid">
          <div><span>子模式</span><b class="s9-mono">${C.modes}</b></div>
          <div><span>FEC 档</span><b class="s9-mono">${C.fec}</b></div>
          <div><span>上限</span><b class="s9-mono">${C.limit}</b></div>
          <div><span>音频上传</span><b class="s9-mono">0</b></div>
        </div>
      </div>
      ${F.note('08 只是 DominoEX 8 的短写，不是频率；阶梯只表示增量频移的形态，不表示各子模式的相对速度。')}
    </div>
  </div>`;

  /* ---------- 01 调谐：6 个子模式摊开 + FEC 两态 ---------- */
  const setup = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="dom-setup-h">收信参数：六种子模式与 FEC 两态</h3>
    <div class="s9-dom-setup-body">
      <div class="s9-dom-submode">
        <div class="s9-dom-k-row">
          <span class="s9-dom-k">子模式</span>
          <span class="s9-dom-k-en s9-mono">SUBMODE · ${C.modes} 选 1</span>
        </div>
        <div class="s9-dom-select" aria-hidden="true">
          <span class="s9-dom-select-value s9-mono">DominoEX 8</span>
          <span class="s9-dom-select-caret">${F.iconSvg('chevron', { className: 's9-ico-inline' })}</span>
        </div>
        <div class="s9-dom-rack" role="list" aria-label="六个 DominoEX 子模式，DominoEX 8 为默认">
          ${S9.DOM_MODES.map(S9.domModeRow).join('')}
        </div>
        <p class="s9-dom-hint">必须与录音所用的子模式一致；不确定时从 DominoEX 8 试起。</p>
        <p class="s9-dom-note">产品仍是一个选择框；这里把 ${C.modes} 个选项摊开，方便对照录音。顺序即 DOMINOEX_MODES 顺序，不按速度重排。</p>
      </div>
      <div class="s9-dom-fec">
        <div class="s9-dom-k-row">
          <span class="s9-dom-k">FEC 模式（MultiPSK 兼容）</span>
          <span class="s9-dom-k-en s9-mono">CHECKBOX · 2 态</span>
        </div>
        <div class="s9-dom-fec-states">
          <div class="s9-dom-fec-state" data-on="1">
            <span class="s9-dom-check" aria-hidden="true"></span>
            <div class="s9-dom-fec-copy">
              <div class="s9-dom-fec-head"><b>关闭</b><span class="s9-mono">DEFAULT · 无 FEC</span></div>
              <p>默认按无 FEC 解码。</p>
            </div>
          </div>
          <div class="s9-dom-fec-state" data-on="0">
            <span class="s9-dom-check" data-checked="1" aria-hidden="true">${F.iconSvg('check', { className: 's9-ico-inline' })}</span>
            <div class="s9-dom-fec-copy">
              <div class="s9-dom-fec-head"><b>开启</b><span class="s9-mono">MULTIPSK 兼容</span></div>
              <p>卷积码纠错 + 交织，速度减半。</p>
            </div>
          </div>
        </div>
        <p class="s9-dom-hint">卷积码纠错 + 交织，速度减半；调制听起来完全一样，必须与发送端一致 —— 解出乱码时切换一下再试。</p>
        <div class="s9-dom-lock">
          <span class="s9-dom-lock-k s9-mono">MATCH</span>
          <div><b>子模式</b><span>必须等于录音的子模式</span></div>
          <div><b>FEC</b><span>必须等于发送端的 FEC</span></div>
        </div>
        <p class="s9-dom-note">FEC 不改变调制，听不出来；发送端开没开只能由用户选，解出乱码时切换再试。</p>
      </div>
    </div>
    <div class="s9-dom-panel-foot">${F.note('两条设置都必须与发送端一致；本页不猜发送端的子模式，也不自动尝试 FEC。')}</div>
  `, { className: 's9-dom-setup', attrs: `aria-labelledby="dom-setup-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 调谐 / SETUP', `${C.modes} 子模式 · ${C.fec} 档 FEC · 2 条必须一致`) })}`;

  /* ---------- 02 收件口：空闲拖放区 + 读取 / 解码 / 错误三态 ---------- */
  const mini = (state, body) => `<div class="s9-dom-mini" data-kind="${state.key}">
    <div class="s9-dom-mini-head">
      <span class="s9-dom-mini-no s9-mono" aria-hidden="true">${S9.domNo(S9.DOM_STATES.indexOf(state))}</span>
      <span class="s9-dom-mini-name">${state.label} / ${state.en}</span>
    </div>
    <div class="s9-dom-mini-body">${body}</div>
    <p class="s9-dom-mini-note">${state.text}</p>
  </div>`;

  const reading = mini(S9.DOM_STATES[1], `<div class="s9-dom-line">
    <i class="s9-dom-spin" aria-hidden="true"></i>
    <span>正在读取文件…</span>
    <b class="s9-mono">0.0 s</b>
  </div>
  <div class="s9-dom-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const decoding = mini(S9.DOM_STATES[2], `<div class="s9-dom-line">
    <i class="s9-dom-spin" aria-hidden="true"></i>
    <span>正在后台解码，请稍候…</span>
    <b class="s9-mono">1.4 s</b>
  </div>
  <div class="s9-dom-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const error = mini(S9.DOM_STATES[3], `${F.alert('文件过大（约 {} MB），上限 {} MB。请先降采样到 8–16 kHz 单声道。', { tone: 'error' })}
  <div class="s9-dom-mini-actions">${F.note('另外四种回执见 03。', { style: 'display: block' })}</div>`);

  const intake = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="dom-intake-h">录音上传与读取、解码、错误状态</h3>
    <div class="s9-dom-intake-body">
      <div class="s9-dom-dropcol">
        <div class="s9-dom-drop">
          <span class="s9-dom-drop-mark">${S9.domDropIcon()}</span>
          <span class="s9-dom-drop-title">选择一段 DominoEX 录音</span>
          <span class="s9-dom-drop-hint">点击选择或拖拽音频文件到此处</span>
          <span class="s9-dom-drop-meta s9-mono">WAV · 单文件 · ≤ ${C.limit}</span>
        </div>
        <div class="s9-dom-drop-tags">${F.tag('WAV')}${F.tag(`≤ ${C.limit}`)}${F.tag('本机解码', { tone: 'green' })}</div>
        <p class="s9-dom-intake-copy">上传一段 DominoEX 录音（IFK+ 增量频移键控弱信号模式）。默认按无 FEC 解码；对方开了 FEC 时请勾选下面的「FEC 模式」。解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。</p>
        <p class="s9-dom-note">产品只接受 audio/wav / .wav；没有播放、剪辑、录音或批量上传。</p>
        <div class="s9-dom-chain" aria-hidden="true">
          <span class="s9-dom-chain-node"><b class="s9-mono">WAV</b><i>录音</i></span>
          <span class="s9-dom-chain-arrow">→</span>
          <span class="s9-dom-chain-node"><b class="s9-mono">WORKER</b><i>本机解码</i></span>
          <span class="s9-dom-chain-arrow">→</span>
          <span class="s9-dom-chain-node"><b class="s9-mono">TEXT</b><i>主信道</i></span>
        </div>
      </div>
      <div class="s9-dom-minis">
        ${reading}
        ${decoding}
        ${error}
      </div>
    </div>
    <div class="s9-dom-panel-foot">${F.note('空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取和解码都显示已用时与取消，取消后回到空闲。')}</div>
  `, { className: 's9-dom-intake', attrs: `aria-labelledby="dom-intake-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 收件口 / INTAKE', '空闲 · 读取 · 解码 · 错误') })}`;

  /* ---------- 03 结果与回执 ---------- */
  const result = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="dom-result-h">解码结果：文件名、主信道文本与可选二次信道</h3>
    ${F.sessionBar({
      prefix: 'dom',
      mark: S9.domWave(),
      label: '输入文件 / INPUT',
      name: 'recording.wav',
      meta: [{ kind: 'chip', text: '结果' }],
      action: F.btn('解码其他文件', { variant: 'outline', small: true, noArrow: true }),
    })}
    <div class="s9-dom-result-body">
      <div class="s9-dom-tape">
        <div class="s9-dom-tape-head">
          <span class="s9-mono">TRANSCRIPT / 主信道</span>
          <span class="s9-dom-tape-flag s9-mono">保留换行 · 长行断行</span>
        </div>
        <pre>（示例文本 · 非真实解码结果）
第一行按原样保留换行
第二行较长时在窄屏断行，不横向滚动</pre>
      </div>
      <div class="s9-dom-id">
        <span class="s9-dom-id-k">二次信道（ID 信标）</span>
        <span class="s9-dom-id-v s9-mono">〔示例 ID〕</span>
        <span class="s9-dom-id-note">ID 为空时整行不出现</span>
      </div>
      <div class="s9-dom-readout">
        <div class="s9-dom-readout-row">
          <span class="s9-mono">MAIN</span>
          <b>主信道文本</b>
          <span>解码出的正文，原样显示</span>
        </div>
        <div class="s9-dom-readout-row">
          <span class="s9-mono">ID</span>
          <b>二次信道（ID 信标）</b>
          <span>有则显示，无则整行不出现</span>
        </div>
      </div>
    </div>
    <div class="s9-dom-panel-foot">${F.note('文件名、正文与可选 ID 都来自 Worker；这里用 recording.wav 与示例文本只画版式，不写入产品。没有复制 / 下载 / 分享按钮。')}</div>
  `, { className: 's9-dom-result', attrs: `aria-labelledby="dom-result-h"`, rawBody: true, head: F.panelHead('03 结果 / RESULT', '结果态 · 替换输入区') })}`;

  const receipt = (e, i) => F.receiptRow('dom', e, { index: i });

  const sessionLine = (e, i) => F.receiptRow('dom', e, { index: i, session: true });

  const receipts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="dom-receipts-h">页面与会话的错误回执</h3>
    <div class="s9-dom-receipts-body">
      <div class="s9-dom-errors">${S9.DOM_ERRORS.map(receipt).join('')}</div>
      <div class="s9-dom-session-errors">
        <span class="s9-dom-session-label s9-mono">会话级 / SESSION</span>
        ${S9.DOM_SESSION_ERRORS.map(sessionLine).join('')}
      </div>
      <div class="s9-dom-local">${F.tag('Web Worker')}${F.tag('音频不上传', { tone: 'green' })}${F.tag(`${C.limit} 上限`)}</div>
    </div>
    <div class="s9-dom-panel-foot">${F.note('页面回执逐字来自 tools.json；会话回执来自 DecodeSession。文件过大在读取前拦截，其余回执共用同一个错误位；Worker 的具体错误串也走这里。页面不提供重试按钮，重新选择文件即可。')}</div>
  `, { className: 's9-dom-receipts', attrs: `aria-labelledby="dom-receipts-h"`, rawBody: true, head: F.panelHead('回执 / RECEIPTS', `${C.errors} 种页面回执 · ${C.sessionErrors} 种会话回执`) })}`;

  const deck = `<div class="s9-dom-deck" ${S9.attrI(4)}>${result}${receipts}</div>`;

  /* ---------- 04 页尾：路由外壳没有追加任何块 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-dom-after-body">
      <div class="s9-dom-after-cell">
        <span class="s9-mono">自测</span>
        <b>${S9.DOM_SHELL.quiz} · 未登记</b>
        <p>/dominoex-decode 不在 topic_quiz::TOPIC_TOPS，路由外壳不追加自测。</p>
      </div>
      <div class="s9-dom-after-cell">
        <span class="s9-mono">相关主题</span>
        <b>${S9.DOM_SHELL.related} · 未登记</b>
        <p>/dominoex-decode 不在 related::RELATED，路由外壳不追加相关主题。</p>
      </div>
      <div class="s9-dom-after-cell">
        <span class="s9-mono">溯源行</span>
        <b>${S9.DOM_SHELL.provenance} · 未挂载</b>
        <p>DominoexDecoderPage 没有挂 ProvenanceNote，页尾没有来源行。</p>
      </div>
    </div>
    <div class="s9-dom-panel-foot">${F.note('产品页在这里没有内容；本板不补题库、不画假链接。')}</div>
  `, { className: 's9-dom-after', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('04 页尾 / AFTER', '0 块 · 未登记外壳') })}`;

  /* ---------- 设计板专用：状态与空态 ---------- */
  const states = [
    ['空闲', '参数与拖放区可操作；无结果、无错误', '默认'],
    ['读取', '「正在读取文件…」+ 已用时 + 取消；拖放区隐藏', '子阶段'],
    ['解码', '「正在后台解码，请稍候…」+ 已用时 + 取消；拖放区隐藏', '子阶段'],
    ['结果', '文件名 + 主信道文本 + 可选 ID +「解码其他文件」', '替换输入区'],
    ['文件过大', '错误回执；文件不被读取；参数仍在', '页面回执'],
    ['超时', '错误回执；Worker 已终止；参数仍在', '页面回执'],
    ['通用失败', '错误回执；协议错误 / Worker 异常', '页面回执'],
    ['读取 / 发送失败', '错误回执；参数仍在；可重新选择', '会话回执'],
    ['Worker 未创建', '错误回执；刷新页面重试', '会话回执'],
    ['取消', '回到空闲；清空文件名 / 错误；结果在 start 时已清空', '操作'],
    ['无 ID', '结果只显示主信道文本；ID 行不渲染', '结果分支'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n === '默认' ? 'accent' : '')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('未选文件不预置文本；失败显示错误而不是空文本；ID 为空时整行不渲染。取消是正常出口，不留下文件名、结果或错误。', { tone: 'info' })}
      <div class="s9-dom-table-wrap" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('五态来自 DecodeSession 的真实分支；文件过大 / 超时 / 通用失败是页面回执，读取或发送失败 / Worker 创建失败是会话回执。设计板并置快照，产品每次只显示一种。')}
    `, { className: 's9-dom-states', attrs: `data-dom-board-only="1"`, bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 五态 + 五种错误 + 无 ID 分支`) })}`;

  /* ---------- 设计板专用：版式状态 ---------- */
  const wire = (kind) => `<div class="s9-dom-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-dom-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-dom-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-dom-layouts">
      ${layoutCard('桌面', '', '≥ 1200px', '页头左文右 340px 收信条件；01 子模式 1.1fr / FEC .9fr；02 拖放区 1.08fr / 三态 1fr；03 结果 1.55fr / 回执 1fr；04 三格。', 'desktop')}
      ${layoutCard('平板', 'blue', '1024–1199px', '页头纵排，收信条件整宽；01 / 02 / 03 全部单列；04 三格收窄。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '会话条换行；纸条字号 12px；回执行与 ID 行换行；01 / 02 / 03 / 04 全部单列。', 'mobile')}
      ${layoutCard('状态', 'gold', '5 种', '空闲 → 读取 → 解码 → 结果；错误是并列分支。产品每次只显示一种，设计板并置快照。', 'states')}
    </div>
    <div class="s9-dom-layouts-foot">${F.note('本页没有筛选、排序、详情抽屉、历史、收藏、导出或复制；「状态」只有会话状态机与版式重排。')}</div>
  `, { className: 's9-dom-layouts-panel', attrs: `data-dom-board-only="1"`, rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 5 种状态') })}`;

  /* ---------- 设计板专用：数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-dom-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 分组 / 签名；产品 PageSignature 为 Lab', 'crates/core/src/registry.rs · interaction.rs · S9.ROUTES', F.badge('已登记', 'accent')],
          [F.mono('上传入口'), `${C.upload} 个拖放区；accept audio/wav,.wav；上限 8 MiB`, 'FileDropZone + decode_session::MAX_UPLOAD_BYTES', F.badge('本机读取')],
          [F.mono('子模式'), `${C.modes} 项：DominoEX 8 / 16 / 11 / 4 / 22 / 5；默认 8`, 'codec_modes::DOMINOEX_MODES', F.badge('静态数据', 'accent')],
          [F.mono('FEC'), '1 个复选框，默认关闭；是否开启必须与发送端一致', 'dominoex_decoder_page.rs · params.fec', F.badge('用户选择')],
          [F.mono('会话状态'), 'reading / processing / elapsed / cancel / reset', 'DecodeSession（decode_session.rs）', F.badge('本地异步')],
          [F.mono('解码结果'), 'text（主信道）+ id（二次信道，可选）', 'dominoex_worker.rs::parse_message', F.badge('随文件可得', 'accent')],
          [F.mono('解码器'), 'public/decode-worker.js + public/dominoex-worker/*', 'Web Worker · 音频不上传', F.badge('本机')],
          [F.mono('错误回执'), `${C.errors} 种页面回执 + ${C.sessionErrors} 种会话回执：文件过大 / 超时 / 通用失败 / 读取或发送失败 / Worker 创建失败`, 'data/i18n/{zh,en,es}/tools.json · decode_session.rs', F.badge('界面词典', 'accent')],
          [F.mono('空态策略'), '未选文件不预置文本；失败显示错误而不是空文本；ID 为空时不渲染该行', '页面状态机', F.badge('必须保持')],
          [F.mono('页尾'), '自测 0 题 / 相关主题 0 条 / 溯源行 0 条', 'topic_quiz / related / ProvenanceNote 均未登记', F.badge('不适用')],
          [F.mono('多语言'), '页面文案经 t() / tf() 取界面词典（en / es）', 'data/i18n/*/tools.json · common.json · radio.json', F.badge('译文层')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；音频不出浏览器', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('派生层'), '短写 08 / 16 / …、收信条件卡、五态快照、纸条与 ID 行', '设计板呈现 · 不改写 Worker 结果', F.badge('派生')],
          [F.mono('示例数据'), 'recording.wav +「示例文本」+〔示例 ID〕', '设计板示意样本 · 非业务读数', F.badge('示意样本')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('子模式短写、五态快照与收信条件卡都是版式层：核心提供的是 DOMINOEX_MODES 的 6 个值与 Worker 返回的 text / id；不新增波特、带宽、频率或自动识别。')}
    ${F.note('页尾自测 / 相关主题 / 溯源行未登记，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-dom-contract', attrs: `data-dom-board-only="1"`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 设计板专用：改版对照 ---------- */
  const changed = [
    ['页头', '标题 + 一行副标题，右侧一个「数字模式知识」按钮', '身份 + **IFK+ 收信条件卡** + 4 项计数 + 读法 + 能力边界'],
    ['说明', '一张通栏说明卡，四句话混在一起', '**01 调谐** 的两条一致性 + **02 收件口**的本机说明；四句话拆到对应位置'],
    ['子模式', '一个 320px 选择框，看不到其余 5 个选项', '**6 行模式架**：编号 / 名称 / 短写 / DEFAULT；顺序照录 core'],
    ['FEC', '一行复选框 + 两行灰字', '**两态对照**（关闭默认 / 开启 MultiPSK）+ MATCH 核对 + 乱码提示'],
    ['上传', '148px 虚线框 + 两行字', '**收件口**：波形图标、WAV / 单文件 / 8 MiB、本机解码标签、原文说明'],
    ['读取 / 解码', '一行 spinner + 已用时 + 取消', '**两张状态卡**并置：读取… / 后台解码…；都保留已用时与取消'],
    ['错误', '一条红色横条，只有当前错误', '**错误态卡** + **3 种页面回执** + **2 种会话回执**（读取 / 发送、Worker 创建），占位符不写死'],
    ['结果', '文件名 + 一行重置 + 一块 pre 文本', '**会话条** + **纸带**（保留换行 / 断行标注）+ **可选 ID 行** + 「解码其他文件」'],
    ['ID 信标', '有则一行小灰字，无则消失', '**独立读数行**，明确「有则显示，无则整行不出现」'],
    ['页尾', '没有内容，读者不知道是结束还是缺失', '**04 页尾**：自测 0 / 相关 0 / 溯源 0，三项都写明未登记'],
    ['手机', '说明卡 106px、配置卡 386px；操作与结果同列堆叠', '收信条件整宽、模式架单列、状态卡单列、纸条 12px；0 横向滚'],
    ['能力', '1 个上传口 + 2 个参数 + 5 种状态', '**一条不多**：无播放 / 剪辑 / 下载 / 复制 / 历史 / 收藏 / 自动识别 / 服务端上传'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-dom-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-dominoex-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-dom-changed', attrs: `data-dom-board-only="1"`, rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 12 条') })}`;

  /* ---------- 设计板专用：族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-dom-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 调谐 → 02 收件口（拖放 + 状态快照）→ 03 结果 / 回执 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.frame · F.panel · F.panelHead · F.tag · F.badge · F.alert · F.btn · F.table · F.note · F.iconSvg'],
          ['差异清单', `本页 = ${C.modes} 子模式 + 1 个 FEC 复选框 + 1 个上传口 + ${C.states} 种状态 + ${C.allErrors} 种错误回执；无搜索、筛选、详情、导出、历史或本地存储。`],
          ['相邻页面', '/navtex-decode NAVTEX 解码；/mfsk-decode MFSK 解码；/rtty-decode RTTY 解码；/psk-decode PSK31 解码；/modes 数字模式。本页只解 DominoEX WAV。'],
          ['覆盖路由', '/dominoex-decode · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-dom-family', attrs: `data-dom-board-only="1"`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-TL', 'tools 族 · 单文件解码') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-dom-page" data-route-board="pg_dominoex_decode" data-sig="lab" data-data-source="${escText(contract.source)}" data-availability="${escText(contract.availability)}" data-api="0">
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
