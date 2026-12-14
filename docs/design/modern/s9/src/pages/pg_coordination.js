/* S9 CONSOLE · s9/src/pages/pg_coordination.js · 频率协调（/coordination）页面级板
   功能基线：crates/app/src/pages/coordination.rs（KnowledgePage + 7 个内容块）
   + crates/core/src/coordination.rs 的 9 概念 / 5 层级 / 6 行区际差异 / 4 步申请 /
     5 步受扰 / 4 步查处 / 5 条要点。
   版面：页头（身份 + 协调链）→ 01 概念台（9 条）→ 02 层级梯（5 层）
        → 03 区际矩阵（6 波段 × 3 区）→ 04 三条流程（A 4 / B 5 / C 4）
        → 05 要点与边界（4 + 1）→ 页尾（相关主题 5，无自测）
        → 版式状态 / 数据契约 / 族级参考。

   所有概念、层级、区间、步骤与要点都是 crates/core 的逐字快照；页头协调链、
   L0–L4 / C01–C09 / A–C 与各枚派生标签只服务扫读，原文整句仍在每一条里。
   页面没有输入、判分、筛选、详情、存储或请求；页尾只有相关主题（/coordination
   不在 topic_quiz::TOPIC_TOPS 中），本板只标位置。
   真实口径与差异见 docs/design/modern/s9-coordination-page-redesign.md。 */

/* crates/core/src/coordination.rs::COORDINATION_CONCEPTS（9 条，顺序与字面照录）。 */
S9.CO_CONCEPTS = [
  ['频率协调', '在多个用户共用同一频段（尤其是 VHF/UHF 中继与信标）时，协商分配频率、亚音与覆盖，避免相互干扰的过程。'],
  ['ITU 三区', 'ITU《无线电规则》把全球划分为三个区域，各国的频率划分与业余波段规划随之不同，操作时以所在区为准。'],
  ['波段规划', '官方或 IARU 对每一波段内各模式 / 带宽可用频段的规定；我国属 IARU 第三区。'],
  ['干扰协调', '出现同频或邻频干扰时，通过协商调整频率、亚音、功率或天线方向来化解，而非单方面加大功率。'],
  ['中继频率协调', '为中继台统筹分配收发频率对与亚音，是 VHF/UHF 频率协调中最常见的场景。'],
  ['频谱管理三环节', '划分（把频段列入频率划分表）→ 分配（规定给一个或多个部门在指定区域使用）→ 指配（批准给具体电台使用），是频谱管理的通用流程。'],
  ['ITU《无线电规则》', '全球频谱管理的根本文件，含频率划分表与编号脚注（如 5.282 卫星业余业务）；各国在此基础上制定国内划分。'],
  ['频谱监测', '主管部门用固定 / 移动监测站测定频率占用、带宽、场强与调制特征，是查处非法设台与有害干扰的技术手段。'],
  ['有害干扰判定', '判断干扰是否危及无线电导航、遇险通信等安全业务，以及是否超出 ITU 规定的保护比，据此决定处置优先级。'],
];

/* crates/core/src/coordination.rs::COORDINATION_TIERS（5 层，自顶向下）。 */
S9.CO_TIERS = [
  ['ITU 国际电信联盟', '制定《无线电规则》，划分三大区域并分配全球频谱，是各层规则的源头。'],
  ['IARU 国际业余无线电联盟', '在 ITU 框架内制定各区业余波段规划，代表爱好者协调国际事务。'],
  ['国家主管部门', '各国政府无线电管理机构（我国为工业和信息化部及其无线电管理机构），负责频率划分、执照与执法。'],
  ['全国性业余组织', '中国无线电协会业余无线电分会（CRAC）等，协助考试、题库与频率协调工作。'],
  ['地方 / 中继协调组织', '协调本地区 VHF/UHF 中继频率、亚音与覆盖，受理邻频与互调干扰投诉。'],
];

/* crates/core/src/coordination.rs::IARU_BAND_DIFFS（6 行，3 列）。 */
S9.CO_HEADERS = ['波段', 'IARU 一区', 'IARU 二区 / 三区'];
S9.CO_BANDS = [
  ['160m', '1.810–2.000（部分国家 1.810–1.850）', '二区 1.800–2.000；三区多为 1.800–2.000'],
  ['80m', '3.500–3.800', '二区 3.500–4.000；三区 3.500–3.900'],
  ['40m', '7.000–7.200', '二区 7.000–7.300；三区 7.000–7.200'],
  ['6m', '50–52（多数国家受限或需协调）', '二区 50–54；三区各国不同'],
  ['2m', '144–146', '一区 144–146；二区、三区 144–148'],
  ['70cm', '430–440', '二区 420–450；三区 430–440'],
];

/* crates/core/src/coordination.rs::COORDINATION_STEPS（4 步）。 */
S9.CO_APPLY = [
  ['提出申请', '向当地频率协调组织或主管部门说明用途、拟用频率、功率、台址与预计覆盖范围。'],
  ['冲突排查', '比对该频段已有的中继、信标与相邻频道，评估同频、邻频与互调干扰风险。'],
  ['试运行', '按指定频率与亚音试运行，记录实际覆盖与干扰情况；必要时调整频率、功率或天线。'],
  ['备案与公示', '通过后登记备案并向协调组织公示，便于其他台站避让，避免重复占用。'],
];

/* crates/core/src/coordination.rs::INTERFERENCE_STEPS（5 步）。 */
S9.CO_INTERFERENCE = [
  ['判断性质', '先区分是自身设备或天线问题，还是外来干扰；自查方法见「射频干扰排查」页。'],
  ['记录证据', '记录起止时间（UTC）、频率、干扰样式、来向与音调特征，尽量录音留证。'],
  ['自查电台', '检查本台发射是否超标、是否产生谐波与互调，排除「自己干扰自己」的可能。'],
  ['联系协调方', '向受影响方或当地中继协调组织反映，协商调整频率、亚音或功率。'],
  ['报主管部门', '协调无效或属非法占用时，向无线电管理部门投诉举报，并附上完整证据。'],
];

/* crates/core/src/coordination.rs::ENFORCEMENT_STEPS（4 步，主管部门视角）。 */
S9.CO_ENFORCEMENT = [
  ['受理与登记', '受理投诉或由监测发现异常，登记频率、时间、地点与干扰样式。'],
  ['监测测向', '用监测站测定频率、带宽与调制特征，必要时交叉测向定位发射源。'],
  ['核实比对', '与频率数据库比对，判断是否合法设台、是否超标发射或占用无许可频段。'],
  ['处理', '对合法台站责令整改或协调避让，对非法台站依法查处；危及安全业务时优先处置。'],
];

/* crates/core/src/coordination.rs::COORDINATION_TIPS（5 条：4 条操作 + 1 条边界）。 */
S9.CO_TIPS = [
  '波段规划会随国际与国内规定更新，操作前以主管部门与 IARU 最新版本为准。',
  '跨区操作时以所持执照与当地规定为准，不要照搬其他区域的波段规划。',
  '中继台频率应预留足够的收发频差与亚音，避免与相邻中继产生互调。',
  '受干扰时先自查设备与天线，再走协调流程；完整的时间与录音证据是申诉的关键。',
  '本页为通识整理，不构成法律意见；具体流程请咨询当地无线电管理机构或业余组织。',
];

/* core::related::RELATED['/coordination']（5 条，顺序照录）。 */
S9.CO_RELATED = ['法规与管理', '波段规划', '国际组织与分区', 'CQ / ITU 分区地图', '中继台建设'];

/* 层级呈现派生：L0–L4、短名、scope 与一句职责都取原文里的词。 */
S9.CO_TIER_META = [
  { no: 'L0', short: 'ITU', scope: '国际', scopeKey: 'intl', role: '规则源头' },
  { no: 'L1', short: 'IARU', scope: '国际', scopeKey: 'intl', role: '区划' },
  { no: 'L2', short: '主管部门', scope: '国家', scopeKey: 'nation', role: '划分 · 执照 · 执法' },
  { no: 'L3', short: '全国性组织', scope: '国家', scopeKey: 'nation', role: '考试 · 协调' },
  { no: 'L4', short: '地方 / 中继', scope: '地方', scopeKey: 'local', role: '频点 · 亚音 · 投诉' },
];

/* 页头协调链：短名与一句职责，完整名称在 02。 */
S9.CO_CHAIN = S9.CO_TIER_META.map(m => ({ no: m.no, name: m.short, role: m.role, scope: m.scope, scopeKey: m.scopeKey }));

/* 三条流程的呈现标签：只做定位，不替代原节名。 */
S9.CO_LANES = [
  { id: 'A', name: '频率协调申请流程', en: 'APPLICATION', who: '设台方', stage: '设台前', tone: 'green', steps: S9.CO_APPLY },
  { id: 'B', name: '受干扰处理流程', en: 'INTERFERENCE', who: '受扰方', stage: '遇扰时', tone: 'gold', steps: S9.CO_INTERFERENCE },
  { id: 'C', name: '干扰查处流程（主管部门）', en: 'ENFORCEMENT', who: '主管部门', stage: '监管视角', tone: 'red', steps: S9.CO_ENFORCEMENT },
];

S9.CO_COUNT = {
  concepts: S9.CO_CONCEPTS.length,
  tiers: S9.CO_TIERS.length,
  bands: S9.CO_BANDS.length,
  regions: 3,
  regionColumns: S9.CO_HEADERS.length - 1,
  apply: S9.CO_APPLY.length,
  interference: S9.CO_INTERFERENCE.length,
  enforcement: S9.CO_ENFORCEMENT.length,
  steps: S9.CO_APPLY.length + S9.CO_INTERFERENCE.length + S9.CO_ENFORCEMENT.length,
  tips: S9.CO_TIPS.length,
  related: S9.CO_RELATED.length,
};

S9.B.pg_coordination = () => {
  const C = S9.CO_COUNT;
  const contract = S9.routeDataContract('/coordination', 'propagation');

  /* ---------- 页头 ---------- */
  const chainRow = (r) => `<li class="s9-co-chain-row" data-scope="${r.scopeKey}">
    <span class="s9-co-chain-no s9-mono">${escText(r.no)}</span>
    <span class="s9-co-chain-name">${escText(r.name)}</span>
    <span class="s9-co-chain-role s9-mono">${escText(r.role)}</span>
  </li>`;

  const head = `<div class="s9-co-head" ${S9.attrI(1)}>
    <div class="s9-co-head-main">
      <span class="s9-co-kicker s9-mono">PROPAGATION / FREQUENCY COORDINATION</span>
      <div class="s9-co-title-row">
        <h2 class="s9-h s9-co-title">频率协调</h2>
        <span class="s9-co-title-en s9-mono">FREQUENCY COORDINATION</span>
        <span class="s9-co-count s9-mono">${C.concepts} 概念 · ${C.tiers} 层级 · ${C.bands} 波段 × ${C.regions} 区 · 3 条流程 ${C.steps} 步 · ${C.tips} 条要点</span>
      </div>
      <p class="s9-co-sub">IARU 分区 · 协调层级 · 申请与干扰处理</p>
      <p class="s9-co-scope">只回答三件事：规则从哪来（01–02）、同一波段在三个区差在哪（03）、申请 / 受扰 / 查处各走哪几步（04）。波段边界与频点清单属于 /bandplan、/bands、/frequencies；具体流程以主管部门与 IARU 最新规定为准。</p>
    </div>
    <div class="s9-co-head-side">
      <div class="s9-co-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · TOOLS', { tone: 'blue' })}</div>
      <div class="s9-co-chain">
        <div class="s9-co-chain-head"><span>协调链 / CHAIN</span><span class="s9-mono">${C.tiers} 层</span></div>
        <ol class="s9-co-chain-list">${S9.CO_CHAIN.map(chainRow).join('')}</ol>
        <p class="s9-co-chain-note">只表层级顺序，不是导航；完整名称、职责与说明在 02。L0–L4 是本板为定位加的编号，不是官方层级号。</p>
      </div>
    </div>
  </div>`;

  /* ---------- 01 概念台 ---------- */
  const conceptCard = ([term, def], i) => `<article class="s9-co-concept">
    <div class="s9-co-concept-head">
      <span class="s9-co-concept-no s9-mono">C${String(i + 1).padStart(2, '0')}</span>
      <h4 class="s9-co-concept-term">${escText(term)}</h4>
    </div>
    <p class="s9-co-concept-def">${escText(def)}</p>
  </article>`;

  const concepts = `${F.panel('', '', `
    <div class="s9-co-section-head">
      <span class="s9-co-section-no s9-mono">01</span>
      <h3 id="co-concepts">核心概念</h3>
      <span class="s9-co-section-en s9-mono">CONCEPTS</span>
      <span class="s9-co-section-count s9-mono">${C.concepts} 条 · C01–C09</span>
      <span class="s9-co-section-tail s9-mono">顺序照录 · 定义照录</span>
    </div>
    <div class="s9-co-concepts-grid">${S9.CO_CONCEPTS.map(conceptCard).join('')}</div>
    <div class="s9-co-section-foot">${F.note('C01–C09 是呈现编号，不是官方分类；9 条定义按 core 原顺序展开，未合并、未改写。页头协调链里的职责标签只是扫读层，完整定义仍在每张概念卡里。')}</div>
  `, { className: 's9-co-concepts', rawBody: true, attrs: `aria-labelledby="co-concepts" ${S9.attrI(2)}`, tag: 'section' })}`;

  /* ---------- 02 层级梯 ---------- */
  const tierRow = ([name, desc], i) => {
    const m = S9.CO_TIER_META[i];
    return `<li class="s9-co-tier" data-scope="${m.scopeKey}">
      <span class="s9-co-tier-no s9-mono">${escText(m.no)}</span>
      <div class="s9-co-tier-body">
        <div class="s9-co-tier-head">
          <h4>${escText(name)}</h4>
          <span class="s9-co-tier-scope">${escText(m.scope)}</span>
          <span class="s9-co-tier-role s9-mono">${escText(m.role)}</span>
        </div>
        <p>${escText(desc)}</p>
      </div>
    </li>`;
  };

  const tiers = `${F.panel('', '', `
    <div class="s9-co-section-head">
      <span class="s9-co-section-no s9-mono">02</span>
      <h3 id="co-tiers">协调层级（自顶向下）</h3>
      <span class="s9-co-section-en s9-mono">TIER LADDER</span>
      <span class="s9-co-section-count s9-mono">${C.tiers} 层 · L0–L4</span>
      <span class="s9-co-section-tail s9-mono">国际 → 国家 → 地方</span>
    </div>
    <ol class="s9-co-ladder">${S9.CO_TIERS.map(tierRow).join('')}</ol>
    <div class="s9-co-section-foot">${F.note('层级是「规则来源 → 执行末端」的阅读顺序，不是审批先后；申请流程见 04。scope（国际 / 国家 / 地方）与右侧职责标签都取原文里的词，不新增管辖关系。')}</div>
  `, { className: 's9-co-tiers', rawBody: true, attrs: `aria-labelledby="co-tiers" ${S9.attrI(3)}`, tag: 'section' })}`;

  /* ---------- 03 区际矩阵 ---------- */
  const bandRow = ([band, r1, r23], i) => `<tr role="row">
    <th scope="row" role="rowheader" data-label="${escText(S9.CO_HEADERS[0])}">
      <span class="s9-co-band-no s9-mono">0${i + 1}</span>
      <span class="s9-co-band s9-mono">${escText(band)}</span>
    </th>
    <td role="cell" data-label="${escText(S9.CO_HEADERS[1])}"><span class="s9-co-region-text">${escText(r1)}</span></td>
    <td role="cell" data-label="${escText(S9.CO_HEADERS[2])}"><span class="s9-co-region-text">${escText(r23)}</span></td>
  </tr>`;

  const matrix = `${F.panel('', '', `
    <div class="s9-co-section-head">
      <span class="s9-co-section-no s9-mono">03</span>
      <h3 id="co-matrix">IARU 三区波段差异</h3>
      <span class="s9-co-section-en s9-mono">BAND MATRIX</span>
      <span class="s9-co-section-count s9-mono">${C.bands} 波段 × ${C.regions} 区 · ${C.regionColumns} 列读数</span>
      <span class="s9-co-section-tail s9-mono">区间照录 · 不做判定</span>
    </div>
    <div class="s9-co-matrix-wrap">
      <table class="s9-co-matrix" role="table" aria-label="IARU 三区波段差异">
        <thead role="rowgroup">
          <tr role="row">${S9.CO_HEADERS.map(h => `<th scope="col" role="columnheader">${escText(h)}</th>`).join('')}</tr>
        </thead>
        <tbody role="rowgroup">${S9.CO_BANDS.map(bandRow).join('')}</tbody>
      </table>
    </div>
    <div class="s9-co-matrix-read">
      <span class="s9-co-read-label s9-mono">读法 / READ</span>
      <div class="s9-co-read-body">
        <p>6m 行是唯一同时写「多数国家受限或需协调」与「三区各国不同」的波段；是否可用仍以主管部门规定为准。</p>
        <p>2m 行的「二区 / 三区」格同时复述一区 144–146 与二 / 三区 144–148，是 core 原文的写法，本板不拆列、不改写；单测 <span class="s9-mono">two_meter_region_range_consistent</span> 锁住一区 146 / 三区 148。</p>
      </div>
    </div>
    <div class="s9-co-section-foot">${F.note('表只给区间，不给功率、执照或「能不能用」的判定；一区与二 / 三区的写法保持原文，不把「二区 …；三区 …」拆成两个独立字段。窄屏下表格转成按波段堆叠的卡片，表头隐藏、标签在行内显示。')}</div>
  `, { className: 's9-co-matrix-panel', rawBody: true, attrs: `aria-labelledby="co-matrix" ${S9.attrI(4)}`, tag: 'section' })}`;

  /* ---------- 04 三条流程 ---------- */
  const lane = (l) => `<article class="s9-co-lane" data-tone="${l.tone}" aria-labelledby="co-lane-${l.id.toLowerCase()}">
    <header class="s9-co-lane-head">
      <span class="s9-co-lane-id s9-mono">${l.id}</span>
      <div class="s9-co-lane-title">
        <h4 id="co-lane-${l.id.toLowerCase()}">${escText(l.name)}</h4>
        <span class="s9-co-lane-en s9-mono">${l.en}</span>
      </div>
      <span class="s9-co-lane-count s9-mono">${l.steps.length} 步</span>
    </header>
    <div class="s9-co-lane-meta">
      <span class="s9-co-lane-who">${escText(l.who)}</span>
      <span class="s9-co-lane-stage s9-mono">${escText(l.stage)}</span>
    </div>
    <ol class="s9-co-steps">
      ${l.steps.map(([name, desc], i) => `<li class="s9-co-step${l.id === 'B' && i === l.steps.length - 1 ? ' s9-co-step--handoff' : ''}">
        <span class="s9-co-step-no s9-mono">${String(i + 1).padStart(2, '0')}</span>
        <div class="s9-co-step-body">
          <b>${escText(name)}</b>
          <p>${escText(desc)}</p>
        </div>
      </li>`).join('')}
    </ol>
    <footer class="s9-co-lane-foot">${F.note(l.id === 'A'
      ? '申请对象是当地频率协调组织或主管部门（第 01 步原文）；4 步各自独立编号。'
      : l.id === 'B'
        ? '第 01 步把自查设备 / 天线放在最前，第 05 步才报主管部门；这两步不是「加大功率」。'
        : '第 04 步按合法 / 非法两种情况分别处理，并优先处置危及安全业务的干扰。')}</footer>
  </article>`;

  const flows = `${F.panel('', '', `
    <div class="s9-co-section-head">
      <span class="s9-co-section-no s9-mono">04</span>
      <h3 id="co-flows">三条流程</h3>
      <span class="s9-co-section-en s9-mono">THREE LANES</span>
      <span class="s9-co-section-count s9-mono">${C.steps} 步 · A ${C.apply} / B ${C.interference} / C ${C.enforcement}</span>
      <span class="s9-co-section-tail s9-mono">设台前 · 遇扰时 · 监管</span>
    </div>
    <div class="s9-co-lanes">${S9.CO_LANES.map(lane).join('')}</div>
    <div class="s9-co-handoff">
      <span class="s9-co-handoff-label s9-mono">交接 / HANDOFF</span>
      <span class="s9-co-handoff-chip" data-tone="gold">B 05 报主管部门</span>
      <span class="s9-co-handoff-arrow" aria-hidden="true">→</span>
      <span class="s9-co-handoff-chip" data-tone="red">C 01 受理与登记</span>
      <p>受扰流程第 5 步与查处流程第 1 步是同一次交接；查处是主管部门视角，不是爱好者流程的第 6 步。</p>
    </div>
    <div class="s9-co-section-foot">${F.note('三条流程各自从 01 起编号，不共用一套序号；A / B / C 与「设台方 / 受扰方 / 主管部门」是本板为并排对照加的定位标签，原节名、步骤名与说明逐字照录 core。')}</div>
  `, { className: 's9-co-flows', rawBody: true, attrs: `aria-labelledby="co-flows" ${S9.attrI(5)}`, tag: 'section' })}`;

  /* ---------- 05 要点与边界 ---------- */
  const tipRow = (text, i) => `<li class="s9-co-tip">
    <span class="s9-co-tip-no s9-mono">${String(i + 1).padStart(2, '0')}</span>
    <p>${escText(text)}</p>
  </li>`;

  const guard = `${F.panel('', '', `
    <div class="s9-co-section-head">
      <span class="s9-co-section-no s9-mono">05</span>
      <h3 id="co-guard">要点与提醒</h3>
      <span class="s9-co-section-en s9-mono">FIELD NOTES</span>
      <span class="s9-co-section-count s9-mono">4 条操作 · 1 条边界</span>
      <span class="s9-co-section-tail s9-mono">发前 / 申诉前</span>
    </div>
    <ol class="s9-co-tips">${S9.CO_TIPS.slice(0, 4).map(tipRow).join('')}</ol>
    <div class="s9-co-boundary">
      <div class="s9-co-boundary-key">
        <span class="s9-mono">边界 / SCOPE</span>
        <span>第 5 条</span>
      </div>
      <p>${escText(S9.CO_TIPS[4])}</p>
    </div>
    <div class="s9-co-section-foot">${F.note('前 4 条是操作提醒，第 5 条是页面边界；本板把第 5 条从同一串项目符号里分出来，文字不变。要点不是法规条文，也不替代主管部门的答复。')}</div>
  `, { className: 's9-co-guard', rawBody: true, attrs: `aria-labelledby="co-guard" ${S9.attrI(6)}`, tag: 'section' })}`;

  /* ---------- 页尾 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-co-section-head">
      <span class="s9-co-section-no s9-mono">尾部</span>
      <h3 id="co-after">页尾 / AFTER</h3>
      <span class="s9-co-section-en s9-mono">ROUTE SHELL</span>
      <span class="s9-co-section-count s9-mono">相关主题 ${C.related} 条 · 无自测</span>
      <span class="s9-co-section-tail s9-mono">行为不变</span>
    </div>
    <div class="s9-co-after-body">
      <div class="s9-co-after-cell">
        <div class="s9-co-after-cell-head">
          <span class="s9-co-after-no s9-mono">01</span>
          <span class="s9-co-after-flag s9-mono">静态登记 · ${C.related} 条</span>
        </div>
        <h4>相关主题</h4>
        <div class="s9-co-topics">${S9.CO_RELATED.map(t => F.tag(t)).join('')}</div>
        <p class="s9-note">五条相关主题由 <span class="s9-mono">core::related::RELATED</span> 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
      <div class="s9-co-after-cell s9-co-after-cell--absent">
        <div class="s9-co-after-cell-head">
          <span class="s9-co-after-no s9-mono">02</span>
          <span class="s9-co-after-flag s9-mono">板注 · 不出现 · 自测</span>
        </div>
        <div class="s9-co-after-figure"><span class="s9-co-after-num">0</span><span class="s9-co-after-unit s9-mono">题</span></div>
        <h4>自测 3 题</h4>
        <p class="s9-note">未登记进 <span class="s9-mono">topic_quiz::TOPIC_TOPS</span>，因此本页不出现自测块；本板只标缺席原因，不画题目、不画假按钮。</p>
      </div>
    </div>
    <div class="s9-co-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本页没有自测，与 /frequencies 不同。')}</div>
  `, { className: 's9-co-after', rawBody: true, attrs: `aria-labelledby="co-after" ${S9.attrI(7)}`, tag: 'section' })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-co-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-co-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-co-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-co-layouts">
      ${layoutCard('桌面', '', '≥ 1100px', '页头左文右链；概念 3 列 3 行；层级 5 行纵梯；区际矩阵 3 列；三条流程并排 3 列；要点 4 行 + 边界。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '页头纵排，协调链整宽 5 列；概念 2 列；层级行距收紧；矩阵保持三列表格；三条流程纵排。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '协调链压成 5 个短名（职责隐藏）；概念 2 列；矩阵保持三列表格；流程单列。≤480 起概念单列、矩阵转「波段卡」。', 'mobile')}
      ${layoutCard('页尾', 'gold', '相关主题 · 无自测', '产品页尾只有相关主题 5 条；/coordination 不在 topic_quiz::TOPIC_TOPS 中，因此不出现自测块。本板右格「0 题」是缺席板注，不是产品模块。', 'after')}
    </div>
    <div class="s9-co-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-co-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-co-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('核心概念'), `${C.concepts} 条：（名称 / 定义）`, 'ham_web_core::coordination::COORDINATION_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('协调层级'), `${C.tiers} 层：ITU → IARU → 主管部门 → 全国组织 → 地方`, 'COORDINATION_TIERS', F.badge('静态数据', 'accent')],
          [F.mono('区际差异'), `${C.bands} 行 × ${C.regions} 区（二 / 三区同列）：波段 / 一区 / 二区 / 三区`, 'IARU_BAND_DIFFS + IARU_HEADERS', F.badge('静态数据', 'accent')],
          [F.mono('申请流程'), `${C.apply} 步：（步骤 / 说明）`, 'COORDINATION_STEPS', F.badge('静态数据', 'accent')],
          [F.mono('受扰流程'), `${C.interference} 步：（步骤 / 说明）`, 'INTERFERENCE_STEPS', F.badge('静态数据', 'accent')],
          [F.mono('查处流程'), `${C.enforcement} 步：（步骤 / 说明）`, 'ENFORCEMENT_STEPS', F.badge('静态数据', 'accent')],
          [F.mono('要点与提醒'), `${C.tips} 条：前 4 条操作 + 第 5 条边界`, 'COORDINATION_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('页尾相关'), `${C.related} 条：法规与管理 / 波段规划 / 国际组织与分区 / CQ / ITU 分区地图 / 中继台建设`, 'core::related::RELATED', F.badge('静态登记')],
          [F.mono('页尾自测'), '无：/coordination 未登记进 TOPIC_TOPS', 'topic_quiz::TOPIC_TOPS', F.badge('不出现')],
          [F.mono('站内搜索'), '48 条：概念 18 + 层级 10 + 区际 6 + 申请 4 + 受扰 5 + 要点 5；查处 4 步未入索引', 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), '77 段 core 原文中 67 段有 en / es 译文；10 段波段名 / 纯区间无需翻译', 'data/knowledge-i18n/{en,es}/coordination.json', F.badge('译文层')],
          [F.mono('页面签名'), '产品 PageSignature 是 tools（路由表配置），本页没有输入 / 计算动作', 'crates/core/src/interaction.rs', F.badge('已登记')],
          [F.mono('空态策略'), '常量恒非空（单测断言 ≥4 / ≥6）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('L0–L4、C01–C09、A / B / C、scope 与职责标签都是版式层：core 只有 9 / 5 / 6 / 4 / 5 / 4 / 5 条原文；派生层不改写任何定义、区间或步骤。')}
    ${F.note('页尾相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档，也不复制目标页内容。')}
  `, { className: 's9-co-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-co-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 概念台 → 02 层级梯 → 03 区际矩阵 → 04 三条流程 → 05 要点 → 页尾 → 板专用'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${C.concepts} 概念 + ${C.tiers} 层级 + ${C.bands} 行区际差异 + ${C.steps} 步流程 + ${C.tips} 条要点；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储 / 自测。`],
          ['相邻页面', '/bandplan 波段规划；/bands 波段表；/frequencies 常用频率；/organizations 国际组织与分区；/spectrum-admin 频谱管理；/repeater-build 中继台建设。本页只做层级、区际差异与三条流程。'],
          ['覆盖路由', '/coordination · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-co-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-PROP', 'propagation 族 · 静态知识页') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-co-page" data-route-board="pg_coordination">
    ${head}
    ${concepts}
    ${tiers}
    ${matrix}
    ${flows}
    ${guard}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
