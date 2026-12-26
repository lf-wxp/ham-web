/* S9 CONSOLE · s9/src/pages/pg_flashcards.js · 闪卡刷题（/flashcards）页面级板
   功能基线：题库 A/B/C · 整库洗牌 · 看题先想 · 揭晓答案与解析 · 会 / 不会自评 ·
   跳过 · 本轮计数与结算 · 再来一轮 · 加载态。
   数据源：public/questions/{A,B,C}.json · data::load_bank · 本机会话态；
   自评写 study-stats / question-stats / study-daily / mistake-book，跳过不写。
   板内题面为 A 类题库节选，计数与进度是示意样本，不写入本地存档。
   版面：页头 → 会话带 → 卡面 + 右栏 → 预览 / 数据契约。 */

S9.FLASHCARD_BANKS = {
  A: { total: 683 },
  B: { total: 1143 },
  C: { total: 1282 },
};

S9.FLASHCARD_SAMPLE = {
  bank: 'A',
  code: '2.1.2',
  cat: '波段规划与频段使用',
  no: 'Q 12',
  type: '单选',
  stem: '144MHz 业余频段中留给卫星业余业务，话音及其他通信方式不应占用的频段为：',
  options: [
    ['A', '145.8MHz 至 146MHz', true],
    ['B', '144.8MHz 至 145MHz', false],
    ['C', '144.2MHz 至 144.5MHz', false],
    ['D', '145.4MHz 至 144.6MHz', false],
  ],
  answer: 'A',
  explain: '选 A。144MHz 业余频段中 145.8–146MHz 留给卫星业余业务，本地通联与话音通信都不应占用，这与「144MHz 本地联络应避免占用高端」的要求是一致的。B、C 的频段属于常规的本地通联或中继区域；D 的 145.4–144.6MHz 区间上下限颠倒，本身就不成立。记忆锚点：145.8MHz 以上让给卫星，本地通联用中段。',
};

S9.B.pg_flashcards = () => {
  const contract = S9.routeDataContract('/flashcards', 'examPractice');
  const s = S9.state;
  const q = S9.FLASHCARD_SAMPLE;
  const bank = S9.FLASHCARD_BANKS[s.flashBank] ? s.flashBank : 'A';
  const total = S9.FLASHCARD_BANKS[bank].total;
  const phase = s.flashPhase;
  const finished = phase === 'finished';
  const index = Math.min(Math.max(s.flashIndex, 1), total);
  const processed = finished ? total : Math.max(0, Math.min(index - 1, total));
  const remaining = finished ? 0 : Math.max(0, total - index);
  const rate = finished ? 1 : total ? Math.min(1, index / total) : 0;
  // 分段条只表示本轮已处理（会 / 不会 / 跳过）的相对构成，分母取三计数之和，不是题库总量。
  const done = s.flashKnown + s.flashUnknown + s.flashSkipped;
  const share = (n) => (done ? Math.round(n * 1000 / done) / 10 : 0);
  const phaseLabel = {
    front: '待揭晓 · FRONT',
    back: '已揭晓 · REVEALED',
    finished: '本轮完成 · DONE',
    loading: '加载中 · LOADING',
    empty: '无可用题目 · EMPTY',
  }[phase] || '待揭晓 · FRONT';
  const phaseTone = { back: 'blue', finished: 'green', empty: 'gold' }[phase] || '';
  const face = phase === 'back' ? 'back' : 'front';

  const bankChips = Object.keys(S9.FLASHCARD_BANKS).map((b) => F.chip(`${b} 类`, {
    sm: true,
    act: 'flash-bank',
    data: { b },
    on: bank === b,
    extra: `aria-pressed="${bank === b}"`,
  })).join('');

  const head = `
    <div class="s9-flash-head" ${S9.attrI(1)}>
      <div class="s9-flash-head-main">
        ${F.label('PRACTICE / FLASHCARDS')}
        <h2 class="s9-h s9-flash-title">闪卡刷题</h2>
        <div class="s9-note s9-flash-sub">快速过题 · 自评掌握 · 「不会」自动加入错题本</div>
        <div class="s9-flash-scope">
          ${F.label('题库')}
          ${bankChips}
          <span class="s9-flash-scope-note">切换题库会重新洗牌，本轮计数清零</span>
        </div>
      </div>
      <div class="s9-flash-head-side">
        ${F.tag('LOCAL SAVE')}
        ${F.tag('不写 URL')}
        ${F.tag('SIG · PRACTICE', { tone: 'blue' })}
      </div>
    </div>`;

  const session = `
    <div class="s9-flash-session" data-contract="flash-session" ${S9.attrI(2)}>
      <div class="s9-flash-session-main">
        <span class="s9-label">本轮进度 / CARD</span>
        <div class="s9-flash-session-count">
          <b class="s9-mono">第 ${index} / ${total} 题</b>
          <span class="s9-flash-session-note">${bank} 类 · 洗牌后整库过题</span>
        </div>
      </div>
      <div class="s9-flash-tape" role="progressbar" aria-label="本轮进度"
        aria-valuemin="1" aria-valuemax="${total}" aria-valuenow="${index}"
        style="--flash-fill: ${rate.toFixed(4)}">
        <span class="s9-flash-tape-fill" aria-hidden="true"></span>
        <span class="s9-flash-tape-head" aria-hidden="true"></span>
      </div>
      <div class="s9-flash-session-counts" aria-label="本轮自评计数">
        <span class="s9-flash-count s9-flash-count--known">会 <b>${s.flashKnown}</b></span><span class="s9-flash-count-sep"> · </span><span class="s9-flash-count s9-flash-count--unknown">不会 <b>${s.flashUnknown}</b></span><span class="s9-flash-count-sep"> · </span><span class="s9-flash-count s9-flash-count--skip">跳过 <b>${s.flashSkipped}</b></span>
      </div>
      <div class="s9-flash-session-state">${F.tag(phaseLabel, { tone: phaseTone })}</div>
    </div>`;

  const cardHead = `
    <div class="s9-flash-card-head">
      <div class="s9-flash-card-lead">
        <span class="s9-mono">CARD ${String(index).padStart(3, '0')} / ${total}</span>
        <span class="s9-flash-card-sep" aria-hidden="true">·</span>
        <span class="s9-flash-card-cat">${q.code} ${q.cat} / ${q.no}</span>
      </div>
      <div class="s9-flash-card-meta">
        ${F.tag(`样本题 · ${q.bank} 类 · ${q.type}`)}
        <span class="s9-flash-face-tag">${F.tag(face === 'back' ? '答案已揭晓' : '答案未揭晓', { tone: face === 'back' ? 'blue' : '' })}</span>
      </div>
    </div>`;

  const think = `
    <div class="s9-flash-think">
      <span class="s9-flash-think-mark">THINK FIRST</span>
      <span class="s9-flash-think-copy">先在心里过一遍答案，再揭晓核对；揭晓后自评「会 / 不会」。</span>
      <span class="s9-flash-think-gesture">右划揭晓 · 左划跳过</span>
    </div>`;

  const optionRow = ([key, text, right]) => `<div class="s9-option s9-flash-opt" role="listitem"${right ? ' data-state="right"' : ''}>
    <span class="s9-option-key">${key}</span>
    <span>${text}</span>
    ${right ? `<span class="s9-flash-opt-mark">${F.iconSvg('check', { className: 's9-ico-inline' })} 正确答案</span>` : ''}
  </div>`;

  const answer = `
    <div class="s9-flash-answer" id="flash-answer" tabindex="-1">
      <div class="s9-flash-answer-head">
        ${F.label('ANSWER / 正确答案')}
        <span class="s9-flash-answer-value">${q.answer}</span>
      </div>
      <div class="s9-flash-opts" role="list" aria-label="选项与正确答案">${q.options.map(optionRow).join('')}</div>
      <div class="s9-flash-answer-line">正确答案：<b>${q.answer}</b> · 其余选项为干扰项</div>
      <div class="s9-flash-explain">
        <button type="button" class="s9-flash-explain-btn" data-act="flash-explain"
          aria-expanded="${s.flashOpenExplain ? 'true' : 'false'}" aria-controls="flash-explain-body">
          ${F.iconSvg('chevronRight', { className: 's9-ico-inline' })} 答案解析
        </button>
        <div class="s9-flash-explain-body" id="flash-explain-body"${s.flashOpenExplain ? '' : ' hidden'}>${q.explain}</div>
      </div>
    </div>`;

  const actions = face === 'back'
    ? `<div class="s9-flash-actions">
        ${F.btn(`会 ${F.iconSvg('check', { className: 's9-ico-inline' })}`, { act: 'flash-known', variant: 'accent', noArrow: true, extra: 'aria-label="会 ✓"' })}
        ${F.btn(`不会 ${F.iconSvg('close', { className: 's9-ico-inline' })}`, { act: 'flash-unknown', variant: 'danger', noArrow: true, extra: 'aria-label="不会 ✗"' })}
        <span class="s9-flash-actions-note">会 → 计入统计；不会 → 加入错题本</span>
      </div>`
    : `<div class="s9-flash-actions">
        ${F.btn('显示答案', { act: 'flash-reveal', variant: 'accent' })}
        ${F.btn('跳过', { act: 'flash-skip', variant: 'outline', noArrow: true })}
        <span class="s9-flash-actions-note">右划揭晓 · 左划跳过；跳过不计分</span>
      </div>`;

  const stage = `
    ${F.panel('', '', `
      ${cardHead}
      <div class="s9-flash-card-body">
        <p class="s9-question s9-flash-stem" id="flash-stem">${q.stem}</p>
        ${face === 'back' ? answer : think}
        ${actions}
      </div>
    `, { className: 's9-flash-card', flush: true, attrs: `data-face="${face}" ${S9.attrI(3)}
      aria-labelledby="flash-stem"`, tag: 'article' })}`;

  const deck = `
    ${F.panel('', '', `
        <div class="s9-flash-deck-grid">
          ${F.tile('题库', `${bank} 类`, 'A / B / C')}
          ${F.tile('题量', `${total}`, '整库')}
          ${F.tile('顺序', '洗牌', '每轮重排')}
          ${F.tile('本轮', '不落盘', '刷新重来')}
        </div>
        ${F.note('切换题库会重新洗牌；本轮计数与进度都不写存储。')}
      `, { className: 's9-flash-deck', attrs: `data-contract="flash-deck" ${S9.attrI(4)}`, bodyClassName: 's9-flash-deck-body', tag: 'section', head: F.panelHead('卡组 / DECK', `${bank} 类 · 洗牌整库`) })}`;

  const left = `<div class="s9-flash-stage">${stage}${deck}</div>`;

  const trio = (known, unknown, skipped) => `
    <div class="s9-flash-trio">
      <div class="s9-flash-trio-item" data-tone="known"><span class="s9-label">会</span><b>${known}</b><span>计入统计</span></div>
      <div class="s9-flash-trio-item" data-tone="unknown"><span class="s9-label">不会</span><b>${unknown}</b><span>加入错题本</span></div>
      <div class="s9-flash-trio-item" data-tone="skip"><span class="s9-label">跳过</span><b>${skipped}</b><span>不计分</span></div>
    </div>`;

  const split = (known, unknown, skipped) => `
    <div class="s9-flash-split" role="img" aria-label="会 ${known}、不会 ${unknown}、跳过 ${skipped}">
      <i data-tone="known" style="--w: ${share(known)}%"></i>
      <i data-tone="unknown" style="--w: ${share(unknown)}%"></i>
      <i data-tone="skip" style="--w: ${share(skipped)}%"></i>
    </div>`;

  const rulesPanel = (attrs = '') => `${F.panel('', '', `
      <div class="s9-flash-rule">
        <span class="s9-flash-rule-mark" data-tone="known" aria-hidden="true">${F.iconSvg('check', { className: 's9-ico-inline' })}</span>
        <div><b>会</b><p>计入统计；这题若在错题本里，连胜推进，达到目标即移出。</p></div>
      </div>
      <div class="s9-flash-rule">
        <span class="s9-flash-rule-mark" data-tone="unknown" aria-hidden="true">${F.iconSvg('close', { className: 's9-ico-inline' })}</span>
        <div><b>不会</b><p>加入错题本，并计为答错；下次复习从这道题开始。</p></div>
      </div>
      <div class="s9-flash-rule">
        <span class="s9-flash-rule-mark" data-tone="skip" aria-hidden="true">${F.iconSvg('arrow', { className: 's9-ico-inline' })}</span>
        <div><b>跳过</b><p>只计本轮跳过，不写入统计与错题本。</p></div>
      </div>
      ${F.note('会 / 不会都会写入本机学习统计（含本题耗时）。')}
    `, { attrs: `${attrs ? ` ${attrs}` : ''}`, bodyClassName: 's9-flash-rules', head: F.panelHead('自评口径 / RULES', '两态自评 · 跳过不计') })}`;

  const rail = `
    <aside class="s9-flash-rail">
      ${F.panel('', '', `
          ${trio(s.flashKnown, s.flashUnknown, s.flashSkipped)}
          ${split(s.flashKnown, s.flashUnknown, s.flashSkipped)}
          <div class="s9-flash-rail-line"><span>已过</span><b>${processed} 题</b></div>
          <div class="s9-flash-rail-line"><span>剩余</span><b>${remaining} 题</b></div>
          ${F.note('示意样本 · 非业务读数；本轮计数只在内存，刷新后重新洗牌')}
        `, { attrs: `${S9.attrI(6)}`, bodyClassName: 's9-flash-rail-body', head: F.panelHead('本轮读数 / SESSION', `${bank} 类 · 洗牌`) })}
      ${rulesPanel(S9.attrI(7))}
    </aside>`;

  const frontBody = `${head}${session}<div class="s9-flash-grid">${left}${rail}</div>`;

  const finish = `
    ${F.panel('', '', `
        <div class="s9-flash-finish-top">
          <div class="s9-flash-finish-total-line">
            <span class="s9-label">共</span>
            <b class="s9-flash-finish-total">${total}</b>
            <span class="s9-label">题</span>
          </div>
          ${F.tag('LOCAL SAVE')}
        </div>
        ${trio(s.flashKnown, s.flashUnknown, s.flashSkipped)}
        ${split(s.flashKnown, s.flashUnknown, s.flashSkipped)}
        <p class="s9-flash-finish-counts">共 ${total} 题 · 会 ${s.flashKnown} · 不会 ${s.flashUnknown} · 跳过 ${s.flashSkipped}</p>
        <div class="s9-flash-actions">
          ${F.btn('再来一轮', { act: 'flash-retry', variant: 'accent' })}
          <span class="s9-flash-actions-note">同一题库重新洗牌，本轮计数从 0 开始</span>
        </div>
      `, { className: 's9-flash-finish', attrs: `data-face="finished" ${S9.attrI(3)}`, bodyClassName: 's9-flash-finish-body', tag: 'section', head: F.panelHead('本轮完成 / ROUND COMPLETE', `${bank} 类 · 洗牌整库`) })}`;

  const finishedBody = `${head}${session}<div class="s9-flash-grid">${finish}${rail}</div>`;

  const loading = `
    <div class="s9-flash-grid" ${S9.attrI(3)}>
      ${F.panel('', '', `
        <div class="s9-flash-card-head">
          <div class="s9-flash-card-lead">
            <span class="s9-mono">CARD — / —</span>
            <span class="s9-flash-card-cat">${bank} 类 · 等待题库</span>
          </div>
          <div class="s9-flash-card-meta">${F.tag(`${bank} 类`)}${F.tag('LOADING')}</div>
        </div>
        <div class="s9-flash-card-body">
          <div class="s9-flash-loading" role="status" aria-live="polite">
            ${F.skeleton('100%')}
            ${F.skeleton('82%')}
            ${F.skeleton('64%')}
            ${F.note('正在加载题目…')}
          </div>
        </div>
      `, { className: 's9-flash-card', flush: true, attrs: `data-face="front" aria-busy="true"`, tag: 'section' })}
      <aside class="s9-flash-rail">${rulesPanel()}</aside>
    </div>`;

  const empty = `
    <div class="s9-flash-grid" ${S9.attrI(3)}>
      ${F.panel('', '', `
        <div class="s9-flash-card-head">
          <div class="s9-flash-card-lead">
            <span class="s9-mono">CARD 000 / 0</span>
            <span class="s9-flash-card-cat">${bank} 类 · 题库为空</span>
          </div>
          <div class="s9-flash-card-meta">${F.tag(`${bank} 类`)}${F.tag('NO QUESTIONS')}</div>
        </div>
        <div class="s9-flash-card-body">
          <div class="s9-flash-empty" role="status">
            <span class="s9-flash-empty-mark" aria-hidden="true">${F.iconSvg('info')}</span>
            <b>这个题库暂时没有可用题目</b>
            <p class="s9-note">换一个题库，或稍后重新加载；本页不预置题目。</p>
          </div>
        </div>
      `, { className: 's9-flash-card', flush: true, attrs: `data-face="front"`, tag: 'section' })}
      <aside class="s9-flash-rail">${rulesPanel()}</aside>
    </div>`;

  let body = frontBody;
  if (phase === 'back') body = frontBody;
  else if (phase === 'finished') body = finishedBody;
  else if (phase === 'loading') body = `${head}${loading}`;
  else if (phase === 'empty') body = `${head}${empty}`;

  const states = `
    ${F.panel('', '', `
        <div class="s9-row">
          ${[
            ['front', '正面'],
            ['back', '已揭晓'],
            ['finished', '本轮完成'],
            ['loading', '加载'],
            ['empty', '空题库'],
          ].map(([id, label]) => F.chip(label, {
            sm: true,
            act: 'flash-phase',
            data: { phase: id },
            on: phase === id,
            extra: `aria-pressed="${phase === id}"`,
          })).join('')}
        </div>
        ${F.note('切换只改设计板预览；真实页面打开即第一张卡，没有开始页、暂停或续答。')}
      `, { className: 's9-flash-states', attrs: `${S9.attrI(9)}`, bodyClassName: '', head: F.panelHead('板内预览 / PREVIEW', 'front · back · finished · loading · empty') })}`;

  const contractPanel = `
    ${F.panel('', '', `
        ${F.table(['契约项', '内容', '来源 / 判定', '状态'], contract.rows.map((r) => [
          F.mono(r[0]), r[1], r[2], F.badge(r[3], r[3] === '已登记' ? 'accent' : ''),
        ]), { density: 'compact' })}
        ${F.note(contract.note)}
        ${F.note('示意样本 · 非业务读数；题面来自 A 类题库节选，计数与进度为板内示例，不写入本地存档。')}
      `, { className: 's9-flash-contract', attrs: `${S9.attrI(10)}`, bodyClassName: '', head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  return `
  ${F.frame()}
  <div class="s9-page s9-flash-page">
    ${body}
    ${states}
    ${contractPanel}
  </div>`;
};
