/* S9 CONSOLE · s9/src/pages/pg_olivia_decode.js · Olivia 解码器（/olivia-decode）页面级板
   功能基线：crates/app/src/pages/olivia_decoder/{olivia_decoder_page,olivia_worker}.rs
   + crates/app/src/decode_session.rs（读取 / 解码 / 取消 / 已用时 / 超时 / 重置）
   + crates/app/src/ui/file_drop_zone.rs（单文件拖放，accept audio/wav,.wav）
   + crates/olivia/src/lib.rs（SUBMODES / BAUD / BLOCK_SYMBOLS / BLOCK_THRESHOLD）
   + public/decode-worker.js + public/olivia-worker/*（统一信封，只返回 { text }）
   + data/i18n/{zh,en,es}/tools.json 的 tools.olivia-* / tools.decode-err-olivia-* 文案
   + 路由外壳：/olivia-decode 不在 topic_quiz::TOPIC_TOPS、related::RELATED；
     OliviaDecoderPage 未挂 ProvenanceNote，页尾 0 块。
   版面：页头（身份 + 音梳监视器）→ 01 子模式台 → 02 解码口（空闲 + 三态快照）
        → 03 结果文本带 → 04 解码链 / 失败排查 → 05 页尾 0 块
        → 版式 / 数据契约 / 族级参考。
   结果文本、文件名与字符数是设计板示意样本，不是产品预置数据；
   子模式表、31.25 波特、64 符号 / 块与门限 24 逐字来自 crate 常量与页面文案。
   真实口径与差异见 docs/design/modern/s9-olivia-decode-page-redesign.md。 */

/* 四个子模式逐字取自 ham_web_olivia::SUBMODES 与页面 MODES：
   (音调数, 带宽 Hz, 默认中心 Hz)。字符 / 块 = log2(音调数)，块长恒 64 符号 = 2.048 s。
   文本速率是「字符 / 块 ÷ 2.048 s」的推算值，只为读法服务，不是解码读数。 */
S9.OLI_MODES = [
  {
    code: '32/1000',
    tones: 32,
    bandwidth: 1000,
    center: 1500,
    chars: 5,
    rate: '2.4',
    on: true,
  },
  {
    code: '16/500',
    tones: 16,
    bandwidth: 500,
    center: 1000,
    chars: 4,
    rate: '2.0',
    on: false,
  },
  {
    code: '8/250',
    tones: 8,
    bandwidth: 250,
    center: 750,
    chars: 3,
    rate: '1.5',
    on: false,
  },
  {
    code: '4/125',
    tones: 4,
    bandwidth: 125,
    center: 750,
    chars: 2,
    rate: '1.0',
    on: false,
  },
];

/* 五态是产品的真实分支：空闲 / 读取 / 解码 / 错误 / 结果。
   读取与解码共用同一条状态区；结果态替换整块输入区。 */
S9.OLI_STATES = [
  { key: 'idle', label: '空闲', en: 'IDLE', text: '未选文件；整块拖放区可点击、可拖放。' },
  { key: 'reading', label: '读取', en: 'READING', text: '读文件阶段；可取消，取消后回到空闲。' },
  { key: 'decoding', label: '解码', en: 'DECODING', text: 'Worker 后台解码；无中间进度，只显示已用时，可取消。' },
  { key: 'error', label: '错误', en: 'ERROR', text: '失败分支；拖放区不消失，可直接换一段录音重试。' },
  { key: 'result', label: '结果', en: 'RESULT', text: '替换输入区：文件名、字符数、重置与文本带。' },
];

/* 五段解码链逐字来自 crates/olivia 的模块文档：
   逐符号 Goertzel 判音调 → degray → 去交织 → 异或固定密钥 → 64 点 WHT → argmax。 */
S9.OLI_STAGES = [
  {
    no: '01',
    tone: 'accent',
    name: '判音',
    en: 'GOERTZEL',
    note: '每 31.25 波特一个符号（32 ms），在 n 个音调上测功率取最大。',
  },
  {
    no: '02',
    tone: 'blue',
    name: '逆格雷',
    en: 'DEGRAY',
    note: '音调序号还原成符号值，再按位去交织。',
  },
  {
    no: '03',
    tone: 'blue',
    name: '解扰',
    en: 'DEINTERLEAVE / XOR',
    note: '与 64 位固定密钥 0xE257E6D0291574EC 逐字符旋转异或。',
  },
  {
    no: '04',
    tone: 'gold',
    name: 'Walsh–Hadamard',
    en: '64-POINT WHT',
    note: '64 点变换取峰值字符；峰值低于 24 记为存疑，整块存疑就失锁重扫。',
  },
  {
    no: '05',
    tone: 'green',
    name: '文本',
    en: '7-BIT ASCII',
    note: '0–127 映射为字符，NUL 不显示；输出就是结果正文。',
  },
];

/* 示例文本：Olivia 只承载可打印 ASCII，所以样本全部是 7 位 ASCII。
   97 字符 / 4 行由这段文本派生，标「示意样本」。 */
S9.OLI_SAMPLE = [
  'CQ CQ DE BG1AAA BG1AAA K',
  'BG1AAA DE JA1XYZ UR 599 599 BK',
  'RST 599 599 QTH BEIJING',
  'TNX FER QSO 73 SK',
];

/* 失败分支全部来自 decode_session / decode_worker / olivia-worker 的既有实现。 */
S9.OLI_WHY = [
  ['子模式不一致', '音调数 / 带宽 / 中心频率与录音不符；Worker 回 no-signal:Olivia。'],
  ['没有前导且不足 3 块', '没有前导时至少要连续锁定 3 块；32/1000 约 15 字符以下的短报文会被拒收。'],
  ['音调带越过 Nyquist', '中心 + 带宽 / 2 必须低于采样率的一半；否则回 olivia-params 范围错误。'],
  ['非标准组合', '带宽必须等于音调数 × 31.25 Hz；语法合法但语义非法的组合同样拒收。'],
  ['文件与超时', '上限 8 MiB、300 s 超时；超时只终止，不保留半份结果。'],
];

/* 音梳：只画 n 个等间距音调，不画实测幅度。 */
S9.oliComb = (n, opt = {}) => {
  const mini = !!opt.mini;
  const w = mini ? 96 : 280;
  const h = mini ? 30 : 74;
  const pad = mini ? 4 : 12;
  const top = mini ? 7 : 14;
  const base = mini ? 25 : 62;
  const bar = mini ? (n >= 16 ? 1.2 : 2.2) : 2.6;
  const step = (w - pad * 2) / n;
  const bars = Array.from({ length: n }, (_, i) => {
    const x = pad + step * i + (step - bar) / 2;
    return `<rect x="${x.toFixed(2)}" y="${top}" width="${bar}" height="${base - top}" rx="1"></rect>`;
  }).join('');
  const axis = mini
    ? ''
    : `<path d="M${pad} ${base + 2}H${w - pad}" stroke="currentColor" stroke-opacity=".28"></path>`;
  return `<svg class="s9-oli-comb${mini ? ' s9-oli-comb--mini' : ''}" viewBox="0 0 ${w} ${h}" fill="none" aria-hidden="true">
    ${axis}<g fill="currentColor">${bars}</g>
  </svg>`;
};

/* 64 格块条：每 8 格一个刻度，只表示 64 符号 / 块的等分，不是数据柱。 */
S9.oliBlockStrip = () => `<div class="s9-oli-blockstrip" aria-hidden="true">${Array.from(
  { length: 64 },
  (_, i) => `<i${i % 8 === 0 ? ' data-tick="1"' : ''}></i>`,
).join('')}</div>`;

S9.B.pg_olivia_decode = () => {
  const modes = S9.OLI_MODES;
  const current = modes.find((m) => m.on);
  const sample = S9.OLI_SAMPLE;
  const sampleText = sample.join('\n');
  const contract = S9.routeDataContract('/olivia-decode', 'toolCalc');
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  /* 页头：左文右音梳；右侧是只读的子模式监视器，不是第二组控件。 */
  const head = `<div class="s9-oli-head" ${S9.attrI(1)}>
    <div class="s9-oli-head-main">
      <span class="s9-oli-kicker s9-mono">TOOLS / DECODE · MFSK · WALSH–HADAMARD</span>
      <div class="s9-oli-title-row">
        <h2 class="s9-h s9-oli-title">Olivia 解码器</h2>
        <span class="s9-oli-title-en s9-mono">OLIVIA DECODER / 32-TONE MFSK</span>
        <span class="s9-oli-count s9-mono"><b>4</b><i>·</i>个子模式<i>·</i><b>1</b> 个上传口<i>·</i><b>8</b> MiB 上限</span>
      </div>
      <p class="s9-oli-sub">上传 Olivia 录音（WAV），在浏览器里离线解码出文本</p>
      <p class="s9-oli-scope">
        <span class="s9-oli-scope-kicker s9-mono">SCOPE</span>
        <span>31.25 波特</span><span class="s9-oli-scope-dot" aria-hidden="true"></span>
        <span>带宽 = 音调数 × 31.25 Hz</span><span class="s9-oli-scope-dot" aria-hidden="true"></span>
        <span>64 符号 / 块</span><span class="s9-oli-scope-dot" aria-hidden="true"></span>
        <span>解码在本机 Web Worker</span>
      </p>
      <div class="s9-oli-tags">
        ${F.tag('LOCAL · 本机')}${F.tag('SIG · LAB', { tone: 'blue' })}
        <span class="s9-oli-tags-note s9-mono">1 个结果字段 · 文本</span>
      </div>
    </div>
    <div class="s9-oli-head-side">
      <div class="s9-oli-head-tools">
        <span class="s9-oli-head-tools-note s9-mono">DEFAULT / 32/1000@1500</span>
        ${F.btn(`数字模式知识`, { variant: 'outline', small: true, noArrow: true, href: `#/knowledge`, act: 'go', board: 'knowledge' })}
      </div>
      <div class="s9-oli-monitor">
        <div class="s9-oli-monitor-head">
          <span>音梳 / TONE COMB</span>
          <span class="s9-mono">${current.code}</span>
        </div>
        <div class="s9-oli-monitor-screen">
          <div class="s9-oli-monitor-band">
            <span class="s9-mono">${current.center - current.bandwidth / 2}</span>
            <span class="s9-mono">${current.center}</span>
            <span class="s9-mono">${current.center + current.bandwidth / 2} Hz</span>
          </div>
          ${S9.oliComb(current.tones)}
          <span class="s9-oli-monitor-scan" aria-hidden="true"></span>
        </div>
        <div class="s9-oli-monitor-block">
          <div class="s9-oli-block-head">
            <span>一块 / BLOCK</span>
            <span class="s9-mono">64 符号 · 2.048 s</span>
          </div>
          ${S9.oliBlockStrip()}
          <div class="s9-oli-block-foot">
            <span class="s9-mono">${current.chars} 字符 / 块</span>
            <span class="s9-mono">31.25 波特</span>
          </div>
        </div>
        <div class="s9-oli-monitor-grid">
          <div><span>子模式</span><b class="s9-mono">4</b></div>
          <div><span>音调</span><b class="s9-mono">${current.tones}</b></div>
          <div><span>带宽</span><b class="s9-mono">${current.bandwidth} Hz</b></div>
          <div><span>外传</span><b class="s9-mono">0</b></div>
        </div>
      </div>
      ${F.note('音梳只表示音调数量与间隔，不是实测频谱；中心频率是各子模式的惯例值。参数取自 SUBMODES 与 31.25 波特常量。')}
    </div>
  </div>`;

  /* 01 子模式台：选择器是唯一控件；四行只是同表的读法，不构成第二组选择。 */
  const modeRow = (m, i) => `<div class="s9-oli-mode" data-on="${m.on ? 1 : 0}" role="listitem" ${S9.attrI(i + 3)}>
    <span class="s9-oli-mode-mark" aria-hidden="true"></span>
    <div class="s9-oli-mode-id">
      <b class="s9-mono">${m.code}</b>
      <span class="s9-oli-mode-at s9-mono">@${m.center}</span>
      ${m.on ? F.tag('默认', { tone: 'accent' }) : ''}
    </div>
    <span class="s9-oli-mode-comb" aria-hidden="true">${S9.oliComb(m.tones, { mini: true })}</span>
    <div class="s9-oli-mode-cells">
      <span><i>音调</i><b class="s9-mono">${m.tones}</b></span>
      <span><i>带宽</i><b class="s9-mono">${m.bandwidth} Hz</b></span>
      <span><i>中心</i><b class="s9-mono">${m.center} Hz</b></span>
      <span><i>每块</i><b class="s9-mono">${m.chars} 字符</b></span>
      <span><i>文本速率</i><b class="s9-mono">${m.rate} 字/s</b></span>
    </div>
  </div>`;

  const modePick = `<div class="s9-oli-modes-pick">
    ${F.field({
      id: 'oli-mode',
      label: '子模式（音调数/带宽）',
      hint: '必须与录音所用的子模式一致；不确定时从 32/1000 试起。',
      control: F.selectPop({
        id: 'oli-mode',
        label: '子模式（音调数/带宽）',
        value: current.code,
        options: modes.map((m) => ({ text: m.code, selected: m.on })),
        extra: 'aria-label="子模式（音调数/带宽）"',
      }),
    })}
    <div class="s9-oli-modes-eq">
      <span class="s9-label">带宽 / BANDWIDTH</span>
      <b class="s9-mono">音调数 × 31.25 Hz</b>
      <p>中心频率取各子模式的惯例值；本页不改中心频率，也不做自动搜索。</p>
    </div>
    <div class="s9-oli-modes-tags">${F.tag('one-of-four')}${F.tag('Worker 参数 mode')}${F.tag('不改写结果')}</div>
  </div>`;

  const submode = `${F.panel('', '', `
    <div class="s9-oli-modes-body">
      ${modePick}
      <div class="s9-oli-modes-rack" role="list" aria-label="Olivia 子模式表（4 档）">
        ${modes.map(modeRow).join('')}
      </div>
    </div>
    <div class="s9-oli-panel-foot">${F.note('四档逐字取自 ham_web_olivia::SUBMODES；默认 32/1000@1500。字符 / 块 = log2(音调数)，文本速率 = 字符 / 块 ÷ 2.048 s，是推算读法，不是解码读数。')}</div>
  `, { className: 's9-oli-modes', attrs: `${S9.attrI(2)}`, bodyClassName: '', head: F.panelHead('01 子模式台 / SUBMODE', '4 档 · 必须与录音一致') })}`;

  /* 02 解码口：空闲态是真实拖放区；读取 / 解码 / 错误三态是同区的静态快照。 */
  const mini = (state, body, note) => `<div class="s9-oli-mini" data-kind="${state.key}" ${S9.attrI(4)}>
    <div class="s9-oli-mini-head">
      <span class="s9-oli-mini-lamp" aria-hidden="true"></span>
      <span class="s9-oli-mini-name s9-mono">${state.label} / ${state.en}</span>
    </div>
    <div class="s9-oli-mini-body">${body}</div>
    <p class="s9-oli-mini-note">${note}</p>
  </div>`;

  const reading = mini(
    S9.OLI_STATES[1],
    `<div class="s9-oli-mini-line">
      <i class="s9-oli-spin" aria-hidden="true"></i>
      <span>正在读取文件…</span>
      <b class="s9-mono">0.0 s</b>
    </div>
    <div class="s9-oli-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`,
    '读文件阶段；取消后回到空闲。',
  );

  const decoding = mini(
    S9.OLI_STATES[2],
    `<div class="s9-oli-mini-line">
      <i class="s9-oli-spin" aria-hidden="true"></i>
      <span>正在后台解码，请稍候…</span>
      <b class="s9-mono">1.4 s</b>
    </div>
    <div class="s9-oli-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`,
    'Worker 无中间进度；已用时按真实时间戳计。',
  );

  const error = mini(
    S9.OLI_STATES[3],
    `${F.alert('解码失败：未识别出有效的 Olivia 信号', { tone: 'error' })}
    <div class="s9-oli-mini-actions">${F.tag('文件过大')}${F.tag('超时')}${F.tag('通用失败')}</div>`,
    '拖放区不消失；换文件或换子模式重试。',
  );

  const intake = `${F.panel('', '', `
    <div class="s9-oli-intake-body">
      <div class="s9-oli-intake-drop">
        ${F.dropZone({
          act: 'oli-drop',
          ariaLabel: '选择一段 Olivia 录音',
          text: '选择一段 Olivia 录音',
          note: '点击选择或拖拽 WAV 文件到此处',
        })}
        <div class="s9-oli-drop-meta">
          ${F.tag('WAV')}${F.tag('≤ 8 MiB')}${F.tag('本机解码', { tone: 'green' })}
        </div>
        <p class="s9-oli-intake-copy">上传一段 Olivia 录音（MFSK + Walsh-Hadamard 弱信号模式，31.25 波特）。解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。</p>
        <div class="s9-oli-intake-bound">
          <span class="s9-label">读取 / READ</span>
          <span>整段音频读入内存后交给 Worker；超过 8 MiB 不进入解码，错误条留在同一块面板里。</span>
        </div>
      </div>
      <div class="s9-oli-minis">
        ${reading}
        ${decoding}
        ${error}
      </div>
    </div>
    <div class="s9-oli-panel-foot">${F.note('空闲态是唯一可操作控件；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。错误态保留拖放区，取消后回到空闲。')}</div>
  `, { className: 's9-oli-intake', attrs: `${S9.attrI(3)}`, bodyClassName: '', head: F.panelHead('02 解码口 / INTAKE', '空闲 · 读取 · 解码 · 错误') })}`;

  /* 03 结果：会话条 + 文本带。字符数 / 行数由正文派生，标「推算」。 */
  const tapeLine = (line, i) => `<div class="s9-oli-tape-line">
    <span class="s9-oli-tape-no s9-mono" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
    <code>${esc(line)}${i === sample.length - 1 ? '<span class="s9-oli-tape-caret" aria-hidden="true"></span>' : ''}</code>
  </div>`;

  const result = `${F.panel('', '', `
    ${F.sessionBar({
      prefix: 'oli',
      mark: F.iconSvg('volume', { className: 's9-oli-session-icon' }),
      label: '输入文件 / INPUT',
      labelClass: 's9-label',
      name: 'olivia-32.wav',
      meta: [{
        kind: 'count',
        html: `<b>解出 ${[...sampleText].length} 字符</b><span>${sample.length} 行 · ${current.code} · 7 位 ASCII</span>`,
      }],
      action: F.btn('解码其他文件', { variant: 'outline', small: true, noArrow: true }),
    })}
    <div class="s9-oli-tape" role="group" aria-label="解码文本示意（示意样本）">
      <div class="s9-oli-tape-head">
        <span class="s9-label">TEXT / 7-BIT ASCII</span>
        <span class="s9-mono">${sample.length} 行 · ${[...sampleText].length} 字符</span>
      </div>
      ${sample.map(tapeLine).join('')}
    </div>
    <div class="s9-oli-panel-foot">${F.note('文件名与正文来自本次解码；字符数 / 行数由正文数出，是推算读数。示例文本与文件名是设计板示意样本，不是产品预置数据；本页不提供复制 / 导出 / 分享。')}</div>
  `, { className: 's9-oli-result', attrs: `${S9.attrI(4)}`, bodyClassName: '', head: F.panelHead('03 结果 / TEXT', '成功态 · 文本是唯一结果字段') })}`;

  /* 04 解码链：只解释结果从哪来，不新增控件。 */
  const stage = (s) => `<div class="s9-oli-stage" data-tone="${s.tone}">
    <span class="s9-oli-stage-node" aria-hidden="true"></span>
    <span class="s9-oli-stage-no s9-mono">${s.no}</span>
    <b class="s9-oli-stage-name">${s.name}</b>
    <span class="s9-oli-stage-en s9-mono">${s.en}</span>
    <p>${s.note}</p>
  </div>`;

  const whyItem = ([key, text]) => `<li>
    <b>${key}</b>
    <span>${text}</span>
  </li>`;

  const chain = `${F.panel('', '', `
    <div class="s9-oli-chain-body">
      <div class="s9-oli-stages">${S9.OLI_STAGES.map(stage).join('')}</div>
      <div class="s9-oli-chain-grid">
        <div class="s9-oli-gate">
          <span class="s9-label">WHT 门限 / THRESHOLD</span>
          <b class="s9-mono">24</b>
          <p>64 点变换的峰值低于 24 记为「存疑」；整块存疑就失锁重扫，不把噪声当字符。</p>
          <div class="s9-oli-gate-foot">
            ${F.tag('BLOCK_THRESHOLD')}${F.tag('64 符号 / 块')}
          </div>
        </div>
        <div class="s9-oli-why">
          <div class="s9-oli-why-head">
            <span>失败排查 / WHY NOTHING</span>
            <span class="s9-mono">${S9.OLI_WHY.length} 条</span>
          </div>
          <ul>${S9.OLI_WHY.map(whyItem).join('')}</ul>
        </div>
      </div>
    </div>
    <div class="s9-oli-panel-foot">${F.note('解码链、门限 24 与「无前导要连续 3 块」取自 crates/olivia 的模块文档与常量；页面不暴露这些参数，只解释为什么可能解不出文本。')}</div>
  `, { className: 's9-oli-chain', attrs: `${S9.attrI(5)}`, bodyClassName: '', head: F.panelHead('04 解码链 / SIGNAL PATH', 'WAV → 音调判决 → WHT → 文本') })}`;

  /* 05 页尾：路由外壳没有追加任何块；本板只标「没有」，不补题库或假链接。 */
  const after = `${F.panel('', '', `
    <div class="s9-oli-after-body">
      <div class="s9-oli-after-cell">
        <span class="s9-mono">自测 / QUIZ</span>
        <b>未登记</b>
        <p>/olivia-decode 不在 topic_quiz::TOPIC_TOPS，路由外壳不追加自测。</p>
      </div>
      <div class="s9-oli-after-cell">
        <span class="s9-mono">相关主题</span>
        <b>未登记</b>
        <p>/olivia-decode 不在 related::RELATED，路由外壳不追加相关主题。</p>
      </div>
      <div class="s9-oli-after-cell">
        <span class="s9-mono">溯源行</span>
        <b>未挂载</b>
        <p>OliviaDecoderPage 没有挂 ProvenanceNote，页尾没有来源行。</p>
      </div>
    </div>
    <div class="s9-oli-panel-foot">${F.note('产品页在这里没有内容；本板不补题库、不画假链接。')}</div>
  `, { className: 's9-oli-after', attrs: `${S9.attrI(6)}`, bodyClassName: '', head: F.panelHead('05 页尾 / AFTER', '0 块 · 未登记外壳') })}`;

  /* 设计板专用：版式状态 / 数据契约 / 族级参考。 */
  const wire = (kind) => `<div class="s9-oli-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-oli-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-oli-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-oli-layouts">
      ${layoutCard('桌面', '', '≥ 1280px', '页头左文右 340px 音梳；01 选择器 + 4 档表两栏；02 拖放 + 三态快照两栏；03 会话条 + 文本带；04 五段链 + 门限 / 排查；05 页尾三格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1279px', '页头纵排，音梳整宽；01 单列，四档表的 5 个字段独占整行；02 单列；04 链改纵向轨道；05 三格收窄为纵排。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '四档表每行两行排（编号 + 音梳 / 5 字段）；文本带 12px；会话条换行；表格横向滚动，页面本身不溢出。', 'mobile')}
      ${layoutCard('状态', 'gold', '5 种', '空闲 → 读取 → 解码 → 结果；错误是读取 / 解码 / 结果之外的并列分支。产品每次只显示一种，设计板并置快照。', 'states')}
    </div>
    <div class="s9-oli-layouts-foot">${F.note('本页没有筛选、排序、详情抽屉、历史、收藏、复制或导出；「状态」只有会话状态机与版式重排。')}</div>
  `, { className: 's9-oli-layouts-panel', flush: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 5 种状态') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-oli-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 分组 / 签名；产品 PageSignature 为 Lab', 'crates/core/src/registry.rs · interaction.rs · S9.ROUTES', F.badge('已登记', 'accent')],
          [F.mono('子模式'), `4 档：${modes.map((m) => m.code).join(' / ')}；默认 32/1000@1500`, 'crates/olivia/src/lib.rs SUBMODES · 页面 MODES', F.badge('编译期常量')],
          [F.mono('信号参数'), '31.25 波特 · 64 符号 / 块 · 带宽 = 音调数 × 31.25 Hz', 'ham_web_olivia::{BAUD, BLOCK_SYMBOLS}', F.badge('编译期常量')],
          [F.mono('上传入口'), '1 个拖放区；accept audio/wav,.wav；上限 8 MiB', 'FileDropZone + MAX_UPLOAD_BYTES', F.badge('本机读取')],
          [F.mono('会话状态'), 'reading / processing / elapsed / cancel / reset', 'DecodeSession（decode_session.rs）', F.badge('本地异步')],
          [F.mono('解码结果'), '{ text }：7 位 ASCII 文本，唯一结果字段', 'olivia_worker.rs::parse_message', F.badge('随文件可得', 'accent')],
          [F.mono('解码器'), 'public/decode-worker.js + public/olivia-worker/olivia_worker_bg.wasm', 'Web Worker · 音频不上传', F.badge('本机')],
          [F.mono('错误回执'), '文件过大 / 超时 / 通用失败 / no-signal:Olivia / olivia-params', 'data/i18n/{zh,en,es}/tools.json', F.badge('界面词典', 'accent')],
          [F.mono('空态策略'), '未选文件不预置文本；解不出有效块时回 no-signal，不显示空文本', '页面状态机 + Worker', F.badge('必须保持')],
          [F.mono('页尾'), '自测 0 题 / 相关主题 0 条 / 溯源行 0 条', 'topic_quiz / related / ProvenanceNote 均未登记', F.badge('不适用')],
          [F.mono('多语言'), '中文文案经 t() / tf() 取界面词典（en / es）', 'data/i18n/*/tools.json', F.badge('译文层')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('派生层'), '音梳、块条、字符数 / 行数、文本速率、解码链、状态快照', '设计板呈现 · 不改写 Worker 结果', F.badge('派生')],
          [F.mono('示例数据'), `olivia-32.wav 的 ${sample.length} 行文本：${[...sampleText].length} 字符`, '设计板示意样本 · 非业务读数', F.badge('示意样本')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('音梳 / 块条、字符数 / 行数、文本速率、解码链与状态快照都是版式层：Worker 只返回 text，本页不改写它，也不补第二组读数。')}
    ${F.note('页尾自测 / 相关主题 / 溯源行未登记，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-oli-contract', flush: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-oli-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 子模式台（解码器才有）→ 02 解码口（拖放 + 状态快照）→ 03 结果 → 04 解码链 / 读法 → 05 页尾 → 版式 / 契约'],
          ['组件规范', 'F.frame · F.panelHead · F.field · F.selectPop · F.tag · F.badge · F.dropZone · F.alert · F.btn · F.table · F.note'],
          ['差异清单', `本页 = 1 个上传口 + 4 档子模式 + 5 种状态 + 1 个文本结果；没有图片、条数或统计数组。`],
          ['相邻页面', '/tools 数字模式编码（Olivia 发端）；/dominoex-decode · /mfsk-decode · /thor-decode · /rtty-decode 同为单文件解码；/modes 数字模式知识。本页只解 Olivia WAV。'],
          ['覆盖路由', '/olivia-decode · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-oli-family', flush: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-TL', 'tools 族 · 单文件解码') })}`;

  return `
  ${F.frame()}
  <div class="s9-page s9-oli-page">
    ${head}
    ${submode}
    ${intake}
    ${result}
    ${chain}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
