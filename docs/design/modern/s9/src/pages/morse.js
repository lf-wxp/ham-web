/* S9 CONSOLE · s9/src/pages/morse.js · 莫尔斯电码（/morse）页面级板（原位重画）
   功能基线：crates/app/src/pages/morse/ 的现行全部功能——
   统计条 / 音调 / 音量 / 试听；Koch 抄收、呼号抄收、解码练习、发报练习四路训练；
   缩语速答 / 单词抄收 / 麦克风解码三项听抄；字母 / 数字 / 标点 / 专用符号 / 时值码表；
   统计重置与全部统计导出；路由外壳追加的「自测 3 题」「相关主题」只标位置。
   数据是 crates/core 的编译期常量快照；示意读数在页头与各面板脚注标注，板内固定样本
   不代表产品随机结果。真实口径、旧页实测与差异见 docs/design/modern/s9-morse-page-redesign.md。 */

/* crates/core/src/morse.rs · LETTERS（顺序 A–Z） */
S9.MORSE_LETTERS = [
  ['A', '.-'], ['B', '-...'], ['C', '-.-.'], ['D', '-..'], ['E', '.'],
  ['F', '..-.'], ['G', '--.'], ['H', '....'], ['I', '..'], ['J', '.---'],
  ['K', '-.-'], ['L', '.-..'], ['M', '--'], ['N', '-.'], ['O', '---'],
  ['P', '.--.'], ['Q', '--.-'], ['R', '.-.'], ['S', '...'], ['T', '-'],
  ['U', '..-'], ['V', '...-'], ['W', '.--'], ['X', '-..-'], ['Y', '-.--'],
  ['Z', '--..'],
];
/* crates/core/src/morse.rs · DIGITS */
S9.MORSE_DIGITS = [
  ['0', '-----'], ['1', '.----'], ['2', '..---'], ['3', '...--'], ['4', '....-'],
  ['5', '.....'], ['6', '-....'], ['7', '--...'], ['8', '---..'], ['9', '----.'],
];
/* crates/core/src/morse.rs · PUNCTUATION */
S9.MORSE_PUNCT = [
  ['.', '.-.-.-'], [',', '--..--'], ['?', '..--..'], ["'", '.----.'],
  ['!', '-.-.--'], ['/', '-..-.'], ['(', '-.--.'], [')', '-.--.-'],
  ['&', '.-...'], [':', '---...'], [';', '-.-.-.'], ['=', '-...-'],
  ['+', '.-.-.'], ['-', '-....-'], ['_', '..--.-'], ['"', '.-..-.'],
  ['$', '...-..-'], ['@', '.--.-.'],
];
/* crates/app/src/pages/morse/morse_body.rs · PROSIGNS */
S9.MORSE_PROSIGNS = [
  ['AR', '.-.-.', '报文结束'],
  ['SK', '...-.-', '通联结束'],
  ['KN', '-.--.', '仅邀指定台'],
  ['BT', '-...-', '分隔 / 暂停'],
  ['AS', '.-...', '请稍候'],
  ['HH', '........', '更正（误发）'],
];
/* crates/core/src/morse.rs · TIMING：点长 = 1 单位 */
S9.MORSE_TIMING = [
  ['点', '1', 'dot'], ['划', '3', 'dash'], ['字符内点划间隔', '1', 'intra'],
  ['字符间隔', '3', 'char'], ['单词（组）间隔', '7', 'word'],
];
/* crates/core/src/morse.rs · COMMON_WORDS（29 条） */
S9.MORSE_WORDS = [
  'CQ', 'DE', 'RST', 'QTH', 'NAME', 'RIG', 'ANT', 'PWR', 'WX', 'QSL', 'QSO', 'DX',
  'PSE', 'UR', 'MY', 'OK', 'TNX', 'R', 'S', 'T', 'K', 'SK', 'GL', 'GM', 'GE', 'HI',
  'OM', 'OP', '73',
];
/* crates/core/src/cw_op.rs · CW_ABBREVIATIONS（10 条） */
S9.MORSE_ABBREV = [
  ['DE', 'from，来自（分隔双方呼号）'],
  ['K', 'over，请讲（邀请对方发射）'],
  ['BK', 'break，打断 / 快速切换收发'],
  ['R', '收到，Roger'],
  ['73', '祝福，best regards'],
  ['88', '祝福（对女士，love and kisses）'],
  ['SK', '结束通联，silent key'],
  ['CQ', '普遍呼叫'],
  ['RST', '信号报告（可懂度 / 强度 / 音调）'],
  ['QRL?', '频率是否被占用（Q 简语）'],
];
/* crates/core/src/koch.rs · KOCH_ORDER（41 个，含标点） */
S9.MORSE_KOCH_ORDER = 'KMURESNAPTLWI.JZ=FOY,VG5/Q92H38B?47C1D60X';

/* 字符 → 点划，供板内编码固定样本。 */
S9.MORSE_CODE = Object.fromEntries(
  [...S9.MORSE_LETTERS, ...S9.MORSE_DIGITS, ...S9.MORSE_PUNCT],
);

/* 文本 → 点划；空格转为单词间隔 `/`。 */
S9.morseEncode = (text) => String(text)
  .toUpperCase()
  .split(/\s+/)
  .map((word) => [...word].map((ch) => S9.MORSE_CODE[ch] || '').filter(Boolean).join(' '))
  .filter(Boolean)
  .join(' / ');

/* 点划的视觉形态：点 / 划 / 字符间隔 / 单词间隔一律画成冲孔带，不用「•—」字符。 */
S9.morseTape = (code, opt = {}) => {
  const marks = [...String(code)].map((c) => {
    if (c === '.') return '<i data-sym="dot"></i>';
    if (c === '-') return '<i data-sym="dash"></i>';
    if (c === '/') return '<i data-sym="word"></i>';
    return '<i data-sym="gap"></i>';
  }).join('');
  const cls = ['s9-morse-tape', opt.lg ? 's9-morse-tape--lg' : '', opt.inline ? 's9-morse-tape--inline' : '']
    .filter(Boolean).join(' ');
  return `<span class="${cls}" aria-hidden="true">${marks}</span>`;
};

/* ITU 语音字母从 /phonetic 的同一份数据取；不复制第二个字母表。 */
S9.morseWordOf = (ch) => {
  const hit = (S9.PHONETIC_ALPHABET || []).find((entry) => entry[0] === ch);
  return hit ? hit[1] : '—';
};

S9.B.morse = () => {
  const letters = S9.MORSE_LETTERS;
  const digits = S9.MORSE_DIGITS;
  const punct = S9.MORSE_PUNCT;
  const prosigns = S9.MORSE_PROSIGNS;
  const timing = S9.MORSE_TIMING;
  const words = S9.MORSE_WORDS;
  const abbrev = S9.MORSE_ABBREV;
  const total = letters.length + digits.length + punct.length;
  const kochMax = [...S9.MORSE_KOCH_ORDER].length;
  const contract = S9.routeDataContract('/morse', 'reference');

  const iconPlay = F.iconSvg('play', { className: 's9-ico-inline' });
  const iconVolume = F.iconSvg('volume', { className: 's9-ico-inline' });

  /* ---- 小工具 ---- */
  const jump = (target, text) => `<a class="s9-morse-jump" href="#${target}" data-act="morse-jump" data-target="${target}">${text} ${F.iconSvg('chevron', { className: 's9-ico-inline' })}</a>`;

  const range = (label, key, value, unit, min, max, step) => `<label class="s9-morse-range-row">
    <span class="s9-morse-range-label">${label}</span>
    ${F.input({
      type: 'range',
      className: 's9-morse-range',
      value,
      ariaLabel: label,
      extra: `min="${min}" max="${max}" step="${step}" data-morse-range="${key}" data-unit="${unit}"`,
    })}
    <span class="s9-morse-range-out s9-mono" data-morse-out="${key}">${value} <i>${unit}</i></span>
  </label>`;

  const switchBtn = (label, key, on = false) => `<button type="button" class="s9-morse-switch" data-act="morse-toggle" data-k="${key}" data-on="${on ? 1 : 0}" role="switch" aria-checked="${on}">
    <i aria-hidden="true"></i><span>${label}</span>
  </button>`;

  const optionGroup = (label, group, items, active = 0) => `<div class="s9-morse-opts" role="group" aria-label="${escText(label)}" data-morse-group="${group}">
    <span class="s9-morse-opt-label">${label}</span>
    ${items.map((text, i) => F.chip(text, {
      sm: true,
      act: 'morse-opt',
      data: { group, k: text },
      on: i === active,
      extra: `aria-pressed="${i === active}"`,
    })).join('')}
  </div>`;

  const miniStat = (label, value, unit = '') => `<div class="s9-morse-stat">
    <span class="s9-label">${label}</span><b class="s9-mono">${value}</b><span class="s9-morse-stat-unit">${unit}</span>
  </div>`;

  const score = (label, value, tone = '') => `<span class="s9-morse-score"${tone ? ` data-tone="${tone}"` : ''}><i aria-hidden="true"></i>${label} <b class="s9-mono">${value}</b></span>`;

  const bar = (pct, opt = {}) => `<div class="s9-morse-bar"${opt.ariaLabel ? ` role="img" aria-label="${escText(opt.ariaLabel)}"` : ''}>
    <i style="width:${clamp(pct, 0, 100)}%"></i>${opt.mark ? `<b style="left:${clamp(opt.mark, 0, 100)}%" aria-hidden="true"></b>` : ''}
  </div>`;

  const week = (values) => `<div class="s9-morse-week" role="img" aria-label="近 7 天正确率示意：${values.map((v) => `${v}%`).join(' / ')}">
    ${values.map((v, i) => `<div class="s9-morse-week-col"><span class="s9-morse-week-track"><i style="height:${clamp(v, 0, 100)}%"></i></span><span class="s9-mono">${String(i + 6).padStart(2, '0')}</span></div>`).join('')}
  </div>`;

  const miniKey = (state, label) => `<div class="s9-morse-mini-key" data-state="${state}" aria-hidden="true">
    <span>${F.iconSvg('play', { className: 's9-ico-inline' })}</span><b>${label}</b>
  </div>`;

  /* ---- 页头 ---- */
  const head = `<div class="s9-morse-head" ${S9.attrI(1)}>
    <div class="s9-morse-head-main">
      <span class="s9-morse-kicker s9-mono">REFERENCE / MORSE · KEY BENCH</span>
      <div class="s9-morse-title-row">
        <h2 class="s9-h s9-morse-title">莫尔斯电码</h2>
        <span class="s9-morse-count s9-mono">${total} 字符 · ${prosigns.length} 专用符号 · 4 路训练 · 3 项听抄</span>
      </div>
      <p class="s9-morse-sub">国际摩尔斯电码（ITU）· 点划 · 时值 · 点击试听</p>
      <p class="s9-morse-scope">先选一路训练；音调与音量全场共用；${total} 条码表一点即听，专用符号整组拍发。</p>
    </div>
    <div class="s9-morse-head-side">
      <div class="s9-row">${F.tag('STATIC · ITU')}${F.tag('SIG · PRACTICE', { tone: 'blue' })}</div>
      ${F.note(`${letters.length} 字母 · ${digits.length} 数字 · ${punct.length} 标点 · ${prosigns.length} 专用`)}
      <div class="s9-morse-jumps" role="navigation" aria-label="页内跳转">
        ${jump('morse-bench', '训练台')}
        ${jump('morse-sheet', '码表')}
      </div>
    </div>
  </div>`;

  /* ---- 台面：音调 / 音量 / 试听 + 统计 ---- */
  const consoleStrip = `${F.panel('', '', `
    <div class="s9-morse-console-body">
      <div class="s9-morse-console-controls">
        ${range('音调', 'tone', 700, 'Hz', 300, 1200, 10)}
        ${range('音量', 'volume', 100, '%', 0, 100, 1)}
        <div class="s9-morse-console-actions">
          ${F.btn(`${iconVolume}试听 CQ`, {
            variant: 'outline',
            small: true,
            act: 'morse-play-text',
            data: { text: 'CQ', wpm: 20 },
            noArrow: true,
            extra: 'aria-label="试听 CQ，20 WPM"',
          })}
          <div class="s9-morse-playback" data-morse-playback data-tone="idle" role="status" aria-live="polite">
            <i aria-hidden="true"></i><b data-morse-playback-text>待播放</b><span data-morse-playback-note>点击码表或训练键播放</span>
          </div>
        </div>
      </div>
    </div>
    <div class="s9-morse-statsline" role="list" aria-label="字符统计">
      <span class="s9-morse-statsline-item" role="listitem"><b class="s9-mono">${letters.length}</b><span>字母</span></span>
      <span class="s9-morse-statsline-item" role="listitem"><b class="s9-mono">${digits.length}</b><span>数字</span></span>
      <span class="s9-morse-statsline-item" role="listitem"><b class="s9-mono">${punct.length}</b><span>标点</span></span>
      <span class="s9-morse-statsline-item" role="listitem"><b class="s9-mono">${total}</b><span>字符总计</span></span>
      <span class="s9-morse-statsline-note">${F.note('音调 300–1200 Hz · 音量 0–100% · Web Audio 合成，不加载音频文件。')}</span>
    </div>
  `, { className: 's9-morse-console', attrs: `${S9.attrI(2)}`, flush: true, head: F.panelHead('台面 / BENCH CONTROLS', '音调 · 音量 · 试听 · 全场共用') })}`;

  /* ---- 训练台：四路信道 ---- */
  const channel = (key, no, name, short, meta, on = false) => `<button type="button" class="s9-morse-channel" role="tab" data-act="morse-channel" data-k="${key}" data-on="${on ? 1 : 0}" aria-selected="${on}" tabindex="${on ? 0 : -1}">
    <span class="s9-morse-channel-no s9-mono" aria-hidden="true">${no}</span>
    <span class="s9-morse-channel-main"><b><span class="s9-morse-channel-full">${name}</span><span class="s9-morse-channel-short">${short}</span></b><span>${meta}</span></span>
    <i class="s9-morse-channel-lamp" aria-hidden="true"></i>
  </button>`;

  const channels = `<div class="s9-morse-channels" role="tablist" aria-label="训练器">
    ${channel('koch', '01', 'Koch 抄收', 'Koch', `第 2 / ${kochMax} 级 · 正确率 82%`, true)}
    ${channel('callsign', '02', '呼号抄收', '呼号', '<span data-morse-runner-best>最佳 24 分</span> · 28 WPM')}
    ${channel('decode', '03', '解码练习', '解码', '正确率 82% · 64 题')}
    ${channel('send', '04', '发报练习', '发报', '正确率 76% · 连对 3')}
    <div class="s9-morse-channel-foot">
      <span class="s9-label">台面 / BENCH</span>
      <span class="s9-mono">700 Hz · 20 WPM</span>
      <span class="s9-note">4 路各自保留进度</span>
    </div>
  </div>`;

  const stageHead = (title, meta, actions = '') => `<div class="s9-morse-stage-head">
    <div><h3>${title}</h3><p>${meta}</p></div>
    <div class="s9-morse-stage-actions">${actions}</div>
  </div>`;

  const markGroup = (chars, bad = []) => `<div class="s9-morse-mark-groups" aria-hidden="true"><span>${[...chars]
    .map((ch, i) => `<b data-ok="${bad.includes(i) ? 0 : 1}">${ch}</b>`).join('')}</span></div>`;
  const kochMarks = (marks, bad = []) => `<div class="s9-morse-mark-groups" aria-hidden="true">${marks
    .match(/.{1,5}/g).map((group, gi) => `<span>${[...group].map((ch, i) => `<b data-ok="${bad.includes(gi * 5 + i) ? 0 : 1}">${ch}</b>`).join('')}</span>`).join('')}</div>`;

  const errorChars = [
    ['R', '19%', 'warn'], ['K', '12%', 'warn'], ['M', '8%', ''], ['U', '6%', ''],
    ['S', '4%', ''], ['A', '2%', ''], ['P', '0%', ''], ['T', '0%', ''],
  ];

  const kochStage = `<div class="s9-morse-stage" data-stage="koch" data-level="2" role="tabpanel" aria-label="Koch 法抄收">
    ${stageHead('Koch 法抄收', `<span data-morse-koch-level>第 2 / ${kochMax} 级</span> · 达标 90% 自动加入下一个 · 每组 2 组 × 5 字符`, `
      ${F.btn('− 字符', { xs: true, variant: 'outline', act: 'morse-koch-level', data: { d: -1 }, noArrow: true, extra: 'aria-label="减少一个已学字符"' })}
      ${F.btn('+ 字符', { xs: true, variant: 'outline', act: 'morse-koch-level', data: { d: 1 }, noArrow: true, extra: 'aria-label="跳过一个级别，增加一个字符"' })}
      ${F.btn('重置', { xs: true, variant: 'ghost', act: 'morse-koch-reset', noArrow: true })}
    `)}
    <div class="s9-morse-config">
      <div class="s9-morse-config-ranges">
        ${range('字符速度', 'koch-char', 20, 'WPM', 12, 35, 1)}
        ${range('有效速度', 'koch-eff', 10, 'WPM', 5, 35, 1)}
      </div>
      <div class="s9-morse-learned">
        <span class="s9-label">已学字符</span>
        <span class="s9-morse-learned-row">
          <span class="s9-morse-char" data-state="new" title="最新加入">K</span>
          <span class="s9-morse-char" data-state="warn" title="错误率 8%">M</span>
          <span class="s9-morse-char" data-state="quiet">U</span>
          <span class="s9-morse-char" data-state="quiet">R</span>
          <span class="s9-morse-char" data-state="quiet">E</span>
        </span>
      </div>
    </div>
    <div class="s9-morse-play">
      <div class="s9-morse-key-wrap">
        ${F.btn(iconPlay, {
          variant: 'outline',
          className: 's9-morse-key',
          act: 'morse-play-text',
          data: { text: 'KMURE SRAPN', wpm: 20 },
          noArrow: true,
          extra: 'aria-label="播放本组 2 组 5 字符，20 WPM"',
        })}
        <span class="s9-morse-key-hint">点击播放 · 20 WPM</span>
      </div>
      <div class="s9-morse-copy">
        <div class="s9-morse-copy-head"><span class="s9-label">抄到的文本</span><span class="s9-note">2 组 × 5 字符 · 按位置逐字符比对</span></div>
        <div class="s9-morse-input-row">
          ${F.input({
            className: 's9-input s9-morse-input s9-mono',
            placeholder: '输入听到的 10 个字符',
            ariaLabel: '抄到的文本',
            data: { morseKochInput: 1 },
            extra: 'autocomplete="off" spellcheck="false" maxlength="24"',
          })}
          ${F.btn('提交', { act: 'morse-koch-submit', noArrow: true, data: { morseKochSubmit: 1 } })}
        </div>
        <div class="s9-morse-verdict" data-morse-koch-feedback data-tone="idle" role="status" aria-live="polite">等待提交 · 本组按位置逐字符比对</div>
        <div class="s9-morse-result" data-morse-koch-result hidden>
          <span class="s9-label">最近一组（示意样本）</span>
          ${kochMarks('KMURE')}
          ${kochMarks('SRAPN', [0, 2])}
          <span class="s9-morse-result-score">8 / 10 · 正确率 80%</span>
        </div>
      </div>
    </div>
    <div class="s9-morse-meter">
      <div class="s9-morse-meter-head"><span>本级 18 / 50 字符 · 正确率 82%</span><span>通过线 90%</span></div>
      ${bar(36, { mark: 90, ariaLabel: '本级抄收进度 18 / 50 字符，正确率 82%，通过线 90%' })}
    </div>
    <div class="s9-morse-errors">
      <span class="s9-label">字符错误率 · 高 → 低</span>
      <div class="s9-morse-error-grid">${errorChars.map(([ch, rate, tone]) => `<span class="s9-morse-error"${tone ? ` data-tone="${tone}"` : ''}><b class="s9-mono">${ch}</b><span class="s9-mono">${rate}</span></span>`).join('')}</div>
    </div>
    <div class="s9-morse-stage-foot">${F.note('Koch 进度写入 localStorage 的 morse-koch；升级后保留逐字符错误率，刷新不清零。')}</div>
  </div>`;

  const callsignStage = `<div class="s9-morse-stage" data-stage="callsign" role="tabpanel" aria-label="呼号抄收" hidden>
    ${stageHead('呼号抄收', '每轮 10 个通联 · 对方发「呼号 5NN 序号」· 抄下呼号与序号', `
      ${F.btn('重置得分', { xs: true, variant: 'ghost', act: 'morse-runner-reset', noArrow: true })}
      ${F.btn('立即结束', { xs: true, variant: 'ghost', act: 'morse-runner-end', noArrow: true })}
    `)}
    <div class="s9-morse-runner-config">
      ${range('速度', 'runner-wpm', 28, 'WPM', 10, 50, 1)}
      <div class="s9-morse-switches">
        ${switchBtn('自适应速度', 'adaptive', true)}
        ${switchBtn('截短数字 T=0 N=9', 'cut', false)}
        ${switchBtn('叠听（多一个干扰台）', 'pileup', false)}
      </div>
    </div>
    <div class="s9-morse-session">
      <span class="s9-mono">QSO 4 / 10</span>
      <span class="s9-mono">得分 10</span>
      <span class="s9-morse-delta s9-mono">+2 WPM</span>
      <div class="s9-morse-session-actions">
        ${F.btn(`${iconPlay}重播`, { xs: true, variant: 'outline', act: 'morse-play-text', data: { text: 'BG4XYZ 5NN 023', wpm: 28 }, noArrow: true })}
        ${F.btn('跳过', { xs: true, variant: 'ghost', act: 'morse-runner-skip', noArrow: true })}
        ${F.btn('看答案', { xs: true, variant: 'ghost', act: 'morse-runner-reveal', noArrow: true })}
      </div>
    </div>
    <div class="s9-morse-runner-main">
      <div class="s9-morse-runner-fields">
        ${F.field({
          id: 'morse-run-call',
          label: '呼号',
          control: F.input({ id: 'morse-run-call', className: 's9-input s9-morse-input s9-mono', placeholder: 'BG4XYZ', ariaLabel: '抄到的呼号', extra: 'autocomplete="off" autocapitalize="characters" spellcheck="false"' }),
        })}
        ${F.field({
          id: 'morse-run-serial',
          label: '序号',
          control: F.input({ id: 'morse-run-serial', className: 's9-input s9-morse-input s9-morse-input--short s9-mono', placeholder: '023', ariaLabel: '抄到的序号', inputMode: 'numeric', extra: 'autocomplete="off"' }),
        })}
        ${F.btn('记录', { act: 'morse-runner-submit', noArrow: true, className: 's9-morse-runner-submit' })}
      </div>
      <div class="s9-morse-verdict" data-morse-runner-feedback data-tone="right" role="status" aria-live="polite">✓ BG4XYZ 5NN 023 · 呼号 +2 / 序号 +1</div>
      <p class="s9-morse-runner-note">写完呼号按 Enter 跳到序号；叠听模式会先发一个干扰台，再发目标台。</p>
    </div>
    <div class="s9-morse-log">
      <span class="s9-label">本轮日志（示意样本）</span>
      ${F.table(
        ['#', '对方', '抄到', 'WPM', '重听', '分'],
        [
          ['1', 'DL3ABC 5NN 007', 'DL3ABC 007', '28', '0', '3'],
          ['2', 'JA1XYZ 5NN 014', 'JA1XY 014', '28', '1', '1'],
          ['3', 'BG4XYZ 5NN 023', 'BG4XYZ 023', '30', '0', '3'],
          ['4', 'KP4AB 5NN 031', 'KP4AB 031', '30', '0', '3'],
        ],
        { density: 'compact', scrollClass: 's9-morse-log-scroll', ariaLabel: '本轮日志（示意样本）' },
      )}
    </div>
    <div class="s9-morse-stage-foot"><span class="s9-note">3 轮 · 30 QSO · 呼号正确率 87% · 常错 <b class="s9-mono">M R</b> · 成绩写入 localStorage 的 morse-runner；10 个 QSO 结束后显示得分与「再来一轮」。</span></div>
  </div>`;

  const decodeStage = `<div class="s9-morse-stage" data-stage="decode" role="tabpanel" aria-label="解码练习" hidden>
    ${stageHead('解码练习', '空格重播 · → 下一题 · 1–4 选项 · 答对后 700 ms 自动换题', `
      ${F.btn('重置统计', { xs: true, variant: 'ghost', act: 'morse-decode-reset', noArrow: true })}
    `)}
    <div class="s9-morse-decode-config">
      <div class="s9-morse-decode-opts">
        ${optionGroup('模式', 'mode', ['听译', '看码', '选择'], 0)}
        ${optionGroup('类型', 'target', ['单字符', '单词', '呼号', '整句'], 0)}
        ${optionGroup('范围', 'scope', ['字母', '数字', '标点', '字母+数字', '全部', '易错'], 5)}
      </div>
      <div class="s9-morse-decode-ranges">
        ${range('速度', 'decode-wpm', 20, 'WPM', 5, 40, 1)}
        ${range('有效速度', 'decode-eff', 10, 'WPM', 5, 40, 1)}
        ${switchBtn('自适应加速', 'decode-adaptive', false)}
      </div>
    </div>
    <div class="s9-morse-decode-main">
      <div class="s9-morse-decode-key">
        ${F.btn(iconPlay, {
          variant: 'outline',
          className: 's9-morse-key s9-morse-key--lg',
          act: 'morse-play-text',
          data: { text: 'K', wpm: 20 },
          noArrow: true,
          extra: 'aria-label="播放本题，20 WPM"',
        })}
        <span class="s9-morse-key-hint" data-morse-decode-key-hint>听音后输入 · 样本答案 K</span>
      </div>
      <div class="s9-morse-decode-input">
        <div class="s9-morse-copy-head"><span class="s9-label">你的答案</span><span class="s9-note" data-morse-decode-hint>单字符 · 1 位</span></div>
        <div class="s9-morse-input-row" data-morse-decode-entry>
          ${F.input({
            className: 's9-input s9-morse-input s9-mono',
            placeholder: '字符',
            ariaLabel: '抄收答案',
            data: { morseDecodeInput: 1 },
            extra: 'autocomplete="off" spellcheck="false" maxlength="1"',
          })}
          ${F.btn('提交', { act: 'morse-decode-submit', noArrow: true })}
          ${F.btn('看答案', { xs: true, variant: 'ghost', act: 'morse-decode-reveal', noArrow: true })}
        </div>
        <div class="s9-morse-choice" data-morse-decode-choice data-answered="0" role="group" aria-label="选择答案" hidden>
          ${['K', 'M', 'R', 'U'].map((k) => `<button type="button" class="s9-morse-choice-key" data-act="morse-decode-choice" data-k="${k}" aria-label="选择 ${k}">
            <span class="s9-mono">${k}</span>${S9.morseTape(S9.MORSE_CODE[k], { inline: true })}
          </button>`).join('')}
        </div>
        <div class="s9-morse-input-row">
          ${F.btn('跳过', { xs: true, variant: 'ghost', act: 'morse-decode-next', noArrow: true })}
          ${F.btn('下一题', { xs: true, variant: 'ghost', act: 'morse-decode-next', noArrow: true })}
        </div>
        <div class="s9-morse-verdict" data-morse-decode-feedback data-tone="idle" role="status" aria-live="polite">等待播放 · 样本答案 K（-.-）</div>
        <div class="s9-morse-read-preview"><span class="s9-label">看码模式预览</span>${S9.morseTape('-.-', { lg: true })}<span class="s9-note">逐字符高亮随播放推进</span></div>
      </div>
    </div>
    <div class="s9-morse-decode-stats">
      <div class="s9-morse-stat-grid">
        ${miniStat('正确', '<span data-morse-decode-right>57</span>')}
        ${miniStat('错误', '<span data-morse-decode-wrong>7</span>')}
        ${miniStat('正确率', '<span data-morse-decode-rate>89</span>', '%')}
        ${miniStat('连对', '<span data-morse-decode-streak>6</span>')}
        ${miniStat('今日', '<span data-morse-decode-today>18 / 2</span>')}
        ${miniStat('最高', '<span data-morse-decode-top>28</span>', 'WPM')}
      </div>
      <div class="s9-morse-week-wrap">
        <span class="s9-label">近 7 天正确率</span>
        ${week([66, 78, 55, 83, 90, 74, 88])}
      </div>
      <div class="s9-morse-decode-foot">
        <span class="s9-note">常错 <b class="s9-mono">K M R</b> · 统计写入 morse-stats / morse-trainer；导出为 JSON。</span>
        ${F.btn('导出全部统计', { xs: true, variant: 'outline', act: 'morse-export', noArrow: true })}
      </div>
    </div>
    <div class="s9-morse-stage-foot">${F.note('听译 / 看码 / 选择三种模式与单字符 / 单词 / 呼号 / 整句四种类型沿用现有题目生成；答对自动换题，答错保留本题。')}</div>
  </div>`;

  const sendStage = `<div class="s9-morse-stage" data-stage="send" role="tabpanel" aria-label="发报练习" hidden>
    ${stageHead('发报练习', '按住电键拍发 · 短按为点（< 200 ms）· 松开后判定', '')}
    <div class="s9-morse-send-config">
      ${optionGroup('目标类型', 'send-target', ['单字符', '单词', '呼号'], 0)}
      <span class="s9-note">评分：点划比例 ≈ 1:3 · 点长一致性</span>
    </div>
    <div class="s9-morse-send-display" data-morse-send>
      <div class="s9-morse-send-target">
        <span class="s9-label">目标</span>
        <b class="s9-mono" data-morse-send-target-text>A</b>
      </div>
      <div class="s9-morse-send-marks">
        <span class="s9-label">拍发记录</span>
        <span data-morse-send-marks data-empty="1">— 按住电键开始</span>
      </div>
      <span class="s9-note">短按 = 点 · 长按 = 划 · 侧音 700 Hz</span>
    </div>
    <div class="s9-morse-send-main">
      ${F.btn(`${iconPlay}<span class="s9-morse-key-label">按住发报</span>`, {
        variant: 'outline',
        className: 's9-morse-key s9-morse-key--send',
        act: 'morse-key',
        noArrow: true,
        extra: 'data-morse-send-key aria-label="按住电键发报"',
      })}
      <div class="s9-morse-send-readout">
        <span class="s9-label">实时读数</span>
        <div class="s9-morse-send-readout-row">
          <span class="s9-mono" data-morse-send-wpm>— WPM</span>
          <span class="s9-mono" data-morse-send-rhythm>节奏 — / 100</span>
        </div>
        <div class="s9-morse-input-row">
          ${F.btn('判定', { act: 'morse-send-judge', noArrow: true })}
          ${F.btn('重拍', { xs: true, variant: 'outline', act: 'morse-send-rekey', noArrow: true })}
          ${F.btn('下一题', { xs: true, variant: 'ghost', act: 'morse-send-next', noArrow: true })}
        </div>
        <div class="s9-morse-verdict" data-morse-send-feedback data-tone="idle" role="status" aria-live="polite">等待拍发</div>
      </div>
    </div>
    <div class="s9-morse-send-stats">
      ${score('正确', '<span data-morse-send-correct>19</span>', 'right')}
      ${score('错误', '<span data-morse-send-wrong>6</span>', 'wrong')}
      ${score('正确率', '<span data-morse-send-rate>76</span>%')}
      ${score('连对', '<span data-morse-send-streak>3</span>')}
      ${score('最佳连对', '<span data-morse-send-best>7</span>')}
      ${F.btn('重置', { xs: true, variant: 'ghost', act: 'morse-send-reset', noArrow: true })}
    </div>
    <div class="s9-morse-stage-foot">${F.note('发报统计写入 localStorage 的 morse-send；判定只比较点划序列，不模彷自动键的 WPM 自适应。')}</div>
  </div>`;

  const bench = `${F.panel('', '', `
    <div class="s9-morse-bench-body" data-morse-bench>
      ${channels}
      <div class="s9-morse-stages">
        ${kochStage}
        ${callsignStage}
        ${decodeStage}
        ${sendStage}
      </div>
    </div>
    <div class="s9-morse-bench-foot">${F.note('同一时刻只显示一路训练；音调 / 音量在台面常驻。产品当前用 Tabs 承载，本设计改成左侧信道列。')}</div>
  `, { className: 's9-morse-bench', attrs: `id="morse-bench" tabindex="-1" ${S9.attrI(3)}`, flush: true, tag: 'section', head: F.panelHead('训练台 / TRAINER', '4 路 · 各自保留进度 · 切换不丢输入') })}`;

  /* ---- 码表 ---- */
  const letterRow = (entry, i) => {
    const [ch, code] = entry;
    const word = S9.morseWordOf(ch);
    return `<li class="s9-morse-letter-item"><button type="button" class="s9-morse-letter-row" data-act="morse-play" data-code="${code}" data-label="${escText(ch)}" aria-label="字母 ${escText(ch)}，点划 ${escText(code)}，代表单词 ${escText(word)}；点击播放">
      <span class="s9-morse-letter-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <span class="s9-morse-letter-ch" aria-hidden="true">${escText(ch)}</span>
      ${S9.morseTape(code)}
      <span class="s9-morse-letter-word" aria-hidden="true">${escText(word)}</span>
      <span class="s9-morse-letter-play" aria-hidden="true">${iconPlay}</span>
    </button></li>`;
  };

  const letterColumn = (from, to, range, start) => `<div class="s9-morse-letter-col">
    <div class="s9-morse-letter-head"><span class="s9-mono">${range}</span><span class="s9-mono">${to - from + 1} 个</span></div>
    <ol class="s9-morse-letter-list" aria-label="${range} 字母">${letters.slice(from, to + 1).map((entry, i) => letterRow(entry, start + i)).join('')}</ol>
  </div>`;

  const charCell = (entry, kind = '') => {
    const [ch, code] = entry;
    return `<button type="button" class="s9-morse-cell${kind ? ` s9-morse-cell--${kind}` : ''}" data-act="morse-play" data-code="${code}" data-label="${escText(ch)}" aria-label="字符 ${escText(ch)}，点划 ${escText(code)}；点击播放">
      <span class="s9-morse-cell-ch">${escText(ch)}</span>
      ${S9.morseTape(code, { inline: true })}
    </button>`;
  };

  const letterPanel = `${F.panel('', '', `
    <div class="s9-morse-letter-cols">
      ${letterColumn(0, 12, 'A – M', 0)}
      ${letterColumn(13, 25, 'N – Z', 13)}
    </div>
    <div class="s9-morse-sheet-foot">${F.note('读音只用于速查；语音字母的完整拼读见 /phonetic。')}</div>
  `, { className: 's9-morse-sheet s9-morse-letters', attrs: `id="morse-sheet" tabindex="-1"`, flush: true, head: F.panelHead('字母 / LETTERS', `${letters.length} 条 · 点击试听 · 附 ITU 语音字母`) })}`;

  const digitsPanel = F.panel('', '', `
    <div class="s9-morse-cell-grid s9-morse-cell-grid--digits">${digits.map((entry) => charCell(entry)).join('')}</div>
    <div class="s9-morse-sheet-foot">${F.note('0 = 5 划，1–5 递增点，6–9 递减点。')}</div>
  `, { className: 's9-morse-sheet s9-morse-digits', flush: true, head: F.panelHead('数字 / DIGITS', `${digits.length} 条 · 5 点 / 5 划`) });

  const punctPanel = `${F.panel('', '', `
    <div class="s9-morse-cell-grid s9-morse-cell-grid--punct">${punct.map((entry) => charCell(entry, 'punct')).join('')}</div>
    <div class="s9-morse-sheet-foot">${F.note('标点与专用符号不同：AR / SK 等整组拍发，标点仍是单个字符。')}</div>
  `, { className: 's9-morse-sheet s9-morse-punct', flush: true, head: F.panelHead('标点 / PUNCTUATION', `${punct.length} 条 · 点击试听`) })}`;

  const prosignPanel = `${F.panel('', '', `
    <div class="s9-morse-prosign-grid">
      ${prosigns.map(([label, code, meaning]) => `<button type="button" class="s9-morse-prosign" data-act="morse-play" data-code="${code}" data-label="${escText(label)}" aria-label="专用符号 ${label}，点划 ${code}，含义 ${escText(meaning)}；点击播放">
        <span class="s9-morse-prosign-top"><b class="s9-mono">${label}</b>${S9.morseTape(code, { inline: true })}</span>
        <span class="s9-morse-prosign-meaning">${escText(meaning)}</span>
      </button>`).join('')}
    </div>
    <div class="s9-morse-sheet-foot">${F.note('专用符号整体拍发，字符间无间隔；点击按合并码播放。')}</div>
  `, { className: 's9-morse-sheet s9-morse-prosigns', flush: true, head: F.panelHead('CW 专用符号 / PROSIGNS', `${prosigns.length} 个 · 整组拍发`) })}`;

  const timingPanel = `${F.panel('', '', `
    <div class="s9-morse-time-list">
      ${timing.map(([label, value, kind]) => `<div class="s9-morse-time">
        <span class="s9-label">${label}</span>
        <span class="s9-morse-time-bar"><i data-kind="${kind}" style="--w:${Number(value) / 7 * 100}%"></i></span>
        <b class="s9-mono">${value}</b>
      </div>`).join('')}
    </div>
    <div class="s9-morse-sheet-foot">${F.note('1 点 = 1 单位；划 = 3；字符内间隔 = 1；字符间隔 = 3；词间隔 = 7。')}</div>
  `, { className: 's9-morse-sheet s9-morse-timing', flush: true, head: F.panelHead('信号时值 / TIMING', '以 1 个点为基准') })}`;

  const sheet = `<div class="s9-morse-sheet-index" ${S9.attrI(4)}>
    <span class="s9-morse-sheet-index-label s9-mono">码表 / CODE SHEET</span>
    <div class="s9-morse-sheet-index-links">
      ${jump('morse-sheet', `A–Z ${letters.length}`)}
      ${jump('morse-digits', `数字 ${digits.length}`)}
      ${jump('morse-punct', `标点 ${punct.length}`)}
      ${jump('morse-prosigns', `专用 ${prosigns.length}`)}
      ${jump('morse-timing', `时值 ${timing.length}`)}
    </div>
    <span class="s9-note">${total} 条一点即听</span>
  </div>`;

  const sheetGrid = `<div class="s9-morse-sheet-grid">
    <div class="s9-morse-sheet-main">
      ${letterPanel}
    </div>
    <div class="s9-morse-sheet-side">
      <div id="morse-digits">${digitsPanel}</div>
      <div id="morse-punct">${punctPanel}</div>
    </div>
    <div class="s9-morse-sheet-low" id="morse-prosigns">${prosignPanel}</div>
    <div class="s9-morse-sheet-low" id="morse-timing">${timingPanel}</div>
  </div>`;

  /* ---- 三项听抄 ---- */
  const abbrevOptions = [abbrev[0], abbrev[1], abbrev[3], abbrev[6]];

  const abbrevPanel = `${F.panel('', '', `
    <div class="s9-morse-drill" data-morse-abbrev data-answered="0">
      <div class="s9-morse-drill-q">
        <span class="s9-label">这条缩语是什么？</span>
        <b class="s9-mono">DE</b>
      </div>
      <div class="s9-morse-drill-opts" role="group" aria-label="选择 DE 的含义">
        ${abbrevOptions.map(([code, meaning], i) => `<button type="button" class="s9-morse-drill-opt" data-act="morse-abbrev-answer" data-i="${i}" aria-label="${escText(code)}：${escText(meaning)}">
          <span class="s9-mono" aria-hidden="true">${String.fromCharCode(65 + i)}</span><span>${escText(meaning)}</span>
        </button>`).join('')}
      </div>
      <div class="s9-morse-verdict" data-morse-abbrev-feedback data-tone="idle" role="status" aria-live="polite">— 选择一个含义后判分</div>
      <div class="s9-morse-drill-foot">
        ${score('正确', '<span data-morse-abbrev-right>0</span>', 'right')}
        ${score('错误', '<span data-morse-abbrev-wrong>0</span>', 'wrong')}
        ${F.btn('下一题', { xs: true, variant: 'ghost', act: 'morse-abbrev-next', noArrow: true })}
      </div>
    </div>
    <div class="s9-morse-aux-foot">${F.note('固定样本 DE；产品从 10 条随机抽 1 条，答后 900 ms 自动换题。')}</div>
  `, { className: 's9-morse-aux-panel s9-morse-abbrev', flush: true, head: F.panelHead('缩语速答', `${abbrev.length} 条 · 4 选 1`) })}`;

  const wordPanel = `${F.panel('', '', `
    <div class="s9-morse-drill" data-morse-word data-answered="0">
      <div class="s9-morse-word-top">
        ${F.btn(`${iconVolume}播放单词`, { variant: 'outline', small: true, act: 'morse-play-text', data: { text: 'CQ', wpm: 18 }, noArrow: true, extra: 'aria-label="播放单词 CQ，18 WPM"' })}
        <span class="s9-note">样本答案 CQ</span>
      </div>
      <div class="s9-morse-input-row">
        ${F.input({
          className: 's9-input s9-morse-input s9-mono',
          placeholder: '输入听到的单词',
          ariaLabel: '抄到的单词',
          data: { morseWordInput: 1 },
          extra: 'autocomplete="off" spellcheck="false"',
        })}
        ${F.btn('检查', { act: 'morse-word-check', noArrow: true })}
        ${F.btn('重播', { xs: true, variant: 'outline', act: 'morse-play-text', data: { text: 'CQ', wpm: 18 }, noArrow: true })}
      </div>
      <div class="s9-morse-verdict" data-morse-word-feedback data-tone="idle" role="status" aria-live="polite">播放后输入，按 Enter 或点检查</div>
      <div class="s9-morse-drill-foot">
        ${score('正确', '<span data-morse-word-right>0</span>', 'right')}
        ${score('错误', '<span data-morse-word-wrong>0</span>', 'wrong')}
        ${F.btn('下一题', { xs: true, variant: 'ghost', act: 'morse-word-next', noArrow: true })}
      </div>
    </div>
    <div class="s9-morse-aux-foot">${F.note('单词池为 29 个 CW 常用词 / 缩语；产品随机抽词，答对后可下一题。')}</div>
  `, { className: 's9-morse-aux-panel s9-morse-word', flush: true, head: F.panelHead('单词抄收', `${words.length} 词 · 18 WPM`) })}`;

  const decoderPanel = `${F.panel('', '', `
    <div class="s9-morse-decoder-head">
      <span class="s9-morse-decoder-state" data-morse-decoder-status data-tone="idle" role="status" aria-live="polite"><i aria-hidden="true"></i><b>待启动</b><span>点击开始后请求麦克风权限</span></span>
      ${F.btn('开始监听', { variant: 'outline', small: true, act: 'morse-decoder-toggle', noArrow: true })}
    </div>
    <div class="s9-morse-decoder-body">
      <div class="s9-morse-decoder-log">
        <span class="s9-label">解码结果</span>
        <div class="s9-morse-decoder-log-box" data-morse-decoder-log role="log" aria-label="解码结果">
          <span class="s9-note">解码结果会显示在这里</span>
        </div>
        <div class="s9-morse-decoder-actions">
          ${F.btn('清空', { xs: true, variant: 'outline', act: 'morse-decoder-clear', noArrow: true })}
          ${F.btn('复制', { xs: true, variant: 'outline', act: 'morse-decoder-copy', noArrow: true })}
        </div>
      </div>
      <div class="s9-morse-decoder-side">
        ${range('音调', 'decoder-tone', 600, 'Hz', 300, 1200, 10)}
        <div class="s9-morse-decoder-readouts">
          <span class="s9-label">按键</span><i class="s9-morse-lamp" data-morse-decoder-key aria-hidden="true"></i>
          <span class="s9-label">电平</span>${bar(24, { ariaLabel: '麦克风电平示意 24%' })}
          <span class="s9-label">速度</span><span class="s9-mono">— WPM</span>
        </div>
        ${F.field({
          id: 'morse-decoder-target',
          label: '参考文本',
          control: F.input({ id: 'morse-decoder-target', className: 's9-input s9-morse-input s9-mono', placeholder: '输入目标文本核对', ariaLabel: '参考文本' }),
        })}
        <div class="s9-morse-decoder-match"><span class="s9-label">匹配</span><span class="s9-mono">— / 0</span>${bar(0)}</div>
      </div>
    </div>
    <div class="s9-morse-aux-foot">${F.note('浏览器不提供媒体设备时显示「此浏览器无法访问麦克风」；用户拒绝授权时显示可重试的错误回执。设计板不采集麦克风。')}</div>
  `, { className: 's9-morse-aux-panel s9-morse-decoder', attrs: `data-morse-decoder data-state="idle"`, flush: true, head: F.panelHead('麦克风解码 / CW DECODER', '麦克风 · 带通 · 包络 · 还原文字') })}`;

  const aux = `<section class="s9-morse-aux" ${S9.attrI(5)}>
    <div class="s9-morse-aux-head">
      <div><span class="s9-morse-kicker s9-mono">COPY & DECODE / 听抄</span><h3>三项听抄</h3></div>
      <span class="s9-note">3 项互不影响 · 统计各自落盘</span>
    </div>
    <div class="s9-morse-aux-grid">
      ${abbrevPanel}
      ${wordPanel}
    </div>
    ${decoderPanel}
  </section>`;

  /* ---- 页尾 ---- */
  const after = `${F.panel('', '', `
    <div class="s9-morse-after-body">
      <div class="s9-morse-after-cell">
        <span class="s9-morse-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /morse → 用语 从 A 类题库抽 3 题；即时判分 / 换一组。本板不改。</p>
      </div>
      <div class="s9-morse-after-cell">
        <span class="s9-morse-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <p class="s9-note">CW 操作 / 字母解释法 / RST 信号报告；跳转后离开本页。本板不改。</p>
      </div>
    </div>
    <div class="s9-morse-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置。')}</div>
  `, { className: 's9-morse-after', attrs: `${S9.attrI(6)}`, flush: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---- 状态矩阵 ---- */
  const stateCard = (tag, tone, title, body, note) => `<div class="s9-morse-state" data-tone="${tone}">
    ${F.tag(tag, { tone })}
    <h3>${title}</h3>
    ${body}
    <p class="s9-morse-state-note">${note}</p>
  </div>`;

  const keyStates = `<div class="s9-morse-state-keys">
    ${miniKey('idle', '待发')}${miniKey('active', '按住')}${miniKey('playing', '播放')}
  </div>`;

  const copyStates = `<div class="s9-morse-state-marks">
    <div><span class="s9-label">抄对</span>${markGroup('KMURE')}</div>
    <div><span class="s9-label">抄错</span>${markGroup('KMURE', [1, 3])}</div>
    <div><span class="s9-label">升级</span><span class="s9-morse-levelup">+ 新字符 R</span></div>
  </div>`;

  const sendStates = `<div class="s9-morse-state-send">
    <span class="s9-label">拍发</span>${S9.morseTape('-.-', { lg: true })}
    <span class="s9-mono">26 WPM · 节奏 84 / 100</span>
    <span class="s9-morse-state-verdict" data-tone="right">✓ 判定正确</span>
    <span class="s9-morse-state-verdict" data-tone="wrong">✗ 判定错误 · 应为 -.-</span>
  </div>`;

  const micStates = `<div class="s9-morse-state-mic">
    <div data-tone="gold"><i aria-hidden="true"></i><span>待授权 · 开始监听</span></div>
    <div data-tone="blue"><i aria-hidden="true"></i><span>监听中 · 按键灯亮</span></div>
    <div data-tone="red"><i aria-hidden="true"></i><span>没有麦克风权限 · 可重试</span></div>
  </div>`;

  const states = `${F.panel('', '', `
    <div class="s9-morse-state-grid">
      ${stateCard('KEY', '', '电键三态', keyStates, '待发是空心键；按住是橙底 + 侧音；播放是蓝环 + 动画只跑合成层。')}
      ${stateCard('COPY', 'green', '抄收判定', copyStates, '逐字符标绿 / 标红；升级用金色标签，同时写文字，不靠颜色单独承载语义。')}
      ${stateCard('SEND', 'blue', '发报读数', sendStates, '点划以冲孔带显示；判定正确 / 错误同时给图标、文字与底部回执。')}
      ${stateCard('MIC', 'red', '麦克风三态', micStates, '权限失败是错误回执而不是整页失败；没有媒体设备时只禁用开始监听。')}
    </div>
    <div class="s9-morse-states-foot">${F.note('状态矩阵是设计板示意；产品真实状态由 morse_trainer / koch / cw_decoder 的信号驱动，刷新后统计保留、会话态清零。')}</div>
  `, { className: 's9-morse-states', attrs: `${S9.attrI(7)}`, flush: true, head: F.panelHead('状态矩阵 / STATES', '电键 · 抄收 · 发报 · 麦克风') })}`;

  /* ---- 数据契约 ---- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-morse-contract-body">
      <div class="s9-morse-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
        ${F.table(
          ['契约项', '内容', '来源 / 判定', '状态'],
          [
            [F.mono('码表'), `${total} 个字符：字母 ${letters.length} / 数字 ${digits.length} / 标点 ${punct.length}；${prosigns.length} 个专用符号；${timing.length} 条时值`, 'ham_web_core::morse::{LETTERS, DIGITS, PUNCTUATION, TIMING}', F.badge('静态数据', 'accent')],
            [F.mono('语音字母'), 'A–Z 的 ITU 代表单词与读音', 'ham_web_core::phonetic::PHONETIC', F.badge('静态数据', 'accent')],
            [F.mono('Koch'), `${kochMax} 级 · 起步 2 字符 · 每组 2×5 · 通过线 90% · 本级至少 50 字符`, 'ham_web_core::koch::{KOCH_ORDER, PASS_RATE, MIN_CHARS}', F.badge('静态规则')],
            [F.mono('呼号抄收'), '每轮 10 个 QSO · 呼号 2 分 + 序号 1 分 · 截短数字 / 叠听 / 自适应速度', 'ham_web_core::cw_runner::{Exchange, check, adapt_wpm}', F.badge('本地随机')],
            [F.mono('解码 / 发报'), '3 种模式 × 4 种类型 · 6 种出题范围；发报按点划序列与节奏判定', 'morse_trainer.rs · send_trainer.rs', F.badge('本地随机')],
            [F.mono('缩语 / 单词'), `${abbrev.length} 条缩语 · ${words.length} 个常用词`, 'cw_op::CW_ABBREVIATIONS · morse::COMMON_WORDS', F.badge('静态数据', 'accent')],
            [F.mono('音频'), '音调 300–1200 Hz · 音量 0–100% · 码表试听 20 WPM', 'morse_audio（Web Audio 合成）', F.badge('浏览器能力')],
            [F.mono('麦克风'), 'getUserMedia + 带通 + 包络 → 文字 / WPM', 'cw_decoder.rs · AudioContext', F.badge('浏览器能力')],
            [F.mono('本地存档'), 'morse-koch / morse-runner / morse-stats / morse-trainer / morse-send / morse-settings', 'localStorage · 4 项统计 + 2 项设置', F.badge('本地存档')],
            [F.mono('导出'), 'morse-all-stats.json：morse-stats / morse-koch / morse-runner / morse-send', 'morse/mod.rs · download_text', F.badge('用户动作')],
            [F.mono('空态策略'), contract.empty, '默认 0 / 无记录 / 无权限', F.badge('必须保持空态')],
            [F.mono('写入边界'), '不写 URL / 不发业务请求；只挂知识库词典拉取；麦克风只在点击开始时请求', 'morse_page.rs · use_knowledge_i18n()', F.badge('只读')],
            ...contract.rows
              .filter((row) => !['主要数据', '空态策略', '图形与读数'].includes(row[0]))
              .map((row) => [F.mono(row[0]), row[1], row[2], F.badge(row[3], row[3] === '已登记' ? 'accent' : '')]),
          ],
          { density: 'compact' },
        )}
      </div>
      ${F.note(contract.note)}
      ${F.note('静态常量恒非空；字母 26 / 数字 10 有单元测试，标点 18 / 专用符号 6 / 时值 5 由 core 常量长度派生。默认统计 0、无历史、无麦克风权限是真实空态。')}
      ${F.note('页头与面板里的 82% / 24 分 / 8 / 10 等具体读数是示意样本，不是业务读数；产品数值由本地存档与实时练习派生。')}
      ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不写 URL，只挂一次知识库词典拉取。')}
    </div>
  `, { className: 's9-morse-contract', attrs: `${S9.attrI(8)}`, flush: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-morse-family-body">
      <div class="s9-morse-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
        ${F.table(['维度', '内容'], [
          ['共享骨架', '页头 → 台面 → 训练台 → 码表 → 听抄 → 页尾 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.btn · F.chip · F.tag · F.table · F.input · F.field · F.iconSvg'],
          ['差异清单', '本页 = 54 字符 + 6 专用符号 + 5 条时值 + 4 路训练 + 3 项听抄 + 本地统计 / 导出；无搜索 / 筛选 / 详情 / 收藏。'],
          ['覆盖路由', '/morse · 见 s9-console-page-coverage.md §6'],
        ], { density: 'compact' })}
      </div>
      ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
    </div>
  `, { className: 's9-morse-family', attrs: `${S9.attrI(9)}`, flush: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', 'reference 族 · practice 签名') })}`;

  return `
  ${F.frame()}
  <div class="s9-page s9-morse-page">
    ${head}
    ${consoleStrip}
    ${bench}
    ${sheet}
    ${sheetGrid}
    ${aux}
    ${after}
    ${states}
    ${contractPanel}
    ${family}
  </div>`;
};
