/* S9 CONSOLE · s9/src/pages/pg_thor_decode.js · THOR 解码器（/thor-decode）页面级板
   功能基线：crates/app/src/pages/thor_decoder/{thor_decoder_page,thor_worker}.rs
   + crates/app/src/decode_session.rs（读取 / 解码 / 取消 / 超时 / 重置）
   + crates/app/src/ui/file_drop_zone.rs（单文件拖放）
   + crates/app/src/codec_modes.rs::THOR_MODES（15 个子模式，默认 16）与 THOR_PICTURE_MODES（7 个）
   + crates/app/src/components/common/{decoded_pictures,decode_tracking_note,decode_elapsed}.rs
   + data/i18n/{zh,en,es}/tools.json、common.json、radio.json 的页面文案
   + 路由外壳：/thor-decode 不在 topic_quiz::TOPIC_TOPS、related::RELATED；
     ThorDecoderPage 未挂 ProvenanceNote，页尾 0 块。
   版面：页头（三路收信条件 + 18 音调梳 + 本机边界）→ 01 调谐（K=7 / K=15 两组 15 子模式
        + 中心频率 + 边带反转 + MATCH）→ 02 收件口（空闲 + 读取 / 解码 / 错误三态）
        → 03 结果（会话条 + 正文纸带 + 三格读数 + ID / 图片两条支路）/ 回执三层
        → 04 页尾 0 块 → 状态 / 版式 / 数据契约 / 改版 / 族级。

   结果态的文件名 recording.wav、示例文本、中心频率 1337.5 Hz、时钟 +12 ppm、
   频漂 +0.42 Hz/s、示例 ID 与示例图片都是设计板示意样本，不是产品预置数据；
   子模式、K 分组、图片模式、8 MiB、错误回执与文案都是页面 / 词典的逐字快照。
   真实口径与差异见 docs/design/modern/s9-thor-decoder-page-redesign.md。 */

/* crates/app/src/codec_modes.rs::THOR_MODES（15 条，顺序照录；默认第 1 条 "16"）。
   k 取自页面提示「25 / 25x4 / 50x1 / 50x2 / 100 是用长约束卷积码的模式」；
   pic 来自 THOR_PICTURE_MODES = ["11","16","22","25","32","44","56"]，只表示可出图片。 */
S9.THOR_MODES = [
  { value: '16', label: 'THOR 16', k: 7, pic: true, def: true },
  { value: '8', label: 'THOR 8', k: 7, pic: false, def: false },
  { value: '4', label: 'THOR 4', k: 7, pic: false, def: false },
  { value: 'micro', label: 'THOR micro', k: 7, pic: false, def: false },
  { value: '5', label: 'THOR 5', k: 7, pic: false, def: false },
  { value: '11', label: 'THOR 11', k: 7, pic: true, def: false },
  { value: '22', label: 'THOR 22', k: 7, pic: true, def: false },
  { value: '32', label: 'THOR 32', k: 7, pic: true, def: false },
  { value: '44', label: 'THOR 44', k: 7, pic: true, def: false },
  { value: '56', label: 'THOR 56', k: 7, pic: true, def: false },
  { value: '25', label: 'THOR 25', k: 15, pic: true, def: false },
  { value: '25x4', label: 'THOR 25x4', k: 15, pic: false, def: false },
  { value: '50x1', label: 'THOR 50x1', k: 15, pic: false, def: false },
  { value: '50x2', label: 'THOR 50x2', k: 15, pic: false, def: false },
  { value: '100', label: 'THOR 100', k: 15, pic: false, def: false },
];

/* 五态是产品的真实分支：空闲 / 读取 / 解码 / 错误 / 结果。
   读取与解码共用同一条状态区；结果态替换整块输入区。 */
S9.THOR_STATES = [
  { key: 'idle', label: '空闲', en: 'IDLE', text: '未选文件；参数与拖放区可操作，无结果、无错误。' },
  { key: 'reading', label: '读取', en: 'READING', text: '正在读取文件…；显示已用时与取消，拖放区隐藏。' },
  { key: 'decoding', label: '解码', en: 'DECODING', text: '正在后台解码，请稍候…；显示已用时与取消，拖放区隐藏。' },
  { key: 'error', label: '错误', en: 'ERROR', text: '保留参数与输入区并给出原因；可重新选择文件。' },
  { key: 'result', label: '结果', en: 'RESULT', text: '替换输入区：文件名、正文、读数、可选 ID / 图片与「解码其他文件」。' },
];

/* 回执按来源分三层，逐字来自界面词典与会话实现；{} 是产品的占位符，设计板不写死示例值。
   信号层的 no-signal 由 Worker 回码，{} 里是 codec 名（THOR）。 */
S9.THOR_LAYERS = [
  {
    key: 'session',
    tag: 'SESSION',
    name: '会话层',
    note: '读取前 / 会话超时 / 协议兜底',
    items: [
      { label: '文件过大', trigger: '读取前拦截', text: '文件过大（约 {} MB），上限 {} MB。请先降采样到 8–16 kHz 单声道。' },
      { label: '解码超时', trigger: '会话超时 · 300 s', text: '解码超时：已终止（录音过长，或该模式下没有可解调的信号）' },
      { label: '解码失败', trigger: 'Worker 异常 / 协议错误', text: '解码失败，请确认录音格式（WAV）与所选参数与信号一致' },
      { label: '读取 / 发送失败', trigger: '文件 IO / postMessage', text: '文件读取或发送失败（{}）' },
      { label: 'Worker 未创建', trigger: 'Worker 启动失败', text: '无法创建解码 Worker，请刷新页面重试' },
    ],
  },
  {
    key: 'param',
    tag: 'PARAM',
    name: '参数层',
    note: '参数构建 / Worker 参数校验',
    items: [
      { label: '中心频率越界', trigger: '参数构建', text: '中心频率越界（信号带须完整落在 0 与采样率的一半之间）：{}' },
      { label: '不支持的子模式', trigger: 'Worker 参数', text: '不支持的子模式：{}' },
    ],
  },
  {
    key: 'signal',
    tag: 'SIGNAL',
    name: '信号层',
    note: '文件类型 / 采样率 / 解调结果',
    items: [
      { label: '未识别出信号', trigger: '解调失败', text: '解码失败：未识别出有效的 {} 信号' },
      { label: '不是 WAV', trigger: '文件类型', text: '不是有效的 WAV 文件' },
      { label: '采样率过低', trigger: '录音采样率', text: '采样率过低：该模式的音调带需要至少 {} Hz 的采样率' },
      { label: '数据不完整', trigger: '截断文件', text: '音频文件数据不完整' },
    ],
  },
];

/* 页尾外壳口径：三项都未登记。 */
S9.THOR_SHELL = {
  quiz: 0,
  related: 0,
  provenance: 0,
};

S9.THOR_COUNT = {
  modes: S9.THOR_MODES.length,
  k7: S9.THOR_MODES.filter((m) => m.k === 7).length,
  k15: S9.THOR_MODES.filter((m) => m.k === 15).length,
  pictures: S9.THOR_MODES.filter((m) => m.pic).length,
  states: S9.THOR_STATES.length,
  errors: S9.THOR_LAYERS.reduce((n, l) => n + l.items.length, 0),
  limit: '8 MiB',
  upload: 1,
};

S9.thorNo = (i) => String(i + 1).padStart(2, '0');

/* 18 音调梳只画「一排等间隔音调」的形态：18 根等高竖条、第一根点亮；
   不标频率、不标音调间隔，也不表示任何子模式的带宽。 */
S9.thorComb = () => `<span class="s9-thor-comb" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i data-on="${i === 0 ? '1' : '0'}"></i>`).join('')}</span>`;

/* 拖放区的波形图标：三条递进的弧，与产品 FileDropZone 的 Waves 图标同义。 */
S9.thorDropIcon = () => `<svg class="s9-thor-drop-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M3 12c2.5-5 5-5 7.5 0s5 5 7.5 0"></path>
  <path d="M5.5 17c2-4 4-4 6 0s4 4 6 0"></path>
  <path d="M8 7c1.5-3 3-3 4.5 0s3 3 4.5 0"></path>
</svg>`;

/* 示例图片只画四象限色块：图注的尺寸 / 彩色状态是设计板示例，不是解码结果。 */
S9.thorPicture = () => `<svg class="s9-thor-pic-svg" viewBox="0 0 59 74" aria-hidden="true">
  <rect width="29.5" height="37" fill="currentColor" opacity=".34"></rect>
  <rect x="29.5" width="29.5" height="37" fill="currentColor" opacity=".14"></rect>
  <rect y="37" width="29.5" height="37" fill="currentColor" opacity=".14"></rect>
  <rect x="29.5" y="37" width="29.5" height="37" fill="currentColor" opacity=".34"></rect>
  <path d="M0 37h59M29.5 0v74" stroke="currentColor" stroke-opacity=".28" stroke-width=".8"></path>
</svg>`;

S9.thorModeRow = (m, i) => `<div class="s9-thor-mode" role="listitem" data-on="${m.def ? '1' : '0'}">
  <span class="s9-thor-mode-no s9-mono" aria-hidden="true">${S9.thorNo(i)}</span>
  <span class="s9-thor-mode-name">${escText(m.label)}</span>
  <span class="s9-thor-mode-val s9-mono" aria-hidden="true">${m.value}</span>
  <span class="s9-thor-mode-flags">
    ${m.def ? '<span class="s9-thor-mode-flag">DEFAULT</span>' : ''}
    ${m.pic ? '<span class="s9-thor-mode-pic">PIC</span>' : ''}
  </span>
</div>`;

S9.B.pg_thor_decode = () => {
  const C = S9.THOR_COUNT;
  const contract = S9.routeDataContract('/thor-decode', 'toolCalc');
  const k7 = S9.THOR_MODES.filter((m) => m.k === 7);
  const k15 = S9.THOR_MODES.filter((m) => m.k === 15);

  /* ---------- 页头：身份 + 三路收信条件 ---------- */
  const head = `<div class="s9-thor-head" ${S9.attrI(1)}>
    <div class="s9-thor-head-main">
      <span class="s9-thor-kicker s9-mono">TOOLS / DECODE · THOR · 18-TONE IFK+</span>
      <div class="s9-thor-title-row">
        <h2 class="s9-h s9-thor-title">THOR 解码器</h2>
        <span class="s9-thor-title-en s9-mono">THOR / IFK+ · K=7 / K=15</span>
        <span class="s9-thor-count s9-mono">
          <span>${C.modes} 子模式<i>·</i></span>
          <span>${C.pictures} 图片模式<i>·</i></span>
          <span>${C.states} 状态<i>·</i></span>
          <span>${C.limit} 上限</span>
        </span>
      </div>
      <p class="s9-thor-sub">上传 THOR 录音（WAV），在浏览器里离线解码出文本</p>
      <p class="s9-thor-scope">本页只做「选子模式 → 选 WAV →（可选）填中心频率 / 勾边带反转 → 读取 → 解码 → 读正文 / ID / 图片」：没有播放、剪辑、录音、历史、收藏、批量或服务端上传；唯一的导出是图片的「下载 PNG」。页尾没有自测、相关主题或溯源行（路由未登记）。</p>
    </div>
    <div class="s9-thor-head-side">
      <div class="s9-thor-head-tools">
        <div class="s9-thor-tags">${F.tag('LOCAL · 本机')}${F.tag('SIG · LAB', { tone: 'blue' })}</div>
        ${F.btn(`数字模式知识`, { variant: 'outline', small: true, noArrow: true, href: `#/knowledge`, act: 'go', board: 'knowledge' })}
      </div>
      <div class="s9-thor-rx" aria-label="THOR 收信条件示意：15 个子模式、7 个图片模式、5 种状态、8 MiB 上限，音频不上传">
        <div class="s9-thor-rx-head">
          <span>THOR 收信 / 18 TONES</span>
          <span class="s9-mono">${C.modes} CH · ${C.pictures} PIC</span>
        </div>
        <div class="s9-thor-rx-default">
          <span class="s9-thor-rx-label s9-mono">SUBMODE</span>
          <b class="s9-mono">16</b>
          <span class="s9-thor-rx-def s9-mono">DEFAULT</span>
          <span class="s9-thor-rx-lamp" aria-hidden="true"></span>
          <span class="s9-thor-rx-lamp-label s9-mono">IDLE</span>
        </div>
        <div class="s9-thor-comb-wrap">
          ${S9.thorComb()}
          <span class="s9-thor-comb-label s9-mono">0 … 17 · 18 音调 · <wbr>形态示意 · 非实测频谱</span>
        </div>
        <div class="s9-thor-tracks-mini">
          <div><span class="s9-mono">MAIN</span><b>正文</b></div>
          <div><span class="s9-mono">ID</span><b>信标</b></div>
          <div><span class="s9-mono">PIC</span><b>图片</b></div>
        </div>
        <div class="s9-thor-rx-grid">
          <div><span>子模式</span><b class="s9-mono">${C.modes}</b></div>
          <div><span>图片模式</span><b class="s9-mono">${C.pictures}</b></div>
          <div><span>上限</span><b class="s9-mono">${C.limit}</b></div>
          <div><span>音频上传</span><b class="s9-mono">0</b></div>
        </div>
      </div>
      ${F.note('THOR 与 DominoEX 同族（IFK+）：THOR 始终带卷积码与交织，没有 FEC 开关；18 是音调格的编号，不是频率。')}
    </div>
  </div>`;

  /* ---------- 01 调谐：K=7 / K=15 两组共 15 个子模式 + 中心频率 / 边带 ---------- */
  const groupHead = (k, count, note, tone) => `<div class="s9-thor-group-head" data-k="${k}" data-tone="${tone}">
    <span class="s9-thor-group-name s9-mono">K = ${k}</span>
    <span class="s9-thor-group-tag">${count} 个子模式 · ${note}</span>
  </div>`;

  const setup = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="thor-setup-h">收信参数：十五个子模式（K=7 与 K=15 两组）、中心频率与边带反转</h3>
    <div class="s9-thor-setup-body">
      <div class="s9-thor-submode">
        <div class="s9-thor-k-row">
          <span class="s9-thor-k">子模式</span>
          <span class="s9-thor-k-en s9-mono">SUBMODE · ${C.modes} 选 1</span>
        </div>
        <div class="s9-thor-select" aria-hidden="true">
          <span class="s9-thor-select-value s9-mono">THOR 16</span>
          <span class="s9-thor-select-caret">${F.iconSvg('chevron', { className: 's9-ico-inline' })}</span>
        </div>
        ${groupHead(7, C.k7, '常速组', 'default')}
        <div class="s9-thor-rack" role="list" aria-label="THOR K=7 子模式，共 10 个，THOR 16 为默认">
          ${k7.map(S9.thorModeRow).join('')}
        </div>
        ${groupHead(15, C.k15, '长约束卷积码', 'long')}
        <div class="s9-thor-rack" role="list" aria-label="THOR K=15 子模式，共 5 个，使用长约束卷积码">
          ${k15.map((m, i) => S9.thorModeRow(m, i + k7.length)).join('')}
        </div>
        <p class="s9-thor-hint">必须与录音所用的子模式一致（波特率与带宽都不同）；不确定时从 THOR 16 试起。25 / 25x4 / 50x1 / 50x2 / 100 是用长约束卷积码的模式。</p>
        <p class="s9-thor-note">产品仍是一个选择框；这里把 15 个选项按 K 值摊开，组内顺序即 THOR_MODES 顺序，不按速度重排。<b>PIC</b> 只表示该子模式可出图片（11 / 16 / 22 / 25 / 32 / 44 / 56），取值列是 Worker 认得的参数名。</p>
      </div>
      <div class="s9-thor-tune">
        <div class="s9-thor-k-row">
          <span class="s9-thor-k">中心频率（Hz，留空 = 自动检测）</span>
          <span class="s9-thor-k-en s9-mono">CENTER · OPTIONAL</span>
        </div>
        <div class="s9-thor-field" aria-hidden="true">
          <span class="s9-thor-field-ph">留空 = 自动检测</span>
          <span class="s9-thor-field-unit s9-mono">Hz</span>
        </div>
        <div class="s9-thor-center-states">
          <span class="s9-thor-chip-mini">留空 → AUTO</span>
          <span class="s9-thor-chip-mini">填数值 → 手填</span>
        </div>
        <p class="s9-thor-hint">信号带的中点，即瀑布图上的载频。自动检测在信号很弱时可能偏出一个音调，解出乱码时请手填。</p>
        <div class="s9-thor-k-row s9-thor-k-row--gap">
          <span class="s9-thor-k">边带反转（LSB 录音）</span>
          <span class="s9-thor-k-en s9-mono">CHECKBOX · 2 态</span>
        </div>
        <div class="s9-thor-side-states">
          <div class="s9-thor-side" data-on="1">
            <span class="s9-thor-check" aria-hidden="true"></span>
            <div class="s9-thor-side-copy">
              <div class="s9-thor-side-head"><b>关闭</b><span class="s9-mono">DEFAULT</span></div>
              <p>按正常音调序解码。</p>
            </div>
          </div>
          <div class="s9-thor-side" data-on="0">
            <span class="s9-thor-check" data-checked="1" aria-hidden="true">${F.iconSvg('check', { className: 's9-ico-inline' })}</span>
            <div class="s9-thor-side-copy">
              <div class="s9-thor-side-head"><b>开启</b><span class="s9-mono">LSB 录音</span></div>
              <p>音调序倒过来再解。</p>
            </div>
          </div>
        </div>
        <p class="s9-thor-hint">用下边带收到的录音音调顺序是反的，但听起来没有区别 —— 解出乱码时勾上再试。</p>
        <div class="s9-thor-lock">
          <span class="s9-thor-lock-k s9-mono">MATCH</span>
          <div><b>子模式</b><span>必须等于录音的子模式</span></div>
          <div><b>边带</b><span>必须与录音一致</span></div>
          <div><b>FEC</b><span>始终开启，没有开关</span></div>
        </div>
        <p class="s9-thor-note">三条 MATCH 里只有前两条能选；卷积码与交织是 THOR 的固定部分（DominoEX 才有 FEC 开关）。</p>
      </div>
    </div>
    <div class="s9-thor-panel-foot">${F.note('两项设置都必须与发送端一致；中心频率留空是默认路径，手填时在参数构建阶段按采样率校验范围。本页不猜子模式与边带，也不自动逐个尝试。')}</div>
  `, { className: 's9-thor-setup', attrs: `aria-labelledby="thor-setup-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 调谐 / SETUP', `${C.modes} 子模式 · 中心频率可留空 · 边带 2 态`) })}`;

  /* ---------- 02 收件口：空闲拖放区 + 读取 / 解码 / 错误三态 ---------- */
  const mini = (state, body) => `<div class="s9-thor-mini" data-kind="${state.key}">
    <div class="s9-thor-mini-head">
      <span class="s9-thor-mini-no s9-mono" aria-hidden="true">${S9.thorNo(S9.THOR_STATES.indexOf(state))}</span>
      <span class="s9-thor-mini-name">${state.label} / ${state.en}</span>
    </div>
    <div class="s9-thor-mini-body">${body}</div>
    <p class="s9-thor-mini-note">${state.text}</p>
  </div>`;

  const reading = mini(S9.THOR_STATES[1], `<div class="s9-thor-line">
    <i class="s9-thor-spin" aria-hidden="true"></i>
    <span>正在读取文件…</span>
    <b class="s9-mono">0.0s</b>
  </div>
  <div class="s9-thor-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const decoding = mini(S9.THOR_STATES[2], `<div class="s9-thor-line">
    <i class="s9-thor-spin" aria-hidden="true"></i>
    <span>正在后台解码，请稍候…</span>
    <b class="s9-mono">1.4s</b>
  </div>
  <div class="s9-thor-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const error = mini(S9.THOR_STATES[3], `${F.alert('中心频率越界（信号带须完整落在 0 与采样率的一半之间）：1.2.3', { tone: 'error' })}
  <div class="s9-thor-mini-actions">${F.note('括号里是输入原文，此处用 1.2.3 示意；其余十种回执见下方「回执」。', { style: 'display: block' })}</div>`);

  const intake = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="thor-intake-h">录音上传与读取、解码、错误状态</h3>
    <div class="s9-thor-intake-body">
      <div class="s9-thor-dropcol">
        <div class="s9-thor-drop">
          <span class="s9-thor-drop-mark">${S9.thorDropIcon()}</span>
          <span class="s9-thor-drop-title">选择一段 THOR 录音</span>
          <span class="s9-thor-drop-hint">点击选择或拖拽音频文件到此处</span>
          <span class="s9-thor-drop-meta s9-mono">WAV · 单文件 · ≤ ${C.limit}</span>
        </div>
        <div class="s9-thor-drop-tags">${F.tag('WAV')}${F.tag(`≤ ${C.limit}`)}${F.tag('本机解码', { tone: 'green' })}</div>
        <p class="s9-thor-intake-copy">上传一段 THOR 录音（18 音调增量频移键控 + 全程前向纠错，是 DominoEX 的加强版）。中心频率默认自动检测。解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。</p>
        <p class="s9-thor-note">产品只接受 audio/wav / .wav；没有播放、剪辑、录音或批量上传。</p>
        <div class="s9-thor-chain" aria-hidden="true">
          <span class="s9-thor-chain-node"><b class="s9-mono">WAV</b><i>录音</i></span>
          <span class="s9-thor-chain-arrow">→</span>
          <span class="s9-thor-chain-node"><b class="s9-mono">WORKER</b><i>解调 · FEC · 交织</i></span>
          <span class="s9-thor-chain-arrow">→</span>
          <span class="s9-thor-chain-node"><b class="s9-mono">MAIN</b><i>正文</i></span>
          <span class="s9-thor-chain-arrow">+</span>
          <span class="s9-thor-chain-node"><b class="s9-mono">ID</b><i>可选</i></span>
          <span class="s9-thor-chain-arrow">+</span>
          <span class="s9-thor-chain-node"><b class="s9-mono">PIC</b><i>可选</i></span>
        </div>
      </div>
      <div class="s9-thor-minis">
        ${reading}
        ${decoding}
        ${error}
      </div>
    </div>
    <div class="s9-thor-panel-foot">${F.note('空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取和解码都显示已用时与取消，取消后回到空闲。')}</div>
  `, { className: 's9-thor-intake', attrs: `aria-labelledby="thor-intake-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 收件口 / INTAKE', '空闲 · 读取 · 解码 · 错误') })}`;

  /* ---------- 03 结果：会话条 + 正文纸带 + 三格读数 + ID / 图片 ---------- */
  const result = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="thor-result-h">解码结果：正文、中心频率、时钟与频漂修正、二次信道与图片</h3>
    ${F.sessionBar({
      prefix: 'thor',
      mark: S9.thorComb(),
      label: '输入文件 / INPUT',
      name: 'recording.wav',
      meta: [{ kind: 'chip', text: '结果' }],
      action: F.btn('解码其他文件', { variant: 'outline', small: true, noArrow: true }),
    })}
    <div class="s9-thor-result-body">
      <div class="s9-thor-tape">
        <div class="s9-thor-tape-head">
          <span class="s9-mono">MAIN / 主信道 · 正文</span>
          <span class="s9-thor-tape-flag s9-mono">保留换行 · 长行断行</span>
        </div>
        <pre>（示例文本 · 非真实解码结果）
CQ CQ DE BG1AAA 599
THE QUICK BROWN FOX JUMPS OVER 1234567890</pre>
      </div>
      <div class="s9-thor-readouts" aria-label="解码读数（示例）">
        <div class="s9-thor-readout">
          <span class="s9-thor-readout-k s9-mono">CENTER</span>
          <b class="s9-thor-readout-v s9-mono">1337.5 <i>Hz</i></b>
          <p>中心频率 1337.5 Hz</p>
          <span class="s9-thor-readout-note">留空时是自动检测的结果；手填时是本次使用的值。</span>
        </div>
        <div class="s9-thor-readout">
          <span class="s9-thor-readout-k s9-mono">CLOCK</span>
          <b class="s9-thor-readout-v s9-mono">+12 <i>ppm</i></b>
          <p>已修正录音时钟误差 +12 ppm（正 = 录音时钟偏慢）</p>
          <span class="s9-thor-readout-note">取整后仍非零才出现；没有跟踪到就没有这一行。</span>
        </div>
        <div class="s9-thor-readout">
          <span class="s9-thor-readout-k s9-mono">DRIFT</span>
          <b class="s9-thor-readout-v s9-mono">+0.42 <i>Hz/s</i></b>
          <p>已修正频漂 +0.42 Hz/s（正 = 频率越来越高）</p>
          <span class="s9-thor-readout-note">与时钟误差各自按需出现，互不代替。</span>
        </div>
      </div>
      <div class="s9-thor-tracks">
        <div class="s9-thor-track" data-track="id">
          <div class="s9-thor-track-head">
            <span class="s9-mono">ID / 二次信道</span>
            <span class="s9-thor-track-flag">有则显示 · 无则整行不出现</span>
          </div>
          <div class="s9-thor-id">
            <div class="s9-thor-id-main">
              <span class="s9-thor-id-k">二次信道（ID 信标）</span>
              <b class="s9-thor-id-v s9-mono">BG1AAA</b>
            </div>
            <p class="s9-thor-id-note">ID 信标与正文分开显示，不混进解码文本；发端可以留空（至多 64 个字符）。ID 为空时这整条不出现，不留空行。</p>
          </div>
        </div>
        <div class="s9-thor-track" data-track="pic">
          <div class="s9-thor-track-head">
            <span class="s9-mono">PIC / 图片通道</span>
            <span class="s9-thor-track-flag">${C.pictures} 个子模式可出图</span>
          </div>
          <div class="s9-thor-pic">
            <span class="s9-thor-pic-frame">${S9.thorPicture()}</span>
            <div class="s9-thor-pic-meta">
              <b>图片 1：59 × 74，彩色</b>
              <span>图注与尺寸来自 Worker；小图按像素放大显示，不插值。</span>
              ${F.btn('下载 PNG', { variant: 'outline', small: true, noArrow: true })}
            </div>
          </div>
          <p class="s9-thor-skip"><b>无图分支：</b>正文里有图片报头，但没有解出图片：图片模式要求录音采样率等于该模式的标称采样率，且报头之后录到了图像。</p>
          <p class="s9-thor-readout-note">没有图片时整块不出现；解出多张时每张一个图框，文件名依次为 thor-picture-1.png …。PNG 编码失败时图注下方显示「解码失败…」，不出坏图。</p>
        </div>
      </div>
    </div>
    <div class="s9-thor-panel-foot">${F.note('文件名、正文、中心频率、时钟 / 频漂、ID 与图片都来自 Worker；recording.wav、示例文本、示例读数、示例 ID 与示例图只画版式，不是产品预置数据，同屏带「示例」标注。没有复制 / 下载音频 / 分享按钮；图片的「下载 PNG」是产品既有能力。')}</div>
  `, { className: 's9-thor-result', attrs: `aria-labelledby="thor-result-h"`, rawBody: true, head: F.panelHead('03 结果 / RESULT', '结果态 · 替换输入区 · 正文 / ID / 图片 三路') })}`;

  /* ---------- 回执：按来源分三层 ---------- */
  const errRow = (e, i) => F.receiptRow('thor', e, { index: i });

  const layer = (l) => `<div class="s9-thor-layer" data-layer="${l.key}">
    <div class="s9-thor-layer-head">
      <span class="s9-thor-layer-tag s9-mono">${l.tag}</span>
      <b>${l.name}</b>
      <span class="s9-thor-layer-count s9-mono">${l.items.length}</span>
    </div>
    <p class="s9-thor-layer-note">${l.note}</p>
    <div class="s9-thor-layer-rows">${l.items.map(errRow).join('')}</div>
  </div>`;

  const receipts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="thor-receipts-h">九种错误回执，按会话 / 参数 / 信号分三层</h3>
    <div class="s9-thor-receipts-body">
      <div class="s9-thor-layers">${S9.THOR_LAYERS.map(layer).join('')}</div>
      <p class="s9-thor-note">信号层的「未识别出信号」由 Worker 回码，{} 里是 codec 名（THOR）；中心频率越界里的 {} 是输入原文。页面不提供重试按钮，重新选择文件即可。</p>
    </div>
    <div class="s9-thor-panel-foot">${F.note('三层按「谁能修」分开：会话层换文件 / 重试 / 刷新页面，参数层改子模式或中心频率，信号层换录音或采样率。文件过大在读取前拦截，中心频率在参数构建阶段校验。')}</div>
  `, { className: 's9-thor-receipts', attrs: `aria-labelledby="thor-receipts-h"`, rawBody: true, head: F.panelHead('回执 / RECEIPTS', `${C.errors} 种错误 · 三层 · 逐字照录`) })}`;

  const deck = `<div class="s9-thor-deck" ${S9.attrI(4)}>${result}${receipts}</div>`;

  /* ---------- 04 页尾：路由外壳没有追加任何块 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-thor-after-body">
      <div class="s9-thor-after-cell">
        <span class="s9-mono">自测</span>
        <b>${S9.THOR_SHELL.quiz} · 未登记</b>
        <p>/thor-decode 不在 topic_quiz::TOPIC_TOPS，路由外壳不追加自测。</p>
      </div>
      <div class="s9-thor-after-cell">
        <span class="s9-mono">相关主题</span>
        <b>${S9.THOR_SHELL.related} · 未登记</b>
        <p>/thor-decode 不在 related::RELATED，路由外壳不追加相关主题。</p>
      </div>
      <div class="s9-thor-after-cell">
        <span class="s9-mono">溯源行</span>
        <b>${S9.THOR_SHELL.provenance} · 未挂载</b>
        <p>ThorDecoderPage 没有挂 ProvenanceNote，页尾没有来源行。</p>
      </div>
    </div>
    <div class="s9-thor-panel-foot">${F.note('产品页在这里没有内容；本板不补题库、不画假链接。')}</div>
  `, { className: 's9-thor-after', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('04 页尾 / AFTER', '0 块 · 未登记外壳') })}`;

  /* ---------- 设计板专用：状态与空态 ---------- */
  const states = [
    ['空闲', '参数与拖放区可操作；无结果、无错误', '默认'],
    ['读取', '「正在读取文件…」+ 已用时 + 取消；拖放区隐藏', '子阶段'],
    ['解码', '「正在后台解码，请稍候…」+ 已用时 + 取消；拖放区隐藏', '子阶段'],
    ['结果', '正文 + 三格读数 + 可选 ID / 图片 +「解码其他文件」', '替换输入区'],
    ['取消', '回到空闲；清空文件名 / 结果 / 错误', '操作'],
    ['文件过大', '会话层回执；文件不被读取；参数仍在', '错误分支'],
    ['超时', '会话层回执；Worker 已终止；参数仍在', '错误分支'],
    ['通用失败', '会话层回执；协议错误 / Worker 异常', '错误分支'],
    ['中心频率越界', '参数层回执；不发给 Worker；输入内容保留', '错误分支'],
    ['无信号', '信号层回执「未识别出有效的 THOR 信号」；不显示空文本', '错误分支'],
    ['无 ID', '结果只显示正文与读数；ID 那条不渲染', '结果分支'],
    ['无图', '图片通道整块不出现；有报头没解出时显示跳过说明', '结果分支'],
    ['图片编码失败', '图框下方显示「解码失败…」；不出坏图', '结果分支'],
    ['无跟踪', '时钟 / 频漂两条都不出现，不写 0', '结果分支'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n === '默认' ? 'accent' : '')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('未选文件不预置文本；失败显示错误而不是空文本；ID / 图片 / 跟踪缺失时整条不渲染，不补 0 或占位值。取消是正常出口，不留下文件名、结果或错误。', { tone: 'info' })}
      <div class="s9-thor-table-wrap" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('五态来自 DecodeSession 的真实分支；结果分支决定哪些块不出现（无 ID / 无图 / 无跟踪）或降级（图片编码失败）。设计板并置快照，产品每次只显示一种。')}
    `, { className: 's9-thor-states', attrs: `data-thor-board-only="1"`, bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 4 会话状态 + 取消 + 5 种回执 + 4 条结果分支`) })}`;

  /* ---------- 设计板专用：版式状态 ---------- */
  const wire = (kind) => `<div class="s9-thor-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-thor-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-thor-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-thor-layouts">
      ${layoutCard('桌面', '', '≥ 1200px', '页头左文右 340px 收信条件；01 子模式 1.15fr / 参数 .85fr；02 拖放区 1.08fr / 三态 1fr；03 全宽三段（纸带 → 三格读数 → ID / 图片）；回执三层横排；04 三格。', 'desktop')}
      ${layoutCard('平板', 'blue', '1024–1199px', '页头纵排，收信条件整宽；01 / 02 单列；03 三格读数保持 3 列，ID / 图片本来就是全宽支路；回执三层收成单列。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '会话条换行；纸条字号 12px；三格读数单列；ID / 图片单列；状态卡单列；01 / 02 / 03 / 04 全部单列。', 'mobile')}
      ${layoutCard('状态', 'gold', '5 种', '空闲 → 读取 → 解码 → 结果；错误是并列分支。产品每次只显示一种，设计板并置快照。', 'states')}
    </div>
    <div class="s9-thor-layouts-foot">${F.note('本页没有筛选、排序、详情抽屉、历史、收藏或复制；「状态」只有会话状态机与版式重排。')}</div>
  `, { className: 's9-thor-layouts-panel', attrs: `data-thor-board-only="1"`, rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 5 种状态') })}`;

  /* ---------- 设计板专用：数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-thor-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 分组 / 签名；产品 PageSignature 为 Lab', 'crates/core/src/registry.rs · interaction.rs · S9.ROUTES', F.badge('已登记', 'accent')],
          [F.mono('上传入口'), `${C.upload} 个拖放区；accept audio/wav,.wav；上限 8 MiB`, 'FileDropZone + decode_session::MAX_UPLOAD_BYTES', F.badge('本机读取')],
          [F.mono('子模式'), `${C.modes} 项：K=7 组 ${C.k7} + K=15 组 ${C.k15}；默认 16`, 'codec_modes::THOR_MODES（顺序照录）', F.badge('静态数据', 'accent')],
          [F.mono('K 分组'), `K=15：25 / 25x4 / 50x1 / 50x2 / 100；其余 ${C.k7} 个为 K=7`, '页面提示 tools.thor-submode-hint + thor.cxx 的 K 参数', F.badge('呈现派生')],
          [F.mono('图片模式'), `${C.pictures} 个：11 / 16 / 22 / 25 / 32 / 44 / 56`, 'codec_modes::THOR_PICTURE_MODES', F.badge('静态数据', 'accent')],
          [F.mono('中心频率'), '1 个数字输入，可留空 = 自动检测；越界在参数构建阶段报错', 'thor_decoder_page.rs · params.centerHz', F.badge('用户选择')],
          [F.mono('边带反转'), '1 个复选框，默认关闭；LSB 录音才开启', 'thor_decoder_page.rs · params.reverse', F.badge('用户选择')],
          [F.mono('会话状态'), 'reading / processing / elapsed / cancel / reset', 'DecodeSession（decode_session.rs）', F.badge('本地异步')],
          [F.mono('解码结果'), 'text + id + centerHz + clockPpm + driftHzPerS + pictures + pictureSkipped', 'thor_worker.rs::parse_message', F.badge('随文件可得', 'accent')],
          [F.mono('解码器'), 'public/decode-worker.js + public/thor-worker/*', 'Web Worker · 音频不上传', F.badge('本机')],
          [F.mono('错误回执'), `${C.errors} 种：会话 5 / 参数 2 / 信号 4；300 s 超时`, 'data/i18n/{zh,en,es}/tools.json · radio.json · decode_worker.rs', F.badge('界面词典', 'accent')],
          [F.mono('空态策略'), '未选文件不预置文本；ID / 图片 / 跟踪缺失时整条不渲染；失败显示错误而不是空文本', '页面状态机', F.badge('必须保持')],
          [F.mono('页尾'), '自测 0 题 / 相关主题 0 条 / 溯源行 0 条', 'topic_quiz / related / ProvenanceNote 均未登记', F.badge('不适用')],
          [F.mono('多语言'), '页面文案经 t() / tf() 取界面词典（en / es）', 'data/i18n/*/tools.json · common.json · radio.json', F.badge('译文层')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；音频不出浏览器', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('派生层'), 'K 分组、PIC 旗标、18 音调梳、三路 strip、五态快照、读数带与图片框', '设计板呈现 · 不改写 Worker 结果', F.badge('派生')],
          [F.mono('示例数据'), 'recording.wav + 示例文本 + 1337.5 Hz / +12 ppm / +0.42 Hz/s + BG1AAA + 59 × 74 示例图', '设计板示意样本 · 非业务读数', F.badge('示意样本')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('K 分组、PIC 旗标与 18 音调梳都是版式层：核心提供的是 THOR_MODES 的 15 个值、THOR_PICTURE_MODES 的 7 个值与 Worker 返回的正文 / ID / 中心频率 / 跟踪 / 图片；不新增波特、带宽、频率或自动识别。')}
    ${F.note('页尾自测 / 相关主题 / 溯源行未登记，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-thor-contract', attrs: `data-thor-board-only="1"`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 设计板专用：改版对照 ---------- */
  const changed = [
    ['页头', '标题 + 一行副标题，右侧一个「数字模式知识」按钮', '身份 + **三路收信条件卡**（18 音调梳 / MAIN · ID · PIC / 4 项计数）+ 读法 + 能力边界'],
    ['说明', '一张通栏说明卡，四句话混在一起', '句子按位置拆开：**01** 的两条一致性、**02** 的本机说明、**结果**的口径'],
    ['子模式', '一个选择框，看不到其余 14 个选项', '**两组模式架**：K=7 十条 / K=15 五条；编号、取值、DEFAULT、PIC 一眼对照'],
    ['中心频率', '一个输入框 + 两行灰字', '**AUTO / 手填两态** + 越界错误回执 + 「图片同步音更准」的读法'],
    ['边带', '一行复选框 + 一行灰字', '**两态对照**（关闭默认 / 开启 LSB）+ 乱码提示'],
    ['FEC', '不提；容易被当成和 DominoEX 一样有开关', '**MATCH 第三条写明「始终开启，没有开关」**，与前两条能选的区分'],
    ['上传', '148px 虚线框 + 两行字', '**收件口**：波形图标、WAV / 单文件 / 8 MiB、本机解码标签、原文说明'],
    ['读取 / 解码', '一行 spinner + 已用时 + 取消', '**两张状态卡**并置：读取… / 后台解码…；都保留已用时与取消'],
    ['错误', '一条红色横条，只有当前错误', '**三层回执**（会话 / 参数 / 信号）共 9 种，占位符不写死'],
    ['结果', '文件名 + 一行重置 + 一块 pre 文本', '**会话条** + **正文纸带**（保留换行 / 断行标注）+ **三格读数**（中心 / 时钟 / 频漂）'],
    ['ID 信标', '有则一行小灰字，无则消失', '**独立支路**：与正文分开的 ID 通道，写明「有则显示，无则整行不出现」'],
    ['图片', '有则一串 figure，无则什么都不说', '**图片通道**：图框 + 尺寸 / 彩色 + 下载 PNG + **无图分支**（报头在但没解出）'],
    ['页尾', '没有内容，读者不知道是结束还是缺失', '**04 页尾**：自测 0 / 相关 0 / 溯源 0，三项都写明未登记'],
    ['手机', '说明卡 106px、配置卡 490px；操作与结果同列堆叠', '收信条件整宽、两组模式架单列、读数单列、ID / 图片单列；0 横向滚'],
    ['能力', '1 个上传口 + 3 个参数 + 5 种状态', '**一条不多**：无播放 / 剪辑 / 历史 / 收藏 / 自动识别 / 服务端上传；只保留图片 PNG 下载'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-thor-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-thor-decoder-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-thor-changed', attrs: `data-thor-board-only="1"`, rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 15 条') })}`;

  /* ---------- 设计板专用：族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-thor-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 调谐 → 02 收件口（拖放 + 状态快照）→ 03 结果 / 回执 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.frame · F.panel · F.panelHead · F.tag · F.badge · F.alert · F.btn · F.table · F.note · F.iconSvg'],
          ['差异清单', `本页 = ${C.modes} 子模式（两组 K）+ 1 个中心频率 + 1 个边带复选框 + 1 个上传口 + ${C.states} 种状态 + ${C.errors} 种回执 + 正文 / ID / 图片三路结果；无搜索、筛选、详情、导出音频、历史或本地存储。`],
          ['相邻页面', '/dominoex-decode DominoEX 解码（同族，FEC 可选）；/mfsk-decode MFSK 解码；/olivia-decode Olivia 解码；/rtty-decode RTTY 解码；/modes 数字模式。本页只解 THOR WAV。'],
          ['覆盖路由', '/thor-decode · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-thor-family', attrs: `data-thor-board-only="1"`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-TL', 'tools 族 · 单文件解码') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-thor-page" data-route-board="pg_thor_decode" data-sig="lab" data-data-source="${escText(contract.source)}" data-availability="${escText(contract.availability)}" data-api="0">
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
