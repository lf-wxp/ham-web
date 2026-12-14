/* S9 CONSOLE · s9/src/pages/pg_diy_projects.js · DIY 实战项目（/diy-projects）页面级板
   功能基线：crates/app/src/pages/diy_projects.rs
   ——页头标题 / 副标题；4 个筛选（难度 / 成本 / 波段 / 所需仪表，任一维度「全部」= 不限，
  四项按 AND 叠加）；6 张项目卡（名称 / 要点 / 难度 / 成本 / 工时 / 波段 / 仪表 /
  BOM 24 行且每行可勾「已采购」/ 资料 6 条 / 测试步骤 12 条 / 常见问题 17 条 / 完成勾选）；
  通用制作流程 5 步；制作安全提醒 4 条；进度只写本机 localStorage `diy-progress`。
   数据基线：crates/core/src/diy_projects.rs::{DIY_PROJECTS, DIY_STEPS, DIY_SAFETY, COST_CHECKED_ON}。
   路由外壳：/diy-projects 不在 topic_quiz::TOPIC_TOPS，related::RELATED 也没有登记，没有自测与相关主题；
   DiyProjectsPage 未挂 ProvenanceNote。
   版面：页头（身份 + 工位目录）→ 4 项读数 → 01 筛选台 → 02 工单册
        → 03 制作流程 → 04 安全红线 → 状态 / 版式 / 契约 / 改版 / 族级。
   本板只重画呈现：工位号、筛选计数、进度格、短键与摘词都是派生，原文整句仍在各卡里。
   产品页未改。 */

/* 本机进度与筛选状态：只服务设计板交互，重渲染后仍保留，不写产品 localStorage。
   Set 的 key：采购 = `项目名|材料名`，完成 = `项目名`。 */
S9.diyState = S9.diyState || {
  filters: { difficulty: 'all', cost: 'all', band: 'all', instrument: 'all' },
  bought: new Set(),
  done: new Set(),
};

S9.DIY_DIFFICULTY = {
  beginner: { label: '入门', short: '入门', tone: 'green' },
  advanced: { label: '进阶', short: '进阶', tone: 'gold' },
};

S9.DIY_COST = {
  low: { label: '低 · 百元内', short: '低', tone: 'green' },
  mid: { label: '中 · 数百元', short: '中', tone: 'gold' },
};

S9.DIY_BANDS = {
  hf: { label: '短波 HF', short: 'HF', tone: 'accent' },
  'vhf-uhf': { label: 'VHF / UHF', short: 'VHF·UHF', tone: 'blue' },
  other: { label: '不涉及射频', short: '其他', tone: 'green' },
};

S9.DIY_INSTRUMENTS = {
  swr: { label: '驻波表', short: '驻波表' },
  vna: { label: '天线分析仪 / VNA', short: 'VNA' },
  multimeter: { label: '万用表', short: '万用表' },
};

/* crates/core/src/diy_projects.rs::DIY_PROJECTS（6 条，逐字照录；顺序即 core 原序）。
   难度 / 成本 / 波段 / 仪表用 core 的枚举 key；BOM / 资料 / 测试 / 常见问题 / 要点原句照录。 */
S9.DIY_PROJECTS = [
  {
    name: '半波偶极天线',
    difficulty: 'beginner',
    cost: 'low',
    hours: '2–4 小时',
    band: 'hf',
    instruments: ['swr'],
    bom: [
      ['铜导线', '2 根，各 1/4 波长 + 修剪余量'],
      ['绝缘子', '2–3 只'],
      ['1:1 巴伦', '可自制（见巴伦项目）'],
      ['同轴馈线', '按架设距离'],
      ['扎带、防水胶带', '若干'],
    ],
    links: [
      ['天线 DIY 做法', '/antenna-diy'],
      ['1:1 巴伦做法', '/balun'],
    ],
    tests: [
      '接上馈线后测驻波比，谐振点应接近设计频率。',
      '谐振点偏低（频率低）→ 修剪缩短振子；两边同时修剪保持对称。',
    ],
    pitfalls: [
      '高度不足时谐振点整体偏移，先固定架设高度再修剪。',
      '修剪过头无法加长 —— 下料时留足余量。',
      '馈线外皮也是辐射体的一部分，巴伦不可省。',
    ],
    notes: '按 143/f 计算长度，接巴伦，测驻波修剪',
  },
  {
    name: '1:1 电流巴伦',
    difficulty: 'beginner',
    cost: 'low',
    hours: '1–2 小时',
    band: 'hf',
    instruments: ['multimeter', 'swr'],
    bom: [
      ['铁氧体磁环', 'FT240-43 一类（功率用）'],
      ['漆包线', '双线并绕 8–12 圈'],
      ['防水接线盒', '1 只'],
      ['SO-239 座', '2 只'],
    ],
    links: [['扼流型巴伦原理', '/balun']],
    tests: [
      '万用表测通断与绝缘：输入输出各自导通，对外壳绝缘。',
      '输出接假负载，输入端看驻波应接近 1:1。',
    ],
    pitfalls: [
      '磁环碎裂会明显改变性能，固定螺丝别上太紧。',
      '大功率连续发射时留意磁环饱和发烫。',
      '双线并绕别绞得太紧，容易伤漆皮造成短路。',
    ],
    notes: '磁环绕 8–12 圈同轴/双线，抑制共模',
  },
  {
    name: '磁环小环天线',
    difficulty: 'advanced',
    cost: 'mid',
    hours: '4–8 小时',
    band: 'hf',
    instruments: ['vna'],
    bom: [
      ['粗铜管或铜带', '环径约 1 米'],
      ['真空可变电容', '高耐压型'],
      ['防水连接盒', '1 只'],
      ['小馈电环', '铜管弯制'],
    ],
    links: [['AA5TB 小环设计', 'https://www.aa5tb.com/loop.html']],
    tests: [
      '用 VNA 看谐振与驻波，电容调谐范围应覆盖目标频段。',
      '先用小功率试发，确认无异常再逐步加大，观察电容与连接点是否打火；发射时人体与环体保持安全距离。',
    ],
    pitfalls: [
      '谐振带宽很窄，换频段要重新调谐。',
      '电容耐压不够会打火，按发射功率选耐压。',
      '环体电阻大则效率剧降，压接点必须接触良好。',
    ],
    notes: '高压电容 + 粗管环形，注意耐压',
  },
  {
    name: 'RTL-SDR 接收机',
    difficulty: 'beginner',
    cost: 'low',
    hours: '1 小时',
    band: 'vhf-uhf',
    instruments: [],
    bom: [
      ['RTL2832U 电视棒', '1 只'],
      ['SMA 转接头', '按天线接口'],
      ['上变频器', '收 HF 波段时才需要'],
    ],
    links: [['RTL-SDR 官网', 'https://www.rtl-sdr.com']],
    tests: [
      '装好驱动后用 SDR 软件收到本地 FM 广播即算通。',
      '再试业余段信号（144 / 430 MHz 中继等）。',
    ],
    pitfalls: [
      '早期批次晶振频偏明显，先预热几分钟再校频。',
      '直采收不到 HF，需要上变频器。',
      '前端容易过载，强信号环境降低增益。',
    ],
    notes: '电视棒 + 上变频器，配合 SDR 软件',
  },
  {
    name: 'CW 练习器',
    difficulty: 'beginner',
    cost: 'low',
    hours: '2–3 小时',
    band: 'other',
    instruments: ['multimeter'],
    bom: [
      ['Arduino 开发板', '1 块'],
      ['蜂鸣器', '1 只'],
      ['按键或电键接口', '1 套'],
      ['电池盒', '1 只'],
    ],
    links: [],
    tests: ['按键输出正确的点划与间隔。', '换用电键接口再测一遍。'],
    pitfalls: [
      '点划比例与间隔由程序控制，先用默认节拍练。',
      '蜂鸣器音量可以串一只电位器调节。',
    ],
    notes: '单片机 / Arduino 生成摩尔斯音频',
  },
  {
    name: '陷波器',
    difficulty: 'advanced',
    cost: 'mid',
    hours: '2–3 小时',
    band: 'hf',
    instruments: ['vna'],
    bom: [
      ['线圈', '骨架绕制'],
      ['高耐压电容', '按承受功率选'],
      ['接线柱', '2 只'],
      ['防水外壳', '1 只'],
    ],
    links: [['滤波器基础', '/filters']],
    tests: [
      '用 VNA 看陷波频率与深度。',
      '装到振子上，验证对目标频段的抑制。',
    ],
    pitfalls: [
      '电容耐压与损耗直接决定能承受的功率。',
      '陷波深度与带宽是权衡，别一味求深。',
      '装进外壳后参数会漂，先粗调再细调。',
    ],
    notes: 'LC 并联谐振，抑制本地强台',
  },
];

/* crates/core/src/diy_projects.rs::DIY_STEPS（5 步，逐字照录）。 */
S9.DIY_STEPS = [
  ['选项目', '从天线 / 巴伦等低门槛项目入手，备齐工具与材料。'],
  ['算参数', '用站内计算器（天线长度、LC 谐振、巴伦匝数）确定尺寸。'],
  ['制作', '按图施工，焊接 / 压接牢固，留好调试余量。'],
  ['测量', '用驻波表 / 天线分析仪 / VNA 测量，逐步调整。'],
  ['记录', '记录尺寸与结果，形成可复现的制作笔记。'],
];

/* crates/core/src/diy_projects.rs::DIY_SAFETY（4 条，逐字照录）。短键只服务扫读。 */
S9.DIY_SAFETY = [
  { key: '高处', en: 'HEIGHT', text: '高处架设天线注意防坠落与防雷，雷雨天停止操作。' },
  { key: '发射', en: 'TX', text: '发射前确认天线驻波与匹配，避免损坏功放。' },
  { key: '高压', en: 'HV', text: '电容储能与高压电路注意放电后再触碰。' },
  { key: '法规', en: 'LAW', text: '遵守当地法规，控制发射功率与频段。' },
];

/* 筛选项与 core 的枚举一致；计数由真实集合长度现算。 */
S9.DIY_FILTERS = [
  {
    key: 'difficulty',
    label: '难度',
    en: 'DIFFICULTY',
    options: [
      { value: 'all', label: '全部' },
      { value: 'beginner', label: '入门' },
      { value: 'advanced', label: '进阶' },
    ],
  },
  {
    key: 'cost',
    label: '成本',
    en: 'COST',
    options: [
      { value: 'all', label: '全部' },
      { value: 'low', label: '低 · 百元内' },
      { value: 'mid', label: '中 · 数百元' },
    ],
  },
  {
    key: 'band',
    label: '波段',
    en: 'BAND',
    options: [
      { value: 'all', label: '全部' },
      { value: 'hf', label: '短波 HF' },
      { value: 'vhf-uhf', label: 'VHF / UHF' },
      { value: 'other', label: '不涉及射频' },
    ],
  },
  {
    key: 'instrument',
    label: '所需仪表',
    en: 'INSTRUMENTS',
    options: [
      { value: 'all', label: '全部' },
      { value: 'swr', label: '驻波表' },
      { value: 'vna', label: '天线分析仪 / VNA' },
      { value: 'multimeter', label: '万用表' },
    ],
  },
];

/* 站内资料链接落到设计板的具体板；外链保持外链。 */
S9.DIY_LINK_BOARDS = {
  '/antenna-diy': 'pg_antenna_diy',
  '/balun': 'pg_balun',
  '/filters': 'pg_filters',
};

/* ---------- 计数与派生 ---------- */
S9.DIY_COUNT = (() => {
  const projects = S9.DIY_PROJECTS;
  const uniq = new Set();
  const add = (s) => { if (s) uniq.add(s); };
  projects.forEach((p) => {
    add(p.name);
    add(p.notes);
    add(p.hours);
    p.bom.forEach(([item, how]) => { add(item); add(how); });
    p.links.forEach(([label]) => add(label));
    p.tests.forEach(add);
    p.pitfalls.forEach(add);
  });
  S9.DIY_STEPS.forEach(([name, desc]) => { add(name); add(desc); });
  S9.DIY_SAFETY.forEach((s) => add(s.text));
  const bom = projects.reduce((n, p) => n + p.bom.length, 0);
  const links = projects.reduce((n, p) => n + p.links.length, 0);
  const tests = projects.reduce((n, p) => n + p.tests.length, 0);
  const pitfalls = projects.reduce((n, p) => n + p.pitfalls.length, 0);
  const strings = projects.reduce((n, p) => n + 3 + p.bom.length * 2 + p.links.length + p.tests.length + p.pitfalls.length, 0)
    + S9.DIY_STEPS.length * 2 + S9.DIY_SAFETY.length;
  return {
    projects: projects.length,
    beginner: projects.filter((p) => p.difficulty === 'beginner').length,
    advanced: projects.filter((p) => p.difficulty === 'advanced').length,
    bom,
    links,
    tests,
    pitfalls,
    steps: S9.DIY_STEPS.length,
    safety: S9.DIY_SAFETY.length,
    strings,
    unique: uniq.size,
    filters: S9.DIY_FILTERS.reduce((n, f) => n + f.options.length, 0),
  };
})();

S9.diyOptionCount = (group, value) => {
  if (value === 'all') return S9.DIY_PROJECTS.length;
  if (group === 'instrument') {
    return S9.DIY_PROJECTS.filter((p) => p.instruments.includes(value)).length;
  }
  return S9.DIY_PROJECTS.filter((p) => p[group] === value).length;
};

S9.diyIsBought = (project, item) => S9.diyState.bought.has(`${project}|${item}`);

S9.diyBoughtCount = (project) => S9.DIY_PROJECTS
  .filter((p) => p.name === project)
  .reduce((n, p) => n + p.bom.filter(([item]) => S9.diyIsBought(project, item)).length, 0);

S9.diyActiveLabel = () => {
  const active = [];
  S9.DIY_FILTERS.forEach((f) => {
    const value = S9.diyState.filters[f.key];
    if (value === 'all') return;
    const option = f.options.find((o) => o.value === value);
    if (option) active.push(option.label);
  });
  return active.length ? active.join(' · ') : '全部条件';
};

S9.DIY_TEXT = {
  kicker: 'ADVANCED / DIY BUILD FLOOR',
  title: 'DIY 实战项目教程',
  en: 'HANDS-ON BUILD FLOOR',
  sub: '从入门到进阶的动手项目与通用流程',
  filter: '01 筛选台 / FILTER CONSOLE',
  orders: '02 工单册 / WORK ORDERS',
  flow: '03 制作流程 / BUILD FLOW',
  safety: '04 安全红线 / SAFETY LINES',
};

/* ---------- 渲染辅助 ---------- */
S9.diyProjectNo = (i) => `W${String(i + 1).padStart(2, '0')}`;

S9.diyBand = (key) => S9.DIY_BANDS[key] || S9.DIY_BANDS.other;

S9.diyInstrumentText = (p) => (p.instruments.length
  ? p.instruments.map((i) => S9.DIY_INSTRUMENTS[i].label).join(' · ')
  : '无需仪表');


S9.diyRosterRow = (p, i) => {
  const diff = S9.DIY_DIFFICULTY[p.difficulty];
  const cost = S9.DIY_COST[p.cost];
  const band = S9.diyBand(p.band);
  return `<div class="s9-diy-roster-row" data-tone="${band.tone}" role="listitem">
    <span class="s9-diy-roster-no s9-mono">${S9.diyProjectNo(i)}</span>
    <span class="s9-diy-roster-name">${escText(p.name)}</span>
    <span class="s9-diy-roster-meta s9-mono">${escText(diff.short)} · ${escText(cost.short)} · ${p.bom.length}</span>
    <i class="s9-diy-roster-band" aria-hidden="true"></i>
  </div>`;
};

S9.diyFilterGroup = (f) => `<div class="s9-diy-filter" data-diy-group="${f.key}">
  <div class="s9-diy-filter-head">
    <span class="s9-diy-filter-label">${escText(f.label)}</span>
    <span class="s9-diy-filter-en s9-mono">${escText(f.en)}</span>
  </div>
  <div class="s9-diy-filter-chips" role="group" aria-label="${escText(f.label)}">
    ${f.options.map((o) => {
      const on = S9.diyState.filters[f.key] === o.value;
      return F.chip(o.label, {
        sm: true,
        act: 'diy-filter',
        data: { diyGroup: f.key, diyValue: o.value },
        count: S9.diyOptionCount(f.key, o.value),
        on,
        extra: `aria-pressed="${on}"`,
      });
    }).join('')}
  </div>
</div>`;

S9.diyLink = (label, url) => {
  if (url.startsWith('https://')) {
    return `<a class="s9-diy-link" href="${escText(url)}" target="_blank" rel="noopener noreferrer">${escText(label)}<span class="s9-diy-ext s9-mono" aria-label="外部链接">EXT ↗</span></a>`;
  }
  const board = S9.DIY_LINK_BOARDS[url];
  return `<a class="s9-diy-link" href="#/${escText(board || 'pg_diy_projects')}" data-act="go" data-board="${escText(board || 'pg_diy_projects')}">${escText(label)}<span class="s9-diy-site s9-mono" aria-label="站内链接">SITE</span></a>`;
};

S9.diyBomRow = (p, item, how) => {
  const bought = S9.diyIsBought(p.name, item);
  const label = `已采购：${item} · ${how}`;
  return `<li class="s9-diy-bom-row">${F.choice(
    `<span class="s9-diy-bom-text"><b>${escText(item)}</b><i>${escText(how)}</i></span>`,
    {
      act: 'diy-check',
      state: bought ? 'on' : 'off',
      extra: `data-diy-check="bought" data-diy-project="${escText(p.name)}" data-diy-item="${escText(item)}" aria-label="${escText(label)}"`,
    },
  )}</li>`;
};

S9.diyOrder = (p, i) => {
  const no = S9.diyProjectNo(i);
  const id = `diy-${no.toLowerCase()}`;
  const diff = S9.DIY_DIFFICULTY[p.difficulty];
  const cost = S9.DIY_COST[p.cost];
  const band = S9.diyBand(p.band);
  const done = S9.diyState.done.has(p.name);
  const bought = S9.diyBoughtCount(p.name);
  const instruments = S9.diyInstrumentText(p);
  const links = p.links.length
    ? p.links.map(([label, url]) => S9.diyLink(label, url)).join('')
    : '<span class="s9-diy-none">0 条 · 没有公认出处，不凑数</span>';
  return `<article class="s9-diy-order" data-diy-card data-project="${escText(p.name)}" data-difficulty="${p.difficulty}" data-cost="${p.cost}" data-band="${p.band}" data-instruments="${p.instruments.join(' ')}" data-done="${done ? 1 : 0}" data-tone="${band.tone}" aria-labelledby="${id}">
    <header class="s9-diy-order-head">
      <span class="s9-diy-order-no s9-mono" aria-hidden="true">${no}</span>
      <div class="s9-diy-order-title">
        <h3 class="s9-diy-order-name" id="${id}">${escText(p.name)}</h3>
        <p class="s9-diy-order-notes">${escText(p.notes)}</p>
      </div>
      <div class="s9-diy-order-meta">
        <span class="s9-diy-badge" data-tone="${diff.tone}">${escText(diff.label)}</span>
        <span class="s9-diy-badge" data-tone="${cost.tone}">${escText(cost.label)}</span>
        <span class="s9-diy-badge s9-mono">工时 ${escText(p.hours)}</span>
        <span class="s9-diy-badge s9-diy-badge--band" data-tone="${band.tone}">${escText(band.label)}</span>
        <span class="s9-diy-order-flag s9-mono" data-done-flag aria-hidden="true">COMPLETE</span>
        <span class="s9-diy-order-state s9-mono" data-diy-state-text>${done ? 'DONE' : 'OPEN'}</span>
      </div>
    </header>
    <div class="s9-diy-order-body">
      <section class="s9-diy-bom" aria-labelledby="${id}-bom">
        <div class="s9-diy-block-head">
          <h4 id="${id}-bom">材料清单（BOM）</h4>
          <span class="s9-diy-block-meta s9-mono"><b data-diy-bom-count>${bought}</b> / ${p.bom.length} 已采购</span>
        </div>
        <ul class="s9-diy-bom-list">
          ${p.bom.map(([item, how]) => S9.diyBomRow(p, item, how)).join('')}
        </ul>
      </section>
      <div class="s9-diy-order-side">
        <section class="s9-diy-setup" aria-labelledby="${id}-setup">
          <div class="s9-diy-block-head">
            <h4 id="${id}-setup">施工条件</h4>
            <span class="s9-diy-block-meta s9-mono">SETUP</span>
          </div>
          <dl class="s9-diy-setup-list">
            <div class="s9-diy-setup-row">
              <dt>所需仪表</dt>
              <dd>${p.instruments.length
                ? p.instruments.map((x) => `<span class="s9-diy-instr">${escText(S9.DIY_INSTRUMENTS[x].label)}</span>`).join('')
                : '<span class="s9-diy-none">无需仪表</span>'}</dd>
            </div>
            <div class="s9-diy-setup-row">
              <dt>资料与原理图</dt>
              <dd class="s9-diy-links">${links}</dd>
            </div>
          </dl>
        </section>
        <section class="s9-diy-tests" aria-labelledby="${id}-tests">
          <div class="s9-diy-block-head">
            <h4 id="${id}-tests">测试步骤</h4>
            <span class="s9-diy-block-meta s9-mono">TESTS · ${p.tests.length}</span>
          </div>
          <ol class="s9-diy-test-list">${p.tests.map((t) => `<li>${escText(t)}</li>`).join('')}</ol>
        </section>
        <section class="s9-diy-pitfalls" aria-labelledby="${id}-pitfalls">
          <div class="s9-diy-block-head">
            <h4 id="${id}-pitfalls">常见问题</h4>
            <span class="s9-diy-block-meta s9-mono">PITFALLS · ${p.pitfalls.length}</span>
          </div>
          <ul class="s9-diy-pitfall-list">${p.pitfalls.map((t) => `<li>${escText(t)}</li>`).join('')}</ul>
        </section>
      </div>
    </div>
    <footer class="s9-diy-order-foot">
      <div class="s9-diy-order-progress">
        <span class="s9-diy-foot-label">备料进度</span>
        <div class="s9-diy-rail" data-diy-rail role="progressbar" aria-label="备料进度：${escText(p.name)}" aria-valuemin="0" aria-valuemax="${p.bom.length}" aria-valuenow="${bought}">
          ${F.progress(bought, -1, p.bom.length)}
        </div>
        <span class="s9-diy-foot-count s9-mono" data-diy-foot-count>${bought} / ${p.bom.length}</span>
      </div>
      <div class="s9-diy-done">
        ${F.choice('完成这个项目', {
          act: 'diy-check',
          state: done ? 'on' : 'off',
          extra: `data-diy-check="done" data-diy-project="${escText(p.name)}"`,
        })}
        <span class="s9-note">只记在本机 · 换设备不同步</span>
      </div>
    </footer>
  </article>`;
};

/* ---------- 页面板 ---------- */
S9.B.pg_diy_projects = () => {
  const C = S9.DIY_COUNT;
  const T = S9.DIY_TEXT;
  const contract = S9.routeDataContract('/diy-projects', 'advanced');
  const doneNow = S9.diyState.done.size;
  const boughtNow = S9.diyState.bought.size;

  const roster = `<aside class="s9-diy-roster" aria-label="工位目录：六张工单">
    <div class="s9-diy-roster-head">
      <span class="s9-mono">ROSTER · 工位目录</span>
      <b class="s9-mono">${String(C.projects).padStart(2, '0')}</b>
    </div>
    <div class="s9-diy-roster-list" role="list">${S9.DIY_PROJECTS.map(S9.diyRosterRow).join('')}</div>
    <div class="s9-diy-roster-foot">
      <div class="s9-diy-roster-progress">
        <div class="s9-diy-roster-split" aria-hidden="true"><i id="diy-done-bar" style="width:${Math.round(doneNow / C.projects * 100)}%"></i></div>
        <div class="s9-diy-roster-legend">
          <span><b class="s9-mono" id="diy-done-count">${doneNow}</b> / ${C.projects} 完成</span>
          <span><b class="s9-mono" id="diy-bought-count">${boughtNow}</b> / ${C.bom} 采购</span>
        </div>
      </div>
      <span class="s9-diy-roster-note">本机进度 · 零勾选不写存储</span>
    </div>
  </aside>`;

  const head = `<div class="s9-diy-head" ${S9.attrI(1)}>
    <div class="s9-diy-head-main">
      <span class="s9-diy-kicker s9-mono">${T.kicker}</span>
      <div class="s9-diy-title-row">
        <h2 class="s9-h s9-diy-title">${T.title}</h2>
        <span class="s9-diy-title-en s9-mono">${T.en}</span>
        <span class="s9-diy-count s9-mono">${C.projects} 张工单 · ${C.bom} 行材料 · ${C.tests} 道验收 · ${C.pitfalls} 个坑</span>
      </div>
      <p class="s9-diy-sub">${T.sub}</p>
      <p class="s9-diy-intro">六张工单、二十四行材料、十二道验收、十七个前人踩过的坑。成本只给档位，BOM 是典型配置、不指定型号；资料只收长期稳定的出处，没有公认出处的项目如实留空；采购与完成只记在本机。</p>
      <div class="s9-diy-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-diy-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">01</b>选工单</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">02</b>备料</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>制作</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">04</b>验收</span>
      </div>
      <div class="s9-diy-tags">
        ${F.tag(`STATIC · ${C.projects} 张工单`)}
        ${F.tag('LOCAL · 本机进度', { tone: 'green' })}
        ${F.tag('COST · 2026-10', { tone: 'gold' })}
        ${F.tag('FILTER · 4 轴', { tone: 'blue' })}
      </div>
      <p class="s9-diy-bound"><span class="s9-mono">SCOPE</span>本页不报价、不代购、不指定型号，也不保证外链长期可用；动手前先读 04 安全红线。</p>
    </div>
    <div class="s9-diy-head-side">${roster}</div>
  </div>`;

  const readout = `<div class="s9-diy-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('diy', String(C.projects).padStart(2, '0'), '张', '工单', `${C.beginner} 入门 + ${C.advanced} 进阶`, 'accent')}
    ${F.readoutCard('diy', String(C.bom).padStart(2, '0'), '行', '材料', 'BOM 典型配置', 'blue')}
    ${F.readoutCard('diy', String(C.tests).padStart(2, '0'), '道', '验收', '2 道 / 工单', 'green')}
    ${F.readoutCard('diy', String(C.pitfalls).padStart(2, '0'), '个', '常见问题', '前人踩过的坑', 'gold')}
  </div>`;

  const filters = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="diy-filter-h">筛选台：按难度、成本、波段与所需仪表筛选工单</h3>
    <div class="s9-panel-body s9-stack">
      <p class="s9-diy-intro-p">四项条件按 AND 叠加；每个选项后的数字是满足该条件的工单数，不是推荐度。成本只给档位，BOM 是典型配置。</p>
      <div class="s9-diy-filters" role="group" aria-label="按四项条件筛选工单">
        ${S9.DIY_FILTERS.map(S9.diyFilterGroup).join('')}
      </div>
      <div class="s9-diy-filter-result">
        <div class="s9-diy-filter-result-main" aria-live="polite">
          <span class="s9-diy-filter-result-label">筛选结果</span>
          <b class="s9-mono" id="diy-count">${String(C.projects).padStart(2, '0')} / ${String(C.projects).padStart(2, '0')}</b>
          <span class="s9-diy-filter-active" id="diy-active">全部条件</span>
        </div>
        ${F.btn('重置筛选', { act: 'diy-reset', variant: 'outline', small: true, noArrow: true })}
      </div>
      <div class="s9-diy-note-row">
        ${F.note('成本为按常见零售价估算的档位（2026-10 核对），价格随市场变动。')}
        ${F.note('进度与采购勾选只存本机。')}
      </div>
    </div>
  `, { className: 's9-diy-filter-panel', attrs: `aria-labelledby="diy-filter-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(T.filter, `4 轴 · AND · <span id="diy-panel-count">${String(C.projects).padStart(2, '0')} / ${String(C.projects).padStart(2, '0')}</span>`) })}`;

  const orders = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="diy-orders-h">工单册：六张 DIY 实战项目工单</h3>
    <div class="s9-panel-body s9-stack">
      <p class="s9-diy-intro-p">六张工单照 core 原序排列；编号只表示顺序，不表示难度或先后。每张工单四件事：备料、施工、验收、记录。</p>
      <div class="s9-diy-empty" id="diy-empty" role="status" hidden>
        <span class="s9-diy-empty-no s9-mono">NO RESULT</span>
        <h4>没有项目同时满足这些条件</h4>
        <p class="s9-note">四项条件按 AND 叠加。清除一项，或点下方重置；本页不补推荐项目、不补示例读数。</p>
        ${F.btn('重置筛选', { act: 'diy-reset', variant: 'outline', small: true, noArrow: true })}
      </div>
      <div class="s9-diy-orders" id="diy-orders">${S9.DIY_PROJECTS.map(S9.diyOrder).join('')}</div>
      <div class="s9-diy-foot">${F.note('6 张工单的名称 / 要点 / 难度 / 成本 / 工时 / 波段 / 仪表，24 行 BOM，6 条资料，12 道验收与 17 个常见问题逐字照录 ham_web_core::diy_projects::DIY_PROJECTS；工位号、筛选计数、进度格与短键是呈现派生。')}</div>
    </div>
  `, { className: 's9-diy-orders-panel', attrs: `aria-labelledby="diy-orders-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(T.orders, `${C.projects} 张 · core 原序 · 编号只表示顺序`) })}`;

  const flow = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="diy-flow-h">通用制作流程五步</h3>
    <div class="s9-panel-body s9-stack">
      <p class="s9-diy-intro-p">五步是通用流程；每张工单的测试步骤与常见问题才是该项目的验收口径。</p>
      <ol class="s9-diy-flow">
        ${S9.DIY_STEPS.map(([name, desc], i) => `<li class="s9-diy-flow-step" data-tone="${['accent', 'blue', 'green', 'gold', 'violet'][i]}">
          <span class="s9-diy-flow-no s9-mono" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
          <h4 class="s9-diy-flow-name">${escText(name)}</h4>
          <p class="s9-diy-flow-desc">${escText(desc)}</p>
        </li>`).join('')}
      </ol>
      <div class="s9-diy-foot">${F.note('5 步名称与说明逐字照录 ham_web_core::diy_projects::DIY_STEPS；站内计算器属于 /tools 等页面，本页只写流程，不代算。')}</div>
    </div>
  `, { className: 's9-diy-flow-panel', attrs: `aria-labelledby="diy-flow-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(T.flow, `${C.steps} 步 · 通用流程 · 原文照录`) })}`;

  const safety = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="diy-safety-h">制作安全提醒四条</h3>
    <div class="s9-panel-body s9-stack">
      <div class="s9-diy-safety" role="list">
        ${S9.DIY_SAFETY.map((s, i) => `<div class="s9-diy-safety-item" role="listitem">
          <span class="s9-diy-safety-no s9-mono" aria-hidden="true">S${i + 1}</span>
          <span class="s9-diy-safety-key">${escText(s.key)}</span>
          <p class="s9-diy-safety-text">${escText(s.text)}</p>
          <span class="s9-diy-safety-en s9-mono" aria-hidden="true">${escText(s.en)}</span>
        </div>`).join('')}
      </div>
      ${F.alert('安全提醒照原文逐条排列，不替代当地法规、设备手册与现场判断；高处、发射、高压三类操作没有把握时先停下来问人。', { tone: 'warn' })}
    </div>
  `, { className: 's9-diy-safety-panel', attrs: `aria-labelledby="diy-safety-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(T.safety, `${C.safety} 条 · 原文照录 · 先读再动手`) })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['6 张工单', '名称 / 要点 / 难度 / 成本 / 工时 / 波段 / 仪表逐字显示', '数据事实'],
    ['4 项筛选', '难度 2 + 成本 2 + 波段 3 + 仪表 3，另各 1 个「全部」', '呈现派生'],
    ['筛选无结果', 'NO RESULT + 重置；不补项目、不补示例读数', '空态'],
    ['24 行 BOM', '5 + 4 + 4 + 3 + 4 + 4；每行可勾「已采购」', '数据事实'],
    ['6 条资料', '2 + 1 + 1 + 1 + 0 + 1；CW 练习器 0 条', '数据事实'],
    ['12 道验收', '2 道 / 工单；编号 01–02', '数据事实'],
    ['17 个常见问题', '3 + 3 + 3 + 3 + 2 + 3', '数据事实'],
    ['5 步流程', '选项目 → 算参数 → 制作 → 测量 → 记录', '数据事实'],
    ['4 条安全', '高处 / 发射 / 高压 / 法规，原文逐条', '数据事实'],
    ['本机进度', '默认 0 / 6 完成、0 / 24 采购；零勾选删 key', '本地存储'],
    ['无需仪表', 'RTL-SDR 接收机显示「无需仪表」', '数据事实'],
    ['无资料', 'CW 练习器显示「0 条 · 没有公认出处，不凑数」', '缺席'],
    ['页尾自测', '/diy-projects 不在 TOPIC_TOPS，整块不出现', '缺席'],
    ['相关主题', 'related::RELATED 未登记，整块不出现', '缺席'],
    ['溯源', 'DiyProjectsPage 未挂 ProvenanceNote', '缺席'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
    ['窄屏', '筛选单列、工单单列、BOM 全宽，长句不截断', '版式状态'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('缺席') || n.includes('状态') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：6 个项目、5 步流程与 4 条安全都是编译期常量，页面不发请求。筛选可产生 0 结果；本机进度默认为空，零勾选时不写 localStorage。', { tone: 'info' })}
      <div class="s9-diy-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自筛选与本地进度：筛选无结果时不补推荐项目；进度为零时不补假勾选。页尾自测、相关主题与溯源都未登记，不画空壳。')}
    `, { className: 's9-diy-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态数据 + 本机进度`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-diy-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-diy-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-diy-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左侧文字 + 右侧 380px 工位目录；4 项读数一行；筛选 4 列；工单正文 BOM | 施工 / 验收 / 坑；流程 5 列；安全 2×2。')}
      ${layoutCard('平板', 'blue', '901–1024px', '页头纵排，工位目录整宽；读数 2×2；筛选 2×2；工单正文仍两栏；流程 3/2；安全 2 列。')}
      ${layoutCard('窄屏', 'blue', '≤ 900px', '工单正文单列，BOM 全宽；≤ 720 时筛选单列、工单头折行、流程与安全各 1 列；长句换行不截断。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持 6 张工单、24 行 BOM、12 道验收与 17 个坑；长句换行不截断，页面与卡片内都不横向滚。')}
    </div>
    <div class="s9-diy-layouts-foot">${F.note('本页有筛选与本机进度两处交互，没有搜索、排序、详情、收藏、导出、打印或第二个题库；「状态」只画筛选结果、进度与版式重排。')}</div>
  `, { className: 's9-diy-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 一条阅读顺序') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-diy-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 wrench / 分组 advanced / 签名 read', 'registry.rs · interaction.rs · shell.json', F.badge('已登记', 'accent')],
          [F.mono('项目条目'), `${C.projects} 条 × 11 字段：名称 / 难度 / 成本 / 工时 / 波段 / 仪表 / BOM / 资料 / 测试 / 常见问题 / 要点`, 'ham_web_core::diy_projects::DIY_PROJECTS', F.badge('静态数据', 'accent')],
          [F.mono('BOM'), `${C.bom} 行 × 2 字段：材料 / 用量或说明`, 'ham_web_core::diy_projects::DIY_PROJECTS', F.badge('静态数据', 'accent')],
          [F.mono('资料'), `${C.links} 条 × 2 字段：名称 / 站内路径或 https；CW 练习器 0 条`, 'ham_web_core::diy_projects::DIY_PROJECTS', F.badge('静态数据', 'accent')],
          [F.mono('测试步骤'), `${C.tests} 条：2 道 / 工单`, 'ham_web_core::diy_projects::DIY_PROJECTS', F.badge('静态数据', 'accent')],
          [F.mono('常见问题'), `${C.pitfalls} 条：3 + 3 + 3 + 3 + 2 + 3`, 'ham_web_core::diy_projects::DIY_PROJECTS', F.badge('静态数据', 'accent')],
          [F.mono('通用流程'), `${C.steps} 步 × 2 字段：步骤 / 说明`, 'ham_web_core::diy_projects::DIY_STEPS', F.badge('静态数据', 'accent')],
          [F.mono('安全提醒'), `${C.safety} 条`, 'ham_web_core::diy_projects::DIY_SAFETY', F.badge('静态数据', 'accent')],
          [F.mono('成本口径'), '档位只给低 / 中；核对日期 2026-10', 'ham_web_core::diy_projects::COST_CHECKED_ON', F.badge('静态数据', 'accent')],
          [F.mono('筛选'), `${C.filters} 个选项：难度 / 成本 / 波段 / 仪表；四项 AND`, 'ham_web_core::diy_projects::DiyFilters::matches', F.badge('派生')],
          [F.mono('本机进度'), '项目完成 + BOM 已采购；key `diy-progress`；零勾选删 key', 'localStorage · DiyProgressBook', F.badge('本地存储', 'accent')],
          [F.mono('站内搜索'), `${C.projects} 条：项目名 + 要点`, 'core::search::push("/diy-projects")', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.strings} 段原文（${C.unique} 唯一）；项目名 / BOM / 资料 / 测试 / 坑 / 流程 / 安全走知识库词典`, 'data/knowledge-i18n/{en,es}/diy_projects.json + data/i18n/{zh,en,es}/diy.json', F.badge('译文层')],
          [F.mono('页尾自测'), '0 题：/diy-projects 不在 TOPIC_TOPS', 'topic_quiz::TOPIC_TOPS 未登记', F.badge('缺席')],
          [F.mono('相关主题'), '0 条：RELATED 未登记 /diy-projects', 'core::related::RELATED', F.badge('缺席')],
          [F.mono('溯源'), '无', 'DiyProjectsPage 未挂 ProvenanceNote', F.badge('无')],
          [F.mono('空态策略'), '常量恒非空（6 项目 / 5 步 / 4 条安全）；筛选可空；进度默认空', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '只写 `diy-progress`；不写 URL / 不发请求 / 不代理外链', '页面只读 + 本地勾选', F.badge('本地只读', 'accent')],
          [F.mono('工具边界'), '/antenna-diy · /balun · /filters 是相邻页；/tools 计算器不代算', '本页不复制这些页面的读数', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = 6 × 3 + 24 × 2 + 6 + 12 + 17 + 5 × 2 + 4 = ${C.strings}；其中 ${C.unique} 段唯一。工位号、筛选计数、进度格、COMPLETE 旗与短键都是版式层，不改写任何原文。`)}
    ${F.note('本页不请求题库、不读日志、不检查外链可用性；页尾自测与相关主题由路由外壳追加，本路由未登记，因此不出现。')}
  `, { className: 's9-diy-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 四个只显示选中值的下拉，6 个项目卡直接开始', '页头 + **380px 工位目录** + 4 项读数 + **01 筛选台**；先看到 6 张工单、24 行材料与进度口径'],
    ['筛选', '4 个 `SimpleSelect`，标签只在 aria-label 里；无计数、无重置、无空态', '**4 组带标签 chip** + 每项计数 + 结果条 + 重置 + NO RESULT；AND 口径显性'],
    ['项目呈现', '2 列密排卡：名称 / 难度 · 成本 · 工时一行小字，BOM / 资料 / 测试 / 坑连续堆叠', '**6 张全宽工单**：W01–W06 / 名称 / 要点 / 难度 / 成本 / 工时 / 波段 / COMPLETE；正文 BOM | 施工 / 验收 / 坑'],
    ['BOM 与进度', '每行一个采购勾，卡底一个完成勾；页级看不到总数', '**BOM 计数 + 进度格 + 完成旗**；工位目录再给 0 / 6 完成与 0 / 24 采购；仍只存本机'],
    ['成本口径', '一行 12px 灰字夹在筛选与卡片之间', '筛选台内**独立口径行** + 页头 COST · 2026-10 标签 + 每张工单的档位徽标'],
    ['资料', '没有资料的卡整块不画，读者不知道是缺失还是没渲染', '显式写「**0 条 · 没有公认出处，不凑数**」；站内 / 外链分别标 SITE / EXT ↗'],
    ['仪表', '只有 tooltip 的小标签，无仪表时整行空白', '施工条件行显式写「**无需仪表**」或仪表列表，并成为筛选轴'],
    ['流程与安全', '页尾 5 步 + 4 条 bullet，与卡片同级', '**03 五站流程 + 04 四道安全红线**；编号与短键只服务扫读，原文保留'],
    ['视觉', '文档式卡片，缺少「动手制作」的工位感', '**工坊工单**：工位号 / 波段边色 / 格线 / 勾选 / 进度格；HF / VHF·UHF / 其他三色只表示波段'],
    ['手机', '2 列卡在窄屏变单列，卡内仍是长文档', '筛选单列、工单单列、BOM 全宽、资料 / 测试 / 坑依次堆叠；长句换行不截断，不横向滚'],
    ['能力', '6 项目 + 4 筛选 + BOM / 资料 / 测试 / 坑 + 本地进度', '**一条不多**：无搜索 / 排序 / 收藏 / 详情 / 报价 / 型号 / 下载 / 评分 / 第二个题库'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-diy-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页尺寸与逐项对照见 docs/design/modern/s9-diy-projects-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-diy-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 11 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-diy-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 工位目录 + 读法）→ 4 项读数 → 01 筛选台 → 02 工单册 → 03 制作流程 → 04 安全红线 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.chip · F.choice · F.tag · F.badge · F.progress · F.table · F.alert · F.note'],
          ['差异清单', `本页 = ${C.projects} 个项目 × 11 字段 + ${C.bom} 行 BOM + ${C.links} 条资料 + ${C.tests} 道验收 + ${C.pitfalls} 个坑 + ${C.steps} 步 + ${C.safety} 条安全 + 4 轴筛选；进度写本机。`],
          ['相邻页面', '/antenna-diy 天线 DIY；/balun 巴伦；/filters 滤波器；/open-source 开源项目与 DIY 索引；/tools 计算器；/nec 天线求解。本页只做项目工单与流程。'],
          ['覆盖路由', '/diy-projects · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-diy-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · BUILD FLOOR', 'advanced 族 · 静态数据 + 本机进度') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-diy-page">
    ${head}
    ${readout}
    ${filters}
    ${orders}
    ${flow}
    ${safety}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
