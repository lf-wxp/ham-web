/* S9 CONSOLE · s9/src/core.js · 逻辑模块见 docs/design/s9-console-design-structure.md */

const S9 = window.S9 = {};
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const pad = (n, w = 2) => String(n).padStart(w, '0');
const rnd = (i, s = 1) => {
  const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453;
  return Math.abs(x - Math.floor(x));
};
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

S9.pages = [
  { id: 'spec', group: '规格与思路', title: '设计规格总板', route: 'MASTER / SPEC', sig: 'system', note: '概念、配色、字体、几何、状态与流程的唯一事实源' },
  { id: 'home', group: '学习闭环', title: '首页 · 值机台', route: '/', sig: 'landing', note: 'Hero → 备考信号 → 今日开台 → 学习记录 → 实时传播 → 快速入口与收尾' },
  { id: 'practice', group: '学习闭环', title: '练习答题 · 调谐台', route: '/practice', sig: 'practice', note: '波段键 / 题卡 / PracticeRig 仪器面板 / 判分反馈 / 底栏' },
  { id: 'exam', group: '学习闭环', title: '模拟考 · 通联窗口', route: '/exam', sig: 'exam', note: 'TX WINDOW / 七段倒计时 / 答题卡 / 交卷确认 / 结算态' },
  { id: 'mistakes', group: '学习闭环', title: '错题本 · 待排查', route: '/mistakes', sig: 'browse', note: '未来 7 天待复习柱 / 薄弱分类筛选 / 域×知识点热力 / 点图表就地筛列表' },
  { id: 'review', group: '学习闭环', title: '复习 · 闪卡与自适应', route: '/cards', sig: 'practice', note: '降噪复习 / 卡组波段键 / 翻卡 / 掌握度读数' },
  { id: 'progress', group: '学习闭环', title: '学习统计 · 值机日志', route: '/progress', sig: 'board', note: '学习读数 / 28 天瀑布 / 学习计划 / 备考信号 / 备考状态 / 覆盖率 / 薄弱项 / 成就 / DXCC' },
  { id: 'quest', group: '学习闭环', title: '通联路线 · 关卡带', route: '/map', sig: 'practice', note: '关卡带 / 下一站组卷 / 信号格规则 / 关卡状态 / 路线提示 / 加载与失败态' },
  { id: 'reference', group: '内容与工具', title: '考试速查 · 对照表', route: '/reference', sig: 'read', note: '操作证权限 / 分区号 / RST / 发射类别 / 电平换算 / 单位前缀 / 通联短语 / 依据与核对 · 分组胶囊就地筛选' },
  { id: 'browse', group: '内容与工具', title: '题库浏览 · 索引页', route: '/browse', sig: 'index', note: '筛选条吸附 / 左侧标尺 / 行长入位 / 空态 NO SIGNAL' },
  { id: 'tools', group: '内容与工具', title: '工具 · 计算页', route: '/tools', sig: 'tools', note: '66 项计算器四档分型 / 分组索引 / 参数列与只读结果条 / 图与参数联动 / 工作台入口' },
  { id: 'toolworkbench', group: '内容与工具', title: '复杂工具 · 工作台', route: '/waveform-lab', sig: 'tools', note: '参数面板 / 主图区 / 数据表面板 / 结果条 · 页内锚点目录' },
  { id: 'lab', group: '内容与工具', title: '频谱实验室 · 解码', route: '/sdr-waterfall', sig: 'lab', note: 'RUN / STOP / 示波屏 / 瀑布图 / 解码日志 / NO SIGNAL' },
  { id: 'indexref', group: '内容与工具', title: '速查索引 · 密集表格', route: '/formulas', sig: 'index', note: '字母索引条 / 紧凑对照表 / 公式表 / RST 试听 / 摩尔斯电键与 Koch 抄收' },
  { id: 'knowledge', group: '内容与工具', title: '知识库 · 参数与对比', route: '/modes', sig: 'read', note: '模式对比表 / 频段划分表 / 设备参数对照 / 天线示意图 / 相关专题' },
  { id: 'dashboard', group: '实时与空间', title: '实时数据 · 仪表盘', route: '/dashboard', sig: 'board', note: '太阳 / 地磁 / 波段状态 / DX 点位 / 逐条时间戳' },
  { id: 'map', group: '实时与空间', title: '地图 · 卫星 · 网格', route: '/grayline', sig: 'map', note: 'SVG 世界地图 / 晨昏线 / 网格定位 / DXCC 着色 / 卫星过境' },
  { id: 'log', group: '实时与空间', title: '通联日志 · QSL · 成就', route: '/log', sig: 'log', note: 'QSO 录入 / 筛选表 / QSL 状态 / 体检 / 奖状 / 网格' },
  { id: 'aux', group: '实时与空间', title: '日志表单 · 竞赛 · 辅助', route: '/contest-log', sig: 'log', note: 'ADIF 录入 / 竞赛快速录入 / QSL 设计器 / 倒计时与通知 / A4 打印 / 备份同步 / 404 空态' },
  { id: 'command', group: '全局与组件', title: '⌘K 调谐台 · 设置弹层', route: 'PORTAL / ⌘K', sig: 'portal', note: '桌面 / 移动双态全局搜索 Dialog · 四形态共用页头页脚 · 六态矩阵 · 设置抽屉' },
  { id: 'mobile', group: '全局与组件', title: '移动端 390 × 844', route: 'RESPONSIVE', sig: 'responsive', note: '窄屏档同一语言：版心、按钮、读数与底部 dock' },
  { id: 'kitall', group: '全局与组件', title: '基础组件总览', route: 'KIT / OVERVIEW', sig: 'kit', note: '七个组件族集中一页 / 按钮 Chip / 选择 / 表单选择器 / 数据表格 / 导航 / 浮层反馈 / 图标与状态口径' },
  { id: 'kitbase', group: '全局与组件', title: '基础组件 · 表单输入', route: 'KIT / FOUNDATION', sig: 'kit', note: 'Button 尺寸层级 / Chip 变体 / Checkbox · Radio · Switch / Field 表单 / 上传区' },
  { id: 'kitlayout', group: '全局与组件', title: '表格 · 布局 · 容器', route: 'KIT / TABLE & LAYOUT', sig: 'kit', note: 'Table 排序与选中 / 密度 / 空态 / 分页 / 版心栅格 / 断点 / 容器族' },
  { id: 'navmenu', group: '全局与组件', title: '侧边导航 · 悬浮入口', route: 'KIT / NAVIGATION', sig: 'index', note: '工具目录 / 分类树 / 目录项 8 态 / 窄屏悬浮 FAB 与右侧抽屉展开 / z 档与互斥' },
  { id: 'kitpick', group: '全局与组件', title: '输入补全 · 选择器', route: 'KIT / PICKERS', sig: 'kit', note: 'NumberField · DatePicker 42 格 · TimePicker 双列 · Select 弹层 · Field 子态 · 六档尺寸 · Led 三态' },
  { id: 'kitdisplay', group: '全局与组件', title: '只读展示 · 数据形态', route: 'KIT / DISPLAY', sig: 'kit', note: 'Readout vs Input · Badge vs Chip · Tile · Formula · ErrorState · QRow 题目卡 · 表格两档密度与排序态 · 骨架屏' },
  { id: 'kitsurface', group: '全局与组件', title: '弹层 · 反馈 · 图标', route: 'KIT / OVERLAY', sig: 'kit', note: 'Toast 三态 · Confirm 语气 · Dialog 家族 · Popover · Tooltip · Sheet · MIcon 20px · 外壳组件' },
  { id: 'components', group: '全局与组件', title: '组件与状态矩阵', route: 'KIT / COMPONENTS', sig: 'kit', note: '按钮 8 态 / 旋钮滑块 / 开关波段键 LED / 数据套件' },
  { id: 'motion', group: '全局与组件', title: '交互流程与动效分镜', route: 'MOTION / STORYBOARD', sig: 'motion', note: 'TUNE / SCAN / MODE / 答题反馈四组分镜' },
  { id: 'nec', group: '内容与工具', title: 'NEC 天线求解 · 工作台', route: '/nec', sig: 'tools', note: '吸顶读数 / 7+5 双栏 / WebGL2 三维方向图 / 设计存档并排对比' },
  { id: 'smith', group: '内容与工具', title: 'Smith 圆图 · 阻抗匹配', route: '/smith', sig: 'tools', note: '可拖阻抗点 / L 型网络自动求解 / 参数与主图联动' },
  { id: 'voiceqso', group: '内容与工具', title: '话音通联 · 录音与自评', route: '/voice-qso', sig: 'tools', note: '60 秒倒计时 / 录音回放 / 七项自评 / 权限错误态' },
  { id: 'morse', group: '内容与工具', title: '摩尔斯电键 · Koch 抄收', route: '/morse', sig: 'practice', note: '大圆电键长按发报 / Koch 达标 / 麦克风 CW 解码' },
  { id: 'satpass', group: '实时与空间', title: '卫星过境 · 多普勒 · 旋转器', route: '/satellites', sig: 'map', note: 'AOS–LOS / 多普勒逐秒修正 / 线性转发器 / GS-232 自动跟踪' },
  { id: 'choro', group: '实时与空间', title: 'DXCC 着色地图 · 实体过滤', route: '/dxcc-map', sig: 'map', note: 'choropleth 三态着色 / 波段切换 / 点实体跳日志' },
  { id: 'eme', group: '实时与空间', title: 'EME 月面反射 · 共同窗口', route: '/eme', sig: 'board', note: '月相 / 回波多普勒 / 未来 24h 共同窗口计划器' },
  { id: 'achievements', group: '全局与组件', title: '成就墙 · 22 项里程碑', route: '/achievements', sig: 'board', note: '徽章精灵 / 解锁提示 / 进度条（修正兜底错配）' },
  { id: 'license', group: '全局与组件', title: '许可与设台核对', route: '/license.html', sig: 'read', note: '开源许可 / 设台申请 6 组 23 项清单（修正兜底错配）' },
  { id: 'uispec', group: '全局与组件', title: 'UI 设计规范 · 七板块', route: '/ui-spec', sig: 'read', note: '组件 / 图标 / 色板 / 排版 / 动效与状态 / 反例清单' },
];

S9.state = {
  board: 'spec',
  theme: 'dark',
  grid: 0,
  reduce: 0,
  mobile: 0,
  mobileWidth: 390,
  toolChart: 'smith',
  wbChart: 'pattern',
  dueDay: -1,
  mistakeCat: '全部',
  dueOnly: false,
  bmFilter: 'all',
  searchSrc: '全部',
  band: 'A',
  freq: 14.2,
  status: 'IDLE',
  locked: false,
  scanning: false,
  filter: false,
  run: false,
  noSignal: false,
  lang: 'zh',
  palette: 'default',
  sValue: 7,
  question: 24,
  choice: null,
  judged: null,
  examPhase: 'window',
  examSeconds: 28 * 60 + 36,
  examRunning: false,
  examAnswers: 24,
  dailyPhase: 'idle',
  dailyBank: 'A',
  dailySeconds: 10 * 60,
  dailyAnswers: {},
  dailyOpenExplain: {},
  paletteQuery: '',
  globalQuery: '',
  searchMode: 'route',
  paletteIndex: 0,
  paletteOpen: false,
  drawerOpen: false,
  modal: null,
  pkYear: 2026,
  pkMonth: 10,
  pkDay: 17,
  pkView: 'days',
  pkDecade: 2020,
  pkHour: 8,
  pkMinute: 40,
};

S9.renderedBoard = null;
S9.homeRevealed = new Set();
S9.isReduced = () => S9.state.reduce === 1
  || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

S9.dict = {
  zh: { idle: 'IDLE', scanning: 'SCANNING', locked: 'LOCKED', nosignal: 'NO SIGNAL', start: '开始练习', submit: '提交答案', scan: '信号搜索 SCAN', tune: '调频 TUNE', run: 'RUN', stop: 'STOP' },
  en: { idle: 'IDLE', scanning: 'SCANNING', locked: 'LOCKED', nosignal: 'NO SIGNAL', start: 'START PRACTICE', submit: 'SUBMIT', scan: 'SCAN', tune: 'TUNE', run: 'RUN', stop: 'STOP' },
  es: { idle: 'IDLE', scanning: 'SCANNING', locked: 'LOCKED', nosignal: 'NO SIGNAL', start: 'INICIAR PRÁCTICA', submit: 'ENVIAR', scan: 'BUSCAR', tune: 'SINTONIZAR', run: 'RUN', stop: 'STOP' },
};
S9.t = (key) => (S9.dict[S9.state.lang] || S9.dict.zh)[key] || key;
S9.attrI = (n) => `style="--i:${n}"`;

/* 动画与反馈计时的唯一来源：CSS 取 --dur-*，JS 取这里，组件逻辑不写裸毫秒。
   exit 对齐 --dur-fast，ripple 对齐 --dur-scan，feedback 对齐 --dur-enter-2。 */
S9.motion = {
  exit: 120,
  toastDwell: 1800,
  ripple: 560,
  scanStep: 65,
  scanTotal: 900,
  countFrame: 47.5,
  countSteps: 16,
  feedback: 520,
  flash: 340,
  bubble: 2000,
  tick: 1000,
};
/* DOM 状态属性统一小写 slug；面板显示文案沿用大写仪器字，两者只在这里转换 */
S9.stateToken = (status) => ({
  IDLE: 'idle', SCANNING: 'scanning', LOCKED: 'locked', 'NO SIGNAL': 'no-signal',
}[status] || String(status).toLowerCase());
/* 数据色阶 11 档只登记一份：值随主题从 --scale-* 读取，不复制一套暗色 HEX。
   换肤不重建 DOM，所以同时把已渲染色板的 tooltip 就地刷新。 */
S9.SCALE = [];
S9.refreshScale = () => {
  const cs = getComputedStyle(document.documentElement);
  S9.SCALE = Array.from({ length: 11 }, (_, i) => cs.getPropertyValue(`--scale-${i}`).trim());
  document.querySelectorAll('#board .s9-swatch[data-scale]').forEach((el) => {
    el.title = S9.SCALE[Number(el.dataset.scale)];
  });
};
S9.refreshScale();

const F = S9.frag = {};
/* data-* 属性名统一转 kebab-case：pkDecimal → data-pk-decimal，读屏与 dataset 才对得上 */
const dataAttrs = (data) => data
  ? Object.entries(data).map(([k, v]) => `data-${k.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)}="${v}"`).join(' ')
  : '';

S9.B = {};

/* 186 条路由各有一个板文件：47 条页面级板，139 条是按功能族渲染的路由骨架；页面路径 / 标题 /
   分组 / 签名由各板自己传入。这里只放渲染契约，不替代「一页一文件」的板注册。 */
S9.ROUTE_ARCHETYPES = {
  examPractice: { name: '备考流程', layout: 'exam', sig: 'practice' },
  examMock: { name: '模拟考', layout: 'exam', sig: 'exam' },
  examReview: { name: '复习', layout: 'exam', sig: 'practice' },
  examData: { name: '学习数据', layout: 'board', sig: 'board' },
  examRpg: { name: '闯关', layout: 'exam', sig: 'practice' },
  reference: { name: '备考速查', layout: 'index', sig: 'index' },
  modes: { name: '模式知识', layout: 'read', sig: 'read' },
  advanced: { name: '进阶专题', layout: 'read', sig: 'read' },
  propagation: { name: '传播数据', layout: 'board', sig: 'board' },
  antennas: { name: '天线知识', layout: 'read', sig: 'read' },
  equipment: { name: '设备工作台', layout: 'tools', sig: 'tools' },
  operating: { name: '通联记录', layout: 'log', sig: 'log' },
  toolCalc: { name: '计算与解码', layout: 'tools', sig: 'tools' },
  toolLog: { name: '日志与竞赛', layout: 'log', sig: 'log' },
  toolLive: { name: '实时数据', layout: 'board', sig: 'board' },
  toolMap: { name: '地图与空间', layout: 'map', sig: 'map' },
  toolTrain: { name: '训练与辅助', layout: 'exam', sig: 'practice' },
  direct: { name: '站点直链', layout: 'landing', sig: 'landing' },
};

/* 设计板只展示有工程事实源的数据契约：缺数据保持空态，不用路径哈希或默认值补数。
   契约按 layout 归并，再由 key / path 上的窄表覆盖，避免 139 张骨架板各写一份假数据。 */
S9.LAYOUT_DATA_CONTRACTS = {
  exam: {
    source: 'public/questions/*.json · 本地练习 / 考试存档',
    availability: '本地数据 · 首次访问可为空',
    empty: '暂无本地练习 / 考试记录',
    items: ['题卡与选项', '判分结果', '已答 / 总题数', '错题与收藏'],
    note: '进度与正确率必须由本地存档派生；空数据保持 —，不补 0 或示例值。',
  },
  read: {
    source: 'crates/core 静态常量 · data/knowledge-i18n 词典 · 题库自测',
    availability: '编译期静态数据 · 本地可得',
    empty: '本页没有预置业务读数',
    items: ['知识条目', '对照表', '相关专题', '底部题库自测'],
    note: '条目数只能取真实集合长度；词典只是译文层，不产生新数据。',
  },
  index: {
    source: 'crates/core 静态表 · data/glossary/*.json · 法规原文常量',
    availability: '静态数据 · 本地可得',
    empty: '本页没有预置业务读数',
    items: ['速查条目', '术语 / 公式 / 前缀表', '法规条文锚点'],
    note: '速查表来自静态集合；不得把路径长度或字符哈希当条目数。',
  },
  tools: {
    source: '用户输入 / 上传文件 / Web Worker / 纯前端公式 · crates/core 静态表',
    availability: '待录入 · 结果随输入可得',
    empty: '输入参数或上传文件后显示结果',
    items: ['主参数', '联动结果', '错误回执', '示意图形'],
    note: '图形只作交互示意，必须标注「示意样本 · 非业务读数」；无输入时不预置读数。',
  },
  board: {
    source: '本地统计存档 / crates/core 静态表 / 按需 /api/* 与离线快照',
    availability: '按路由判定 · 本地或需后端',
    empty: '无实时读数 / 无来源时保持空态',
    items: ['来源与时间戳', '数据状态档位', '静态表 / 本地统计', '空态与降级'],
    note: '实时值必须带来源与时间戳；API 降级按 DataStatusNotice 四档文案，不替换页内内容。',
  },
  map: {
    source: 'logbook / dxcc-entities.bin / cn-provinces.bin / station-info / 按需 /api/*',
    availability: '本地日志 + 静态几何 · 部分需后端',
    empty: '无本台网格 / 无日志 / 无坐标时不猜位置',
    items: ['地图几何', '通联网格', '实体状态', '点选详情'],
    note: '空间读数来自真实网格、日志或 API；缺失时保留空态，不用十进制小数伪装网格。',
  },
  log: {
    source: 'logbook / contest-session / countdowns / 静态赛历 · 用户录入与导出产物',
    availability: '本地存档 · 默认可为空',
    empty: 'logbook 默认为空；不预置 QSO 记录',
    items: ['QSO 字段', '导入 / 导出回执', '本地统计', '用户录入'],
    note: '导出结果由用户动作现场生成；设计板只画状态机，不预写条数、字节数或呼号。',
  },
  landing: {
    source: '题库 / 本地学习存档 / 本地备份 / 静态许可页 · 按需 /api/solar',
    availability: '本地数据 · 可选后端',
    empty: '无本地记录或接口数据时保持空态',
    items: ['入口元数据', '本地存档摘要', '可选实时摘要', '空态与降级'],
    note: '站点直链也必须有数据契约；不把首页示例读数复制到其它直链板。',
  },
};

/* key 级别来源让同一 layout 也能说清数据从哪来；path 命中 API 表时自动加「需后端」。 */
S9.KEY_DATA_SOURCES = {
  examPractice: 'public/questions/*.json · data::load_bank · 本地练习存档',
  examMock: 'public/questions/*.json · exam-history · 本地考试存档',
  examReview: 'card-review · mistake-book · bookmarks',
  examData: 'study-stats · exam-history · daily-checkin · mistake-book',
  examRpg: '题库 · rpg-stars · rpg-bestiary · ExplanationIndex',
  reference: 'crates/core 速查表 · data/glossary/*.json · radio-law 常量',
  modes: 'crates/core 模式常量 · data/knowledge-i18n 词典 · TopicQuiz',
  advanced: 'crates/core 专题常量 · data/knowledge-i18n 词典 · 页面内静态数据',
  propagation: 'crates/core 传播常量 · voacap / eme_plan / moon 本地计算',
  antennas: 'crates/core 天线常量 · antenna_design / antenna_pattern 本地计算',
  equipment: 'crates/core 设备表 · gear-rx.txt · 用户实测值 · 本地公式',
  operating: 'crates/core 通联专题常量 · TopicQuiz · 本地日志入口',
  toolCalc: '用户输入 / WAV 上传 / decode-worker.js / crates/core 公式表',
  toolLog: 'logbook · contest-session · CONTEST_CALENDAR · 用户导入导出',
  toolLive: '/api/solar · /api/xray · /api/alerts · /api/spots · /api/psk-reporter · /api/rbn',
  toolMap: 'logbook · dxcc-entities.bin · SDR_SITES · /api/geocode · /api/sota · /api/pota',
  toolTrain: 'PHONETIC / voice_qso 剧本 · 用户录音 / 图片 / countdowns · 题库打印',
  direct: '题库 · 本地学习存档 · 全部本地存储 key · 静态许可页',
};

/* registry.rs 中 backend: true 的 15 条路径快照，值写产品实际调用的 API。 */
S9.ROUTE_API_SOURCES = {
  '/muf': '/api/solar · /api/voacap',
  '/most-wanted': '/api/most-wanted',
  '/portable': '/api/sota · /api/pota',
  '/callsign': '/api/callsign · /api/solar',
  '/repeater': '/api/repeaters',
  '/log': '/api/callsign · /api/geocode',
  '/dashboard': '/api/solar · /api/alerts · /api/spots · /api/most-wanted · /api/iss',
  '/dx-spots': '/api/spots',
  '/psk-reporter': '/api/psk-reporter',
  '/rbn': '/api/rbn',
  '/solar': '/api/solar · /api/xray · /api/alerts · /api/kp-forecast',
  '/grid-map': '/api/geocode',
  '/portable-map': '/api/sota · /api/pota',
  '/satellites': '/api/passes · /api/sat-track · /api/iss',
  '/': '/api/solar',
};

/* 逐页例外：这些路由没有预置业务读数，或数据形态与同族默认版式不同。 */
S9.ROUTE_DATA_OVERRIDES = {
  '/exam-schedule': {
    source: 'ham_web_core::exam_schedule 静态渠道清单',
    availability: '静态说明 · 本站不存考试日期',
    empty: '不展示日期 / 倒计时；只给查询渠道',
    items: ['查询渠道', '确认清单', '下一步说明'],
    note: '产品明确不发布日期；设计板不得画成已有排期数据。',
  },
  '/weekly': {
    source: 'study-daily · study-stats · mistake-book · exam-history',
    availability: '本地存档 · 无需联网',
    empty: '近 14 天还没有作答记录；薄弱不足 5 题；模拟考无常规卷',
    items: ['近 7 天读数', '近 14 天趋势', '最薄弱分类', '最近 5 次模拟考'],
    note: '学习周报只读本地四个 key；分享卡片由本地 canvas 生成，不请求后端。',
  },
  '/report': {
    source: 'study-stats · daily-checkin · mistake-book · bookmarks · achievements-unlocked · logbook',
    availability: '本地存档 · 无需联网',
    empty: '无作答时正确率 —；无通联时 QSO / DXCC 为 0；空报告仍可导出',
    items: ['六项学习读数', '统计口径', 'QSO / DXCC', '导出 PNG'],
    note: '学习报告只读本地存档；导出卡片由本地 canvas 生成，不上传数据。',
  },
  '/developers': {
    source: 'ham_web_core::api_v1 接口清单 · /api/v1/openapi.json 链接',
    availability: '静态文档 · 无实时接口状态',
    empty: '不展示接口在线状态 / 调用量',
    items: ['接口清单', 'OpenAPI 链接', '静态说明'],
    note: '文档页本身纯静态；接口在无后端时不可用，不能画实时状态。',
  },
  '/license.html': {
    source: 'postbuild 生成的静态许可页',
    availability: '静态文档 · 无业务读数',
    empty: '不展示统计 / 状态读数',
    items: ['许可文本', '源码对应关系'],
    note: '许可页不使用题库、日志或 API 数据。',
  },
  '/photo-processor': {
    source: '用户上传图片 · Canvas 2D 本地处理',
    availability: '待录入 · 无预置图片数据',
    empty: '上传图片后显示处理结果',
    items: ['用户图片', '处理参数', '导出结果'],
    note: '结果由用户动作生成，不预置业务读数。',
  },
  '/callsign-copy': {
    source: 'PHONETIC 静态表 · 随机呼号生成 · morse-runner 本地统计',
    availability: '本地交互 · 统计可为空',
    empty: '暂无本机训练记录',
    items: ['随机呼号', '字母解释表', '本机成绩'],
    note: '呼号由交互生成，不预置通联对象。',
  },
  '/voice-qso': {
    source: 'voice_qso 剧本 · MediaRecorder 本机录音 · station-info',
    availability: '本地交互 · 权限与录音待用户触发',
    empty: '尚未录音 / 尚未自评',
    items: ['剧本', '本机录音', '七项自评', '权限错误态'],
    note: '录音只在本机回放，不上传、不识别；不预置评分。',
  },
  '/countdown': {
    source: 'countdowns · 浏览器 Notification',
    availability: '本地条目 · 默认可为空',
    empty: '暂无倒计时条目',
    items: ['本地条目', '提醒权限', '到期回执'],
    note: '倒计时来自用户录入，不预置日期或剩余时间。',
  },
  '/notifications': {
    source: 'dx-alerts · sat-watch · countdowns · /api/push/*',
    availability: '本地设置 · 推送需后端与权限',
    empty: '无订阅 / 无通知条目时保持空态',
    items: ['本地提醒', '推送订阅', '权限状态'],
    note: '推送状态来自浏览器权限与后端订阅，不预置在线状态。',
  },
  '/print': {
    source: 'public/questions/*.json · mistake-book · bookmarks',
    availability: '本地数据 · 可为空',
    empty: '无错题 / 收藏时不预置打印条目',
    items: ['题卡', '错题 / 收藏', '打印结果'],
    note: '打印内容由题库与本地集合生成，不预写条数。',
  },
  '/daily-challenge': {
    source: 'public/questions/*.json · data::load_bank · localStorage daily-challenge',
    availability: '本地题库 · 本机成绩',
    empty: '今日尚未挑战 / 无成绩时保持 —',
    items: ['今日 10 题', '答题进度', '今日成绩', '连续与最长挑战'],
    note: '成绩保留 90 天，但页面只展示今日与连击；不把历史列表画进本页。',
  },
  '/bestiary': {
    source: 'mistake-book（错题条目）· rpg-bestiary（已消除 key 集合）',
    availability: '本地数据 · 无需联网',
    empty: '空图鉴（从未遇到）与全部消除（活跃 0、已消除 > 0）分开呈现',
    items: ['错题条目', '专题计数', '到期状态', '已消除计数'],
    note: '图鉴条目来自错题本；rpg-bestiary 只存已消除 key，不能还原题目快照。',
  },
  '/q-code': {
    source: '/data/glossary/*.json（本页只取 slang.json 的「用语」分类）',
    availability: '静态数据 · 本地可得',
    empty: '无命中时三组各自保持空态；不预置词条',
    items: ['187 条词条（常用 59）', '三组计数', '常用 / 全部', '两组随机测验'],
    note: '词条来自 data/glossary/slang.json；页面不提供朗读、收藏或详情层，训练成绩不落盘。',
  },
  '/sdr-map': {
    source: 'SDR_SITES · SDR_DIRECTORIES · SDR_MAP_TIPS 静态表',
    availability: '静态数据 · 无在线状态',
    empty: '不展示在线接收机状态 / 频谱读数',
    items: ['站点表', '外链入口', '使用提示'],
    note: '站点表是编译期常量；设计板不得画成实时在线数据。',
  },
  '/contest-calendar': {
    source: 'CONTEST_CALENDAR 静态表 · countdowns',
    availability: '静态赛历 + 本地提醒',
    empty: '无本地提醒时只显示赛历',
    items: ['赛历条目', '本地提醒', '跳转入口'],
    note: '比赛条目来自静态表，不预置报名或成绩数据。',
  },
  '/grayline': {
    source: '当前时间 · 太阳直射点 / 晨昏圈几何纯计算',
    availability: '纯计算 · 无业务读数',
    empty: '不展示空间读数 / 历史趋势',
    items: ['时间输入', '晨昏圈几何', '地图底图'],
    note: '灰线由时间现算，不是采集数据或实时榜单。',
  },
  '/sdr-waterfall': {
    source: 'getUserMedia / AudioContext / WAV 导入 · noise-floor-samples',
    availability: '待输入信号 · 只做相对比较',
    empty: '无输入信号时保持空态',
    items: ['麦克风 / WAV', 'FFT 图形', '噪声底相对值'],
    note: '产品明确不给 dBm 绝对读数；设计板不预写 PEAK 或底噪数值。',
  },
  '/battle': {
    source: '题库 · rpg-stars · rpg-bestiary · ExplanationIndex',
    availability: '本地数据 · 首次进入可为空',
    empty: '暂无闯关记录',
    items: ['题卡', '关卡状态', '图鉴条目', '解析'],
    note: '战斗读数来自题库与本地存档，不预置分数或进度。',
  },
  '/backup': {
    source: '全部 localStorage key · IndexedDB · 可选 /api/account/* 与远端同步',
    availability: '本地数据 · 同步可选',
    empty: '未导出 / 未同步时保持空态',
    items: ['本地 key 清单', '导入导出回执', '同步状态'],
    note: '导出与同步是用户动作产物，不预写字节数或云端状态。',
  },
  '/nec': {
    source: 'ham_web_core::nec / nec_templates / nec_designs · 本机设计存档',
    availability: '浏览器本地矩量法计算 · 离线可用；存档为空时无对比',
    empty: '无解时结果区保持空态；存档为空时不展示对比读数',
    items: ['几何与负载', '求解读数', '方位 / 仰角 / 三维方向图', '扫频与 NVIS', '设计存档'],
    note: '读数只来自同一次 NecResult；设计板中的数值是示意样本，不预置求解结果。',
  },
  '/exam-review': {
    source: 'exam:last-review（最近一次复盘快照）· public/questions/*.json（解析索引）· bookmarks',
    availability: '本地数据 · 只保留最近一次 · 首次访问可为空',
    empty: '无快照 → 「还没有可复盘的考试记录。」；快照无题 → 防御态',
    items: ['题库 / 交卷时间', '答对 / 已答 / 未得分 / 未作答', '分类聚合', '逐题题干 / 选项 / 答案 / 解析', '收藏'],
    note: '不读 exam-history；快照只保留最近一次。解析优先读题库现版，认不出或答案不一致时沿用快照。',
  },
  '/mistake-topics': {
    source: 'mistake-book · study-stats（累计正确率）· crates/core 分类树（名称）',
    availability: '本地数据 · 无网络请求',
    empty: '暂无归因错题',
    items: ['域 / 知识点聚合', '知识点累计正确率', '热度档位'],
    note: '只读本地错题本与学习统计；不读 card-review / bookmarks，不写存储。',
  },
};

/* 静态速查页：这些路由已有编译期常量或本地静态表，不需要用户录入，也不依赖后端。
   它们原先套用 operating / equipment / propagation 的族级契约，被误标成
   「本地存档 / 待录入 / 本地或需后端」；这里按路径收窄。 */
S9.STATIC_READ_ROUTES = new Set([
  // operating（20）
  '/dx', '/qrp', '/eqsl', '/awards', '/iota', '/dxpedition', '/contest', '/cabrillo',
  '/winlink', '/emcomm', '/ardf', '/qsl-card', '/operating', '/sat-operation', '/china-ham',
  '/events', '/grid', '/repeater-build', '/logging-software', '/radiogram',
  // equipment（13）
  '/gear', '/rig-reviews', '/receiver', '/transceiver', '/amplifier', '/microwave', '/mobile',
  '/power-supply', '/connectors', '/electronics', '/filters', '/meters', '/power',
  // propagation（11）
  '/frequencies', '/coordination', '/zone-map', '/propagation', '/beacons', '/special-prop',
  '/meteor-scatter', '/aurora', '/wspr', '/bands', '/bandplan',
]);

S9.STATIC_READ_CONTRACT = {
  source: 'crates/core 静态常量 / 本地静态表',
  availability: '编译期静态数据 · 本地可得',
  empty: '本页没有预置业务读数',
  items: ['知识条目', '对照表', '相关专题', '依据与核对'],
  note: '静态速查页：不需要用户录入，也不依赖后端；条目数只能取真实集合长度。',
};

S9.routeDataContract = (path, key) => {
  const archetype = S9.ROUTE_ARCHETYPES[key] || S9.ROUTE_ARCHETYPES.reference;
  const base = S9.LAYOUT_DATA_CONTRACTS[archetype.layout];
  const api = S9.ROUTE_API_SOURCES[path] || '';
  const override = S9.ROUTE_DATA_OVERRIDES[path] || {};
  const staticRead = S9.STATIC_READ_ROUTES.has(path) ? S9.STATIC_READ_CONTRACT : null;
  const source = override.source || staticRead?.source || api || S9.KEY_DATA_SOURCES[key] || base.source;
  const availability = override.availability
    || (staticRead ? staticRead.availability : api ? '需后端 · 可降级' : base.availability);
  const empty = override.empty || staticRead?.empty || base.empty;
  const note = override.note || staticRead?.note || base.note;
  const items = override.items || staticRead?.items || base.items;
  return {
    layout: archetype.layout,
    source,
    availability,
    empty,
    note,
    items,
    api,
    rows: [
      ['页面元数据', '路径 / 标题 / 分组 / 签名', 'crates/core/src/registry.rs · S9.ROUTES', '已登记'],
      ['主要数据', items.join(' / '), source, availability],
      ['空态策略', empty, '缺数据不补 0 / 不补哈希值', '必须保持空态'],
      ['图形与读数', '示意样本 · 非业务读数', '无预置业务数据', '必须可见标注'],
    ],
  };
};

S9.routePage = (meta) => {
  const safe = (v) => String(v).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
  const { id, path, title, key } = meta;
  const archetype = S9.ROUTE_ARCHETYPES[key] || S9.ROUTE_ARCHETYPES.reference;
  const routeMeta = MORE_GROUP_MAP[key] || { section: '全站路由', label: '全站路由' };
  const sig = meta.sig || archetype.sig;
  const group = meta.group || routeMeta.section;
  const groupLabel = meta.groupLabel || routeMeta.label;
  const contract = S9.routeDataContract(path, key);
  const routeText = safe(path);
  const titleText = safe(title);
  const groupText = safe(group);
  const labelText = safe(groupLabel);
  const idText = safe(id);
  const sourceText = safe(contract.source);
  const availabilityText = safe(contract.availability);
  const emptyText = safe(contract.empty);
  const noteText = safe(contract.note);
  const inputId = `${id}-parameter`;
  const row = (name, detail, state) => [F.mono(name), detail, F.badge(state, state === '示意样本' ? '' : 'accent')];
  const emptyState = (text) => [F.tableEmpty(text), F.skeleton('100%')].join('');
  const sampleNote = F.note('示意样本 · 非业务读数；具体取值只来自上表登记的数据源。');
  const contractTable = F.table(['契约项', '内容', '来源 / 判定', '状态'], contract.rows.map(r => [
    F.mono(r[0]), r[1], r[2], F.badge(r[3], r[3] === '已登记' ? 'accent' : ''),
  ]), { density: 'compact' });

  let main = '';
  if (contract.layout === 'exam') {
    main = [
      F.readout('进度读数', '—', '', { plain: true }),
      F.table(['数据项', '工程来源', '状态'], [
        row('题卡 / 选项', 'public/questions/*.json · data::load_bank', '来源已登记'),
        row('判分 / 进度', '本地练习 / 考试存档派生', '待补数据'),
      ], { density: 'compact' }),
      F.alert(noteText, { tone: 'info' }),
    ].join('');
  } else if (contract.layout === 'read' || contract.layout === 'index') {
    main = [
      F.wizard(['确认主题', '阅读要点', '对照数据', '核对依据'], { current: 0, ariaLabel: `${titleText}阅读流程` }),
      F.readout('条目数', '—', '条', { plain: true }),
      F.table(['数据项', '工程来源', '状态'], [
        row('知识 / 速查条目', 'crates/core 静态常量 · data/glossary', '来源已登记'),
        row('三语正文', 'data/knowledge-i18n 词典', '来源已登记'),
        row('底部自测', 'TopicQuiz · 题库 A 库', '来源已登记'),
      ], { density: 'compact' }),
      sampleNote,
    ].join('');
  } else if (contract.layout === 'tools') {
    main = [
      F.field({
        id: inputId,
        label: `${titleText} / 主参数`,
        control: F.input({ id: inputId, placeholder: '待输入参数', ariaLabel: `${titleText}主参数` }),
        hint: '参数与结果同屏；结果由输入 / 文件 / Worker 生成',
      }),
      emptyState(emptyText),
      F.table(['数据项', '工程来源', '状态'], [
        row('主参数', '用户录入 / 上传文件', '待补数据'),
        row('联动结果', '纯前端公式 / decode-worker.js', '随输入可得'),
        row('图形', '仅交互示意', '示意样本'),
      ], { density: 'compact' }),
      sampleNote,
    ].join('');
  } else if (contract.layout === 'board') {
    main = [
      F.readout('实时读数', '—', '', { plain: true }),
      emptyState(emptyText),
      F.table(['数据项', '工程来源', '状态'], [
        row('来源与时间戳', sourceText, contract.api ? '需后端 · 可降级' : '本地 / 静态数据'),
        row('趋势 / 统计', '本地存档或 API 时间序列', '待补数据'),
        row('空态与降级', 'DataStatusNotice 四档文案', '来源已登记'),
      ], { density: 'compact' }),
      F.alert(noteText, { tone: contract.api ? 'warn' : 'info' }),
    ].join('');
  } else if (contract.layout === 'map') {
    main = [
      F.readout('空间读数', '—', '', { plain: true }),
      emptyState(emptyText),
      F.table(['数据项', '工程来源', '状态'], [
        row('地图几何', 'dxcc-entities.bin · cn-provinces.bin', '来源已登记'),
        row('网格 / 点位', 'logbook · station-info · /api/geocode', '待补数据'),
        row('点选详情', '真实实体 / 网格记录', '随输入可得'),
      ], { density: 'compact' }),
      sampleNote,
    ].join('');
  } else if (contract.layout === 'log') {
    main = [
      F.field({
        id: inputId,
        label: `${titleText} / 记录项`,
        control: F.input({ id: inputId, placeholder: '待录入呼号 / 记录项', ariaLabel: `${titleText}记录项` }),
        hint: '字段与表格共用一条对齐轴；导出结果由用户动作生成',
      }),
      emptyState(emptyText),
      F.table(['数据项', '工程来源', '状态'], [
        row('QSO 字段', 'logbook · contest-session', '待补数据'),
        row('导出回执', '用户点击后现场生成', '随输入可得'),
        row('静态赛历', 'CONTEST_CALENDAR', '来源已登记'),
      ], { density: 'compact' }),
      sampleNote,
    ].join('');
  } else {
    main = [
      F.tile('页面定位', routeText, `${titleText} · ${labelText}`),
      emptyState(emptyText),
      F.table(['数据项', '工程来源', '状态'], [
        row('入口元数据', 'crates/core/src/registry.rs', '来源已登记'),
        row('本地摘要', '题库 / 本地存档 / 备份 key', '待补数据'),
        row('可选实时摘要', '/api/solar 与离线快照', '需后端 · 可降级'),
      ], { density: 'compact' }),
      F.alert(noteText, { tone: 'info' }),
    ].join('');
  }

  const aside = [
    F.readout('路径', routeText, '', { plain: true }),
    F.tile('板 ID', idText, `${sig} · ${archetype.name}`),
    F.chips([labelText, archetype.name, sig], { sm: true }),
    F.readout('数据可得状态', availabilityText, '', { plain: true }),
    F.btn('查看数据契约', { variant: 'accent' }),
    F.note('所有读数由数据契约决定；无来源时保持空态。'),
  ].join('');

  const states = [
    ['加载', '骨架屏 · 不替换页内内容', 'aria-busy'],
    ['空态', '无读数 / 无命中 / 解码 no-signal', 'role=status'],
    ['后端降级', 'DataStatusNotice 四档文案 + 来源 / 时间戳', 'aria-live=polite'],
    ['错误', '原因 + 修正建议', 'aria-invalid'],
    ['示意样本', '可见文字「示意样本 · 非业务读数」', 'data-sample'],
  ];

  const dataPanel = F.panel('数据契约 / DATA CONTRACT', `${routeText} · ${availabilityText}`, [
    contractTable,
    F.alert(noteText, { tone: contract.api ? 'warn' : 'info' }),
    F.note(`来源：${sourceText}`),
  ].join(''));

  return `
  ${F.frame(labelText)}
  <div class="s9-page s9-page--tight" data-route-board="${idText}" data-sig="${sig}" data-data-source="${sourceText}" data-availability="${availabilityText}" data-api="${contract.api ? '1' : '0'}">
    <div class="s9-panel" ${S9.attrI(1)}>
      <div class="s9-panel-body s9-stack">
        ${F.spread(`${F.label('ROUTE / 路由骨架板')}${F.tag(`${sig.toUpperCase()} · ${archetype.name}`, { accent: true })}`)}
        ${F.row(`${F.mono(routeText)}${F.label(`${groupText} / ${labelText}`)}`)}
        <h2 class="s9-h" style="font-size: 26px">${titleText}</h2>
        ${F.note(`本页按 ${archetype.name} 版式渲染路由骨架；页面级设计见 ${S9.PAGE_LEVEL_COUNT} 张页面级板，数据形态、可得状态与空态策略由 ${F.mono('S9.routeDataContract')} 解析，不使用路径哈希生成业务读数。`)}
      </div>
    </div>

    ${F.cols(`
      <div class="s9-stack">
        ${F.panel('首屏任务 / PRIMARY TASK', `${archetype.name} · ${titleText}`, main)}
        ${F.panel('逐页信息架构 / INFORMATION ARCHITECTURE', '一页一路径', F.table(['层级', '独立内容', '依据'], [
          ['页面容器', '本板专属的区块顺序与栅格比例', 'S9.routePage'],
          ['内容数据', contract.items.join(' / '), sourceText],
          ['关联说明', '族级参考可对照，不参与覆盖判定', 's9-console-page-coverage.md §6'],
        ], { density: 'compact' }))}
      </div>
      <div class="s9-stack">
        ${F.panel('控制与读数 / CONTROLS', '输入输出同一视图', aside)}
        ${F.panel('状态与无障碍契约 / STATES', '视觉 + 文字 + ARIA', F.table(['状态', '视觉 / 文字', 'ARIA'], states, { density: 'compact' }))}
      </div>
    `, { cols: '8fr 4fr' })}

    <div class="s9-panel" ${S9.attrI(2)}>${dataPanel}</div>

    <div class="s9-panel" ${S9.attrI(3)}>
      ${F.panelHead('板判定 / ROUTE BOARD', `${routeText} → ${idText}`)}
      <div class="s9-panel-body s9-stack">
        ${F.table(['判定项', '本页结论', '落点'], [
          ['路由', routeText, 'crates/core/src/registry.rs'],
          ['视觉稿', `${idText}.js`, 'docs/design/s9/src/pages'],
          ['签名', sig, 'S9.ROUTE_ARCHETYPES'],
          ['数据支持', availabilityText, sourceText],
          ['覆盖', '独立板 · 不按分组兜底', 's9-console-page-coverage.md §6'],
        ], { density: 'compact' })}
        ${F.note('族级矩阵只保留为组件契约参考；' + S9.PAGE_LEVEL_COUNT + ' 张页面级 + ' + S9.SKELETON_COUNT + ' 张路由骨架，routeBoard() 只认精确路径，所有新读数必须有工程数据源。')}
      </div>
    </div>
  </div>`;
};
