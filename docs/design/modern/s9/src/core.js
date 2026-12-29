/* S9 CONSOLE · s9/src/core.js · 逻辑模块见 docs/design/modern/s9-console-design-structure.md */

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
  { id: 'spec', group: '规格与思路', title: '设计总版', route: 'MASTER / SPEC', sig: 'system', note: '概念、配色、字体、几何、状态与流程的唯一事实源' },
  { id: 'home', group: '备考闭环', title: '首页', route: '/', sig: 'landing', note: 'Hero → 备考信号 → 今日开台 → 学习记录 → 实时传播 → 快速入口与收尾' },
  { id: 'practice', group: '备考闭环', title: '练习', route: '/practice', sig: 'practice', note: '波段键 / 题卡 / PracticeRig 仪器面板 / 判分反馈 / 底栏' },
  { id: 'exam', group: '备考闭环', title: '模拟考试', route: '/exam', sig: 'exam', note: 'TX WINDOW / 七段倒计时 / 答题卡 / 交卷确认 / 结算态' },
  { id: 'mistakes', group: '备考闭环', title: '错题集', route: '/mistakes', sig: 'browse', note: '未来 7 天待复习柱 / 薄弱分类筛选 / 域×知识点热力 / 点图表就地筛列表' },
  { id: 'review', group: '备考闭环', title: '知识卡片', route: '/cards', sig: 'practice', note: '降噪复习 / 卡组波段键 / 翻卡 / 掌握度读数' },
  { id: 'progress', group: '备考闭环', title: '学习进度', route: '/progress', sig: 'board', note: '学习读数 / 28 天瀑布 / 学习计划 / 备考信号 / 备考状态 / 覆盖率 / 薄弱项 / 成就 / DXCC' },
  { id: 'quest', group: '备考闭环', title: '通联路线', route: '/map', sig: 'practice', note: '关卡带 / 下一站组卷 / 信号格规则 / 关卡状态 / 路线提示 / 加载与失败态' },
  { id: 'reference', group: '知识与速查', title: '考试速查', route: '/reference', sig: 'read', note: '操作证权限 / 分区号 / RST / 发射类别 / 电平换算 / 单位前缀 / 通联短语 / 依据与核对 · 分组胶囊就地筛选' },
  { id: 'browse', group: '备考闭环', title: '分类浏览', route: '/browse', sig: 'index', note: '筛选条吸附 / 左侧标尺 / 行长入位 / 空态 NO SIGNAL' },
  { id: 'tools', group: '工具与实时', title: '小工具', route: '/tools', sig: 'tools', note: '66 工位 / 5 组 / 吸顶目录 + 单工位工作区 / 工位全图 / 四档图例 / 4 条独立工作台' },
  { id: 'toolworkbench', group: '工具与实时', title: '波形实验室', route: '/waveform-lab', sig: 'lab', note: '四站机架 / 01 波形台（时域+频谱+功率）/ 02 符号台（星座+眼图）/ 03 滤波台（幅频+相频+群延迟）/ 04 容量台（SE–SNR + 极限尺）· 全部本地计算' },
  { id: 'lab', group: '工具与实时', title: 'SDR 瀑布图', route: '/sdr-waterfall', sig: 'lab', note: '信号链 / 观测台 / 频谱 + 瀑布 / 噪声本底 / WAV 离线分析 / 6 态 / 页尾 0 块' },
  { id: 'indexref', group: '知识与速查', title: '公式速查', route: '/formulas', sig: 'index', note: '7 章索引 / 35 条公式 + 14 项换算的读数行 / 常驻计算入口 / 仅展示态 / 数据契约' },
  { id: 'knowledge', group: '知识与速查', title: '数字模式', route: '/modes', sig: 'read', note: '模式图谱 / 19 模式 × 5 字段按语音·数据两族 + 共用 5Hz–20kHz 对数带宽尺 / 7 条用途索引 / 页尾自测与相关主题位置' },
  { id: 'dashboard', group: '工具与实时', title: '实时仪表盘', route: '/dashboard', sig: 'board', note: '数据总线 / 太阳与空间天气 / DX 与空间 / 现在守哪一段 / 覆盖与稀有度 / 页尾 0 块' },
  { id: 'map', group: '工具与实时', title: '灰线地图', route: '/grayline', sig: 'map', note: '等距圆柱世界地图 / 晨昏圈 + 夜半球 / 太阳直射点 + 反日点 / UTC 时钟 / ±12 h 偏移 / 5 预设 / 图例 4 项 / 页尾 0 块' },
  { id: 'log', group: '工具与实时', title: '通联日志', route: '/log', sig: 'log', note: 'QSO 录入 / 筛选表 / QSL 状态 / 体检 / 奖状 / 网格' },
  { id: 'aux', group: '工具与实时', title: '竞赛录入', route: '/contest-log', sig: 'log', note: '场次 / 快速录入 / 实时查重 / 本场记录 / 配速 / 赛后分析 / 导入回执；SCP 候选与 Cabrillo' },
  { id: 'command', group: '全局与组件', title: '⌘K 调谐台 · 设置弹层', route: 'PORTAL / ⌘K', sig: 'portal', note: '桌面 / 移动双态全局搜索 Dialog · 四形态共用页头页脚 · 六态矩阵 · 设置抽屉' },
  { id: 'kitall', group: '全局与组件', title: '基础组件总览', route: 'KIT / OVERVIEW', sig: 'kit', note: '七个组件族集中一页 / 按钮 Chip / 选择 / 表单选择器 / 数据表格 / 导航 / 浮层反馈 / 图标与状态口径' },
  { id: 'kitbase', group: '全局与组件', title: '基础组件 · 表单输入', route: 'KIT / FOUNDATION', sig: 'kit', note: 'Button 尺寸层级 / Chip 变体 / Checkbox · Radio · Switch / Field 表单 / 上传区' },
  { id: 'kitlayout', group: '全局与组件', title: '表格 · 布局 · 容器', route: 'KIT / TABLE & LAYOUT', sig: 'kit', note: 'Table 排序与选中 / 密度 / 空态 / 分页 / 版心栅格 / 断点 / 容器族' },
  { id: 'navmenu', group: '全局与组件', title: '侧边导航 · 悬浮入口', route: 'KIT / NAVIGATION', sig: 'index', note: '工具目录 / 分类树 / 目录项 8 态 / 窄屏悬浮 FAB 与右侧抽屉展开 / z 档与互斥' },
  { id: 'kitpick', group: '全局与组件', title: '输入补全 · 选择器', route: 'KIT / PICKERS', sig: 'kit', note: 'NumberField · DatePicker 42 格 · TimePicker 双列 · Select 弹层 · Field 子态 · 六档尺寸 · Led 三态' },
  { id: 'kitdisplay', group: '全局与组件', title: '只读展示 · 数据形态', route: 'KIT / DISPLAY', sig: 'kit', note: 'Readout vs Input · Badge vs Chip · Tile · Formula · ErrorState · QRow 题目卡 · 表格两档密度与排序态 · 骨架屏' },
  { id: 'kitsurface', group: '全局与组件', title: '弹层 · 反馈 · 图标', route: 'KIT / OVERLAY', sig: 'kit', note: 'Toast 三态 · Confirm 语气 · Dialog 家族 · Popover · Tooltip · Sheet · MIcon 20px · 外壳组件' },
  { id: 'components', group: '全局与组件', title: '组件与状态矩阵', route: 'KIT / COMPONENTS', sig: 'kit', note: '按钮 8 态 / 旋钮滑块 / 开关波段键 LED / 数据套件' },
  { id: 'motion', group: '全局与组件', title: '交互流程与动效分镜', route: 'MOTION / STORYBOARD', sig: 'motion', note: 'TUNE / SCAN / MODE / 答题反馈四组分镜' },
  { id: 'nec', group: '工具与实时', title: '天线矩量法求解', route: '/nec', sig: 'tools', note: '吸顶读数 / 7+5 双栏 / WebGL2 三维方向图 / 设计存档并排对比' },
  { id: 'smith', group: '工具与实时', title: '史密斯圆图与匹配', route: '/smith', sig: 'tools', note: '页头网络示意 / 可拖圆图与 R·X 滑杆 / L 型两组解 / SWR≤2 带宽窗 / 相关工具 4 条' },
  { id: 'voiceqso', group: '工具与实时', title: '话音通联', route: '/voice-qso', sig: 'practice', note: '页头 60 秒表盘 / 台站条 / 4 格规格 / 常驻 TX 收发条（计时 + 60 秒窗 + 七项进度）/ 01 来电 / 02 报话单 / 03 评判 / 04 状态与边界 / 05 页尾' },
  { id: 'morse', group: '知识与速查', title: '莫尔斯电码', route: '/morse', sig: 'practice', note: '四路训练 / 54 字符码表 / 三项听抄 / 时值' },
  { id: 'satpass', group: '工具与实时', title: '业余卫星', route: '/satellites', sig: 'map', note: '站址与过境提醒 / 多普勒固定与线性 / 电台 CAT / GS-232 旋转器 / ISS 实时 / 9 颗卫星频率架' },
  { id: 'choro', group: '工具与实时', title: 'DXCC 世界地图', route: '/dxcc-map', sig: 'map', note: '三态着色 / 波段台 / 实体读数 / 点实体跳日志' },
  { id: 'eme', group: '传播与设备', title: 'EME 月面反射（地月地）', route: '/eme', sig: 'read', note: '地月地链路 / 参数与此刻读数 / 24 小时时刻表 / 本台与共同窗口 / 概念 · 设备 · 要点' },
  { id: 'achievements', group: '站点直链', title: '成就墙', route: '/achievements', sig: 'board', note: '页头总账 / 四族 22 枚 / 未解锁与日期 / 新解锁提示（原位重画）' },
  { id: 'pg_license_html', group: '站点直链', title: '许可与对应源码', route: '/license.html', sig: 'read', note: '静态许可文档 · 2 许可闸门 / 6 声明文件 / 7 条来源 · 页尾 0 块' },
  { id: 'uispec', group: '知识与速查', title: 'UI 设计规范', route: '/ui-spec', sig: 'read', note: '页头 / 章节脊柱 / 00 总则 / 01 组件 / 02 图标 / 03 色彩 / 04 排版 / 05 动效 / 06 状态' },
];

S9.state = {
  board: 'spec',
  theme: 'dark',
  scheme: 'classic',
  grid: 0,
  reduce: 0,
  liveBg: 'auto',
  topicQuiz: 1,
  mobile: 0,
  mobileWidth: 390,
  // 小工具 / 计算台：当前工位、目录搜索、分组筛选、窄屏目录开关。
  tbTool: 'freq-wavelength',
  tbQuery: '',
  tbGroup: 'all',
  tbCat: 0,
  tbMap: 0,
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
  rec: false,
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
  flashPhase: 'front',
  flashBank: 'A',
  flashIndex: 12,
  flashKnown: 7,
  flashUnknown: 3,
  flashSkipped: 1,
  flashOpenExplain: false,
  glossQ: '',
  glossCat: '全部',
  glossAbbr: false,
  glossLimit: 60,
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

/* 视口预览宽度：桌面 = 不设固定宽度；固定宽度统一 320–1600。
   ≤480 走板内手机壳（沿用 #board[data-view='mobile'] 重排），>480 走嵌入 iframe（真实视口媒体查询）。
   预设与跨版参数（board-shell.md §3 / §5）两侧同源。 */
S9.VIEWPORT = {
  min: 320,
  max: 1600,
  step: 10,
  default: 390,
  inlineMax: 480,
  presets: [360, 390, 480, 640, 768, 1024, 1280],
};
S9.clampViewportWidth = (value, fallback = S9.state.mobileWidth) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return clamp(fallback === undefined ? S9.VIEWPORT.default : fallback, S9.VIEWPORT.min, S9.VIEWPORT.max);
  return clamp(Math.round(n), S9.VIEWPORT.min, S9.VIEWPORT.max);
};
S9.renderedBoard = null;
S9.homeRevealed = new Set();
S9.isReduced = () => S9.state.reduce === 1
  || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/* 做题板对应产品 body[data-page-mode]：动态背景整层静默（不随偏好恢复）。 */
S9.QUIZ_BOARDS = new Set(['practice', 'exam', 'pg_battle', 'pg_daily_challenge']);
/* 生效档位（写 html[data-live-bg]）。偏好 auto 时桌面 / 宽视口预览为 full，窄视口（<768）与无悬停粗指针为 lite；
   off、动效降级 / 系统减少动效、做题板为 static。 */
S9.liveBgTier = () => {
  const pref = S9.state.liveBg || 'auto';
  if (pref === 'off' || S9.isReduced() || S9.QUIZ_BOARDS.has(S9.state.board)) return 'static';
  if (pref === 'full') return 'full';
  const width = S9.state.mobile
    ? S9.clampViewportWidth(S9.state.mobileWidth)
    : window.innerWidth;
  const coarse = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  return width < 768 || (coarse && !S9.state.mobile) ? 'lite' : 'full';
};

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
  footnote: 1600,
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

/* 186 条路由各有一个页面级板文件；骨架模板只给「新增但还没落页面级板」的路由兜底，
   当前 S9.SKELETON_COUNT 为 0。页面路径 / 标题 / 分组 / 签名由各板自己传入。
   这里只放渲染契约，不替代「一页一文件」的板注册。 */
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
   契约按 layout 归并，再由 key / path 上的窄表覆盖，避免每张板各写一份假数据。 */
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
  '/achievements': {
    source: 'ham_web_core::achievements::{ACHIEVEMENTS（22 枚 × 名称 / 条件 / 图标）, AchStats, unlocked} · crates/app/src/achievements.rs · localStorage study-stats / 题库 JSON（覆盖率）/ daily-checkin / exam-history / daily-challenge / logbook / dxcc_wanted_done / bookmarks / morse-koch / achievements-unlocked / achievements-seen',
    availability: '本地存档 · 无需联网',
    empty: '无任何本地记录 → 0 / 22，22 枚全部未解锁；achievements-unlocked 缺项 → 已解锁日期显示 —；achievements-seen 缺项只影响全局提示是否重放，不影响本页读数；题库未加载时覆盖率项按未解锁',
    items: ['22 枚徽章（名称 / 条件 / 族）', '已解锁集合与解锁日期', '已解锁数 / 总数', '四族计数（呈现）', '22 格灯带（呈现）', '右下角新解锁提示', '学习进度出口'],
    note: '只读本地存档与编译期常量，不写 URL / 不发请求；四族分组、A1–D3 陈列号、灯带、族计数、徽章环与提示样张是呈现派生。产品页未改。',
  },
  '/rbn': {
    source: 'GET /api/rbn?callsign= · crates/server/src/rbn.rs（telnet.reversebeacon.net:7000 · 4 s 监听 · 30 s 缓存 · ≤ 100 条）· crates/app/src/pages/rbn.rs · components/spot_coverage.rs · ham_web_core::spot_coverage::{aggregate, SECTORS} · dxcc::lookup + grid::{grid_from_lat_lon, distance_bearing} · localStorage station-info',
    availability: '需后端 · 可降级；查询是本页唯一的远端动作，方位统计另需本机网格',
    empty: '未查询 → 结果区空；返回 0 条 → 「监听期间没有收到该呼号的信标报告（RBN 为实时流，仅在你发报时才会被记录）。」；请求失败 → 「查询暂不可用，请确认已通过后端（dev-full / serve）访问，或稍后重试。」；无本台网格 → 02 只显示提示；接收台网格全无效 → 「这批报告里没有可用的接收台网格。」',
    items: ['查询呼号（预填 station-info.callsign）', '报告 6 字段：spotter / freq_khz / band / mode / snr / wpm', '8 扇区报告数 / 平均 SNR / 分布', '波段胶囊（结果里 >1 个波段时出现）', '参与统计条数（网格无效的已跳过）', '空态 / 失败态 / 输入为空 / 本台网格缺失'],
    note: '不写 URL / 不落盘 / 不发第二个请求；查询时重读 station-info.gridsquare 再算方位。RBN 报告无时间戳，页面传 show_hourly=false，本页不画时段分布。方位由 DXCC 实体中心换算成 4 位网格得到，属粗定位；平均 SNR 是 dB 的算术平均。页尾自测 / 相关主题均未登记 /rbn，站内搜索只收页面入口；ProvenanceNote 未挂载。',
  },
  '/dashboard': {
    source: 'GET /api/solar · /api/solar/history · /api/alerts · /api/spots · /api/iss · /api/most-wanted · GET /api/psk-reporter?callsign= · localStorage station-info / cat-settings · ham_web_core::{watch_windows, solar::live_level, spot_coverage}',
    availability: '需后端 · 可降级；七路各自加载 / 失败，PSKR 与守听窗口另需本机呼号 / 网格 / 类别',
    empty: '各卡独立：太阳字段 null → —；通量历史空 → 「暂无日粒度通量数据」；警报无 → 「当前无有效警报」；spots / ISS / 最想要失败 → 「暂不可用」；PSKR 无呼号 / 无网格给固定提示，无报告 → —；未选类别时守听窗口只给提示',
    items: ['太阳通量 30 天（/api/solar/history · 600 s）', 'K 指数 / 太阳通量 / 黑子数（/api/solar · 60 s）', '最新一条空间天气警报（/api/alerts）', 'DX 热点前 5 条（/api/spots）', 'ISS 经纬度（/api/iss）', '13 个守听窗口与可靠度（watch_windows + voacap）', 'PSKR 8 扇区覆盖 / 平均 SNR / 报告数（进入时一次）', 'DXCC 最稀有前 5（/api/most-wanted）'],
    note: '页面不发第二个请求、不手动刷新；/api/solar、/api/alerts、/api/spots、/api/iss、/api/most-wanted 与守听时钟各自 60 s（UTC 钟 30 s），/api/solar/history 600 s，/api/psk-reporter 只在进入时一次。空态 / 降级不替换页内其它内容；卡片整块可点进对应详情页，页尾不追加自测与相关主题。',
  },
  '/solar': {
    source: 'GET /api/solar（HamQSL）· /api/xray（GOES）· /api/alerts · /api/kp-forecast（NOAA SWPC）· 降级直连 NOAA SWPC 的 planetary_k_index_1m 与 observed-solar-cycle-indices · ham_web_core::solar::{SOLAR_INDICES, CONDITIONS, CYCLE_NOTES, propagation_level} · kp_forecast::{live_outlook, level, g_scale} · data/knowledge-i18n/{en,es}/solar.json',
    availability: '需后端 · 四路各自加载 / 失败；/api/solar 失败时直连 NOAA 降级；页尾自测与相关主题未登记',
    empty: '四路各自空态：实时读数 — 与「实时数据暂不可用」；Kp「预报暂时取不到」/「数据里没有预报时段」；警报「当前无有效警报或数据暂不可用」；波段 / X 射线 / 趋势整块隐藏；不补 0',
    items: ['K / SFI / SSN / A 与更新时间', '传播结论（K / SSN / SFI 派生）', '8 时段 × 4 日 Kp 与 observed / estimated / predicted', '≤ 10 条空间天气警报（140 字截断）', '4 组 × 昼 / 夜的波段条件', '近 6 小时 X 射线 series 与耀斑等级', '近 12 个月 f10.7 趋势', '5 条指数 / 4 档分级 / 3 条周期要点（静态）'],
    note: '不写 URL / 不落盘；页头「刷新」重取 solar / xray / 趋势并触发 Kp 卡，Kp 每 600 秒、时钟每 60 秒，警报只在挂载时取一次。四路各自失败只影响自己，空态不替换其它面板。页尾自测 / 相关主题未登记，站内搜索只有页面入口。',
  },
  '/grid-map': {
    source: 'crates/app/src/pages/grid_map.rs · pages/log/grid_map/*（state / toolbar / stats_bar / overlay / panels / details）· pages/map/map_view.rs · ham_web_core::{grid, grid_filter, log_stats} · localStorage logbook / station-info / stats-scope · GET /api/geocode',
    availability: '本地日志 + 编译期几何 · 本地可得；反查地名需后端（/api/geocode 失败时只给中心经纬度）',
    empty: 'logbook 为空 → 只画查询标记与本台，读数为 0；station-info 无网格 → 不画本台与路径、路径开关禁用；筛选无命中 → 热力清空、读数 0；查询非法 → 输入框内联错误句',
    items: ['已通联网格 / field / square 聚合', '波段 / 模式 / DXCC / 年份 / QSL / 呼号筛选', '统计口径（全部 / 台站 / 操作员）', '查询中心与反查地名', 'field / square 热力与点击明细', '灰线 / 通联路径图层', '本台 field / 全球 square 猎取', '导出 SVG / 复制摘要'],
    note: '页头「已通联 N 个网格」按统计口径算，不随地图筛选变化；读数条的 field / square / 网格 / DXCC / QSL 随筛选重算；猎取条与邻近推荐按全量日志算，不随筛选变化。设计板用一组示例日志快照，全部读数由快照派生，不补路径哈希；地名在图内标「示例地名」。页尾未登记相关主题与自测，块不出现。',
  },
  '/dxcc-map': {
    source: 'crates/app/src/pages/dxcc_map.rs · pages/map/{map_view, dxcc_overlay, choropleth_overlay, world_data}.rs · ham_web_core::{dxcc, award_progress, log_stats} · data/dxcc.txt（340 实体）· public/dxcc-entities.bin（174 边界）· localStorage logbook / stats-scope',
    availability: '本地日志 + 编译期几何 · 离线可得；不发请求 / 不写 URL',
    empty: 'logbook 为空 → 0 / 0 / 340，地图全为未通联色，波段台只有「全部」；边界加载失败 → 地图区显示失败句，统计与实体表仍可用；未选实体 → 右侧提示「点地图上的实体」；未通联实体 → 详情写「未通联」，不补波段',
    items: ['DXCC 三态：已确认 / 已通联 / 未通联', '340 实体：174 边界 + 166 中心点', '波段切换（只列日志里出现过的波段）', '统计口径（全部 / 台站 / 操作员）', '已通联 / 已确认 / 未通联计数', '实体详情 5 字段 + 波段清单', '点实体跳 /log?q=实体名'],
    note: '着色与计数全部由本地 logbook 的 AwardProgress 派生；统计口径与日志页 / 统计页 / 报告页共用同一个 localStorage 值。已确认 = QSO 的 QSL 已收到（纸卡 / LoTW / eQSL）；已确认是已通联的子集。地图几何来自 public/dxcc-entities.bin，174 个实体有边界，其余 166 个以中心点标记；边界加载失败不画假边界。不写 URL / 不落盘 / 不发请求。页尾无相关主题 / 自测（/dxcc-map 未登记 related 与 topic_quiz）。设计板用一组示例日志快照，全部读数由快照派生，不补路径哈希；示例快照在板内标「示例快照」。',
  },
  '/compliance': {
    source: 'ham_web_core::license_compliance::{check, Class, Compliance, LawRef} · license_classes::{CLASS_A_MAX_W, CLASS_B_HF_MAX_W, CLASS_C_HF_MAX_W, VHF_THRESHOLD_MHZ, CLASS_A_UPPER_MHZ} · bands::{BANDS, Usage, parse_range_mhz} · frequencies::band_of_opt · radio_law::law · data/i18n/{zh,en,es}/radio.json（12 条 radio.compliance-*）',
    availability: '编译期静态规则 · 本地即时判定；无加载 / 错误 / 空态',
    empty: '输入为空、0、负数或非数字时只给固定错误句；结果区不显示波段 / 功率 / 协调 / 法条',
    items: ['A / B / C 三类操作证', '频率（MHz）', '命中的业余业务划分（范围 / 使用状态 / 常用波段）', '类别权限与功率上限', 'ITU 脚注 e.i.r.p. 上限', '频率协调判定', '法条引用第 30 / 15 / 32 条'],
    note: '判定在本机完成：频率划分来自 bands::BANDS，类别功率上限来自 license_classes，法条只给 /radio-law 的原文锚点链接；不写 URL / 不落盘 / 不发请求。类别选择与频率输入是唯一用户动作；结果随输入实时重算，没有「查询」按钮。页尾自测 / 相关主题未登记，站内搜索只有页面入口，ProvenanceNote 未挂载。',
  },
  '/signal-id': {
    source: 'crates/core/src/signal_id.rs（PROFILES 19 条 · Sound 6 / Rhythm 5 / Bandwidth 4 · SignalQuery / narrow / profile / overlaps）· crates/app/src/pages/signal_id.rs（3 组 ChipGroup / 候选列表 / 空态）· data/i18n/{zh,en,es}/{signal,shell}.json · crates/core/src/registry.rs',
    availability: '编译期静态特征表 · 本机即时收窄；无后端、无加载',
    empty: '默认返回全部 19 条；条件互相矛盾时返回 0 条，页面显示固定空态句，不猜「最接近」',
    items: ['19 条模式特征（key / sounds / rhythms / bandwidth_hz / page）', '3 组单选条件：听感 6 + 不限 / 节奏 5 + 不限 / 带宽 4 + 不限', '匹配规则：听感 ∈、节奏 ∈、带宽区间闭区间有交集', '候选列表（按 PROFILES 顺序，无排序 / 分页）', '19 个页面入口（17 个唯一路径）', '页尾 0 块（自测 / 相关主题 / 溯源均未登记）'],
    note: '不写 URL / 不落盘 / 不发请求；筛选只在组件信号里，刷新即回到「不限」。听感 / 节奏 / 带宽 / 候选刻度是呈现派生，PROFILES 与页面文案不改写；本页不播放音频、不运行解码器，协议与能否解码交给各模式页。',
  },
  '/regulations': {
    source: 'ham_web_core::regulations::{LICENSE_LEVELS（3 类）, REGULATIONS（6 条）, REG_TIPS（4 条）} · core::provenance["regulations"] · data/knowledge-i18n/{en,es} · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（regulations_data_populated 断言：等级 ≥ 3 / 管理要点 ≥ 5 / 合规要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['3 类操作证（名称 + 说明）', '6 条管理要点（名称 + 说明）', '4 条合规要点', '3 阶段分组与 6 个阶段标签（呈现派生）', '许可闸门与关键差异（呈现派生）', '自测 3 题（外壳 · 可为空）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发业务请求；3 类、6 条与 4 条逐字照录 core，中文经知识库词典翻译。许可闸门、关键差异、阶段分组、2 字标签与页头计数是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/history': {
    source: 'ham_web_core::history::HISTORY_TIMELINE（8 条 × 2 字段）· data/knowledge-i18n/{en,es}/history.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（history_populated 断言：≥ 6 条且年份 / 事件非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['8 个里程碑（年份 + 事件）', '4 段时代分组（呈现派生）', '6 项专名名录（呈现派生）', '1888 → 1990s– 跨度卡（呈现派生）', '自测 3 题（外壳 · 可为空）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；8 条年份与事件逐字照录 core，中文经知识库词典翻译（8 组键）。时代分组、等距跨度卡、专名名录、节点编号与摘词是呈现派生，原文整句仍在各条里；跨度卡按节点数分段，不代表真实年代比例。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/grid': {
    source: 'ham_web_core::grid_system::{GRID_LEVELS（4 条：位数 / 示例 / 精度）, GRID_NOTES（3 条）} · data/knowledge-i18n/{en,es}/grid_system.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（grid_system_populated 断言：GRID_LEVELS ≥ 3 / GRID_NOTES 非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['4 个网格层级（位数 / 名称示例 / 精度与用途）', '3 条说明要点', '字位板与层级托架（呈现派生）', '10×10 / 24×24 缩放格与 pips（呈现派生）', '8 位缺口（无示例 / 无细分 / 无数值精度 · 不补）', '自测 3 题（外壳 · 可为空）', '相关主题 4 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；4 个层级与 3 条说明逐字照录 core，中文经知识库词典翻译（15 组键）。字位板、10×10 / 24×24 缩放格、层级编号、pips 与摘词是呈现派生，原文整句仍在各条里；8 位原文无示例、无细分规则、无数值精度，板上不补。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/qsl-card': {
    source: 'ham_web_core::qsl_card::{QSL_REQUIRED（4 条 × 2 字段）, QSL_DESIGN_TIPS（4 条）} · data/knowledge-i18n/{en,es}/qsl_card.json · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（qsl_card_data_populated 断言：必备 ≥ 3 / 建议非空）；本页无加载 / 错误 / 空态',
    items: ['4 条必备信息（名称 + 说明）', '4 条设计建议', '卡面四区示意（呈现派生）', '01–08 校样编号与读 / 画 / 写 / 印（呈现派生）', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；4 条必备与 4 条建议逐字照录 core，中文经知识库词典翻译（12 组键）。卡面四区、01–08 编号、读 / 画 / 写 / 印标签与留白注是呈现派生，原文整句仍在各条里；卡面示意不标实际尺寸。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/qsl-labels': {
    source: 'crates/app/src/pages/qsl_labels/{qsl_labels_page,label_view}.rs · ham_web_core::qsl_labels::{LAYOUTS（5 种）, layout, build, paginate} · qsl_status::{QslVia, mark_sent} · logbook（localStorage + IndexedDB）· station-book · data/i18n/{zh,en,es}/{shell,log,exam}.json · registry::MODULES',
    availability: '本机日志 + 编译期版式表 · 本地可得；无后端请求',
    empty: 'logbook 为空 → 「日志里还没有通联记录。」；范围=未寄出且全部已寄出 → 「没有待寄出的通联。可切换到「全部」重新打印。」；起始日期过滤为空 → 固定日期空态；本台呼号为空时标签不显示 From 并告警',
    items: ['通联范围（未寄出 / 全部）', '起始日期', '5 种标签版式（纸张 / 列×行 / 标签尺寸 / 每张容量）', '跳过前 N 张（0–每页−1）', '按呼号合并 + 拆张', '分页与空位', 'QSL 寄出方式（卡片局 / 直寄）', '标记为已寄出（QSL_SENT / QSL_SENT_VIA）', '浏览器打印（@page 取当前版式）', '页尾 0 块（自测 / 相关主题未登记）'],
    note: '不写 URL / 不发请求；写入两处：版式选择写 localStorage qsl-label-layout（刷新后保持），「标记为已寄出」写 logbook 的 QSL_SENT=true、QSL_SENT_VIA=所选方式并持久化。合并 / 拆张 / 分页 / 跳过全部由 core 的 build / paginate 计算，板内读数取同一套纯函数；标签内容的英文（To Radio / Confirming QSO / Date / UTC / MHz / Mode / RST / From / PSE QSL TNX 73）是印刷内容，固定不译。打印调用 window.print()，@page 纸张取当前版式、margin 0。页尾自测 / 相关主题未登记，块不出现。',
  },
  '/qsl-designer': {
    source: 'crates/app/src/pages/qsl_designer.rs · ham_web_core::qsl_card::{CardTemplate::ALL, CARD_MM, layout, decor} · qsl_sheet::{Imposition::ALL, sheet, CUT_MARK_MM, CUT_MARK_GAP_MM} · pages/log 的 logbook 与活动台站档案 · localStorage qsl-card-template / qsl-card-imposition · util::{download, debounce} · data/i18n/{zh,en,es}/{log,shell}.json · registry::MODULES',
    availability: '本机日志 + 活动台站档案 + 本地偏好 · 本地可得；无后端请求',
    empty: 'logbook 为空 → 「暂无记录，添加第一条通联日志吧。」；活动台站为空 → 本台呼号 / 网格 / 操作员留空；11 字段都可为空，空字段不印；渲染失败时导出 Toast「生成失败，请重试。」',
    items: ['3 种版式（经典 / 极简 / 醒目）', '从日志带入（最近 50 条 → 7 个字段）', '11 个卡片字段（台站 4 / 对方 2 / 通联 5）', '1400 × 890 预览（150 ms 防抖）', '导出 PNG（qsl-card-{CALL}.png）', '打印拼版（A4 竖向 1 张 / 横向 4 张 + 12 条裁切线）', '两处本地偏好（qsl-card-template / qsl-card-imposition）', '页尾 0 块（自测 / 相关主题未登记）'],
    note: '不写 URL / 不发请求 / 不上传；只有两处本地写入（版式与拼版偏好）与用户动作触发的 PNG 下载 / 浏览器打印。卡片版式几何由 qsl_card::layout / decor 计算，拼版坐标由 qsl_sheet::sheet 计算；预览按同一比例绘制，设计板另修正信息行首末列锚点与经典版 73 基线（提案，未改产品 core）。日志带入取最近 50 条，RST 优先 sent、空则借用 rcvd；文件名过滤呼号中的非字母数字字符。页尾自测 / 相关主题未登记，块不出现。',
  },
  '/antennas': {
    source: 'ham_web_core::antennas::{ANTENNAS, ANTENNA_THEORY} · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（antennas_have_svg_and_meta / antennas_cover_every_common_type / antenna_theory_populated 断言）；本页无加载 / 错误态',
    items: ['21 种型式（名称 / 缩写 / 增益 / 适用 / 简述 / 示意简图）', '6 族分组（呈现派生）', '增益区间（呈现派生）', '6 条理论要点', '自测 3 题（外壳）', '相关主题 6 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；21 条字段与 6 条要点逐字照录 core，中文经知识库词典翻译；族、增益区间与用途索引只影响排列与扫读，不新增数据。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/antenna-theory': {
    source: 'ham_web_core::antenna_theory::THEORY_SECTIONS（NEAR_FAR / Q_BANDWIDTH / G_T / MUTUAL_COUPLING）· data/knowledge-i18n/{en,es}/antenna_theory.json · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾只有相关主题，没有自测块',
    empty: '常量恒非空（all_sections_are_populated_and_well_formed 断言：4 节非空、每节有公式、tex 无 Unicode 符号）；本页无加载 / 错误 / 空态',
    items: ['4 个小节（近场 / 远场边界 · 天线 Q 与带宽 · 噪声温度与 G/T · 互耦）', '11 条公式（名称 / Unicode 表达式 / TeX 源 / 说明）', '4 台仪器（呈现派生）', '11 条 KaTeX 源（可用时按需渲染）', '相关主题 4 条（外壳）', '自测 0 题（本路由不在 TOPIC_TOPS）'],
    note: '不写 URL / 不落盘 / 不发请求；4 节标题、11 条名称 / 表达式 / 说明逐字照录 core，中文经知识库词典翻译（33 组键）。距离轴、谐振峰、噪声温度条、单元间距与读法键是呈现派生，原文整句仍在各条里。KaTeX 只在页面出现 [data-tex] 时按需注入，不可用回退 Unicode 表达式。页尾相关主题由路由外壳追加，不属于本页数据契约；/antenna-theory 不在 topic_quiz::TOPIC_TOPS，自测块不出现。',
  },
  '/antenna-modeling': {
    source: 'ham_web_core::antenna_modeling::{MODELING_SOFTWARE, MODELING_STEPS, MODELING_TIPS} · antenna_design::{yagi_dims, vertical_dims} · antenna_pattern::{PatternKind, gain, pattern, elevation_pattern} · data/knowledge-i18n/{en,es}/antenna_modeling.json · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 + 本地公式 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（antenna_modeling_data_populated 断言：4 款软件 / 4 步 / 4 条要点）；估算器在 f ≤ 0 或 k 越界时显示输入提示，不补 0；题库无候选时自测整块不出现',
    items: ['4 款软件（名称 / 类型 / 说明）', '4 步建模流程（步骤 / 说明）', '4 条使用要点', '11 型归一化方向图（7 方位 + 4 仰角）', '3 个尺寸估算器（偶极 / Yagi / 垂直）', '5 个关联计算器（/tools 锚点）', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；4 款软件、4 步流程与 4 条要点逐字照录 core，中文经知识库词典翻译（19 组键）。方向图曲线按 PatternKind 的 gain() / dipole_elevation() 采样并归一化；尺寸读数按 antenna_design 的 yagi_dims / vertical_dims 与旧页偶极公式在默认输入下计算；读法格、几何草图与软件台账是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/nvis': {
    source: 'ham_web_core::nvis::{NVIS_CONCEPTS, NVIS_TIPS} · data/knowledge-i18n/{en,es}/nvis.json · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（nvis_data_populated 断言：概念 ≥ 4 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['5 条核心概念（术语 + 说明）', '4 条应用与要点', '天顶覆盖盘与垂直路径剖面（呈现派生）', '昼夜波段窗与三种低架形态（呈现派生）', '自测 3 题（外壳 · 可为空）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；5 条概念与 4 条要点逐字照录 core，中文经知识库词典翻译。覆盖盘、路径剖面、昼夜波段窗、三种低架形态与取舍条是呈现派生，原文整句仍在各条里；示意图不标场强、仰角或链路预算。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/most-wanted': {
    source: 'GET /api/most-wanted（Club Log api=1 · JsonCache 6h · TOP_N 30）· ham_web_core::most_wanted::{WANTED_CONCEPTS, WANTED_TIPS, WANTED_ENTITIES, WANTED_DXCC, wanted_prefix} · localStorage dxcc_wanted_done · logbook · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '实时榜需后端 · 可降级；清单、概念与策略本地可得',
    empty: '实时榜加载中显示 LoadingBlock，失败 / 空显示固定文案并保留下方清单；清单 20 条、概念 4 条、策略 4 条恒非空；搜索无命中显示空态；题库无候选时自测整块不出现',
    items: ['实时榜 rank / adif（最多 30 条）', '20 条内置实体（前缀 / 实体名 / 稀有度）', '手动勾选 ∪ 日志识别的已通联进度（0–20）', '前缀 / 实体名搜索', '4 条稀有度概念', '4 条追台策略', '自测 3 题（外壳 · 可为空）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不发第二个请求；实时榜只在进入页面时请求一次，服务端缓存 6 小时，ADIF 编号不映射实体名。清单 20 条、4 条概念与 4 条策略逐字照录 core，中文经知识库词典翻译（34 组键）；三档分组只把 core 第三列显性化，组内保持原序；名次条只按名次递减，不表示通联量。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/dx-spots': {
    source: 'GET /api/spots（DXWatch r=50 · JsonCache 60s · MAX_SPOTS 50）· ham_web_core::dx_watch::{BANDS, MODES, Worked, Need, AlertSettings, AlertReason, alert_key, freq_label, mode_of_comment} · spot_bearing::{heading, sector_counts} · localStorage dx-alerts · logbook · data/i18n/{zh,en,es}/{radio,shell,exam,log}.json',
    availability: '需后端 · 可降级；筛选 / 需要度 / 6 m 方位 / 提醒设置本地可得，通知仅页面打开期间',
    empty: '首次加载显示「正在获取实时热点…」；失败且无数据显示不可用 + 重试；接口成功但空显示「暂时没有实时 DX 报告」；筛选无命中显示「当前筛选下暂无报告，试试其他波段或模式。」；刷新失败且有旧数据时保留旧列表',
    items: ['spot 7 字段（spotter / freq_khz / dx / country / comment / rst / time），age 仅服务端排序', '11 波段 / 5 模式 chip 筛选（PSK / 其他仅命中全部）', '对照本地日志的 Need 与「只看需要的（N）」', '6 m 八方位汇总与行内方位依据（三态）', '提醒设置：新 DXCC / 新波段 / 关注呼号（空格或逗号分隔，支持 *）', '每 60 秒条件轮询 + 手动刷新 + 通知去重', '点呼号记入日志（频率未知留空，OTHER → SSB）', '页尾 0 块：自测 0 / 相关 0 / 溯源未挂载'],
    note: '一次请求，不写 URL / 不发第二个请求；generation 防旧响应覆盖新响应。远端 spot 与本地日志分轨，需要度 / 关注 / 已联都是本地叠加，不是上游字段。0 频率显示破折号且不画波段 chip；服务端只从备注解析一处 RST，前端按原文两行显示备注。提醒开启才轮询，关注优先于 Need，同一呼号同一波段只提醒一次；页尾未登记自测 / 相关 / 溯源，来源说明是唯一外壳内容。',
  },
  '/antenna-array': {
    source: 'ham_web_core::antenna_array::{ARRAY_CONCEPTS, ARRAY_TYPES, ARRAY_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（array_data_populated 断言）；本页无加载 / 错误态；页尾自测候选不足时按实际条数，无候选整块不出现',
    items: ['4 条核心概念（术语 + 说明）', '5 种阵列类型（名称 + 说明）', '4 条设计要点', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；概念、类型与要点逐字照录 core，中文经知识库词典翻译。孔径示意、概念微图、型式图谱与校准卡是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/polarization': {
    source: 'ham_web_core::polarization::{POLARIZATION_TYPES, POLARIZATION_TIPS} · data/knowledge-i18n/{en,es}/polarization.json · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（polarization_data_populated 断言）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['4 类极化（名称 / 说明）', '4 条选择与匹配要点', '4 步判断顺序（呈现派生）', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；四类与四条逐字照录 core，中文经知识库词典翻译。波前仪、卡面字形、对表图、读法键与判断四问是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/feedline': {
    source: 'ham_web_core::feedline::{FEEDLINES, MATCHING, MISMATCH} · data/knowledge-i18n/{en,es}/feedline.json · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（feedline_data_populated 断言）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['7 条馈线（型号 / 特性阻抗 / 说明）', '7 条匹配器件与概念', '5 档失配程度与后果', '5 条 14MHz 参考损耗（原文摘录）', '自测 3 题（外壳）', '相关主题 4 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；馈线、概念与失配档逐字照录 core，中文经知识库词典翻译。分组、损耗条、链路位、读数分类与失配阶梯读数是呈现派生，原文整句仍在各条里。FEEDLINE_SPECS 的损耗插值与线内波长属于 /tools#feedline-loss，不在本页。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/connectors': {
    source: 'ham_web_core::connectors::{CONNECTORS, CABLES, SELECTION_TIPS, INSTALL_TIPS, FAULTS} · data/knowledge-i18n/{en,es}/connectors.json · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（connector_and_cable_data_populated / every_connector_states_its_impedance / waterproofing_is_covered 断言）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['9 种接头（型号 / 阻抗与频率上限 / 特点与用途）', '7 种电缆（型号 / 结构与屏蔽 / 选型建议）', '6 条连接器选型要点', '5 条安装与防水要点', '5 条常见故障与排查', '8 条频率上限读数（原文摘录）', '5 条外径读数（原文摘录）', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；9 种接头、7 种电缆与 16 条要点逐字照录 core，中文经知识库词典翻译。阻抗分组、按频率上限排序、上限条、外径条、工艺键与排查顺序是呈现派生，原文整句仍在各条里。RCA 是反例条目，不画上限条；损耗与速度因子数值属于 /feedline，本页不引用。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/filters': {
    source: 'ham_web_core::filters::{FILTER_TYPES, FILTER_TIPS} · data/knowledge-i18n/{en,es}/filters.json · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（filters_data_populated 断言：≥ 5 种器件 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['6 种器件（名称 / 缩写 / 说明）', '4 条选用要点', '6 张响应示意（呈现派生）', '3 + 3 分组（呈现派生）', '4 / 6 覆盖读数（呈现派生）', '自测 3 题（外壳 · 可为空）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；6 种器件与 4 条要点逐字照录 core，中文经知识库词典翻译（22 段，名字与缩写按原文）。响应曲线、频率门 / 专用器件分组、场景键、摘词与 4 / 6 覆盖读数都是呈现派生，原文整句仍在各条里；曲线不标频率、带宽、衰减或元件值。core 另有 FILTER_METRICS / FILTER_RESPONSES，产品页未渲染，本板不引入。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/electronics': {
    source: 'ham_web_core::electronics::{COMPONENTS, CIRCUITS, FORMULAS} · data/knowledge-i18n/{en,es}/electronics.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页内识别台只在本页内存，页尾自测读本地题库',
    empty: '常量恒非空（electronics_data_populated 断言：元件 ≥ 8 / 电路 ≥ 6 / 公式 ≥ 6）；识别台从同一张 COMPONENTS 表出题，恒有 10 条；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['10 种元件（名称 / 符号与单位 / 作用）', '8 个基本电路单元（名称 / 说明）', '8 条关键公式（名称 / 表达式与说明）', '元件识别台（10 题源 · 四选一 · 计数只在内存）', '10 枚通用符号（呈现派生）', '3 组元件 / 4 条电路泳道（呈现派生）', '公式主行（原文拆分）', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；10 种元件、8 个电路单元与 8 条公式逐字照录 core，中文经知识库词典翻译（57 组键）。符号墙、元件分族、电路泳道、公式主行与识别台三态是呈现派生，原文整句仍在各条里；符号不标型号与数值，识别台不写存储、不另建题库。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/antenna-analyzer': {
    source: 'ham_web_core::antenna_analyzer::{ANALYZER_TOOLS, SMITH_CONCEPTS, ANALYZER_USES, ANALYZER_TIPS} · data/knowledge-i18n/{en,es}/antenna_analyzer.json · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（analyzer_data_populated 断言：3 工具 / 4 概念 / 4 应用 / 4 要点）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['3 种测量工具（名称 / 类型 / 说明）', '4 条史密斯圆图概念（术语 + 说明）', '4 条测量应用（名称 + 说明）', '4 条使用要点', '史密斯盘与全圆图（呈现派生）', '扫频示意（呈现派生）', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；工具、概念、应用与要点逐字照录 core，中文经知识库词典翻译（28 条，NanoVNA 不译）。圆图几何、仪器卡、选型条、扫频图与四张要点小图是呈现派生，原文整句仍在各条里；示意图不标测量阻抗、驻波读数或仪器型号参数。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/vna': {
    source: 'ham_web_core::vna::{VNA_CONCEPTS, VNA_STEPS, VNA_USES} · data/knowledge-i18n/{en,es}/vna.json · 未登记 topic_quiz::TOPIC_TOPS / related::RELATED / core::search',
    availability: '编译期静态数据 · 本地可得',
    empty: '常量恒非空（vna_data_populated 断言：概念 ≥ 4 / 流程与对象非空）；本页无加载 / 错误 / 空态；页尾 0 块是未登记，不是空态错误',
    items: [
      '5 条核心概念（术语 + 说明）',
      '5 步测量流程（步骤 + 说明）',
      '5 行常见测量对象（对象 / 主要看 / 意义）',
      '双端口与 S 参数屏（呈现派生）',
      '页尾 0 块：无自测 / 无相关主题 / 无溯源',
    ],
    note: '不写 URL / 不落盘 / 不发请求；5 概念、5 步与 5 行对象逐字照录 core，中文经知识库词典翻译（28 条，参数名不译）。双端口、S 参数屏、SOLT 四件套、复校触发与四张流程小图是呈现派生，原文整句仍在各条里；示意图不标频率、插损、阻抗或距离。页尾自测 / 相关主题未登记，块不出现；/vna 也不在 core::search 索引里。',
  },
  '/vna-reader': {
    source: 'crates/app/src/pages/vna_reader/{vna_reader_page,locus,swr_plot,tdr_panel}.rs · ham_web_core::touchstone::{parse_s1p, to_s1p, nanovna_sweep, min_swr_index, swr_band} · ham_web_core::tdr::{tdr, PEAK_THRESHOLD_DB, MAX_PEAKS, MAX_POINTS} · data/i18n/{zh,en,es}/tools.json（45 条 tools.vna-*）· File API / Web Serial；未登记 topic_quiz::TOPIC_TOPS / related::RELATED / core::search',
    availability: '用户文件 / 仪器串口 · 本地可得；结果随输入现算',
    empty: '无 Sweep 时显示固定空态句（tools.vna-empty）；文件读取、6 类解析、范围校验、串口超时与 TDR 4 类各有错误文案；不预置读数，页尾 4 格是未登记 / 未挂载',
    items: [
      '入口 A：.s1p 文件（.s1p / .S1P / .txt · 64 MiB）',
      '入口 B：NanoVNA Web Serial（101 点 · 起止 MHz · 5 s 空闲超时）',
      'Sweep：N 点 × (f, Γre, Γim) + Z0 50 Ω',
      '4 个读数：频点 / 最低驻波 / 该点阻抗与回波损耗 / ≤ 2 频段',
      'Smith 轨迹与 SWR 曲线（示意样本）',
      'TDR：vf / 距离回波 / 分辨率与最大距离 / 峰列表',
      '导出 s11.s1p（RI · 50 Ω）',
      '去向 /smith（不带读数）',
      '45 条界面文案（三语）',
      '页尾 4 格：自测 0 / 相关 0 / 溯源 — / 搜索 0',
    ],
    note: '不写 URL / 不落盘 / 不发业务请求；两条入口、101 点协议、64 MiB 上限、5 s 空闲超时、读数公式、TDR 门限 / 峰数 / 点数上限与导出格式逐字照录 vna_reader_page.rs、touchstone.rs、tdr.rs 与 tools.json。读数台、入口徽标、空态屏、三张图与句子行是呈现派生，读数来自本板合成扫频并标「示意样本 · 合成扫频」。唯一写动作是浏览器下载 s11.s1p；页尾自测 / 相关主题未登记，块不出现；/vna-reader 不在 core::search 索引里，VnaReaderPage 未挂 ProvenanceNote。',
  },
  '/microwave': {
    source: 'ham_web_core::microwave::{MICROWAVE_BANDS, MICROWAVE_CONCEPTS, MICROWAVE_TIPS} · data/knowledge-i18n/{en,es}/microwave.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（microwave_data_populated 断言：波段 ≥ 3 / 概念与要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: [
      '3 条微波频段（波段 / 频率 / 说明）',
      '3 条核心概念（术语 + 说明）',
      '3 条操作要点',
      '频率尺 / 链路剖面 / 三枚要点字形（呈现派生）',
      '自测 3 题（外壳 · 可为空）',
      '相关主题 3 条（外壳）',
      '站内搜索 9 条',
    ],
    note: '不写 URL / 不落盘 / 不发请求；3 波段、3 概念与 3 条要点逐字照录 core，中文经知识库词典翻译（15 条，频率与波长按原文）。频率尺、链路剖面、三枚要点字形与摘词 chips 是呈现派生，原文整句仍在各条里；示意图不标口径、增益、功率、距离或频点读数。页尾自测 3 题（/microwave → 频率）与相关主题 3 条由路由外壳追加，不属于本页数据契约；MicrowavePage 未挂 ProvenanceNote。',
  },
  '/events': {
    source: 'ham_web_core::events::HAM_EVENTS（10 × 8）· events::next_start · ham_web_core::meteor_showers::timetable（IMO 表 5 · 2026-12-12 快照 7 行）· data/knowledge-i18n/{en,es}/{events,meteor_showers}.json · data/i18n/{zh,en,es}/{knowledge,contest,common}.json · events.rs::TRACKING_LINKS（6）· related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；「加入提醒」写本地 countdowns（可清空）',
    empty: '十场活动恒非空（events_sorted_and_populated 断言：≥ 8 条、类别合法、日期合法、官网为空串或 https）；流星窗口可能为空并显示固定空句；/events 不在 TOPIC_TOPS，自测块不出现',
    items: [
      '10 场活动 × 8 字段（名称 / 类别 / 月 / 日 / 持续 / 地点 / 官网 / 简介）',
      '按下一届开始时间排序',
      '未来 12 个月年度轨道与季度分组（呈现派生）',
      '下一场闸门 D-day（按 UTC 日期差）',
      '7 场流星窗口（4 场即将到峰值 + 3 场峰值已过仍在活动）',
      'ZHR 读数与 30 天窗口标尺（呈现派生）',
      '6 个追踪入口',
      '相关主题 3 条（外壳）',
      '自测 0 题（未登记）',
      '站内搜索 10 条',
    ],
    note: '十场活动的八字段逐字照录 core，中文经知识库词典翻译（events.json en / es 各 26 键；meteor_showers.json 各 37 键，本页用其中 7 场）；日期为每年常见安排，页脚保留原文口径。年度轨道、下一场闸门、季度分组、流星窗口标尺、ZHR 条与页头计数是呈现派生：轨道按每场下一届开始时间的月份落位并保留 5 个空月，闸门按 UTC 日期差算 D-day，ZHR 条只按本窗最大 150 线性缩放；原文仍逐条在账本与流星表里。唯一写操作是「加入提醒」：把「活动：名称」与下一届开始日 UTC 零点写入 countdowns，并弹成功 Toast（可重复加入，产品无去重）；不写 URL、不发请求。页尾相关主题 3 条由路由外壳追加；/events 不在 topic_quiz::TOPIC_TOPS，自测块不出现；EventsPage 未挂 ProvenanceNote。',
  },
  '/awards': {
    source: 'ham_web_core::awards::AWARDS · data/knowledge-i18n/{en,es}/awards.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（awards_data_populated 断言：≥ 6 条且四字段非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: [
      '7 张奖状 × 4 字段（简称 / 全称 / 颁发机构 / 基本规则）',
      '4 家颁发机构分组（呈现派生）',
      '7 类计数对象与门槛摘词（呈现派生）',
      '证书样本与 7 枚钢印（示意）',
      '自测 3 题（外壳 · 可为空）',
      '相关主题 3 条（外壳）',
      '站内搜索 7 条',
    ],
    note: '不写 URL / 不落盘 / 不发请求；7 张奖状 × 4 字段逐字照录 core，中文经知识库词典翻译（15 条，机构缩写按原文）。钢印、机构色、计数对象 / 门槛摘词、颁发机构分组、计数索引与证书样本是呈现派生，原文整句仍在每张证书里；样本不写呼号、日期、成绩或证书编号，「规定数量」不补具体数字。页尾自测 3 题（/awards → 操作）与相关主题 3 条由路由外壳追加，不属于本页数据契约；AwardsPage 未挂 ProvenanceNote。',
  },
  '/dxpedition': {
    source: 'ham_web_core::dxpedition::{DXPED_CONCEPTS, DXPED_TIPS} · data/knowledge-i18n/{en,es}/dxpedition.json · data/i18n/{zh,en,es}/{radio,common}.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（dxpedition_data_populated 断言：概念 ≥ 4 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: [
      '5 条核心概念 × 2 字段（术语 / 说明）',
      '5 条追台要点',
      'D1–D5 档案分区（呈现派生）',
      '远征条 / 稀有度尺 / 团队矩阵 / 经费来源 / 日志路径（呈现派生）',
      'split 示意（示意 · 不标频率）',
      '自测 3 题（外壳 · 可为空）',
      '相关主题 3 条（外壳）',
      '站内搜索 10 条',
    ],
    note: '不写 URL / 不落盘 / 不发请求；5 条概念 × 2 字段与 5 条要点逐字照录 core，中文经知识库词典翻译（14 条；DXpedition 为专名，正文共 15 段）。标题 / 副标题 / 两个区块标题走 data/i18n 界面词典（t 中文反查：radio.dxpeditions / radio.dxpeditions-and-chasing-rare / radio.key-concepts-heading / common.chasing-dxpeditions）。远征条、D1–D5 分区、稀有度尺、团队矩阵、经费来源、日志路径、摘词 chips 与 split 示意是呈现派生，原文整句仍保留在每张卡与每一行里；示意图不写呼号、日期、频率、远征队名或实时状态，稀有度尺不列实体、不标数量，split 图不标频率与偏移。页尾自测 3 题（/dxpedition → 操作）与相关主题 3 条由路由外壳追加，不属于本页数据契约；DxpeditionPage 未挂 ProvenanceNote。',
  },
  '/measurement-lab': {
    source: 'ham_web_core::meters::{SOLT_STEPS, SWR_PITFALLS, swr_at_antenna} · data/i18n/{en,es}/measurement.json · data/knowledge-i18n/{en,es}/meters.json · core::search',
    availability: '编译期静态数据 + 本地公式 · 本地可得；滑杆与 SOLT 步进只在本页内存',
    empty: '常量恒非空（meters_data_populated / pitfalls_and_solt_steps_are_populated 断言）；掩盖曲线由本地公式计算；本页无加载 / 错误态；页尾 0 块是未登记，不是空态错误',
    items: [
      '2 段本地交互（损耗滑块 / SOLT 步进）',
      '4 步 SOLT（标题 / 说明）',
      '5 条读数陷阱（标题 / 说明）',
      '实验台 / 掩盖曲线 / 方向性下限尺（呈现派生）',
      '站内搜索 6 条（标题 + 5 条陷阱）',
      '页尾：自测 0 题 / 相关主题 0 条 / 无溯源',
    ],
    note: '不写 URL / 不落盘 / 不发请求；4 步 SOLT 与 5 条陷阱逐字照录 core，中文经知识库词典翻译（18 段，meters.json）。界面文案 17 条走 measurement.json。实验台、掩盖曲线、刻度注记、方向性下限尺、SOLT 字形与陷阱分类是呈现派生，原文整句仍在各条里；示意图不标功率、频率或电缆型号。滑杆只改本页损耗值，SOLT 只在本页切步，不写进度。页尾自测 / 相关主题未登记；站内搜索已收录标题与 5 条陷阱，共 6 条。',
  },
  '/meters': {
    source: 'ham_web_core::meters::METERS · data/knowledge-i18n/{en,es}/meters.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（meters_data_populated 断言：≥ 7 行）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: [
      '9 台仪表（仪表 / 测量对象 / 用途）',
      '17 项测量对象（按 / 拆分）',
      '3 族分组 / 9 张表面 / 17 行选表（呈现派生）',
      '自测 3 题（外壳 · 可为空）',
      '相关主题 3 条（外壳）',
      '站内搜索 9 条',
    ],
    note: '不写 URL / 不落盘 / 不发请求；9 行 × 3 字段逐字照录 core，中文经知识库词典翻译（27 段）。三族分组、17 项拆分、九张表面、选表盘与仪表台都是呈现派生，原文整句仍在各条里；表面只画控件布局，不标量程与读数。core 另有 SWR_PITFALLS / SOLT_STEPS 与 6 个换算函数，供 /measurement-lab，不在本页。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/gear': {
    source: 'ham_web_core::gear::{GEAR, GEAR_CATEGORIES, GEAR_PICKS, GEAR_TIPS} · gear_rx（data/gear-rx.txt，8 台）· gear_score（6 轴 × 4 预设）· gear_user（localStorage gear-measurements）· related::RELATED · core::search',
    availability: '编译期静态库 + 本地实测值 · 本地可得；不接仪器、不发请求',
    empty: '库 / 推荐 / 要点恒非空（gear_ids_are_unique / every_category_has_models / picks_and_tips_are_populated 断言）；未选机型时对比区显示提示；本地实测默认为空；无 RX 数据的机型在表里显示「未收录」',
    items: [
      '23 台机型 × 6 类（品牌 / 型号 / 类别 / 价格档 / 频段 / 功率 / 模式 / 特点 / 点评）',
      '8 条按用途推荐（用途 / 推荐机型 / 理由）',
      '6 条选购要点',
      '8 台接收机实测 × 4 指标 + 实测时间（宽 / 窄 / 间隔 / 噪声底）',
      '6 轴 × 4 个用途预设（权重和 = 1；缺轴跳过）',
      '4 项本地实测（2 项有基准 / 2 项仅记录）',
      '最多 4 台并排对比',
      '相关主题 4 条（外壳）',
      '站内搜索 37 条（23 + 8 + 6）',
      '页尾无自测：topic_quiz::TOPIC_TOPS 没有 /gear',
    ],
    note: '不写 URL / 不落盘 / 不发请求（唯一写入是 localStorage 的 gear-measurements）。器材库、推荐与要点逐字照录 core；RX 数值与测量时间来自 gear-rx.txt；得分与雷达由 gear_score 公式现场计算，缺数据的轴跳过、有数据轴少于两条判「依据不足」。类别分组、机型矩阵、用途卡、权重条、实测台账与三组表行是呈现派生，原文整句仍在各条里。用户实测只存本机，不进任何导出。页尾自测未登记，不出现；相关主题 4 条由路由外壳追加，不属于本页数据契约。',
  },
  '/rig-reviews': {
    source: 'ham_web_core::rig_reviews::{RIG_REVIEWS, REVIEW_METRICS, REVIEW_GLOSSARY} · gear_rx::{for_gear, metric_value, SOURCE, CHECKED_ON, SOURCE_URL} · data/knowledge-i18n/{en,es}/rig_reviews.json · core::search',
    availability: '编译期静态数据 + 机型库同源取数 · 本地可得；不接仪器、不发请求',
    empty: '常量恒非空（每篇条件齐全 / 评测挂在真实机型上 / 术语无孤儿条目等单测）；本页无加载 / 错误态；UV-5R 的「未收录」是如实数据状态，不是错误态；页尾自测 / 相关主题未登记',
    items: [
      '5 篇评测（器材 id / 条件 4 项 / 主观 / 人群 / 结论）',
      '4 台有 Sherwood 实测：FT-710 / IC-7300 / G90 / KX2',
      '1 台未收录：UV-5R（三格留空，不补数字）',
      '3 项指标（窄间隔 / 20 kHz / 噪声底）按器材 id 现场取数',
      '11 条主观评价（单独标注「非本站实测」）',
      '5 条适用人群 + 5 条结论',
      '3 条指标名词（id = glossary-0..2，指标名互链）',
      '00 索引 5 行 / 覆盖盘 4/5 / 9 个页内锚点（呈现派生）',
      '站内搜索 5 条；页尾自测 0 题 / 相关主题 0 条 / 无溯源',
    ],
    note: '不写 URL / 不落盘 / 不发请求 / 不接仪器；5 篇的测试条件、11 条主观、5 条人群与 5 条结论逐字照录 core，中文经知识库词典翻译（41 个唯一正文串）。指标实测由 gear_rx 按器材 id 现场取数，来源、核对日期与取数规则随表；未收录的 UV-5R 如实留空，不找别的数字顶上。索引、覆盖盘、读数格、文件脊、编号与页内锚点都是呈现派生，原文整句仍在各篇里；不新增评分、排名、筛选、排序、比较、详情层、收藏或存储。页尾自测 / 相关主题未登记，块不出现；RigReviewsPage 也未挂 ProvenanceNote。',
  },
  '/transceiver': {
    source: 'ham_web_core::receiver::RECEIVER_METRICS · transceiver::{TRANSCEIVER_CONCEPTS, BUYING_TIPS} · data/knowledge-i18n/{en,es}/{transceiver,receiver}.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（receiver_data_populated / transceiver_data_populated 断言）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: [
      '6 项接收指标（指标 / 含义 / 影响）',
      '4 条核心概念（术语 / 说明）',
      '4 条选购要点',
      '双链仪 RX 5 + TX 4 / C1–C4 落点（呈现派生）',
      '动态范围两端 / IP3 1 : 3 两张关系图（原文摘词）',
      '自测 3 题（外壳 · 可为空）',
      '相关主题 4 条（外壳）',
      '站内搜索 8 条',
    ],
    note: '不写 URL / 不落盘 / 不发请求；6 行 × 3 字段、4 条概念与 4 条要点逐字照录 core，中文经知识库词典翻译（30 段：transceiver.json 12 + receiver.json 18）。双链仪、C1–C4 落点、两张关系图、决策短名与关键行都是呈现派生，原文整句仍在各条里；示意的站名与关系图不标频率、增益、功率或测试条件。transceiver.rs 另再导出 NOISE_CONCEPTS / NOISE_BASICS，产品页未渲染，本板不引入。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/mobile': {
    source: 'ham_web_core::mobile::{MOBILE_CONCEPTS, MOBILE_INSTALL, MOBILE_TIPS} · data/knowledge-i18n/{en,es}/mobile.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（mobile_data_populated 断言：概念 ≥ 4 / 安装 ≥ 4 / 操作非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: [
      '4 条核心概念（术语 / 说明）',
      '4 条安装要点（要点 / 说明）',
      '4 条操作要点',
      '整车安装图 P1–P4 + C1–C4（呈现派生）',
      '自测 3 题（外壳 · 可为空）',
      '相关主题 3 条（外壳）',
      '站内搜索 12 条',
    ],
    note: '不写 URL / 不落盘 / 不发请求；4 条概念、4 条安装与 4 条操作逐字照录 core，中文经知识库词典翻译（20 段，mobile.json）。整车安装图、P/C 标记、工位名、短名与关键行都是呈现派生，原文整句仍在各条里；示意图不标线径、保险丝安培数、功率、频率或机型。电池化学与供电方案属于 /power 与 /power-supply，天线型式属于 /antennas，射频安全属于 /safety。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/portable': {
    source: 'GET /api/sota?ref= · GET /api/pota?ref= · ham_web_core::portable::{PORTABLE_PROGRAMS（3 条 × 3 字段）, PORTABLE_TIPS（4 条）} · logbook（my_sota_ref / my_pota_ref）· data/knowledge-i18n/{en,es}/portable.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '项目与要点为编译期静态数据 · 本地可得；编号查询需后端（api2.sota.org.uk / api.pota.app），失败可降级',
    empty: '常量恒非空（portable_data_populated 断言）；查询初始无结果、输入过短只提示、失败显示固定文案；本地日志 0 次照实显示；题库无候选时自测整块不出现',
    items: [
      '3 个主要项目（项目 / 全称 / 说明）',
      '4 条便携要点',
      'SOTA / POTA 编号查询（模式 / 输入 / 查询）',
      'SOTA 结果 7 字段 + POTA 结果 6 字段',
      '本地日志激活次数（只读）',
      '自测 3 题（外壳 · 可为空）',
      '相关主题 3 条（外壳）',
      '站内搜索 7 条',
    ],
    note: '不写 URL / 不落盘 / 不缓存查询；3 条项目与 4 条要点逐字照录 core，中文经知识库词典翻译（10 段，portable.json）。编号查询是唯一远端块：trim + 大写、≥ 3 字符、GET /api/sota?ref= 或 /api/pota?ref=，SOTA 7 字段 / POTA 6 字段，另按 logbook 的 my_sota_ref / my_pota_ref 数本地激活次数；失败只报固定句，不隐藏上方内容。野外设台图、A/B 编号、场地 / 玩法摘词、结果示意与装包带都是呈现派生。地图属于 /portable-map，日志录入属于 /log，传播预测属于 /muf。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/amplifier': {
    source: 'ham_web_core::amplifier::{PA_CONCEPTS, PA_TIPS} · data/knowledge-i18n/{en,es}/amplifier.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（amplifier_data_populated 断言：概念 ≥ 4 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: [
      '5 条核心概念（术语 / 说明）',
      '4 条使用要点',
      '末级功放台链路 3 站 + 三问（呈现派生）',
      '5 张概念图：链位 / 增益比例 / 压缩曲线 / 交调产物 / A·AB·C 类别尺（示意）',
      '自测 3 题（外壳 · 可为空）',
      '相关主题 3 条（外壳）',
      '站内搜索 9 条',
    ],
    note: '不写 URL / 不落盘 / 不发请求；5 条概念与 4 条要点逐字照录 core，中文经知识库词典翻译（14 段在用；amplifier.json 的 PA_CLASSES 键未渲染）。末级台、5 张概念图、A / B 分组、四道边界与摘词是呈现派生，原文整句仍在各条里；图不标增益、瓦数、频率、效率百分比或测试条件。core 另有 PA_CLASSES（5 类 × 3 字段），产品页未渲染，本板不引入。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/power': {
    source: 'ham_web_core::power::{BATTERIES, POWER_TIPS} · data/knowledge-i18n/{en,es}/power.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（power_data_populated 断言：电池 ≥ 4 / 要点 ≥ 4）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: [
      '5 种电池（名称 / 电压 / 备注）',
      '6 条供电与应急要点',
      '2 组电池 / 0–4V 电压尺（呈现派生）',
      '13.8V 母线三节点单线图（原文摘词）',
      '2 条安全红线 / 4 件应急套 / 3 条存放（原文摘词）',
      '自测 3 题（外壳 · 可为空）',
      '相关主题 3 条（外壳）',
      '站内搜索 11 条',
    ],
    note: '不写 URL / 不落盘 / 不发请求；5 种电池（15 段）与 6 条要点（6 段）逐字照录 core，中文经知识库词典翻译（20 组唯一键，两处「单节 1.2V」共用）。12V 级 / 单节分组、电压尺、母线单线图、安全红线语气摘要与应急四件套都是呈现派生，原文整句仍在各条里；不标线径、充电电流、保护板型号或存放百分比。电池续航与占空比工具属于 /tools，不在本页。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/power-supply': {
    source: 'ham_web_core::power_supply::{SUPPLY_TYPES, SUPPLY_CONCEPTS, SUPPLY_TIPS} · data/knowledge-i18n/{en,es}/power_supply.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（supply_data_populated 断言：类型 ≥ 3 / 概念 ≥ 4 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: [
      '3 类电源（名称 / 原理 / 特点）',
      '4 条稳压概念（术语 + 说明）',
      '4 条选用要点',
      '三型级联链与得到 / 代价分色（呈现派生）',
      '13.8V 母线示意与四站图示（示意）',
      '自测 3 题（外壳 · 可为空）',
      '相关主题 3 条（外壳）',
      '站内搜索 21 条',
    ],
    note: '不写 URL / 不落盘 / 不发请求；3 类电源（9 段）、4 条概念（8 段）与 4 条要点（4 段）逐字照录 core，中文经知识库词典翻译（21 组唯一键）。级联链、得到 / 代价分色、母线示意、四站图示与四查摘词都是呈现派生，原文整句仍在各条里；母线、纹波波形与 ΔU 只画相对关系，不标实测值、频率或元件值。电池化学与整机供电方案属于 /power，整流电路属于 /electronics，整机指标属于 /transceiver。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/antenna-tuning': {
    source: 'ham_web_core::antenna_tuning::{TUNING_STEPS, TUNING_TIPS} · data/knowledge-i18n/{en,es}/antenna_tuning.json · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（antenna_tuning_data_populated 断言：步骤 ≥ 3、要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['4 步调试流程（词名 / 说明；序号提为 01–04）', '4 条调试要点', '1 张扫频示意（呈现派生）', '自测 3 题（外壳 · 可为空）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；4 个步骤词名（序号提为 01–04）、4 段说明与 4 条要点逐字照录 core，中文经知识库词典翻译（12 条）。扫频曲线、判断双向尺、修剪小图、阈值条与短标签是呈现派生，原文整句仍在各条里；示意图不标频率与驻波读数，不是测量结果。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/balun': {
    source: 'ham_web_core::balun::{BALUN_CONCEPTS, BALUN_RATIOS, BALUN_TIPS} · data/knowledge-i18n/{en,es}/balun.json',
    availability: '编译期静态数据 · 本地可得；页尾无外壳追加块',
    empty: '常量恒非空（balun_data_populated 断言：≥ 4 概念 / 5 比例 / 非空要点）；本页无加载 / 错误 / 空态',
    items: ['5 条核心概念（术语 + 说明）', '5 条阻抗比（比值 / 典型用途 / 说明）', '4 条绕制与选型要点', '页尾 0 块（无自测 / 无相关主题）'],
    note: '不写 URL / 不落盘 / 不发请求；概念、阻抗比与要点逐字照录 core，中文经知识库词典翻译。转换示意、分组、端口条、变换读数、材质表、匝数尺与选型结论是呈现派生，原文整句仍在各条里。/balun 不在 topic_quiz::TOPIC_TOPS 与 related::RELATED，页尾两块都不出现。',
  },
  '/antenna-diy': {
    source: 'ham_web_core::antenna_diy::DIY_ANTENNAS · crates/nec/src/nec_templates.rs（模板名）· data/knowledge-i18n/{en,es}/antenna_diy.json · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（antenna_diy_data_populated 断言：四个字段非空、模板 id 指向真实 nec_templates）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['4 条经典自制天线（名称 / 材料 / 尺寸估算 / 说明）', '4 个 .nec 模板 id（4/4 挂模型）', '自测 3 题（外壳 · 可为空）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；四条字段逐字照录 core，中文经知识库词典翻译。工单号、λ 标签、2:1 同源、长度关系图与模型台账是呈现派生，原文整句仍在工单里。点「在求解器中打开」会写一次模板 id 交给 /nec，页面本身不读存档。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/practical-antennas': {
    source: 'ham_web_core::practical_antennas::{PRACTICAL_ANTENNAS_CONCEPTS, PRACTICAL_ANTENNAS_TABLE, PRACTICAL_ANTENNAS_TIPS} · crates/nec/src/nec_templates.rs（模板名）· data/knowledge-i18n/{en,es}/practical_antennas.json',
    availability: '编译期静态数据 · 本地可得；页尾无外壳追加块',
    empty: '常量恒非空（practical_antennas_populated 断言）；5 行中 3 行模型列是空串 = 暂无可用模型；本页无加载 / 错误 / 空态',
    items: ['4 条核心概念（名称 + 说明）', '5 个候选（名称 / 特点 / 适用场景 / 模板 id）', '2 个 .nec 模板（2/5 可加载）', '4 条制作与使用要点', '页尾 0 块（无自测 / 无相关主题）'],
    note: '不写 URL / 不落盘 / 不发请求；概念、5 行对比与 4 条要点逐字照录 core，中文经知识库词典翻译。场景车道、P1–P5、N1–N4、拓扑图标与阻抗读图是呈现派生，原文整句仍在各条里。/practical-antennas 不在 topic_quiz::TOPIC_TOPS 与 related::RELATED，页尾两块都不出现；正文也未收入 core::search 的 knowledge_index。',
  },
  '/antenna-topics': {
    source: 'ham_web_core::antenna_topics::{VERTICAL_CONCEPTS, VERTICAL_TIPS, TRAP_CONCEPTS, TRAP_TIPS, LPDA_CONCEPTS, LPDA_TIPS, GAIN_CONCEPTS, GAIN_TIPS} · crates/nec/src/nec_templates.rs（lpda-14-28mhz）· topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（单测断言每节 ≥ 6 概念、要点 ≥ 3 条）；本页无加载 / 错误态；题库无候选时自测整块不出现',
    items: ['8 条垂直天线与地网概念 + 4 条要点', '6 条陷阱概念 + 4 条要点', '7 条 LPDA 概念 + 3 条要点', '9 条增益口径概念 + 3 条要点', '1 个 LPDA 求解器模型', '自测 3 题（外壳）', '相关主题 4 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；30 条概念与 14 条要点逐字照录 core，中文经知识库词典翻译。四题索引、分组、效率条、下垂地网、根数尺、谐振曲线、楔形、算例读数、双刻度与地面反射条是呈现派生，原文整句仍在各条里。LPDA 模型交接点一次写模板 id 交给 /nec；页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/antenna-installation': {
    source: 'ham_web_core::antenna_installation::{SUPPORT_TYPES, INSTALL_TIPS} · data/knowledge-i18n/{en,es}/antenna_installation.json · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（installation_data_populated 断言：≥ 3 种支撑、要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['3 种支撑方式（方式 / 规模 / 用途）', '4 条架设要点', '1 张架设剖面（呈现派生）', '自测 3 题（外壳 · 可为空）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；3 行与 4 条逐字照录 core，中文经知识库词典翻译。S1–S3 阶梯、H/G/F/S 四关、剖面图与摘录标签是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/cheat-sheet': {
    source: 'ham_web_core::cheat_sheet::sections() ← categories::SUB_NOTES / SUB_CATEGORIES / TOP_CATEGORIES',
    availability: '静态数据 · 本地可得',
    empty: 'sections() 为空时显示空态；不补示例考点',
    items: ['章节目录', '章级计数', '条目定义行', '打印版式'],
    note: '本页只有静态速查与浏览器打印；自测 3 题与相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/confusables': {
    source: 'ham_web_core::confusables::CONFUSABLES / CONFUSABLE_QUIZ',
    availability: '编译期静态数据 · 本地可得',
    empty: '常量恒非空（测试断言 ≥8 组 / ≥15 题）；不画空态',
    items: ['10 组辨析条目', '35 个概念定义', '19 道判断题', '一句话区分'],
    note: '页面不读存档、不发请求；练习成绩只在内存，切换模式保留本轮，刷新清零。',
  },
  '/glossary': {
    source: 'data/glossary/*.json（10 个分类文件；页面排除 slang.json 的「用语」）· crates/core/src/glossary.rs · public/questions/{A,B,C}.json 题库题数',
    availability: '静态词条 · 本地可得；题库题数首帧后分批统计',
    empty: '词条常量恒非空（当前 359 条 / 9 类）；空态只属于搜索 / 分类无匹配',
    items: ['359 条术语', '9 个分类计数', '170 条英文缩写', '题库出现题数 A / B / C'],
    note: '只读 ?q= 定位；不写 URL / 不落盘 / 不发请求。题库题数按题目检索文本逐题子串统计，未算完显示「统计中…」，全零显示「题库中暂无题目」。',
  },
  '/radiogram': {
    source: 'ham_web_core::radiogram_knowledge::{RADIOGRAM_CONCEPTS, NTS_PREAMBLE_FIELDS, PRECEDENCE_TABLE, HX_TABLE, ICS213_FIELDS, RADIOGRAM_TIPS} · data/knowledge-i18n/{en,es}/radiogram_knowledge.json',
    availability: '编译期静态数据 · 本地可得',
    empty: '6 组常量恒非空；不画骨架 / 空 / 错误态',
    items: ['6 条概念', '8 个报头字段（6 必填含 1 自动 + 2 可选）', '4 档优先级', '7 条处理指令 HX', '8 个 ICS-213 字段', '4 条操作口径'],
    note: '不写 URL / 不落盘 / 不发请求；中文原文经 kt_tracked 挂知识库词典。页面签名是 Tools（/radiogram 在 interaction.rs 的 Tools::paths），但本页没有输入 / 生成 / Worker；生成与校验在 /tools#radiogram。topic_quiz::page_top 与 related::RELATED 均未登记本页，页尾不追加自测 / 相关主题。',
  },
  '/rst': {
    source: 'ham_web_core::rst::{READABILITY, SIGNAL_STRENGTH, TONE, RST_EXAMPLES} · morse_audio::play_tone',
    availability: '编译期静态数据 · 本地可得 · 试听在浏览器内合成',
    empty: '常量恒非空（R 5 / S 9 / T 9 / 示例 3）；不画空态',
    items: ['R 可懂度 5 级', 'S 信号强度 9 级', 'T 音调 9 级', '3 条常用报告', '听辨练习', 'RST 测验'],
    note: '不写 URL / 不落盘 / 不发请求；试听是 700 Hz 纯音，听辨与测验成绩只在内存，刷新清零。',
  },
  '/morse': {
    source: 'ham_web_core::morse::{LETTERS, DIGITS, PUNCTUATION, TIMING, COMMON_WORDS} · koch::{KOCH_ORDER, PASS_RATE, MIN_CHARS} · cw_runner::{PREFIXES, check, adapt_wpm} · cw_op::CW_ABBREVIATIONS · phonetic::PHONETIC · morse_audio（Web Audio）· 本地存档 morse-*（6 个 key）',
    availability: '编译期静态数据 · 本地存档 · 音频与麦克风为浏览器能力',
    empty: '码表恒非空（54 字符 / 6 专用符号 / 5 条时值）；四项训练统计默认 0、首次进入无记录；麦克风未授权时显示错误回执',
    items: ['54 个字符', '6 个专用符号', '5 条时值', '4 路训练', '缩语速答', '单词抄收', '麦克风解码', '本地统计与导出'],
    note: '不写 URL / 不发业务请求；Koch / 呼号 / 解码 / 发报各自写一个 localStorage key，音调 / 音量与解码设置各写一个；统计导出为 JSON 下载；麦克风只在点击开始时请求。',
  },
  '/cw-operating': {
    source: 'ham_web_core::cw_op::{CW_ABBREVIATIONS, CW_TIPS} · TopicQuiz · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（测试断言 ≥6 条缩语 / 要点非空）；本页无加载 / 错误态',
    items: ['10 条 CW 缩语', '4 条操作要点', '4 个通联阶段（呈现分组）', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；缩语与要点按 core 原文展示，中文经知识库词典翻译；阶段分组只影响排列，不新增数据。',
  },
  '/operating': {
    source: 'ham_web_core::operating::{CONTACT_STEPS, LOG_FIELDS, QSL_FIELDS, REPEATER_TIPS, GROUNDING_TIPS} · data/knowledge-i18n/{en,es}/operating.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（operating_data_populated 断言：5 组均非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: [
      '4 拍通联流程（步骤名 / 说明）',
      '7 个日志字段（字段 / 记录内容）',
      '4 个 QSL 区块（区块名 / 确认内容）',
      '4 条中继台要点',
      '4 条接地与防雷要点',
      '自测 3 题（外壳 · 可为空）',
      '相关主题 3 条（外壳）',
      '站内搜索 23 条',
    ],
    note: '不写 URL / 不落盘 / 不发请求；23 个条目共 38 段原文逐字照录 core，中文经知识库词典翻译（37 键；CQ 英文句原样保留）。工序单、四拍标签、日志序号、QSL 卡面、上下行示意与安全短名是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/qrp': {
    source: 'ham_web_core::qrp::{QRP_CONCEPTS, QRP_RIGS, QRP_TIPS} · data/knowledge-i18n/{en,es}/qrp.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（qrp_data_populated 断言：概念 ≥4 / 设备 ≥3 / 要点非空）；本页无加载 / 错误态；题库无候选时自测整块不出现',
    items: [
      '5 个核心概念（术语 / 说明）',
      '4 件设备建议（名称 / 说明）',
      '4 条操作要点',
      '4 档功率口径（呈现派生）',
      '自测 3 题（外壳 · 可为空）',
      '相关主题 3 条（外壳）',
      '站内搜索 13 条',
    ],
    note: '不写 URL / 不落盘 / 不发请求；13 个条目共 22 段原文逐字照录 core，中文经知识库词典翻译（20 键；QRP / QRPp 缩写不译）。四档功率、频点牌、装台摘词与编号是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/ardf': {
    source: 'ham_web_core::ardf::{ARDF_CONCEPTS, ARDF_BANDS} · df_fix::{parse_row, solve, DEFAULT_SIGMA_DEG, DfFix, DfError} · grid::grid_from_lat_lon · data/i18n/{zh,en,es}/ardf.json · data/knowledge-i18n/{en,es}/ardf.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 + 本地公式 · 无需后端；页尾自测读本地题库',
    empty: '无输入时结果区给「至少填两条方位线才能交汇。」；整行未填满忽略；非法输入 / 平行方位线各有文案；题库无候选时自测整块不出现',
    items: [
      '4 条核心概念（术语 + 说明）',
      '2 个竞赛频段（名称 + 说明）',
      '4 条方位线 × 4 字段（纬度 / 经度 / 方位角 / 误差）',
      '交汇点 / Maidenhead 网格 / 95% 椭圆 / 残差 / 身后告警',
      '自测 3 题（外壳 · 可为空）',
      '相关主题 3 条（外壳）',
      '站内搜索 6 条',
    ],
    note: '不写 URL / 不落盘 / 不发请求；4 条概念 8 段 + 2 个频段 4 段共 12 段原文逐字照录 core（ARDF 缩写不译），中文经知识库词典翻译（11 键）。交汇点、网格、95% 椭圆、残差与身后告警全部由本地公式现算；方位盘、信号链、几何示意与编号是呈现派生，示意图形按样本读数放大标注，不新增任何读数。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/contest': {
    source: 'crates/app/src/pages/contest/{contest_page,countdown_section}.rs · data/i18n/{zh,en,es}/contest.json · data/knowledge-i18n/{en,es}/contest.json（兜底）· topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 + 本机月份 / UTC 时钟 · 本地可得；页尾自测读本地题库',
    empty: '7 站 / 10 个开赛日 / 5 条要点恒非空（页面内常量）；倒计时到点显示「已开赛」；题库无候选时自测整块不出现',
    items: [
      '7 站竞赛（名称 / 月份 / 说明 + start 月份）',
      '10 个开赛日（名称 / 月 / 日 / 说明）',
      '下一站按月判定（第一个 ≥ 本月的 start 月）',
      '最近开赛日与 60 秒倒计时（UTC）',
      '5 条参赛要点',
      '自测 3 题（外壳 · 可为空）',
      '相关主题 3 条（外壳）',
      '站内搜索 1 条（路由入口）',
    ],
    note: '不写 URL / 不落盘 / 不发请求；7 站、10 个开赛日与 5 条要点逐字照录页面常量（不在 crates/core），中文经 data/i18n 词典反向索引（知识库词典兜底）。赛季轨道、季度分组、倒计时条、12 格 start 条与摘词 tag 是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不引用 crates/core/src/contest.rs 的记分模板、乘数或场次存档。',
  },
  '/cabrillo': {
    source: 'ham_web_core::cabrillo::{CABRILLO_CONCEPTS, CABRILLO_TIPS} · contest::{CONTESTS, ContestDef, cabrillo, score, default_rst, cabrillo_mode} · 本地日志 logbook（localStorage）· pages/log 的活动台站档案 · data/i18n/{zh,en,es}/log.json + shell.json · util::download_text · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '本地存档 + 编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '概念 / 要点 / 15 个竞赛恒非空（cabrillo_data_populated 断言）；logbook 默认可为空，0 条 QSO 时仍输出 16 行头信息 + END-OF-LOG；未生成时输出区显示来源说明与三步',
    items: [
      '4 条格式概念（Cabrillo / 头信息 / QSO 行 / 记分）',
      '4 条提交要点（导出 / 核对 / 提交 / 留档）',
      '15 个竞赛（CONTEST id / 名称 / 模式 / 发送交换 / 接收交换 / 记分规则）',
      '生成器 4 个输入（本台呼号 / 竞赛 / 操作员 / 本台网格）',
      '16 行头信息 + N 条 QSO 行 + END-OF-LOG',
      '自报分数 CLAIMED-SCORE（score 的 total）',
      '下载 {CONTEST}.cbr（text/plain）',
      '自测 3 题（外壳）',
      '相关主题 3 条（外壳）',
    ],
    note: '不写 URL / 不发业务请求 / 不上传；只读本机 logbook，下载是用户动作（text/plain）。4 概念与 4 要点逐字照录 core；15 个竞赛取 CONTESTS 的 id / 名称 / mode / sent / rcvd / scoring。头信息顺序、CATEGORY-* 固定值、QSO 行 11 列与空值只留键都照 cabrillo()；记分取 score() 的 qsos / dupes / points / mults / total（按 DX 一方视角简化，最终以主办方核对为准）。输入默认取活动台站档案；换竞赛清空输出并禁用下载，呼号 / 操作员 / 网格改动不自动重生成。概念卡、文件剖面、样例行、样例分数与行号是呈现派生，原文整句仍在各条里；产品首帧是未生成态。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/contest-log': {
    source: 'ham_web_core::contest::{CONTESTS, Exch, ContestSession, is_dupe, next_serial, continuation_end, default_rst, score, cabrillo} · contest_pace::{pace, Goal, parse_target_qsos, parse_hours} · contest_analysis::analyze · scp::{parse_scp, Index} · cabrillo_import::{parse_cabrillo, drop_logged, MAX_BYTES} · 本地 logbook / contest-session（localStorage）· 活动台站档案 · IndexedDB scp-file · pages/log/contest_log/* · data/i18n/{zh,en,es}/{contest,log,shell}.json',
    availability: '本地存档 · 默认可为空；SCP 文件与 Cabrillo 导入回执由用户动作产生',
    empty: 'logbook 为空时本场记录为空表；未设本台呼号时页头下给出链接提示；配速未填目标 / 计划时长时不显示读数；赛后分析无有效通联时显示空态；未载入 SCP 文件时只用本机日志候选',
    items: [
      '15 个竞赛（CQ WW / WPX / ARRL DX / All Asian / JIDX / WAE / IARU / 俄罗斯 DX / 其他）',
      '4 种模式（CW / SSB / FT8 / RTTY；竞赛限定模式优先）',
      '5 类交换（CQ 分区 / 序号 / 功率 / 州省 / 自由文本）',
      '场次字段（contest_id / start / end / station_id / my_exch / freq / mode / power / target_qsos / planned_minutes）',
      '本场记录（时间 / 频率 / 呼号 / 发出 / 收到 / 实体 / 删除；按波段计数）',
      '本次记分（有效通联 / 重复 / 点数 / 乘数 / 自报总分）',
      '配速（目标 / 计划时长 / 本场完成 / 应完成 / 当前速率 / 预计总量 / 领先或落后 / 需要速率 / ETA）',
      '赛后分析（每小时速率 / 空闲时段 / 乘数缺口）',
      'SCP 候选（来自日志的呼号 + 用户载入的 .scp 文件；已收录 / 包含 / 只差一位）',
      'Cabrillo 导入回执（已导入 / 重复 / X-QSO / 跳过样本与原因）',
      'CAT 连接（连接后回填频率与模式）',
    ],
    note: '录入只写本机 logbook 与 contest-session（localStorage）；SCP 文件只写 IndexedDB 权威层（scp-file，不进备份）；Cabrillo 导出是 util::download_text 的用户动作；不写 URL、不发请求、不上传。重复按呼号 + 波段（混合模式竞赛再加模式大类）；序号按已有 stx 最大值递增；分数按中国台站视角简化，最终以主办方核对为准。场次只显示 contest_id 一致、台站一致且不早于本场开始时间的记录；换竞赛 / 开新场次不改写日志，只移动时间窗。页尾没有自测与相关主题：/contest-log 未登记 topic_quiz::TOPIC_TOPS / related::RELATED。',
  },
  '/sat-operation': {
    source: 'ham_web_core::sat_operation::{FM_STEPS, INVERT_RULES, DOPPLER_TIPS, SAT_ETIQUETTE} · data/i18n/{en,es}/knowledge.json（航前句）· data/knowledge-i18n/{en,es}/sat_operation.json · core::search（未登记）· topic_quiz::TOPIC_TOPS（未登记）· related::RELATED（未登记）',
    availability: '编译期静态数据 · 本地可得；页尾 0 块是未登记，不是空态错误',
    empty: '常量恒非空（sat_operation_data_populated 断言：FM 步骤 ≥ 5 / 倒置 ≥ 4 / 多普勒与礼仪非空）；本页无加载 / 错误 / 空态',
    items: [
      '6 条 FM 通联步骤（标题 / 说明）',
      '5 条倒置规则（术语 / 说明）',
      '4 条多普勒补偿',
      '4 条通联格式与礼仪',
      '过境窗 / 镜像条 / 多普勒方向屏（呈现派生）',
      '航前条外链 /satellites（界面词条）',
      '自测 0 题（未在 TOPIC_TOPS）',
      '相关主题 0 条（未在 RELATED）',
      '站内搜索 0 条（未登记 core::search）',
    ],
    note: '不写 URL / 不落盘 / 不发请求；6 步、5 条倒置、4 条多普勒与 4 条礼仪共 30 段原文逐字照录 core，中文经知识库词典翻译（en / es 各 30 条）。序号取自 core 标题的 1.–6.，标题正文只保留名称；相位、镜像条、方向屏与摘词 chips 是呈现派生，原文整句仍在各条里。航前句 3 个界面词条拼成一条原生链接到 /satellites，是本页唯一外链。4 个区块标题仍是页面内硬编码中文（i18n 缺口）。页尾 0 块：/sat-operation 不在 topic_quiz::TOPIC_TOPS、不在 related::RELATED，SatOperationPage 未挂 ProvenanceNote；本页常量也未登记 core::search。',
  },
  '/radio-law': {
    source: 'ham_web_core::radio_law::{laws, chapters, article, questions_for, ARTICLE_QUESTIONS} ← crates/core/data/radio-law.txt · core::provenance["radio-law"]',
    availability: '编译期静态数据 · 本地可得',
    empty: 'laws() 恒非空（2 部 / 143 条；单测钉住条号连续与映射存在）；本页无加载 / 错误 / 空态',
    items: ['2 部法律（令号 / 施行日期 / 官方来源）', '16 章 / 143 条条文', '12 条条文 ↔ 22 处题目引用', '条文锚点 #法律key-条号', '溯源行'],
    note: '不写 URL / 不落盘 / 不发请求；条文原文照录不译不缩写，题干照抄题库。本页未登记 TopicQuiz / RelatedTopics，页尾无外壳块。',
  },
  '/analog-modes': {
    source: 'ham_web_core::analog_modes::{ANALOG_MODES, SIDEBAND_RULES, ANALOG_VS_DIGITAL} · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（analog_modes_populated 断言）；本页无加载 / 错误态',
    items: ['5 条模拟模式（名称 / 缩写 / 发射类别 / 带宽 / 说明 / 特点 / 用途）', '4 条边带惯例', '2 组模拟 vs 数字', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；模式字段、边带条文与对比句逐字照录 core。带宽条、三泳道与波形示意是呈现派生，原文读数仍在各自字段与条文里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/rtty': {
    source: 'ham_web_core::rtty::{RTTY_MODES, RTTY_FREQS, RTTY_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（rtty_data_populated 断言 ≥4 模式 / ≥4 频率 / 要点非空）；本页无加载 / 错误态',
    items: ['5 条模式（名称 / 别名 / 说明）', '5 个常用频率（频率 / 用途）', '4 条操作要点', '自测 3 题（外壳）', '相关主题 4 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；模式、频率与要点逐字照录 core。速度尺、族标签、信号条、波段徽标、操作域与关键词 chip 是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/sstv': {
    source: 'ham_web_core::sstv::{SSTV_CONCEPTS, SSTV_FREQS, SSTV_MODES, SSTV_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（sstv_data_populated 断言 ≥5 模式 / ≥4 频率 / 概念与要点非空）；本页无加载 / 错误态',
    items: ['4 条核心概念（术语 + 说明）', '8 条模式（名称 / 分辨率与时长 / 说明）', '5 个常用频率（波段 / 频率与边带）', '4 条操作要点', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；概念、模式、频率与要点逐字照录 core。时间尺、族标签、概念图示、波段徽标、侧带 chip、操作域与关键词 chip 是呈现派生，原文整句仍在各条里。core 另有 SSTV_TONES，页面未渲染，本板不引入。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/weather-sat': {
    source: 'ham_web_core::weather_sat::{WEATHER_SATS, WEATHER_CONCEPTS, WEATHER_TIPS, APT_GUIDE} · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（weather_sat_populated 断言 ≥4 卫星 / 5 步 / 概念与要点非空）；本页无加载 / 错误 / 空态',
    items: ['6 颗卫星（名称 / 信号 / 频点 / 说明）', '4 个核心概念（term + 说明）', '4 条接收要点', '5 步上手（标题 / 描述 / 可选链接）', '自测 3 题（外壳）', '相关主题 4 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；卫星、概念、要点与步骤逐字照录 core。频段分组、频点尺、相位标签、术语标签与图示、接收条件的域与关键词、过境窗图形都是呈现派生，原文整句仍在每行 / 每卡 / 每步里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/ft8': {
    source: 'ham_web_core::ft8::{FT8_CONCEPTS, FT8_FREQS, FT8_TIPS} · slot_clock::{FT8, FT4} · ft8_practice::{Scenario, Session} · 日志台站 + topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本机时钟 · 本地台站信息；页尾自测读本地题库',
    empty: '常量恒非空（ft8_data_populated 断言 ≥6 频率）；时钟读不出时不画读数；练习始终可开新局（台站缺失回退 BG1AAA / OM89）',
    items: ['4 条概念（名称 / 说明）', '11 个标准频率（频率 / 用途）', '4 条操作要点', 'FT8 / FT4 时隙钟', '6 步通联练习（7 种报文）', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；练习成绩只在内存。概念、频率与要点逐字照录 core；时隙盘、磁带、音梳、波段徽标、操作域与关键词 chip 是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/sdr': {
    source: 'ham_web_core::sdr::{SDR_CONCEPTS, SDR_SOFTWARE, WEB_SDR} · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（sdr_data_populated 断言三组均非空）；本页无加载 / 错误 / 空态',
    items: ['5 条核心概念（名称 + 说明）', '5 条常用软件（名称 + 说明）', '4 条在线收听（名称 + 说明）', '自测 3 题（外壳）', '相关主题 4 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；概念、软件与在线平台逐字照录 core。概念链分段、角色、软件分组、平台标签、在线三列与页头监看是呈现派生，原文整句仍在每条里；core 没有站点 URL 与实时状态，板上不画「打开」按钮。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/gnuradio': {
    source: 'ham_web_core::gnuradio::{SDR_HARDWARE, GNU_RADIO_CONCEPTS, GNU_RADIO_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（gnuradio_data_populated 断言三组均非空）；本页无加载 / 错误 / 空态',
    items: ['6 条硬件选型（名称 / 类型 / 说明）', '5 条 GNU Radio 概念（名称 + 说明）', '4 条上手要点', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；机型、概念与要点逐字照录 core。类型分栏、覆盖 / 定位标签、概念角色、上手阶段与页头接线板是呈现派生，原文整句仍在各行里；USRP 原文未给覆盖范围，保持 —。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/aprs': {
    source: 'ham_web_core::aprs::{APRS_CONCEPTS, APRS_FREQS, APRS_USES} · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（aprs_data_populated 断言三组均非空）；本页无加载 / 错误 / 空态',
    items: ['5 条核心概念（名称 + 说明）', '5 个区域频率（频率 + 用途，144.640 MHz 中 / 日共用）', '4 条主要用途（名称 + 说明）', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；概念、频率与用途逐字照录 core。报告链重排、144.640 MHz 同频分组、频率尺与用法国标是呈现派生，原文整句仍在各卡与各行里；core 另有 APRS_SSIDS / APRS_PROTOCOL，本页不渲染，不属于本页数据契约。页尾自测 / 相关主题由路由外壳追加。',
  },
  '/packet': {
    source: 'ham_web_core::packet::{PACKET_CONCEPTS, PACKET_APPS, PACKET_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（packet_data_populated 断言三组均非空）；本页无加载 / 错误 / 空态',
    items: ['9 条核心概念（名称 + 说明）', '3 条典型应用（名称 + 说明）', '4 条操作要点', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；概念、应用与要点逐字照录 core。协议栈分组、帧字段带、台站链、速率档、AFSK / 直接 FSK 示意与应用图标都是呈现派生，原文整句仍在各卡与各行里；三组常量全部上页，没有未渲染的 packet 常量。页尾自测 / 相关主题由路由外壳追加。',
  },
  '/kiss-tnc': {
    source: 'navigator.serial（Web Serial）· ham_web_core::kiss::{KissDecoder, ax25_ui_frame, encode_frame, parse_ui_frame} · ham_web_core::aprs_position::{classify, StationBook} · crates/app/src/web_serial.rs · data/i18n/{zh,en,es}/tools.json',
    availability: '需要 Chromium 系桌面浏览器与真实 KISS TNC / Direwolf；无设备时只有离线帧预览与空态',
    empty: '未连接且无帧：RX 空态；无位置报文：地图空态；呼号非法 / 信息过长：预览空态；浏览器无 Web Serial：连接不可用',
    items: ['串口连接状态（不支持 / 未连接 / 选择端口 / 已连接 / 丢失）', '6 档波特率（1200–115200）', '收到帧（最多 50，KISS 字节数 + 文本 + 完整 hex）', 'APRS 位置计数与台站簿（地图 + 列表）', 'AX.25 / KISS 发送预览与发送'],
    note: '页面不写 URL、不落盘、不发请求；串口是唯一 I/O，离开页面关闭端口。帧列表、台站簿与预览只在本页内存，断开后帧与台簿保留。收帧与位置分类由 core 的 KissDecoder / parse_ui_frame / StationBook 现算；本板帧、台站、计数与预览为示意样本，非本机读数。页尾自测 / 相关主题因路由未登记而不出现；站点页脚由外壳承担。',
  },
  '/frequencies': {
    source: 'ham_web_core::frequencies::FREQ_GROUPS · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（单测断言 ≥20 条）；本页无加载 / 错误 / 空态',
    items: ['6 组 28 条频点（频率 + 用途）', '1 条 IARU 信标保护带脚注', '自测 3 题（外壳）', '相关主题 4 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；分组名、频点与脚注逐字照录 core。频段徽标、用途旗标、组跨度、分布条与「读法」都是呈现派生，原文整句仍在各行的用途里；本页没有未上页的 frequencies 常量。页尾自测 / 相关主题由路由外壳追加。',
  },
  '/bands': {
    source: 'ham_web_core::bands::{BANDS, FOOTNOTES, allocation_count, satellite_count, AMATEUR_SATELLITE_RANGES_MHZ} · pages/bands/band_quiz.rs::BAND_POOL · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（单测断言 14 带 / 24 条脚注全部被引用）；7 个空带与空备注照常保留字段，不补 0',
    items: ['14 个带号（带号 / 名称 / 波长 / 频段名称 / 缩写 / 范围 / 微波）', '40 条业余业务划分（范围 / 状态 / 卫星 / 备注）', '24 条脚注原文', '12 个换算波段 4 选 1', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；带号、波长、频段、划分与脚注逐字照录 core。十进位谱、带内位置轨、首次引用索引与使用状态计数是呈现派生，原文整句仍在各条里；测验成绩只在内存。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/beacons': {
    source: 'ham_web_core::beacons::{BEACONS, BEACON_BANDS, DASH_POWERS, SLOT_SECS, CYCLE_SECS, beacon_slot}',
    availability: '编译期静态数据 · 本机 UTC 时钟；本路由无自测 / 无相关主题',
    empty: '常量恒非空（单测断言 18 台 / 5 波段 / 4 级功率）；本页无加载 / 错误 / 空态',
    items: ['18 台信标（呼号 / 位置 / 洲）', '5 个波段频率', '10 秒时隙与当前台高亮', '4 级递减功率', '3 条收听方法', '1 条时隙精度说明'],
    note: '不写 URL / 不落盘 / 不发请求；信标表、波段、功率与时隙常量逐字照录 core。轮转盘、时隙进度、序号、结构读数与功率阶梯是呈现派生，实时值只来自本机 UTC 时钟。本路由未登记 topic_quiz::TOPIC_TOPS / related::RELATED，页尾不追加外壳块。',
  },
  '/iota': {
    source: 'ham_web_core::iota::{IOTA_CONCEPTS, IOTA_TIPS} · data/knowledge-i18n/{en,es}/iota.json · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（iota_data_populated 断言 ≥4 概念 / 要点非空）；本页无加载 / 错误态；题库无候选时自测整块不出现',
    items: ['5 条核心概念（术语 / 说明）', '4 条参与要点', '2 个岛组编号示例（AS / OC）', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；概念与要点逐字照录 core，中文经知识库词典翻译。编号拆读、角色关键词、奖状门槛 / 结果、关系链、读数与印记是呈现派生，不新增奖状进度、门槛数字或官方流程。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/coordination': {
    source: 'ham_web_core::coordination::{COORDINATION_CONCEPTS, COORDINATION_TIERS, IARU_BAND_DIFFS, COORDINATION_STEPS, INTERFERENCE_STEPS, ENFORCEMENT_STEPS, COORDINATION_TIPS} · related::RELATED',
    availability: '编译期静态数据 · 本地可得 · 无自测',
    empty: '常量恒非空（单测断言 ≥4 概念 / ≥6 波段）；本页无加载 / 错误 / 空态',
    items: ['9 条核心概念（名称 + 定义）', '5 层协调层级（名称 + 说明）', '6 行 IARU 区际差异（波段 / 一区 / 二区 / 三区）', '4 步申请 + 5 步受扰 + 4 步查处', '5 条要点（4 操作 + 1 边界）', '相关主题 5 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；概念、层级、区间、流程与要点逐字照录 core。L0–L4、C01–C09、A / B / C、scope 与职责标签都是呈现派生，原文整句仍在各条里；core 的 ENFORCEMENT_STEPS 未进 core::search，本页照常展示。页尾只有相关主题：/coordination 未登记进 topic_quiz::TOPIC_TOPS，不属于本页数据契约。',
  },
  '/zone-map': {
    source: 'ham_web_core::zone::{CQ_ZONE_MAX, ITU_ZONE_MAX, cq_zone_counts, itu_zone_counts, entities_in_cq, entities_in_itu, ZONE_CONCEPTS, ZONE_TIPS} · ham_web_core::dxcc::entities（340 条）· public/dxcc-entities.bin（174 个边界）',
    availability: '编译期实体表 · 边界二进制按需加载 · 离线可用',
    empty: '未选分区 → 提示选择；空分区 → 明示 0 个实体；边界加载失败 → 明说失败，不画假边界',
    items: ['CQ / ITU 分区号（40 / 90）', '分区实体计数（含 0）', '实体中文名与主分区', '简化边界（174 个）与中心点（166 个）', '5 条概念 + 4 条要点', '相关主题 4 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；实体表与分区计数来自 core，边界来自 dxcc-entities.bin。分区几何不公开且常横跨国界，地图按每个 DXCC 实体的主分区整块着色，不是精确分区边界。空分区是真实数据（CQ 5 个 / ITU 36 个），不补实体、不补 0 以外的读数。页尾只有相关主题：/zone-map 未登记进 topic_quiz::TOPIC_TOPS。',
  },
  '/portable-map': {
    source: 'pages/log/mod.rs（logbook：localStorage 快照 + IndexedDB 权威）· core/logbook.rs 的 my_sota_ref / my_pota_ref · GET /api/sota?ref= · GET /api/pota?ref=（crates/server/src/portable.rs）· pages/map/{map_view,projection,world_data}.rs',
    availability: '需后端 · 可降级；本地日志随时可得，坐标逐编号查询，单个失败不阻塞后续',
    empty: '无本台编号 → 「暂无 SOTA / POTA 激活记录…」；有编号但全部未取到坐标 → 明说 N 个编号未定位，不显示「暂无激活记录」；名称为空 → 「名称未返回」',
    items: ['本机日志的 my_sota_ref / my_pota_ref（trim + 大写去重）', 'SOTA 山峰：编号 / 名称 / 纬度 / 经度', 'POTA 公园：编号 / 名称 / 纬度 / 经度', '世界地图拖拽 / 缩放 / 重置 / 悬停经纬度', '已定位标记与未定位编号台账'],
    note: '不写 URL / 不落盘 / 不发请求以外的副作用；日志只读，地图只画已经取到坐标的编号。编号按 BTreeSet 去重（SOTA 在前、POTA 在后）；同一编号多条通联只出一个点。查询失败的编号不补 0、不猜坐标，留在台账的未定位分组。页尾自测 0 / 相关主题 0 / 溯源未挂载，全部如实缺席。设计板不新增搜索、筛选、排序、详情、重试、导出或第二个接口。',
  },
  '/propagation': {
    source: 'ham_web_core::propagation::{LAYERS, PROPAGATION_MODES, CONCEPTS, LOW_BAND_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（单测断言四表非空）；本页无加载 / 错误态；题库无候选时自测整块不出现',
    items: ['4 层电离层（名称 / 高度 / 说明）', '4 种传播方式（名称 / 说明）', '10 条关键概念（术语 / 定义）', '4 条低频段 DX 要点', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；层名、高度、说明与概念逐字照录 core，中文经知识库词典翻译。昼夜旗标、术语键、概念分类与路径示意图是呈现派生，不新增传播数据。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/special-prop': {
    source: 'ham_web_core::special_prop::SPECIAL_MODES · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（单测断言 ≥5 条）；本页无加载 / 错误态；题库无候选时自测整块不出现',
    items: ['6 种特殊传播方式（名称 / 原理 / 特点）', '3 层路径分组（派生）', '6 张路径剖面（示意）', '自测 3 题（外壳）', '相关主题 4 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；六条名称、原理与特点逐字照录 core，中文经知识库词典翻译。分层、编码、峰值标签、路径剖面与读法键是呈现派生，不新增传播数据。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/meteor-scatter': {
    source: 'ham_web_core::meteor_scatter::{MS_CONCEPTS, METEOR_SHOWERS, MS_TIPS} · core::search 注册表入口',
    availability: '编译期静态数据 · 本地可得',
    empty: '常量恒非空（单测断言 ≥3 概念 / ≥5 流星雨 / 要点非空）；不画空态',
    items: ['4 条核心概念（术语 / 说明）', '6 场流星雨（名称 / 峰值时段 / 说明）', '4 条操作要点', '12 月年历标尺（派生）', '1 个活动日历出口（/events）'],
    note: '不写 URL / 不落盘 / 不发请求；概念、流星雨与要点逐字照录 core。年历落点、S1–S6 编码、95 km 剖面与读法键是呈现派生，原文整句仍在各条里。本路由未登记 topic_quiz::TOPIC_TOPS / related::RELATED，页尾无自测与相关主题。',
  },
  '/aurora': {
    source: 'ham_web_core::aurora::{AURORA_CONCEPTS, AURORA_BANDS, AURORA_FORECAST, AURORA_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（aurora_data_populated 断言 ≥4 概念 / ≥3 波段 / ≥3 指标 / 要点非空）；本页无加载 / 错误态；题库无候选时自测整块不出现',
    items: ['6 条核心概念（术语 + 说明）', '4 个波段（波段 / 频率 / 说明）', '4 条预测与监测（指标 + 说明）', '5 条操作要点', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；概念、波段、指标与要点逐字照录 core。极光椭圆仪、Kp 刻度、波段角色与读法键是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/wspr': {
    source: 'ham_web_core::wspr::{WSPR_CONCEPTS, WSPR_NOTES} · data/knowledge-i18n/{en,es}/wspr.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search 注册表入口',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（wspr_data_populated 断言两表非空）；本页无加载 / 错误态；题库无候选时自测整块不出现',
    items: ['3 条核心概念（术语 + 说明）', '4 条使用要点', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；概念与要点逐字照录 core，中文经知识库词典翻译。页头链路仪、概念读法键、报告链四站与功率下限刻度是呈现派生，不新增频率、台站数量或链路预算。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/eme': {
    source: 'ham_web_core::eme_plan::plan / moon::{topocentric, phase, windows, echo_doppler_hz, path_loss_delta_db} · grid::lat_lon_from_grid · eme::{EME_CONCEPTS, EME_REQUIREMENTS, EME_TIPS} · 日志台站网格 · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '本地计算 · 无需后端；页尾自测读本地题库',
    empty: '缺本台网格 / 网格非法 / 最低仰角越界时不硬算（role=status 给原因）；无窗口给「24 小时内没有。」；对方网格非法只停共同窗口；题库无候选时自测整块不出现',
    items: ['4 项输入 + 按此刻刷新', '此刻 6 组读数（方位 / 仰角 / 月距 / 损耗变化 / 多普勒 / 月相）', '10 行 × 6 列的小时时刻表', '本台 + 共同可用窗口（1 分钟精度）', '5 概念 + 3 项设备要求 + 3 条要点', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；本台网格默认取日志里的当前台站，缺网格不硬算。概念、要求与要点逐字照录 core。链路仪、频段键、仰角剖面、窗口条与读法键是呈现派生，读数全部来自 core 的现算结果。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/modern-digital-modes': {
    source: 'ham_web_core::modern_digital_modes::{MODERN_DIGITAL_CONCEPTS, MODERN_DIGITAL_TABLE, MODERN_DIGITAL_TIPS}',
    availability: '编译期静态数据 · 本地可得；本路由未登记外壳块',
    empty: '常量恒非空（5 模式 / 7 概念 / 5 条要点）；本页无加载 / 错误态',
    items: ['5 条现代数字模式（模式 / 类型与带宽 / 开源与用途）', '7 个核心概念（5 模式 + Codec2 + ARQ）', '5 条要点', '页尾自测 / 相关主题：未登记，不出现'],
    note: '不写 URL / 不落盘 / 不发请求；模式字段、概念原文与要点逐字照录 core。用途分路、开源 / 闭源徽标、带宽条与底座关系是呈现派生，原文整句仍在模式卡里。本路由不在 topic_quiz::TOPIC_TOPS / related::RELATED 中，页尾不追加外壳块。',
  },
  '/modes': {
    source: 'ham_web_core::modes::{DIGITAL_MODES, DIGITAL_USAGE} · core::search::knowledge_index · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（modes_are_populated 断言 ≥10 模式 / ≥5 用途）；本页无加载 / 错误态',
    items: ['19 条数字模式（名称 / 缩写 / 类型 / 带宽 / 说明）', '7 组按用途选模式（用途 / 说明）', '站内搜索 19 条（外壳）', '自测 3 题（外壳）', '相关主题 5 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；模式五字段与用途两组逐字照录 core。语音 / 数据分族、带宽对数刻度、用途模式 chips 与计数是呈现派生，原文读数仍在各字段与条文里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/china-ham': {
    source: 'ham_web_core::china_ham::{XW2_TRANSPONDERS, PMR_VS_HAM, CHINA_HAM_CONCEPTS, CHINA_HAM_TIPS} · data/knowledge-i18n/{en,es}/china_ham.json',
    availability: '编译期静态数据 · 本地可得；页尾无自测 / 相关主题 / 溯源',
    empty: '常量恒非空（6 转发器 / 6 维对比 / 4 概念 / 4 要点）；本页无加载 / 错误 / 空态',
    items: ['4 条核心概念（名称 + 说明）', '6 颗 XW-2 转发器 × 4 字段', '6 维公众对讲机 / 业余手台对比', '4 条要点', '页头频段归属与 20 格信道（呈现派生）', '自测 0 题（不在 TOPIC_TOPS）', '相关主题 0 条（不在 RELATED）'],
    note: '不写 URL / 不落盘 / 不发请求；4 概念、6 转发器、6 维对比与 4 条要点逐字照录 core，中文经知识库词典翻译。页头频段归属、20 格信道、信标 −15 kHz 与业余段内位置是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳按登记追加，本路由均未登记；溯源未出现。',
  },
  '/lora': {
    source: 'ham_web_core::lora_knowledge::{LORA_CONCEPTS, LORA_PARAMS, LORA_COMPLIANCE, LORA_TIPS}',
    availability: '编译期静态数据 · 本地可得',
    empty: '常量恒非空（编译期数组；页面不做加载 / 错误态）',
    items: ['6 条核心概念（LoRa / Meshtastic / AREDN / SF / BW / CR）', '4 条调制参数（参数 / 取值 / 取舍）', '4 条合规差异（频段 / 法律身份 / 执照与功率）', '5 条要点', '页尾自测 / 相关主题：未登记，不出现'],
    note: '不写 URL / 不落盘 / 不发请求；概念、参数、合规差异与要点逐字照录 core。身份拆分、SF 阶梯、频段尺与三个小图是呈现派生，原文整句仍在各卡与各行里；本路由不在 topic_quiz::TOPIC_TOPS / related::RELATED 中，页尾不追加外壳块。',
  },
  '/dsp': {
    source: 'ham_web_core::dsp_basics::{DSP_CONCEPTS, DSP_FORMULAS, WINDOW_TABLE, FILTER_TYPES, DSP_STEPS, DSP_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（单测断言 10 概念 / 5 公式 / 5 窗 / 4 滤波器 / 6 步 / 要点非空）；本页无加载 / 错误 / 空态',
    items: ['10 条核心概念（名称 + 说明）', '5 条采样与量化公式（名称 / 公式 / 说明）', '5 条窗函数（窗 / 主瓣宽 / 旁瓣与适用）', '4 条滤波器（类型 / 特点 / 说明）', '6 步 SDR 接收链', '5 条要点', '自测 3 题（外壳）', '相关主题 4 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；概念、公式、窗、滤波器、链路与要点逐字照录 core。四个站、角色标签、公式小图、位数阶梯、窗形与旁瓣刻度、链路域标签与交叉引用是呈现派生，原文整句仍在各卡与各行里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/modulation': {
    source: 'ham_web_core::modulation_theory::{MOD_CONCEPTS, MOD_SCHEMES, MOD_BANDWIDTH, FM_EFFECTS, DEMOD_METHODS, MOD_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（单测断言 ≥5 概念 / ≥4 方式 / 要点非空）；本页无加载 / 错误态',
    items: ['6 条核心概念（调制 / 载波 / 基带 / 包络 / 边带 / 调制指数）', '4 条调制方式（方式 / 关键参数 / 说明）', '4 条带宽（模式 / 带宽 / 说明）', '4 条 FM 效应', '4 条检波方式（方式 / 适用 / 原理）', '4 条要点', '自测 3 题（外壳）', '相关主题 4 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；概念、方式、带宽、FM 效应、检波与要点逐字照录 core。调制链、参数分组、波形与频谱示意是呈现派生，原文整句仍在各卡与各行里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/atv': {
    source: 'ham_web_core::atv::{ATV_CONCEPTS, ATV_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（atv_data_populated 断言 ≥4 概念 / 要点非空）；本页无加载 / 错误态',
    items: ['3 条电视形态（ATV / SSTV / DATV 的术语 + 说明）', '2 条维度（带宽 / 频段）', '4 条操作要点', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；5 条概念与 4 条要点逐字照录 core。形态标签、占宽条、压缩三步与频率梯是呈现派生，原文整句仍在卡片与面板底部；页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/dv-network': {
    source: 'ham_web_core::dv_network::{DV_NETWORKS, DMR_BASICS, DV_NETWORK_TIPS, ANALOG_LINKS, ANALOG_LINK_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（dv_network_data_populated / analog_linking_is_separate_from_digital_networks 断言）；本页无加载 / 错误态',
    items: ['4 条数字网络（网络 / 厂商 / 说明）', '6 条 DMR 机理（3 条机理 + 3 级 Tier）', '4 条数字接入要点', '3 条模拟网关（网络 / 厂商 / 说明）', '5 条模拟接入要点', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；4×3 网络表、6 条机理、4+5 条要点与 3×3 网关表逐字照录 core。两族链路、入口 / 厂商徽标、帧条、色码刻度、Tier 标签与节点身份 chips 是呈现派生，原文整句仍在卡与行里。数字语音与模拟联网分列：单测断言两侧条目不重叠；页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/repeater': {
    source: 'ham_web_core::repeater::{REPEATER_CONCEPTS, DIGITAL_GATEWAYS, INTERNET_GATEWAYS} · GET /api/repeaters（RepeaterBook 代理，7 天缓存 / ≤500 条）· chirp_csv::{export, ExportOptions, SkipCounts} · repeater_horizon::{horizon, has_coordinates} · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '静态三块编译期可得；查询台需后端，失败 / 空有固定文案',
    empty: '4 / 4 / 3 条常量恒非空（repeater_data_populated 断言）；查询台可失败、可空、可筛到 0 条，各有独立表现',
    items: ['4 条中继原理（术语 + 说明）', '4 种数字中继（类型 / 协议 / 说明）', '3 套互联网网关（名称 / 说明）', '中继台查询：国家 → 6 列结果 → 呼号 / 城市筛选', 'CHIRP 导出：2 个开关 + 4 类跳过计数', '无线电地平线：高度 → 半径 → 地图圆圈', '自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '静态 11 条逐字照录 core；查询台 6 行结果取自 e2e 夹具，坐标是板上示意。查询、筛选、导出、地平线是页面原有能力，条数不写死：查询进页不发请求，点「查询」才请求 /api/repeaters；服务端缓存 7 天、单次最多 500 条。链路、接入 chips、原理形状、四步流程与导出摘要是呈现派生，原文整句仍在卡与行里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/license-classes': {
    source: 'ham_web_core::reference::LICENSE_CLASSES · license_classes::{CLASS_USAGE, BAND_PERMISSIONS, CLASS_TIPS} · license_classes::{VHF_THRESHOLD_MHZ, CLASS_A_MAX_W, CLASS_B_HF_MAX_W, CLASS_C_HF_MAX_W} · core::provenance["license-classes"]',
    availability: '编译期静态数据 · 本地可得',
    empty: '常量恒非空（license_classes_populated 断言）；本页无加载 / 错误 / 空态',
    items: ['3 类操作证（频率 / 功率 / 说明）', '3 条典型设备与场景', '6 条波段权限', '5 条备考要点', '30MHz / 3000MHz 门槛', '溯源行'],
    note: '不写 URL / 不落盘 / 不发请求；A/B/C 频率与功率逐字照录 core。频率覆盖尺、两段功率闸门、波段圆点与要点标签是呈现派生，原文仍在各自数据表。',
  },
  '/license': {
    source: 'ham_web_core::license_checklist::{GROUPS（6）, ITEMS（23：id / group / audience / cites / tool）} · radio_law::article（逐条核对出处原话）· data/i18n/zh/{knowledge,common,settings}.json · crates/app storage::ui:license-checklist · countdown::add_countdown · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 · 本地可得；勾选与到期提醒写本机 localStorage',
    empty: '6 组 23 项恒非空（license_checklist 单测逐条核对出处原话在条文里）；勾选默认为空；发照日期为空时到期日显示 —、添加按钮禁用；题库无候选时自测整块不出现',
    items: [
      '4 步申办流程（报名验证 / 参加考试 / 申请设台 / 核发执照与呼号）',
      '6 组 23 项核对清单（说明 / 条号 / 工具 / 适用人群）',
      '勾选进度（本机 ui:license-checklist · 不同步）',
      '3 类操作证权限（A / B / C）',
      '5 条关键须知',
      '到期提醒（发照日期 + 5 年 → 到期日 → countdowns）',
      '自测 3 题（外壳 · 可为空）',
      '相关主题 3 条（外壳）',
    ],
    note: '不写 URL / 不发请求；23 项说明逐字照录 knowledge.checklist-* 词条，条号与工具来自 core::license_checklist，中文经知识库词典翻译。23 格米尺、组索引、百分比、到期日与页头计数是呈现派生：米尺按 23 个 id 分段，到期日为发照日期 + 5 年（公历），页头计数取真实集合长度。产品勾选写设备专属 `ui:license-checklist`（只认现有 id、不迁移、不同步），到期提醒写 countdowns（标题「执照到期」）；设计板只演示 DOM 状态，不写真实存储。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；页面未挂 ProvenanceNote。',
  },
  '/exam-comparison': {
    source: 'ham_web_core::exam_comparison::SYSTEMS（中国 A/B/C · 美国 FCC · 英国 Ofcom）· core::provenance["exam-comparison"]',
    availability: '编译期静态数据 · 本地可得',
    empty: 'SYSTEMS 恒非空（all_systems_are_complete 断言）；本页无加载 / 错误 / 空态',
    items: ['3 套体系', '9 个级别（name / privileges / exam）', '体系档案（authority / source / coverage）', '3 序位（呈现对齐）', '数字口径（注释派生）', '溯源行'],
    note: '不写 URL / 不落盘 / 不发请求；数字逐字照录 core 注释与单测（US 74%、UK Full 58 题、CN 不写数字）。序位对齐只影响排列，非官方等价认定。外壳对本页不挂 TopicQuiz / RelatedTopics。',
  },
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
  '/stats': {
    source: 'logbook · log-stats-scope · AwardProgress（award_progress）· dxcc_missing · hour_band_heatmap · daily_qso_counts · data/i18n/{zh,en,es}/{learning,log,radio}.json',
    availability: '本地存档 · 无需联网；统计范围与日志页 / DXCC 地图 / 报告共用同一份持久化值',
    empty: '无日志时只显示空态与「去添加通联日志」；无缺口 / 无月度 / 无热力数据时对应块给文字空态，不补 0、不造色块',
    items: ['4 项读数（总 QSO / DXCC 实体 / 波段 / 模式）', 'DXCC 42/100 + 100 格刻度尺', '按波段的 DXCC 实体数', 'QSL 已确认 / 已寄出（按通联条数）', 'WAZ / WAC / VUCC / DXCC Challenge / WPX / WAS / IOTA', 'DXCC 缺口册（按大洲分组）', 'DXCC Top 10 / 波段 / 模式分布', '月度趋势 / 时段 × 波段 / 26 周日历', '统计范围（全部 / 台站 / 操作员）'],
    note: '所有读数由本地日志按共享统计范围派生；QSO 与 DXCC 读同一份 scoped 日志，不请求后端。读数带 4 项、100 格刻度尺、三列分布、蓝 / 绿两张热力与 367px 缺口滚动视窗是设计板呈现派生；128 / 42 / 54 / 26 / 158 等是示意样本，不是产品预置数据。波段按 BAND_ORDER 排序，大洲名走 log.* 词条；页尾 0 块（自测 / 相关主题 / 溯源均未登记）。',
  },
  '/study-calendar': {
    source: 'learning-plan · study-daily · mistake-book · exam-history · 题库 JSON（unseen）',
    availability: '本地存档 · 无需联网',
    empty: '未设考试日期 / 14 天无到期错题 / 最近 14 天无作答',
    items: ['备考计划', '今日任务', '未来 14 天复习日历', '最近 14 天作答'],
    note: '只读本地四个 key；题库 JSON 仅用于未做题数，不请求后端。',
  },
  '/developers': {
    source: 'ham_web_core::api_v1::{ENDPOINTS（12 条 × 5 字段）, ERROR_CODES（4 条）, ANON_LIMIT_PER_MIN / KEYED_LIMIT_PER_MIN / CACHE_MAX_AGE_SECS} · developers.rs::{CONVENTIONS（6 条 × 2）, NOTES（4 条）} · data/i18n/{zh,en,es}/{common,knowledge}.json · data/knowledge-i18n/{en,es}/api_v1.json · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；示例与 OpenAPI 链接需后端在线',
    empty: '常量恒非空（endpoints_are_well_formed_and_unique / openapi_lists_every_endpoint / quotas_are_sane 断言：12 个端点路径唯一、参数类型合法、OpenAPI 覆盖全部端点）；本页无加载 / 错误 / 空态；不展示接口在线状态 / 调用量',
    items: ['12 个端点 × 5 字段（路径 / 标签 / 说明 / 参数 / 示例）', '28 个查询参数 × 4 字段（名称 / 必填 / 类型 / 说明）', '4 个错误码（HTTP / code / 说明）', '6 条接入约定（术语 + 说明）', '2 条配额说明 + 1 个 OpenAPI 链接', '3 个常量读数：30 / 600 次每分、3600 秒', '4 条说明（范围 / 节奏 / 模型口径 / 静态托管）', '站内搜索 12 条 + 路由入口 1 条', '相关主题 4 条（外壳）', '自测 0 题（未登记）'],
    note: '不写 URL / 不落盘 / 不发请求；12 个端点的路径、标签、说明、参数与示例逐字照录 core，标签 / 说明 / 参数说明 / 错误说明经知识库词典翻译（48 个译键，枚举串 lowpass / highpass / bandpass / bandstop 不译）；6 条约定、2 条配额、4 条说明与章节标题走界面词典。端点编号 E01–E12、标签编号 T1–T5、必填 18 / 可选 10、配额条长与 20× 比例、错误灯色与摘词标签都是呈现派生；示例链接只是 core 原文，在线可用性由后端决定。页尾自测未登记、相关主题由路由外壳追加，均不属于本页数据契约；页面未挂 ProvenanceNote。',
  },
  '/license.html': {
    source: 'crates/app/src/pages/license_notice.rs（3 张卡 / 6 个声明链接 / 7 条来源 / 返回首页）· data/i18n/zh/shell.json（24 个 shell.software-license-* / shell.github-repository / shell.home 词条）· postbuild 生成的静态应用壳别名 · docs/engineering/licensing.md（MIT / GPL 例外边界）',
    availability: '编译期静态文案 · 本地可得；无 API / 题库 / 日志 / 本地存储；不展示在线状态与调用量',
    empty: '文案与链接均为编译期常量，页面不发请求、无加载 / 错误 / 空态；页尾自测 0、相关主题 0、ProvenanceNote 未挂载',
    items: ['2 个许可条款段落（MIT 基础 / GPL-3.0-only 例外）与版权行', '6 个声明文件链接（2 许可全文 + 4 第三方声明）', '对应源码 2 段说明与 GitHub 仓库按钮', '7 条组件来源（6 条带上游名 / 说明 / 仓库路径 + 1 条第三方附则）', '37 处可见文本（24 个词条 + 13 处字面串）', '返回首页按钮 1 个'],
    note: '不写 URL / 不落盘 / 不发请求 / 不代理外链；原文整句逐字照录，编号 G1–G2、D01–D06、S1–S7 与 4 项读数都是呈现派生。NAVTEX 条目在产品页就是无链接的纯文本，本板不补外链；本页的「组件来源」是正文段落，不是路由外壳追加的 ProvenanceNote；设台申请 6 组 23 项清单属 /license，不属本页。',
  },
  '/photo-processor': {
    source: '用户上传图片 · crates/app/src/photo.rs::PhotoKind::{Id,Profile}::params · process_photo · Canvas 2D · data/i18n/{zh,en,es}/tools.json',
    availability: '本地交互 · 图片只在设备内解码与编码；无后端请求、无存储写入',
    empty: '未选择文件时只显示两块拖放区与常驻规格尺；结果面板不出现。非图片文件被拦截后回到空态；处理中禁用拖放区；失败显示原因并给重试；成功后显示预览与四项读数',
    items: ['证件照 / 人像照两个图片输入', 'PhotoKind::params 的两组尺寸上下限（1024×768…4096×3072 / 300×400…3375×4500）', 'JPEG 白底等比缩放结果', '文件大小 / 格式 / 宽 / 高四项读数', '下载与再处理两个动作'],
    note: '结果由用户动作生成，不预置图片数据；输出 MIME 可能是 JPEG 或浏览器接受的其它图片类型，四项读数按实际 Blob 派生。板内 file:photo.png / 1024×768 / 88.42 KB 只演示结果面板读法。页尾 0 块：本路由未登记自测与相关主题，页面不挂溯源。',
  },
  '/callsign-copy': {
    source: 'crates/app/src/pages/callsign_copy.rs · crates/core/src/phonetic.rs::PHONETIC · read_char · morse::code_of · speech.rs::speak_en · morse_audio.rs::play_morse · localStorage 不写入',
    availability: '本地交互 · 编译期静态表 + 浏览器语音 / Web Audio；计数只在内存，刷新清零',
    empty: '计数从 0 起、没有加载态；呼号由交互生成，未核对时槽位显示问号；语音合成 / Web Audio 失败只留文字回执',
    items: ['随机呼号（B + 字母 + 分区数字 + 2–3 位后缀）', '字母解释法 / 摩尔斯两种音源', 'WPM 5–40（默认 15，仅 CW 生效）', '输入抄写与判定式核对', '已练 / 正确 / 连对三个内存计数', '26 字母 + 10 数字速查'],
    note: '不写 URL、不读 storage、不发请求；呼号每次下一题随机，设计板固定样本 BG1ABC。核对后展开拼读串 / 点划带是教学反馈提案，产品当前只显示「正确 / 答案是」。页尾未登记自测（topic_quiz::TOPIC_TOPS）与相关主题（related::RELATED），均为 0 块；无 ProvenanceNote。产品签名 PageSignature::Index，板签名按此覆盖。',
  },
  '/voice-qso': {
    source: 'voice_qso 剧本 · MediaRecorder 本机录音 · station-info',
    availability: '本地交互 · 权限与录音待用户触发',
    empty: '尚未录音 / 尚未自评',
    items: ['剧本', '本机录音', '七项自评', '权限错误态'],
    note: '录音只在本机回放，不上传、不识别；不预置评分。',
  },
  '/countdown': {
    source: 'countdowns（localStorage · CountdownList / CountdownEvent）· 浏览器 Notification',
    availability: '本地条目 · 默认可为空',
    empty: '暂无倒计时条目',
    items: ['本地条目（标题 / 目标时间）', '剩余时间（N 天 HH:MM:SS / HH:MM:SS / 已到期）', '新增与删除', '到期通知（每条一次）'],
    note: '倒计时来自用户录入与站内「加入提醒」，不预置日期或剩余时间；设计板不写本地存储。',
  },
  '/notifications': {
    source: '浏览器 Notification · dx-alerts · sat-watch · countdowns · push-subscription · /api/push/*',
    availability: '本地设置 · 权限 / 推送需浏览器与后端',
    empty: '权限未授予 / 未订阅时保持各自状态，不预置在线状态',
    items: ['浏览器通知权限', '倒计时条数', 'DX 热点开关与关注呼号', '卫星过境开关', '后台推送订阅与退订'],
    note: '权限来自浏览器 Notification.permission；DX / 卫星开关与倒计时条数来自本机存储；推送状态是本机订阅记录，不校验服务端在线；订阅 / 退订走 /api/push/*，公钥优先 /api/push/vapid-public-key、回退 /push-config.json。页面没有通知历史、已读状态或标记已读；设计板不写存储、不发请求。',
  },
  '/print': {
    source: 'public/questions/{A,B,C}.json · data::load_bank · mistake-book（错题集）· bookmarks（收藏集）· study::load_book · store::load_bookmarks',
    availability: '本地题库 + 本机集合 · 可为空；题库 JSON 按需加载',
    empty: '错题集 / 收藏集为空 →「{来源}为空，先去练习积累一些题目吧。」；加载中显示 Loading',
    items: ['内容来源（错题集 / 收藏集）', '题库筛选（全部 / A / B / C）', '答案位置（末尾 / 随题 / 不显示）', '附解析（不显示答案时禁用）', 'A4 卷面（题卡 / 附图 / 选项 / 答案 / 解析）', '参考答案附页', '打印 / 存为 PDF'],
    note: '只读题库与本地集合；不写 URL、不写业务存储、不发额外的业务请求（题库 JSON 由 data::load_bank 按需读取并缓存）。错题集按最近答错时间排序，收藏集按题号排序；题目尽量换成题库最新版本，缺稳定 ID 时保留本地快照。打印调用 window.print()；@page A4、页边距 14 × 12 mm；答案附页 break-before: page；题卡与解析 break-inside: avoid。页尾自测 / 相关主题 / 溯源均未登记，块不出现。',
  },
  '/daily-challenge': {
    source: 'public/questions/*.json · data::load_bank · localStorage daily-challenge',
    availability: '本地题库 · 本机成绩',
    empty: '今日尚未挑战 / 无成绩时保持 —',
    items: ['今日 10 题', '答题进度', '今日成绩', '连续与最长挑战'],
    note: '成绩保留 90 天，但页面只展示今日与连击；不把历史列表画进本页。',
  },
  '/listen': {
    source: 'public/questions/{A,B,C}.json · data::load_bank · print_sheet::load_items（错题集 / 收藏集）· listen-settings（本机 / 账号同步）',
    availability: '本地题库 + 浏览器语音合成 · 离线可用',
    empty: '题源为空 → 「这里还没有题目。」；浏览器不支持语音合成 → 告警并禁用播放',
    items: ['题源（A/B/C/错题/收藏）', '播放进度与阶段', '语速 / 思考时间 / 随机 / 解析', '各题源播放位置'],
    note: '只读题库 / 本地集合与设置；不写作答 / 统计 / 错题本；语音合成由浏览器提供，不支持时禁用播放。',
  },
  '/flashcards': {
    source: 'public/questions/{A,B,C}.json · data::load_bank · 本机会话态（已过 / 会 / 不会 / 跳过）',
    availability: '本地题库 · 会话不落盘',
    empty: '题库为空 → 没有可用题目；加载中 → 骨架；刷新后重新洗牌',
    items: ['题面', '答案与解析', '自评两态与跳过', '本轮计数与结算'],
    note: '本页不写 URL、不保存本轮进度；「会 / 不会」写入 study-stats / question-stats / study-daily 与错题本，跳过只计本轮、不写存储。',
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
  '/callsign': {
    source: 'ham_web_core::callsign::{parse_callsign, CALLSIGN_STRUCTURE, STATION_TYPES, CALL_AREA_TABLE, SLASH_SUFFIXES, CALLSIGN_RULES, CALLSIGN_TIPS} · dxcc · award_progress::CONTINENTS · most_wanted::wanted_prefix · callsign_insight::insight · dx_facts::facts · antenna_coverage · nec::solve_with_lines · nec_designs::DesignBook · logbook · logbook::StationInfo · GET /api/callsign · GET /api/solar · related::RELATED · 内嵌 ZoneMap',
    availability: '编译期静态数据 + 本机日志 / 台站派生 · 本地可得；在线资料与 NEC 求解按需',
    empty: '未输入不显示解析；未识别显示「未识别」；缺本机网格时方位 / 距离留空；日志为空 / 无 NEC 设计各给固定句；在线失败只提示结果区；题库未登记，自测整块不出现',
    items: ['12 项本地解析（国家 / DXCC / 大洲 / CQ·ITU / 类别 / 分区 / 后缀 / 斜杠 / 稀有度 / 日志 / 方位距离）', '5 项 DX 判读（方位距离 / 可靠度 / 晨昏圈 / 日志 / NEC 增益）', '4 张参考表 26 行（结构 5 / 类别 4 / 分区 10 / 斜杠 7）', '6 条呼号规则', '5 条用法', '在线资料 5 字段（按非空过滤）', 'CQ / ITU 分区地图与当前实体高亮', '相关主题 4 条（外壳）', '自测 0 题（/callsign 不在 TOPIC_TOPS）'],
    note: '不新增 URL 参数 / 存储写入 / 请求；12 项解析、26 行表、6 条规则、5 条用法逐字照录 core，中文经知识库词典翻译。结构示例、10 格分区、斜杠 chips、解剖条与页头计数是呈现派生，原文整句仍在各表里。在线资料来自 /api/callsign（Callook / HamQTH），失败只影响该块；可靠度读 /api/solar，NEC 增益用已保存设计现场求解。页尾自测未登记（0 题）、相关主题 4 条由路由外壳追加，不属于本页数据契约。',
  },
  '/eqsl': {
    source: 'ham_web_core::eqsl::{EQSL_SERVICES, LOTW_UPLOAD_STEPS, EQSL_NOTES, LOTW_UPLOAD_NOTES, lotw_station_fields} · ham_web_core::dxcc · logbook::StationInfo / export_adif · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '编译期静态数据 + 本机台站派生 · 本地可得；台站未填全时只给空态与入口',
    empty: '台站呼号 / 网格缺失或前缀查不出实体时，DXCC / CQ / ITU 留空，不猜值；本页无加载 / 错误态；题库无候选时自测整块不出现',
    items: ['4 家确认服务', '6 步 LoTW 上传流程', '5 项 TQSL Station Location 字段', '5 条 LoTW 边界 + 3 条说明要点', '页尾自测 3 题（外壳）', '相关主题 3 条（外壳）'],
    note: '服务、流程与说明逐字照录 core；Station Location 由本机台站档案 + DXCC 表算出并与导出 ADIF 的 MY_* 对齐。本站不代签、不碰私钥、不上传；页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/organizations': {
    source: 'ham_web_core::organizations::{ORGS（6 条 × 3 字段：缩写 / 全称 / 职责）, ZONES（3 条 × 2 字段：术语 / 说明）} · data/knowledge-i18n/{en,es}/organizations.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '两组常量恒非空（organizations_data_populated 断言：ORGS ≥ 5 / ZONES 非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['6 条组织（缩写 / 全称 / 职责）', '2 组归级（国际组织 / 国家协会 · 呈现派生）', '每行 2–3 个关键词（呈现派生）', '3 条分区概念（术语 / 说明）', '40 / 90 一区一格计数（呈现派生）', '中国条 CQ 23·24 / ITU 42–44 读数（原文摘录）', '自测 3 题（外壳 · 可为空）', '相关主题 4 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；6 条组织与 3 条分区逐字照录 core，中文经知识库词典翻译（18 组键）。两组归级、编号、关键词、40 / 90 方格、经纬网与中国条读数是呈现派生，原文整句仍在各行里；方格只表达数量，不代表分区位置、面积或顺序；经纬网不画国界。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/sdr-map': {
    source: 'ham_web_core::sdr_map::{SDR_SITES（2 条 × 8 字段）, SDR_DIRECTORIES（6 条 × 4 字段）, SDR_MAP_TIPS（5 条）} · pages/map::{MapView, project, world_data} · data/i18n/{zh,en,es}/tools.json · data/knowledge-i18n/{en,es}/sdr_map.json（22 键）· topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态站点 + 本机地图交互 · 本地可得；无在线状态 / 频谱读数',
    empty: '站点 / 目录 / 提示恒非空（sdr_map_data_populated 断言站点非空、目录 ≥4、提示非空；当前 2 / 6 / 5）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['公开接收站 2 条 × 8 字段（名称 / 类型 / 位置 / 纬度 / 经度 / 覆盖 / 地址 / 说明）', '接收机目录 6 条 × 4 字段（名称 / 类型 / 地址 / 说明），按 kind 分 3 组', '使用提示 5 条', '地图 1 张（等距圆柱 720×360 · 拖动 / 滚轮 / 双指 / 双击复位 / 悬停读经纬）', '定位 2 个（视图居中到站）', '外链 8 条（2 站 + 6 目录，全部新标签）', '页尾自测 3 题（外壳 · 可为空）', '相关主题 3 条（外壳）'],
    note: '站点、目录与提示逐字照录 core，中文经知识库词典翻译（22 键）。编号 S1–S2 / D1–D6、坐标读数、0–30 MHz 覆盖条、目录分组、图例与波段铭牌是呈现派生，原文整句仍在各条里。地图底图与灰线页同源，只标 2 个长期公开站；不画在线状态、信号强度、实时频谱或第三个站点。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/contest-calendar': {
    source: 'ham_web_core::contest_calendar::{CONTEST_CALENDAR（18 站 × 7 字段 + contest_id）, next_start} · countdowns · data/i18n/{zh,en,es}/contest.json',
    availability: '静态赛历 + 本地提醒 · 本地可得；页尾无外壳块',
    empty: '18 站恒非空；无本地提醒时只显示赛历；本页无加载 / 错误 / 空态；题库与相关主题均未登记',
    items: ['18 站 × 7 字段 + contest_id', '14 站有录入模板', '18 个加入提醒', '2 条参赛小贴士', '页尾 0 块（自测 / 相关 / 溯源）'],
    note: '不写 URL / 不发请求；只有「加入提醒」写本地 countdowns（标题「竞赛：名称」，目标为下一届开始日 UTC 零点），并弹成功 Toast。设计板的月份矩阵、年份分组、跨年断点、下一站旗、模式色与「仅赛历」是呈现派生，18 条名称 / 模式 / 月日 / 持续 / 交换 / 简介不改写。',
  },
  '/grayline': {
    source: '当前时间 · 太阳直射点 / 晨昏圈几何纯计算',
    availability: '纯计算 · 无业务读数',
    empty: '不展示空间读数 / 历史趋势',
    items: ['时间输入', '晨昏圈几何', '地图底图'],
    note: '灰线由时间现算，不是采集数据或实时榜单。',
  },
  '/sdr-waterfall': {
    source: 'getUserMedia / AudioContext · ham_web_core::spectrum / noise_floor / mode_audio · noise-floor-samples',
    availability: '待输入信号 · 只做相对比较',
    empty: '未开始 → NO SIGNAL；未记录 → 空态句；无结果 → 仅上传区',
    items: ['麦克风实时频谱 / 瀑布', '显示增益与录音', '噪声本底记录', 'WAV 离线分析'],
    note: '产品明确不给 dBm 绝对读数；设计板的屏幕、底噪与结果图都标「示意 · 非业务读数」，不写绝对频率。',
  },
  '/battle': {
    source: '题库 · rpg-stars · rpg-bestiary · ExplanationIndex',
    availability: '本地数据 · 首次进入可为空',
    empty: '暂无闯关记录',
    items: ['题卡', '关卡状态', '图鉴条目', '解析'],
    note: '战斗读数来自题库与本地存档，不预置分数或进度。',
  },
  '/backup': {
    source: 'crates/app/src/pages/backup/*（backup_page / backup_tool / account_panel / remote_sync_panel / auto_sync_switch / sync_runner / sync_status_line）· util::storage::usage + QUOTA_UNITS · util::BackupModules · account_sync · remote_sync · sync_io · auto_sync · GET/POST /api/account/* · localStorage 全部 key（含 remote-sync / account-sync-state）',
    availability: '本地数据 · 无需联网；在线账号与自定义远端为可选，失败时各自降级',
    empty: '无本地数据 → 0 / 5.0 M · 0.0%；未登录 → 登录表单；服务器没有账号服务 → 不可用 + 重试；云端无备份 → 「云端还没有备份。」；远端无数据 → 「远端还没有数据」；远端未配置 → 三个动作禁用，字段下给格式原因',
    items: ['本地容量（used / 5,242,880 字符 / 百分比 / 前 10 组）', '4 个导出模块（通联 / QSL 影像 / 通联录音 / 其他）', '导出 / 导入 / 合并导入', '在线账号四态（检查中 / 不可用 / 未登录 / 已登录）', '云端摘要 size + updated_at', '自动同步开关（两条通道互斥）', '同步范围「不含 QSL 影像」', '9 个同步状态', '自定义远端 5 字段（获取 / 写入 URL · 两组请求头 · 方法）', '覆盖 / 合并 / 上传', '改口令 / 注销对话框'],
    note: '本页读 localStorage 与 /api/account/*，写 localStorage、本机配置与远端；不写 URL、不读日志内容。两条通道共用同一个自动同步状态机，一次只跑一条；/backup 未登记自测与相关主题，也未挂 ProvenanceNote。设计板的容量 / 云端摘要 / 账号名是结构示意，不写本机、不发请求。产品页未改。',
  },
  '/nec': {
    source: 'ham_web_core::nec / nec_templates / nec_designs · 本机设计存档',
    availability: '浏览器本地矩量法计算 · 离线可用；存档为空时无对比',
    empty: '无解时结果区保持空态；存档为空时不展示对比读数',
    items: ['几何与负载', '求解读数', '方位 / 仰角 / 三维方向图', '扫频与 NVIS', '设计存档'],
    note: '读数只来自同一次 NecResult；设计板中的数值是示意样本，不预置求解结果。',
  },
  '/smith': {
    source: 'crates/app/src/pages/smith/{mod,chart}.rs · ham_web_core::smith::{gamma, swr_and_return_loss, l_match, series_element, shunt_element, network_swr, matched_bandwidth} · data/i18n/{zh,en,es}/{tools,common}.json',
    availability: '浏览器本地计算 · 离线可用；无网络请求',
    empty: '无加载 / 错误 / 空态；负载近似短路时自动 L 型无解，中心频率未达标时带宽块显示固定文案',
    items: [
      '负载阻抗（R 对数滑杆 / X 滑杆 / 圆图拖动）',
      '负载读数（Z / Γ / SWR / 回波损耗）',
      '匹配拓扑（先串后并 / 先并后串）',
      '元件（串联电抗 / 并联电纳 + 频率换算）',
      '自动 L 型（两组解，取第一组）与清零',
      '匹配结果（Z / SWR / 回波损耗 / 已匹配或仍需调整）',
      '匹配带宽（SWR ≤ 2.0 连续区间 · lo / hi / 跨度 / 相对带宽）',
      '相关工具 4 条（页面内）',
      '页尾自测 0 / 相关主题 0（未登记）',
    ],
    note: '不写 URL / 不落盘 / 不发请求；所有读数由 core::smith 在浏览器现算，设计板数值是交互样本。圆图、轨迹、等驻波圆、带宽窗与拓扑示意是呈现派生；频率输入只用于元件换算，带宽按元件频率特性计算、负载按与频率无关处理（页面原文已注明偏乐观）。页尾自测 / 相关主题未登记，块不出现；core::search 只有 registry 页面入口，正文未收录。',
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
  '/muf': {
    source: 'ham_web_core::voacap::{heatmap, hop_geometry, predict_at} · muf::{MUF_CONCEPTS, BAND_CHOICE, ssn_from_sfi} · GET /api/solar（可选）· GET /api/voacap（按需）· topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '本地逐时计算 · 实时太阳活动可选 · 点对点需后端',
    empty: '网格不足 / 非法时不画矩阵；该时刻无可用波段给原文；太阳数据取不到按手动 SSN；接口失败只在结果区提示',
    items: ['10 波段 × 24 时刻可靠度', '4 项矩阵参数', '实时太阳活动（可选）', '点对点预测（按需）', '4 概念 + 4 条建议', '页尾自测 / 相关主题'],
    note: '矩阵在浏览器本地逐时计算，不请求后端；只有 /api/solar 与按需 /api/voacap 是网络路径。空网格不硬算，不补 0 或示例读数；页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/winlink': {
    source: 'ham_web_core::winlink::{WINLINK_CONCEPTS（6 条 × 2）, WINLINK_MODES（6 条 × 3）, WINLINK_TIPS（4 条）} · data/knowledge-i18n/{en,es}/winlink.json · registry::MODULES',
    availability: '编译期静态数据 · 本地可得；页尾无自测与相关主题',
    empty: '三组常量恒非空（winlink_data_populated 断言：概念 ≥ 3 / 调制 ≥ 3 / 要点非空）；本页无加载 / 错误 / 空态',
    items: ['6 条核心概念（名称 + 说明）', '6 条调制方式 × 3 字段（方式 / 类型 / 说明）', '4 条应急要点', '分发单与链路条（呈现派生）', '介质条与调制摘词（呈现派生）', '自测 0 题（本路由不在 TOPIC_TOPS）', '相关主题 0 条（本路由不在 RELATED）'],
    note: '不写 URL / 不落盘 / 不发请求；6 条概念、6 条调制（每行 3 字段）与 4 条要点逐字照录 core，中文经知识库词典翻译（页面 25 个译键，8 个专名不译）。分发单、链路条、介质条、调制摘词、ARQ / FEC 示意图与字段标签是呈现派生，原文整句仍在各卡与各行里；介质未写明的条目留空不补。页尾自测 / 相关主题未登记，实际不出现；/winlink 的知识条目未进 core::search（只有 registry 页面入口可搜）。WINLINK_FREQ_NOTES 4 条存在于 core，本页不渲染，本次不扩页。',
  },
  '/repeater-build': {
    source: 'ham_web_core::repeater_build::{REPEATER_BUILD（5 条 × 2）, REPEATER_MAINT（4 条）} · data/knowledge-i18n/{en,es}/repeater_build.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（repeater_build_data_populated 断言：建设 ≥ 5 / 维护非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['5 个建设要素（术语 + 说明）', '4 条维护要点', '台站剖面与 B1–B5（呈现派生）', '分组与摘词（呈现派生）', '铭牌两枚原文数值（呈现派生）', '自测 3 题（外壳 · 可为空）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；5 条建设要素与 4 条维护要点逐字照录 core，中文经知识库词典翻译（14 个译键）。剖面、B1–B5、台站 / 射频 / 供电 / 频差分组、摘词、维护小图与铭牌读数是呈现派生，原文整句仍在各条里；80 dB 与 ±5 MHz 只是原文的门槛与示例，不是本台实测。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/logging-software': {
    source: 'ham_web_core::logging_software::{LOGGING_SOFTWARE（4 条 × 3 字段）, SOFTWARE_NOTES（3 条）} · data/knowledge-i18n/{en,es}/logging_software.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（logging_software_populated 断言：软件 ≥ 3 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['4 款软件（名称 / 类型 / 说明）', '3 条使用要点', '4 个槽位与备注摘词（呈现派生）', '5 个接口词索引（呈现派生）', '自测 3 题（外壳 · 可为空）', '相关主题 4 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；4 款软件（12 段原文）与 3 条要点逐字照录 core，中文经知识库词典翻译（10 个译键，5 个专名不译）。槽号、类型英文标签、备注摘词、接口词索引与 4 项读数都是呈现派生；接口词索引只标原文出现位置，不是兼容性矩阵。页面不排名、不评分、不下载、不连接软件。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/open-source': {
    source: 'ham_web_core::open_source::{OSS_CATEGORIES（6 类）, OSS_PROJECTS（24 条 × 4 字段）, DIY_GUIDES（12 条 × 3 字段）} · data/knowledge-i18n/{en,es}/open_source.json · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；本路由不追加页尾自测',
    empty: '常量恒非空（open_source 单测：项目 ≥ 15 / 六类全覆盖 / 教程 ≥ 8）；本页无加载 / 错误 / 空态；/open-source 不在 topic_quiz::TOPIC_TOPS，自测块不出现',
    items: ['24 个项目（名称 / 分类 / 说明 / url）', '6 类用途（原序）', '12 条教程（路由 / 名称 / 说明）', '目录索引与 EXT / SITE 比例条（呈现派生）', '项目编号 P01–P24 与来源域名（呈现派生）', '工位编号 D01–D12 与站内路由（呈现派生）', '自测 0 题（未登记）', '相关主题 4 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求 / 不代理外链；24 个项目与 6 个分类、12 条教程逐字照录 core，中文经知识库词典翻译（54 个译键，24 个项目名不译）。层号、项目编号、来源域名、工位编号、EXT / SITE 标签、目录柱长与 4 项读数都是呈现派生；域名只复述链接落点，不代表项目质量或活跃度。页尾自测未登记、相关主题由路由外壳追加，均不属于本页数据契约。',
  },
  '/diy-projects': {
    source: 'ham_web_core::diy_projects::{DIY_PROJECTS（6 条 × 11 字段：名称 / 难度 / 成本 / 工时 / 波段 / 仪表 / BOM 24 行 / 资料 6 条 / 测试 12 条 / 常见问题 17 条 / 要点）, DIY_STEPS（5 步 × 2）, DIY_SAFETY（4 条）, COST_CHECKED_ON} · localStorage diy-progress · data/knowledge-i18n/{en,es}/diy_projects.json · core::search',
    availability: '编译期静态数据 + 本机进度 · 本地可得；进度默认为空；本路由不追加页尾自测与相关主题',
    empty: '常量恒非空（diy_projects 单测：6 张卡 / 项目名唯一 / 五组字段非空 / 每个筛选值都有项目）；筛选可产生 0 结果；本机进度默认为空；/diy-projects 不在 topic_quiz::TOPIC_TOPS 且 related::RELATED 未登记，页尾两块都不出现',
    items: ['6 张工单（名称 / 难度 / 成本 / 工时 / 波段 / 仪表 / 要点）', '24 行 BOM（材料 / 用量或说明）', '6 条资料（名称 / 站内路径或 https）', '12 道验收（2 道 / 工单）', '17 个常见问题', '5 步通用流程（步骤 / 说明）', '4 条安全提醒', '4 轴筛选（难度 / 成本 / 波段 / 仪表）', '本机进度（完成 + BOM 已采购，localStorage）', '自测 0 题 / 相关 0 条 / 无溯源'],
    note: '不写 URL / 不发请求 / 不代理外链；6 个项目的 11 个字段、24 行 BOM、6 条资料、12 道验收、17 个常见问题、5 步流程与 4 条安全逐字照录 core，中文经知识库词典翻译（108 个唯一串）。工位号、筛选计数、进度格、COMPLETE 旗与安全短键是呈现派生；成本只给档位，BOM 是典型配置，不指定型号。进度只写 localStorage `diy-progress`，零勾选时删除 key。页尾自测与相关主题未登记，不属于本页数据契约。',
  },
  '/safety': {
    source: 'ham_web_core::safety::{SAR_CONCEPTS（5 条 × 2）, EXPOSURE_LIMITS（4 条 × 2）, SAFETY_DISTANCE（3 条 × 2）, SAFETY_TIPS（8 条）, ANTENNA_SAFETY（4 条）} · data/knowledge-i18n/{en,es}/safety.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（safety_data_populated 断言：五组均非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['5 条基础概念（术语 + 说明）', '4 条曝露限值（限值 + 说明）', '3 档安全距离（设备 + 做法）', '8 条安全操作要点', '4 条天线架设安全', '曝露分区图与限值标尺（呈现派生）', '自测 3 题（外壳 · 可为空）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；5 条概念、4 条限值、3 档距离、8 条操作与 4 条架设逐字照录 core，中文经知识库词典翻译（36 个译键）。场区图、H/M/B 图例、SAR 标尺、平均时间条、5× / 约 7× / 25× 对照与摘词是呈现派生，原文整句仍在各卡里；SAR 三条按全身 → 局部重排，只改阅读顺序。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/grounding': {
    source: 'ham_web_core::grounding::{GROUND_TYPES（5 条 × 2）, GROUNDING_PRACTICE（4 条 × 2）, SURGE_DEVICES（3 条 × 2）, GROUNDING_TIPS（5 条）} · data/knowledge-i18n/{en,es}/grounding.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（grounding_data_populated 断言：类型 ≥ 4 / 做法 ≥ 4 / 器件 ≥ 3 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['5 类接地（术语 + 说明）', '4 种接地做法（名称 + 说明）', '3 种防雷器件（名称 + 说明）', '5 条防雷操作要点', '接地网总图与 1–7 图例（呈现派生）', '接地棒 7 项规格读数（原文摘出）', '两条拓扑原则对照（摘词）', '进户保护链 3 条路径（呈现派生）', '自测 3 题（外壳 · 可为空）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；5 类接地、4 种做法、3 种器件与 5 条要点逐字照录 core，中文经知识库词典翻译（29 个译键）。三层分组、T1–T5 / P1–P4 / D1–D3 / S1–S5、接地棒规格读数、拓扑对照、进户链、总图与摘词是呈现派生，原文整句仍在各卡里；规格读数只复述 P1 原句给出的数字，不换算、不新增。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；ground_wave 的 9 种地网类型与 nec 的土壤参数属于 /tools 与 /nec，本页不引入。',
  },
  '/beginner': {
    source: 'ham_web_core::beginner::{BEGINNER_STEPS（6 条 × 2）, RIG_TYPES（4 条 × 3）, FIRST_QSO_TIPS（4 条）} · data/knowledge-i18n/{en,es}/beginner.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（beginner_data_populated 断言：BEGINNER_STEPS ≥ 5 / RIG_TYPES ≥ 3 / FIRST_QSO_TIPS 非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['6 步路线图（标题 + 说明）', '4 类机型（类型 / 频段 / 说明）', '4 条首次通联要点', '阶段码与准备 / 上线 / 留痕分组（呈现派生）', '机型剪影与频段覆盖条（呈现派生）', 'TX / RX 通话序列与 59 / 599、73 摘词（呈现派生）', '自测 3 题（外壳 · 法规 · 可为空）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；6 步 × 2、4 类 × 3 与 4 条要点逐字照录 core，中文经知识库词典翻译（24 组键）。阶段码、准备 / 上线 / 留痕分组、机型剪影、频段覆盖条、TX / RX 标签与摘词是呈现派生，原文整句仍在各条里；原文没有写功率的机型不补功率。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/noise': {
    source: 'ham_web_core::noise::{NOISE_CONCEPTS（6 条 × 2）, NOISE_TYPES（5 行 × 3）, NOISE_TIPS（6 条）} · data/knowledge-i18n/{en,es}/noise.json',
    availability: '编译期静态数据 · 本地可得；本路由不追加页尾自测与相关主题',
    empty: '常量恒非空（noise_data_populated 断言：概念 ≥ 4 / 类型非空 / 要点非空）；本页无加载 / 错误 / 空态',
    items: ['6 条核心概念（术语 / 说明）', '5 行噪声类型（类型 / 来源 / 影响）', '6 条降噪要点', 'S 表刻度与两档 S9 参考（原文摘出）', '城市 / 乡村 S 值（原文摘出）', '来源域与作用范围（呈现派生）', '降噪路径（呈现派生）', '页尾自测 0 题 / 相关主题 0 条（未登记）'],
    note: '不写 URL / 不落盘 / 不发请求；6 条概念、5 行类型与 6 条要点逐字照录 core，中文经知识库词典翻译（33 段 / 31 键，QRN 与 QRM 为专名）。S 表刻度、城市 / 乡村 S 值、A/B/C 分组、来源域、作用范围与降噪路径只复述原文，不新增实测底噪、频段边界或干扰源判定。本路由不在 topic_quiz::TOPIC_TOPS / related::RELATED，页尾不追加外壳块；core::search 也未登记本页内容条目。',
  },
  '/remote': {
    source: 'ham_web_core::remote::{REMOTE_CONCEPTS（3 条 × 2）, REMOTE_TIPS（4 条）} · data/knowledge-i18n/{en,es}/remote.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（remote_data_populated 断言两组均非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['3 条核心概念（名称 / 说明）', '4 条搭建要点', '3 个方案名 + 「等」（原文摘录）', '链路铭牌与 CAT / 音频流两条车道（呈现派生）', 'C1–C3 角色与摘词（呈现派生）', 'S1–S4 看点与摘词（呈现派生）', '自测 3 题（外壳 · 设备 · 可为空）', '相关主题 4 条（外壳）', '站内搜索 7 条（3 概念 + 4 要点）'],
    note: '不写 URL / 不落盘 / 不发请求；3 条概念与 4 条要点逐字照录 core，中文经知识库词典翻译（10 键）。C1–C3 角色、方案拆行、CAT / 音频流双车道、S1–S4 看点、摘词与链路铭牌是呈现派生，原文整句仍在各条里；core 没有站点 URL、设备价格、部署难度或实时链路状态，板上不画「连接」按钮与在线读数。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/swl': {
    source: 'ham_web_core::swl::{SWL_TARGETS（6 行 × 3）, SWL_BANDS（9 行 × 2）, SWL_TIPS（5 条）} · data/knowledge-i18n/{en,es}/swl.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（swl_data_populated 断言：SWL_TARGETS ≥ 5 / SWL_BANDS ≥ 8 / SWL_TIPS 非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['6 类监听目标（名称 / 类别 / 说明）', '9 个广播米波段（米波段 / 频率范围）', '5 条入门要点', 'A/B/C 接收方式分组（呈现派生）', '低 / 中 / 高段与 B1–B9（呈现派生）', '米波段鼓与昼夜读法（呈现派生）', '自测 3 题（外壳 · 操作 · 可为空）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；6 行 × 3、9 行 × 2 与 5 条要点逐字照录 core，中文经知识库词典翻译（20 键；NAVTEX / WEFAX / VOLMET 与米波段名、范围不进词典）。A/B/C 分组、T1–T6、B1–B9、低 / 中 / 高段、开机四步、摘词与米波段鼓是呈现派生，原文整句仍在各条里；不新增台站、频率、时间表、功率或可收性判断。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/rfi': {
    source: 'ham_web_core::rfi::{RFI_SOURCES（6 条 × 2）, RFI_SOLUTIONS（8 条 × 2）, RFI_TIPS（6 条）} · data/knowledge-i18n/{en,es}/rfi.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测读本地题库',
    empty: '常量恒非空（rfi_data_populated 断言：干扰源 ≥ 5 / 手段 ≥ 5 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现',
    items: ['6 个干扰对象（名称 + 说明）', '8 条抑制手段（名称 + 说明）', '6 条现场要点', '3 / 2 / 1 方向读数（呈现派生）', '4 受扰端 + 2 噪声源分组（呈现派生）', '1 判断门 + 4 站 7 件（呈现派生）', '31 / 43 / 61 三组磁材（原文摘出）', '自测 3 题（外壳 · 可为空）', '相关主题 3 条（外壳）'],
    note: '不写 URL / 不落盘 / 不发请求；6 条干扰源 × 2、8 条手段 × 2 与 6 条要点逐字照录 core，中文经知识库词典翻译（34 个渲染键 / 54 键）。方向标签、4 + 2 分组、四站站位、磁材条与摘词是呈现派生，原文整句仍在各卡里；音响原句没有方向词，保持「未写明」。FERRITE_MIXES 与 EMC_REGULATIONS 未被产品页渲染，本板不引入。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。',
  },
  '/spectrum-admin': {
    source: 'ham_web_core::spectrum_admin::{MONITORING_STEPS（8 条 × 2）, RR_STRUCTURE（5 条 × 2）, SHARING_RULES（5 条 × 2）, ASSIGNMENT_FLOW（5 条 × 2）} · data/knowledge-i18n/{en,es}/spectrum_admin.json · radio_law（条号校验）· related::RELATED · provenance::PROVENANCES · core::search',
    availability: '编译期静态数据 · 本地可得；页尾自测未登记（0 题），相关主题 4 条与溯源 2 行由外壳 / 页面追加',
    empty: '常量恒非空（all_sections_are_populated 断言：查处 8 条 / 其余三组非空；every_article_citation_points_to_a_real_article 校验条号）；本页无加载 / 错误 / 空态；自测整块不出现是未登记，不是题库不足',
    items: [
      '8 条查处流程（标题 / 说明）',
      '5 条 ITU 条款结构（含 1 条读法）',
      '5 条共用细则（1 条地位 + 4 个对象）',
      '5 步许可与指配（业余 2 · 其它 2 · 指配 1）',
      '条款索引：国内 12 条 · 14 处；ITU 3 条 + 附录（原文摘出）',
      'A/B/C 三阶段与双通道（呈现派生）',
      '相关主题 4 条（外壳）',
      '溯源 2 行：regulations / rr，均 2026-10',
      '自测 0 题（未登记）',
      '站内搜索 9 条（页面入口 1 + 查处步骤 8）',
    ],
    note: '不写 URL / 不落盘 / 不发请求；8 + 5 + 5 + 5 条标题与说明逐字照录 core，46 段全部有 en / es（文件 48 键，另 2 个是单测字符串）。A/B/C 三阶段、01–08 / S1–S5 / A1–A25 / AP 编号、条号 chip、频段与期限摘词、双通道与页头条款索引是呈现派生，原文整句仍在各条里；原文 2 处 **…** 是 core 的 Markdown 强调标记，产品页目前原样显示星号，板内按强调渲染并在 data-raw 保留原串。本路由不在 topic_quiz::TOPIC_TOPS（自测不出现），在 related::RELATED 登记 4 条，ProvenanceNote 挂 regulations 与 rr 两域；core::search 只收录页面入口与 8 条查处步骤，RR / 共用 / 申请未收录。',
  },
  '/learning-path': {
    source: 'ham_web_core::learning_path::{LEARNING_PATH（5 条 × 2 字段：标题 / 说明）, LEARNING_LEVELS（3 条 × 3 字段：级别 / 重点 / 对应页面）, TOPIC_GRAPH（15 节点：route / name / codes / prerequisites）, LEARNING_TIPS（3 条）, suggested_reviews} · data/knowledge-i18n/{en,es}/learning_path.json · 本地错题本（study::load_book）· registry::MODULES',
    availability: '编译期静态数据 + 本地错题本 · 本地可得；错题回推可为空',
    empty: '阶段 / 级别 / 专题 / 建议都是编译期常量，core 单测钉住图无环、前置可达与回推顺序；本页无加载 / 错误态；错题本为空或错题码未命中专题时，回推块显示空态与「练全部题目」',
    items: ['5 个学习阶段（标题 / 说明）', '3 个级别（级别 / 重点 / 对应页面）', '15 个专题（route / name / prerequisites）', '16 条前置关系（呈现计数）', 'L0–L3 依赖分层（呈现派生）', '3 条备考建议', '错题回推两态（本地 · 可为空）', '自测 0 题 / 相关主题 0 条（未登记）'],
    note: '不写 URL / 不落盘 / 不发请求；5 个阶段、3 个级别、15 个专题与 3 条建议逐字照录 core，中文经知识库词典翻译。站点编号、门徽、层号、前置名、页面名分片与两态并置是呈现派生，原文整句仍在各条里。错题回推只读本地错题本并按 suggested_reviews 的传递闭包排序；空态也覆盖「有错题但未命中专题码」。本路由不在 topic_quiz::TOPIC_TOPS / related::RELATED，页尾不追加外壳块；core::search 只登记 registry 页面入口，没有正文条目。',
  },
  '/learning-resources': {
    source: 'ham_web_core::learning_resources::{VIDEO_RESOURCES（3 条 × 3 字段：平台 / 内容 / 建议）, DOC_RESOURCES（4 条 × 3 字段：文档 / 内容 / 用途）, LEARNING_RESOURCES_TIPS（3 条）} · data/knowledge-i18n/{en,es}/learning_resources.json · registry::MODULES',
    availability: '编译期静态数据 · 本地可得；本路由不追加页尾自测与相关主题',
    empty: '常量恒非空（learning_resources_populated 断言：3 组都非空）；本页无加载 / 错误 / 空态',
    items: ['3 个视频来源（平台 / 内容 / 建议）', '4 份技术文档（文档 / 内容 / 用途）', '3 条自学建议', '取用顺序三段（呈现派生）', '连续编号 01–10（呈现派生）', '类型图标三种（呈现派生）', '页尾自测 0 题 / 相关主题 0 条（未登记）'],
    note: '不写 URL / 不落盘 / 不发请求；3 个来源 × 3、4 份文档 × 3 与 3 条建议逐字照录 core，中文经知识库词典翻译（24 键）。取用顺序、编号、图标与「内容 / 建议 / 用途」标签是呈现派生，原文整句仍在各条里。外部内容没有 URL 字段，页内不加外链、不下载、不评分；本路由不在 topic_quiz::TOPIC_TOPS / related::RELATED，页尾不追加外壳块；core::search 未登记本页正文条目。',
  },
  '/community': {
    source: 'ham_web_core::community::{COMMUNITY_CATEGORIES（3 类）, COMMUNITY_LINKS（7 条 × 4 字段：名称 / 类别 / 简介 / 主页地址）} · data/knowledge-i18n/{en,es}/community.json（15 键）· related::RELATED · core::search::quads · registry::MODULES',
    availability: '编译期静态数据 · 本地可得；页尾只有相关主题，没有自测块',
    empty: '常量恒非空（community::tests::links_populated_and_categorized 断言：≥ 5 条、每个分类都有链接、URL 以 http 开头）；本页无加载 / 错误 / 空态；本路由未登记 TOPIC_TOPS，自测块不出现（不是题库候选不足）',
    items: ['7 个外链站点（名称 / 类别 / 简介 / 主页地址）', '3 个类别与展示顺序', '7 个域名摘录（呈现派生）', '01–07 连续编号与配线盘短名（呈现派生）', '相关主题 4 条（外壳）', '自测 0 题（本路由不在 TOPIC_TOPS）'],
    note: '不写 URL / 不落盘 / 不发请求；7 条名称、类别、简介与主页地址逐字照录 core，中文经知识库词典翻译（15 键，其中 3 键是测试消息）。域名、编号、短名、频道色与计数是呈现派生，原文整句仍在 02。页尾相关主题由路由外壳追加，不属于本页数据契约；/community 不在 topic_quiz::TOPIC_TOPS，自测块不出现；core::search 为每条外链登记 1 条，另含 registry 路由入口 1 条。',
  },
  '/navtex-decode': {
    source: 'crates/app/src/pages/navtex_decoder/{navtex_decoder_page,navtex_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · public/decode-worker.js + public/navtex-worker/* · data/i18n/{zh,en,es}/{tools,radio}.json',
    availability: '本机文件 + Web Worker · 结果随上传文件可得；音频不上传',
    empty: '未选文件时不预置报文；读取 / 解码失败显示错误；0 条只显示摘要、不补卡',
    items: ['1 个 WAV 拖放口（≤ 8 MiB）', '读取 / 解码 / 取消 / 用时', '报文列表（B1 / B2 / B3B4 + 正文）', '字符 / 修正 / 错误 / accepted', '错误回执（过大 / 读取失败 / Worker / 超时 / 通用 / 无信号）', '页尾 0 块（自测 / 相关主题 / 溯源均未登记）'],
    note: '不写 URL / 不落盘 / 不发请求；上传、读取与解码都在本机，音频不出浏览器。报头拆分、错误率、门限条与 ■ 高亮是设计板呈现派生，Worker 返回的 transmitter / category / serial / text / corrected / errors / chars / accepted 不改写；示例报文是设计板示意样本，不是产品预置数据。',
  },
  '/olivia-decode': {
    source: 'crates/app/src/pages/olivia_decoder/{olivia_decoder_page,olivia_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/olivia/src/lib.rs（SUBMODES / BAUD / BLOCK_SYMBOLS / BLOCK_THRESHOLD）· public/decode-worker.js + public/olivia-worker/* · data/i18n/{zh,en,es}/tools.json',
    availability: '本机文件 + Web Worker · 结果随上传文件可得；音频不上传',
    empty: '未选文件时不预置文本；读取 / 解码失败显示错误；解不出有效块时回 no-signal，不显示空文本',
    items: ['1 个 WAV 拖放口（≤ 8 MiB）', '4 个子模式（32/1000@1500 默认 / 16/500@1000 / 8/250@750 / 4/125@750）', '读取 / 解码 / 取消 / 已用时', 'text（7 位 ASCII 文本，唯一结果字段）', '错误回执（过大 / 超时 / 通用失败 / no-signal / olivia-params）', '页尾 0 块（自测 / 相关主题 / 溯源均未登记）'],
    note: '不写 URL / 不落盘 / 不发请求；上传、读取与解码都在本机，音频不出浏览器。子模式参数取自 crates/olivia 的 SUBMODES，31.25 波特、64 符号 / 块与门限 24 是编译期常量；Worker 只返回 text，音梳 / 块条、字符数 / 行数、文本速率、解码链与失败分类都是设计板呈现派生，不改写结果。示例文件名与示例文本是设计板示意样本，不是产品预置数据。',
  },
  '/rtty-decode': {
    source: 'crates/app/src/pages/rtty_decoder/{rtty_decoder_page,rtty_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/rtty/src/lib.rs（BAUD / SHIFT_HZ / STOP_BITS / LTRS / FIGS）· public/decode-worker.js + public/rtty-worker/* · data/i18n/{zh,en,es}/{tools,common,radio,exam}.json',
    availability: '本机文件 + Web Worker · 结果随上传文件可得；音频不上传',
    empty: '未选文件时不预置文本；读取 / 解码失败显示错误；解不出像样文本时回 no-signal，不显示空结果',
    items: ['1 个数字输入：传号频率（默认 2125 Hz）', '4 项固定协议：45.45 波特 / 170 Hz 频移 / ITA2 5 位 / 1.5 停止位', '1 个 WAV 拖放口（≤ 8 MiB）', '读取 / 解码 / 取消 / 用时', 'text（Worker 原文，保留换行）', '错误回执（传号越界 / 过大 / 超时 / 通用失败 / 未识别信号 / WAV 解析 / 模块故障 / 读取发送 / Worker 未创建）', '页尾 0 块（自测 / 相关主题 / 溯源均未登记）'],
    note: '不写 URL / 不落盘 / 不发请求；上传、读取与解码都在本机，音频不出浏览器。字符帧、双音标尺、五态快照、纸带与回执分组是设计板呈现派生，传号输入与 Worker 返回的 text 不改写；示例文件名、示例文本与 2125 Hz 是设计板示意样本，不是产品预置数据。',
  },
  '/psk-decode': {
    source: 'crates/app/src/pages/psk_decode.rs · crates/core/src/psk31.rs（BAUD / WORK_RATE / SYMBOL_LEN / VARICODE）· crates/wav/src/lib.rs（PCM 8/16/24/32 与 float 32/64；4–384 kHz）· crates/app/src/ui/{file_drop_zone,number_field}.rs · crates/core/src/related.rs · data/i18n/{zh,en,es}/{radio,tools}.json',
    availability: '本机文件 · 主线程解码 · 结果随上传文件可得；音频不上传',
    empty: '未选文件不预置文本；读取失败 / WAV 解析失败 / 空文本都显示错误；不显示空结果',
    items: ['1 个数字输入：载波频率（默认 1000 Hz；min 200 / max 3000 / step 10）', '4 项固定协议：差分 BPSK / 31.25 Bd / Varicode / 8 kHz 内部采样', '1 个 WAV 拖放口（单文件；无显式大小上限）', '主线程解码：无 Worker / 取消 / 超时 / 已用时', 'text（解码器原文，保留换行）', '3 类错误回执（读取失败 / 不是 WAV / 未解出文本）', '页尾：自测 0 / 相关主题 3 / 溯源 0'],
    note: '不写 URL / 不落盘 / 不发请求；上传与解码都在本机，音频不出浏览器。相位星座、Varicode 条、载波范围尺、状态快照、纸带、解码链与回执分组是设计板呈现派生，载波输入与 decode_psk31 返回的 text 不改写。本页不走 Web Worker：没有读取 / 解码子阶段、取消、已用时、超时或模块故障回执；core 里的 decode_psk31_auto 未接线，页面不做自动频偏搜索。示例文件名、示例文本是设计板示意样本；1000 Hz 是页面默认值。',
  },
  '/dominoex-decode': {
    source: 'crates/app/src/pages/dominoex_decoder/{dominoex_decoder_page,dominoex_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/app/src/codec_modes.rs · public/decode-worker.js + public/dominoex-worker/* · data/i18n/{zh,en,es}/tools.json',
    availability: '本机文件 + Web Worker · 结果随上传文件可得；音频不上传',
    empty: '未选文件时不预置文本；读取 / 解码失败显示错误；ID 为空时整行不渲染',
    items: ['1 个 WAV 拖放口（≤ 8 MiB）', '6 个子模式（8 / 16 / 11 / 4 / 22 / 5，默认 8）', '1 个 FEC 复选框（默认关闭）', '读取 / 解码 / 取消 / 用时', 'text（主信道）+ id（二次信道，可选）', '错误回执（过大 / 超时 / 通用失败 / 读取或发送失败 / Worker 创建失败）', '页尾 0 块（自测 / 相关主题 / 溯源均未登记）'],
    note: '不写 URL / 不落盘 / 不发请求；上传、读取与解码都在本机，音频不出浏览器。子模式短写、收信条件卡、五态快照、纸条与 ID 行是设计板呈现派生，DOMINOEX_MODES 的 6 个值与 Worker 返回的 text / id 不改写；示例文件名与示例文本是设计板示意样本，不是产品预置数据。',
  },
  '/mfsk-decode': {
    source: 'crates/app/src/pages/mfsk_decoder/{mfsk_decoder_page,mfsk_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/app/src/codec_modes.rs（MFSK_MODES / MFSK_PICTURE_MODES）· crates/app/src/components/common/{decoded_pictures,decode_tracking_note}.rs · public/decode-worker.js + public/mfsk-worker/* · data/i18n/{zh,en,es}/tools.json',
    availability: '本机文件 + Web Worker · 结果随上传文件可得；音频不上传',
    empty: '未选文件时不预置文本；读取 / 解码失败显示错误；跟踪 / 图片缺失时整块不渲染',
    items: ['1 个 WAV 拖放口（≤ 8 MiB）', '11 个子模式（16 / 8 / 4 / 11 / 22 / 31 / 32 / 64 / 128 / 64L / 128L，默认 16）', '4 个图片模式（16 / 32 / 64 / 128）', '中心频率可留空（自动检测）+ 边带反转 2 态', '读取 / 解码 / 取消 / 用时', 'text + centerHz + depth + clockPpm + driftHzPerS + pictures + pictureSkipped', '错误回执（过大 / 中心越界 / 超时 / 失败 / 读取发送 / Worker 未创建）', '页尾 0 块（自测 / 相关主题 / 溯源均未登记）'],
    note: '不写 URL / 不落盘 / 不发请求；上传、读取与解码都在本机，音频不出浏览器。子模式短写、收信条件卡、五态快照、遥测与图片块是设计板呈现派生，MFSK_MODES / MFSK_PICTURE_MODES 的 11 + 4 个值与 Worker 返回的字段不改写；示例文件名、示例文本、1500.0 Hz / 2 / ±跟踪读数与示例图片是设计板示意样本，不是产品预置数据。',
  },
  '/ft8-decode': {
    source: 'crates/app/src/pages/ft8_decoder/{ft8_decoder_page,ft8_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/app/src/decode_worker.rs · crates/ft8-worker/src/lib.rs · crates/ft8/src/{monitor,recording}.rs · public/decode-worker.js + public/ft8-worker/* · data/i18n/{zh,en,es}/{tools,common,radio}.json',
    availability: '本机文件 + Web Worker · 结果随上传文件可得；音频不上传',
    empty: '未选文件时不预置消息；0 条只显示空态句；读取 / 解码失败显示错误并保留输入区；不支持类型只给计数行，不补空行',
    items: ['1 个 WAV 拖放口（≤ 8 MiB）', '2 个协议（ft8 默认 / ft4；时隙 15 s / 7.5 s）', '读取 / 解码 / 取消 / 已用时', '4 个消息字段（text / freq_hz / time_sec / sync_db）', '2 个计数（slots / unsupported）', '8 类 12 条错误回执（过大 / 采样率 / WAV 4 码 / 超时 / 失败 / Worker / IO / 未创建）', '页尾 0 块（自测 / 相关主题 / 溯源均未登记）'],
    note: '不写 URL / 不落盘 / 不发业务请求；上传、读取与解码都在本机，音频不出浏览器。时隙分组按 floor(time_sec / 节长) 与 Worker 的切片口径一致，协议卡、录音条件表、节内刻度、五态快照与回执卡是设计板呈现派生，ft8 / ft4 两个值、15 s / 7.5 s 节长与 Worker 返回的 text / freq_hz / time_sec / sync_db / unsupported / slots 不改写；示例文件名、消息清单与计数是设计板示意样本（第一时隙取自真实 20m 样本），不是产品预置数据。',
  },
  '/wspr-decode': {
    source: 'crates/app/src/pages/wspr_decoder/{wspr_decoder_page,wspr_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/decode_worker.rs · crates/app/src/ui/file_drop_zone.rs · crates/wspr-worker/src/lib.rs · crates/wspr/src/{lib,encode,decode,audio}.rs · public/decode-worker.js + public/wspr-worker/* · data/i18n/{zh,en,es}/{tools,common,radio}.json',
    availability: '本机文件 + Web Worker · 结果随上传文件可得；音频不上传',
    empty: '未选文件时不预置报文；成功恒为 1 条；未识别出信号按错误显示，不出现空抄收单',
    items: ['1 个 WAV 拖放口（≤ 32 MiB）', '1 个基准频率输入（默认 1500 Hz；1400–1600 Hz 音频窗口）', '读取 / 解码 / 取消 / 已用时', '1 条消息：callsign / locator / power / text', '110.592 s 单节 / 162 符号 / 4-FSK / 1.46484375 Hz 音调间隔', '19 档标准功率 0–60 dBm', '9 类 13 条错误回执（过大 / 频率 / WAV 4 码 / 无信号 / 超时 / 失败 / Worker / IO / 未创建）', '页尾 0 块（自测 / 相关主题 / 溯源均未登记）'],
    note: '不写 URL / 不落盘 / 不发业务请求；上传、读取与解码都在本机，音频不出浏览器。单节刻度、四音调梳、窗口轴、功率梯、三字段卡、五态快照与回执卡是设计板呈现派生，Worker 返回的 callsign / locator / power / text 不改写；示例报文 AA0NT EM18 20 取自 crates/wspr 的音频回环单测，文件名与 1500.0 Hz 是示意样本，不是产品预置数据。',
  },
  '/lrpt-decode': {
    source: 'crates/app/src/pages/lrpt_decoder/{lrpt_decoder_page,lrpt_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · public/decode-worker.js + public/lrpt-worker/* · crates/lrpt-worker/src/lib.rs · data/i18n/{zh,en,es}/tools.json',
    availability: '本机文件 + Web Worker · 结果随上传文件可得；音频不上传，离线可用',
    empty: '未选文件时不预置录音或图像；读取 / 解码失败显示错误并保留上传区；不补示例帧',
    items: ['1 个 WAV 拖放口（≤ 128 MiB · 2 声道 · ≥ 144 kHz）', '读取 / 解码 / 取消 / 已用时', '解码链：解调 → Viterbi → RS → JPEG → RGB', '结果：width / height / rgb → PNG', '错误回执（过大 / 超时 / 采样率 / 声道 / 图像不完整 / Worker）', '实验性说明（QPSK / OQPSK / 硬判决）', '页尾 0 块（自测 / 相关主题 / 溯源均未登记）'],
    note: '不写 URL / 不落盘 / 不发起业务请求；音频字节只在主线程读入后转移给 Worker，渲染成 PNG 后释放原始 RGB 缓冲。128 MiB 上限、300 s 超时、144 kHz 采样率下限、双声道要求、四段链路与实验性说明逐字照录 tools.json、decode_session.rs 与 lrpt-worker。约束条、轨道监视器、解码链、状态快照与错误表是设计板呈现派生；示例帧、文件名、尺寸、体积与已用时都标「示意样本 · 非业务读数」。页尾自测 / 相关主题未登记，块不出现；LrptDecoderPage 未挂 ProvenanceNote。',
  },
  '/thor-decode': {
    source: 'crates/app/src/pages/thor_decoder/{thor_decoder_page,thor_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/app/src/codec_modes.rs（THOR_MODES / THOR_PICTURE_MODES）· crates/app/src/components/common/{decoded_pictures,decode_tracking_note}.rs · public/decode-worker.js + public/thor-worker/* · data/i18n/{zh,en,es}/tools.json',
    availability: '本机文件 + Web Worker · 结果随上传文件可得；音频不上传',
    empty: '未选文件时不预置文本；读取 / 解码失败显示错误；ID / 图片 / 跟踪缺失时整条不渲染',
    items: ['1 个 WAV 拖放口（≤ 8 MiB）', '15 个子模式（K=7 组 10 + K=15 组 5，默认 16）', '7 个图片模式（11 / 16 / 22 / 25 / 32 / 44 / 56）', '中心频率可留空（自动检测）+ 边带反转 2 态', '读取 / 解码 / 取消 / 已用时', 'text + id + centerHz + clockPpm + driftHzPerS + pictures + pictureSkipped', '错误回执三层共 9 种（会话 3 / 参数 2 / 信号 4）', '页尾 0 块（自测 / 相关主题 / 溯源均未登记）'],
    note: '不写 URL / 不落盘 / 不发请求；上传、读取与解码都在本机，音频不出浏览器。K 分组、PIC 旗标、18 音调梳、三路 strip、五态快照、读数带与图片框是设计板呈现派生，THOR_MODES 的 15 个值、THOR_PICTURE_MODES 的 7 个值与 Worker 返回的 text / id / centerHz / clockPpm / driftHzPerS / pictures 不改写；示例文件名、示例文本、示例 ID、中心频率、ppm、频漂与示例图都是设计板示意样本，不是产品预置数据。',
  },
  '/hell-decode': {
    source: 'crates/app/src/pages/hell_decoder/{hell_decoder_page,hell_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/hell/src/lib.rs · public/decode-worker.js + public/hell-worker/* · data/i18n/{zh,en,es}/{tools,common,radio}.json',
    availability: '本机文件 + Web Worker · 结果随上传文件可得；音频不上传',
    empty: '未选文件时不预置文本；读取 / 解码失败显示错误；取消不留下文件名 / 结果 / 错误',
    items: ['1 个 WAV 拖放口（≤ 8 MiB）', '读取 / 解码 / 取消 / 已用时', 'text（唯一结果字段；无参数）', '错误回执（过大 / 超时 / 通用失败 / 无信号 / 读取发送 / Worker 未创建 / WAV 解析）', '页尾 0 块（自测 / 相关主题 / 溯源均未登记）'],
    note: '不写 URL / 不落盘 / 不发请求；上传、读取与解码都在本机，音频不出浏览器。信号口径、7×7 字形窗、三态快照、纸带与前提行是设计板呈现派生，Worker 返回的 text 不改写；示例文件名与示例文本是设计板示意样本，不是产品预置数据。',
  },
  '/wefax-decode': {
    source: 'crates/app/src/pages/wefax_decoder/{wefax_decoder_page,wefax_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/wefax/src/{lib,fax,fm}.rs · crates/wefax-worker/src/lib.rs · public/decode-worker.js + public/wefax-worker/* · data/i18n/{zh,en,es}/{tools,common,radio}.json',
    availability: '本机文件 + Web Worker · 结果随上传文件可得；音频不上传，离线可用',
    empty: '未选文件不预置图；读取 / 解码失败显示错误并保留参数与拖放区；没有相位线时才出现行首位置滑块',
    items: ['2 种格式（真实传真默认 / 简化模型仅合成录音）', '6 档 LPM（60 / 90 / 100 / 120 / 180 / 240，默认 120）', '2 档 IOC（576 默认 / 288）', '3 种解调（自动 / 调频 / 调幅，仅简化模型）', '1 个 WAV 拖放口（≤ 24 MiB）', '结果：width / height / gray → PNG；format / lpm / phasingLines / blackHz / whiteHz / levels / modulation', '错误回执（页面 3 / 解码 5 / 会话 4 + canvas 出图失败）', '页尾 0 块（自测 / 相关主题 / 溯源均未登记）'],
    note: '不写 URL / 不落盘 / 不发请求；音频只在本机 Worker 解码，结果 PNG 由主线程 canvas 生成。格式、LPM、IOC、解调与 24 MiB 上限逐字照录页面；Worker 返回的图与读数不改写。格式卡、6 + 2 参数架、电平来源、纸面图、对齐条与三态快照是设计板呈现派生；示例文件名、尺寸、120.22 LPM、1747 / 2051 Hz 与 35 条相位线都是示意样本，不是产品预置数据。',
  },
  '/sstv-decode': {
    source: 'crates/app/src/pages/sstv_decoder/{sstv_decoder_page,sstv_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/sstv/src/{lib,modes,vis,decode}.rs · crates/sstv-worker/src/lib.rs · public/decode-worker.js + public/sstv-worker/* · data/i18n/{zh,en,es}/{tools,common,radio}.json',
    availability: '本机文件 + Web Worker · 结果随上传文件可得；音频不上传，离线可用',
    empty: '未选文件不预置图；读取 / 解码失败显示错误并保留说明与拖放区；取消回到空闲',
    items: ['7 个 VIS 模式（Robot 36/72、Martin M1/M2、Scottie S1/S2/DX）', '2 已验证（Martin M1 / Robot 36）+ 5 按规格实现', '1 个 WAV 拖放口（≤ 32 MiB）', '读取 / 解码 / 取消 / 300 s 超时', '结果：width / height / mode / rgba / source_sample_rate / duration_seconds → PNG', '错误回执（页面 3 / 解码 6 / 会话 4 + canvas 出图失败）', '页尾 0 块（自测 / 相关主题 / 溯源均未登记）'],
    note: '不写 URL / 不落盘 / 不发请求；音频只在本机 Worker 解码，结果 PNG 由主线程 canvas 生成。模式由 VIS 自动识别，页面没有模式选择；7 个 VIS / 分辨率 / 行时间取自 crates/sstv/src/modes.rs，2 / 5 的验证状态逐字来自拖放区提示，32 MiB 与 300 s 取自页面与会话。VIS 带、7 模式架、1× 帧、读数块、三态快照与回执分组是设计板呈现派生；示例文件名、尺寸、8000 Hz、38.3 s 与测试帧都是示意样本，不是产品预置数据。',
  },
  '/apt-decoder': {
    source: 'crates/app/src/pages/apt_decoder/{apt_decoder_page,apt_result_view,channel_view,apt_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/apt/src/{lib,demod,sync,image}.rs · crates/apt-worker/src/lib.rs · public/decode-worker.js + public/apt-worker/* · data/i18n/{zh,en,es}/{tools,common,radio}.json · topic_quiz::TOPIC_TOPS · related::RELATED',
    availability: '本机文件 + Web Worker · 结果随上传文件可得；音频不上传，离线可用；页尾自测读本地题库',
    empty: '未选文件不预置图；读取 / 解码失败显示错误并保留拖放区；出图失败走错误态并保留拖放区；显示分支不产生空图',
    items: ['1 个 WAV 拖放口（≤ 96 MiB · 单文件）', '读取 / 解码 / 取消 / 已用时', '0 个用户参数：2400 Hz 副载波 / 4160 字每秒 / 2 行每秒 / 909 px 每通道', '结果：width / height / lines / source_sample_rate / duration_seconds / channel_a / channel_b / false_color', '显示：灰度 A/B 两张 PNG + 假彩色一张 PNG；逐通道下载', '错误回执（页面 3 / 解码 5 / 会话 4 + canvas 出图失败）', '自测 3 题（外壳 · 可为空）', '相关主题 3 条（外壳）', '溯源 0 行（未挂载）'],
    note: '不写 URL / 不落盘 / 不发请求；上传、读取与解码都在本机，音频不出浏览器。2400 Hz / 4160 字每秒 / 2 行每秒 / 909 px / sync A 1040 Hz 与 96 MiB 上限逐字照录 crates/apt 与页面常量；Worker 返回的像素与元信息不改写。接收口径卡、双通道扫描带、录前核对、通道语义、合成口径、九格读数与状态快照是设计板呈现派生；示例文件名、909 × 640、640 行、20800 Hz 与 320.0 s 都是示意样本，不是产品预置数据。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；AptDecoderPage 未挂 ProvenanceNote。',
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
  ].join(''), { attrs: `${S9.attrI(2)}` });

  return `
  ${F.frame()}
  <div class="s9-page s9-page--tight" data-route-board="${idText}" data-sig="${sig}" data-data-source="${sourceText}" data-availability="${availabilityText}" data-api="${contract.api ? '1' : '0'}">
    ${F.panel('', '', `
        ${F.spread(`${F.label('ROUTE / 路由骨架板')}${F.tag(`${sig.toUpperCase()} · ${archetype.name}`, { accent: true })}`)}
        ${F.row(`${F.mono(routeText)}${F.label(`${groupText} / ${labelText}`)}`)}
        <h2 class="s9-h" style="font-size: 26px">${titleText}</h2>
        ${F.note(`本页按 ${archetype.name} 版式渲染路由骨架；页面级设计见 ${S9.PAGE_LEVEL_COUNT} 张页面级板，数据形态、可得状态与空态策略由 ${F.mono('S9.routeDataContract')} 解析，不使用路径哈希生成业务读数。`)}
    `, { bodyClassName: 's9-stack', attrs: `${S9.attrI(1)}` })}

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

    ${dataPanel}

    ${F.panel('', '', `
        ${F.table(['判定项', '本页结论', '落点'], [
          ['路由', routeText, 'crates/core/src/registry.rs'],
          ['视觉稿', `${idText}.js`, 'docs/design/modern/s9/src/pages'],
          ['签名', sig, 'S9.ROUTE_ARCHETYPES'],
          ['数据支持', availabilityText, sourceText],
          ['覆盖', '独立板 · 不按分组兜底', 's9-console-page-coverage.md §6'],
        ], { density: 'compact' })}
        ${F.note('族级矩阵只保留为组件契约参考；' + S9.PAGE_LEVEL_COUNT + ' 张页面级 + ' + S9.SKELETON_COUNT + ' 张路由骨架，routeBoard() 只认精确路径，所有新读数必须有工程数据源。')}
    `, { head: F.panelHead('板判定 / ROUTE BOARD', `${routeText} → ${idText}`), bodyClassName: 's9-stack', attrs: `${S9.attrI(3)}` })}
  </div>`;
};
