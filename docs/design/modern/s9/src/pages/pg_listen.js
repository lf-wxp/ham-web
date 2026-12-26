/* S9 CONSOLE · s9/src/pages/pg_listen.js · 听题模式（/listen）页面级板
   数据源：public/questions/{A,B,C}.json · 错题集 / 收藏集（print_sheet）·
   listen-settings（本机 localStorage，登录后随账号备份同步）· 浏览器语音合成。
   版面：页头 → 接收机（题源 / 播放读数 / 四段阶段轨 / 走带 / 行为注）
         → 题面 → 调谐 → 状态 → 数据契约。
   本板固定在「朗读解析」阶段，用于展示答案与解析的揭示时机；默认进入为「已暂停」。
   板内题面为题库节选，进度与阶段为示意样本，不是业务读数；
   真实口径与差异见 s9-listen-page-redesign.md。 */

S9.B.pg_listen = () => {
  const contract = S9.routeDataContract('/listen', 'examPractice');

  const sources = [
    { text: 'A 类', on: 1 },
    { text: 'B 类' },
    { text: 'C 类' },
    { text: '错题集' },
    { text: '收藏集' },
  ];

  // 四段阶段轨：顺序与 crates/core/src/listen.rs 的 Phase 一致；
  // 步骤名用短名词（题目 / 思考 / 答案 / 解析），完整阶段名只出现在状态行
  // —— 避免与 `listen.spec.ts` 的 getByText("公布答案") 撞成多个匹配。
  // 04 步由「朗读解析」开关决定是否进入，关闭时保留步骤并标 OFF。
  const phases = [
    { no: '01', name: '题目', meta: 'READ', state: 'done' },
    { no: '02', name: '思考', meta: 'THINK · 5 秒', state: 'done' },
    { no: '03', name: '答案', meta: 'ANSWER', state: 'done' },
    { no: '04', name: '解析', meta: 'EXPLAIN · 已开启', state: 'now' },
  ];

  const phaseStep = (step) => {
    const done = step.state === 'done';
    const now = step.state === 'now';
    const mark = done
      ? F.iconSvg('check', { className: 's9-listen-check' })
      : now
        ? '<span class="s9-listen-now-mark" aria-hidden="true"></span>'
        : '';
    const stateText = done ? '已完成' : now ? '进行中' : '待播放';
    return `<div class="s9-listen-step" data-state="${step.state}" role="listitem"${now ? ' aria-current="step"' : ''}>
      <span class="s9-listen-step-top">
        <span class="s9-listen-step-no s9-mono" aria-hidden="true">${step.no}</span>
        <span class="s9-listen-step-mark" aria-hidden="true">${mark}</span>
      </span>
      <span class="s9-listen-step-name">${step.name}</span>
      <span class="s9-listen-step-meta s9-mono">${step.meta}</span>
      <span class="s9-sr-only">${stateText}</span>
    </div>`;
  };

  // 选项只画「键位 + 正文 + 正确标记」：听题不要求作答，因此不出现可操作控件；
  // 正确项同时有 ✓ 与 sr-only 文本，颜色不是唯一通道。
  const option = (key, text, right) => `<div class="s9-listen-opt"${right ? ' data-right="1"' : ''}>
    <span class="s9-listen-opt-key s9-mono">${key}</span>
    <span class="s9-listen-opt-text">${text}</span>
    ${right
      ? `<span class="s9-listen-opt-check" aria-hidden="true">${F.iconSvg('check', { className: 's9-listen-check' })}</span><span class="s9-sr-only">正确答案</span>`
      : ''}
  </div>`;

  const options = [
    option('A', '《中华人民共和国无线电管理条例》', true),
    option('B', '《中华人民共和国无线电管理办法》', false),
    option('C', '国务院和中央军委', true),
    option('D', '工业和信息化部', false),
  ].join('');

  const sourceRow = `<div class="s9-listen-source" data-source="Source::ALL" data-contract="Source">
    <span class="s9-label">题源 / SOURCE</span>
    <div class="s9-listen-chips" role="group" aria-label="题目来源">${F.chips(sources, { act: 'chip', sm: true })}</div>
    <div class="s9-listen-shuffle">
      <span class="s9-label">随机顺序<span class="s9-listen-en"> / SHUFFLE</span></span>
      ${F.switchButton({ act: 'kit-switch', on: false, ariaLabel: '随机顺序' })}
      <span class="s9-listen-switch-state">关</span>
    </div>
  </div>`;

  const nowPlaying = `<div class="s9-listen-now">
    <span class="s9-label">NOW PLAYING / 正在播放</span>
    <div class="s9-listen-count" data-source="questions · index" data-contract="questions.len() / index + 1">第 <b class="s9-mono">12</b> <span class="s9-mono">/</span> <span class="s9-mono">35</span> 题</div>
    <div class="s9-listen-meta">
      <span>A 类</span><span aria-hidden="true">·</span><span>多选</span><span aria-hidden="true">·</span><span class="s9-mono">P 1.1.1</span><span>无线电管理法规体系</span>
    </div>
    <div class="s9-listen-progress" aria-hidden="true"><i style="width: 34%"></i></div>
    <div class="s9-listen-state" data-source="phase" data-contract="Option<Phase>" aria-live="polite">
      <span class="s9-listen-lamp" aria-hidden="true"></span>
      <span>朗读解析</span>
      <span class="s9-mono">EXPLAIN</span>
    </div>
  </div>`;

  const rail = `<div class="s9-listen-rail" data-source="phase · settings" data-contract="Phase / think_secs / explain" role="list" aria-label="播放阶段">${phases.map(phaseStep).join('')}</div>`;

  const transport = `<div class="s9-listen-transport">
    ${F.btn(`上一题`, { variant: 'outline', noArrow: true })}
    ${F.btn(`${F.iconSvg('volume', { className: 's9-ico-inline' })}暂停`, { variant: 'accent', noArrow: true, className: 's9-listen-play' })}
    ${F.btn(`下一题`, { variant: 'outline', noArrow: true })}
    <span class="s9-listen-save" data-source="listen-settings" data-contract="positions[source] / shuffle">${F.iconSvg('check', { className: 's9-listen-save-ico' })}位置已保存 · 顺序模式</span>
  </div>`;

  const behaviorNotes = `<div class="s9-listen-notes">
    <span>顺序模式记住位置；随机顺序不记。</span>
  </div>`;

  const receiver = `${F.panel('', '', `
    ${sourceRow}
    <div class="s9-listen-status">
      ${nowPlaying}
      ${rail}
    </div>
    ${transport}
    ${behaviorNotes}
  `, { className: 's9-listen-panel', attrs: `${S9.attrI(2)}`, flush: true, head: F.panelHead('接收机 / LISTEN RECEIVER', 'A 类 · 35 题 · 板内固定在「朗读解析」阶段') })}`;

  const question = `${F.panel('', '', `
      <div class="s9-listen-q-head">
        <span class="s9-listen-q-lead"><span class="s9-mono">P 1.1.1</span> 无线电管理法规体系 <span aria-hidden="true">/</span> <span class="s9-mono">Q 12</span></span>
        <span class="s9-listen-q-meta s9-mono">A 类 · 多选</span>
      </div>
      <p class="s9-listen-q-stem">我国专门针对无线电管理的行政法规及其制定机构是：</p>
      <div class="s9-listen-opts">${options}</div>
      <div class="s9-listen-answer">正确答案：<b class="s9-mono">A, C</b></div>
      <div class="s9-listen-explain">
        <span class="s9-label">解析 / EXPLAIN</span>
        <p>本题是「文件 + 制定机构」双问组合题：A 是条例名称，C 是制定机构；B 名称不规范，D 是执行机构。</p>
      </div>
    `, { tag: 'section', bodyClassName: 's9-listen-q', bodyAttrs: 'data-source="public/questions/A.json" data-contract="QuestionItem"', attrs: `${S9.attrI(3)} aria-label="当前题目"`, head: F.panelHead('题面 / CURRENT ITEM', '只读 · 不记作答 · 答案已公布') })}`;

  const tuning = F.panel('调谐 / TUNING', '改动即时保存 · 下一题生效', `
    <div class="s9-listen-tune" data-source="listen-settings" data-contract="Settings">
      <div class="s9-field">
        <label class="s9-field-label" for="listen-rate">语速 / SPEED</label>
        ${F.select({
          id: 'listen-rate',
          label: '语速',
          value: '1×',
          options: [
            { text: '0.8×' },
            { text: '1×', selected: true },
            { text: '1.2×' },
            { text: '1.5×' },
          ],
        })}
      </div>
      <div class="s9-field">
        <label class="s9-field-label" for="listen-think">思考时间 / THINK</label>
        ${F.select({
          id: 'listen-think',
          label: '思考时间',
          value: '5 秒',
          options: [
            { text: '3 秒' },
            { text: '5 秒', selected: true },
            { text: '8 秒' },
            { text: '12 秒' },
          ],
        })}
      </div>
      <div class="s9-listen-switch-field">
        <span class="s9-field-label">朗读解析 / EXPLAIN</span>
        <div class="s9-listen-switch-row">
          ${F.switchButton({ act: 'kit-switch', on: true, ariaLabel: '朗读解析' })}
          <span>开启</span>
        </div>
        <span class="s9-listen-help">仅当题目有解析时朗读；关闭时第 04 步显示 OFF。</span>
      </div>
    </div>
    <div class="s9-listen-notes s9-listen-notes--tune">
      <span>设置与播放位置自动保存；登录账号后随备份同步。</span>
      <span>暂停后再次开始，从本题开头重读。</span>
      <span>锁屏后部分手机会暂停朗读，建议保持屏幕常亮。</span>
    </div>
  `, { attrs: S9.attrI(4) });

  const states = F.panel('状态 / STATES', '默认进入已暂停 · 暂停后从本题开头重读', `
    ${F.table(['状态', '阶段轨', '题面', '主按钮', '说明'], [
        ['已暂停（初始）', '—', '答案隐藏', '开始听题', '位置已保存；再次开始从本题开头重读'],
        ['朗读题目', '01 进行中', '答案隐藏', '暂停', '题干与选项逐段朗读'],
        ['思考中', '02 进行中', '答案隐藏', '暂停', '静默 3 / 5 / 8 / 12 秒；页面不显示剩余秒数'],
        ['公布答案', '03 进行中', '正确答案显示；解析正文收起', '暂停', '选项行标出正确项；未作答不判对错'],
        ['朗读解析', '04 进行中', '答案 + 解析正文', '暂停', '仅当「朗读解析」开启且题目有解析'],
        ['语音不可用', '—', '题面仍可读', '开始听题（禁用）', '保留现有告警；不朗读、不自动跳题'],
        ['加载中', '—', '加载题目中…', '禁用', '首次进入或切换题源'],
        ['题源为空', '—', '这里还没有题目。', '禁用', '换一个题源；不补示例题'],
    ], { scrollClass: 's9-listen-states', ariaLabel: '听题状态', density: 'compact', monoFirstCol: false, monoCols: [1] })}
    ${F.note('阶段轨是播放状态，不是可拖动进度；暂停后不保留阶段位置。')}
  `, { attrs: S9.attrI(5) });

  const contractTable = `<div class="s9-listen-contract" tabindex="0" role="region" aria-label="数据契约表">
    ${F.table(['契约项', '内容', '来源 / 判定', '状态'], contract.rows.map((r) => [
      F.mono(r[0]),
      r[1],
      r[2],
      F.badge(r[3], r[3] === '已登记' ? 'accent' : ''),
    ]), { density: 'compact' })}
  </div>`;

  return `
  ${F.frame()}
  <div class="s9-page s9-listen-page">
    <div class="s9-listen-head" ${S9.attrI(1)}>
      <div class="s9-listen-head-main">
        <span class="s9-listen-kicker">EXAM / LISTEN RECEIVER</span>
        <h2 class="s9-h s9-listen-title">听题模式</h2>
        <p class="s9-listen-sub">自动朗读题干与选项，停顿思考后读出答案，适合通勤路上免手刷题。</p>
      </div>
      <div class="s9-listen-head-tags">
        ${F.tag('BROWSER SPEECH')}
        ${F.tag('SETTINGS SAVED')}
      </div>
    </div>

    ${receiver}
    ${question}
    ${tuning}
    ${states}

    ${F.panel('', '', `
        ${contractTable}
        ${F.note(contract.note)}
        ${F.note('示意样本 · 非业务读数；题面为 A 类题库节选，进度与阶段为板内固定演示。')}
      `, { attrs: `${S9.attrI(6)}`, bodyClassName: 's9-stack', head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}

    <div class="s9-listen-foot">
      ${F.note('语音由浏览器合成；页面只读题库与本地设置，不写作答、统计或错题本。')}
      ${F.tag('不记作答')}
      ${F.tag('不写统计')}
      ${F.tag('进度不可拖动')}
    </div>
  </div>`;
};
