/* S9 CONSOLE · s9/src/pages/pg_phonetic.js · 字母解释法（/phonetic）页面级板
   功能基线：crates/app/src/pages/phonetic/（26 条字母 / 代表单词 / 读音；点击朗读；
   听辨 4 选 1，朗读代表单词，判分、正确 / 错误计数、下一题）+ 路由外壳追加的
   「自测 3 题」「相关主题」。
   版面：页头 → 用法条 → A–M / N–Z 连续拼读册 + 吸顶听辨台 → 页尾位置
        → 状态矩阵 / 数据契约 / 族级参考。

   数据是 crates/core/src/phonetic.rs::PHONETIC 的内容快照（26 条，编译期常量）；
   计数由数组长度派生。设计板不读题库、不写 URL / 存储、不发请求；板内首轮固定为
   B / Bravo 的样本，点「下一题」只复位，不伪造随机；产品随机抽题。
   真实口径、两处文案 / 行为边界与差异见 docs/design/modern/s9-phonetic-page-redesign.md。 */

/* [字母, 代表单词, 读音] · crates/core/src/phonetic.rs · PHONETIC（顺序 A–Z） */
S9.PHONETIC_ALPHABET = [
  ['A', 'Alfa', 'AL FAH'],
  ['B', 'Bravo', 'BRAH VOH'],
  ['C', 'Charlie', 'CHAR LEE'],
  ['D', 'Delta', 'DELL TAH'],
  ['E', 'Echo', 'ECK OH'],
  ['F', 'Foxtrot', 'FOKS TROT'],
  ['G', 'Golf', 'GOLF'],
  ['H', 'Hotel', 'HOH TELL'],
  ['I', 'India', 'IN DEE AH'],
  ['J', 'Juliett', 'JEW LEE ETT'],
  ['K', 'Kilo', 'KEY LOH'],
  ['L', 'Lima', 'LEE MAH'],
  ['M', 'Mike', 'MIKE'],
  ['N', 'November', 'NO VEM BER'],
  ['O', 'Oscar', 'OSS CAH'],
  ['P', 'Papa', 'PAH PAH'],
  ['Q', 'Quebec', 'KEH BECK'],
  ['R', 'Romeo', 'ROW ME OH'],
  ['S', 'Sierra', 'SEE AIR RAH'],
  ['T', 'Tango', 'TANG GO'],
  ['U', 'Uniform', 'YOU NEE FORM'],
  ['V', 'Victor', 'VIK TAH'],
  ['W', 'Whiskey', 'WISS KEY'],
  ['X', 'X-ray', 'ECKS RAY'],
  ['Y', 'Yankee', 'YANG KEY'],
  ['Z', 'Zulu', 'ZOO LOO'],
];

/* 读音按音节分段显示：AL FAH → AL · FAH。数据本身不标重音，页面也不声称大写即重读。 */
S9.phonPron = (pron) => pron.split(' ').join(' · ');

S9.B.pg_phonetic = () => {
  const pad = (n) => String(n).padStart(2, '0');
  const entries = S9.PHONETIC_ALPHABET;
  const total = entries.length;
  const contract = S9.routeDataContract('/phonetic', 'reference');

  // 板内固定样本：答案 B / Bravo，四个选项与产品一致（正确项在第二格）。
  const sample = {
    answer: 'B',
    word: 'Bravo',
    options: ['K', 'B', 'Q', 'R'],
  };

  const row = (entry, i) => {
    const [letter, word, pron] = entry;
    return `<li class="s9-phon-row-item">
      <button type="button" class="s9-phon-row" data-act="phon-play" data-word="${escText(word)}" aria-label="字母 ${escText(letter)}，代表单词 ${escText(word)}，读音 ${escText(pron)}；按下朗读 ${escText(word)}">
        <span class="s9-phon-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
        <span class="s9-phon-letter" aria-hidden="true">${escText(letter)}</span>
        <span class="s9-phon-word">${escText(word)}</span>
        <span class="s9-phon-pron s9-mono" aria-hidden="true">${escText(S9.phonPron(pron))}</span>
        <span class="s9-phon-play" aria-hidden="true">${F.iconSvg('volume', { className: 's9-ico-inline' })}</span>
      </button>
    </li>`;
  };

  const column = (from, to, range, start) => `<div class="s9-phon-col">
    <div class="s9-phon-col-head">
      <span class="s9-phon-col-range s9-mono">${range}</span>
      <span class="s9-phon-col-count">${to - from + 1} 个</span>
    </div>
    <ol class="s9-phon-rows" aria-label="${range} 拼读词">
      ${entries.slice(from, to + 1).map((e, i) => row(e, start + i)).join('')}
    </ol>
  </div>`;

  const manual = `${F.panel('', '', `
    <div class="s9-phon-manual-body">
      ${column(0, 12, 'A – M', 0)}
      ${column(13, 25, 'N – Z', 13)}
    </div>
  `, { className: 's9-phon-manual', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('字母表 / ALPHABET', `${total} 个拼读词 · 点击任意行朗读`) })}`;

  const usage = `${F.panel('', '', `
    <div class="s9-phon-usage-body">
      <div class="s9-phon-usage-main">
        <span class="s9-phon-usage-label s9-mono">用法 / HOW TO SPELL</span>
        <p>用固定单词代表每个字母，话音通联拼读呼号时使用，避免近音字母（如 B、D、E、P、T）听错。</p>
      </div>
      <div class="s9-phon-usage-example">
        <span class="s9-phon-usage-kicker s9-mono">CALLSIGN / 示例</span>
        <div class="s9-phon-usage-line">
          <span class="s9-phon-callsign s9-mono">BG4XXX</span>
          <span class="s9-phon-arrow" aria-hidden="true">→</span>
          <span class="s9-phon-spelled">Bravo Golf Four X-ray X-ray X-ray</span>
        </div>
      </div>
    </div>
    <div class="s9-phon-usage-foot">${F.note('读音按音节分段（AL · FAH）；数字仍直接读数字，本页只收 A–Z。点击字母行即可朗读。')}</div>
  `, { className: 's9-phon-usage', rawBody: true, attrs: `${S9.attrI(2)}` })}`;

  const key = (letter) => F.btn(
    `<span class="s9-phon-key-letter s9-mono">${escText(letter)}</span>`,
    {
      block: true,
      noArrow: true,
      act: 'phon-answer',
      data: { key: letter },
      className: 's9-phon-key',
      extra: `data-state="" aria-label="选择字母 ${escText(letter)}"`,
    },
  );

  const listen = `${F.panel('', '', `
    <div class="s9-phon-listen-body" data-phon-drill data-phon-target="${sample.answer}" data-phon-word="${sample.word}" data-phon-answered="0" data-phon-plays="0">
      <div class="s9-phon-listen-main">
        <div class="s9-phon-status" data-phon-status data-tone="idle">
          <span class="s9-phon-status-lamp" aria-hidden="true"></span>
          <span class="s9-phon-status-label s9-label">状态</span>
          <b data-phon-status-text>待播放</b>
          <span class="s9-phon-status-note" data-phon-status-note>点击下方播放一个拼读词</span>
        </div>
        ${F.btn(
          `${F.iconSvg('volume', { className: 's9-phon-audio-icon' })}<span class="s9-phon-audio-label" data-phon-audio-label>播放拼读单词</span><span class="s9-phon-audio-sub">点击后从 4 个字母中选出它代表的字母</span>`,
          {
            variant: 'outline',
            block: true,
            noArrow: true,
            act: 'phon-play',
            data: { word: sample.word },
            className: 's9-phon-audio',
          },
        )}
        <div class="s9-phon-score">
          <span class="s9-phon-score-item" data-tone="right" data-zero="1"><i aria-hidden="true"></i>正确 <b class="s9-mono" data-phon-right>0</b></span>
          <span class="s9-phon-score-item" data-tone="wrong" data-zero="1"><i aria-hidden="true"></i>错误 <b class="s9-mono" data-phon-wrong>0</b></span>
          <span class="s9-phon-score-note">本轮只在内存 · 刷新清零</span>
        </div>
      </div>
      <div class="s9-phon-listen-answer">
        <div class="s9-phon-options" role="group" aria-label="选择字母">
          ${sample.options.map(key).join('')}
        </div>
        <div class="s9-phon-feedback" data-phon-feedback data-tone="idle" role="status" aria-live="polite">
          <span class="s9-phon-verdict" data-phon-verdict>—</span>
          <span class="s9-phon-answer" data-phon-answer-text>听不清可以重播；选择后立即判分。</span>
          <span class="s9-phon-next-wrap">${F.btn('下一题', { variant: 'ghost', act: 'phon-next', noArrow: true })}</span>
        </div>
        <p class="s9-phon-listen-note">朗读依赖浏览器语音合成；无语音包时只有文字回执。</p>
      </div>
    </div>
  `, { className: 's9-phon-listen', attrs: `id="phon-listen" tabindex="-1" ${S9.attrI(4)}`, bodyClassName: '', head: F.panelHead('听辨台 / LISTEN', `${total} 个词 · 4 选 1`) })}`;

  const after = `${F.panel('', '', `
    <div class="s9-phon-after-body">
      <div class="s9-phon-after-cell">
        <span class="s9-phon-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /phonetic → 用语 从 A 类题库抽 3 题；即时判分 / 换一组。本板不改。</p>
      </div>
      <div class="s9-phon-after-cell">
        <span class="s9-phon-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <p class="s9-note">简语 / 莫尔斯电码 / CW 操作；跳转后离开本页。本板不改。</p>
      </div>
    </div>
    <div class="s9-phon-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置。')}</div>
  `, { className: 's9-phon-after', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  const stateKey = (letter, state = '') => `<span class="s9-phon-state-key"${state ? ` data-state="${state}"` : ''}>${letter}</span>`;

  const stateCard = (tone, label, title, status, keys, verdict, note) => `<div class="s9-phon-state" data-tone="${tone}">
    ${F.tag(label, { tone: tone === 'right' ? 'green' : tone === 'wrong' ? 'red' : tone === 'played' ? 'blue' : '' })}
    <h3>${title}</h3>
    <div class="s9-phon-state-status"><i aria-hidden="true"></i>${status}</div>
    <div class="s9-phon-state-keys" aria-hidden="true">${keys.join('')}</div>
    <div class="s9-phon-state-verdict" data-tone="${tone}">${verdict}</div>
    <p class="s9-phon-state-note">${note}</p>
  </div>`;

  const states = `${F.panel('', '', `
    <div class="s9-phon-states">
      ${stateCard('idle', '待播放', '等待播放', '未播放', [
        stateKey('K'), stateKey('B'), stateKey('Q'), stateKey('R'),
      ], '—', '四枚字母键等权；先听，再选。')}
      ${stateCard('played', '已播放', '已播放 · 等待选择', '第 1 次播放', [
        stateKey('K'), stateKey('B'), stateKey('Q'), stateKey('R'),
      ], '播放回执', '播放键可重复触发；状态只说明「已播放」，不代表答对。')}
      ${stateCard('right', '答对', '回答正确', '正确 +1', [
        stateKey('K', 'muted'), stateKey('B', 'right'), stateKey('Q', 'muted'), stateKey('R', 'muted'),
      ], 'Bravo 代表 B', '正确键标绿；判定带写出「单词 → 字母」，计数 +1。')}
      ${stateCard('wrong', '答错', '回答错误', '错误 +1', [
        stateKey('K', 'wrong'), stateKey('B', 'right'), stateKey('Q', 'muted'), stateKey('R', 'muted'),
      ], '你的选择 K · 正确答案 B · Bravo', '选中键标红、正确键标绿；其余退为次要色。')}
    </div>
    <div class="s9-phon-states-foot">${F.note('状态矩阵是设计板示意；产品只维护答案 / 选项 / 已选 / 正确 / 错误，刷新或换页清零。浏览器无语音包时朗读无声音，板内仍只显示文字回执，不伪造播放成功。')}</div>
  `, { className: 's9-phon-states-panel', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('状态矩阵 / STATES', '待播放 · 已播放 · 答对 · 答错') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-phon-contract-body">
      <div class="s9-phon-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('字母表'), '26 条：字母 / 代表单词 / 读音提示', 'crates/core/src/phonetic.rs · PHONETIC', F.badge('静态数据', 'accent')],
          [F.mono('听辨题'), '随机抽 1 个字母作答案，再取 3 个不同干扰字母，4 项洗牌', 'phonetic_listen.rs · shuffle_in_place', F.badge('本地随机')],
          [F.mono('朗读'), '代表单词经 Web Speech API 以 en-US 朗读', 'speech.rs · speak_en', F.badge('浏览器能力')],
          [F.mono('计数器'), '正确 / 错误只在内存；刷新或换页清零', 'phonetic_listen.rs · RwSignal', F.badge('不落盘')],
          [F.mono('空态策略'), '常量恒非空；本页没有加载 / 错误态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
          ...contract.rows
            .filter((r) => r[0] !== '主要数据' && r[0] !== '空态策略')
            .map((r) => [
              F.mono(r[0]),
              r[1],
              r[2],
              F.badge(r[3], r[3] === '已登记' ? 'accent' : ''),
            ]),
        ],
        { density: 'compact' },
      )}
      </div>
      ${F.note(contract.note)}
      ${F.note('现行 phonetic_listen.rs 的 play() 朗读的是字母本身（answer），与本页文案「播放单词」不一致；本设计按文案与学习目标朗读代表单词，落地前需产品确认修正。')}
      ${F.note('读音提示数据全部为大写字母（如 AL FAH），并不标记重读音节；新设计改为按音节展示（AL · FAH），不再声称「大写为重读」。')}
      ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。')}
    </div>
  `, { className: 's9-phon-contract', attrs: `${S9.attrI(7)}`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-phon-family-body">
      <div class="s9-phon-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(['维度', '内容'], [
        ['共享骨架', '页头 → 用法条 → 字母册 + 听辨台 → 页尾位置 → 状态 / 契约'],
        ['组件规范', 'F.panel · F.panelHead · F.btn · F.chip · F.tag · F.table · F.iconSvg'],
        ['差异清单', '本页 = 26 条静态拼读 + 4 选 1 听辨；无搜索 / 筛选 / 详情 / 存储 / 打印。'],
        ['覆盖路由', '/phonetic · 见 s9-console-page-coverage.md §6'],
      ], { density: 'compact' })}
      </div>
      ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
    </div>
  `, { className: 's9-phon-family', attrs: `${S9.attrI(8)}`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', 'reference 族 · 备考速查') })}`;

  const head = `<div class="s9-phon-head" ${S9.attrI(1)}>
    <div class="s9-phon-head-main">
      <span class="s9-phon-kicker s9-mono">REFERENCE / PHONETIC</span>
      <div class="s9-phon-title-row">
        <h2 class="s9-h s9-phon-title">字母解释法</h2>
        <span class="s9-phon-count s9-mono">${total} 个字母 · ${total} 个拼读词 · 听辨 4 选 1</span>
      </div>
      <div class="s9-phon-sub-row">
        <p class="s9-phon-sub">ITU 语音字母表 · 话音通联拼读呼号</p>
        <a class="s9-phon-jump" href="#phon-listen" data-act="phon-jump" data-target="phon-listen">听辨台 ${F.iconSvg('chevron', { className: 's9-ico-inline' })}</a>
      </div>
      <p class="s9-phon-scope">26 个字母各配一个固定单词；点击任意行朗读，听辨台用 4 选 1 验证。</p>
    </div>
    <div class="s9-phon-head-side">
      <div class="s9-row">${F.tag('STATIC · 编译期')}${F.tag('SIG · INDEX', { tone: 'blue' })}</div>
      ${F.note('ITU 字母表 · 26 条静态数据')}
    </div>
  </div>`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-phon-page">
    ${head}
    ${usage}
    <div class="s9-phon-grid">
      ${manual}
      <aside class="s9-phon-side" aria-label="听辨台">${listen}</aside>
    </div>
    ${after}
    ${states}
    ${contractPanel}
    ${family}
  </div>`;
};
