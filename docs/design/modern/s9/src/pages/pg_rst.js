/* S9 CONSOLE · s9/src/pages/pg_rst.js · RST 信号报告（/rst）页面级板
   功能基线：crates/app/src/pages/rst/（rst_page.rs / rst_listen.rs / rst_quiz.rs / label_list.rs）
   + core::rst::{READABILITY, SIGNAL_STRENGTH, TONE, RST_EXAMPLES}；
   R 5 级 / S 9 级（逐档试听）/ T 9 级 / 3 条常用报告 / 听辨练习 / RST 测验；
   页尾「自测 3 题」「相关主题」由路由外壳追加，本板只标位置，行为不变。
   版面：页头 → 通道索引（吸顶）→ 报告结构 → R 横条 / S + T 双列 → 判读练习
        → 页尾位置 → 状态矩阵 / 数据契约 / 族级参考。

   数据是 crates/core 的内容快照（编译期常量），计数由数组长度派生；
   试听是浏览器内 700 Hz 纯音（0.7 s），音量与 core::rst 的 S 档映射一致：
   S1≈5% … S9≈85%。听辨 / 测验的判分与计数只在板内，不写 URL / 存储，不发请求。
   产品行为与差异见 docs/design/modern/s9-rst-page-redesign.md。 */

/* crates/core/src/rst.rs */
S9.RST_R = [
  ['R1', '无法辨别'],
  ['R2', '偶尔可辨个别字'],
  ['R3', '有相当困难才能辨别'],
  ['R4', '基本可辨，略有困难'],
  ['R5', '完全清晰可辨'],
];
S9.RST_S = [
  ['S1', '极微弱信号'],
  ['S2', '很弱信号'],
  ['S3', '弱信号'],
  ['S4', '较弱信号'],
  ['S5', '中等信号'],
  ['S6', '中等偏强'],
  ['S7', '较强信号'],
  ['S8', '很强信号'],
  ['S9', '极强信号'],
];
S9.RST_T = [
  ['T1', '极粗糙的交流声'],
  ['T2', '很粗糙的交流声'],
  ['T3', '粗糙、带交流声'],
  ['T4', '略带粗糙'],
  ['T5', '轻微滤波的交流声'],
  ['T6', '滤波音，略有波纹'],
  ['T7', '接近纯音，稍有波纹'],
  ['T8', '接近纯音'],
  ['T9', '纯净音调'],
];
S9.RST_EXAMPLES = [
  ['59', '语音通联的完美报告（R5 + S9）'],
  ['599', 'CW 通联的完美报告（R5 + S9 + T9）'],
  ['RS(T)', '语音报 R+S 两位，CW 报 R+S+T 三位'],
];

/* 电平映射与产品一致：S1≈0.05 … S9≈0.85，试听 700 Hz / 0.7 s。 */
S9.rstLevel = (i) => 0.05 + 0.10 * i;

/* 通道读数器：pips = R 的 5 格，bars = S 的 9 柱，dots = T 的 9 点。
   level 是 1 起的档位；只生成实心 / 空心，不做额外业务读数。 */
S9.rstMeter = (kind, count, level) => `<span class="s9-rst-meter s9-rst-meter--${kind}" aria-hidden="true">${
  Array.from({ length: count }, (_, i) => `<i${i < level ? ' data-on="1"' : ''}></i>`).join('')
}</span>`;

S9.rstChannel = (code) => ({
  R: { name: 'R · 可懂度', short: '可懂度', range: '1–5', hint: '从 1–5 中选择' },
  S: { name: 'S · 信号强度', short: '信号强度', range: '1–9', hint: '从 1–9 中选择' },
  T: { name: 'T · 音调（CW）', short: '音调', range: '1–9', hint: '从 1–9 中选择' },
}[code] || { name: 'RST', short: '报告', range: '—', hint: '选择含义' });

/* 测验池：R 5 + S 9 + T 9 = 23 个代码；与产品一致，抽 1 个答案 + 3 个不同含义的干扰项。 */
S9.RST_POOL = [...S9.RST_R, ...S9.RST_S, ...S9.RST_T].map(([code, meaning]) => ({
  code,
  meaning,
  channel: code[0],
}));

S9.rstQuizNew = () => {
  const pool = S9.RST_POOL;
  const answer = pool[Math.floor(Math.random() * pool.length)];
  const distractors = [];
  let guard = 0;
  while (distractors.length < 3 && guard < 200) {
    guard += 1;
    const candidate = pool[Math.floor(Math.random() * pool.length)];
    if (candidate.meaning !== answer.meaning
      && !distractors.some((x) => x.meaning === candidate.meaning)) {
      distractors.push(candidate);
    }
  }
  const options = [answer, ...distractors];
  for (let i = options.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  S9.RST_QUIZ = { answer, options };
  return S9.RST_QUIZ;
};

S9.rstQuizOptions = () => S9.RST_QUIZ.options.map((option, i) => `
  <button type="button" class="s9-rst-option" data-act="rst-quiz-option" data-i="${i}" data-state="">
    <span class="s9-rst-option-letter" aria-hidden="true">${String.fromCharCode(65 + i)}</span>
    <span class="s9-rst-option-text">${escText(option.meaning)}</span>
    <span class="s9-rst-option-flag" data-flag hidden></span>
  </button>`).join('');

/* 试听：浏览器内合成纯音，不加载音频文件；失败时由动作层退回文字提示。 */
S9.rstAudio = null;
S9.rstPlay = (level) => {
  const i = Math.min(9, Math.max(1, Number(level) || 1));
  const amp = S9.rstLevel(i - 1);
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    const ctx = S9.rstAudio || (S9.rstAudio = new Ctx());
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t0 = ctx.currentTime;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(700, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(amp, t0 + 0.02);
    gain.gain.setValueAtTime(amp, t0 + 0.68);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.72);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.74);
    return true;
  } catch (err) {
    return false;
  }
};

S9.rstJump = (target) => {
  const box = document.getElementById(target);
  if (!box) return;
  clearTimeout(S9.__rstMark);
  $$('#board .s9-rst-index-row').forEach((row) => {
    row.dataset.on = '0';
    row.removeAttribute('aria-current');
  });
  $$('#board .s9-rst-anatomy, #board .s9-rst-r, #board .s9-rst-channel, #board .s9-rst-drills')
    .forEach((el) => { el.dataset.on = '0'; });
  box.dataset.on = '1';
  const row = $(`#board .s9-rst-index-row[data-target="${CSS.escape(target)}"]`);
  if (row) {
    row.dataset.on = '1';
    row.setAttribute('aria-current', 'location');
  }
  S9.__rstMark = setTimeout(() => {
    if (box.isConnected) box.dataset.on = '0';
    if (row && row.isConnected) {
      row.dataset.on = '0';
      row.removeAttribute('aria-current');
    }
  }, S9.motion.bubble);
  box.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'start' });
  box.focus({ preventScroll: true });
};

S9.B.pg_rst = () => {
  const quiz = S9.rstQuizNew();
  S9.rstListenTarget = 1 + Math.floor(Math.random() * S9.RST_S.length);
  const contract = S9.routeDataContract('/rst', 'reference');
  const total = S9.RST_R.length + S9.RST_S.length + S9.RST_T.length;
  const quizChannel = S9.rstChannel(quiz.answer.channel);

  const head = `<div class="s9-rst-head" ${S9.attrI(1)}>
    <div class="s9-rst-head-main">
      <span class="s9-rst-kicker s9-mono">REFERENCE / RST</span>
      <div class="s9-rst-title-row">
        <h2 class="s9-h s9-rst-title">RST 信号报告</h2>
        <span class="s9-rst-count s9-mono">R ${S9.RST_R.length} 级 · S ${S9.RST_S.length} 级 · T ${S9.RST_T.length} 级 · ${S9.RST_EXAMPLES.length} 条常用报告 · 2 项判读</span>
      </div>
      <div class="s9-rst-sub-row">
        <p class="s9-rst-sub">可懂度 R · 信号强度 S · 音调 T</p>
        <a class="s9-rst-jump" href="#rst-drills" data-act="rst-jump" data-target="rst-drills">判读练习 ${F.iconSvg('chevron', { className: 's9-ico-inline' })}</a>
      </div>
      <p class="s9-rst-scope">话音常用 RS，CW 用 RST；T 只描述音调，不用于话音。</p>
    </div>
    <div class="s9-rst-head-side">
      <div class="s9-row">${F.tag('STATIC · 编译期')}${F.tag('SIG · INDEX', { tone: 'blue' })}</div>
    </div>
  </div>`;

  const index = `${F.panel('', '', `
    <span class="s9-rst-index-label">通道 / CHANNELS</span>
    <div class="s9-rst-index-list">
      ${[
        ['rst-anatomy', '01', '报告结构', `${S9.RST_EXAMPLES.length} 条`],
        ['rst-r', '02', 'R 可懂度', `${S9.RST_R.length} 级`],
        ['rst-s', '03', 'S 信号强度', `${S9.RST_S.length} 级`],
        ['rst-t', '04', 'T 音调', `${S9.RST_T.length} 级`],
        ['rst-drills', '05', '判读练习', '2 项'],
      ].map(([target, no, name, count]) => `<a class="s9-rst-index-row" href="#${target}" data-act="rst-jump" data-target="${target}" data-on="0">
        <span class="s9-rst-index-no s9-mono" aria-hidden="true">${no}</span>
        <span class="s9-rst-index-name">${name}</span>
        <span class="s9-rst-index-count s9-mono">${count}</span>
      </a>`).join('')}
    </div>
    <a class="s9-rst-index-jump" href="#rst-drills" data-act="rst-jump" data-target="rst-drills">判读练习 ${F.iconSvg('chevron', { className: 's9-ico-inline' })}</a>
  `, { className: 's9-rst-index', rawBody: true, attrs: `aria-label="RST 页内索引" ${S9.attrI(2)}`, tag: 'nav' })}`;

  const digit = (level, name, range, target) => `<a class="s9-rst-digit" href="#${target}" data-act="rst-jump" data-target="${target}">
    <span class="s9-rst-digit-no s9-mono">${level}</span>
    <span class="s9-rst-digit-label">${name}</span>
    <span class="s9-rst-digit-range s9-mono">${range}</span>
  </a>`;

  const formRow = (token, title, desc, len) => `<div class="s9-rst-form">
    <span class="s9-rst-form-token s9-mono">${token}</span>
    <span class="s9-rst-form-main"><b>${title}</b><span>${desc}</span></span>
    <span class="s9-rst-form-len">${len}</span>
  </div>`;

  const anatomy = `${F.panel('', '', `
    <div class="s9-rst-anatomy-body">
      <div class="s9-rst-report">
        <div class="s9-rst-report-head">
          <span class="s9-rst-report-kicker s9-mono">CW · 示例读数</span>
          <span class="s9-rst-report-tag">${F.tag('SAMPLE · 599')}</span>
        </div>
        <div class="s9-rst-report-digits">
          ${digit('5', 'R · 可懂度', '1–5', 'rst-r')}
          ${digit('9', 'S · 信号强度', '1–9', 'rst-s')}
          ${digit('9', 'T · 音调', '1–9', 'rst-t')}
        </div>
        <div class="s9-rst-report-actions">
          ${F.btn('试听 S9', { variant: 'outline', small: true, act: 'rst-play', data: { level: 9 }, noArrow: true, extra: 'aria-label="试听 S9，700 赫兹，0.7 秒"' })}
          <span class="s9-rst-report-note s9-note">700 Hz · 0.7 s · 音量 85% · 与 S9 行同一音量</span>
        </div>
        <p class="s9-rst-report-foot">示例读数只说明读法，不是信号实测。</p>
      </div>
      <div class="s9-rst-forms">
        ${S9.RST_EXAMPLES.map(([token, desc], i) => {
          const title = i === 0 ? '话音 / SSB · FM' : i === 1 ? 'CW / 等幅电报' : '报法 / 位数';
          const len = i === 0 ? '两位' : i === 1 ? '三位' : '规则';
          return formRow(token, title, desc, len);
        }).join('')}
        <p class="s9-rst-forms-foot">T 只用于 CW；话音报告不报 T。示例取自 core::rst::RST_EXAMPLES。</p>
      </div>
    </div>
  `, { className: 's9-rst-anatomy', attrs: `id="rst-anatomy" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('报告结构 / REPORT ANATOMY', `示例 599 · ${S9.RST_EXAMPLES.length} 条常用报告`) })}`;

  const rPanel = `${F.panel('', '', `
    <div class="s9-rst-r-grid">
      ${S9.RST_R.map(([code, meaning], i) => `<div class="s9-rst-r-cell">
        <span class="s9-rst-r-code s9-mono">${code}</span>
        ${S9.rstMeter('pip', S9.RST_R.length, i + 1)}
        <p class="s9-rst-r-meaning">${escText(meaning)}</p>
      </div>`).join('')}
    </div>
    <div class="s9-rst-channel-foot">R 只描述“听懂多少”；S 与 T 各 9 级，R 只有 5 级。</div>
  `, { className: 's9-rst-r', attrs: `id="rst-r" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('R · 可懂度 / READABILITY', `${S9.RST_R.length} 级 · 1–5`) })}`;

  const sRows = S9.RST_S.map(([code, meaning], i) => `<div class="s9-rst-row s9-rst-row--s">
    <button type="button" class="s9-rst-play" data-act="rst-play" data-level="${i + 1}" aria-label="试听 ${code}">
      ${F.iconSvg('play', { className: 's9-rst-play-icon' })}
    </button>
    <span class="s9-rst-code s9-mono">${code}</span>
    ${S9.rstMeter('bar', S9.RST_S.length, i + 1)}
    <span class="s9-rst-meaning">${escText(meaning)}</span>
  </div>`).join('');

  const sPanel = `${F.panel('', '', `
    <div class="s9-rst-rows">${sRows}</div>
    <div class="s9-rst-channel-foot">点击播放对应强度 · 700 Hz 纯音 · 0.7 s · 音量 5% → 85%</div>
  `, { className: 's9-rst-channel s9-rst-s', attrs: `id="rst-s" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('S · 信号强度 / STRENGTH', `${S9.RST_S.length} 级 · 可试听`) })}`;

  const tRows = S9.RST_T.map(([code, meaning], i) => `<div class="s9-rst-row s9-rst-row--t">
    <span class="s9-rst-code s9-mono">${code}</span>
    ${S9.rstMeter('dot', S9.RST_T.length, i + 1)}
    <span class="s9-rst-meaning">${escText(meaning)}</span>
  </div>`).join('');

  const tPanel = `${F.panel('', '', `
    <div class="s9-rst-rows">${tRows}</div>
    <div class="s9-rst-channel-foot">T 只出现在 CW 报告里；话音报 RS。</div>
  `, { className: 's9-rst-channel s9-rst-t', attrs: `id="rst-t" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('T · 音调 / TONE', `${S9.RST_T.length} 级 · 仅 CW`) })}`;

  const sKeys = S9.RST_S.map(([code], i) => `<button type="button" class="s9-rst-skey" data-act="rst-listen-guess" data-level="${i + 1}" data-state="" data-live="0" aria-label="判断为 ${code}">
    <span class="s9-rst-skey-bar" aria-hidden="true"></span>
    <span class="s9-rst-skey-label s9-mono">${code}</span>
  </button>`).join('');

  const listen = `<div class="s9-rst-drill s9-rst-listen" data-rst-listen>
    <div class="s9-rst-drill-head">
      <h3>听信号判断 S 值</h3>
      <span class="s9-rst-drill-meta s9-mono">${S9.RST_S.length} 档 · 听音判读</span>
    </div>
    <p class="s9-rst-drill-hint">播放后凭响度判断信号强度；每轮随机 S1–S9。</p>
    <div class="s9-rst-audio">
      ${F.btn(F.iconSvg('volume', { className: 's9-ico-inline' }) + '播放信号', { variant: 'outline', small: true, act: 'rst-listen-play', noArrow: true })}
      <span class="s9-rst-audio-status" data-rst-listen-status data-tone="idle" role="status" aria-live="polite">点击播放一段信号</span>
    </div>
    <div class="s9-rst-skeys" role="group" aria-label="选择信号强度 S1 至 S9">${sKeys}</div>
    <div class="s9-rst-feedback" data-rst-listen-feedback data-tone="idle" role="status" aria-live="polite" aria-atomic="true">
      <span class="s9-rst-verdict"><span class="s9-rst-verdict-icon" data-icon="right">${F.iconSvg('check', { className: 's9-ico-inline' })}</span><span class="s9-rst-verdict-icon" data-icon="wrong">${F.iconSvg('close', { className: 's9-ico-inline' })}</span><span data-rst-listen-verdict>—</span></span>
      <span class="s9-rst-answer" data-rst-listen-answer>播放后凭响度判断信号强度</span>
      <span class="s9-rst-next-wrap">${F.btn('下一题', { variant: 'ghost', small: true, act: 'rst-listen-next', noArrow: true, extra: 'data-rst-listen-next' })}</span>
    </div>
    <div class="s9-rst-scores">
      <span class="s9-rst-score" data-tone="right"><i aria-hidden="true"></i>正确 <b data-rst-listen-right>0</b></span>
      <span class="s9-rst-score" data-tone="wrong"><i aria-hidden="true"></i>错误 <b data-rst-listen-wrong>0</b></span>
      <span class="s9-rst-score-note">播放次数不限 · 刷新清零</span>
    </div>
  </div>`;

  const quizOptions = S9.rstQuizOptions();

  const quizPanel = `<div class="s9-rst-drill s9-rst-quiz" data-rst-quiz data-answered="0">
    <div class="s9-rst-drill-head">
      <h3>RST 测验</h3>
      <span class="s9-rst-drill-meta s9-mono">${total} 个代码 · 4 选 1</span>
    </div>
    <p class="s9-rst-drill-hint">这个信号报告的含义是？</p>
    <div class="s9-rst-quiz-q" tabindex="-1">
      <span class="s9-rst-quiz-code s9-mono" data-rst-quiz-code data-ch="${quiz.answer.channel}">${quiz.answer.code}</span>
      <span class="s9-rst-quiz-channel" data-rst-quiz-channel data-ch="${quiz.answer.channel}"><i aria-hidden="true"></i><span data-rst-quiz-channel-name>${quizChannel.name}</span></span>
      <span class="s9-rst-quiz-hint" data-rst-quiz-hint>${quizChannel.hint}</span>
    </div>
    <div class="s9-rst-options" data-rst-quiz-options>${quizOptions}</div>
    <div class="s9-rst-feedback" data-rst-quiz-feedback data-tone="idle" role="status" aria-live="polite" aria-atomic="true">
      <span class="s9-rst-verdict"><span class="s9-rst-verdict-icon" data-icon="right">${F.iconSvg('check', { className: 's9-ico-inline' })}</span><span class="s9-rst-verdict-icon" data-icon="wrong">${F.iconSvg('close', { className: 's9-ico-inline' })}</span><span data-rst-quiz-verdict>—</span></span>
      <span class="s9-rst-answer" data-rst-quiz-answer>选择一个含义后判分</span>
      <span class="s9-rst-next-wrap">${F.btn('下一题', { variant: 'ghost', small: true, act: 'rst-quiz-next', noArrow: true, extra: 'data-rst-quiz-next' })}</span>
    </div>
    <div class="s9-rst-scores">
      <span class="s9-rst-score" data-tone="right"><i aria-hidden="true"></i>正确 <b data-rst-quiz-right>0</b></span>
      <span class="s9-rst-score" data-tone="wrong"><i aria-hidden="true"></i>错误 <b data-rst-quiz-wrong>0</b></span>
      <span class="s9-rst-score-note">判分后显示正确项 · 刷新清零</span>
    </div>
  </div>`;

  const drills = `${F.panel('', '', `
    <div class="s9-rst-drills-body">
      ${listen}
      ${quizPanel}
    </div>
    <div class="s9-rst-drills-foot">听辨与测验互不影响：听辨随机播放一个 S 档，测验随机抽一个 R/S/T 代码；两者都不写 URL / 存储。</div>
  `, { className: 's9-rst-drills', attrs: `id="rst-drills" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('判读练习 / DRILLS', '2 项 · 随机抽题 · 成绩只在内存') })}`;

  const after = `${F.panel('', '', `
    <div class="s9-rst-after-body">
      <div class="s9-rst-after-cell">
        <span class="s9-rst-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /rst → 操作 从 A 类题库抽 3 题；即时判分 / 换一组。本板不改。</p>
      </div>
      <div class="s9-rst-after-cell">
        <span class="s9-rst-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <p class="s9-note">通联实务 / CW 操作 / 莫尔斯电码；跳转后离开本页。本板不改。</p>
      </div>
    </div>
    <div class="s9-rst-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置。')}</div>
  `, { className: 's9-rst-after', rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  const stateCard = (tag, tone, title, note, meter, feedback) => `<div class="s9-rst-state" data-tone="${tone}">
    ${F.tag(tag, { tone })}
    <h3>${title}</h3>
    <div class="s9-rst-state-meter">${meter}</div>
    <p class="s9-rst-state-feedback" data-tone="${feedback.tone}">${feedback.text}</p>
    <p class="s9-rst-state-note">${note}</p>
  </div>`;

  const stateKeys = (live, stateOf) => `<span class="s9-rst-state-keys" aria-hidden="true">${
    S9.RST_S.map(([code], i) => {
      const level = i + 1;
      const state = stateOf ? stateOf(level) : '';
      return `<span class="s9-rst-state-key${live >= level ? ' data-live="1"' : ''}${state ? ` data-state="${state}"` : ''}">${code}</span>`;
    }).join('')
  }</span>`;

  const listenStates = `<div class="s9-rst-state-grid s9-rst-state-grid--listen">
    ${stateCard('未播放', '', 'S? · 等待播放', '只显示 9 个可选项，不提前暴露目标档位。', stateKeys(0), { tone: 'idle', text: '— · 点击播放一段信号' })}
    ${stateCard('已播放', 'blue', 'S? · 等待选择', '播放后状态行改为「已播放 · 等待选择」；不显示目标。', stateKeys(0), { tone: 'idle', text: '— · 已播放 · 等待选择' })}
    ${stateCard('答对', 'green', 'S7 · 较强信号', '目标档位点亮到 S7；所选按钮为绿色。', stateKeys(7, (l) => (l === 7 ? 'right' : '')), { tone: 'right', text: '✓ 回答正确 · S7 较强信号' })}
    ${stateCard('答错', 'red', 'S7 · 较强信号', '所选 S4 为红色，目标 S7 同时标为绿色；其余选项退为次要色。', stateKeys(7, (l) => (l === 7 ? 'right' : l === 4 ? 'wrong' : '')), { tone: 'wrong', text: '✗ 回答错误 · 正确答案 S7 较强信号' })}
  </div>`;

  const quizStates = `<div class="s9-rst-state-grid s9-rst-state-grid--quiz">
    <div class="s9-rst-state" data-tone="blue">
      ${F.tag('未答', { tone: 'blue' })}
      <h3>R4 · 可懂度</h3>
      <div class="s9-rst-state-opts"><span class="s9-rst-state-opt">A · 有相当困难才能辨别</span><span class="s9-rst-state-opt">B · 基本可辨，略有困难</span></div>
      <p class="s9-rst-state-feedback" data-tone="idle">— · 选择一个含义后判分</p>
      <p class="s9-rst-state-note">四枚等权，没有默认答案。</p>
    </div>
    <div class="s9-rst-state" data-tone="green">
      ${F.tag('答对', { tone: 'green' })}
      <h3>R4 · 可懂度</h3>
      <div class="s9-rst-state-opts"><span class="s9-rst-state-opt" data-state="right">B · 基本可辨，略有困难 · 你的选择 · 正确</span><span class="s9-rst-state-opt" data-state="muted">A · 有相当困难才能辨别</span></div>
      <p class="s9-rst-state-feedback" data-tone="right">✓ 回答正确 · R4 基本可辨，略有困难</p>
      <p class="s9-rst-state-note">所选即正确项，绿色描边 + 文字标签。</p>
    </div>
    <div class="s9-rst-state" data-tone="red">
      ${F.tag('答错', { tone: 'red' })}
      <h3>R4 · 可懂度</h3>
      <div class="s9-rst-state-opts"><span class="s9-rst-state-opt" data-state="wrong">A · 有相当困难才能辨别 · 你的选择</span><span class="s9-rst-state-opt" data-state="right">B · 基本可辨，略有困难 · 正确答案</span></div>
      <p class="s9-rst-state-feedback" data-tone="wrong">✗ 回答错误 · 正确答案 R4 基本可辨，略有困难</p>
      <p class="s9-rst-state-note">错选与正确项同时标出，其余选项退为次要色。</p>
    </div>
  </div>`;

  const states = `${F.panel('', '', `
    <div class="s9-rst-states">
      <h3 class="s9-rst-states-title">01 · 听辨 / LISTEN</h3>
      ${listenStates}
      <h3 class="s9-rst-states-title">02 · 测验 / QUIZ</h3>
      ${quizStates}
    </div>
    <div class="s9-rst-states-foot">${F.note('状态矩阵是设计板示意；产品保留「播放次数不限」「答后禁用选项」「本轮只在内存，刷新清零」的现有行为；试听是 700 Hz 纯音，不新增播放进度或波形。')}</div>
  `, { className: 's9-rst-states-panel', rawBody: true, head: F.panelHead('状态矩阵 / STATES', '未播放 · 已播放 · 答对 · 答错') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-rst-contract-body">
      <div class="s9-rst-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
        ${F.table(
          ['契约项', '内容', '来源 / 判定', '状态'],
          [
            ...contract.rows.filter((r) => r[0] !== '空态策略' && r[0] !== '图形与读数').map((r) => [
              F.mono(r[0]),
              r[1],
              r[2],
              F.badge(r[3], r[3] === '已登记' ? 'accent' : ''),
            ]),
            [F.mono('空态策略'), contract.empty, '静态常量没有数据源；不画骨架 / 空态', F.badge('不适用', '')],
            [F.mono('读数口径'), '档位与条数由常量长度派生；不补 0 / 不补示例', 'READABILITY / SIGNAL_STRENGTH / TONE / RST_EXAMPLES', F.badge('派生')],
            [F.mono('R / S / T 表'), `R ${S9.RST_R.length} 级 / S ${S9.RST_S.length} 级 / T ${S9.RST_T.length} 级，逐条照录`, 'ham_web_core::rst::{READABILITY, SIGNAL_STRENGTH, TONE}', F.badge('静态数据', 'accent')],
            [F.mono('常用报告'), `${S9.RST_EXAMPLES.length} 条：59 / 599 / RS(T)`, 'ham_web_core::rst::RST_EXAMPLES', F.badge('静态数据', 'accent')],
            [F.mono('试听'), '700 Hz 纯音 · 0.7 s · 音量 5% → 85%', 'morse_audio::play_tone(TONE_FREQ, level, 0.7)', F.badge('浏览器合成')],
            [F.mono('听辨'), `随机 ${S9.RST_S.length} 档 · 正确 / 错误计数 · 不存档`, 'rst_listen.rs · random()', F.badge('内存态')],
            [F.mono('测验'), `${total} 个代码 · 4 选 1 · 正确 / 错误计数 · 不存档`, 'rst_quiz.rs · random() / shuffle_in_place', F.badge('内存态')],
            [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；只挂知识库词典拉取', 'rst_page.rs · use_knowledge_i18n()', F.badge('只读')],
          ],
          { density: 'compact' },
        )}
      </div>
      ${F.note(contract.note)}
      ${F.note('静态常量恒非空（测试断言 R 5 / S 9 / T 9 / 示例非空）；本页没有可诚实呈现的加载 / 空 / 错误态，方案不画骨架屏。')}
      ${F.note('音调试听只在点击时合成，不加载音频文件；页面不显示播放进度、波形或波形图。')}
    </div>
  `, { className: 's9-rst-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-rst-family-body">
      <div class="s9-rst-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
        ${F.table(['维度', '内容'], [
          ['共享骨架', '页头 → 通道索引 → 读法 / 读数 → 判读练习 → 页尾 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.btn · F.tag · F.table · F.iconSvg'],
          ['差异清单', '本页 = R 5 / S 9 / T 9 + 逐档试听 + 听辨 + 代码测验；无搜索 / 筛选 / 详情 / 收藏 / 存档。'],
          ['覆盖路由', '/rst · 见 s9-console-page-coverage.md §6'],
        ], { density: 'compact' })}
      </div>
      ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
    </div>
  `, { className: 's9-rst-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', 'reference 族 · 备考速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-rst-page">
    ${head}
    ${index}
    ${anatomy}
    ${rPanel}
    <div class="s9-rst-st-grid" ${S9.attrI(4)}>
      ${sPanel}
      ${tPanel}
    </div>
    ${drills}
    ${after}
    ${states}
    ${contractPanel}
    ${family}
  </div>`;
};
