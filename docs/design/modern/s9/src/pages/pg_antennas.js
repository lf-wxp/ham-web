/* S9 CONSOLE · s9/src/pages/pg_antennas.js · 天线型式（/antennas）页面级板
   功能基线：crates/app/src/pages/antennas/{pixel.rs, antenna_card.rs}
   + crates/core/src/antennas.rs::{ANTENNAS, ANTENNA_THEORY}
   + 路由外壳追加的「自测 3 题」（/antennas → 天线）与「相关主题」6 条。
   版面：页头（身份 + 增益量级尺 + 4 项读数）→ 01 型式册（6 族 21 型）
        → 02 用途索引 → 03 理论要点 → 04 页尾位置
        → 状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考。

   产品能力一条不多：21 种型式的名称 / 缩写 / 增益 / 适用 / 简述 / 示意简图
   + 6 条理论要点 + 页尾外壳块（自测 3 题 / 相关主题 6 条）。
   所有字段都是 crates/core 的逐字快照；族分组、增益区间、用途索引只是呈现派生，
   原文仍逐条显示在卡上。真实口径与差异见 docs/design/modern/s9-antennas-page-redesign.md。 */

/* ---------- 数据：族（core 文件顶部注释的「从基础到专用」顺序） ---------- */

S9.AN_FAMILIES = [
  {
    key: 'dipole', no: 'F1', name: '基础偶极类', short: '基础偶极', en: 'DIPOLE', tone: 'accent',
    note: '半波的五种变体：中心馈电、折合、垂直、倒 V、端馈；增益几乎落在同一条线上。',
  },
  {
    key: 'vertical', no: 'F2', name: '全向垂直类', short: '全向垂直', en: 'VERTICAL', tone: 'green',
    note: '单根垂直振子加地网或短路支节；全向、低仰角。手台与车台的数值不能同日而语。',
  },
  {
    key: 'directional', no: 'F3', name: '定向与高增益类', short: '定向增益', en: 'DIRECTIONAL', tone: 'blue',
    note: '按单元数、反射面与螺旋绕法换方向性；从 5 dBi 一直到 30 dBi 以上。',
  },
  {
    key: 'loop', no: 'F4', name: '环与接收类', short: '环与接收', en: 'LOOP & RX', tone: 'violet',
    note: '环的三种尺寸：全波环约 3 dBi、磁环 -10–0 dBi、K9AY -25–-15 dBi。',
  },
  {
    key: 'travel', no: 'F5', name: '行波与长线类', short: '行波长线', en: 'TRAVELING WAVE', tone: 'gold',
    note: '不做谐振的长导线；终端吸收电阻换来带宽，代价是效率与占地。',
  },
  {
    key: 'ref', no: 'F6', name: '参考基准', short: '参考基准', en: 'REFERENCE', tone: 'muted',
    note: '只作 dBi 的定义值，现实中并不存在。',
  },
];

/* ---------- 数据：21 种型式（name / abbr / gain / usage / desc / svg 逐字照录）
   band 是呈现派生：把 gain 文本里的量级归到同一条 -25…+30 dBi 轴上。
   relative: 相对增量（+3 dB），不落尺；open: 上端开口（30 dBi+）。
   band 只画区间，不改写 gain 原文。 ---------- */

S9.AN_TYPES = [
  {
    fam: 'dipole', name: '半波偶极天线', abbr: 'DP', gain: '约 2.15 dBi', usage: 'HF 远距离基础天线',
    desc: '总长约半个波长、从中间馈电的基础天线，输入阻抗约 73Ω。',
    band: [[2.15, 2.15]],
    svg: '<line x1="10" y1="30" x2="46" y2="30"/><line x1="54" y1="30" x2="90" y2="30"/><line x1="50" y1="30" x2="50" y2="52"/><line x1="44" y1="52" x2="56" y2="52"/>',
  },
  {
    fam: 'dipole', name: '折合偶极天线', abbr: 'FoldDP', gain: '约 2.15 dBi（与半波偶极相同）', usage: '带宽较宽的基础天线',
    desc: '把偶极两端连成回路的折合振子，输入阻抗约 300Ω，带宽明显宽于普通偶极，常用来覆盖整个波段。',
    band: [[2.15, 2.15]],
    svg: '<line x1="18" y1="20" x2="82" y2="20"/><line x1="18" y1="30" x2="82" y2="30"/><line x1="18" y1="20" x2="18" y2="30"/><line x1="82" y1="20" x2="82" y2="30"/><line x1="50" y1="30" x2="50" y2="44"/><line x1="42" y1="44" x2="58" y2="44"/>',
  },
  {
    fam: 'dipole', name: '半波垂直偶极天线', abbr: 'VDP', gain: '约 2.15 dBi（自由空间）', usage: '低仰角 DX、场地受限',
    desc: '把半波偶极竖直架设、从中间馈电，垂直极化、辐射仰角低，适合 DX；不需要地网，但架设高度要求高。',
    band: [[2.15, 2.15]],
    svg: '<line x1="50" y1="8" x2="50" y2="26"/><line x1="50" y1="34" x2="50" y2="52"/><line x1="42" y1="30" x2="58" y2="30"/>',
  },
  {
    fam: 'dipole', name: '倒 V 天线', abbr: 'Inv-V', gain: '约 2 dBi（顶点够高时）', usage: '野外架设、应急通信',
    desc: '半波偶极两端下垂成倒 V，只需一根支撑杆，顶点宜在 0.25λ 以上；辐射略向上，兼顾近距与 DX。',
    band: [[2, 2]],
    svg: '<line x1="50" y1="10" x2="16" y2="46"/><line x1="50" y1="10" x2="84" y2="46"/><line x1="50" y1="10" x2="50" y2="52"/><line x1="42" y1="52" x2="58" y2="52"/>',
  },
  {
    fam: 'dipole', name: '端馈半波天线', abbr: 'EFHW', gain: '约 2.15 dBi（多波段可用）', usage: '便携、SOTA / POTA',
    desc: '从半波振子的一端馈电，对地网和架设高度不敏感；端馈阻抗在千欧量级，必须配 49:1 或 64:1 不平衡变压器。',
    band: [[2.15, 2.15]],
    svg: '<rect x="6" y="22" width="10" height="8"/><line x1="16" y1="26" x2="88" y2="26"/><line x1="11" y1="30" x2="11" y2="46"/><line x1="4" y1="46" x2="18" y2="46"/>',
  },
  {
    fam: 'vertical', name: '地网天线', abbr: 'GP', gain: '约 0–3 dBi（理想导电地理论上限 5.15 dBi）', usage: 'VHF/UHF 全向，基地台与中继',
    desc: '四分之一波长垂直振子加若干地网，全向、低仰角，俗称垂直天线；地网不足时增益会明显下降。',
    band: [[0, 3]],
    svg: '<line x1="50" y1="6" x2="50" y2="48"/><line x1="50" y1="48" x2="30" y2="56"/><line x1="50" y1="48" x2="70" y2="56"/><line x1="50" y1="48" x2="50" y2="56"/>',
  },
  {
    fam: 'vertical', name: '鞭状天线', abbr: 'Whip', gain: '车台 2–4 dBi；手台橡胶天线约 -5~0 dBi', usage: '手台 / 车台',
    desc: '单根垂直导体，常见于手台和车台，便于携带与移动。手台的短橡胶天线效率很低，与车台不能同日而语。',
    band: [[-5, 0], [2, 4]],
    svg: '<line x1="50" y1="6" x2="50" y2="48"/><line x1="42" y1="48" x2="58" y2="48"/><line x1="42" y1="54" x2="58" y2="54"/>',
  },
  {
    fam: 'vertical', name: 'J 型天线', abbr: 'J-Pole', gain: '约 2–3 dBi', usage: '2m / 70cm 基地台',
    desc: '半波辐射体加一根四分之一波长短路支节做匹配，不用地网、结构简单，常用于 2m/70cm 基地台。',
    band: [[2, 3]],
    svg: '<line x1="42" y1="8" x2="42" y2="52"/><line x1="54" y1="28" x2="54" y2="52"/><line x1="42" y1="52" x2="54" y2="52"/><line x1="54" y1="44" x2="64" y2="44"/>',
  },
  {
    fam: 'directional', name: '八木天线', abbr: 'YAGI', gain: '5–15 dBi（2 单元约 6、3 单元 7–8、4 单元 8.5–9.5、6 单元 10–11 dBi）', usage: 'DX 与定向通联',
    desc: '有源振子加反射器与若干引向器组成的定向天线，增益高、前后比大（3–4 单元典型 F/B 15–20 dB，优质设计可达 25 dB）；超过 15 dBi 多属堆叠阵或 UHF 长阵。',
    band: [[5, 15]],
    svg: '<line x1="18" y1="10" x2="18" y2="50"/><line x1="38" y1="10" x2="38" y2="50"/><line x1="54" y1="14" x2="54" y2="46"/><line x1="68" y1="18" x2="68" y2="42"/><line x1="82" y1="22" x2="82" y2="38"/><line x1="18" y1="30" x2="82" y2="30"/>',
  },
  {
    fam: 'directional', name: '对数周期天线', abbr: 'LPDA', gain: '5–12 dBi', usage: '宽带监测、DX',
    desc: '振子长度和间距按比例递增，宽频带定向天线。',
    band: [[5, 12]],
    svg: '<line x1="15" y1="8" x2="15" y2="52"/><line x1="30" y1="14" x2="30" y2="46"/><line x1="45" y1="20" x2="45" y2="40"/><line x1="60" y1="24" x2="60" y2="36"/><line x1="75" y1="28" x2="75" y2="32"/><line x1="15" y1="30" x2="75" y2="30"/>',
  },
  {
    fam: 'directional', name: '抛物面天线', abbr: 'Dish', gain: '15–30 dBi+', usage: '微波 / EME',
    desc: '用抛物面反射器聚焦电波的高增益天线，用于微波和 EME。',
    band: [[15, 30]], open: true,
    svg: '<path d="M 18 8 Q 55 58 82 8"/><circle cx="55" cy="24" r="3"/><line x1="55" y1="27" x2="55" y2="34"/>',
  },
  {
    fam: 'directional', name: '螺旋天线', abbr: 'Helix', gain: '10–15 dBi（轴向模式）', usage: '业余卫星、圆极化',
    desc: '导线绕成螺旋，轴向模式辐射圆极化波、频带较宽，常用于姿态会变化的业余卫星通信。',
    band: [[10, 15]],
    svg: '<ellipse cx="32" cy="16" rx="7" ry="4"/><ellipse cx="46" cy="26" rx="7" ry="4"/><ellipse cx="60" cy="36" rx="7" ry="4"/><line x1="32" y1="16" x2="46" y2="26"/><line x1="46" y1="26" x2="60" y2="36"/><line x1="32" y1="16" x2="20" y2="10"/>',
  },
  {
    fam: 'directional', name: '天线阵列', abbr: 'Array', gain: '单元加倍约 +3 dB（同相合成）', usage: '堆叠增益、压低辐射仰角',
    desc: '多个单元按约 0.5–1λ 间距同相馈电：垂直堆叠压低仰角、水平排布窄化波束；单元越多波束越窄。',
    relative: true,
    svg: '<line x1="24" y1="12" x2="76" y2="12"/><line x1="24" y1="30" x2="76" y2="30"/><line x1="24" y1="48" x2="76" y2="48"/><line x1="50" y1="12" x2="50" y2="56"/><line x1="44" y1="56" x2="56" y2="56"/>',
  },
  {
    fam: 'loop', name: '环形天线', abbr: 'Loop', gain: '全波环（周长约 1λ）约 3 dBi；测向用小环远低于 0 dBi', usage: '测向、便携接收',
    desc: '导线绕成环状，方向性明显，常用于测向。周长 1λ 的全波环有约 3 dBi 方向性增益；测向用的小环效率极低，不能按同一数值看待。',
    band: [[3, 3]],
    svg: '<circle cx="50" cy="30" r="20"/><line x1="50" y1="50" x2="50" y2="56"/><line x1="42" y1="56" x2="58" y2="56"/>',
  },
  {
    fam: 'loop', name: '磁环天线', abbr: 'MagLoop', gain: '约 -10~0 dBi（效率很低，视直径/波长比与工艺）', usage: '空间受限 / 阳台',
    desc: '周长远小于波长的小型环天线，带宽很窄、需精细调谐。',
    band: [[-10, 0]],
    svg: '<circle cx="50" cy="30" r="10"/><line x1="50" y1="40" x2="50" y2="56"/><line x1="42" y1="56" x2="58" y2="56"/>',
  },
  {
    fam: 'loop', name: 'K9AY 接收环', abbr: 'K9AY', gain: '约 -25~-15 dBi（需低噪声前置放大）', usage: '低波段接收、方向可切换',
    desc: '端接的小型环形接收天线，用继电器切换端接方向即可换向，噪声低，专用于 160/80m 接收。',
    band: [[-25, -15]],
    svg: '<path d="M 50 10 L 76 44 L 24 44 Z"/><line x1="50" y1="10" x2="50" y2="54"/><line x1="24" y1="44" x2="16" y2="52"/>',
  },
  {
    fam: 'travel', name: '长线天线', abbr: 'LongWire', gain: '1–5 dBi', usage: '野外简易架设',
    desc: '长度为多个波长的单根导线天线，架设简单。',
    band: [[1, 5]],
    svg: '<path d="M 10 14 L 90 46"/><line x1="10" y1="14" x2="10" y2="52"/>',
  },
  {
    fam: 'travel', name: '行波天线（T2FD）', abbr: 'T2FD', gain: '约 0–3 dBi（低于全尺寸天线）', usage: '宽带 HF、便携与固定',
    desc: '终端接吸收电阻的宽带行波天线，没有自然谐振点、全 HF 段驻波平坦；代价是效率低、需要较大的架设空间。',
    band: [[0, 3]],
    svg: '<line x1="16" y1="18" x2="70" y2="38"/><rect x="70" y="34" width="10" height="8"/><line x1="80" y1="38" x2="80" y2="50"/><line x1="71" y1="50" x2="89" y2="50"/><line x1="16" y1="18" x2="16" y2="10"/>',
  },
  {
    fam: 'travel', name: '菱形天线', abbr: 'Rhombic', gain: '10–20 dBi', usage: 'HF 远距离固定台',
    desc: '四根长导线拉成菱形、远端接电阻的行波定向天线，增益高、频带宽，但占地极大，只适合固定台。',
    band: [[10, 20]],
    svg: '<path d="M 10 30 L 38 10 L 68 30 L 38 50 Z"/><line x1="2" y1="30" x2="10" y2="30"/><rect x="68" y="26" width="10" height="8"/><line x1="78" y1="30" x2="86" y2="30"/>',
  },
  {
    fam: 'travel', name: '贝伐列奇天线', abbr: 'Beverage', gain: '约 -10~0 dBi（接收为主）', usage: '低波段 DX 接收',
    desc: '贴近地面、长数百米的单根行波导线，沿导线方向单向接收、噪声低，长度通常要一至数个波长，几乎只用于接收。',
    band: [[-10, 0]],
    svg: '<line x1="10" y1="36" x2="90" y2="36"/><line x1="16" y1="36" x2="16" y2="50"/><line x1="50" y1="36" x2="50" y2="50"/><line x1="84" y1="36" x2="84" y2="50"/><rect x="2" y="32" width="8" height="8"/>',
  },
  {
    fam: 'ref', name: '各向同性天线', abbr: 'Isotropic', gain: '0 dBi（定义值）', usage: '理论基准、计算参考',
    desc: '向所有方向均匀辐射的理想点源，现实中并不存在，只作为 dBi 增益的参考基准。',
    band: [[0, 0]],
    svg: '<circle cx="50" cy="30" r="6"/><line x1="50" y1="22" x2="50" y2="8"/><line x1="50" y1="38" x2="50" y2="52"/><line x1="42" y1="30" x2="24" y2="30"/><line x1="58" y1="30" x2="76" y2="30"/><line x1="42" y1="23" x2="30" y2="14"/><line x1="58" y1="23" x2="70" y2="14"/><line x1="42" y1="37" x2="30" y2="46"/><line x1="58" y1="37" x2="70" y2="46"/>',
  },
];

/* ---------- 数据：6 条理论要点（逐字照录 core） ---------- */

S9.AN_THEORY = [
  { term: '近场与远场', formula: 'r = 2D²/λ', desc: '天线近场边界约 r = 2D²/λ（D 为天线最大尺寸）。近场能量尚未完全形成辐射波，方向图与增益必须在远场测量才准确。' },
  { term: '天线 Q 与带宽', formula: '1/Q', desc: '电小天线 Q 值高、带宽窄（分数带宽约 1/Q）。缩小尺寸必然牺牲带宽与效率，这是小型天线的根本限制。' },
  { term: '效率与增益', formula: '增益 = 方向性 × 效率', desc: '增益 = 方向性 × 效率。地面、导体与匹配网络的损耗都会降低效率——增益高的天线未必辐射效率高。' },
  { term: '有效面积', formula: 'Ae = G·λ² / (4π)', desc: '接收天线把空间功率密度转换为可用功率的能力：Ae = G·λ² / (4π)。同一增益下频率越高，有效面积越小。' },
  { term: '噪声温度与 G/T', formula: 'dB/K', desc: '接收系统灵敏度常用 G/T（增益 ÷ 系统噪声温度，dB/K）衡量；天线噪声温度（天空、地面、损耗）往往是系统噪声的主要来源。' },
  { term: '互耦与阵列', formula: '0.5–1λ', desc: '阵列单元之间存在互耦，会改变各单元阻抗与方向图；间距过密耦合强、过疏易生栅瓣，通常取 0.5–1λ。' },
];

/* ---------- 数据：用途索引（按「适用」原文归类，只做页内定位，不表示推荐） ---------- */

S9.AN_PICK = [
  { q: '要定向增益？', note: '增益随单元数或反射面上升', items: ['YAGI', 'LPDA', 'Rhombic', 'Dish', 'Helix'] },
  { q: '空间受限？', note: '小型环、垂直架设或不占地网', items: ['MagLoop', 'VDP', 'J-Pole', 'Whip'] },
  { q: '要便携架设？', note: '单杆、单线或野外简易', items: ['EFHW', 'Inv-V', 'LongWire', 'T2FD'] },
  { q: '只想接收？', note: '低波段接收与测向', items: ['K9AY', 'Beverage', 'Loop'] },
];

S9.AN_TEXT = {
  title: '天线型式',
  en: 'ANTENNA TYPES',
  kicker: 'ANTENNA / TYPE ATLAS',
  subtitle: '常见业余天线 · 示意简图 · 简要说明',
  gauge: '增益量级',
  gain: '增益',
  usage: '适用',
  register: '01 型式册 / TYPE REGISTER',
  picker: '02 用途索引 / BY USE',
  theoryTitle: '03 理论要点 / READING RULES',
  after: '04 页尾 / AFTER',
};

/* ---------- 派生 ---------- */

S9.anDomain = { lo: -25, hi: 30 };
S9.anPct = (v) => ((v - S9.anDomain.lo) / (S9.anDomain.hi - S9.anDomain.lo)) * 100;
S9.anType = (abbr) => S9.AN_TYPES.find((t) => t.abbr === abbr);
S9.anFamilyTypes = (key) => S9.AN_TYPES.filter((t) => t.fam === key);
S9.anSlug = (abbr) => `an-${abbr.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

/* 族级增益跨度：取该族所有落尺区间的并集；只有相对值的族写「相对」。 */
S9.anFamSpan = (key) => {
  const bands = S9.anFamilyTypes(key).flatMap((t) => t.band || []);
  if (!bands.length) return '相对 +3 dB';
  const lo = Math.min(...bands.map((b) => b[0]));
  const hi = Math.max(...bands.map((b) => b[1]));
  return lo === hi ? `${lo} dBi` : `${lo}–${hi} dBi`;
};

/* ---------- 渲染：增益条（页头尺与卡片共用同一刻度） ---------- */

S9.anBars = (t) => {
  if (t.relative || !t.band) return '';
  return t.band.map(([lo, hi]) => {
    const left = S9.anPct(lo);
    const dot = lo === hi;
    const width = dot ? 0 : S9.anPct(hi) - left;
    return `<i class="s9-an-bar"${dot ? ' data-dot="1"' : ''}${t.open ? ' data-open="1"' : ''} style="left:${left.toFixed(2)}%;${dot ? '' : `width:${width.toFixed(2)}%;`}"></i>`;
  }).join('');
};

/* 页头尺：6 行族，行内是该族每一条增益区间；零线贯穿全尺。
   只有相对增量的型式（天线阵列）不落尺，尺脚已经写明原因。 */
S9.anRuler = () => {
  const rows = S9.AN_FAMILIES.map((f) => {
    const types = S9.anFamilyTypes(f.key);
    return `<div class="s9-an-rrow" data-fam="${f.key}">
      <span class="s9-an-rlabel">${escText(f.short)}</span>
      <span class="s9-an-rtrack">${types.map(S9.anBars).join('')}<i class="s9-an-zero" aria-hidden="true"></i></span>
      <span class="s9-an-rcount s9-mono">×${types.length}</span>
    </div>`;
  }).join('');
  const ticks = [-20, -10, 0, 10, 20, 30].map((v) => `<span class="s9-an-tick" style="left:${S9.anPct(v)}%"><i></i><b class="s9-mono">${v}</b></span>`).join('');
  const label = '增益量级尺：横轴 -25 到 +30 dBi。基础偶极 5 型集中在约 2 dBi；全向垂直 3 型约 -5 到 4 dBi；定向与高增益 5 型约 5 到 30 dBi；环与接收 3 型约 -25 到 3 dBi；行波与长线 4 型约 -10 到 20 dBi；参考基准 1 型为 0 dBi。区间按 core 增益文本归类，只表示量级，原文仍逐条列出。天线阵列 +3 dB 是相对增量，不落尺。';
  return `<div class="s9-an-ruler" role="img" aria-label="${escText(label)}">
    <div class="s9-an-ruler-head">
      <span>${escText(S9.AN_TEXT.gauge)} / GAIN</span>
      <span class="s9-mono">-25 … +30 dBi</span>
    </div>
    <div class="s9-an-ruler-rows">${rows}</div>
    <div class="s9-an-axis">${ticks}</div>
    <div class="s9-an-ruler-foot">条 = 增益区间 · 点 = 单值 · 阵列 +3 dB 为相对增量，不落尺</div>
  </div>`;
};

S9.anReadout = (value, unit, label, sub) => F.readoutCard('an', value, unit, label, sub, null, {
  className: 's9-an-readout',
  plainValue: true,
  labelTag: 'div',
  subTag: 'div',
  role: false,
});

/* ---------- 渲染：01 型式册 ---------- */

S9.anCard = (t) => `<article class="s9-an-card" id="${S9.anSlug(t.abbr)}" data-an-card="${escText(t.abbr)}" data-fam="${t.fam}" tabindex="-1" aria-labelledby="${S9.anSlug(t.abbr)}-name">
  <div class="s9-an-card-top">
    <div class="s9-an-svg" role="img" aria-label="${escText(t.name)}示意简图">
      <svg viewBox="0 0 100 60" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${t.svg}</svg>
    </div>
    <div class="s9-an-id">
      <h4 class="s9-an-name" id="${S9.anSlug(t.abbr)}-name">${escText(t.name)}</h4>
      <div class="s9-an-abbr s9-mono">${escText(t.abbr)}</div>
      <div class="s9-an-use"><span class="s9-label">${escText(S9.AN_TEXT.usage)}</span>${escText(t.usage)}</div>
    </div>
  </div>
  <div class="s9-an-gain${t.relative ? ' s9-an-gain--rel' : ''}">
    <div class="s9-an-gain-head"><span class="s9-label">${escText(S9.AN_TEXT.gain)}</span><span class="s9-an-gain-text">${escText(t.gain)}</span></div>
    ${t.relative
      ? '<div class="s9-an-relrow s9-mono">+3 dB · 相对增量，不落尺</div>'
      : `<div class="s9-an-gbar" aria-hidden="true">${S9.anBars(t)}<i class="s9-an-zero"></i></div>`}
  </div>
  <p class="s9-an-desc">${escText(t.desc)}</p>
</article>`;

S9.anFamily = (f) => {
  const types = S9.anFamilyTypes(f.key);
  const span = S9.anFamSpan(f.key);
  return `<section class="s9-an-family" data-fam="${f.key}" aria-label="${escText(f.name)}">
    <div class="s9-an-fhead">
      <span class="s9-an-fno s9-mono">${f.no}</span>
      <h3 class="s9-an-fname">${escText(f.name)}</h3>
      <span class="s9-an-fen s9-mono">${f.en}</span>
      <span class="s9-an-fmeta"><b>${types.length}</b> 型 · 增益 ${span}</span>
    </div>
    <p class="s9-an-fnote">${escText(f.note)}</p>
    <div class="s9-an-grid">${types.map(S9.anCard).join('')}</div>
  </section>`;
};

/* ---------- 渲染：02 用途索引 ---------- */

S9.anPickRow = (row) => `<div class="s9-an-pickrow">
  <div class="s9-an-pickq"><h3>${escText(row.q)}</h3><span>${escText(row.note)}</span></div>
  <div class="s9-an-pickchips">${row.items.map((abbr) => {
    const t = S9.anType(abbr);
    return F.btn(`${escText(t.name)} <i class="s9-mono">${escText(t.abbr)}</i>`, {
      variant: 'outline', small: true, noArrow: true, act: 'an-jump', data: { an: abbr },
      extra: `aria-label="跳到 ${escText(t.name)}"`,
    });
  }).join('')}</div>
</div>`;

/* ---------- 页面板 ---------- */

S9.B = S9.B || {};
S9.B.pg_antennas = () => {
  const contract = S9.routeDataContract('/antennas', 'antennas');
  const count = S9.AN_TYPES.length;
  const famCount = S9.AN_FAMILIES.length;
  const theoryCount = S9.AN_THEORY.length;
  const jumpCount = S9.AN_PICK.reduce((total, row) => total + row.items.length, 0);
  const spanLo = S9.anDomain.lo;
  const spanHi = S9.anDomain.hi;

  const head = `<div class="s9-an-head" ${S9.attrI(1)}>
    <div class="s9-an-head-main">
      <span class="s9-an-kicker s9-mono">${S9.AN_TEXT.kicker}</span>
      <div class="s9-an-title-row">
        <h2 class="s9-h s9-an-title">${escText(S9.AN_TEXT.title)}</h2>
        <span class="s9-an-title-en s9-mono">${S9.AN_TEXT.en}</span>
        <span class="s9-an-count s9-mono">${count} 型式 · ${famCount} 族 · ${theoryCount} 条理论要点</span>
      </div>
      <p class="s9-an-sub">${escText(S9.AN_TEXT.subtitle)}</p>
      <p class="s9-an-scope">本页 = ${count} 种常见业余天线型式的示意简图、增益参考、典型用途与简述，加 ${theoryCount} 条天线理论要点。型式按 core 的顺序分 ${famCount} 族（5 / 3 / 5 / 3 / 4 / 1）；增益以每条原文为准，尺上的区间只是把文本里的量级画在同一条 ${spanLo}…+${spanHi} dBi 轴上。页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
      <div class="s9-an-tags">${F.tag('静态 · 离线', { tone: 'accent' })}${F.tag(`${count} 型式 · ${famCount} 族`, { tone: 'blue' })}${F.tag('原文照录')}</div>
    </div>
    <div class="s9-an-head-side">${S9.anRuler()}</div>
  </div>
  <div class="s9-an-readouts" ${S9.attrI(2)}>
    ${S9.anReadout(count, '型', '天线型式', `${famCount} 族 · 全表`)}
    ${S9.anReadout(famCount, '族', '族', '基础偶极 → 参考基准')}
    ${S9.anReadout(theoryCount, '条', '理论要点', '读表口径')}
    ${S9.anReadout(spanHi - spanLo, 'dB', '增益跨度', `${spanLo}…+${spanHi} dBi`)}
  </div>`;

  const legend = `<div class="s9-an-legend">
    ${S9.AN_FAMILIES.map((f) => `<span class="s9-an-legitem" data-fam="${f.key}"><i></i>${escText(f.name)}<b class="s9-mono">${S9.anFamilyTypes(f.key).length}</b></span>`).join('')}
    <span class="s9-an-legnote">色 = 族 · 共用 ${S9.anDomain.lo}…+${S9.anDomain.hi} dBi：条 = 区间 · 点 = 单值</span>
  </div>`;

  const register = `${F.panel('', '', `
    <p class="s9-an-intro">型式按 core 的「从基础到专用」顺序分族排列；名称、缩写、增益、适用与简述逐字照录。示意图统一放进同一尺寸的屏框，不随卡片宽度拉伸。族名与族级增益跨度是呈现分组，不是 core 字段。</p>
    ${legend}
    <div class="s9-an-families">${S9.AN_FAMILIES.map(S9.anFamily).join('')}</div>
    <div class="s9-an-foot">${F.note('21 型全部来自 ham_web_core::antennas::ANTENNAS；单测 antennas_have_svg_and_meta 保证每条简图、增益、适用、简述非空，antennas_cover_every_common_type 钉住 21 个缩写不缺不重。')}</div>
  `, { className: 's9-an-register', attrs: `aria-label="01 型式册" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.AN_TEXT.register, `${famCount} 族 · ${count} 型 · 全部示意简图`) })}`;

  const picker = `${F.panel('', '', `
    <p class="s9-an-intro">四个常问的取舍各给一组已有型式，点名称跳到上面的卡片。归类只依据每条的「适用」原文，不表示推荐顺序，也不是新的筛选能力。</p>
    <div class="s9-an-picks">${S9.AN_PICK.map(S9.anPickRow).join('')}</div>
    <div class="s9-an-foot">${F.note('例如「空间受限」取磁环的「空间受限 / 阳台」、半波垂直偶极的「场地受限」、J 型的「不用地网」与鞭状的「手台 / 车台」；「只想接收」取 K9AY、贝伐列奇与环形的「接收 / 测向」。原文仍在各自卡片上。')}</div>
  `, { className: 's9-an-picker', attrs: `aria-label="02 用途索引" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.AN_TEXT.picker, `${S9.AN_PICK.length} 问 · ${jumpCount} 个跳转入口`) })}`;

  const theory = `${F.panel('', '', `
    <p class="s9-an-intro">这 ${theoryCount} 条不是按型式分组的选型建议，而是读上面那张表的口径：为什么增益不能直接当作效果比较、为什么小天线必然窄带、接收灵敏度还取决于噪声。公式片段从原文中抽出，正文逐字保留。</p>
    <div class="s9-an-tgrid">${S9.AN_THEORY.map((t, i) => `<div class="s9-an-titem">
      <span class="s9-an-tno s9-mono">T${i + 1}</span>
      <div class="s9-an-tbody">
        <h3>${escText(t.term)}<span class="s9-an-formula s9-mono">${escText(t.formula)}</span></h3>
        <p>${escText(t.desc)}</p>
      </div>
    </div>`).join('')}</div>
    <div class="s9-an-foot">${F.note('6 条要点来自 ham_web_core::antennas::ANTENNA_THEORY，顺序照录；与型式没有一一对应关系，本页不新增关联表。')}</div>
  `, { className: 's9-an-theory', attrs: `aria-label="03 理论要点" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.AN_TEXT.theoryTitle, `${theoryCount} 条 · 原文照录`) })}`;

  const after = `${F.panel('', '', `
    <div class="s9-an-after-body">
      <div class="s9-an-after-cell">
        <div class="s9-an-after-head"><span class="s9-an-after-no s9-mono">01</span><span class="s9-an-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-an-after-figure"><span class="s9-an-after-num">3</span><span class="s9-an-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /antennas → 天线 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道按实际条数；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-an-after-cell">
        <div class="s9-an-after-head"><span class="s9-an-after-no s9-mono">02</span><span class="s9-an-after-flag s9-mono">静态登记 · 6 条</span></div>
        <div class="s9-an-after-topics">${['天线极化', '匹配与馈线', '天线阵列 / 相控阵', '天线理论', '天线 DIY', '天线补充专题'].map((t) => F.tag(t)).join('')}</div>
        <h3>相关主题</h3>
        <p class="s9-note">6 条由 core::related::RELATED 登记；旧页同样展示 6 条，不是 3 条。跳转后离开本页。</p>
      </div>
      <div class="s9-an-after-cell">
        <div class="s9-an-after-head"><span class="s9-an-after-no s9-mono">03</span><span class="s9-an-after-flag s9-mono">页面内</span></div>
        <h3>溯源</h3>
        <p class="s9-an-source">本页没有溯源行。</p>
        <p class="s9-note">产品页 AntennasPage 只挂 PageHeader / 卡片网格 / ConceptsSection，未使用 ProvenanceNote；型式与要点均为编译期常量。设计不补一条没有来源戳的「依据」。</p>
      </div>
    </div>
  `, { className: 's9-an-after', attrs: `aria-label="04 页尾" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.AN_TEXT.after, '路由外壳 · 页面内无溯源行') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['21 型式全表', '每条都有名称 / 缩写 / 增益 / 适用 / 简述 / 示意简图；不画骨架屏', '单测钉住'],
    ['族分组', '按 core 文件注释顺序分 6 族；只影响排列，不改字段', '呈现派生'],
    ['增益区间', '按 gain 文本归类到 -25…+30 dBi；原文照常显示', '呈现派生'],
    ['天线阵列', '写「相对 +3 dB · 不落尺」；不把相对增量当绝对增益', '不落尺'],
    ['鞭状天线', '车台 2–4 dBi 与手台 -5~0 dBi 画两条，不合并', '两个场景'],
    ['环形天线', '尺上只落全波环 3 dBi；测向小环按原文「远低于 0 dBi」', '不猜数值'],
    ['页尾自测', '题库分类「天线」抽 3 题；不足按实际条数，无候选整块不出现', '外壳 · 可空'],
    ['相关主题', '固定 6 条：极化 / 馈线 / 阵列 / 理论 / DIY / 补充专题', '外壳 · 静态'],
    ['译文缺失', '知识库词典缺 en / es 时回退中文；缩写不翻译', '译文层'],
    ['搜索 / 深链', '21 型式 + 6 条要点入站内搜索（27 条）；页面不写 URL', '外壳能力'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('可空') || n.includes('落尺') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：21 型与 6 条要点都是编译期常量，示意简图来自 core 内联 SVG。', { tone: 'info' })}
      <div class="s9-an-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足 3 题或相关主题未登记；页面主体不补 0、不补示例读数。')}
    `, { className: 's9-an-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-an-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-an-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-an-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1200px', '页头左文右尺（360px）；4 项读数一行；01 每族三列卡，简图 96×64 在左；02 问与按钮同行；03 两列；04 三格。')}
      ${layoutCard('平板', 'blue', '721–1199px', '页头纵排（≤1100），尺整宽；读数一行；01 两列卡，简图与名称仍左右排；02 问在上、按钮换行；03 两列；04 三格压紧。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排、尺整宽；读数 2×2；01 单列卡；02 单列；03 单列；04 单列。长增益文本换行不截断。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构：6 行尺、21 张卡、6 条要点、4 个用途行；不折成第二套卡片，不横向滚。')}
    </div>
    <div class="s9-an-layouts-foot">${F.note('旧页只有一套三列卡片，没有族分组；新页仍只有一套信息结构（族 → 型式），窄屏只换列数，不换语义。')}</div>
  `, { className: 's9-an-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-an-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('21 种型式'), '名称 / 缩写 / 增益 / 适用 / 简述', 'ham_web_core::antennas::ANTENNAS', F.badge('静态数据', 'accent')],
          [F.mono('示意简图'), 'SVG 内联内容，viewBox 0 0 100 60', 'AntennaType.svg', F.badge('静态数据', 'accent')],
          [F.mono('6 条理论要点'), '术语 + 定义（近场 / Q / 效率 / Ae / G/T / 互耦）', 'ANTENNA_THEORY', F.badge('静态数据', 'accent')],
          [F.mono('6 族分组'), '基础偶极 5 / 全向垂直 3 / 定向高增益 5 / 环与接收 3 / 行波与长线 4 / 参考基准 1', 'core 文件顶部注释的顺序', F.badge('呈现派生')],
          [F.mono('增益区间'), '把 gain 文本归到 -25…+30 dBi；阵列相对值不落尺', '本页按原文归类', F.badge('呈现派生')],
          [F.mono('用途索引'), '四问各取「适用」原文的型式', '本页按 usage 文本归类', F.badge('呈现派生')],
          [F.mono('页尾自测'), '/antennas → 天线，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('外壳 · 可为空')],
          [F.mono('相关主题'), '极化 / 馈线 / 阵列 / 理论 / DIY / 补充专题 6 条', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), '21 型式 + 6 条要点 = 27 条入索引', 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es，94 条）', 'data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('溯源'), '页面未挂 ProvenanceNote', 'AntennasPage', F.badge('无')],
          [F.mono('空态策略'), '常量恒非空；只有外壳块可为空', '页面分支', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('21 条字段是 core 的编译期表；族、增益区间与用途索引是呈现派生，不改写任何读数。')}
  `, { className: 's9-an-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 21 张同权卡片', '页头 + **增益量级尺** + 4 项读数；先看到 6 族与 -25…+30 dBi 的跨度'],
    ['结构', '21 张卡平铺，core 的 6 段顺序看不见', '**01 型式册**按 6 族分组；族头给条数与族级增益跨度'],
    ['增益', '每条增益是自由文本，无法横向比较', '**同一把尺**：页头每族一条轨、每卡一条轨；文本仍逐字显示'],
    ['简图', '卡片顶部拉满宽度，三列下图形大小随卡宽变化', '统一 96×64 示波屏框，viewBox 不变；图形不被拉伸'],
    ['扫读轴', '名称 + 增益 / 适用两个 chip + 简述', '名称 + 缩写 + 适用 + **增益条** + 简述；缩写独立成行'],
    ['用途', '无索引，只能从头读到尾', '**02 用途索引**：四问各给一组已有型式，点名称跳卡（页内定位，不是筛选）'],
    ['理论', '页尾 2 列概念，与型式无关', '**03 理论要点**：6 条读表口径 + 从原文抽出的公式片段'],
    ['页尾', '自测 3 题 + 相关主题 6 条；无溯源', '同一位置；相关主题按实际 6 条列出，并明确「本页没有溯源行」'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-an-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-antennas-page-redesign.md §1.2、§8；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-an-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 8 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-an-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 量级尺 + 读数）→ 01 型式册 → 02 用途索引 → 03 理论要点 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.btn · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${count} 型 + ${theoryCount} 条要点 + 6 族 + 4 个用途行；无搜索框 / 筛选 / 排序 / 收藏 / 导出 / 历史记录。`],
          ['相邻页面', '/antenna-array 阵列与相控阵；/polarization 极化；/feedline 匹配与馈线；/antenna-theory 天线理论。本页只做型式速查与读表口径。'],
          ['覆盖路由', '/antennas · 见 s9-console-page-coverage.md'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-an-familyref', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查 + 图示') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-an-page" style="--an-zero:${S9.anPct(0).toFixed(2)}%">
    ${head}
    ${register}
    ${picker}
    ${theory}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
