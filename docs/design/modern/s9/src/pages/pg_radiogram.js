/* S9 CONSOLE · s9/src/pages/pg_radiogram.js · NTS Radiogram / ICS-213 报文（/radiogram）页面级板
   功能基线：crates/app/src/pages/radiogram.rs（KnowledgePage 的 6 个静态区块）
   + core::radiogram_knowledge::{RADIOGRAM_CONCEPTS, NTS_PREAMBLE_FIELDS, PRECEDENCE_TABLE,
     HX_TABLE, ICS213_FIELDS, RADIOGRAM_TIPS}；页面没有输入、判分、筛选、存储或请求。
   版面：页头 → 报文索引（吸顶）→ 两种格式 → NTS 报文结构（样板 + 检查）
        → 报头字段 → 优先级 → 处理指令 HX → ICS-213 字段
        → 版式与字段状态 / 数据契约 / 族级参考。
   6 条概念与 4 条要点不另起「核心概念 / 要点」卡：按内容归位到格式、结构、检查、优先级、
   HX、ICS-213 六块；逐条落点见 docs/design/modern/s9-radiogram-page-redesign.md §4.0。
   数据是 crates/core 的内容快照（编译期常量），计数由数组长度派生；样例报头 / 正文 / 地址 /
   签名只用于读法演示，不冒充业务读数。页面签名按 registry 的真实值显示（Tools），
   但本页没有生成器 / 输入 / Worker：生成与校验在 /tools#radiogram，本板只给跨页出口。 */

/* crates/core/src/radiogram_knowledge.rs · RADIOGRAM_CONCEPTS（6 条，顺序照录） */
S9.RG_CONCEPTS = [
  ['NTS Radiogram', 'ARRL 国家流量系统（NTS）的标准无线电报格式：固定报头（preamble）+ 收件人地址 + 正文 + 签名，正文前后各有一个 BT（语音里说 BREAK）分隔，靠「检查」（check）字段让收报站核对抄收是否漏字。'],
  ['报头 Preamble', '第一行：编号、优先级、处理指令（可选）、台站、检查、地点、时间（可选）、日期。除「检查」外，其余字段在转发过程中不得更改。'],
  ['检查 Check', '正文的词 / 组数：纯字母词、纯数字组、混合字母数字组、单独出现的标点各算 1。收报站抄收后点数对照，不同即说明有错。'],
  ['优先级 Precedence', '紧急 EMERGENCY / 优先 P / 福利 W / 常规 R 四档，决定报文在网络里的传递优先权；紧急在报头里必须拼写全称，不写缩写。'],
  ['处理指令 HX', '可选的投递方式指令（HXA–HXG），如电话投递、限时取消、回报收到时间等。'],
  ['ICS-213', 'FEMA 事件指挥系统（ICS）的通用消息表：九宫格式的字段表，供现场各指挥单元之间传递书面消息，与 NTS Radiogram 是两套并行的格式。'],
];

/* NTS 报头字段（字段 / 含义 / 是否必填），顺序即报头顺序 */
S9.RG_PREAMBLE = [
  ['编号', '由发信站分配，用于追踪', '必填'],
  ['优先级', 'EMERGENCY / P / W / R 四档', '必填'],
  ['处理指令', 'HXA–HXG，投递方式指令', '可选'],
  ['台站', '发信站的呼号', '必填'],
  ['检查', '正文的词 / 组数', '必填（自动计算）'],
  ['地点', '发信城市 + 州（两字母）', '必填'],
  ['时间', '发信时间（4 位数字）', '可选'],
  ['日期', '发信日期（如 JAN 15）', '必填'],
];

/* 报头槽位的英文短标签：只用于样板排版，不是 core 字段 */
S9.RG_PREAMBLE_EN = ['NUMBER', 'PRECEDENCE', 'HX', 'STATION', 'CHECK', 'PLACE', 'TIME', 'DATE'];

/* 样板值：与字段顺序一一对应；可选字段留空用 —，正文 7 组由 S9.RG_GROUPS 数出 */
S9.RG_SAMPLE = {
  values: ['12', 'R', '—', 'W1AW', '7', 'NEWINGTON CT', '—', 'JAN 15'],
  address: ['JOHN SMITH', '123 MAIN ST'],
  signature: 'ARRL HEADQUARTERS',
};

/* 正文分组：每个「组」一行；kind 只用于解释检查怎么数，不是 core 字段 */
S9.RG_GROUPS = [
  ['HAVE', '词'],
  ['FUN', '词'],
  ['AT', '词'],
  ['THE', '词'],
  ['MEETING', '词'],
  ['X', '标点'],
  ['73', '数字组'],
];

/* crates/core/src/radiogram_knowledge.rs · PRECEDENCE_TABLE（4 条，顺序照录） */
S9.RG_PRECEDENCE = [
  ['E', '紧急 EMERGENCY', '涉及生命财产即时危险，其他流量一律让路。报头里写全称 EMERGENCY，不写 E。', 'red'],
  ['P', '优先 PRIORITY', '重要但有时间限制，先于福利与常规。', 'gold'],
  ['W', '福利 WELFARE', '灾难期间关于个人健康 / 安全的查询或报告。', 'blue'],
  ['R', '常规 ROUTINE', '日常消息，最低优先权。', 'muted'],
];

/* crates/core/src/radiogram_knowledge.rs · HX_TABLE（7 条，顺序照录） */
S9.RG_HX = [
  ['HXA', '授权在指定英里数内用电话投递。'],
  ['HXB', '指定小时数内未送达则取消。'],
  ['HXC', '回报收到日期与时间。'],
  ['HXD', '回报经手转发站的身份。'],
  ['HXE', '送达站向收件人索取回复并回传。'],
  ['HXF', '保留到指定日期再投递。'],
  ['HXG', '邮件或电话投递。'],
];

/* crates/core/src/radiogram_knowledge.rs · ICS213_FIELDS（8 条，顺序照录）
   en 只用于表单标签；span / tall 只决定版面。 */
S9.RG_ICS = [
  ['事件名称', '本次事件 / 演练的名称（可选）。', 'INCIDENT NAME', 2, 0, 1],
  ['收件人 To', '收件人姓名与职位。', 'TO', 1, 0, 0],
  ['发件人 From', '发件人姓名与职位。', 'FROM', 1, 0, 0],
  ['主题 Subject', '一句话概括消息内容。', 'SUBJECT', 2, 0, 0],
  ['日期 / 时间', '填发日期与时间。', 'DATE / TIME', 2, 0, 0],
  ['消息 Message', '正文，简明扼要。', 'MESSAGE', 2, 1, 0],
  ['批准人 Approved by', '批准该消息的人员与职位。', 'APPROVED BY', 2, 0, 0],
  ['回复 / 回复人', '对方的回复与回复人。', 'REPLY', 2, 0, 0],
];

/* crates/core/src/radiogram_knowledge.rs · RADIOGRAM_TIPS（4 条，顺序照录）
   新设计不另起「要点」卡：每条挂在它所约束的区块上，见 §4.0。 */
S9.RG_TIPS = [
  '「检查」是 NTS 报文的核心：正文写好后点数填进报头，收报站抄完再点一遍，不同即知道抄漏了。',
  '正文每个「组」（词 / 数字 / 混合 / 拼出的标点词）算 1；句号写成字母 X，X 本身也算 1 组，且不能做正文的最后一组；正文前后的 BT（语音里的 BREAK）不算。',
  '优先级按实际紧急程度填，不要滥用「紧急」——应急网络靠这四档分配资源。',
  'ICS-213 面向现场指挥单元之间的书面往来，NTS Radiogram 面向业余网络的长距离传递，两者不互通。',
];

S9.rgConcept = (name) => {
  const hit = S9.RG_CONCEPTS.find(([term]) => term === name);
  return hit ? hit[1] : '';
};

S9.rgJump = (target) => {
  const box = document.getElementById(target);
  if (!box) return;
  clearTimeout(S9.__rgMark);
  $$('#board .s9-rg-index-row').forEach((row) => {
    row.dataset.on = '0';
    row.removeAttribute('aria-current');
  });
  $$('#board .s9-rg-formats, #board .s9-rg-nts, #board .s9-rg-pre, #board .s9-rg-prio, #board .s9-rg-hx, #board .s9-rg-ics')
    .forEach((el) => { el.dataset.on = '0'; });
  box.dataset.on = '1';
  const row = $(`#board .s9-rg-index-row[data-target="${CSS.escape(target)}"]`);
  if (row) {
    row.dataset.on = '1';
    row.setAttribute('aria-current', 'location');
  }
  S9.__rgMark = setTimeout(() => {
    if (box.isConnected) box.dataset.on = '0';
    if (row && row.isConnected) {
      row.dataset.on = '0';
      row.removeAttribute('aria-current');
    }
  }, S9.motion.bubble);
  box.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'start' });
  box.focus({ preventScroll: true });
};

S9.B.pg_radiogram = () => {
  const totalFormats = 2;
  const totalPre = S9.RG_PREAMBLE.length;
  const totalPrio = S9.RG_PRECEDENCE.length;
  const totalHx = S9.RG_HX.length;
  const totalIcs = S9.RG_ICS.length;
  const totalTips = S9.RG_TIPS.length;
  const totalGroups = S9.RG_GROUPS.length;
  const wordGroups = S9.RG_GROUPS.filter(([, kind]) => kind === '词').length;
  const punctGroups = S9.RG_GROUPS.filter(([, kind]) => kind === '标点').length;
  const numGroups = S9.RG_GROUPS.filter(([, kind]) => kind === '数字组').length;
  const checkEq = `${wordGroups} 词 + ${punctGroups} X + ${numGroups} 数字组`;
  const required = S9.RG_PREAMBLE.filter(([, , status]) => status.startsWith('必填')).length;
  const optional = totalPre - required;
  const contract = S9.routeDataContract('/radiogram', 'operating');

  const statusBadge = (status) => {
    if (status === '可选') return '<span class="s9-rg-badge">可选</span>';
    if (status.startsWith('必填（')) return '<span class="s9-rg-badge" data-tone="blue">必填 · 自动</span>';
    return '<span class="s9-rg-badge" data-tone="accent">必填</span>';
  };
  const statusKind = (status) => (status === '可选' ? 'opt' : status.startsWith('必填（') ? 'auto' : 'req');

  const head = `<div class="s9-rg-head" ${S9.attrI(1)}>
    <div class="s9-rg-head-main">
      <span class="s9-rg-kicker s9-mono">OPERATING / RADIOGRAM</span>
      <div class="s9-rg-title-row">
        <h2 class="s9-h s9-rg-title">NTS Radiogram / ICS-213 报文</h2>
        <span class="s9-rg-title-mod s9-mono">应急通信 / EMCOMM</span>
        <span class="s9-rg-count s9-mono">${totalFormats} 种格式 · ${totalPre} 个报头字段 · ${totalPrio} 档优先级 · ${totalHx} 条 HX · ${totalIcs} 个 ICS-213 字段 · ${totalTips} 条操作口径</span>
      </div>
      <p class="s9-rg-sub">两种应急报文的格式与读法</p>
      <p class="s9-rg-scope">NTS 走业余网络的长距离转发；ICS-213 走现场指挥单元的书面往来。两套格式不互通。需要填写并生成报文？<a href="#/tools" data-act="go" data-board="tools">报文生成器</a> 在 /tools#radiogram，本页只做格式与读法。</p>
    </div>
    <div class="s9-rg-head-side">
      <div class="s9-row">${F.tag('STATIC · 编译期')}${F.tag('SIG · TOOLS', { tone: 'blue' })}</div>
      <span class="s9-rg-head-sample s9-mono" aria-hidden="true">${S9.RG_SAMPLE.values[0]} ${S9.RG_SAMPLE.values[1]} ${S9.RG_SAMPLE.values[3]} ${S9.RG_SAMPLE.values[4]} ${S9.RG_SAMPLE.values[5]} ${S9.RG_SAMPLE.values[7]}</span>
      <p class="s9-note">样例报头 · 正文 ${totalGroups} 组</p>
    </div>
  </div>`;

  const index = `${F.panel('', '', `
    <span class="s9-rg-index-label">报文 / INDEX</span>
    <div class="s9-rg-index-list">
      ${[
        ['rg-formats', '01', '两种格式', `${totalFormats} 种`],
        ['rg-nts', '02', 'NTS 结构', '4 段'],
        ['rg-preamble', '03', '报头字段', `${totalPre} 个`],
        ['rg-precedence', '04', '优先级', `${totalPrio} 档`],
        ['rg-hx', '05', '处理指令', `${totalHx} 条`],
        ['rg-ics', '06', 'ICS-213', `${totalIcs} 个字段`],
      ].map(([target, no, name, count]) => `<a class="s9-rg-index-row" href="#${target}" data-act="rg-jump" data-target="${target}" data-on="0">
        <span class="s9-rg-index-no s9-mono" aria-hidden="true">${no}</span>
        <span class="s9-rg-index-name">${name}</span>
        <span class="s9-rg-index-count s9-mono">${count}</span>
      </a>`).join('')}
    </div>
  `, { className: 's9-rg-index', rawBody: true, attrs: `aria-label="NTS Radiogram / ICS-213 页内索引" ${S9.attrI(2)}`, tag: 'nav' })}`;

  const formatCard = (kind, no, tag, title, desc, structure, useTo, target, linkLabel) => `<article class="s9-rg-format" data-kind="${kind}">
    <div class="s9-rg-format-top">
      <span class="s9-rg-format-tag s9-mono">${tag}</span>
      <span class="s9-rg-format-no s9-mono">${no}</span>
    </div>
    <h3 class="s9-rg-format-title">${title}</h3>
    <p class="s9-rg-format-desc">${escText(desc)}</p>
    <dl class="s9-rg-format-meta">
      <div><dt>结构</dt><dd>${structure}</dd></div>
      <div><dt>用于</dt><dd>${useTo}</dd></div>
    </dl>
    <a class="s9-rg-format-link" href="#${target}" data-act="rg-jump" data-target="${target}">${linkLabel} ${F.iconSvg('arrow', { className: 's9-ico-inline' })}</a>
  </article>`;

  const formats = `${F.panel('', '', `
    <div class="s9-rg-formats-body">
      ${formatCard('nts', '01', 'ARRL · NTS', 'NTS Radiogram', S9.rgConcept('NTS Radiogram'), '报头 → 地址 → BT → 正文 → BT → 签名', '业余网络的长距离传递', 'rg-nts', '读报文结构')}
      <div class="s9-rg-axis" role="separator" aria-label="两套格式不互通">
        <span class="s9-rg-axis-line" aria-hidden="true"></span>
        <span class="s9-rg-axis-tag">不互通</span>
        <span class="s9-rg-axis-line" aria-hidden="true"></span>
      </div>
      ${formatCard('ics', '02', 'FEMA · ICS', 'ICS-213', S9.rgConcept('ICS-213'), '事件 → 收发 → 主题 → 日期 → 正文 → 批准 → 回复', '现场指挥单元之间的书面往来', 'rg-ics', '读字段表')}
    </div>
    <div class="s9-rg-formats-foot">${F.note(escText(S9.RG_TIPS[3]))}</div>
  `, { className: 's9-rg-formats', attrs: `id="rg-formats" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('两种格式 / TWO FORMATS', `${totalFormats} 种 · 一套网络转发，一套现场书面`) })}`;

  const preSlot = (label, en, value, status, i) => `<div class="s9-rg-slot" data-status="${statusKind(status)}">
    <div class="s9-rg-slot-top">
      <span class="s9-rg-slot-no s9-mono">${String(i + 1).padStart(2, '0')}</span>
      ${status === '可选' ? '<span class="s9-rg-slot-state">可选 · 未用</span>' : status.startsWith('必填（') ? '<span class="s9-rg-slot-state" data-tone="blue">自动</span>' : '<span class="s9-rg-slot-state" data-tone="req">必填</span>'}
    </div>
    <span class="s9-rg-slot-label">${label}<i class="s9-rg-slot-en s9-mono">${en}</i></span>
    <span class="s9-rg-slot-value s9-mono">${value}</span>
  </div>`;

  const slots = S9.RG_PREAMBLE.map(([label, , status], i) => preSlot(
    label,
    S9.RG_PREAMBLE_EN[i] || '',
    S9.RG_SAMPLE.values[i],
    status,
    i,
  )).join('');

  const groups = `<ol class="s9-rg-groups" aria-label="正文 ${totalGroups} 组">${S9.RG_GROUPS.map(([token, kind], i) => `<li class="s9-rg-group" data-kind="${kind === '标点' ? 'punct' : kind === '数字组' ? 'num' : 'word'}">
    <span class="s9-rg-group-no s9-mono">${i + 1}</span>
    <span class="s9-rg-group-token s9-mono">${escText(token)}</span>
    <span class="s9-rg-group-kind">${kind}</span>
  </li>`).join('')}</ol>`;

  const nts = `${F.panel('', '', `
    <div class="s9-rg-nts-body">
      <div class="s9-rg-nts-bar">
        <span class="s9-rg-nts-bar-label s9-mono">READ / 报头 → 地址 → BT → 正文 → BT → 签名</span>
        ${F.tag('SAMPLE · 非实测', { tone: 'gold' })}
      </div>
      <div class="s9-rg-sheet" role="group" aria-label="NTS Radiogram 样例：报头 ${S9.RG_SAMPLE.values.join(' ')}，正文 ${totalGroups} 组">
        <div class="s9-rg-zone">
          <span class="s9-rg-zone-no s9-mono">01</span>
          <span class="s9-rg-zone-name">报头</span>
          <span class="s9-rg-zone-en s9-mono">PREAMBLE</span>
        </div>
        <div class="s9-rg-sheet-cell s9-rg-sheet-cell--pre">
          <div class="s9-rg-slots">${slots}</div>
          <p class="s9-rg-sheet-note">可选字段留空时直接跳过；除「检查」外，其余字段在转发过程中不得更改。</p>
        </div>

        <div class="s9-rg-zone">
          <span class="s9-rg-zone-no s9-mono">02</span>
          <span class="s9-rg-zone-name">地址</span>
          <span class="s9-rg-zone-en s9-mono">ADDRESS</span>
        </div>
        <div class="s9-rg-sheet-cell s9-rg-sheet-cell--addr">
          <p class="s9-rg-address s9-mono">${S9.RG_SAMPLE.address.map(escText).join('<br>')}</p>
          <p class="s9-rg-sheet-note">地址块在报头之后、正文之前；它不属于报头字段表。</p>
        </div>

        <div class="s9-rg-zone s9-rg-zone--mark">
          <span class="s9-rg-zone-en s9-mono">BT</span>
        </div>
        <div class="s9-rg-sheet-cell s9-rg-sheet-cell--mark">
          <span class="s9-rg-bt s9-mono">BT</span>
          <span class="s9-rg-bt-note">语音读 BREAK · 不算 1 组</span>
        </div>

        <div class="s9-rg-zone">
          <span class="s9-rg-zone-no s9-mono">03</span>
          <span class="s9-rg-zone-name">正文</span>
          <span class="s9-rg-zone-en s9-mono">TEXT</span>
        </div>
        <div class="s9-rg-sheet-cell s9-rg-sheet-cell--text">
          ${groups}
          <p class="s9-rg-sheet-note">X 是句号；它算 1 组，且不能做正文的最后一组。</p>
        </div>

        <div class="s9-rg-zone s9-rg-zone--mark">
          <span class="s9-rg-zone-en s9-mono">BT</span>
        </div>
        <div class="s9-rg-sheet-cell s9-rg-sheet-cell--mark">
          <span class="s9-rg-bt s9-mono">BT</span>
          <span class="s9-rg-bt-note">语音读 BREAK · 不算 1 组</span>
        </div>

        <div class="s9-rg-zone">
          <span class="s9-rg-zone-no s9-mono">04</span>
          <span class="s9-rg-zone-name">签名</span>
          <span class="s9-rg-zone-en s9-mono">SIGNATURE</span>
        </div>
        <div class="s9-rg-sheet-cell s9-rg-sheet-cell--sig">
          <p class="s9-rg-signature s9-mono">${escText(S9.RG_SAMPLE.signature)}</p>
        </div>
      </div>
      <div class="s9-rg-check">
        <div class="s9-rg-check-lead">
          <span class="s9-rg-check-kicker s9-mono">检查 / CHECK</span>
          <span class="s9-rg-check-no s9-mono">${totalGroups}</span>
          <span class="s9-rg-check-eq s9-mono">${checkEq}</span>
        </div>
        <ul class="s9-rg-check-rules">
          <li><b>怎么数</b> 纯字母词 / 纯数字组 / 混合组 / 单独标点各算 1。</li>
          <li><b>数哪里</b> 只数 BT 之间的正文；正文前后的 BT 不算。</li>
          <li><b>X 的规则</b> 句号写成 X；X 算 1 组，且不能做正文的最后一组。</li>
        </ul>
        <p class="s9-rg-check-foot">${escText(S9.RG_TIPS[0])}</p>
        <p class="s9-rg-check-source"><b>原文</b> ${escText(S9.RG_TIPS[1])}</p>
      </div>
    </div>
    <div class="s9-rg-nts-foot">${F.note('报头槽位 01–08 按字段顺序排列；03 处理指令与 07 时间是可以整段省略的可选字段。')}</div>
  `, { className: 's9-rg-nts', attrs: `id="rg-nts" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('NTS 报文结构 / MESSAGE ANATOMY', `4 段 · 样例 ${totalGroups} 组`) })}`;

  const fieldCell = ([name, desc, status], i) => `<article class="s9-rg-field" data-status="${statusKind(status)}">
    <div class="s9-rg-field-top">
      <span class="s9-rg-field-no s9-mono">${String(i + 1).padStart(2, '0')}</span>
      <span class="s9-rg-field-name">${escText(name)}</span>
      ${statusBadge(status)}
    </div>
    <p class="s9-rg-field-desc">${escText(desc)}</p>
  </article>`;

  const preamble = `${F.panel('', '', `
    <div class="s9-rg-pre-body">
      <p class="s9-rg-intro">${escText(S9.rgConcept('报头 Preamble'))}</p>
      <div class="s9-rg-legend" aria-label="字段状态图例">
        <span class="s9-rg-legend-item" data-kind="req"><i aria-hidden="true"></i>必填 ${required - 1}</span>
        <span class="s9-rg-legend-item" data-kind="auto"><i aria-hidden="true"></i>自动 1</span>
        <span class="s9-rg-legend-item" data-kind="opt"><i aria-hidden="true"></i>可选 ${optional}</span>
      </div>
      <div class="s9-rg-pre-grid">${S9.RG_PREAMBLE.map(fieldCell).join('')}</div>
    </div>
    <div class="s9-rg-pre-foot">${F.note('「检查」不是手工填的：正文写好后点数，把结果填进报头；它仍属于必填字段。')}</div>
  `, { className: 's9-rg-pre', attrs: `id="rg-preamble" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('报头字段 / PREAMBLE FIELDS', `${totalPre} 个字段 · ${required} 必填（含 1 自动） · ${optional} 可选`) })}`;

  const prioRow = ([code, name, desc, tone], i) => `<div class="s9-rg-prio-row" data-tone="${tone}">
    <span class="s9-rg-prio-code s9-mono">${code}</span>
    <div class="s9-rg-prio-name">
      <b>${escText(name)}</b>
      ${code === 'E' ? '<span class="s9-rg-prio-note">报头写全称 · 不写 E</span>' : `<span class="s9-rg-prio-note">${['最高', '次高', '第三', '最低'][i]}</span>`}
    </div>
    <p class="s9-rg-prio-desc">${escText(desc)}</p>
    <span class="s9-rg-prio-meter" aria-hidden="true">${Array.from({ length: totalPrio }, (_, j) => `<i${j < totalPrio - i ? ' data-on="1"' : ''}></i>`).join('')}</span>
  </div>`;

  const precedence = `${F.panel('', '', `
    <div class="s9-rg-prio-body">
      <p class="s9-rg-intro">${escText(S9.rgConcept('优先级 Precedence'))}</p>
      <div class="s9-rg-prio-rows">${S9.RG_PRECEDENCE.map(prioRow).join('')}</div>
    </div>
    <div class="s9-rg-prio-foot">${F.note(escText(S9.RG_TIPS[2]))}</div>
  `, { className: 's9-rg-prio', attrs: `id="rg-precedence" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('优先级 / PRECEDENCE', `${totalPrio} 档 · 紧急必须写全称`) })}`;

  const hxCard = ([code, desc]) => `<article class="s9-rg-hx" data-code="${code}">
    <span class="s9-rg-hx-code s9-mono">${code}</span>
    <p class="s9-rg-hx-desc">${escText(desc)}</p>
  </article>`;

  const hx = `${F.panel('', '', `
    <div class="s9-rg-hx-body">
      <p class="s9-rg-intro">${escText(S9.rgConcept('处理指令 HX'))}</p>
      <div class="s9-rg-hx-strip">${S9.RG_HX.map(hxCard).join('')}</div>
    </div>
    <div class="s9-rg-hx-foot">${F.note('HX 是报头里的可选字段；7 条按 HXA–HXG 顺序排列，数据顺序照录。')}</div>
  `, { className: 's9-rg-hx-panel', attrs: `id="rg-hx" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('处理指令 HX / HANDLING', `${totalHx} 条 · 可选 · 写在优先级与台站之间`) })}`;

  const icsCell = ([name, desc, en, span, tall, opt]) => `<article class="s9-rg-ics-cell"${span === 2 ? ' data-span="2"' : ''}${tall ? ' data-tall="1"' : ''}${opt ? ' data-opt="1"' : ''}>
    <div class="s9-rg-ics-label">
      <span class="s9-rg-ics-en s9-mono">${en}</span>
      <span class="s9-rg-ics-name">${escText(name)}</span>
      ${opt ? '<span class="s9-rg-badge">可选</span>' : ''}
    </div>
    <p class="s9-rg-ics-desc">${escText(desc)}</p>
  </article>`;

  const ics = `${F.panel('', '', `
    <div class="s9-rg-ics-body">
      <p class="s9-rg-intro">${escText(S9.rgConcept('ICS-213'))}</p>
      <div class="s9-rg-ics-sheet">
        <div class="s9-rg-ics-head">
          <span class="s9-rg-ics-kicker s9-mono">FEMA · ICS-213</span>
          <span class="s9-rg-ics-title">通用消息表 / GENERAL MESSAGE</span>
          <span class="s9-rg-ics-count s9-mono">${totalIcs} FIELDS</span>
        </div>
        <div class="s9-rg-ics-grid" role="group" aria-label="ICS-213 的 ${totalIcs} 个字段">
          ${S9.RG_ICS.map(icsCell).join('')}
        </div>
      </div>
    </div>
    <div class="s9-rg-ics-foot">
      ${F.note(escText(S9.RG_TIPS[3]))}
      <p class="s9-rg-ics-exit"><a href="#/tools" data-act="go" data-board="tools">打开报文生成器 ${F.iconSvg('arrow', { className: 's9-ico-inline' })}</a><span class="s9-note">/tools#radiogram · 生成 / 校验 / 复制都在那一页</span></p>
    </div>
  `, { className: 's9-rg-ics', attrs: `id="rg-ics" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('ICS-213 字段 / ICS FORM', `${totalIcs} 个字段 · 事件名称可选`) })}`;

  const states = `${F.panel('', '', `
    <div class="s9-rg-states-body">
      <div class="s9-rg-table-wrap" tabindex="0" role="region" aria-label="版式与字段状态表（可横向滚动）">
        ${F.table(['状态', '呈现', '约束'], [
          ['桌面 ≥ 1024', '样板左栏 104px + 报头按 96px 最小宽自动铺满；字段 4 列；HX 7 列；两种格式左右并置', '不折叠、不横向滚动'],
          ['平板 721–1024', '样板左栏 88px；报头约 6 槽一行；字段 2–3 列；HX 约 5 列；格式卡上下叠', '不横向滚动'],
          ['窄屏 ≤ 720', '单列；样板区段标签横排；报头 2 列；字段 2 列；HX 2 列；ICS 表单收发两列、其余整行', '不横向滚动'],
          ['字段状态', '必填实线 + 文字；可选虚线 + 文字；自动蓝线 + 文字', '颜色不单独承载语义'],
          ['报头扫描', '8 个槽位按 01→08 编号；可选槽位显示 —', '不隐藏空字段'],
        ], { density: 'compact' })}
      </div>
      <div class="s9-rg-statechips">
        <span class="s9-rg-statechip" data-kind="req"><i aria-hidden="true"></i>必填 · 编号 / 优先级 / 台站 / 地点 / 日期</span>
        <span class="s9-rg-statechip" data-kind="auto"><i aria-hidden="true"></i>自动 · 检查（正文组数）</span>
        <span class="s9-rg-statechip" data-kind="opt"><i aria-hidden="true"></i>可选 · 处理指令 / 时间</span>
      </div>
    </div>
    <div class="s9-rg-states-foot">${F.note('本页没有加载 / 空 / 错误态：6 组常量恒非空，没有输入、筛选、判分、存储或请求；状态只剩版式重排与字段三态。')}</div>
  `, { className: 's9-rg-states-panel', rawBody: true, head: F.panelHead('版式与字段状态 / LAYOUT & STATES', '3 档重排 · 3 种字段状态') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-rg-contract-body">
      <div class="s9-rg-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
        ${F.table(
          ['契约项', '内容', '来源 / 判定', '状态'],
          [
            [F.mono('页面元数据'), '/radiogram · 通联 · 活动 / operating · PageSignature::Tools', 'registry.rs · interaction.rs', F.badge('已登记', 'accent')],
            [F.mono('概念'), `${S9.RG_CONCEPTS.length} 条，按格式 / 报头 / 检查 / 优先级 / HX / ICS-213 就地展开`, 'radiogram_knowledge::RADIOGRAM_CONCEPTS', F.badge('静态数据', 'accent')],
            [F.mono('报头字段'), `${totalPre} 条 = ${required - 1} 必填 + 1 自动（检查）+ ${optional} 可选（处理指令 / 时间）`, 'NTS_PREAMBLE_FIELDS', F.badge('静态数据', 'accent')],
            [F.mono('优先级'), `${totalPrio} 档 E / P / W / R；E 在报头里写全称`, 'PRECEDENCE_TABLE', F.badge('静态数据', 'accent')],
            [F.mono('处理指令'), `${totalHx} 条 HXA–HXG`, 'HX_TABLE', F.badge('静态数据', 'accent')],
            [F.mono('ICS-213'), `${totalIcs} 个字段；事件名称可选`, 'ICS213_FIELDS', F.badge('静态数据', 'accent')],
            [F.mono('操作口径'), `${totalTips} 条，分别落在检查 / 优先级 / 格式边界`, 'RADIOGRAM_TIPS', F.badge('静态数据', 'accent')],
            [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'radiogram_knowledge.rs · use_knowledge_i18n()', F.badge('译文层')],
            [F.mono('空态策略'), '6 组常量恒非空；不画骨架 / 空 / 错误态', 'crates/core 常量', F.badge('不适用')],
            [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
            [F.mono('生成器边界'), '生成 / 校验 / 复制在 /tools#radiogram；本页不搬入', 'pages/tools/radiogram_generator.rs', F.badge('跨页')],
            [F.mono('页尾外壳'), 'page_top / related 均未登记 /radiogram；不渲染自测与相关主题', 'topic_quiz::page_top · related::RELATED', F.badge('不适用')],
            [F.mono('读数口径'), `${totalFormats} / ${totalPre} / ${totalPrio} / ${totalHx} / ${totalIcs} / ${totalTips} 由数组长度派生；样例 ${totalGroups} 组由正文数出`, 'S9.RG_* 常量', F.badge('派生')],
          ],
          { density: 'compact' },
        )}
      </div>
      ${F.note(contract.note)}
      ${F.note('样例报头 / 正文 / 地址 / 签名只用于读法演示，不是业务读数；core 没有提供样例正文，正文取 5 词 + X + 73。')}
      ${F.note('页尾自测 / 相关主题未登记；本页不请求题库、不读存档。生成器是 /tools 的现有工具，不属于本页数据契约。')}
    </div>
  `, { className: 's9-rg-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-rg-family-body">
      <div class="s9-rg-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
        ${F.table(['维度', '内容'], [
          ['共享骨架', '页头 → 报文索引 → 两种格式 → NTS 结构 → 报头 → 优先级 → HX → ICS-213 → 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · F.iconSvg'],
          ['差异清单', `本页 = ${S9.RG_CONCEPTS.length} 概念 + ${totalPre} 报头 + ${totalPrio} 优先级 + ${totalHx} HX + ${totalIcs} ICS 字段 + ${totalTips} 要点；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储 / 生成器。`],
          ['相邻页面', '/emcomm 应急通信；/operating 通联实务；/tools#radiogram 报文生成器；/rst 信号报告。本页只讲报文格式。'],
          ['覆盖路由', '/radiogram · 见 s9-console-page-coverage.md §6'],
        ], { density: 'compact' })}
      </div>
      ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
    </div>
  `, { className: 's9-rg-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-OPS', 'operating 族 · 应急通信速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-rg-page">
    ${head}
    ${index}
    ${formats}
    ${nts}
    ${preamble}
    ${precedence}
    ${hx}
    ${ics}
    ${states}
    ${contractPanel}
    ${family}
  </div>`;
};
