/* S9 CONSOLE · s9/src/pages/pg_gear.js · 设备评测与选购（/gear）页面级板
   功能基线：crates/app/src/pages/gear/mod.rs
   + ham_web_core::gear::{GEAR, GEAR_CATEGORIES, GEAR_PICKS, GEAR_TIPS}
   + gear_rx（data/gear-rx.txt，8 台有接收机实测）
   + gear_score（6 轴 × 4 用途预设，缺轴跳过）
   + gear_user（4 项本地实测值，localStorage gear-measurements）
   + 路由外壳追加的「相关主题」4 条（topic_quiz::TOPIC_TOPS 没有 /gear，页尾无自测）。
   版面：页头（身份 + 机型矩阵 + 4 项读数）
        → 01 按用途推荐（8 条起点）
        → 02 选机台（类别 → 机型 → 用途权重）
        → 03 对比台（六轴雷达 + 加权得分 + 参数表）
        → 04 实测台（4 项本地实测台账）
        → 05 页尾（6 条选购要点 + 4 条相关主题 + 自测 / 溯源缺席）
        → 状态 / 版式 / 契约 / 改版 / 族级。

   23 台 × 6 类、8 条推荐、6 条要点、8 台 RX 实测与 4 项录入都是 core 的逐字快照；
   雷达与得分由本文件按 gear_score 的公式现场计算（默认 HF 三机 + 追稀有台），
   不是手写读数。用户实测值默认留空，不预填假数据。真实口径与差异见
   docs/design/modern/s9-gear-page-redesign.md。 */

S9.GEAR_TEXT = {
  kicker: 'EQUIPMENT / GEAR REVIEWS',
  title: '设备评测与选购',
  en: 'GEAR REVIEWS & BUYING GUIDE',
  sub: '精选机型 · 参数对比 · 选购指南',
  intro: '三类数据分开：器材库是公开且稳定的高层次信息，价格只给相对档位；接收机实测来自 Rob Sherwood 的表，只在他测过的机型上有值；加权得分把两者按用途折算成 0–100，缺数据的轴跳过，依据不足时只说明、不给分。用户自己录的实测值只存本机。',
  picks: '01 按用途推荐 / USE-CASE BRIEFS',
  select: '02 选机台 / RIG SELECTOR',
  compare: '03 对比台 / COMPARE',
  measure: '04 实测台 / LOCAL BENCH',
  after: '05 页尾 / AFTER',
};

/* 六个类别：名称与 core 的界面词典一致（knowledge.gear-category-*）。 */
S9.GEAR_CATEGORIES = [
  { key: 'hf', name: 'HF / 全段收发信机', short: 'HF 全段', en: 'HF BASE', tone: 'accent' },
  { key: 'portable', name: '便携 / QRP 电台', short: '便携 QRP', en: 'PORTABLE', tone: 'green' },
  { key: 'handheld', name: '手持对讲机', short: '手持', en: 'HANDHELD', tone: 'blue' },
  { key: 'mobile', name: '车载电台', short: '车载', en: 'MOBILE', tone: 'gold' },
  { key: 'sdr', name: 'SDR 接收机', short: 'SDR', en: 'SDR', tone: 'violet' },
  { key: 'accessory', name: '功放与天调', short: '功放天调', en: 'ACCESSORY', tone: 'steel' },
];

/* 六条轴：区间、方向与标尺照 gear_score::Axis 的常量；顺序就是雷达顶点顺序。 */
S9.GEAR_AXIS = [
  { key: 'narrow', name: '窄间隔动态范围', short: '窄间隔', unit: 'dB', worst: 60, best: 115, scale: 'linear', higher: true },
  { key: 'wide', name: '宽间隔动态范围', short: '宽间隔', unit: 'dB', worst: 60, best: 115, scale: 'linear', higher: true },
  { key: 'noise', name: '噪声底', short: '噪声底', unit: 'dBm', worst: -140, best: -100, scale: 'linear', higher: false },
  { key: 'power', name: '功率', short: '功率', unit: 'W', worst: 5, best: 150, scale: 'log', higher: true },
  { key: 'top', name: '频段上限', short: '频段上限', unit: 'MHz', worst: 28, best: 2500, scale: 'log', higher: true },
  { key: 'modes', name: '模式数', short: '模式数', unit: '种', worst: 1, best: 8, scale: 'linear', higher: true },
];

/* 四个预设：权重与 gear_score::PRESETS 一致（和为 1）；axes 数量 = 雷达顶点数。 */
S9.GEAR_PRESETS = [
  {
    key: 'dx',
    name: '追稀有台',
    en: 'DX',
    hint: '弱信号接收优先',
    weights: { narrow: .35, noise: .35, wide: .10, top: .10, power: .05, modes: .05 },
  },
  {
    key: 'contest',
    name: '竞赛强台',
    en: 'CONTEST',
    hint: '抗互调优先',
    weights: { narrow: .40, wide: .30, noise: .20, power: .10 },
  },
  {
    key: 'field',
    name: '野外便携',
    en: 'FIELD',
    hint: '功率与频段优先',
    weights: { power: .35, top: .30, noise: .20, narrow: .15 },
  },
  {
    key: 'satellite',
    name: '卫星通联',
    en: 'SATELLITE',
    hint: '上 VHF / UHF 优先',
    weights: { top: .45, modes: .20, noise: .20, narrow: .15 },
  },
];

/* gear::GEAR 的 23 台快照（顺序照 core 行序）。
   rx 来自 gear-rx.txt；watts / top / modeN 是 gear_score 解析器的结果
   （power_w / top_band_mhz / mode_count），null = 该轴无数据。
   品牌与型号是拉丁字母，不翻译；其余 6 个字段由 kt_tracked 挂词典。 */
S9.GEAR = [
  {
    id: 'ic-7300', brand: 'Icom', model: 'IC-7300', category: 'hf', tier: '中端',
    bands: 'HF + 50MHz', power: '100W 级', modes: 'SSB / CW / AM / FM / RTTY / 数字',
    highlight: '内置实时频谱与瀑布图（SDR 架构）',
    note: '入门到进阶最热门的 HF 基地台之一，操作直观、资料多。',
    rx: { wide: 103, narrow: 94, khz: 2, noise: -133, measured: '2016-04-25' },
    watts: 100, top: 50, modeN: 6,
  },
  {
    id: 'ft-891', brand: 'Yaesu', model: 'FT-891', category: 'hf', tier: '中端',
    bands: 'HF + 50MHz', power: '100W 级', modes: 'SSB / CW / AM / FM / 数字',
    highlight: '体积小巧，适合车载与野外基地台',
    note: '无内置天调，需另配天调或使用谐振天线。',
    rx: { wide: 92, narrow: 70, khz: 2, noise: -129, measured: '2017-07-26' },
    watts: 100, top: 50, modeN: 5,
  },
  {
    id: 'ft-710', brand: 'Yaesu', model: 'FT-710', category: 'hf', tier: '中端',
    bands: 'HF + 50MHz', power: '100W 级', modes: 'SSB / CW / AM / FM / 数字',
    highlight: '带带宽频谱显示，性价比高',
    note: '近年热门基地台，面板与数字功能较新。',
    rx: { wide: 107, narrow: 107, khz: 2, noise: -127, measured: '2022-10-01' },
    watts: 100, top: 50, modeN: 5,
  },
  {
    id: 'ic-7610', brand: 'Icom', model: 'IC-7610', category: 'hf', tier: '旗舰',
    bands: 'HF + 50MHz', power: '100W 级', modes: 'SSB / CW / AM / FM / RTTY / 数字',
    highlight: '双接收、独立频谱（SDR 架构）',
    note: '竞赛与 DX 用高端基地台。',
    rx: { wide: 110, narrow: 98, khz: 2, noise: -132, measured: '2017-12-23' },
    watts: 100, top: 50, modeN: 6,
  },
  {
    id: 'ftdx10', brand: 'Yaesu', model: 'FTdx10', category: 'hf', tier: '高端',
    bands: 'HF + 50MHz', power: '100W 级', modes: 'SSB / CW / AM / FM / 数字',
    highlight: '混合 SDR 架构，窄带滤波与接收性能突出',
    note: '高端基地台，适合认真做 DX 与竞赛。',
    rx: { wide: 107, narrow: 107, khz: 2, noise: -126, measured: '2022-10-01' },
    watts: 100, top: 50, modeN: 5,
  },
  {
    id: 'xiegu-g90', brand: 'Xiegu', model: 'G90', category: 'portable', tier: '入门',
    bands: 'HF（80–10m）', power: '20W 级', modes: 'SSB / CW / AM / FM / 数字',
    highlight: '内置自动天调，价格友好',
    note: '国内常见入门 HF 台，20W 适合 QRP 与新手练手。',
    rx: { wide: 78, narrow: 76, khz: 2, noise: -120, measured: '2021-05-15' },
    watts: 20, top: 29.7, modeN: 5,
  },
  {
    id: 'ic-705', brand: 'Icom', model: 'IC-705', category: 'portable', tier: '中端',
    bands: 'HF + 2m / 70cm', power: '10W 级', modes: 'SSB / CW / AM / FM / D-STAR / 数字',
    highlight: '全频段便携，内置 GPS 与蓝牙',
    note: '可当便携电台或高质量接收机使用。',
    rx: { wide: 89, narrow: 88, khz: 2, noise: -127, measured: '2020-11-07' },
    watts: 10, top: 440, modeN: 6,
  },
  {
    id: 'kx2', brand: 'Elecraft', model: 'KX2', category: 'portable', tier: '高端',
    bands: 'HF（80–10m）', power: 'QRP 10W 级', modes: 'SSB / CW / AM / 数字',
    highlight: '轻量 QRP 便携，内置电池与天调',
    note: '徒步与 SOTA / POTA 的高端选择。',
    rx: { wide: 93, narrow: 86, khz: 3, noise: -123, measured: '2017-07-26' },
    watts: 10, top: 29.7, modeN: 4,
  },
  {
    id: 'ft-818', brand: 'Yaesu', model: 'FT-818', category: 'portable', tier: '中端',
    bands: 'HF + 2m / 70cm', power: 'QRP 5W 级（HF 段约 6W）', modes: 'SSB / CW / AM / FM / 数字',
    highlight: '经典全频段 QRP 便携机型',
    note: '已停产；老牌机型，配件与改装社区资料丰富。',
    rx: null, watts: 5, top: 440, modeN: 5,
  },
  {
    id: 'uv-5r', brand: 'Baofeng', model: 'UV-5R', category: 'handheld', tier: '入门',
    bands: '2m / 70cm', power: '5W 级（标称）', modes: 'FM',
    highlight: '价格极低、配件丰富',
    note: '入门尝鲜首选；注意实际功率、指标与合法使用。',
    rx: null, watts: 5, top: 440, modeN: 1,
  },
  {
    id: 'ft-60r', brand: 'Yaesu', model: 'FT-60R', category: 'handheld', tier: '入门',
    bands: '2m / 70cm', power: '5W 级', modes: 'FM',
    highlight: '结实耐用、操作简单',
    note: '已停产；传统模拟手台，故障率低，适合日常使用。',
    rx: null, watts: 5, top: 440, modeN: 1,
  },
  {
    id: 'ft-5dr', brand: 'Yaesu', model: 'FT-5DR', category: 'handheld', tier: '中端',
    bands: '2m / 70cm', power: '5W 级', modes: 'FM / C4FM 数字',
    highlight: '支持 System Fusion 数字语音与 APRS',
    note: '数字语音入门热门，按本地中继制式选择。',
    rx: null, watts: 5, top: 440, modeN: 2,
  },
  {
    id: 'd878uv', brand: 'Anytone', model: 'AT-D878UV II', category: 'handheld', tier: '中端',
    bands: '2m / 70cm', power: '5W 级', modes: 'FM / DMR 数字',
    highlight: 'DMR 手台热门，支持 GPS / 蓝牙',
    note: '玩 DMR 的常见选择，需配合中继或热点。',
    rx: null, watts: 5, top: 440, modeN: 2,
  },
  {
    id: 'id-52a', brand: 'Icom', model: 'ID-52A', category: 'handheld', tier: '高端',
    bands: '2m / 70cm', power: '5W 级', modes: 'FM / D-STAR 数字',
    highlight: 'D-STAR 生态，内置 GPS 与蓝牙',
    note: 'D-STAR 用户的高端手台。',
    rx: null, watts: 5, top: 440, modeN: 2,
  },
  {
    id: 'ic-2730a', brand: 'Icom', model: 'IC-2730A', category: 'mobile', tier: '中端',
    bands: '2m / 70cm', power: '50W 级', modes: 'FM',
    highlight: '双段双显，面板可分离安装',
    note: '经典模拟车载台，操作直观。',
    rx: null, watts: 50, top: 440, modeN: 1,
  },
  {
    id: 'tm-d710g', brand: 'Kenwood', model: 'TM-D710G', category: 'mobile', tier: '中端',
    bands: '2m / 70cm', power: '50W 级', modes: 'FM / APRS',
    highlight: '内置 TNC 与 APRS 导航',
    note: '已停产；想玩 APRS 的车载经典型号。',
    rx: null, watts: 50, top: 440, modeN: 2,
  },
  {
    id: 'ftm-400xdr', brand: 'Yaesu', model: 'FTM-400XDR', category: 'mobile', tier: '中端',
    bands: '2m / 70cm', power: '50W 级', modes: 'FM / C4FM 数字',
    highlight: '大屏触摸操作，支持 APRS',
    note: '已由 FTM-500 系列取代；数字语音 + APRS 车载方案。',
    rx: null, watts: 50, top: 440, modeN: 2,
  },
  {
    id: 'rtl-sdr', brand: 'RTL-SDR Blog', model: 'V3 / V4', category: 'sdr', tier: '入门',
    bands: '约 24MHz–1.7GHz（接收）', power: '接收机', modes: '由软件解调',
    highlight: '最便宜的入门 SDR 之一',
    note: '收听 HF 需加变频器或做直采改装。',
    rx: null, watts: null, top: 1700, modeN: null,
  },
  {
    id: 'airspy-hf', brand: 'Airspy', model: 'HF+ Discovery', category: 'sdr', tier: '中端',
    bands: 'HF / VHF（接收）', power: '接收机', modes: '由软件解调',
    highlight: 'HF 接收灵敏度与动态范围好',
    note: '短波收听与数字解码常用。',
    rx: null, watts: null, top: null, modeN: null,
  },
  {
    id: 'rspdx', brand: 'SDRplay', model: 'RSPdx', category: 'sdr', tier: '中端',
    bands: 'LF – 2GHz（接收）', power: '接收机', modes: '由软件解调',
    highlight: '宽频段覆盖，多天线端口',
    note: '配合 SDRuno 等软件使用。',
    rx: null, watts: null, top: 2000, modeN: null,
  },
  {
    id: 'xpa125b', brand: 'Xiegu', model: 'XPA125B', category: 'accessory', tier: '中端',
    bands: 'HF + 50MHz', power: '约 100W 级（低功率输入驱动）', modes: '配合 QRP 电台使用',
    highlight: '内置自动天调',
    note: '给 G90 等低功率电台扩容到百瓦级。',
    rx: null, watts: 100, top: 50, modeN: null,
  },
  {
    id: 'ldg-z100plus', brand: 'LDG', model: 'Z-100Plus', category: 'accessory', tier: '入门',
    bands: 'HF', power: '100W 级', modes: '自动天线调谐器',
    highlight: '体积小、自动调谐',
    note: '给没有内置天调的 HF 电台补上匹配能力。',
    rx: null, watts: 100, top: null, modeN: null,
  },
  {
    id: 'ah-4', brand: 'Icom', model: 'AH-4', category: 'accessory', tier: '中端',
    bands: 'HF + 50MHz', power: '室外自动天调', modes: '长线 / 鞭状天线匹配',
    highlight: '室外安装，缩短馈线损耗',
    note: '适合长线天线与固定架设场景。',
    rx: null, watts: null, top: 50, modeN: null,
  },
];

/* 默认状态：类别 HF、前 3 台、预设追稀有台（与产品 default_selection 一致）。 */
S9.GEAR_DEFAULT = {
  category: 'hf',
  selected: ['ic-7300', 'ft-891', 'ft-710'],
  preset: 'dx',
};

/* GEAR_PICKS 的 8 条（用途 / 推荐机型 / 理由逐字照录）。
   机型串按 " / " 拆分只服务扫读，原文整句仍在 why 里。 */
S9.GEAR_PICKS = [
  {
    use: '新手入门（基地台）',
    models: ['Icom IC-7300', 'Yaesu FT-710'],
    why: '内置频谱、100W 级、教程与资料多，上手最快。',
  },
  {
    use: '低预算入门 HF',
    models: ['Xiegu G90'],
    why: '20W 且内置天调，价格友好；先从 QRP 与自制天线练手。',
  },
  {
    use: '便携 / SOTA / POTA',
    models: ['Icom IC-705', 'Elecraft KX2', 'Yaesu FT-818'],
    why: '全频段、可电池供电、重量轻。',
  },
  {
    use: '首次购买手台',
    models: ['Yaesu FT-60R', 'Baofeng UV-5R'],
    why: '模拟 FM 手台简单可靠；预算极低可先玩 UV-5R。',
  },
  {
    use: '数字语音（DMR / C4FM / D-STAR）',
    models: ['Anytone AT-D878UV II', 'Yaesu FT-5DR', 'Icom ID-52A'],
    why: '分别对应 DMR / C4FM / D-STAR 生态，按本地中继制式选择。',
  },
  {
    use: '车载 + APRS',
    models: ['Kenwood TM-D710G', 'Icom IC-2730A'],
    why: '前者内置 APRS，后者操作直观。',
  },
  {
    use: '短波接收 / 监听入门',
    models: ['RTL-SDR Blog V3/V4', 'Airspy HF+ Discovery'],
    why: '几十到几百元即可上手 SDR 接收与数字解码。',
  },
  {
    use: '低功率电台扩容',
    models: ['Xiegu XPA125B'],
    why: '搭配 G90 等 QRP 电台提升到百瓦级，并自带天调。',
  },
];

S9.GEAR_TIPS = [
  '先定用途与预算，再看参数：基地台、车载、便携、QRP 是完全不同的取舍。',
  '接收性能看中频与动态范围，不要只盯着发射功率和屏幕大小。',
  '数字语音（DMR / C4FM / D-STAR）互不兼容，先查本地中继支持哪种制式再买。',
  '预算里要给天线、馈线、电源与天调留位置：天线对效果的影响往往比电台更大。',
  '二手交易注意频率范围与发射权限是否合法，以及是否被锁频、缺少配件。',
  '本页为参考整理，型号与规格随批次更新，购买前以厂商最新资料与经销商信息为准。',
];

/* core::related::RELATED['/gear'] 的 4 条（顺序即外壳展示顺序）。 */
S9.GEAR_RELATED = [
  { name: '收发信机', board: 'pg_transceiver', route: '/transceiver' },
  { name: '接收机指标', board: 'pg_receiver', route: '/receiver' },
  { name: '电源供应', board: 'pg_power_supply', route: '/power-supply' },
  { name: '新手入门', board: 'pg_beginner', route: '/beginner' },
];

/* gear_user::UserField::ALL 的 4 项（顺序照 core；只有两项有可比基准）。 */
S9.GEAR_USER_FIELDS = [
  { key: 'current', name: '工作电流', short: '工作电流', unit: 'A', hint: '带电流表的电源，测整机电流', baseline: false },
  { key: 'noise-floor', name: '接收机噪声底', short: '噪声底', unit: 'dBm', hint: '输入端接匹配负载', baseline: true },
  { key: 'rmdr', name: '2 kHz 间隔动态范围（RMDR）', short: 'RMDR', unit: 'dB', hint: '两台信号源，2 kHz 间隔', baseline: true },
  { key: 'phase-noise', name: '10 kHz 间隔相位噪声', short: '相位噪声', unit: 'dBc/Hz', hint: '频谱仪，间隔固定 10 kHz', baseline: false },
];

S9.GEAR_SOURCE = {
  name: 'Rob Sherwood (NC0B), Receiver Test Data',
  checked: '2026-10-08',
  url: 'http://sherweng.com/table.html',
  line: '接收机指标来自 Rob Sherwood (NC0B), Receiver Test Data(2026-10-08)：原表只测 HF / 50 MHz 级别的接收机，未收录的机型留空；数值与测量条件以原表为准。',
  formula: '得分 = 有数据的轴按权重归一化后 ×100；有数据的轴少于两条时判「依据不足」，不拿一条轴硬算。',
};

S9.GEAR_COUNT = {
  models: S9.GEAR.length,
  categories: S9.GEAR_CATEGORIES.length,
  picks: S9.GEAR_PICKS.length,
  tips: S9.GEAR_TIPS.length,
  rx: S9.GEAR.filter(m => m.rx).length,
  axes: S9.GEAR_AXIS.length,
  presets: S9.GEAR_PRESETS.length,
  max: 4,
  fields: S9.GEAR_USER_FIELDS.length,
  related: S9.GEAR_RELATED.length,
  search: S9.GEAR.length + S9.GEAR_PICKS.length + S9.GEAR_TIPS.length,
  i18n: 102,
};

/* ---------- 打分：与 gear_score 同一套公式 ---------- */
const GEAR_MIN_RADIUS = .12;

S9.gearAxis = (key) => S9.GEAR_AXIS.find(a => a.key === key);

S9.gearValue = (m, key) => {
  if (key === 'narrow') return m.rx ? m.rx.narrow : null;
  if (key === 'wide') return m.rx ? m.rx.wide : null;
  if (key === 'noise') return m.rx ? m.rx.noise : null;
  if (key === 'power') return m.watts;
  if (key === 'top') return m.top;
  if (key === 'modes') return m.modeN;
  return null;
};

S9.gearNormalize = (axis, raw) => {
  let t;
  if (axis.scale === 'log') {
    const lo = Math.log(Math.max(axis.worst, 1e-9));
    const hi = Math.log(Math.max(axis.best, 1e-9));
    t = (Math.log(Math.max(raw, 1e-9)) - lo) / (hi - lo);
  } else {
    t = (raw - axis.worst) / (axis.best - axis.worst);
  }
  t = Math.min(1, Math.max(0, t));
  const good = axis.higher ? t : 1 - t;
  return GEAR_MIN_RADIUS + good * (1 - GEAR_MIN_RADIUS);
};

S9.gearPreset = (key) => S9.GEAR_PRESETS.find(p => p.key === key) || S9.GEAR_PRESETS[0];

S9.gearAxesFor = (preset) => S9.GEAR_AXIS.filter(a => preset.weights[a.key] != null);

S9.gearScore = (m, preset) => {
  let weighted = 0;
  let total = 0;
  const used = [];
  const missing = [];
  S9.GEAR_AXIS.forEach(a => {
    const weight = preset.weights[a.key];
    if (weight == null) return;
    const raw = S9.gearValue(m, a.key);
    if (raw == null) {
      missing.push(a);
    } else {
      weighted += weight * S9.gearNormalize(a, raw);
      total += weight;
      used.push(a);
    }
  });
  const points = used.length >= 2 && total > 0 ? weighted / total * 100 : null;
  return { points, used, missing };
};

S9.gearPoints = (score) => score.points == null ? '依据不足' : String(Math.round(score.points));

S9.gearModel = (id) => S9.GEAR.find(m => m.id === id);

S9.gearFullName = (m) => `${m.brand} ${m.model}`;

/* 系列色：最多 4 台，与图例 / 表头 / 得分行一一对应。 */
S9.gearSeries = ['0', '1', '2', '3'];

/* ---------- 页面小件 ---------- */
S9.gearDot = (series) => `<i class="s9-gear-dot" data-series="${series}" aria-hidden="true"></i>`;

S9.gearToneDot = (tone) => `<i class="s9-gear-tone-dot" data-tone="${tone}" aria-hidden="true"></i>`;

/* 机型矩阵：六类 23 台，圆点 = 原表有接收机实测。 */
S9.gearMatrix = () => `<div class="s9-gear-matrix" role="group" aria-label="机型矩阵：6 类 23 台机型">
  <div class="s9-gear-matrix-head">
    <span>机型矩阵 / MODEL MATRIX</span>
    <span class="s9-mono">23 UNITS · 6 BAYS</span>
  </div>
  <div class="s9-gear-matrix-body">
    ${S9.GEAR_CATEGORIES.map(c => {
      const items = S9.GEAR.filter(m => m.category === c.key);
      return `<div class="s9-gear-matrix-row" data-tone="${c.tone}">
        <div class="s9-gear-matrix-cat">
          <b class="s9-mono">${c.short}</b>
          <span class="s9-mono">${items.length}</span>
        </div>
        <div class="s9-gear-matrix-slots">
          ${items.map(m => `<span class="s9-gear-matrix-slot"${m.rx ? ' data-rx="1"' : ''} title="${escText(S9.gearFullName(m))}${m.rx ? ' · 原表有接收机实测' : ' · 原表未收录'}">${escText(m.model)}${m.rx ? '<i aria-hidden="true"></i>' : ''}</span>`).join('')}
        </div>
      </div>`;
    }).join('')}
  </div>
  <p class="s9-gear-matrix-note">型号来自 gear::GEAR；圆点 = 原表有接收机实测（仅 HF / 便携 8 台），不标价格与具体读数。</p>
</div>`;

/* 读数格。 */

/* 按用途推荐卡。 */
S9.gearPick = (p, i) => `<article class="s9-gear-pick">
  <div class="s9-gear-pick-top">
    <span class="s9-gear-pick-no s9-mono" aria-hidden="true">P${i + 1}</span>
    <span class="s9-gear-pick-count s9-mono">${p.models.length} 台</span>
  </div>
  <h3 class="s9-gear-pick-use">${escText(p.use)}</h3>
  <div class="s9-gear-pick-models">${p.models.map(x => `<span>${escText(x)}</span>`).join('')}</div>
  <p class="s9-gear-pick-why"><span class="s9-gear-label">理由</span>${escText(p.why)}</p>
</article>`;

/* 类别卡。 */
S9.gearCategory = (c, active) => {
  const count = S9.GEAR.filter(m => m.category === c.key).length;
  return `<button type="button" class="s9-gear-cat" data-tone="${c.tone}" data-on="${active ? 1 : 0}" aria-pressed="${active}" data-act="chip">
    ${S9.gearToneDot(c.tone)}
    <span class="s9-gear-cat-name">${escText(c.name)}</span>
    <span class="s9-gear-cat-count s9-mono">${count}</span>
  </button>`;
};

/* 机型开关：选中显示对比顺序与系列色，未选显示 +。 */
S9.gearModelTile = (m, selected) => {
  const at = selected.indexOf(m.id);
  const on = at >= 0;
  return `<button type="button" class="s9-gear-model" data-selected="${on ? 1 : 0}"${on ? ` data-series="${at}"` : ''} data-tone="${S9.GEAR_CATEGORIES.find(c => c.key === m.category).tone}" aria-pressed="${on}" aria-label="${escText(S9.gearFullName(m))}${on ? `，已选第 ${at + 1} 台` : '，未选'}">
    <span class="s9-gear-model-order s9-mono" aria-hidden="true">${on ? at + 1 : '+'}</span>
    <span class="s9-gear-model-body">
      <span class="s9-gear-model-brand s9-mono">${escText(m.brand)}</span>
      <span class="s9-gear-model-name">${escText(m.model)}</span>
    </span>
    <span class="s9-gear-model-meta">
      <i>${escText(m.tier)}</i>
      ${m.rx ? '<i class="s9-gear-model-rx s9-mono">RX</i>' : ''}
    </span>
  </button>`;
};

/* 用途预设卡。 */
S9.gearPresetCard = (p, active) => {
  const axes = S9.gearAxesFor(p).length;
  return `<button type="button" class="s9-gear-preset" data-on="${active ? 1 : 0}" aria-pressed="${active}" data-act="chip">
    <span class="s9-gear-preset-name">${escText(p.name)}</span>
    <span class="s9-gear-preset-hint">${escText(p.hint)}</span>
    <span class="s9-gear-preset-axes s9-mono">${axes} 轴</span>
  </button>`;
};

/* 权重条：六轴固定顺序；未计入的轴标 —。 */
S9.gearWeights = (preset) => {
  const max = Math.max(...Object.values(preset.weights));
  return `<div class="s9-gear-weights" role="list" aria-label="按用途权重：${escText(preset.name)}">
    ${S9.GEAR_AXIS.map(a => {
      const w = preset.weights[a.key];
      const on = w != null;
      const width = on ? (w / max * 100) : 0;
      return `<div class="s9-gear-weight" data-on="${on ? 1 : 0}" role="listitem">
        <span class="s9-gear-weight-name">${escText(a.name)}</span>
        <span class="s9-gear-weight-bar" aria-hidden="true"><i style="width: ${width.toFixed(1)}%"></i></span>
        <span class="s9-gear-weight-val s9-mono">${on ? `${Math.round(w * 100)}%` : '—'}</span>
      </div>`;
    }).join('')}
  </div>`;
};

/* ---------- 六轴雷达 ---------- */
S9.gearRadarPoints = (axes, cx, cy, R, r) => axes.map((_, i) => {
  const angle = -Math.PI / 2 + i * 2 * Math.PI / axes.length;
  return [cx + Math.cos(angle) * R * r, cy + Math.sin(angle) * R * r];
}).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

S9.gearRadar = (models, preset) => {
  const axes = S9.gearAxesFor(preset);
  const n = axes.length;
  const cx = 220;
  const cy = 200;
  const R = 118;
  const rings = [.25, .5, .75, 1].map(r => `<polygon class="s9-gear-radar-ring" points="${S9.gearRadarPoints(axes, cx, cy, R, r)}"/>`).join('');
  const spokes = S9.gearRadarPoints(axes, cx, cy, R, 1).split(' ').map(pair => {
    const [x, y] = pair.split(',');
    return `<line class="s9-gear-radar-spoke" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/>`;
  }).join('');
  const labels = axes.map((a, i) => {
    const angle = -Math.PI / 2 + i * 2 * Math.PI / n;
    const x = cx + Math.cos(angle) * R * 1.27;
    const y = cy + Math.sin(angle) * R * 1.27;
    const anchor = x > cx + 8 ? 'start' : x < cx - 8 ? 'end' : 'middle';
    return `<text class="s9-gear-radar-label" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" dominant-baseline="middle">${escText(a.name)}</text>`;
  }).join('');
  const polys = models.map((m, i) => {
    const points = axes.map((a, ai) => {
      const raw = S9.gearValue(m, a.key);
      const v = raw == null ? 0 : S9.gearNormalize(a, raw);
      const angle = -Math.PI / 2 + ai * 2 * Math.PI / n;
      return `${(cx + Math.cos(angle) * R * v).toFixed(1)},${(cy + Math.sin(angle) * R * v).toFixed(1)}`;
    }).join(' ');
    return `<polygon class="s9-gear-radar-poly" data-series="${i}" points="${points}"/>`;
  }).join('');
  const label = `六轴雷达图：${models.map(m => S9.gearFullName(m)).join('、')}；轴为${axes.map(a => a.name).join('、')}。由 gear_score 的归一化值计算。`;
  return `<svg class="s9-gear-radar-svg" viewBox="0 0 440 400" role="img" aria-label="${escText(label)}">
    ${rings}${spokes}${polys}${labels}
  </svg>`;
};

/* ---------- 对比表 ---------- */
S9.gearBest = (models, key, preset) => {
  const axis = key === 'score' ? null : S9.gearAxis(key);
  const values = models.map((m, i) => {
    if (key === 'score') {
      const s = S9.gearScore(m, preset);
      return s.points == null ? null : { i, v: s.points };
    }
    const raw = S9.gearValue(m, key);
    return raw == null ? null : { i, v: S9.gearNormalize(axis, raw) };
  }).filter(Boolean);
  if (values.length < 2) return [];
  const best = Math.max(...values.map(x => x.v));
  return values.filter(x => x.v === best).map(x => x.i);
};

S9.gearCell = (m, key, preset) => {
  if (key === 'tier') return m.tier;
  if (key === 'bands') return m.bands;
  if (key === 'power') return m.power;
  if (key === 'modes') return m.modes;
  if (key === 'highlight') return m.highlight;
  if (key === 'note') return m.note;
  if (key === 'brand') return m.brand;
  if (key === 'narrow') return m.rx ? `${m.rx.narrow} dB（${m.rx.khz} kHz）` : '未收录';
  if (key === 'wide') return m.rx ? `${m.rx.wide} dB` : '未收录';
  if (key === 'noise') return m.rx ? `−${Math.abs(m.rx.noise)} dBm` : '未收录';
  if (key === 'measured') return m.rx ? m.rx.measured : '未收录';
  if (key === 'score') return S9.gearPoints(S9.gearScore(m, preset));
  return '';
};

S9.gearTableRow = (models, row, preset) => {
  if (row.group) {
    return `<tr class="s9-gear-group"><th scope="colgroup" colspan="${models.length + 1}">${escText(row.group)}</th></tr>`;
  }
  const best = row.best ? S9.gearBest(models, row.key, preset) : [];
  const cells = models.map((m, i) => {
    const isBest = best.includes(i);
    return `<td${isBest ? ' class="s9-gear-best"' : ''}>${isBest ? '<i class="s9-gear-best-tag s9-mono">BEST</i>' : ''}${escText(S9.gearCell(m, row.key, preset))}</td>`;
  }).join('');
  return `<tr><th scope="row">${escText(row.label)}</th>${cells}</tr>`;
};

S9.gearTable = (models, preset) => {
  const rows = [
    { group: '器材库 / LIBRARY' },
    { label: '品牌', key: 'brand' },
    { label: '价格档', key: 'tier' },
    { label: '频段', key: 'bands' },
    { label: '功率', key: 'power' },
    { label: '模式', key: 'modes' },
    { group: '接收机实测 / RX · Sherwood' },
    { label: '窄间隔（2–3 kHz）三阶互调动态范围', key: 'narrow', best: true },
    { label: '20 kHz 间隔三阶互调动态范围', key: 'wide', best: true },
    { label: '接收机噪声底', key: 'noise', best: true },
    { label: '实测时间', key: 'measured' },
    { group: '结论与点评 / VERDICT' },
    { label: '加权得分（按用途）', key: 'score', best: true },
    { label: '特点', key: 'highlight' },
    { label: '点评', key: 'note' },
  ];
  return `<table class="s9-tbl s9-gear-table">
    <thead><tr><th scope="col">参数</th>${models.map((m, i) => `<th scope="col"><span class="s9-gear-th">${S9.gearDot(i)}<span><b>${escText(m.brand)}</b><i>${escText(m.model)}</i></span></span></th>`).join('')}</tr></thead>
    <tbody>${rows.map(r => S9.gearTableRow(models, r, preset)).join('')}</tbody>
  </table>`;
};

/* ---------- 实测台账 ---------- */
S9.gearInput = (m, f) => `<div class="s9-gear-field" role="cell">
  <div class="s9-gear-field-head">
    <label for="gear-${m.id}-${f.key}">${escText(f.short)}<span class="s9-gear-field-unit s9-mono">${escText(f.unit)}</span></label>
    <span class="s9-gear-field-badge" data-baseline="${f.baseline ? 1 : 0}" title="${f.baseline ? '有可比基准：可叠加到对比图' : '没有可比基准：只作个人记录'}">${f.baseline ? '叠加' : '记录'}</span>
  </div>
  ${F.input({ id: `gear-${m.id}-${f.key}`, className: 's9-gear-input', placeholder: '—', readonly: true, ariaLabel: `${escText(S9.gearFullName(m))} ${escText(f.name)}`, extra: 'inputmode="decimal"' })}
</div>`;

S9.gearLedgerRow = (m, i) => `<div class="s9-gear-ledger-row" data-series="${i}" role="row">
  <div class="s9-gear-ledger-model" role="cell">
    <div class="s9-gear-ledger-name">${S9.gearDot(i)}<b>${escText(m.brand)}</b><span>${escText(m.model)}</span></div>
    <i class="s9-gear-ledger-date s9-mono">录入于 —</i>
  </div>
  ${S9.GEAR_USER_FIELDS.map(f => S9.gearInput(m, f)).join('')}
  <div class="s9-gear-ledger-act" role="cell">
    ${F.btn('清空', { variant: 'ghost', small: true, noArrow: true, className: 's9-gear-clear', extra: `aria-label="${escText(S9.gearFullName(m))} 清空实测值"` })}
  </div>
</div>`;

/* ---------- 页面板 ---------- */
S9.B.pg_gear = () => {
  const C = S9.GEAR_COUNT;
  const contract = S9.routeDataContract('/gear', 'equipment');
  const defaultModels = S9.GEAR_DEFAULT.selected.map(S9.gearModel);
  const defaultPreset = S9.gearPreset(S9.GEAR_DEFAULT.preset);
  const cat = S9.GEAR_CATEGORIES.find(c => c.key === S9.GEAR_DEFAULT.category);
  const modelsInCat = S9.GEAR.filter(m => m.category === cat.key);
  const allAxes = S9.gearAxesFor(defaultPreset);
  const insufficient = S9.GEAR.find(m => m.id === 'uv-5r');
  const insufficientScore = S9.gearScore(insufficient, S9.gearPreset('contest'));

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-gear-head" ${S9.attrI(1)}>
    <div class="s9-gear-head-main">
      <span class="s9-gear-kicker s9-mono">${S9.GEAR_TEXT.kicker}</span>
      <div class="s9-gear-title-row">
        <h2 class="s9-h s9-gear-title">${S9.GEAR_TEXT.title}</h2>
        <span class="s9-gear-title-en s9-mono">${S9.GEAR_TEXT.en}</span>
        <span class="s9-gear-count s9-mono">${C.models} 台 · ${C.categories} 类 · ${C.picks} 条按用途推荐 · ${C.rx} 台有接收机实测 · ${C.max} 台并排</span>
      </div>
      <p class="s9-gear-sub">${escText(S9.GEAR_TEXT.sub)}</p>
      <p class="s9-gear-intro">${escText(S9.GEAR_TEXT.intro)}</p>
      <div class="s9-gear-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-gear-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-step="1"><b class="s9-mono">01</b>按用途找起点</span>
        <span role="listitem" data-step="2"><b class="s9-mono">02</b>选类别与机型</span>
        <span role="listitem" data-step="3"><b class="s9-mono">03</b>看雷达与得分</span>
        <span role="listitem" data-step="4"><b class="s9-mono">04</b>录自己的实测</span>
      </div>
      <div class="s9-gear-tags">${F.tag('STATIC LIBRARY · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('LOCAL ONLY · 只存本机', { tone: 'green' })}</div>
      <p class="s9-gear-bound"><span class="s9-mono">SCOPE</span>本页只做选购对比与本地实测记录；评测文章的测试条件与主观结论属于 /rig-reviews，仪器仪表属于 /meters，收发信机原理属于 /transceiver。</p>
    </div>
    <div class="s9-gear-head-side">${S9.gearMatrix()}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-gear-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('gear', C.models, '台', '精选机型', '6 类：5 / 4 / 5 / 3 / 3 / 3', 'accent')}
    ${F.readoutCard('gear', C.picks, '条', '按用途推荐', '用途 → 机型 → 理由', 'blue')}
    ${F.readoutCard('gear', C.rx, '台', '有接收机实测', '仅 HF / 便携 · 原表 8 台', 'green')}
    ${F.readoutCard('gear', C.max, '台', '并排上限', '4 条实线 + 我的实测虚线', 'gold')}
  </div>`;

  /* ---------- 01 按用途推荐 ---------- */
  const picks = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="gear-picks-h">按用途推荐：八条选购起点</h3>
    <p class="s9-gear-intro-p">从用途出发的 8 个起点：每条只重复 core 的三字段（用途 / 推荐机型 / 理由），不参与下面的加权得分，也不替代并排对比。机型串按 " / " 拆成 chip 只服务扫读，原文整句仍在「理由」里。</p>
    <div class="s9-gear-picks-grid">${S9.GEAR_PICKS.map(S9.gearPick).join('')}</div>
    <div class="s9-gear-foot">${F.note('8 × 3 = 24 段原文来自 gear::GEAR_PICKS；编号 P1–P8 照 core 行序，只作定位，不是评分或排序。')}</div>
  `, { className: 's9-gear-picks', attrs: `aria-labelledby="gear-picks-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.GEAR_TEXT.picks, `${C.picks} 条 · 用途 → 机型 → 理由`) })}`;

  /* ---------- 02 选机台 ---------- */
  const selectedTray = `<div class="s9-gear-tray" role="list" aria-label="已选机型（对比顺序）">
    <span class="s9-gear-tray-label s9-mono" aria-hidden="true">COMPARE ORDER</span>
    ${defaultModels.map((m, i) => `<span class="s9-gear-tray-slot" data-series="${i}" role="listitem">${S9.gearDot(i)}<b>${escText(S9.gearFullName(m))}</b><i class="s9-mono">S${i + 1}</i></span>`).join('')}
    <span class="s9-gear-tray-count s9-mono">${defaultModels.length} / ${C.max}</span>
  </div>`;

  const select = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="gear-select-h">选机台：类别、机型与用途权重</h3>
    <p class="s9-gear-intro-p">选择类别与机型（最多 ${C.max} 台）并排对比规格与点评。规格取公开且稳定的高层次信息，价格档为相对定位。类别互斥；机型可多选，选中顺序就是雷达与表格的列序；用途预设决定雷达看哪几条轴、加权得分怎么算。权重条按预设的六轴权重画，未计入的轴标 —。</p>
    <div class="s9-gear-step">
      <div class="s9-gear-step-head"><b class="s9-mono">A</b><span>类别</span><i class="s9-mono">6 类 · 互斥</i></div>
      <div class="s9-gear-cats">${S9.GEAR_CATEGORIES.map((c, i) => S9.gearCategory(c, i === 0)).join('')}</div>
    </div>
    <div class="s9-gear-step">
      <div class="s9-gear-step-head"><b class="s9-mono">B</b><span>机型</span><i class="s9-mono">${cat.name} · 已选 ${defaultModels.length} / ${C.max}</i></div>
      <div class="s9-gear-models">${modelsInCat.map(m => S9.gearModelTile(m, S9.GEAR_DEFAULT.selected)).join('')}</div>
      ${selectedTray}
    </div>
    <div class="s9-gear-step">
      <div class="s9-gear-step-head"><b class="s9-mono">C</b><span>按用途加权</span><i class="s9-mono">${defaultPreset.name} · 权重和 = 1 · ${allAxes.length} 轴</i></div>
      <div class="s9-gear-presets">${S9.GEAR_PRESETS.map((p, i) => S9.gearPresetCard(p, i === 0)).join('')}</div>
      ${S9.gearWeights(defaultPreset)}
    </div>
    <div class="s9-gear-foot">${F.note('类别与机型来自 gear::{GEAR, GEAR_CATEGORIES}；权重来自 gear_score::PRESETS（DX .35/.35/.10/.10/.05/.05 等）。「最短/优先」短句是设计标注，不是产品字段。')}</div>
  `, { className: 's9-gear-select', attrs: `aria-labelledby="gear-select-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.GEAR_TEXT.select, `${C.categories} 类 · 最多 ${C.max} 台 · ${C.presets} 个用途预设`) })}`;

  /* ---------- 03 对比台 ---------- */
  const legend = `<ul class="s9-gear-legend" aria-label="雷达图图例">
    ${defaultModels.map((m, i) => `<li>${S9.gearDot(i)}<span>${escText(S9.gearFullName(m))}</span><i class="s9-mono">实线</i></li>`).join('')}
    <li class="s9-gear-legend-dash"><i class="s9-gear-dash" aria-hidden="true"></i><span>我的实测</span><i class="s9-mono">录入后叠加</i></li>
  </ul>`;

  const scoreRows = defaultModels.map((m, i) => {
    const s = S9.gearScore(m, defaultPreset);
    const pts = s.points;
    return `<div class="s9-gear-score" data-series="${i}" role="listitem">
      <div class="s9-gear-score-top">
        <span class="s9-gear-score-name">${S9.gearDot(i)}<b>${escText(S9.gearFullName(m))}</b></span>
        <span class="s9-gear-score-val s9-mono">${pts == null ? '—' : Math.round(pts)}</span>
      </div>
      <div class="s9-gear-score-bar" aria-hidden="true"><i style="width:${pts == null ? 0 : Math.round(pts)}%"></i></div>
      <p class="s9-gear-score-meta">${s.missing.length === 0 ? '缺：无' : `缺：${s.missing.map(a => a.short).join(' · ')}`}<span class="s9-mono">${s.used.length} 轴计入</span></p>
    </div>`;
  }).join('');

  const compare = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="gear-compare-h">对比台：六轴雷达、加权得分与参数表</h3>
    <p class="s9-gear-intro-p">六轴是固定标尺：动态范围 60–115 dB、噪声底 −140…−100 dBm、功率 5–150 W（对数）、频段上限 28–2500 MHz（对数）、模式数 1–8。越靠外越好；该轴无数据时画在圆心。得分只按有数据的轴加权，缺的轴跳过并把权重归一化。</p>
    <div class="s9-gear-compare-top">
      <div class="s9-gear-radar">
        <div class="s9-gear-subhead"><b>六轴雷达图</b><span>本库内可比的固定标尺 · 越靠外越好</span></div>
        ${S9.gearRadar(defaultModels, defaultPreset)}
        ${legend}
      </div>
      <div class="s9-gear-scores">
        <div class="s9-gear-subhead"><b>加权得分（按用途）</b><span>${escText(defaultPreset.name)} · 0–100</span></div>
        <div class="s9-gear-score-list" role="list" aria-label="加权得分">
          ${scoreRows}
        </div>
        <p class="s9-gear-score-foot">${escText(S9.GEAR_SOURCE.formula)}</p>
        <div class="s9-gear-insufficient" role="note">
          <div class="s9-gear-insufficient-head"><span class="s9-mono">依据不足 · 状态示意</span><span class="s9-gear-insufficient-tag s9-mono">竞赛强台</span></div>
          <p><b>${escText(S9.gearFullName(insufficient))}</b> 只有 ${insufficientScore.used.length} 条轴有数据（${insufficientScore.used.map(a => a.name).join(' · ')}），因此不给分。</p>
          <p class="s9-mono">缺：${insufficientScore.missing.map(a => a.short).join(' · ')}</p>
        </div>
      </div>
    </div>
    <div class="s9-gear-tablewrap" tabindex="0" role="region" aria-label="参数对比表（可横向滚动，首列固定）">
      ${S9.gearTable(defaultModels, defaultPreset)}
    </div>
    <p class="s9-gear-tablehint"><span class="s9-mono">SWIPE</span>窄屏时表格在自身框内横向滚动；首列固定，三台逐列对照。</p>
    <div class="s9-gear-tablenotes">
      <p>${escText('本表为客观规格与共识点评整理，不构成购买建议，也未收录具体售价；购买前请以厂商与经销商的最新资料为准。')}</p>
      <p><span class="s9-gear-label">REVIEWS</span>想先看按统一模板写好的结论？ <button type="button" class="s9-gear-link" data-act="go" data-board="pg_rig_reviews">设备评测文章</button></p>
      <p><span class="s9-gear-label">SOURCE</span>高亮 = 该行最好。 ${escText(S9.GEAR_SOURCE.line)} <a href="${S9.GEAR_SOURCE.url}" target="_blank" rel="noopener noreferrer">${S9.GEAR_SOURCE.url}</a></p>
    </div>
    <div class="s9-gear-foot">${F.note('品牌 / 价格档 / 频段 / 功率 / 模式 / 特点 / 点评是库字段；窄间隔 / 宽间隔 / 噪声底 / 实测时间是 gear_rx 原表；得分与「最好」由 gear_score 现场计算。分组行只排列顺序，不改写任何原文。')}</div>
  `, { className: 's9-gear-compare', attrs: `aria-labelledby="gear-compare-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.GEAR_TEXT.compare, `${defaultModels.length} 台 · ${defaultPreset.name} · 实线 = 库 / 原表`) })}`;

  /* ---------- 04 实测台 ---------- */
  const conditions = `<div class="s9-gear-conditions">
    <span class="s9-gear-conditions-label s9-mono">MEASURE CONDITIONS</span>
    <ul>${S9.GEAR_USER_FIELDS.map(f => `<li><b>${escText(f.name)}</b><span>${escText(f.hint)}</span></li>`).join('')}</ul>
  </div>`;

  const measure = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="gear-measure-h">实测台：四项本地实测值</h3>
    <p class="s9-gear-intro-p">录入你自己测的值：有基准的项（噪声底、RMDR）会以同色虚线叠加到对比图上，打分也改用它；没测的项沿用原表。工作电流与相位噪声本库没有可比基准，只作个人记录。数据只写 localStorage 的 gear-measurements，不进任何导出。</p>
    <div class="s9-gear-ledger" role="table" aria-label="本地实测值台账">
      <div class="s9-gear-ledger-head" role="row">
        <span role="columnheader">机型</span>
        ${S9.GEAR_USER_FIELDS.map(f => `<span role="columnheader">${escText(f.name)}</span>`).join('')}
        <span role="columnheader">操作</span>
      </div>
      ${defaultModels.map((m, i) => S9.gearLedgerRow(m, i)).join('')}
    </div>
    ${conditions}
    <div class="s9-gear-measure-states">
      <div class="s9-gear-errorstate" role="note">
        <div class="s9-gear-errorstate-head"><span class="s9-mono">错误态示意</span><span>越界值不保存</span></div>
        <div class="s9-gear-field" data-invalid="1">
          <div class="s9-gear-field-head">
            <label for="gear-error-noise">接收机噪声底</label>
            <span class="s9-gear-field-unit s9-mono">dBm</span>
            <span class="s9-gear-field-badge" data-baseline="1" title="有可比基准：可叠加到对比图">叠加</span>
          </div>
          ${F.input({ id: 'gear-error-noise', className: 's9-gear-input', value: '-200', readonly: true, invalid: true, ariaLabel: '错误态示意：接收机噪声底', extra: 'aria-describedby="gear-error-noise-msg"' })}
          <p class="s9-gear-field-err" id="gear-error-noise-msg" role="alert">请填 -150–-80 之间的数值，未保存</p>
        </div>
      </div>
      <ul class="s9-gear-measure-notes">
        <li>无本地实测 → 不画虚线；得分不带「含你的实测值」。</li>
        <li>半截输入（<span class="s9-mono">-</span> / <span class="s9-mono">1.</span>）只留在草稿，不落库；继续输入不会被格式化覆盖。</li>
        <li>清空 → 四项清空、日期行消失、存储中的这条记录删除。</li>
      </ul>
    </div>
    <div class="s9-gear-foot">${F.note('字段顺序照 gear_user::UserField::ALL；只有噪声底与 RMDR 有可比基准（has_baseline = true），另两项只作个人记录。输入区间：电流 0.1–40 A、噪声底 −150…−80 dBm、RMDR 40–130 dB、相位噪声 −160…−80 dBc/Hz。')}</div>
  `, { className: 's9-gear-measure', attrs: `aria-labelledby="gear-measure-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.GEAR_TEXT.measure, `${C.fields} 项 × ${defaultModels.length} 台 · 只存本机`) })}`;

  /* ---------- 05 页尾 ---------- */
  const tips = `<div class="s9-gear-tips" role="list" aria-label="选购要点">
    ${S9.GEAR_TIPS.map((t, i) => `<div class="s9-gear-tip" role="listitem">
      <span class="s9-gear-tip-no s9-mono" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
      <p>${escText(t)}</p>
    </div>`).join('')}
  </div>`;

  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="gear-after-h">页尾：选购要点、相关主题与自测缺席</h3>
    <div class="s9-gear-after-grid">
      <div class="s9-gear-after-main">
        <div class="s9-gear-subhead"><b>选购要点</b><span>${C.tips} 条 · 原文照录</span></div>
        ${tips}
      </div>
      <div class="s9-gear-after-side">
        <div class="s9-gear-subhead"><b>相关主题</b><span>${C.related} 条 · 静态登记</span></div>
        <div class="s9-gear-related">
          ${S9.GEAR_RELATED.map(r => `<button type="button" class="s9-gear-related-chip" data-act="go" data-board="${r.board}" title="${r.route}">${escText(r.name)}<i class="s9-mono">↗</i></button>`).join('')}
        </div>
        <div class="s9-gear-absence">
          <div class="s9-gear-absence-row"><span class="s9-mono">自测</span><b>未挂载</b><i>topic_quiz::TOPIC_TOPS 没有 /gear，页尾不出现自测块。</i></div>
          <div class="s9-gear-absence-row"><span class="s9-mono">溯源</span><b>页内脚注</b><i>来源 Rob Sherwood（2026-10-08）写在参数表下方；未挂 ProvenanceNote。</i></div>
        </div>
      </div>
    </div>
    <div class="s9-gear-foot">${F.note('6 条要点来自 gear::GEAR_TIPS；4 条相关主题来自 core::related::RELATED。页尾块由路由外壳追加，不属于本页数据契约；本板只标位置，不复制题库题目。')}</div>
  `, { className: 's9-gear-after', attrs: `aria-labelledby="gear-after-h" ${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.GEAR_TEXT.after, `${C.tips} 条要点 · ${C.related} 条相关 · 自测未挂载`) })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['未选机型', '对比区显示「请至少选择一台机型进行对比。」；类别与用途仍可选', '产品状态'],
    ['已选 4 台再点第 5 台', '不加入；顶层错误提示「最多同时对比 4 台，请先取消一台。」', '产品状态'],
    ['有数据轴 < 2', '得分显示「依据不足」+ 提示 + 缺轴列表（UV-5R · 竞赛强台）', '产品状态'],
    ['原表未收录', '对比表对应格「未收录」；实测时间也「未收录」，不拿别的数字凑', '原表口径'],
    ['无本地实测', '不画虚线；得分不带「含你的实测值」', '本地存储'],
    ['录入越界', '输入框 aria-invalid +「请填 min–max 之间的数值，未保存」；存储不改', '输入校验'],
    ['半截输入', '留在草稿，不落库；继续输入不被格式化覆盖', '草稿层'],
    ['清空', '四项清空、日期行消失、存储记录删除', '本地存储'],
    ['雷达轴名随语言变宽', '视口按轴名实宽重建；缺数据的轴画在圆心', '译文层'],
    ['窄屏', '表格内部横向滚动、页面零溢出；台账单列', '版式状态'],
    ['加载 / 错误', '常量恒非空；页面不发请求，没有加载 / 错误态', '必须保持'],
    ['页尾自测', '不出现（TOPIC_TOPS 无 /gear）', '外壳行为'],
    ['相关主题', `${C.related} 条静态登记；跳转后离开本页`, '静态数据'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n === '产品状态' || n === '必须保持' ? 'accent' : '')]);
  const statePanel = F.panel('', '', `
    <div class="s9-panel-body s9-stack">
      ${F.alert('库、推荐、要点与 8 台 RX 实测都是编译期常量，页面不发请求；唯一可空的是本地实测值与用户当前选择。', { tone: 'info' })}
      <div class="s9-gear-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只来自用户选择与本地存储：未选机型、无本地实测、越界输入；库与推荐恒非空，无 RX 的机型在表里显示「未收录」。')}
    </div>
  `, { className: 's9-gear-states-panel', rawBody: true, head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态库 + 本地录入`) });

  /* ---------- 版式 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-gear-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-gear-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-gear-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 380px 机型矩阵；4 项读数一行；01 推荐 2 列；02 类别 6 列、机型 5 列、权重两列；03 雷达 + 得分两列，表 4 列；04 台账 6 列；05 要点 + 相关两列。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，矩阵整宽且 ≤ 460px；01 推荐 2 列；02 类别 3 列、机型 2 列、权重 1 列；03 雷达与得分纵排，表内横向滚动；04 台账表头隐藏、行变 2×2 卡。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2；01 推荐 1 列；02 类别 2 列、机型 1 列；03 雷达整宽、得分单列；04 台账单列；05 单列。长句换行不截断。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构与 23 台 / 8 条推荐 / 6 条要点；雷达、矩阵与表按容器缩放，表格只在自身框内横向滚动，页面无横向滚动。')}
    </div>
    <div class="s9-gear-layouts-foot">${F.note('本页有输入与本地存储，但没有加载 / 错误态；「状态」只有选择、得分依据、输入校验与版式重排。')}</div>
  `, { className: 's9-gear-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个表格滚动') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-gear-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), `路径 / 标题 / 副标题 / 图标 box / 分组 设备·测量 / 签名 read`, 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('器材库'), `${C.models} 台 × ${C.categories} 类：品牌 / 型号 / 类别 / 价格档 / 频段 / 功率 / 模式 / 特点 / 点评`, 'ham_web_core::gear::GEAR', F.badge('静态数据', 'accent')],
          [F.mono('按用途推荐'), `${C.picks} 条 × 3 字段：用途 / 推荐机型 / 理由`, 'ham_web_core::gear::GEAR_PICKS', F.badge('静态数据', 'accent')],
          [F.mono('选购要点'), `${C.tips} 条`, 'ham_web_core::gear::GEAR_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('接收机实测'), `${C.rx} 台 × 4 指标（宽 / 窄 / 间隔 / 噪声底）+ 实测时间`, 'data/gear-rx.txt · gear_rx::for_gear', F.badge('原表数据', 'accent')],
          [F.mono('六轴与标尺'), `6 轴：动态范围 60–115 dB · 噪声底 −140…−100 dBm · 功率 5–150 W（log）· 频段 28–2500 MHz（log）· 模式 1–8`, 'gear_score::Axis', F.badge('静态标尺')],
          [F.mono('加权预设'), `${C.presets} 个：追稀有台 / 竞赛强台 / 野外便携 / 卫星通联，权重和 = 1`, 'gear_score::PRESETS', F.badge('静态数据', 'accent')],
          [F.mono('缺数据策略'), '缺轴跳过、权重按有数据轴重新归一化；有数据轴 < 2 → 依据不足', 'gear_score::score', F.badge('必须保持')],
          [F.mono('用户实测'), `${C.fields} 项：2 项有基准（噪声底 / RMDR）+ 2 项仅记录（电流 / 相位噪声）`, 'gear_user · localStorage gear-measurements', F.badge('本地数据 · 可为空')],
          [F.mono('对比上限'), `${C.max} 台`, 'gear/mod.rs MAX_COMPARE', F.badge('必须保持')],
          [F.mono('站内搜索'), `${C.search} 条：${C.models} 机型 + ${C.picks} 推荐 + ${C.tips} 要点`, 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.i18n} 个去重词条经 kt_tracked 挂知识库词典（en / es）；品牌与型号不译`, 'data/knowledge-i18n/{en,es}/gear.json', F.badge('译文层')],
          [F.mono('空态策略'), '未选机型提示；无 RX 显示「未收录」；本地实测默认空；输入越界不保存', 'crates/core 常量 + 页面状态', F.badge('必须保持')],
          [F.mono('写入边界'), '只写 gear-measurements；不写 URL、不发请求', '页面只读 + 本地存储', F.badge('只读')],
          [F.mono('相邻页面'), '/rig-reviews 评测文章；/meters 仪表；/transceiver 收发信机；/receiver 接收机指标；/power-supply 电源供应', 'core::related::RELATED · 页面脚注', F.badge('边界')],
          [F.mono('页尾'), `相关主题 ${C.related} 条；自测未挂载（TOPIC_TOPS 无 /gear）；未挂 ProvenanceNote`, 'main_content.rs · core::related', F.badge('外壳行为')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`本板默认值：HF 三机（IC-7300 / FT-891 / FT-710）+ 追稀有台；雷达半径与得分由本文件按 gear_score 公式计算（71 / 53 / 74），不是手写读数。用户实测默认留空。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；区块英文小标（MODEL MATRIX / USE-CASE BRIEFS 等）是设计标注，不是产品译文。')}
  `, { className: 's9-gear-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 推荐表第一行', '页头身份 + **机型矩阵 23 台 / 6 类** + 4 项读数 + 四步读法'],
    ['结构', '推荐表 → 一张 2216px 的参数卡 → 要点', '**01 推荐 → 02 选机 → 03 对比 → 04 实测 → 05 页尾**，按「用途 → 选择 → 对比 → 记录」重排'],
    ['推荐', '8 行表格（移动端 720px 横向滚）', '**8 张用途卡**：P1–P8 / 用途 / 机型 chip / 原句理由；移动端单列'],
    ['选机', '6 个类别 chip + 机型 chip + 4 个预设 chip', '**A 类别 / B 机型瓦片 / C 用途权重条**；机型瓦片带品牌、价格档与 RX 标'],
    ['对比', '雷达图 + 得分行 + 12 行表', '**雷达 + 得分台账并排**；表格分「器材库 / 接收机实测 / 结论与点评」三组'],
    ['实测', '3 台 × 4 输入框的大卡（约 1100px）', '**6 列实测台账**：一行一台、四项并排；平板 / 手机变 2×2 卡'],
    ['页尾', '要点 6 条 + 相关主题 4 条', '位置不变；补「自测未挂载 / 来源脚注」说明'],
    ['手机', '推荐表与参数表 720px 横向滚；文档 5167px', '推荐卡单列；表格只在自身框内滚动；台账单列；**页面零横向滚动**'],
    ['视觉', '通用知识页表格 + SVG 雷达', '仪表 / 台账语言：矩阵槽、系列色、权重条、BEST 高亮、虚线图例；全部带可见口径'],
    ['能力', '23 台 + 8 推荐 + 6 要点 + 本地实测', '**一条不多**：无筛选 / 排序 / 收藏 / 详情 / 导出 / 计算公式；仍只写 gear-measurements'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-gear-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-gear-page-redesign.md §1.2、§8；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-gear-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-gear-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 矩阵 + 读数 + 读法）→ 01 推荐 → 02 选机 → 03 对比 → 04 实测 → 05 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.frame · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note · F.btn · F.mono'],
          ['差异清单', `本页 = ${C.models} 台 × 9 字段 + ${C.picks} 条推荐 + ${C.rx} 台 RX 实测 + ${C.presets} 个预设 + ${C.fields} 项本地实测；无筛选 / 排序 / 收藏 / 详情 / 导出 / 计算公式。`],
          ['相邻页面', '/rig-reviews 评测文章；/meters 仪表；/transceiver 收发信机；/receiver 接收机指标；/power-supply 电源供应；/beginner 新手入门。'],
          ['覆盖路由', '/gear · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-gear-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · EQUIPMENT', 'equipment 族 · 选购对比 + 本地实测') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-gear-page">
    ${head}
    ${readout}
    ${picks}
    ${select}
    ${compare}
    ${measure}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
