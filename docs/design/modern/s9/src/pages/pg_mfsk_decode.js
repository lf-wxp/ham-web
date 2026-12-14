/* S9 CONSOLE · s9/src/pages/pg_mfsk_decode.js · MFSK 解码器（/mfsk-decode）页面级板
   功能基线：crates/app/src/pages/mfsk_decoder/{mfsk_decoder_page,mfsk_worker}.rs
   + crates/app/src/decode_session.rs（读取 / 解码 / 取消 / 超时 / 重置）
   + crates/app/src/ui/file_drop_zone.rs（单文件拖放）
   + crates/app/src/codec_modes.rs::MFSK_MODES（11 个子模式，默认 16）
   + crates/app/src/components/common/{decoded_pictures,decode_tracking_note}.rs
   + data/i18n/{zh,en,es}/tools.json、common.json、radio.json 的页面文案
   + 路由外壳：/mfsk-decode 不在 topic_quiz::TOPIC_TOPS、related::RELATED；
     MfskDecoderPage 未挂 ProvenanceNote，页尾 0 块。
   版面：页头（多音收信条件 + 本机边界）→ 01 调谐（11 子模式 + 中心频率 / 边带）
        → 02 收件口（空闲 + 读取 / 解码 / 错误三态）
        → 03 结果（会话条 + 解码纸带 + 遥测 / 图片）/ 回执 → 04 页尾 0 块
        → 状态 / 版式 / 数据契约 / 改版 / 族级。

   结果态的文件名 recording.wav、「示例文本」、中心频率 1500.0 Hz、交织深度 2、
   跟踪读数与示例图片都是设计板示意样本，不是产品预置数据；
   子模式、图片模式、8 MiB、错误回执与文案都是页面 / 词典的逐字快照。
   真实口径与差异见 docs/design/modern/s9-mfsk-decoder-page-redesign.md。 */

/* crates/app/src/codec_modes.rs::MFSK_MODES（11 条，顺序照录；默认第 1 条 "16"）。
   img 来自 MFSK_PICTURE_MODES = ["16", "32", "64", "128"]，只表示该子模式可出图片。 */
S9.MFSK_MODES = [
  { value: '16', label: 'MFSK16', def: true, img: true },
  { value: '8', label: 'MFSK8', def: false, img: false },
  { value: '4', label: 'MFSK4', def: false, img: false },
  { value: '11', label: 'MFSK11', def: false, img: false },
  { value: '22', label: 'MFSK22', def: false, img: false },
  { value: '31', label: 'MFSK31', def: false, img: false },
  { value: '32', label: 'MFSK32', def: false, img: true },
  { value: '64', label: 'MFSK64', def: false, img: true },
  { value: '128', label: 'MFSK128', def: false, img: true },
  { value: '64L', label: 'MFSK64L', def: false, img: false },
  { value: '128L', label: 'MFSK128L', def: false, img: false },
];

/* 五态是产品的真实分支：空闲 / 读取 / 解码 / 错误 / 结果。
   读取与解码共用同一条状态区；结果态替换上传区。 */
S9.MFSK_STATES = [
  { key: 'idle', label: '空闲', en: 'IDLE', text: '未选文件；参数与拖放区可操作，无结果、无错误。' },
  { key: 'reading', label: '读取', en: 'READING', text: '正在读取文件…；显示已用时与取消，拖放区隐藏。' },
  { key: 'decoding', label: '解码', en: 'DECODING', text: '正在后台解码，请稍候…；显示已用时与取消，拖放区隐藏。' },
  { key: 'error', label: '错误', en: 'ERROR', text: '保留参数与输入区并给出原因；可重新选择文件。' },
  { key: 'result', label: '结果', en: 'RESULT', text: '替换上传区：文件名、解码文本、遥测与图片、「解码其他文件」。' },
];

/* 四条页面回执逐字来自 tools.json，两条会话回执来自 decode_session.rs / radio.json；
   {} 是产品的占位符（过大时填实际 MB 与上限，中心越界时填原文），设计板不写死示例值。 */
S9.MFSK_ERRORS = [
  { key: 'too-large', label: '文件过大', trigger: '读取前拦截', text: '文件过大（约 {} MB），上限 {} MB。请先降采样到 8–16 kHz 单声道。', source: 'tools.json' },
  { key: 'center', label: '中心频率越界', trigger: '参数校验', text: '中心频率越界（信号带须完整落在 0 与采样率的一半之间）：{}', source: 'tools.json' },
  { key: 'timeout', label: '解码超时', trigger: '会话超时', text: '解码超时：已终止（录音过长，或该模式下没有可解调的信号）', source: 'tools.json' },
  { key: 'failed', label: '解码失败', trigger: 'Worker 异常 / 协议错误', text: '解码失败，请确认录音格式（WAV）与所选参数与信号一致', source: 'tools.json' },
  { key: 'io', label: '读取 / 发送失败', trigger: '文件 IO / postMessage', text: '文件读取或发送失败（{}）', source: 'tools.json' },
  { key: 'no-worker', label: 'Worker 未创建', trigger: 'Worker 启动失败', text: '无法创建解码 Worker，请刷新页面重试', source: 'radio.json' },
];

/* 页尾外壳口径：三项都未登记。 */
S9.MFSK_SHELL = {
  quiz: 0,
  related: 0,
  provenance: 0,
};

S9.MFSK_COUNT = {
  modes: S9.MFSK_MODES.length,
  pictures: S9.MFSK_MODES.filter((m) => m.img).length,
  states: S9.MFSK_STATES.length,
  errors: S9.MFSK_ERRORS.length,
  limit: '8 MiB',
  upload: 1,
};

S9.mfkNo = (i) => String(i + 1).padStart(2, '0');

/* 音调梳只画「一排等间隔音调里择一」的形态：12 根竖条、1 根点亮；
   不标频率、不标音调数，也不表示任何子模式的音调分布。 */
S9.mfkToneHeights = [38, 52, 30, 66, 44, 72, 36, 58, 48, 64, 40, 54];
S9.mfkComb = () => `<span class="s9-mfk-comb" aria-hidden="true">${S9.mfkToneHeights.map((h, i) => `<i data-on="${i === 5 ? '1' : '0'}" style="--h:${h}%"></i>`).join('')}</span>`;

/* 拖放区的波形图标：三条递进的弧，与产品 FileDropZone 的 Waves 图标同义。 */
S9.mfkDropIcon = () => `<svg class="s9-mfk-drop-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M3 12c2.5-5 5-5 7.5 0s5 5 7.5 0"></path>
  <path d="M5.5 17c2-4 4-4 6 0s4 4 6 0"></path>
  <path d="M8 7c1.5-3 3-3 4.5 0s3 3 4.5 0"></path>
</svg>`;

/* 示例图片只画像素块：图注的尺寸 / 彩色状态是设计板示例，不是解码结果。 */
S9.mfkPicture = () => `<svg class="s9-mfk-picture-svg" viewBox="0 0 96 72" aria-hidden="true">
  <rect width="96" height="72" fill="var(--screen-bg)"></rect>
  <path d="M8 56h80M8 40h80M8 24h80M24 8v56M48 8v56M72 8v56" stroke="var(--screen-grid)" stroke-width="1"></path>
  <rect x="8" y="8" width="16" height="16" fill="var(--blue)"></rect>
  <rect x="24" y="8" width="24" height="16" fill="var(--surface-3)"></rect>
  <rect x="48" y="8" width="16" height="16" fill="var(--accent)"></rect>
  <rect x="64" y="8" width="24" height="16" fill="var(--surface-3)"></rect>
  <rect x="8" y="24" width="16" height="16" fill="var(--gold)"></rect>
  <rect x="24" y="24" width="16" height="16" fill="var(--blue)"></rect>
  <rect x="40" y="24" width="32" height="16" fill="var(--surface-3)"></rect>
  <rect x="72" y="24" width="16" height="16" fill="var(--green)"></rect>
  <rect x="8" y="40" width="32" height="16" fill="var(--surface-3)"></rect>
  <rect x="40" y="40" width="16" height="16" fill="var(--accent)"></rect>
  <rect x="56" y="40" width="16" height="16" fill="var(--blue)"></rect>
  <rect x="72" y="40" width="16" height="16" fill="var(--surface-3)"></rect>
  <rect x="8" y="56" width="16" height="8" fill="var(--green)"></rect>
  <rect x="24" y="56" width="48" height="8" fill="var(--surface-3)"></rect>
  <rect x="72" y="56" width="16" height="8" fill="var(--gold)"></rect>
</svg>`;

S9.B.pg_mfsk_decode = () => {
  const C = S9.MFSK_COUNT;
  const contract = S9.routeDataContract('/mfsk-decode', 'toolCalc');

  /* ---------- 页头：身份 + 多音收信条件 ---------- */
  const reel = S9.MFSK_MODES.map((m) => `<span class="s9-mfk-reel-cell${m.def ? ' is-on' : ''}" aria-hidden="true">
    <b class="s9-mono">${m.value}</b>
  </span>`).join('');

  const head = `<div class="s9-mfk-head" ${S9.attrI(1)}>
    <div class="s9-mfk-head-main">
      <span class="s9-mfk-kicker s9-mono">TOOLS / DECODE · MULTI-TONE FSK</span>
      <div class="s9-mfk-title-row">
        <h2 class="s9-h s9-mfk-title">MFSK 解码器</h2>
        <span class="s9-mfk-title-en s9-mono">MULTI-FREQUENCY SHIFT KEYING</span>
        <span class="s9-mfk-count s9-mono">
          <span>${C.modes} 子模式<i>·</i></span>
          <span>${C.pictures} 图片模式<i>·</i></span>
          <span>${C.states} 状态<i>·</i></span>
          <span>${C.limit} 上限</span>
        </span>
      </div>
      <p class="s9-mfk-sub">上传 MFSK 录音（WAV），在浏览器里离线解码出文本</p>
      <p class="s9-mfk-scope">本页只做「选子模式 → 选中心频率 / 边带 → 选 WAV → 读取 → 解码 → 读文本 / 图片」：没有录音、播放、剪辑、下载音频、历史或服务端上传；解码结果只来自所选录音。页尾没有自测、相关主题或溯源行（路由未登记）。</p>
    </div>
    <div class="s9-mfk-head-side">
      <div class="s9-mfk-head-tools">
        <div class="s9-mfk-tags">${F.tag('LOCAL · 本机')}${F.tag('SIG · LAB', { tone: 'blue' })}</div>
        ${F.btn(`数字模式知识`, { variant: 'outline', small: true, noArrow: true, href: `#/knowledge`, act: 'go', board: 'knowledge' })}
      </div>
      <div class="s9-mfk-rx" aria-label="MFSK 收信条件示意：11 个子模式、4 个图片模式、5 种状态、8 MiB 上限，音频不上传">
        <div class="s9-mfk-rx-head">
          <span>多音收信 / TONE COMB</span>
          <span class="s9-mono">${C.modes} MODES</span>
        </div>
        <div class="s9-mfk-rx-default">
          <span class="s9-mfk-rx-label s9-mono">SUBMODE</span>
          <b class="s9-mono">16</b>
          <span class="s9-mfk-rx-def s9-mono">DEFAULT</span>
          <span class="s9-mfk-rx-lamp" aria-hidden="true"></span>
          <span class="s9-mfk-rx-lamp-label s9-mono">AUTO</span>
        </div>
        <div class="s9-mfk-reel" aria-hidden="true">${reel}</div>
        <div class="s9-mfk-rx-wave">
          ${S9.mfkComb()}
          <span class="s9-mfk-rx-wave-label s9-mono">多音择一 · 形态示意 · 非实测频谱</span>
        </div>
        <div class="s9-mfk-rx-grid">
          <div><span>子模式</span><b class="s9-mono">${C.modes}</b></div>
          <div><span>图片模式</span><b class="s9-mono">${C.pictures}</b></div>
          <div><span>状态</span><b class="s9-mono">${C.states}</b></div>
          <div><span>音频上传</span><b class="s9-mono">0</b></div>
        </div>
      </div>
      ${F.note('AUTO 指中心频率留空时的自动检测；16 只是 MFSK16 的短写，不是频率。音调梳只表示「一排等间隔音调里择一」，不表示任何子模式的音调数。')}
    </div>
  </div>`;

  /* ---------- 01 调谐：11 个子模式摊开 + 中心频率 / 边带 ---------- */
  const modeRow = (m, i) => `<div class="s9-mfk-mode" role="listitem" data-on="${m.def ? '1' : '0'}">
    <span class="s9-mfk-mode-no s9-mono" aria-hidden="true">${S9.mfkNo(i)}</span>
    <div class="s9-mfk-mode-main">
      <div class="s9-mfk-mode-line">
        <span class="s9-mfk-mode-name">${escText(m.label)}</span>
        <span class="s9-mfk-mode-val s9-mono" aria-hidden="true">${m.value}</span>
        ${m.def ? '<span class="s9-mfk-mode-flag">DEFAULT</span>' : ''}
        ${m.img ? '<span class="s9-mfk-mode-img">IMG</span>' : ''}
      </div>
    </div>
  </div>`;

  const setup = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="mfk-setup-h">收信参数：十一个子模式、中心频率与边带反转</h3>
    <div class="s9-mfk-setup-body">
      <div class="s9-mfk-submode">
        <div class="s9-mfk-k-row">
          <span class="s9-mfk-k">子模式</span>
          <span class="s9-mfk-k-en s9-mono">SUBMODE · ${C.modes} 选 1</span>
        </div>
        <div class="s9-mfk-select" aria-hidden="true">
          <span class="s9-mfk-select-value s9-mono">MFSK16</span>
          <span class="s9-mfk-select-caret">${F.iconSvg('chevron', { className: 's9-ico-inline' })}</span>
        </div>
        <div class="s9-mfk-rack" role="list" aria-label="十一个 MFSK 子模式，MFSK16 为默认，IMG 表示该子模式可出图片">
          ${S9.MFSK_MODES.map(modeRow).join('')}
        </div>
        <p class="s9-mfk-hint">必须与录音所用的子模式一致（波特率与带宽都不同）；不确定时从 MFSK16 试起。</p>
        <p class="s9-mfk-note">产品仍是一个选择框；这里把 ${C.modes} 个选项摊开，方便对照录音。顺序即 MFSK_MODES 顺序，不按速度重排；<b>IMG</b> 只表示该子模式可出图片（16 / 32 / 64 / 128）。</p>
      </div>
      <div class="s9-mfk-tune">
        <div class="s9-mfk-k-row">
          <span class="s9-mfk-k">中心频率（Hz，留空 = 自动检测）</span>
          <span class="s9-mfk-k-en s9-mono">CENTER · OPTIONAL</span>
        </div>
        <div class="s9-mfk-field">
          <span class="s9-mfk-field-ph">留空 = 自动检测</span>
          <span class="s9-mfk-field-unit s9-mono">Hz</span>
        </div>
        <div class="s9-mfk-center-states">
          <span class="s9-mfk-mini-chip">留空 → AUTO</span>
          <span class="s9-mfk-mini-chip">填数值 → 手填</span>
        </div>
        <p class="s9-mfk-hint">信号带的中点，即瀑布图上的载频。自动检测在信号很弱时可能偏出一个音调，解出乱码时请手填。</p>
        <div class="s9-mfk-k-row s9-mfk-k-row--gap">
          <span class="s9-mfk-k">边带反转（LSB 录音）</span>
          <span class="s9-mfk-k-en s9-mono">CHECKBOX · 2 态</span>
        </div>
        <div class="s9-mfk-rev-states">
          <div class="s9-mfk-rev" data-on="1">
            <span class="s9-mfk-check" data-checked="1" aria-hidden="true">${F.iconSvg('check', { className: 's9-ico-inline' })}</span>
            <div class="s9-mfk-rev-copy">
              <div class="s9-mfk-rev-head"><b>关闭</b><span class="s9-mono">DEFAULT</span></div>
              <p>默认按正常音调序解码。</p>
            </div>
          </div>
          <div class="s9-mfk-rev" data-on="0">
            <span class="s9-mfk-check" aria-hidden="true"></span>
            <div class="s9-mfk-rev-copy">
              <div class="s9-mfk-rev-head"><b>开启</b><span class="s9-mono">LSB 录音</span></div>
              <p>按反转后的音调序解调。</p>
            </div>
          </div>
        </div>
        <p class="s9-mfk-hint">用下边带收到的录音音调顺序是反的，但听起来没有区别 —— 解出乱码时勾上再试。</p>
        <div class="s9-mfk-lock">
          <span class="s9-mfk-lock-k s9-mono">MATCH</span>
          <div><b>子模式</b><span>必须等于录音的子模式</span></div>
          <div><b>中心频率</b><span>留空自动；手填须是信号带中点</span></div>
          <div><b>边带</b><span>LSB 录音才开启反转</span></div>
        </div>
        <p class="s9-mfk-note">三项都必须与录音一致；本页不猜子模式，也不自动尝试边带。</p>
      </div>
    </div>
    <div class="s9-mfk-panel-foot">${F.note('子模式、中心频率与边带三项共同决定能否解出可读文本；中心频率留空是默认路径，手填时在参数构建阶段校验范围。')}</div>
  `, { className: 's9-mfk-setup', attrs: `aria-labelledby="mfk-setup-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 调谐 / SETUP', `${C.modes} 子模式 · 中心频率可留空 · 边带 2 态`) })}`;

  /* ---------- 02 收件口：空闲拖放区 + 读取 / 解码 / 错误三态 ---------- */
  const mini = (state, body) => `<div class="s9-mfk-mini" data-kind="${state.key}">
    <div class="s9-mfk-mini-head">
      <span class="s9-mfk-mini-no s9-mono" aria-hidden="true">${S9.mfkNo(S9.MFSK_STATES.indexOf(state))}</span>
      <span class="s9-mfk-mini-name">${state.label} / ${state.en}</span>
    </div>
    <div class="s9-mfk-mini-body">${body}</div>
    <p class="s9-mfk-mini-note">${state.text}</p>
  </div>`;

  const reading = mini(S9.MFSK_STATES[1], `<div class="s9-mfk-line">
    <i class="s9-mfk-spin" aria-hidden="true"></i>
    <span>正在读取文件…</span>
    <b class="s9-mono">0.0 s</b>
  </div>
  <div class="s9-mfk-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const decoding = mini(S9.MFSK_STATES[2], `<div class="s9-mfk-line">
    <i class="s9-mfk-spin" aria-hidden="true"></i>
    <span>正在后台解码，请稍候…</span>
    <b class="s9-mono">1.4 s</b>
  </div>
  <div class="s9-mfk-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const error = mini(S9.MFSK_STATES[3], `${F.alert('文件过大（约 {} MB），上限 {} MB。请先降采样到 8–16 kHz 单声道。', { tone: 'error' })}
  <div class="s9-mfk-mini-actions">${F.note('其余五种回执见 03。', { style: 'display: block' })}</div>`);

  const intake = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="mfk-intake-h">录音上传与读取、解码、错误状态</h3>
    <div class="s9-mfk-intake-body">
      <div class="s9-mfk-dropcol">
        <div class="s9-mfk-drop">
          <span class="s9-mfk-drop-mark">${S9.mfkDropIcon()}</span>
          <span class="s9-mfk-drop-title">选择一段 MFSK 录音</span>
          <span class="s9-mfk-drop-hint">点击选择或拖拽音频文件到此处</span>
          <span class="s9-mfk-drop-meta s9-mono">WAV · 单文件 · ≤ ${C.limit}</span>
        </div>
        <div class="s9-mfk-drop-tags">${F.tag('WAV')}${F.tag(`≤ ${C.limit}`)}${F.tag('本机解码', { tone: 'green' })}</div>
        <p class="s9-mfk-intake-copy">上传一段 MFSK 录音（多频移键控：每个符号从一排等间隔的音调里选一个，全程带前向纠错，弱信号下很稳；MFSK16 最常见）。中心频率默认自动检测。</p>
        <p class="s9-mfk-intake-copy">解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。</p>
        <p class="s9-mfk-note">产品只接受 audio/wav / .wav；没有播放、剪辑、录音或批量上传。</p>
        <div class="s9-mfk-chain" aria-hidden="true">
          <span class="s9-mfk-chain-node"><b class="s9-mono">WAV</b><i>录音</i></span>
          <span class="s9-mfk-chain-arrow">→</span>
          <span class="s9-mfk-chain-node"><b class="s9-mono">WORKER</b><i>本机解码</i></span>
          <span class="s9-mfk-chain-arrow">→</span>
          <span class="s9-mfk-chain-node"><b class="s9-mono">TEXT</b><i>解码文本</i></span>
          <span class="s9-mfk-chain-arrow">→</span>
          <span class="s9-mfk-chain-node"><b class="s9-mono">PIC</b><i>可选图片</i></span>
        </div>
      </div>
      <div class="s9-mfk-minis">
        ${reading}
        ${decoding}
        ${error}
      </div>
    </div>
    <div class="s9-mfk-panel-foot">${F.note('空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取和解码都显示已用时与取消，取消后回到空闲。')}</div>
  `, { className: 's9-mfk-intake', attrs: `aria-labelledby="mfk-intake-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 收件口 / INTAKE', '空闲 · 读取 · 解码 · 错误') })}`;

  /* ---------- 03 结果与回执 ---------- */
  const result = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="mfk-result-h">解码结果：文件名、解码文本、中心频率、交织深度、跟踪修正与图片</h3>
    ${F.sessionBar({
      prefix: 'mfk',
      mark: S9.mfkComb(),
      label: '输入文件 / INPUT',
      name: 'recording.wav',
      meta: [{ kind: 'chip', text: '结果' }],
      action: F.btn('解码其他文件', { variant: 'outline', small: true, noArrow: true }),
    })}
    <div class="s9-mfk-result-body">
      <div class="s9-mfk-tape">
        <div class="s9-mfk-tape-head">
          <span class="s9-mono">TRANSCRIPT / 解码文本</span>
          <span class="s9-mfk-tape-flag s9-mono">保留换行 · 长行断行</span>
        </div>
        <pre>（示例文本 · 非真实解码结果）
CQ CQ DE BG1AAA
MFSK16 测试文本 · 第二行
第二行较长时在窄屏断行，不横向滚动</pre>
      </div>
      <div class="s9-mfk-telemetry">
        <div class="s9-mfk-readout" aria-label="解码遥测读数（示例）">
          <div class="s9-mfk-readout-head">
            <span>遥测 / READOUT</span>
            <span class="s9-mfk-sample s9-mono">示例读数</span>
          </div>
          <div class="s9-mfk-readout-row">
            <span class="s9-mono">CENTER</span>
            <b class="s9-mono">1500.0 Hz</b>
            <span>留空时是自动检测结果；手填时即所用中心频率</span>
          </div>
          <div class="s9-mfk-readout-row">
            <span class="s9-mono">DEPTH</span>
            <b class="s9-mono">2</b>
            <span>交织深度取自 Worker 结果</span>
          </div>
        </div>
        <div class="s9-mfk-tracking">
          <div class="s9-mfk-tracking-head">
            <span>跟踪修正 / TRACKING</span>
            <span class="s9-mfk-sample s9-mono">示例读数</span>
          </div>
          <div class="s9-mfk-tracking-row">
            <span class="s9-mono">CLOCK</span>
            <b class="s9-mono">+12 ppm</b>
            <span>已修正录音时钟误差（正 = 录音时钟偏慢）</span>
          </div>
          <div class="s9-mfk-tracking-row">
            <span class="s9-mono">DRIFT</span>
            <b class="s9-mono">+0.35 Hz/s</b>
            <span>已修正频漂（正 = 频率越来越高）</span>
          </div>
          <p class="s9-mfk-note">没有跟踪到时整行不出现；两项都可能是 0。</p>
        </div>
        <div class="s9-mfk-picture">
          <div class="s9-mfk-picture-head">
            <span>图片 / PICTURE</span>
            <span class="s9-mfk-sample s9-mono">示例图片</span>
          </div>
          <div class="s9-mfk-picture-body">
            ${S9.mfkPicture()}
            <div class="s9-mfk-picture-meta">
              <b>图片 1：160 × 120，彩色</b>
              <span>图注与尺寸来自 Worker；图片按像素放大显示。</span>
              ${F.btn('下载 PNG', { variant: 'outline', small: true, noArrow: true })}
            </div>
          </div>
          <p class="s9-mfk-note">没有图片时整块不出现；正文里有图片报头却没解出图片时，显示下面的跳过说明。</p>
          <p class="s9-mfk-skipped">正文里有图片报头，但没有解出图片：图片模式要求录音采样率等于该模式的标称采样率，且报头之后录到了图像。</p>
        </div>
      </div>
    </div>
    <div class="s9-mfk-panel-foot">${F.note('文件名、正文、中心频率、交织深度、跟踪修正与图片都来自 Worker；recording.wav、示例文本、示例读数与示例图片只画版式，不是产品预置数据。没有复制 / 下载音频 / 分享按钮；图片的「下载 PNG」是产品既有能力。')}</div>
  `, { className: 's9-mfk-result', attrs: `aria-labelledby="mfk-result-h"`, rawBody: true, head: F.panelHead('03 结果 / RESULT', '结果态 · 替换上传区') })}`;

  const receipt = (e, i) => F.receiptRow('mfk', { ...e, src: e.source }, { index: i });

  const receipts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="mfk-receipts-h">六种错误回执</h3>
    <div class="s9-mfk-receipts-body">
      <div class="s9-mfk-errors">${S9.MFSK_ERRORS.map(receipt).join('')}</div>
      <div class="s9-mfk-local">${F.tag('Web Worker')}${F.tag('音频不上传', { tone: 'green' })}${F.tag(`${C.limit} 上限`)}</div>
    </div>
    <div class="s9-mfk-panel-foot">${F.note('错误文案逐字来自界面词典与会话实现；文件过大在读取前拦截，中心频率在参数构建时校验，超时与失败来自会话。页面不提供重试按钮，重新选择文件即可。')}</div>
  `, { className: 's9-mfk-receipts', attrs: `aria-labelledby="mfk-receipts-h"`, rawBody: true, head: F.panelHead('回执 / RECEIPTS', `${C.errors} 种错误 · 逐字照录`) })}`;

  const deck = `<div class="s9-mfk-deck" ${S9.attrI(4)}>${result}${receipts}</div>`;

  /* ---------- 04 页尾：路由外壳没有追加任何块 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-mfk-after-body">
      <div class="s9-mfk-after-cell">
        <span class="s9-mono">自测</span>
        <b>${S9.MFSK_SHELL.quiz} · 未登记</b>
        <p>/mfsk-decode 不在 topic_quiz::TOPIC_TOPS，路由外壳不追加自测。</p>
      </div>
      <div class="s9-mfk-after-cell">
        <span class="s9-mono">相关主题</span>
        <b>${S9.MFSK_SHELL.related} · 未登记</b>
        <p>/mfsk-decode 不在 related::RELATED，路由外壳不追加相关主题。</p>
      </div>
      <div class="s9-mfk-after-cell">
        <span class="s9-mono">溯源行</span>
        <b>${S9.MFSK_SHELL.provenance} · 未挂载</b>
        <p>MfskDecoderPage 没有挂 ProvenanceNote，页尾没有来源行。</p>
      </div>
    </div>
    <div class="s9-mfk-panel-foot">${F.note('产品页在这里没有内容；本板不补题库、不画假链接。')}</div>
  `, { className: 's9-mfk-after', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('04 页尾 / AFTER', '0 块 · 未登记外壳') })}`;

  /* ---------- 设计板专用：状态与空态 ---------- */
  const states = [
    ['空闲', '参数与拖放区可操作；无结果、无错误', '默认'],
    ['读取', '「正在读取文件…」+ 已用时 + 取消；拖放区隐藏', '子阶段'],
    ['解码', '「正在后台解码，请稍候…」+ 已用时 + 取消；拖放区隐藏', '子阶段'],
    ['结果', '文件名 + 解码文本 + 遥测 / 图片 +「解码其他文件」', '替换上传区'],
    ['文件过大', '错误回执；文件不被读取；参数仍在', '错误分支'],
    ['中心频率越界', '参数校验失败；文件已读完但不发给 Worker；参数仍在', '错误分支'],
    ['超时', '错误回执；Worker 已终止；参数仍在', '错误分支'],
    ['通用失败', '错误回执；协议错误 / Worker 异常；参数仍在', '错误分支'],
    ['取消', '回到空闲；清空文件名 / 结果 / 错误', '操作'],
    ['无跟踪', '结果只显示中心频率 / 深度；跟踪块不渲染', '结果分支'],
    ['无图片', '结果只显示文本与遥测；图片块不渲染', '结果分支'],
    ['图片跳过', '正文含图片报头但没解出图；显示跳过说明', '结果分支'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n === '默认' ? 'accent' : '')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('未选文件不预置文本；失败显示错误而不是空文本；没有跟踪 / 图片时整块不渲染；图片跳过时只给说明，不补假图。', { tone: 'info' })}
      <div class="s9-mfk-table-wrap" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('五态来自 DecodeSession 的真实分支；六种回执分属页面与会话；三个结果分支来自 Worker 返回的跟踪与图片字段。设计板并置快照，产品每次只显示一种。')}
    `, { className: 's9-mfk-states', attrs: `data-mfk-board-only="1"`, bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 会话 / 错误 / 结果分支`) })}`;

  /* ---------- 设计板专用：版式状态 ---------- */
  const wire = (kind) => `<div class="s9-mfk-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-mfk-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-mfk-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-mfk-layouts">
      ${layoutCard('桌面', '', '≥ 1200px', '页头左文右 340px 收信条件；01 子模式 1.1fr / 调谐 .9fr；02 拖放区 1.08fr / 三态 1fr；03 结果 1.6fr / 回执 1fr；04 三格。', 'desktop')}
      ${layoutCard('平板', 'blue', '1024–1199px', '页头纵排，收信条件整宽；01 / 02 / 03 全部单列；04 三格收窄。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '会话条换行；纸带与遥测单列；回执与图片块换行；01 / 02 / 03 / 04 全部单列。', 'mobile')}
      ${layoutCard('状态', 'gold', '5 种', '空闲 → 读取 → 解码 → 结果；错误是并列分支。产品每次只显示一种，设计板并置快照。', 'states')}
    </div>
    <div class="s9-mfk-layouts-foot">${F.note('本页没有筛选、排序、详情抽屉、历史、收藏、导出或复制；「状态」只有会话状态机与版式重排。')}</div>
  `, { className: 's9-mfk-layouts-panel', attrs: `data-mfk-board-only="1"`, rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 5 种状态') })}`;

  /* ---------- 设计板专用：数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-mfk-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 分组 / 签名；产品 PageSignature 为 Lab', 'crates/core/src/registry.rs · interaction.rs · S9.ROUTES', F.badge('已登记', 'accent')],
          [F.mono('上传入口'), `${C.upload} 个拖放区；accept audio/wav,.wav；上限 8 MiB`, 'FileDropZone + decode_session::MAX_UPLOAD_BYTES', F.badge('本机读取')],
          [F.mono('子模式'), `${C.modes} 项：16 / 8 / 4 / 11 / 22 / 31 / 32 / 64 / 128 / 64L / 128L；默认 16`, 'codec_modes::MFSK_MODES', F.badge('静态数据', 'accent')],
          [F.mono('图片模式'), `${C.pictures} 项：16 / 32 / 64 / 128（MFSK_PICTURE_MODES）`, 'codec_modes::MFSK_PICTURE_MODES', F.badge('静态数据', 'accent')],
          [F.mono('中心频率'), '1 个文本框，可留空；留空 = 自动检测；手填须 > 0 且有限', 'mfsk_decoder_page.rs · params.centerHz', F.badge('用户输入')],
          [F.mono('边带反转'), '1 个复选框，默认关闭；LSB 录音才开启', 'mfsk_decoder_page.rs · params.reverse', F.badge('用户选择')],
          [F.mono('会话状态'), 'reading / processing / elapsed / cancel / reset', 'DecodeSession（decode_session.rs）', F.badge('本地异步')],
          [F.mono('解码结果'), 'text（文本）+ centerHz + depth + clockPpm + driftHzPerS + pictures + pictureSkipped', 'mfsk_worker.rs::parse_message', F.badge('随文件可得', 'accent')],
          [F.mono('图片输出'), '每张图：width / height / color / PNG 下载；跳过时只给说明', 'decoded_pictures.rs · PicturePayload', F.badge('随文件可得', 'accent')],
          [F.mono('解码器'), 'public/decode-worker.js + public/mfsk-worker/*', 'Web Worker · 音频不上传', F.badge('本机')],
          [F.mono('错误回执'), `${C.errors} 种：过大 / 中心越界 / 超时 / 失败 / 读取发送 / Worker 未创建`, 'data/i18n/{zh,en,es}/tools.json · radio.json · decode_session.rs', F.badge('界面词典', 'accent')],
          [F.mono('空态策略'), '未选文件不预置文本；失败显示错误而不是空文本；跟踪 / 图片缺失时整块不渲染', '页面状态机', F.badge('必须保持')],
          [F.mono('页尾'), '自测 0 题 / 相关主题 0 条 / 溯源行 0 条', 'topic_quiz / related / ProvenanceNote 均未登记', F.badge('不适用')],
          [F.mono('多语言'), '页面文案经 t() / tf() 取界面词典（en / es）', 'data/i18n/*/tools.json · common.json · radio.json', F.badge('译文层')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；音频不出浏览器', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('派生层'), '短写 16 / 08 / …、收信条件卡、五态快照、遥测与图片块', '设计板呈现 · 不改写 Worker 结果', F.badge('派生')],
          [F.mono('示例数据'), 'recording.wav +「示例文本」+ 1500.0 Hz / 2 / +12 ppm / +0.35 Hz/s + 示例图片', '设计板示意样本 · 非业务读数', F.badge('示意样本')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('子模式短写、收信条件卡、五态快照、遥测与图片块都是版式层：核心提供的是 MFSK_MODES 的 11 个值与 Worker 返回的 text / centerHz / depth / clockPpm / driftHzPerS / pictures；不新增波特、带宽、频率或自动识别。')}
    ${F.note('页尾自测 / 相关主题 / 溯源行未登记，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-mfk-contract', attrs: `data-mfk-board-only="1"`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 设计板专用：改版对照 ---------- */
  const changed = [
    ['页头', '标题 + 一行副标题，右侧一个「数字模式知识」按钮', '身份 + **多音收信条件卡** + 4 项计数 + 读法 + 能力边界'],
    ['说明', '一张通栏说明卡，四句话混在一起', '**01 调谐** 的三项一致性 + **02 收件口**的本机说明；四句话拆到对应位置'],
    ['子模式', '一个 320px 选择框，看不到其余 10 个选项', '**11 行模式架**：编号 / 名称 / 短写 / DEFAULT / IMG；顺序照录 core'],
    ['中心频率', '一个文本框 + 两行灰字', '**读数式输入样本**（留空 = 自动检测）+ 留空 / 手填两态 + 原文提示'],
    ['边带反转', '一行复选框 + 两行灰字', '**两态对照**（关闭默认 / 开启 LSB）+ MATCH 三项核对'],
    ['上传', '148px 虚线框 + 两行字', '**收件口**：波形图标、WAV / 单文件 / 8 MiB、本机解码标签、原文说明、四节点链路'],
    ['读取 / 解码', '一行 spinner + 已用时 + 取消', '**两张状态卡**并置：读取… / 后台解码…；都保留已用时与取消'],
    ['错误', '一条红色横条，只有当前错误', '**错误态卡** + **6 种回执**（过大 / 中心越界 / 超时 / 失败 / 读取发送 / Worker 未创建），占位符不写死'],
    ['结果', '文件名 + 一行重置 + 一块 pre 文本', '**会话条** + **纸带** + **遥测 / 图片** + 「解码其他文件」'],
    ['遥测', '只有一行「中心频率 · 交织深度」灰字', '**CENTER / DEPTH / TRACKING** 三组读数，跟踪缺失时整行不出现'],
    ['图片', '结果下方一串 figure，无分支说明', '**图片块**：像素图 + 图注 + 下载 PNG + 跳过说明分支'],
    ['页尾', '没有内容，读者不知道是结束还是缺失', '**04 页尾**：自测 0 / 相关 0 / 溯源 0，三项都写明未登记'],
    ['手机', '说明 124px、配置 472px；操作与结果同列堆叠', '收信条件整宽、模式架单列、状态卡单列、纸带 12px；0 横向滚'],
    ['能力', '1 个上传口 + 3 个参数 + 5 种状态', '**一条不多**：无播放 / 剪辑 / 下载音频 / 复制 / 历史 / 收藏 / 自动识别 / 服务端上传'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-mfk-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-mfsk-decoder-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-mfk-changed', attrs: `data-mfk-board-only="1"`, rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 14 条') })}`;

  /* ---------- 设计板专用：族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-mfk-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 调谐 → 02 收件口（拖放 + 状态快照）→ 03 结果 / 回执 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.frame · F.panel · F.panelHead · F.tag · F.badge · F.alert · F.btn · F.table · F.note · F.iconSvg'],
          ['差异清单', `本页 = ${C.modes} 子模式 + ${C.pictures} 个图片模式 + 1 个中心频率输入 + 1 个边带复选框 + 1 个上传口 + ${C.states} 种状态 + ${C.errors} 种错误；无搜索、筛选、详情、导出、历史或本地存储。`],
          ['相邻页面', '/dominoex-decode DominoEX 解码；/thor-decode THOR 解码；/olivia-decode Olivia 解码；/rtty-decode RTTY 解码；/modes 数字模式。本页只解 MFSK WAV。'],
          ['覆盖路由', '/mfsk-decode · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-mfk-family', attrs: `data-mfk-board-only="1"`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-TL', 'tools 族 · 单文件解码') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-mfk-page" data-route-board="pg_mfsk_decode" data-sig="lab" data-data-source="${escText(contract.source)}" data-availability="${escText(contract.availability)}" data-api="0">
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
