/* S9 CONSOLE · s9/src/pages/pg_spectrum_admin.js · 频谱管理（/spectrum-admin）页面级板
   功能基线：crates/app/src/pages/spectrum_admin.rs（KnowledgePage + 1 个步骤区块 + 3 个概念区块
   + 2 条 ProvenanceNote：regulations / rr）
   + crates/core/src/spectrum_admin.rs::{MONITORING_STEPS 8 对, RR_STRUCTURE 5 对,
     SHARING_RULES 5 对, ASSIGNMENT_FLOW 5 对}
   + 路由外壳追加的「相关主题」4 条（/radio-law /regulations /frequencies /rfi）；
     本路由不在 topic_quiz::TOPIC_TOPS，页尾不出现自测。
   版面：页头（身份 + 条款索引带 + 四步读法）→ 5 项读数
        → 01 查处链路（A/B/C 三阶段 + 01–08 站卡）
        → 02 ITU 条款栈（3 条 + 附录 + 读法注）
        → 03 共用条件（S1 地位 + S2–S5 对象）
        → 04 许可与指配（双通道 + 05 汇合）
        → 05 页尾（自测 0 / 相关 4 / 溯源 2）
        → 状态 / 版式 / 契约 / 改版 / 族级。

   46 段原文（8 × 2 + 5 × 2 + 5 × 2 + 5 × 2）是 core 的逐字快照；
   阶段分组、01–08 / S1–S5 / A1–A5 编号、条号 chip、频段摘词、双通道与页头索引只服务扫读，
   不新增条文、款号、频段边界、期限或个案判断。
   真实口径与差异见 docs/design/modern/s9-spectrum-admin-page-redesign.md。 */

/* crates/core/src/spectrum_admin.rs::MONITORING_STEPS（8 条：标题 / 说明逐字照录）。
   phase 只按「谁在做什么」归三段；key 只摘原句；arts 只抄原句括号里的条号。
   条号不补全名、不展开条文（条文全文在 /radio-law）。 */
S9.SPA_STEPS = [
  {
    no: '01',
    id: 'monitor',
    phase: 'intake',
    tone: 'blue',
    glyph: 'monitor',
    title: '日常监测',
    en: 'ROUTINE MONITORING',
    key: '定期检查检测 · 频率使用与在用台站',
    arts: ['56'],
    text: '无线电管理机构定期对频率使用情况与在用台站进行检查检测（《中华人民共和国无线电管理条例》第五十六条）。',
  },
  {
    no: '02',
    id: 'complaint',
    phase: 'intake',
    tone: 'blue',
    glyph: 'complaint',
    title: '干扰投诉',
    en: 'COMPLAINT',
    key: '及时处理并告知投诉人',
    arts: ['65'],
    text: '依法设台受到有害干扰的，可向无线电管理机构投诉；受理机构应当及时处理并告知投诉人（第六十五条）。',
  },
  {
    no: '03',
    id: 'locate',
    phase: 'judge',
    tone: 'gold',
    glyph: 'locate',
    title: '干扰定位',
    en: 'LOCATING',
    key: '查找干扰源与未经许可设台',
    arts: ['57'],
    text: '国家无线电监测中心与省级监测站实施监测，查找干扰源与未经许可设台（第五十七条）。',
  },
  {
    no: '04',
    id: 'principles',
    phase: 'judge',
    tone: 'gold',
    glyph: 'scales',
    title: '处理原则',
    en: 'SETTLEMENT PRINCIPLES',
    key: '频带外让频带内 · 次要业务让主要业务',
    arts: ['65'],
    text: '频带外让频带内、次要业务让主要业务、后用让先用、无规划让有规划（第六十五条）。',
  },
  {
    no: '05',
    id: 'remedy',
    phase: 'act',
    tone: 'accent',
    glyph: 'reduce',
    title: '责令消除',
    en: 'ORDERED REMEDIES',
    key: '维修发射设备 · 校准频率 · 降低功率 · 暂停发射',
    arts: ['66'],
    text: '可要求维修发射设备、校准频率或降低功率；无法消除有害干扰的可责令暂停发射（第六十六条）。',
  },
  {
    no: '06',
    id: 'seize',
    phase: 'act',
    tone: 'red',
    glyph: 'seal',
    title: '非法处置',
    en: 'ILLEGAL OPERATIONS',
    key: '暂扣设备 · 查封台站 · 技术性阻断措施',
    arts: ['67'],
    text: '对非法发射活动可暂扣设备或查封台站，必要时采取技术性阻断措施（第六十七条）。',
  },
  {
    no: '07',
    id: 'protect',
    phase: 'act',
    tone: 'green',
    glyph: 'shield',
    title: '特别保护',
    en: 'SPECIAL PROTECTION',
    key: '导航 · 遇险救助 · 立即消除',
    arts: ['64'],
    text: '无线电导航、遇险救助等涉及人身安全的频率予以特别保护，干扰应当立即消除（第六十四条）。',
  },
  {
    no: '08',
    id: 'crime',
    phase: 'act',
    tone: 'violet',
    glyph: 'badge',
    title: '涉嫌犯罪',
    en: 'SUSPECTED CRIME',
    key: '通报公安机关 · 配合调查',
    arts: ['67'],
    text: '监测检查中发现涉嫌违法犯罪的，及时通报公安机关并配合调查（第六十七条）。',
  },
];

/* 三段读法：只按动作分组，不改 core 顺序（01–02 / 03–04 / 05–08）。 */
S9.SPA_PHASES = [
  {
    key: 'intake',
    letter: 'A',
    name: '发现与受理',
    en: 'INTAKE',
    count: '2 步',
    tone: 'blue',
    hint: '监测把情况带进来，投诉把受害方带进来。',
  },
  {
    key: 'judge',
    name: '定位与判定',
    letter: 'B',
    en: 'LOCATE & RULE',
    count: '2 步',
    tone: 'gold',
    hint: '先找到源，再按四条「让」原则判定。',
  },
  {
    key: 'act',
    letter: 'C',
    name: '处置与保护',
    en: 'ENFORCE & PROTECT',
    count: '4 步',
    tone: 'red',
    hint: '处置、强制、特别保护与涉罪移送。',
  },
];

/* crates/core/src/spectrum_admin.rs::RR_STRUCTURE（5 条逐字照录）。
   code / leaf / key 只从原句摘词；第 5 条是原文自带的读法，单列成注。 */
S9.SPA_RR = [
  {
    id: 'terms',
    no: 'A1',
    code: '1',
    tone: 'violet',
    kind: 'article',
    glyph: 'treaty',
    title: '第 1 条 · 术语',
    en: 'ARTICLE 1 · TERMS',
    leaf: '1.56',
    key: '自我训练 · 相互通信 · 技术研究',
    text: '1.56 给出「业余业务」与「卫星业余业务」的定义 —— 业余业务是业余爱好者为自我训练、相互通信和技术研究而进行的无线电通信业务。',
  },
  {
    id: 'allocation',
    no: 'A5',
    code: '5',
    tone: 'violet',
    kind: 'article',
    glyph: 'table',
    title: '第 5 条 · 频率划分表',
    en: 'ARTICLE 5 · ALLOCATIONS',
    leaf: '5.282 脚注',
    key: '附加划分 · 功率限制 · 以脚注为准',
    text: '全球频率划分表；业余频段的**脚注**（如 5.282）给出各区域/国家的附加划分与功率限制。',
  },
  {
    id: 'amateur',
    no: 'A25',
    code: '25',
    tone: 'violet',
    kind: 'article',
    glyph: 'operator',
    title: '第 25 条 · 业余业务',
    en: 'ARTICLE 25 · AMATEUR SERVICE',
    leaf: '专条',
    key: '操作者能力 · 遇险与救灾 · 与别国业余台',
    text: '业余业务的专条：操作者能力、遇险与救灾通信、与别国业余台通信等要求集中在此。',
  },
  {
    id: 'appendix',
    no: 'AP',
    code: 'AP',
    tone: 'blue',
    kind: 'appendix',
    glyph: 'appendix',
    title: '附录',
    en: 'APPENDICES',
    leaf: '操作性附录',
    key: '呼号序列 · 频率划分表附表',
    text: '呼号序列（前缀划分）、频率划分表附表等操作性附录。',
  },
  {
    id: 'method',
    no: 'NOTE',
    code: 'NOT',
    tone: 'gold',
    kind: 'note',
    glyph: 'note',
    title: '定位方法',
    en: 'HOW TO LOOK THINGS UP',
    leaf: '读法',
    key: '以原文为准 · 不转写款号',
    text: '条款细则以 ITU《无线电规则》原文为准；本站只整理结构，不凭记忆转写具体款号。',
  },
];

/* crates/core/src/spectrum_admin.rs::SHARING_RULES（5 条逐字照录）。
   S1 是多数频段的通用地位，S2–S5 是四个具体共用对象；band 只从原句摘词。 */
S9.SPA_SHARING = [
  {
    no: 'S1',
    id: 'secondary',
    tone: 'gold',
    kind: 'status',
    glyph: 'scales',
    name: '次要业务地位',
    en: 'SECONDARY STATUS',
    band: '多数业余频段',
    key: '不得有害干扰 · 不得要求保护',
    text: '多数业余频段与其它业务共用，且业余多为**次要业务**：不得对主要业务造成有害干扰，也不得要求保护免受主要业务干扰。',
  },
  {
    no: 'S2',
    id: 'broadcast',
    tone: 'blue',
    kind: 'object',
    glyph: 'broadcast',
    name: '与广播业务',
    objectLabel: '广播',
    en: 'BROADCASTING',
    band: '7 MHz 附近 · 7200–7300 kHz',
    key: '区域差异 · 以脚注为准',
    text: '7 MHz 附近与广播共用（如 7200–7300 kHz 的区域差异），以划分表脚注为准。',
  },
  {
    no: 'S3',
    id: 'fixed',
    tone: 'blue',
    kind: 'object',
    glyph: 'fixed',
    name: '与固定 / 移动业务',
    objectLabel: '固定 / 移动',
    en: 'FIXED / MOBILE',
    band: '多数短波频段',
    key: '功率与时段受脚注限制',
    text: '多数短波频段与固定、移动业务共用，功率与时段常受脚注限制。',
  },
  {
    no: 'S4',
    id: 'ism',
    tone: 'red',
    kind: 'object',
    glyph: 'ism',
    name: '与 ISM 共用',
    objectLabel: 'ISM',
    en: 'ISM EQUIPMENT',
    band: '2.4 GHz 等',
    key: 'ISM 不受无线电管理约束',
    text: '2.4 GHz 等频段与工业、科学、医疗（ISM）设备共用 —— ISM 设备不受无线电管理约束，业余台不得对其要求保护。',
  },
  {
    no: 'S5',
    id: 'satellite',
    tone: 'violet',
    kind: 'object',
    glyph: 'satellite',
    name: '卫星业余业务',
    objectLabel: '卫星',
    en: 'AMATEUR SATELLITE',
    band: '卫星频段 · 上行子段',
    key: '与地面业余共用',
    text: '卫星业余业务频段与地面业余共用，上行受限于特定子段；细则以 ITU RR 与各卫星协会为准。',
  },
];

/* crates/core/src/spectrum_admin.rs::ASSIGNMENT_FLOW（5 条逐字照录）。
   lane 只重排位置：01–02 业余通道、03–04 其它业务通道、05 汇合；编号仍是 core 顺序。 */
S9.SPA_ASSIGN = [
  {
    no: '01',
    id: 'exempt',
    lane: 'amateur',
    tone: 'blue',
    glyph: 'stamp',
    name: '免频率许可',
    en: 'NO FREQUENCY LICENCE',
    arts: ['14'],
    readout: '免办频率许可 · 仍须电台执照',
    text: '业余无线电台使用的频率依法免办频率使用许可（《中华人民共和国无线电管理条例》第十四条第一项），但设台仍须取得电台执照。',
  },
  {
    no: '02',
    id: 'station',
    lane: 'amateur',
    tone: 'blue',
    glyph: 'badge',
    name: '设台申请',
    en: 'STATION LICENCE',
    arts: ['27', '32'],
    readout: '台址 · 频率 · 功率 · 有效期',
    text: '设置、使用业余电台向无线电管理机构申请电台执照；执照载明台址、频率、功率、有效期与使用要求（第二十七条、第三十二条）。',
  },
  {
    no: '03',
    id: 'service',
    lane: 'service',
    tone: 'green',
    glyph: 'document',
    name: '其它业务的频率许可',
    en: 'FREQUENCY LICENCE',
    arts: ['15'],
    readout: '用途 · 方案 · 人员 · 无有害干扰',
    text: '非业余频率的使用需取得频率使用许可：须有明确用途、技术方案可行、有专业人员、不产生有害干扰（第十五条）。',
  },
  {
    no: '04',
    id: 'review',
    lane: 'service',
    tone: 'green',
    glyph: 'clock',
    name: '审查与期限',
    en: 'REVIEW & DURATION',
    arts: ['16', '19'],
    readout: '20 个工作日 · 不超过 10 年',
    text: '频率许可自受理起 20 个工作日内审查（第十六条）；许可期限不超过 10 年（第十九条）。',
  },
  {
    no: '05',
    id: 'assignment',
    lane: 'junction',
    tone: 'accent',
    glyph: 'assign',
    name: '指配',
    en: 'ASSIGNMENT',
    arts: [],
    readout: '许可 = 能不能用 · 指配 = 用哪段',
    text: '许可是「能不能用」，指配是「用哪段」—— 管理机构在许可范围内指配具体频率，颁发频率使用许可证。',
  },
];

/* 两条通道：只给 01–02 / 03–04 起名，不改条目。 */
S9.SPA_LANES = [
  {
    key: 'amateur',
    tag: '通道 A',
    name: '业余台',
    en: 'AMATEUR STATION',
    tone: 'blue',
    note: '免频率许可，但设台仍须电台执照。',
    steps: ['01', '02'],
  },
  {
    key: 'service',
    tag: '通道 B',
    name: '其它业务',
    en: 'OTHER SERVICES',
    tone: 'green',
    note: '非业余频率：先许可，再审查期限。',
    steps: ['03', '04'],
  },
];

/* 页头条款索引：条号只从 46 段原文的括号里抄出，不展开条文。
   articles 去重升序，cites 是出现次数（第 65 / 67 条各出现两次）。 */
S9.SPA_INDEX = (() => {
  const uniqueSorted = (arts) => [...new Set(arts)].sort((a, b) => Number(a) - Number(b));
  const enforce = S9.SPA_STEPS.flatMap(s => s.arts);
  const assign = S9.SPA_ASSIGN.flatMap(a => a.arts);
  return {
    domestic: [
      { key: 'enforce', name: '查处', tone: 'blue', articles: uniqueSorted(enforce), cites: enforce.length },
      { key: 'assign', name: '申请', tone: 'green', articles: uniqueSorted(assign), cites: assign.length },
    ],
    itU: [
      { code: '1', name: '第 1 条' },
      { code: '5', name: '第 5 条' },
      { code: '25', name: '第 25 条' },
      { code: 'AP', name: '附录' },
    ],
  };
})();

/* 条号 → 原文里的位置（只用于 title / aria-label，不新增条文内容）。 */
S9.SPA_ARTICLE_MAP = {
  56: '日常监测',
  57: '干扰定位',
  64: '特别保护',
  65: '干扰投诉 / 处理原则',
  66: '责令消除',
  67: '非法处置 / 涉嫌犯罪',
  14: '免频率许可',
  15: '其它业务的频率许可',
  16: '审查与期限',
  19: '审查与期限',
  27: '设台申请',
  32: '设台申请',
};

/* 页尾：自测未登记、相关主题 4 条（外壳）、溯源 2 行（页面自带）。 */
S9.SPA_AFTER = {
  quiz: {
    count: 0,
    state: '不出现',
    note: '/spectrum-admin 不在 topic_quiz::TOPIC_TOPS；TopicQuiz 对无映射路由整块不渲染。',
  },
  related: [
    { board: 'pg_radio_law', path: '/radio-law', label: '法规原文库' },
    { board: 'pg_regulations', path: '/regulations', label: '法规与管理' },
    { board: 'pg_frequencies', path: '/frequencies', label: '频率使用' },
    { board: 'pg_rfi', path: '/rfi', label: '干扰与射频干扰' },
  ],
  provenance: [
    {
      domain: 'regulations',
      source: '《中华人民共和国无线电管理条例》（国务院、中央军委令第672号）与《业余无线电台管理办法》（工信部令第67号）',
      checked: '2026-10',
    },
    {
      domain: 'rr',
      source: 'ITU《无线电规则》（Radio Regulations）',
      checked: '2026-10',
    },
  ],
};

S9.SPA_TEXT = {
  kicker: 'ADVANCED / SPECTRUM GOVERNANCE',
  title: '频谱管理',
  en: 'SPECTRUM MANAGEMENT',
  sub: '干扰查处流程 · ITU 条款结构 · 共用细则 · 频率申请与指配',
  chain: '01 查处链路 / ENFORCEMENT CHAIN',
  rr: '02 ITU 条款栈 / RR STRUCTURE',
  sharing: '03 共用条件 / SHARING CONDITIONS',
  assign: '04 许可与指配 / LICENCE & ASSIGNMENT',
  after: '05 页尾 / AFTER',
};

S9.SPA_COUNT = (() => {
  const articles = [
    ...S9.SPA_STEPS.flatMap(s => s.arts),
    ...S9.SPA_ASSIGN.flatMap(a => a.arts),
  ];
  const uniqueArticles = new Set(articles);
  return {
    steps: S9.SPA_STEPS.length,
    phases: S9.SPA_PHASES.length,
    rr: S9.SPA_RR.length,
    rrArticles: S9.SPA_RR.filter(r => r.kind === 'article').length,
    sharing: S9.SPA_SHARING.length,
    assign: S9.SPA_ASSIGN.length,
    articles: uniqueArticles.size,
    cites: articles.length,
    segments:
      S9.SPA_STEPS.length * 2
      + S9.SPA_RR.length * 2
      + S9.SPA_SHARING.length * 2
      + S9.SPA_ASSIGN.length * 2,
    unique: new Set([
      ...S9.SPA_STEPS.flatMap(s => [s.title, s.text]),
      ...S9.SPA_RR.flatMap(r => [r.title, r.text]),
      ...S9.SPA_SHARING.flatMap(s => [s.name, s.text]),
      ...S9.SPA_ASSIGN.flatMap(a => [a.name, a.text]),
    ]).size,
    keys: 46,
    searchContent: 9,
    quiz: 0,
    related: S9.SPA_AFTER.related.length,
    provenance: S9.SPA_AFTER.provenance.length,
  };
})();

/* ---------- 字形：只画对象，不标频率、读数、机构或期限 ---------- */
S9.spaGlyph = (kind) => {
  const open = '<svg class="s9-spa-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    monitor: '<path d="M4 18V9M9 18V5M14 18v-6M19 18V7"/><path d="M3 21h18"/><circle cx="19" cy="4" r="1.4"/>',
    complaint: '<path d="M4 5h12v9H9l-5 4z"/><path d="M16 8h4v12l-4-3h-6"/><path d="M10 8v3M10 13.2v.1"/>',
    locate: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    scales: '<path d="M12 4v16M7 20h10"/><path d="M4 7h16"/><path d="M4 7l-2 5a3 3 0 0 0 6 0zM20 7l-2 5a3 3 0 0 0 6 0z"/>',
    reduce: '<path d="M4 18h16"/><path d="M12 4v10"/><path d="M8 10l4 4 4-4"/><path d="M7 14l-3 4M17 14l3 4"/>',
    seal: '<rect x="5" y="4" width="14" height="14" rx="2"/><path d="M9 4v3h6V4"/><circle cx="12" cy="11" r="2.2"/><path d="M8 21h8"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.6 7.8-8 9-4.4-1.2-8-4-8-9V6z"/><path d="M8.5 12h7M12 9.5v5"/>',
    badge: '<circle cx="12" cy="9" r="5"/><path d="M8.5 13.5L7 21l5-2.4L17 21l-1.5-7.5"/><path d="M10 9l1.5 1.5L14 8"/>',
    treaty: '<path d="M5 3h11l3 3v15H5z"/><path d="M16 3v3h3"/><path d="M8 9h8M8 12h8M8 15h5"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 9h18M3 14h18M9 4v16M15 4v16"/>',
    operator: '<circle cx="12" cy="7" r="3"/><path d="M5 21a7 7 0 0 1 14 0"/><path d="M18 4l3 3M21 4l-3 3"/>',
    appendix: '<path d="M6 3h12v18H6z"/><path d="M9 3v18"/><path d="M12 8h3M12 12h3M12 16h3"/>',
    note: '<path d="M5 4h14v16H5z"/><path d="M8 8h8M8 11h8M8 14h5"/><circle cx="17" cy="18" r="3"/><path d="M17 16.6v1.8l1.2.8"/>',
    broadcast: '<circle cx="12" cy="12" r="2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4"/><path d="M4.9 4.9a10 10 0 0 0 0 14.2M19.1 4.9a10 10 0 0 1 0 14.2"/>',
    fixed: '<path d="M4 20V8h6v12"/><path d="M14 20V4h6v16"/><path d="M3 20h18"/><path d="M6 11h2M6 14h2M16 7h2M16 10h2M16 13h2"/>',
    ism: '<path d="M3 12h18"/><rect x="6" y="8" width="5" height="8" rx="1.2"/><path d="M15 8v2M15 12v1M15 15v1"/><path d="M20 6l1 1M3 20l1-1"/>',
    satellite: '<path d="M9 4l3 3-5 5-3-3z"/><path d="M15 20l-3-3 5-5 3 3z"/><path d="M10 14l4-4"/><path d="M12 2v3M2 12h3M20 18v3M18 20h3"/>',
    stamp: '<path d="M6 20h12v-3H6z"/><path d="M9 17V9a3 3 0 0 1 6 0v8"/><path d="M8 9h8"/><path d="M5 20v-3"/>',
    document: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 15h6M9 18h4"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/><path d="M12 2v2M22 12h-2"/>',
    assign: '<path d="M3 7h9M9 4l3 3-3 3"/><path d="M21 17h-9M15 14l-3 3 3 3"/><path d="M12 7v10"/>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

/* core 原文里 2 处 **…** 是 Markdown 强调标记：板内按强调渲染，原串存在 data-raw 里，
   逐字校验读 data-raw。产品页目前原样显示星号（文案缺陷），本板不改数据。 */
S9.spaEmphasis = (text) => escText(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

/* ---------- 页头条款索引带：只抄条号 ---------- */
S9.spaIndex = () => {
  const D = S9.SPA_INDEX.domestic;
  const domesticArticles = D.reduce((n, d) => n + d.articles.length, 0);
  const domesticCites = D.reduce((n, d) => n + d.cites, 0);
  const ituArticles = S9.SPA_INDEX.itU.filter(x => x.code !== 'AP');
  const ituLabel = ituArticles.map(x => x.code).join('、');
  const aria = `条款索引示意：国内《中华人民共和国无线电管理条例》共 ${domesticArticles} 条、${domesticCites} 处引用，其中查处 ${D[0].articles.length} 条（第 ${D[0].articles.join('、')} 条），申请 ${D[1].articles.length} 条（第 ${D[1].articles.join('、')} 条）；ITU《无线电规则》${ituArticles.length} 条（第 ${ituLabel} 条）加附录。只复述原文括号里的条号，不是频段读数，也不是条文全文。`;
  const domesticTracks = D.map(d => `<div class="s9-spa-index-track" data-tone="${d.tone}">
      <div class="s9-spa-index-track-head"><span>《条例》${d.name}</span><span class="s9-mono">${d.articles.length} 条 · ${d.cites} 处</span></div>
      <div class="s9-spa-index-cells">
        ${d.articles.map(n => `<span class="s9-spa-index-cell s9-mono" data-tone="${d.tone}" title="第 ${n} 条 · ${S9.SPA_ARTICLE_MAP[n]}">${n}</span>`).join('')}
      </div>
    </div>`).join('');
  return `<div class="s9-spa-index" role="group" aria-label="${aria}">
  <div class="s9-spa-index-head" aria-hidden="true"><span>条款索引 / CLAUSE INDEX</span><span class="s9-mono">示意 · 非条文全文</span></div>
  <div class="s9-spa-index-body" aria-hidden="true">
    ${domesticTracks}
    <div class="s9-spa-index-rule"></div>
    <div class="s9-spa-index-track" data-tone="violet">
      <div class="s9-spa-index-track-head"><span>ITU《无线电规则》</span><span class="s9-mono">${ituArticles.length} 条 + 附录</span></div>
      <div class="s9-spa-index-cells s9-spa-index-cells--itu">
        ${S9.SPA_INDEX.itU.map(x => `<span class="s9-spa-index-cell s9-mono" data-tone="violet" title="${x.name}">${x.code}</span>`).join('')}
      </div>
    </div>
  </div>
  <p class="s9-spa-index-note" aria-hidden="true">格内按条号升序；只按 46 段原文括号里的条号整理，不展开条文、不判断效力，也不表示频段。</p>
</div>`;
};

/* ---------- 读数格 ---------- */

/* ---------- 01 查处站卡 ---------- */
S9.spaCite = (n) => `<span class="s9-spa-cite s9-mono">第 ${n} 条</span>`;

S9.spaStep = (s) => `<article class="s9-spa-step" data-tone="${s.tone}" id="spa-step-${s.id}">
  <div class="s9-spa-step-head">
    <span class="s9-spa-no s9-mono" aria-hidden="true">${s.no}</span>
    <h4>${escText(s.title)}</h4>
    <span class="s9-spa-step-en s9-mono">${escText(s.en)}</span>
    <span class="s9-spa-step-glyph">${S9.spaGlyph(s.glyph)}</span>
  </div>
  <div class="s9-spa-step-cites">
    <span class="s9-spa-step-cite-label s9-mono">《条例》</span>
    ${s.arts.map(S9.spaCite).join('')}
  </div>
  <p class="s9-spa-step-key">${escText(s.key)}</p>
  <p class="s9-spa-step-text" data-raw="${escText(s.text)}">${S9.spaEmphasis(s.text)}</p>
</article>`;

S9.spaPhase = (p) => {
  const steps = S9.SPA_STEPS.filter(s => s.phase === p.key);
  return `<div class="s9-spa-phase" data-tone="${p.tone}" role="group" aria-label="阶段 ${p.letter}：${p.name}，${p.count}">
    <div class="s9-spa-phase-head">
      <span class="s9-spa-phase-letter s9-mono" aria-hidden="true">${p.letter}</span>
      <span class="s9-spa-phase-name">${escText(p.name)}</span>
      <span class="s9-spa-phase-en s9-mono">${escText(p.en)}</span>
      <span class="s9-spa-phase-count s9-mono">${escText(p.count)}</span>
      <span class="s9-spa-phase-hint">${escText(p.hint)}</span>
    </div>
    <div class="s9-spa-phase-cards">${steps.map(S9.spaStep).join('')}</div>
  </div>`;
};

/* ---------- 02 ITU 条款行 ---------- */
S9.spaRr = (r) => `<article class="s9-spa-rr-row${r.kind === 'note' ? ' s9-spa-rr-row--note' : ''}" data-tone="${r.tone}" id="spa-rr-${r.id}">
  <div class="s9-spa-rr-code">
    <b class="s9-mono">${escText(r.code)}</b>
    <span class="s9-spa-rr-no s9-mono">${escText(r.no)}</span>
  </div>
  <div class="s9-spa-rr-body">
    <div class="s9-spa-rr-head">
      <h4>${escText(r.title)}</h4>
      <span class="s9-spa-rr-leaf s9-mono">${escText(r.leaf)}</span>
      <span class="s9-spa-rr-en s9-mono">${escText(r.en)}</span>
      <span class="s9-spa-rr-glyph">${S9.spaGlyph(r.glyph)}</span>
    </div>
    <p class="s9-spa-rr-key">${escText(r.key)}</p>
    <p class="s9-spa-rr-text" data-raw="${escText(r.text)}">${S9.spaEmphasis(r.text)}</p>
  </div>
</article>`;

/* ---------- 03 共用条件行 ---------- */
S9.spaShare = (s) => `<article class="s9-spa-share-row" data-tone="${s.tone}" data-kind="${s.kind}" id="spa-share-${s.id}">
  <span class="s9-spa-share-no s9-mono" aria-hidden="true">${s.no}</span>
  <div class="s9-spa-share-name">
    <span class="s9-spa-share-glyph">${S9.spaGlyph(s.glyph)}</span>
    <div>
      <h4>${escText(s.name)}</h4>
      <span class="s9-spa-share-en s9-mono">${escText(s.en)}</span>
    </div>
    <span class="s9-spa-share-kind s9-mono">${s.kind === 'status' ? '地位' : '对象'}</span>
  </div>
  <div class="s9-spa-share-copy">
    <p class="s9-spa-share-key">${escText(s.key)}</p>
    <p class="s9-spa-share-text" data-raw="${escText(s.text)}">${S9.spaEmphasis(s.text)}</p>
  </div>
  <div class="s9-spa-share-band">
    <span class="s9-spa-share-band-label s9-mono">频段摘词</span>
    <b>${escText(s.band)}</b>
  </div>
</article>`;

/* ---------- 04 许可与指配 ---------- */
S9.spaLaneStep = (a) => `<article class="s9-spa-lic-step" data-tone="${a.tone}" id="spa-assign-${a.id}">
  <div class="s9-spa-lic-step-head">
    <span class="s9-spa-no s9-mono" aria-hidden="true">${a.no}</span>
    <h4>${escText(a.name)}</h4>
    <span class="s9-spa-lic-step-en s9-mono">${escText(a.en)}</span>
    <span class="s9-spa-lic-step-glyph">${S9.spaGlyph(a.glyph)}</span>
  </div>
  <div class="s9-spa-lic-step-meta">
    ${a.arts.length ? `<span class="s9-spa-step-cite-label s9-mono">《条例》</span>${a.arts.map(S9.spaCite).join('')}` : '<span class="s9-spa-step-cite-label s9-mono">概念</span>'}
  </div>
  <p class="s9-spa-lic-step-readout s9-mono">${escText(a.readout)}</p>
  <p class="s9-spa-lic-step-text" data-raw="${escText(a.text)}">${S9.spaEmphasis(a.text)}</p>
</article>`;

S9.spaLane = (l) => `<div class="s9-spa-lic-lane" data-tone="${l.tone}">
  <div class="s9-spa-lic-lane-head">
    <span class="s9-spa-lic-lane-tag s9-mono">${escText(l.tag)}</span>
    <b>${escText(l.name)}</b>
    <span class="s9-spa-lic-lane-en s9-mono">${escText(l.en)}</span>
    <span class="s9-spa-lic-lane-note">${escText(l.note)}</span>
  </div>
  <div class="s9-spa-lic-lane-steps">
    ${l.steps.map((no) => S9.spaLaneStep(S9.SPA_ASSIGN.find(a => a.no === no))).map((html, i) => `${i ? '<span class="s9-spa-lic-arrow" aria-hidden="true">↓</span>' : ''}${html}`).join('')}
  </div>
</div>`;

/* ---------- 05 页尾 ---------- */
S9.spaAfterRelated = () => `<ul class="s9-spa-after-links" aria-label="相关主题 4 条">
  ${S9.SPA_AFTER.related.map(r => `<li><a href="#/${r.board}" data-act="go" data-board="${r.board}"><span>${escText(r.label)}</span><span class="s9-mono">${escText(r.path)}</span></a></li>`).join('')}
</ul>`;

S9.spaAfterProvenance = () => `<dl class="s9-spa-after-prov">
  ${S9.SPA_AFTER.provenance.map(p => `<div>
    <dt class="s9-mono">${escText(p.domain)}</dt>
    <dd>依据 ${escText(p.source)}，<b class="s9-mono">${escText(p.checked)}</b> 核对</dd>
  </div>`).join('')}
</dl>`;

/* ---------- 页面板 ---------- */
S9.B.pg_spectrum_admin = () => {
  const C = S9.SPA_COUNT;
  const contract = S9.routeDataContract('/spectrum-admin', 'advanced');
  const actSteps = S9.SPA_STEPS.filter(s => s.phase === 'act').length;

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-spa-head" ${S9.attrI(1)}>
    <div class="s9-spa-head-main">
      <span class="s9-spa-kicker s9-mono">${S9.SPA_TEXT.kicker}</span>
      <div class="s9-spa-title-row">
        <h2 class="s9-h s9-spa-title">${S9.SPA_TEXT.title}</h2>
        <span class="s9-spa-title-en s9-mono">${S9.SPA_TEXT.en}</span>
        <span class="s9-spa-count s9-mono">${C.steps} 步查处 · ${C.rr} 条 RR 结构 · ${C.sharing} 条共用细则 · ${C.assign} 步许可与指配 · ${C.segments} 段原文</span>
      </div>
      <p class="s9-spa-sub">${S9.SPA_TEXT.sub}</p>
      <p class="s9-spa-intro">本页把「谁在管、怎么查、依据什么、怎么申请」拆成四块：01 国内查处八步及其《条例》依据、02 ITU《无线电规则》里与业余业务直接相关的条款结构、03 与其它业务共用频段的五条细则、04 业余与其它业务的许可、审查与指配。只做结构速查：条文细则以原文为准，不转写款号、不判断个案。</p>
      <div class="s9-spa-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-spa-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">A</b>看查处</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">B</b>对条款</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">C</b>查共用</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">D</b>走许可</span>
      </div>
      <div class="s9-spa-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · TOOLS', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
      <p class="s9-spa-bound"><span class="s9-mono">SCOPE</span><span class="s9-spa-bound-clause">条文原文属于 <a href="#/pg_radio_law" data-act="go" data-board="pg_radio_law">/radio-law</a></span><span class="s9-spa-bound-clause">法规与管理属于 <a href="#/pg_regulations" data-act="go" data-board="pg_regulations">/regulations</a></span><span class="s9-spa-bound-clause">频率使用属于 <a href="#/pg_frequencies" data-act="go" data-board="pg_frequencies">/frequencies</a></span><span class="s9-spa-bound-clause">干扰排查属于 <a href="#/pg_rfi" data-act="go" data-board="pg_rfi">/rfi</a></span></p>
    </div>
    <div class="s9-spa-head-side">${S9.spaIndex()}</div>
  </div>`;

  /* ---------- 5 项读数 ---------- */
  const readout = `<div class="s9-spa-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('spa', C.steps, '步', '查处流程', `A 受理 2 · B 判定 2 · C 处置 ${actSteps}`, 'blue')}
    ${F.readoutCard('spa', C.rr, '条', 'ITU 结构', `${C.rrArticles} 条 + 附录 + 读法注`, 'violet')}
    ${F.readoutCard('spa', C.sharing, '条', '共用细则', '1 条地位 + 4 个共用对象', 'gold')}
    ${F.readoutCard('spa', C.assign, '步', '许可与指配', '业余 2 · 其它 2 · 指配 1', 'green')}
    ${F.readoutCard('spa', C.segments, '段', '原文', '8×2 + 5×2 + 5×2 + 5×2', 'accent')}
  </div>`;

  /* ---------- 01 查处链路 ---------- */
  const chain = `${F.panel('', '', `
      <h3 class="s9-sr-only" id="spa-chain-h">国内干扰查处流程：从日常监测到涉嫌犯罪移送的八个步骤</h3>
      <p class="s9-spa-intro-p">八步仍按 core 原序排列，只补三段读法：A 发现与受理（监测 / 投诉）→ B 定位与判定（定位 / 四条「让」原则）→ C 处置与保护（处置 / 强制 / 保护 / 移送）。每张站卡保留原句，条号 chip 只从原句括号里取；条文全文在 /radio-law，本板不展开。</p>
      <div class="s9-spa-chain-groups">${S9.SPA_PHASES.map(S9.spaPhase).join('')}</div>
      <div class="s9-spa-foot">${F.note(`${C.steps} 条标题与说明逐字照录 ham_web_core::spectrum_admin::MONITORING_STEPS；A/B/C 三阶段、01–08 编号、条号 chip 与摘词是呈现派生。单测 every_article_citation_points_to_a_real_article 保证每处条号都能在 radio_law 里找到，板内不补条文。`)}</div>
    `, { className: 's9-spa-chain', attrs: `aria-labelledby="spa-chain-h" ${S9.attrI(3)}`, bodyClassName: 's9-stack', tag: 'section', head: F.panelHead(S9.SPA_TEXT.chain, `${C.steps} 步 · ${C.phases} 阶段 · 原文照录`) })}`;

  /* ---------- 02 ITU 条款栈 ---------- */
  const rr = `${F.panel('', '', `
      <h3 class="s9-sr-only" id="spa-rr-h">ITU《无线电规则》中与业余业务直接相关的条款结构：术语、频率划分表、业余业务专条、附录与读法</h3>
      <p class="s9-spa-intro-p">ITU 部分只给条款结构：第 1 条术语（1.56 定义）、第 5 条频率划分表（5.282 脚注）、第 25 条业余业务（专条）与附录；最后一行是原文自带的读法——以 ITU《无线电规则》原文为准，不凭记忆转写款号。四张条款牌按原文顺序排列，读法单列成注。</p>
      <div class="s9-spa-rr-stack">${S9.SPA_RR.map(S9.spaRr).join('')}</div>
      <div class="s9-spa-foot">${F.note(`${C.rr} 条逐字照录 ham_web_core::spectrum_admin::RR_STRUCTURE；A1 / A5 / A25 / AP 编号、1.56 / 5.282 叶子号、专条与摘词只复述原句。原文自己声明只整理结构、不转写具体款号，板内不补款号、不展开条文；款号细则以 ITU 原文为准。`)}</div>
    `, { className: 's9-spa-rr', attrs: `aria-labelledby="spa-rr-h" ${S9.attrI(4)}`, bodyClassName: 's9-stack', tag: 'section', head: F.panelHead(S9.SPA_TEXT.rr, `${C.rr} 条 · 3 条 + 附录 + 读法 · 原文照录`) })}`;

  /* ---------- 03 共用条件 ---------- */
  const sharing = `${F.panel('', '', `
      <h3 class="s9-sr-only" id="spa-sharing-h">业余业务与其它业务的共用条件：次要业务地位、广播、固定与移动、ISM 与卫星业余业务</h3>
      <p class="s9-spa-intro-p">先看地位，再看对象：S1 是多数业余频段的通用地位（次要业务），S2–S5 是四个具体共用对象（广播 / 固定·移动 / ISM / 卫星）。右列频段只从原句摘词，不新增边界、功率或时段。</p>
      <div class="s9-spa-share-status" role="group" aria-label="共用条件的第一层：多数业余频段为次要业务；四个共用对象：广播、固定与移动、ISM、卫星">
        <div class="s9-spa-share-stamp">
          <span class="s9-spa-share-stamp-label s9-mono">共用结构 / SHARING MAP</span>
          <b class="s9-mono">1 + 4</b>
          <span>1 条地位 · 4 个共用对象</span>
        </div>
        <div class="s9-spa-share-objects">
          <span class="s9-spa-share-objects-label s9-mono">4 个共用对象</span>
          <div>${S9.SPA_SHARING.filter(s => s.kind === 'object').map(s => `<span data-tone="${s.tone}">${escText(s.objectLabel)}</span>`).join('')}</div>
        </div>
      </div>
      <div class="s9-spa-share-rows">${S9.SPA_SHARING.map(S9.spaShare).join('')}</div>
      <div class="s9-spa-foot">${F.note(`${C.sharing} 条逐字照录 ham_web_core::spectrum_admin::SHARING_RULES；S1–S5 编号、地位 / 对象分组、频段摘词与顶部地位条是呈现派生。频段摘词（7 MHz、7200–7300 kHz、2.4 GHz、卫星频段）只复述原句。原文 2 处 **…** 是 core 的 Markdown 强调标记，产品页目前原样显示星号；板内按强调渲染，原串保留在 data-raw 里供逐字校验。`)}</div>
    `, { className: 's9-spa-sharing', attrs: `aria-labelledby="spa-sharing-h" ${S9.attrI(5)}`, bodyClassName: 's9-stack', tag: 'section', head: F.panelHead(S9.SPA_TEXT.sharing, `${C.sharing} 条 · 1 地位 + 4 对象 · 原文照录`) })}`;

  /* ---------- 04 许可与指配 ---------- */
  const junction = S9.SPA_ASSIGN.find(a => a.lane === 'junction');
  const assign = `${F.panel('', '', `
      <h3 class="s9-sr-only" id="spa-lic-h">频率申请与指配流程：业余台免频率许可与设台申请、其它业务的频率许可与审查期限、以及指配</h3>
      <p class="s9-spa-intro-p">两条通道并行：业余台走「免频率许可 → 设台申请」，其它业务走「频率许可 → 审查与期限」，最后汇到「指配」。编号仍是 core 的 01–05，双通道只重排位置，不改条目与顺序。许可回答「能不能用」，指配回答「用哪段」。</p>
      <div class="s9-spa-lic-lanes">${S9.SPA_LANES.map(S9.spaLane).join('')}</div>
      <div class="s9-spa-lic-merge" aria-hidden="true"><span class="s9-mono">合流 / MERGE</span><i></i></div>
      <div class="s9-spa-lic-join">${S9.spaLaneStep(junction)}</div>
      <div class="s9-spa-foot">${F.note(`${C.assign} 条逐字照录 ham_web_core::spectrum_admin::ASSIGNMENT_FLOW；双通道、01–05 编号、20 个工作日 / 不超过 10 年 / 用途·方案·人员·无有害干扰 摘词是呈现派生。原文顺序是 01 → 05，双通道只把位置并排，不改条目与顺序；期限与工作日只复述原句。`)}</div>
    `, { className: 's9-spa-lic', attrs: `aria-labelledby="spa-lic-h" ${S9.attrI(6)}`, bodyClassName: 's9-stack', tag: 'section', head: F.panelHead(S9.SPA_TEXT.assign, `${C.assign} 步 · 双通道 + 汇合 · 原文照录`) })}`;

  /* ---------- 05 页尾 ---------- */
  const after = `${F.panel('', '', `
      <h3 class="s9-sr-only" id="spa-after-h">页尾：自测缺席、相关主题 4 条、溯源 2 行</h3>
      ${F.alert('本页与 /noise 不同：页尾有 4 条相关主题与 2 行溯源，只有自测缺席。三块都由路由外壳与页面自身追加，不属于本页数据契约；板内不画假按钮、不补题库。', { tone: 'info' })}
      <div class="s9-spa-after-grid">
        <div class="s9-spa-after-cell" data-tone="blue">
          <div class="s9-spa-after-head"><span class="s9-spa-after-no s9-mono">01</span><span class="s9-spa-after-flag s9-mono">不出现</span></div>
          <div class="s9-spa-after-figure"><span class="s9-spa-after-num s9-mono">0</span><span class="s9-spa-after-unit s9-mono">题</span></div>
          <h4>自测</h4>
          <p class="s9-note">${escText(S9.SPA_AFTER.quiz.note)}</p>
        </div>
        <div class="s9-spa-after-cell" data-tone="green">
          <div class="s9-spa-after-head"><span class="s9-spa-after-no s9-mono">02</span><span class="s9-spa-after-flag s9-mono">已登记</span></div>
          <div class="s9-spa-after-figure"><span class="s9-spa-after-num s9-mono">4</span><span class="s9-spa-after-unit s9-mono">条</span></div>
          <h4>相关主题</h4>
          ${S9.spaAfterRelated()}
          <p class="s9-note">标签按 related::RELATED 的注册顺序；/frequencies 的页面标题是「常用频率」，这里保留关联项的「频率使用」。</p>
        </div>
        <div class="s9-spa-after-cell" data-tone="gold">
          <div class="s9-spa-after-head"><span class="s9-spa-after-no s9-mono">03</span><span class="s9-spa-after-flag s9-mono">已挂载 · 2</span></div>
          <div class="s9-spa-after-figure"><span class="s9-spa-after-num s9-mono">2</span><span class="s9-spa-after-unit s9-mono">行</span></div>
          <h4>溯源</h4>
          ${S9.spaAfterProvenance()}
          <p class="s9-note">两条 ProvenanceNote 分别对应国内流程（regulations）与 ITU 条款（rr），核对日期都取 2026-10；产品页按「依据 …，YYYY-MM 核对」渲染。</p>
        </div>
      </div>
      <div class="s9-spa-foot">${F.note('页尾块由 main_content.rs 追加、溯源由页面自身追加；本页数据契约只覆盖 46 段正文。自测缺席不是空态错误，是 /spectrum-admin 没有登记 topic_quiz::TOPIC_TOPS。')}</div>
    `, { className: 's9-spa-after', attrs: `aria-labelledby="spa-after-h" ${S9.attrI(7)}`, bodyClassName: 's9-stack', tag: 'section', head: F.panelHead(S9.SPA_TEXT.after, '自测 0 · 相关 4 · 溯源 2') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['8 步查处', 'A 2 / B 2 / C 4；01–08 站卡', '原文照录'],
    ['5 条 RR', '3 条 + 附录 + 1 条读法注', '原文照录'],
    ['5 条共用', 'S1 地位 + S2–S5 对象', '原文照录'],
    ['5 步许可', '业余 2 + 其它 2 + 指配 1', '原文照录'],
    ['46 段原文', '8×2 + 5×2 + 5×2 + 5×2，全部上页', '原文照录'],
    ['A / B / C 分组', '发现与受理 / 定位与判定 / 处置与保护', '呈现派生'],
    ['条号索引', `国内 ${C.articles} 条 · ${C.cites} 处；ITU 3 条 + 附录`, '原文摘出'],
    ['频段摘词', '7 MHz · 7200–7300 kHz · 2.4 GHz · 短波 · 卫星频段', '原文摘出'],
    ['期限摘词', '20 个工作日 · 不超过 10 年', '原文摘出'],
    ['双通道', '01–02 业余 / 03–04 其它 / 05 汇合', '呈现派生'],
    ['自测', '未登记 /spectrum-admin，整块不出现', '缺席'],
    ['相关主题', '4 条：/radio-law /regulations /frequencies /rfi', '外壳'],
    ['溯源', '2 行：regulations / rr，均 2026-10', '已挂载'],
    ['站内搜索', '9 条：页面入口 1 + 查处步骤 8；RR / 共用 / 申请未收录', '部分覆盖'],
    ['译文覆盖', '46 段全部有 en / es；2 个键是单测字符串，不上页', '译文层'],
    ['窄屏', '单列重排，索引带与站卡按容器缩放，无横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [
    F.mono(k),
    v,
    F.badge(n, n.includes('派生') || n.includes('译文') || n.includes('版式') || n.includes('缺席') || n.includes('摘出') || n.includes('部分') ? '' : 'accent'),
  ]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误 / 空态：8 / 5 / 5 / 5 都是编译期常量，页面不发请求。自测未登记，因此也不存在「题库不足」的分支；相关主题与溯源是外壳 / 页面固定追加。', { tone: 'info' })}
      <div class="s9-spa-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳；本页外壳块已登记相关主题与溯源，自测缺席来自 TOPIC_TOPS 未登记，页面主体不补 0、不补示例条文。')}
    `, { className: 's9-spa-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-spa-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-spa-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
      <div class="s9-spa-layouts">
        ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 380px 条款索引带；5 项读数一行；01 三阶段纵排、每段两张站卡；02 五行条款栈；03 地位条 + 5 行共用表；04 双通道 + 汇合；05 三格页尾。')}
        ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，索引带整宽（≤ 460px）；读数 5 格；01 每段两张卡；02 行保持；03 行改两列、频段整行；04 双通道保持；05 三格（≤ 900 单列）。')}
        ${layoutCard('窄屏', 'blue', '≤ 720px', '读数 2×2（第 5 格通栏）；01 / 02 / 03 / 04 / 05 全部单列；索引带 6 格按容器缩放；长句换行不截断。')}
        ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构与 46 段原文；索引带、站卡与共用行按容器缩放，页面无横向滚动。')}
      </div>
      <div class="s9-spa-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾登记差异。')}</div>
    `, { className: 's9-spa-layouts-panel', bodyClassName: 's9-stack', head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 索引带跟随页头') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-spa-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 /spectrum-admin · 标题 频谱管理 · 分组 advanced · 图标 gauge · 签名 Tools', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('干扰查处流程'), `${C.steps} 条 × 2 字段：标题 / 说明（逐字）`, 'ham_web_core::spectrum_admin::MONITORING_STEPS', F.badge('静态数据', 'accent')],
          [F.mono('ITU 条款结构'), `${C.rr} 条 × 2 字段：标题 / 说明（逐字）`, 'ham_web_core::spectrum_admin::RR_STRUCTURE', F.badge('静态数据', 'accent')],
          [F.mono('共用条件'), `${C.sharing} 条 × 2 字段：标题 / 说明（逐字）`, 'ham_web_core::spectrum_admin::SHARING_RULES', F.badge('静态数据', 'accent')],
          [F.mono('许可与指配'), `${C.assign} 条 × 2 字段：标题 / 说明（逐字）`, 'ham_web_core::spectrum_admin::ASSIGNMENT_FLOW', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '干扰查处流程 / ITU 条款结构 / 共用条件细则 / 频率申请与指配流程', 'spectrum_admin.rs 字面量 + knowledge.json（t 反查）', F.badge('界面词典', 'accent')],
          [F.mono('条号索引'), `国内 ${C.articles} 条 · ${C.cites} 处；ITU 3 条 + 附录`, '46 段原文括号摘出（第 65 / 67 条各两次）', F.badge('原文摘出')],
          [F.mono('原文强调'), '2 处 **…**（SHARING_RULES 的「次要业务」与 RR 的「脚注」）', '板内渲染为粗体；data-raw 保留原串；产品页目前显示星号', F.badge('呈现层')],
          [F.mono('条例引用校验'), '每处《条例》条号都必须真实存在', 'radio_law::find_refs + article + 单测', F.badge('单测守护', 'accent')],
          [F.mono('A/B/C 三阶段'), '发现与受理 / 定位与判定 / 处置与保护', '按动作分组（呈现派生）', F.badge('呈现派生')],
          [F.mono('频段摘词'), '7 MHz · 7200–7300 kHz · 2.4 GHz · 短波 · 卫星频段', 'SHARING_RULES 原句摘词', F.badge('原文摘出')],
          [F.mono('期限摘词'), '20 个工作日 · 不超过 10 年', 'ASSIGNMENT_FLOW[3] 原句摘出', F.badge('原文摘出')],
          [F.mono('双通道'), '01–02 业余 / 03–04 其它 / 05 指配汇合', '按原文主体重排位置', F.badge('呈现派生')],
          [F.mono('页尾自测'), '未登记 /spectrum-admin，整块不出现', 'topic_quiz::TOPIC_TOPS', F.badge('不出现')],
          [F.mono('相关主题'), '4 条：/radio-law /regulations /frequencies /rfi', 'core::related::RELATED', F.badge('外壳', 'accent')],
          [F.mono('溯源'), 'regulations（672 号令 / 67 号令）· rr（ITU RR），均 2026-10', 'provenance::PROVENANCES', F.badge('已挂载', 'accent')],
          [F.mono('站内搜索'), '9 条：页面入口 1 + 查处步骤 8；RR / 共用 / 申请未收录', 'core::search', F.badge('部分覆盖')],
          [F.mono('多语言'), '46 段全部有 en / es；文件另含 2 个单测字符串', 'data/knowledge-i18n/{en,es}/spectrum_admin.json（48 键）', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（all_sections_are_populated 断言：8 / 非空 / 非空 / 非空）；本页无加载 / 错误 / 空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('未渲染数据'), '法规全文在 /radio-law；本页不复制条文、不引入 /bands 与 /bandplan 的频段表', 'radio_law.rs · bands.rs · bandplan.rs', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.segments} 段 = ${C.steps} × 2 + ${C.rr} × 2 + ${C.sharing} × 2 + ${C.assign} × 2 = ${C.segments}；${C.unique} 个唯一字符串。三阶段、编号、条号 chip、频段 / 期限摘词、双通道与页头索引都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，溯源由页面自身追加，都不属于本页正文数据契约；区块标题是产品页字面量（经 t 反查命中界面词典），设计板的英文小标（ENFORCEMENT CHAIN / RR STRUCTURE / SHARING CONDITIONS / LICENCE & ASSIGNMENT）只是设计标注。')}
  `, { className: 's9-spa-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题，直接进查处步骤', '页头身份 + **条款索引带** + 5 项读数 + 四步读法'],
    ['结构', '步骤 / RR / 共用 / 申请四张同权卡', '**01 查处链路** → **02 条款栈** → **03 共用条件** → **04 许可与指配** → 05 页尾'],
    ['查处', '8 条纵向步骤，无分组，条号埋在句内', '**A/B/C 三阶段** + 8 张站卡：条号 chip / 摘词 / 原句'],
    ['ITU', '5 条两列定义，读法混在列表里', '**4 张条款牌 + 1 条读法注**：1.56 / 5.282 / 专条 / 附录'],
    ['共用', '5 条两列定义，频段埋在长句里', '**1 条地位 + 4 个对象**：频段摘词独立成列'],
    ['申请', '5 条两列定义，许可与指配同排', '**双通道 + 指配汇合**：业余 / 其它业务 / 用哪段'],
    ['页头', '没有页面规模与依据索引', '**5 项读数** + 国内 12 条 / ITU 3 条 + 附录'],
    ['页尾', '仅 2 行溯源；自测缺席无说明', '**0 题 / 4 条 / 2 行** 三段写明来源'],
    ['手机', '8 步 + 15 条概念拉成 3,593px 单列，长句连续堆叠', '单列卡片；索引带与频段列按容器缩放，**无横向滚动**'],
    ['视觉', '通用知识页两列定义列表', '**条款索引 / 站卡 / 条款栈 / 共用表 / 双通道**语言'],
    ['能力', '46 段原文', '**一条不多**：无搜索 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-spa-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-spectrum-admin-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-spa-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 11 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-spa-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 索引 + 读法）→ 5 项读数 → 01 查处 → 02 条款 → 03 共用 → 04 许可 → 05 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.steps} 条 × 2 + ${C.rr} 条 × 2 + ${C.sharing} 条 × 2 + ${C.assign} 条 × 2 + 条款索引带 + 双通道；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储。`],
          ['相邻页面', '/radio-law 法规原文库；/regulations 法规与管理；/frequencies 频率使用；/rfi 干扰与射频干扰。'],
          ['覆盖路由', '/spectrum-admin · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-spa-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · ADVANCED', 'advanced 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-spa-page">
    ${head}
    ${readout}
    ${chain}
    ${rr}
    ${sharing}
    ${assign}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
