/* S9 CONSOLE · s9/src/pages/pg_callsign_copy.js · 呼号抄收训练（/callsign-copy）页面级板
   功能基线：crates/app/src/pages/callsign_copy.rs（字母解释法 / 摩尔斯两种音源、随机中国呼号、
   5–40 WPM、输入抄写、判定式核对、正确 / 连续计数、26 字母速查）+ 产品签名 PageSignature::Index。
   版面：页头 → 01 音源与参数 → 02 抄收台 + 本机计数 / 展开区 → 03 拼读速查
        → 页尾 0 块 → 状态矩阵 → 数据契约 → 族级参考。

   数据是产品逻辑的固定样本 BG1ABC（设计板不伪随机）：读音、码带与计数首帧都按未核对态画；
   产品随机生成呼号、计数只在内存、刷新清零。核对后展开拼读串 / 码带是教学反馈提案，
   产品当前不展示，落地前需确认。真实口径见 docs/design/modern/s9-callsign-copy-page-redesign.md。 */

/* 数字读法与 callsign_copy.rs::read_char 一致；字母单词复用 pg_phonetic.js 的 PHONETIC_ALPHABET。 */
S9.COPY_DIGIT_WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Niner'];

S9.B.pg_callsign_copy = () => {
  const contract = S9.routeDataContract('/callsign-copy', 'toolTrain');
  const sample = {
    call: 'BG1ABC',
    spelled: 'Bravo Golf One Alfa Bravo Charlie',
    morse: '-... --. .---- .- -... -.-.',
  };
  const entries = S9.PHONETIC_ALPHABET || [];
  const digits = S9.COPY_DIGIT_WORDS;
  const pad = (n) => String(n).padStart(2, '0');

  const slot = (c, i) => `<span class="s9-copy-slot" data-index="${i}">
    <span class="s9-copy-slot-no s9-mono">${pad(i + 1)}</span>
    <span class="s9-copy-slot-char s9-mono">?</span>
    <span class="s9-copy-slot-note s9-mono" data-slot-note>${c >= '0' && c <= '9' ? digits[Number(c)] : (entries.find(([letter]) => letter === c) || [, c])[1]}</span>
  </span>`;

  const setup = `${F.panel('', '', `
    <div class="s9-copy-setup-body">
      <div class="s9-copy-sources" role="group" aria-label="选择播放音源">
        ${F.btn('字母解释法', {
          act: 'copy-mode',
          className: 's9-copy-mode',
          extra: 'data-mode="phonetic" data-on="1" aria-pressed="true"',
        })}
        ${F.btn('摩尔斯电码', {
          act: 'copy-mode',
          variant: 'outline',
          className: 's9-copy-mode',
          extra: 'data-mode="cw" data-on="0" aria-pressed="false"',
        })}
      </div>
      <div class="s9-copy-wpm">
        <span class="s9-label">速度 / WPM</span>
        <div class="s9-copy-wpm-ctl">
          ${F.btn('−', { act: 'copy-wpm-step', xs: true, noArrow: true, className: 's9-copy-step', extra: 'data-step="-1" aria-label="速度减一"' })}
          ${F.input({ id: 'copy-wpm', type: 'number', value: '15', className: 's9-input s9-copy-wpm-input s9-mono', ariaLabel: '速度 / WPM', extra: 'min="5" max="40" step="1" inputmode="numeric"' })}
          ${F.btn('+', { act: 'copy-wpm-step', xs: true, noArrow: true, className: 's9-copy-step', extra: 'data-step="1" aria-label="速度加一"' })}
        </div>
        <span class="s9-copy-wpm-note" data-copy-wpm-note>15 WPM · 仅摩尔斯模式生效</span>
      </div>
      <p class="s9-copy-setup-note">呼号由本地随机生成：B + 字母 + 分区数字 + 2–3 位后缀；本板固定为样本，不写 URL / 存储。</p>
    </div>
  `, { className: 's9-copy-setup', attrs: `${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 音源与参数 / SOURCE', '字母解释法 · 摩尔斯电码 · 5–40 WPM') })}`;

  const drill = `${F.panel('', '', `
    <div class="s9-copy-drill-body" data-copy-drill data-copy-mode="phonetic" data-copy-target="${sample.call}" data-copy-spelled="${escText(sample.spelled)}" data-copy-morse="${sample.morse}" data-copy-answered="0" data-copy-plays="0">
      <div class="s9-copy-status" data-copy-status data-tone="idle" role="status" aria-live="polite">
        <span class="s9-copy-lamp" aria-hidden="true"></span>
        <span class="s9-label">状态</span>
        <b data-copy-status-text>待播放</b>
        <span class="s9-copy-status-note" data-copy-status-note>先点播放，再抄写；核对后展开对照。</span>
      </div>

      <div class="s9-copy-slots" aria-label="呼号字符槽位，核对后展开">
        ${sample.call.split('').map(slot).join('')}
      </div>

      <div class="s9-copy-actions">
        ${F.btn(`${F.iconSvg('volume', { className: 's9-ico-inline' })}<span data-copy-audio-label>播放拼读</span>`, {
          act: 'copy-play',
          className: 's9-copy-audio',
        })}
        ${F.btn('重播', { act: 'copy-play', variant: 'outline', noArrow: true, className: 's9-copy-replay' })}
        ${F.btn('核对', { act: 'copy-check', variant: 'outline', noArrow: true, className: 's9-copy-check' })}
        ${F.btn('下一题', { act: 'copy-next', variant: 'ghost', noArrow: true, disabled: true, className: 's9-copy-next' })}
      </div>

      <div class="s9-copy-entry">
        ${F.field({
          id: 'copy-input',
          label: '呼号输入',
          hint: '忽略空格、连字符与斜杠；字母自动按大写核对。',
          control: F.input({
            id: 'copy-input',
            placeholder: '输入抄收到的呼号，如 BG1ABC',
            className: 's9-input s9-copy-input s9-mono',
            extra: 'autocomplete="off" autocapitalize="characters" spellcheck="false"',
          }),
        })}
      </div>

      <div class="s9-copy-feedback" data-copy-feedback data-tone="idle" role="status" aria-live="polite">
        <span class="s9-copy-verdict" data-copy-verdict>—</span>
        <span class="s9-copy-feedback-line" data-copy-typed>你抄的 —</span>
        <span class="s9-copy-feedback-line" data-copy-answer>核对后显示正确答案</span>
      </div>
    </div>
  `, { className: 's9-copy-drill', attrs: `id="copy-drill" tabindex="-1" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 抄收台 / COPY DESK', '听音 → 抄写 → 核对 → 下一题') })}`;

  const progress = `${F.panel('', '', `
    <div class="s9-copy-progress-body">
      <div class="s9-copy-stat" data-tone="total"><span>已练</span><b class="s9-mono" data-copy-total>0</b></div>
      <div class="s9-copy-stat" data-tone="right" data-zero="1"><span>正确</span><b class="s9-mono" data-copy-correct>0</b></div>
      <div class="s9-copy-stat" data-tone="streak" data-zero="1"><span>连对</span><b class="s9-mono" data-copy-streak>0</b></div>
    </div>
    <div class="s9-copy-progress-foot">${F.note('正确率与连对只在本轮内存累加；本板固定样本，产品每次下一题随机换呼号。')}</div>
  `, { className: 's9-copy-progress', attrs: `${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('本机计数 / SESSION', '内存态 · 刷新清零') })}`;

  const reveal = `${F.panel('', '', `
    <div class="s9-copy-reveal-head">
      <span class="s9-label">核对后展开 / REVEAL</span>
      <span class="s9-copy-reveal-tag s9-mono">${escText(sample.call)}</span>
    </div>
    <div class="s9-copy-reveal-body" data-copy-reveal data-reveal="0">
      <div class="s9-copy-reveal-block" data-copy-view="phonetic">
        <span class="s9-label">字母解释法</span>
        <p class="s9-copy-reveal-value s9-mono" data-copy-reveal-spelled>核对后展开拼读串</p>
      </div>
      <div class="s9-copy-reveal-block" data-copy-view="cw">
        <span class="s9-label">摩尔斯点划</span>
        <p class="s9-copy-reveal-value s9-copy-tape s9-mono" data-copy-reveal-morse>核对后展开点划带</p>
      </div>
    </div>
    <div class="s9-copy-reveal-foot">${F.note('本区是教学反馈提案：产品当前核对后只显示「正确 / 答案是」，不展示拼读串与点划带。')}</div>
  `, { className: 's9-copy-reveal', rawBody: true, attrs: `aria-label="核对后的拼读与码带对照"`, tag: 'section' })}`;

  const reference = `${F.panel('', '', `
    <div class="s9-copy-reference-body">
      <div class="s9-copy-ref-grid">
        ${entries.map(([letter, word, pron]) => `<div class="s9-copy-ref-cell">
          <span class="s9-copy-ref-letter s9-mono">${escText(letter)}</span>
          <span class="s9-copy-ref-word">${escText(word)}</span>
          <span class="s9-copy-ref-pron s9-mono">${escText(pron)}</span>
        </div>`).join('')}
      </div>
      <div class="s9-copy-digits">
        <span class="s9-label">数字读法 / DIGITS</span>
        <div class="s9-copy-digits-row">
          ${digits.map((word, i) => `<span class="s9-copy-digit"><b class="s9-mono">${i}</b>${escText(word)}</span>`).join('')}
        </div>
      </div>
    </div>
    <div class="s9-copy-reference-foot">${F.note('数据快照来自 crates/core/src/phonetic.rs 与 callsign_copy.rs::read_char；产品不翻译代表单词，9 读 Niner。')}</div>
  `, { className: 's9-copy-reference', attrs: `${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('03 拼读速查 / REFERENCE', `${entries.length} 字母 + ${digits.length} 数字 · 与 /phonetic 同源`) })}`;

  const after = `${F.panel('', '', `
    <div class="s9-copy-after-body">
      <div class="s9-copy-after-cell"><span class="s9-mono">自测 0 题</span><p class="s9-note">/callsign-copy 不在 topic_quiz::TOPIC_TOPS，路由外壳不追加题卡。</p></div>
      <div class="s9-copy-after-cell"><span class="s9-mono">相关 0 条</span><p class="s9-note">/callsign-copy 不在 related::RELATED，路由外壳不追加内链。</p></div>
      <div class="s9-copy-after-cell"><span class="s9-mono">溯源 0 块</span><p class="s9-note">没有 ProvenanceNote；读音与码表来自编译期常量，不显示来源卡。</p></div>
    </div>
  `, { className: 's9-copy-after', attrs: `${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead('页尾 / AFTER', '本路由未登记自测与相关主题') })}`;

  const states = `${F.panel('', '', `
    <div class="s9-copy-states-grid">
      <div class="s9-copy-state" data-tone="idle">${F.tag('待播放')}<h3>等待播放</h3><p>槽位全是问号，输入可填；核对后立即判定，不要求先播放。</p></div>
      <div class="s9-copy-state" data-tone="played">${F.tag('已播放', { tone: 'blue' })}<h3>已播放 · 等待抄写</h3><p>状态灯转蓝；重播可重复触发，播放次数只作回执，不影响计数。</p></div>
      <div class="s9-copy-state" data-tone="right">${F.tag('正确', { tone: 'green' })}<h3>核对正确</h3><p>正确与连对各加一；槽位与对照区展开，下一题升为唯一实心 CTA。</p></div>
      <div class="s9-copy-state" data-tone="wrong">${F.tag('错误', { tone: 'red' })}<h3>核对错误</h3><p>连对归零；输入框标记 aria-invalid，判定带写出你抄的与正确答案。</p></div>
    </div>
    <div class="s9-copy-states-foot">${F.note('语音合成没有英文语音包时仍有文字回执；Web Audio 被浏览器拒绝时状态保持「待播放」，不伪造播放成功。')}</div>
  `, { className: 's9-copy-states', attrs: `${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead('状态矩阵 / STATES', '待播放 · 已播放 · 核对正确 · 核对错误') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-copy-contract-body">
      <div class="s9-copy-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('呼号'), `${sample.call} · B + 字母 + 分区数字 + 2–3 位后缀`, 'callsign_copy.rs · gen_callsign', F.badge('设计板固定样本', '')],
          [F.mono('音源'), '字母解释法经 Web Speech API en-US 朗读；摩尔斯由 Web Audio 合成', 'speech.rs · speak_en · morse_audio.rs · play_morse', F.badge('浏览器能力')],
          [F.mono('速度'), '5–40 WPM，默认 15；只在摩尔斯模式生效', 'callsign_copy.rs · wpm clamp', F.badge('本地状态')],
          [F.mono('核对'), '去空格 / 连字符 / 斜杠、转大写后全串相等', 'callsign_copy.rs · normalize', F.badge('判定式核对')],
          [F.mono('计数'), '已练 / 正确 / 连对只在内存，刷新清零', 'callsign_copy.rs · RwSignal', F.badge('不落盘')],
          [F.mono('速查'), '26 字母 + 10 数字，编译期常量', 'crates/core/src/phonetic.rs · read_char', F.badge('静态数据')],
          [F.mono('页尾'), '自测 0 · 相关 0 · 溯源 0', 'topic_quiz::TOPIC_TOPS · related::RELATED', F.badge('未登记')],
          ...contract.rows.filter((r) => r[0] !== '主要数据' && r[0] !== '空态策略').map((r) => [
            F.mono(r[0]), r[1], r[2], F.badge(r[3], r[3] === '已登记' ? 'accent' : ''),
          ]),
        ],
        { density: 'compact' },
      )}
      </div>
      ${F.note(contract.note)}
      ${F.note('设计板不写 URL、不读 storage、不发请求；音效失败只给文字回执。产品页同样不写存档。')}
    </div>
  `, { className: 's9-copy-contract', attrs: `${S9.attrI(8)}`, rawBody: true, tag: 'section', head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-copy-family-body">
      <div class="s9-copy-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(['维度', '内容'], [
        ['共享骨架', '页头 → 参数条 → 主操作台 + 侧栏 → 速查 → 页尾位置 → 状态 / 契约'],
        ['组件规范', 'F.panelHead · F.btn · F.field · F.input · F.tag · F.table · F.iconSvg'],
        ['差异清单', '本页 = 两种音源听抄 + 判定式核对；不查归属、不做竞赛交换、不写存档。'],
        ['覆盖路由', '/callsign-copy · 见 s9-console-page-coverage.md §6'],
      ], { density: 'compact' })}
      </div>
      ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
    </div>
  `, { className: 's9-copy-family', attrs: `${S9.attrI(9)}`, rawBody: true, tag: 'section', head: F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', 'toolTrain 族 · 训练与辅助') })}`;

  const head = `<div class="s9-copy-head" ${S9.attrI(1)}>
    <div class="s9-copy-head-main">
      <span class="s9-copy-kicker s9-mono">TRAIN / CALLSIGN COPY</span>
      <div class="s9-copy-title-row">
        <h2 class="s9-h s9-copy-title">呼号抄收训练</h2>
        <span class="s9-copy-count s9-mono">2 音源 · 5–40 WPM · ${sample.call.length} 字符样本</span>
      </div>
      <div class="s9-copy-sub-row">
        <p class="s9-copy-sub">听字母解释法或摩尔斯电码拼读，抄收呼号 · 判定式核对</p>
        <a class="s9-copy-jump" href="#copy-drill" data-act="copy-jump" data-target="copy-drill">进入抄收台 ${F.iconSvg('chevron', { className: 's9-ico-inline' })}</a>
      </div>
      <p class="s9-copy-scope">SCOPE 只练逐字符听抄：不查呼号归属、不做竞赛交换、不写本地存档；与 /morse 的 Koch / 竞赛模拟分工不同。</p>
    </div>
    <div class="s9-copy-head-side">
      <div class="s9-row">${F.tag('LOCAL · 内存态')}${F.tag('SIG · INDEX', { tone: 'blue' })}</div>
      ${F.note('随机呼号 · 浏览器语音 / Web Audio')}
    </div>
  </div>`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-copy-page">
    ${head}
    ${setup}
    <div class="s9-copy-grid">
      ${drill}
      <aside class="s9-copy-side" aria-label="本机计数与对照">${progress}${reveal}</aside>
    </div>
    ${reference}
    ${after}
    ${states}
    ${contractPanel}
    ${family}
  </div>`;
};
