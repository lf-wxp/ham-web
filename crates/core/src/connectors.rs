//! 线材与连接器：射频连接器对比、电缆选型、接头安装与防水、常见故障。
//!
//! 损耗、速度因子这类数值由 [`crate::feedline`] 维护，这里只讲结构、选型与工艺 ——
//! 同一组数字在两处各写一份，早晚会改到不一致。

/// 射频连接器对比：`(型号, 阻抗 · 频率上限, 特点与典型用途)`。
///
/// 频率上限是「按结构可以正常工作的参考量级」，不是考试分数线：同一型号随厂家、
/// 电缆与安装质量浮动很大，只用来比较不同接头之间的量级差。
pub const CONNECTORS: &[(&str, &str, &str)] = &[
  (
    "PL-259 / SO-239（UHF 接头）",
    "50 Ω · 约 300 MHz",
    // 刻意写成单行字面量而不是 `concat!`：知识库译文的 key 是**按行**抽取的字符串字面量，
    // 拼出来的句子在源码里不存在，`kt()` 拿到的拼接串永远命中不到译文（且静默回退中文）。
    "HF 电台最常用的螺纹接头：PL-259 是插头、SO-239 是插座。“UHF 接头”只是历史叫法 —— 它不按恒阻抗设计，VHF 尚可用，UHF 以上损耗与不连续明显。",
  ),
  (
    "N 型",
    "50 Ω · 11 GHz",
    "螺纹连接、可防水、损耗小、功率容量大；室外馈线入口与 UHF 以上的首选，按恒阻抗设计。",
  ),
  (
    "BNC",
    "50 Ω（另有 75 Ω 型）· 4 GHz",
    "卡口快速插拔，测试仪器、手台与 SDR 常用；50 Ω 与 75 Ω 两种外形不同，不能互插。",
  ),
  (
    "TNC",
    "50 Ω · 11 GHz",
    "BNC 的螺纹版本，抗振动、防水较好；车载与室外设备上常见。",
  ),
  (
    "SMA",
    "50 Ω · 18 GHz",
    "小型螺纹接头，手台、SDR 与跳线常用；插拔寿命只有数百次，别频繁插拔。",
  ),
  (
    "SMB",
    "50 Ω · 4 GHz",
    "卡扣式小型接头，多用于设备内部与机柜跳线；不适合室外与大功率。",
  ),
  (
    "F 型",
    "75 Ω · 约 1 GHz",
    "电视与卫星接收的螺纹接头（有线电视、机顶盒）；不能用在 50 Ω 发射系统上。",
  ),
  (
    "7/16 DIN",
    "50 Ω · 7.5 GHz",
    "大功率基站用接头，防水与互调指标最好；体积大、价格高，业余台少见。",
  ),
  (
    "RCA / 音视频插头",
    "非射频（音频、视频用）",
    "只传音频与视频，阻抗与屏蔽都不适合射频，不能拿来做天线接头。",
  ),
];

/// 常用电缆选型：`(型号, 结构与屏蔽, 选型建议)`。
///
/// 与「匹配与馈线」页的分工：那边给损耗与速度因子数值，这边讲结构差异与什么场合用哪种。
pub const CABLES: &[(&str, &str, &str)] = &[
  (
    "RG-58",
    "实心聚乙烯介质、单层编织屏蔽，外径约 5 mm，柔性好",
    "损耗偏高；跳线、便携与 10 m 以内的短馈线。",
  ),
  (
    "RG-8X",
    "泡沫聚乙烯介质、单层编织屏蔽，外径约 6 mm",
    "损耗中等、较柔软；20 m 以内的 HF 馈线常用。",
  ),
  (
    "RG-213",
    "实心聚乙烯介质、单层编织屏蔽，外径约 10 mm，较硬",
    "损耗较低；固定架设的中长距离 HF 馈线。",
  ),
  (
    "RG-174",
    "极细同轴，外径约 2.5 mm，柔性最好",
    "损耗最高；只用于设备内部与极短跳线。",
  ),
  (
    "LMR-400",
    "泡沫介质、铝箔加编织双层屏蔽，外径约 10 mm",
    "损耗低、屏蔽好；VHF/UHF 与较长 HF 馈线，注意弯曲半径。",
  ),
  (
    "RG-59 / RG-6（75 Ω）",
    "75 Ω 视频同轴，RG-6 多为铝箔加编织双层屏蔽",
    "接收与卫星中频用；不能与 50 Ω 发射系统混用。",
  ),
  (
    "300 Ω 扁馈线 / 450 Ω 梯形线",
    "平衡馈线，介质以空气为主，损耗极低",
    "配巴伦接平衡天线与天调；怕碰触与雨水，需架空固定。",
  ),
];

/// 连接器选型要点。
pub const SELECTION_TIPS: &[&str] = &[
  "按频率选：HF 用 PL-259 或 N 型；VHF/UHF 用 N、BNC 或 SMA —— 频率越高越要恒阻抗、屏蔽好的接头。",
  "按位置选：室外与馈线入口用 N 型并做防水；手台、SDR 用 SMA；测试台用 BNC。",
  "阻抗一致：50 Ω 系统不要用 75 Ω 接头（F 型、75 Ω 的 BNC），否则接头本身就是失配点。",
  "尽量少转接：每加一个转接头就多一处损耗与失配；固定安装直接换成对应接头。",
  "按功率与尺寸选：大功率、粗电缆用 N 型或 7/16 DIN；SMA、SMB 只用于小功率设备端口。",
  "做 1/4 波长匹配线或相位线时要用线缆内波长（自由空间波长 × 速度因子，约 0.66–0.91）。",
];

/// 接头安装与防水要点。
pub const INSTALL_TIPS: &[&str] = &[
  "焊接要焊透焊牢、焊锡不外溢，别把芯线与屏蔽烫通；压接要用对应压接钳，避免虚接。",
  // 同上是单行字面量：`concat!` 的分段会让译文 key 与 `kt()` 的入参对不上。
  "屏蔽层尽量 360° 环接：用压接箍或夹箍整圈压紧，不要留「猪尾」细线接地 —— 频率越高，细线的电感越大，屏蔽形同虚设。",
  "室外接头必须防水：自融胶带半重叠绕包 + 热缩管，接头朝下或做滴水环，防止水从接头端面渗入。",
  "弯曲半径不小于约 5 倍电缆外径，别在接头根部反复弯折；走线用扎带固定，避免自重拉拽接头。",
  "装完用万用表确认中心针与屏蔽不短路、芯线导通；上机前用驻波表或天线分析仪复测。",
];

/// 常见故障与排查。
pub const FAULTS: &[&str] = &[
  "受潮进水：介质损耗变大、导体氧化甚至断路，驻波缓慢变差 —— 室外接头防水是第一要务。",
  "屏蔽破损或编织氧化：驻波突变，还可能干扰电视与音响（RFI）；重点查接头根部与弯折处。",
  "接头松动、中心针缩回：接触电阻与打火，发射时驻波忽高忽低；重新拧紧或重做接头。",
  "50 Ω 与 75 Ω 混用：驻波偏高、损耗变大；接收尚可，发射前务必核对阻抗。",
  "排查顺序：先看外观（氧化、进水、松动），再用万用表测通断与短路，最后用驻波表或天线分析仪逐段定位。",
];

/// 接头按阻抗分的三组（展示顺序：50 Ω 射频 → 75 Ω 视频 → 非射频）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ConnectorGroup {
  /// 50 Ω 射频接头。
  Rf50,
  /// 75 Ω 视频接头。
  Video75,
  /// 非射频反例（RCA）。
  NonRf,
}

impl ConnectorGroup {
  /// 三组的展示顺序。
  pub const ALL: [Self; 3] = [Self::Rf50, Self::Video75, Self::NonRf];

  fn rank(self) -> u8 {
    match self {
      Self::Rf50 => 0,
      Self::Video75 => 1,
      Self::NonRf => 2,
    }
  }
}

/// 电缆按阻抗与结构分的三组（展示顺序：50 Ω 同轴 → 75 Ω 视频 → 平衡馈线）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CableGroup {
  /// 50 Ω 同轴。
  Coax50,
  /// 75 Ω 视频同轴。
  Video75,
  /// 平衡馈线（扁馈线 / 梯形线）。
  Balanced,
}

impl CableGroup {
  /// 三组的展示顺序。
  pub const ALL: [Self; 3] = [Self::Coax50, Self::Video75, Self::Balanced];
}

/// 一条接头的呈现元数据（与 [`CONNECTORS`] 源顺序一一对应）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ConnectorMeta {
  /// 耦合方式摘词（`螺纹 · 插头 / 插座` / `卡口` / `卡扣` / `螺纹` / `插拔`）。
  pub couple: &'static str,
}

/// 9 条接头的耦合方式摘词，顺序与 [`CONNECTORS`] 一致。
pub const CONNECTOR_META: [ConnectorMeta; 9] = [
  ConnectorMeta {
    couple: "螺纹 · 插头 / 插座",
  },
  ConnectorMeta { couple: "螺纹" },
  ConnectorMeta { couple: "卡口" },
  ConnectorMeta { couple: "螺纹" },
  ConnectorMeta { couple: "螺纹" },
  ConnectorMeta { couple: "卡扣" },
  ConnectorMeta { couple: "螺纹" },
  ConnectorMeta { couple: "螺纹" },
  ConnectorMeta { couple: "插拔" },
];

/// 频率上限条的刻度下限（GHz）。
pub const CONNECTOR_LIMIT_MIN_GHZ: f64 = 0.3;
/// 频率上限条的刻度上限（GHz）。
pub const CONNECTOR_LIMIT_MAX_GHZ: f64 = 18.0;

/// 接头册一行的呈现派生（只从 [`CONNECTORS`] 的规格串摘出）。
///
/// `limit` 取规格串末尾的频率上限（`约 300 MHz` / `4 GHz` …；RCA 为 `非射频`），
/// `ghz` 只解析原文写出的频率，RCA 与解析不到时为 `None`，不插值、不补数。
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct ConnectorBenchRow {
  /// 所属阻抗组。
  pub group: ConnectorGroup,
  /// 频率上限摘词（RCA 为 `非射频`）。
  pub limit: &'static str,
  /// 原文写出的频率上限（GHz）；非射频为 `None`。
  pub ghz: Option<f64>,
  /// 耦合方式摘词。
  pub couple: &'static str,
}

fn connector_group_of(spec: &str) -> Option<ConnectorGroup> {
  if spec.contains("非射频") {
    Some(ConnectorGroup::NonRf)
  } else if spec.starts_with("50 Ω") {
    Some(ConnectorGroup::Rf50)
  } else if spec.starts_with("75 Ω") {
    Some(ConnectorGroup::Video75)
  } else {
    None
  }
}

/// 把频率上限摘词（`约 300 MHz` / `7.5 GHz`）解析成 GHz；解析不到返回 `None`。
#[must_use]
pub fn parse_limit_ghz(limit: &str) -> Option<f64> {
  let text = limit.strip_prefix("约 ").unwrap_or(limit).trim();
  let (number, unit) = text.split_once(' ')?;
  let value: f64 = number.trim().parse().ok()?;
  match unit.trim() {
    "GHz" => Some(value),
    "MHz" => Some(value / 1000.0),
    _ => None,
  }
}

/// 第 `index` 条接头的呈现派生（分组 / 频率上限 / 耦合词）。
#[must_use]
pub fn connector_bench_row(index: usize) -> Option<ConnectorBenchRow> {
  let &(_, spec, _) = CONNECTORS.get(index)?;
  let group = connector_group_of(spec)?;
  let limit = if group == ConnectorGroup::NonRf {
    "非射频"
  } else {
    spec
      .rsplit_once('·')
      .map_or(spec, |(_, limit)| limit.trim())
  };
  let ghz = if group == ConnectorGroup::NonRf {
    None
  } else {
    Some(parse_limit_ghz(limit)?)
  };
  Some(ConnectorBenchRow {
    group,
    limit,
    ghz,
    couple: CONNECTOR_META.get(index)?.couple,
  })
}

/// 接头册的展示顺序（`CONNECTORS` 源下标）：50 Ω → 75 Ω → 非射频，组内按频率上限升序，
/// 同频保持源顺序。
pub const CONNECTOR_ORDER: [usize; 9] = [0, 2, 5, 7, 1, 3, 4, 6, 8];

/// 按分组与频率上限排出的展示顺序；只用于单测核对 [`CONNECTOR_ORDER`]。
#[doc(hidden)]
#[must_use]
pub fn sorted_connector_order() -> Vec<usize> {
  let mut order: Vec<usize> = (0..CONNECTORS.len()).collect();
  order.sort_by(|&a, &b| {
    let row_a = connector_bench_row(a);
    let row_b = connector_bench_row(b);
    let rank = |row: Option<ConnectorBenchRow>| row.map_or(u8::MAX, |row| row.group.rank());
    let ghz = |row: Option<ConnectorBenchRow>| row.and_then(|row| row.ghz);
    rank(row_a)
      .cmp(&rank(row_b))
      .then_with(|| match (ghz(row_a), ghz(row_b)) {
        (Some(x), Some(y)) => x.total_cmp(&y),
        (Some(_), None) => std::cmp::Ordering::Less,
        (None, Some(_)) => std::cmp::Ordering::Greater,
        (None, None) => std::cmp::Ordering::Equal,
      })
      .then_with(|| a.cmp(&b))
  });
  order
}

/// 第 `index` 条接头在接头册里的两位序号（`01`–`09`）；越界返回 `None`。
#[must_use]
pub fn connector_position_no(index: usize) -> Option<String> {
  CONNECTOR_ORDER
    .iter()
    .position(|&source| source == index)
    .map(|position| format!("{:02}", position + 1))
}

/// 一组接头在展示顺序里的源下标。
#[must_use]
pub fn connector_group_rows(group: ConnectorGroup) -> Vec<usize> {
  CONNECTOR_ORDER
    .iter()
    .copied()
    .filter(|&index| connector_bench_row(index).is_some_and(|row| row.group == group))
    .collect()
}

/// 一组接头里在 [`CONNECTORS`] 源顺序里的源下标。
#[must_use]
pub fn connector_group_source_rows(group: ConnectorGroup) -> Vec<usize> {
  (0..CONNECTORS.len())
    .filter(|&index| connector_bench_row(index).is_some_and(|row| row.group == group))
    .collect()
}

/// 一组在 [`CONNECTORS`] 里的条数。
#[must_use]
pub fn connector_group_count(group: ConnectorGroup) -> usize {
  connector_group_source_rows(group).len()
}

/// 频率上限条百分比：0.3–18 GHz 对数展开（0.3 → 0，1 → 29，4 → 63，7.5 → 79，11 → 88，18 → 100）。
#[must_use]
pub fn connector_limit_pct(ghz: f64) -> u8 {
  let min = CONNECTOR_LIMIT_MIN_GHZ.log10();
  let max = CONNECTOR_LIMIT_MAX_GHZ.log10();
  let pct = (ghz.log10() - min) / (max - min) * 100.0;
  pct.round().clamp(0.0, 100.0) as u8
}

/// 一条电缆的呈现元数据（与 [`CABLES`] 源顺序一一对应）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct CableMeta {
  /// 结构摘词（`单层编织` / `极细同轴` / `铝箔 + 编织` / `视频同轴` / `空气介质`）。
  pub tag: &'static str,
  /// 柔性摘词；75 Ω 视频与平衡馈线没有此摘词（空串）。
  pub flex: &'static str,
}

/// 7 条电缆的结构与柔性摘词，顺序与 [`CABLES`] 一致。
pub const CABLE_META: [CableMeta; 7] = [
  CableMeta {
    tag: "单层编织",
    flex: "柔性好",
  },
  CableMeta {
    tag: "单层编织",
    flex: "较柔软",
  },
  CableMeta {
    tag: "单层编织",
    flex: "较硬",
  },
  CableMeta {
    tag: "极细同轴",
    flex: "柔性最好",
  },
  CableMeta {
    tag: "铝箔 + 编织",
    flex: "低损耗",
  },
  CableMeta {
    tag: "视频同轴",
    flex: "",
  },
  CableMeta {
    tag: "空气介质",
    flex: "",
  },
];

/// 外径条的刻度上限（mm）。
pub const CABLE_OD_SCALE_MM: f64 = 10.0;

fn cable_group_of(index: usize) -> Option<CableGroup> {
  let &(name, structure, _) = CABLES.get(index)?;
  if structure.starts_with("75 Ω") || name.contains("75 Ω") {
    Some(CableGroup::Video75)
  } else if structure.starts_with("平衡馈线") {
    Some(CableGroup::Balanced)
  } else {
    Some(CableGroup::Coax50)
  }
}

/// 从结构句里摘出「外径约 N mm」的 N；未写出时返回 `None`。
#[must_use]
pub fn cable_outside_diameter(structure: &str) -> Option<f64> {
  let (_, rest) = structure.split_once("外径约 ")?;
  let (number, _) = rest.split_once(" mm")?;
  number.trim().parse().ok()
}

/// 电缆册一行的呈现派生（分组 / 阻抗 / 外径 / 结构 / 柔性摘词）。
///
/// `z` 由分组给出：50 Ω 同轴按型号归组（原文未逐行写阻抗），75 Ω 来自名称里的
/// `75 Ω`，平衡馈线来自名称里的 `300 Ω / 450 Ω`。`od_mm` 只取原文写出的外径，
/// 75 Ω 与平衡线为 `None`，不由其他页补数。
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct CableBenchRow {
  /// 所属分组。
  pub group: CableGroup,
  /// 阻抗读数（`50 Ω` / `75 Ω` / `300 / 450 Ω`）。
  pub z: &'static str,
  /// 原文写出的外径（mm）；未写出时为 `None`。
  pub od_mm: Option<f64>,
  /// 结构摘词。
  pub tag: &'static str,
  /// 柔性摘词；没有时为空串。
  pub flex: &'static str,
}

/// 第 `index` 条电缆的呈现派生。
#[must_use]
pub fn cable_bench_row(index: usize) -> Option<CableBenchRow> {
  let &(_, structure, _) = CABLES.get(index)?;
  let group = cable_group_of(index)?;
  let meta = CABLE_META.get(index)?;
  let z = match group {
    CableGroup::Coax50 => "50 Ω",
    CableGroup::Video75 => "75 Ω",
    CableGroup::Balanced => "300 / 450 Ω",
  };
  Some(CableBenchRow {
    group,
    z,
    od_mm: cable_outside_diameter(structure),
    tag: meta.tag,
    flex: meta.flex,
  })
}

/// 一组电缆在 [`CABLES`] 源顺序里的源下标。
#[must_use]
pub fn cable_group_rows(group: CableGroup) -> Vec<usize> {
  (0..CABLES.len())
    .filter(|&index| cable_group_of(index) == Some(group))
    .collect()
}

/// 一组在 [`CABLES`] 里的条数。
#[must_use]
pub fn cable_group_count(group: CableGroup) -> usize {
  cable_group_rows(group).len()
}

/// 外径条百分比：0–10 mm 线性。
#[must_use]
pub fn cable_od_pct(od_mm: f64) -> u8 {
  (od_mm / CABLE_OD_SCALE_MM * 100.0)
    .round()
    .clamp(0.0, 100.0) as u8
}

/// 一条要点的呈现元数据：两位序号、稳定键与色相。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct CnTipMeta {
  /// 两位序号（`01` 起）。
  pub no: &'static str,
  /// 稳定键（选型 / 安装 / 故障各有自己的键表，页面据此取对应词条）。
  pub key: &'static str,
  /// 色相名（`blue` / `gold` / `green` / `accent` / `red`）。
  pub tone: &'static str,
}

/// 6 条选型要点的呈现元数据，顺序与 [`SELECTION_TIPS`] 一致。
pub const SELECTION_META: [CnTipMeta; 6] = [
  CnTipMeta {
    no: "01",
    key: "frequency",
    tone: "blue",
  },
  CnTipMeta {
    no: "02",
    key: "location",
    tone: "gold",
  },
  CnTipMeta {
    no: "03",
    key: "impedance",
    tone: "accent",
  },
  CnTipMeta {
    no: "04",
    key: "adapter",
    tone: "green",
  },
  CnTipMeta {
    no: "05",
    key: "power-size",
    tone: "blue",
  },
  CnTipMeta {
    no: "06",
    key: "quarter-wave",
    tone: "gold",
  },
];

/// 5 条安装要点的呈现元数据，顺序即「焊接 → 屏蔽 → 防水 → 弯曲 → 复测」。
pub const INSTALL_META: [CnTipMeta; 5] = [
  CnTipMeta {
    no: "01",
    key: "solder",
    tone: "blue",
  },
  CnTipMeta {
    no: "02",
    key: "shield",
    tone: "accent",
  },
  CnTipMeta {
    no: "03",
    key: "waterproof",
    tone: "green",
  },
  CnTipMeta {
    no: "04",
    key: "bend",
    tone: "gold",
  },
  CnTipMeta {
    no: "05",
    key: "recheck",
    tone: "blue",
  },
];

/// 4 条故障要点的呈现元数据，顺序与 [`FAULTS`] 前 4 条一致；第 5 条是排查顺序，
/// 由 [`FAULT_ORDER`] 承担，不进故障卡。
pub const FAULT_META: [CnTipMeta; 4] = [
  CnTipMeta {
    no: "01",
    key: "moisture",
    tone: "red",
  },
  CnTipMeta {
    no: "02",
    key: "shield",
    tone: "gold",
  },
  CnTipMeta {
    no: "03",
    key: "loose",
    tone: "accent",
  },
  CnTipMeta {
    no: "04",
    key: "mix",
    tone: "red",
  },
];

/// 排查顺序的一站：两位序号与稳定键。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct FaultOrderMeta {
  /// 两位序号（`01`–`04`）。
  pub no: &'static str,
  /// 稳定键（`appearance` / `multimeter` / `analyzer` / `locate`）。
  pub key: &'static str,
}

/// 由 [`FAULTS`] 第 5 条原文先后顺序拆出的四站（不是新增流程）。
pub const FAULT_ORDER: [FaultOrderMeta; 4] = [
  FaultOrderMeta {
    no: "01",
    key: "appearance",
  },
  FaultOrderMeta {
    no: "02",
    key: "multimeter",
  },
  FaultOrderMeta {
    no: "03",
    key: "analyzer",
  },
  FaultOrderMeta {
    no: "04",
    key: "locate",
  },
];

/// 工艺条目总数：6 条选型 + 5 条安装 + 5 条故障与排查。
#[must_use]
pub fn cn_tip_count() -> usize {
  SELECTION_TIPS.len() + INSTALL_TIPS.len() + FAULTS.len()
}

/// 原文段数：每条接头 3 段 + 每条电缆 3 段 + 16 条要点。
#[must_use]
pub fn cn_segment_count() -> usize {
  CONNECTORS.len() * 3 + CABLES.len() * 3 + cn_tip_count()
}

#[cfg(test)]
mod tests {
  use super::*;

  fn connector(name: &str) -> &'static (&'static str, &'static str, &'static str) {
    CONNECTORS
      .iter()
      .find(|(n, ..)| n.contains(name))
      .unwrap_or_else(|| panic!("连接器表里缺少 {name}"))
  }

  #[test]
  fn connector_and_cable_data_populated() {
    assert!(CONNECTORS.len() >= 8);
    assert!(CABLES.len() >= 6);
    assert!(!SELECTION_TIPS.is_empty());
    assert!(!INSTALL_TIPS.is_empty());
    assert!(!FAULTS.is_empty());
    for (name, spec, notes) in CONNECTORS {
      assert!(!name.is_empty() && !spec.is_empty() && !notes.is_empty());
    }
    for (name, structure, advice) in CABLES {
      assert!(!name.is_empty() && !structure.is_empty() && !advice.is_empty());
    }
  }

  /// UHF 接头是历史叫法、不按恒阻抗设计：频率上限必须远低于 N 型、SMA 这类精密接头。
  #[test]
  fn uhf_connector_limit_is_far_below_precision_connectors() {
    assert!(connector("PL-259").1.contains("300 MHz"));
    assert!(connector("N 型").1.contains("11 GHz"));
    assert!(connector("SMA").1.contains("18 GHz"));
  }

  /// 阻抗必须逐条写明：接头混用 50 / 75 Ω 是考试与实作的高频错误。
  #[test]
  fn every_connector_states_its_impedance() {
    for (name, spec, _) in CONNECTORS {
      if name.contains("RCA") {
        // RCA 是反例条目：要显式说明它不是射频接头，不写阻抗。
        assert!(spec.contains("非射频"), "RCA 必须写明不是射频接头：{spec}");
        continue;
      }
      assert!(spec.contains('Ω'), "{name} 的阻抗列应写出 Ω：{spec}");
    }
    let f_type = connector("F 型");
    assert!(f_type.1.contains("75"));
    assert!(f_type.2.contains("50 Ω"), "F 型必须提醒不能用于 50 Ω 系统");
  }

  /// 受潮是馈线失效的首因：安装要点里必须有防水、故障表里必须有受潮。
  #[test]
  fn waterproofing_is_covered() {
    assert!(INSTALL_TIPS.iter().any(|s| s.contains("防水")));
    assert!(FAULTS.iter().any(|s| s.contains("受潮")));
  }

  fn trim_od(value: f64) -> String {
    if value.fract().abs() < f64::EPSILON {
      format!("{value:.0}")
    } else {
      format!("{value}")
    }
  }

  /// 接头册：三组 7 / 1 / 1，展示顺序按组再按频率上限升序，上限值逐条出自原文规格串。
  #[test]
  fn connector_groups_and_order_follow_the_source_specs() {
    assert_eq!(connector_group_count(ConnectorGroup::Rf50), 7);
    assert_eq!(connector_group_count(ConnectorGroup::Video75), 1);
    assert_eq!(connector_group_count(ConnectorGroup::NonRf), 1);
    assert_eq!(CONNECTOR_ORDER.len(), CONNECTORS.len());
    assert_eq!(sorted_connector_order(), CONNECTOR_ORDER.to_vec());
    let rows: Vec<ConnectorBenchRow> = (0..CONNECTORS.len())
      .map(|index| connector_bench_row(index).expect("每条接头都能归组"))
      .collect();
    for (index, row) in rows.iter().enumerate() {
      assert!(
        CONNECTORS[index].1.contains(row.limit),
        "第 {} 条接头的频率上限应逐字出自规格串：{}",
        index + 1,
        row.limit
      );
      assert_eq!(row.couple, CONNECTOR_META[index].couple);
    }
    let ghz: Vec<Option<f64>> = CONNECTOR_ORDER
      .iter()
      .map(|&index| rows[index].ghz)
      .collect();
    assert_eq!(
      ghz,
      [
        Some(0.3),
        Some(4.0),
        Some(4.0),
        Some(7.5),
        Some(11.0),
        Some(11.0),
        Some(18.0),
        Some(1.0),
        None
      ]
    );
    for group in ConnectorGroup::ALL {
      let limits: Vec<f64> = connector_group_rows(group)
        .iter()
        .filter_map(|&index| rows[index].ghz)
        .collect();
      assert!(limits.windows(2).all(|pair| pair[0] <= pair[1]));
      assert_eq!(
        connector_group_count(group),
        connector_group_rows(group).len()
      );
    }
    // RCA 排最后，显式标「非射频」且不画上限条。
    let rca = rows[CONNECTOR_ORDER[8]];
    assert_eq!(CONNECTOR_ORDER[8], 8);
    assert_eq!(rca.group, ConnectorGroup::NonRf);
    assert_eq!(rca.limit, "非射频");
    assert_eq!(rca.ghz, None);
    // 编号是本页展示顺序（01–09），不是源下标。
    assert_eq!(connector_position_no(8).as_deref(), Some("09"));
    assert_eq!(connector_position_no(0).as_deref(), Some("01"));
    assert_eq!(connector_position_no(2).as_deref(), Some("02"));
    assert_eq!(connector_position_no(9), None);
    // 耦合词与原文的对应关系（原文写明耦合方式的条目要能对上）。
    assert!(CONNECTORS[0].2.contains("螺纹") && CONNECTORS[0].2.contains("插头"));
    assert!(CONNECTORS[2].2.contains("卡口"));
    assert!(CONNECTORS[5].2.contains("卡扣"));
    assert!(CONNECTORS[1].2.contains("螺纹"));
    assert!(CONNECTORS[3].2.contains("螺纹"));
    assert!(CONNECTORS[4].2.contains("螺纹"));
    assert!(CONNECTORS[6].2.contains("螺纹"));
  }

  /// 上限条按 0.3–18 GHz 对数展开，端点与中间值固定。
  #[test]
  fn connector_limit_scale_is_logarithmic() {
    assert_eq!(connector_limit_pct(0.3), 0);
    assert_eq!(connector_limit_pct(1.0), 29);
    assert_eq!(connector_limit_pct(4.0), 63);
    assert_eq!(connector_limit_pct(7.5), 79);
    assert_eq!(connector_limit_pct(11.0), 88);
    assert_eq!(connector_limit_pct(18.0), 100);
    assert_eq!(connector_limit_pct(0.01), 0);
    assert_eq!(connector_limit_pct(100.0), 100);
    assert_eq!(parse_limit_ghz("约 300 MHz"), Some(0.3));
    assert_eq!(parse_limit_ghz("4 GHz"), Some(4.0));
    assert_eq!(parse_limit_ghz("7.5 GHz"), Some(7.5));
    assert_eq!(parse_limit_ghz("非射频"), None);
    assert_eq!(parse_limit_ghz(""), None);
  }

  /// 电缆册：三组 5 / 1 / 1，外径只取原文写出的 5 个，75 Ω 与平衡线不补数。
  #[test]
  fn cable_groups_outside_diameters_and_od_scale() {
    assert_eq!(cable_group_count(CableGroup::Coax50), 5);
    assert_eq!(cable_group_count(CableGroup::Video75), 1);
    assert_eq!(cable_group_count(CableGroup::Balanced), 1);
    assert_eq!(cable_group_rows(CableGroup::Coax50), vec![0, 1, 2, 3, 4]);
    assert_eq!(cable_group_rows(CableGroup::Video75), vec![5]);
    assert_eq!(cable_group_rows(CableGroup::Balanced), vec![6]);
    let rows: Vec<CableBenchRow> = (0..CABLES.len())
      .map(|index| cable_bench_row(index).expect("每条电缆都能归组"))
      .collect();
    let ods: Vec<Option<f64>> = rows.iter().map(|row| row.od_mm).collect();
    assert_eq!(
      ods,
      [
        Some(5.0),
        Some(6.0),
        Some(10.0),
        Some(2.5),
        Some(10.0),
        None,
        None
      ]
    );
    let pcts: Vec<u8> = rows
      .iter()
      .filter_map(|row| row.od_mm)
      .map(cable_od_pct)
      .collect();
    assert_eq!(pcts, [50, 60, 100, 25, 100]);
    assert_eq!(
      rows.iter().map(|row| row.z).collect::<Vec<_>>(),
      [
        "50 Ω",
        "50 Ω",
        "50 Ω",
        "50 Ω",
        "50 Ω",
        "75 Ω",
        "300 / 450 Ω"
      ]
    );
    for (index, row) in rows.iter().enumerate() {
      if let Some(od) = row.od_mm {
        let written = format!("外径约 {} mm", trim_od(od));
        assert!(
          CABLES[index].1.contains(&written),
          "第 {} 条电缆的外径应出自结构句：{written}",
          index + 1
        );
      }
      assert_eq!(row.tag, CABLE_META[index].tag);
      assert_eq!(row.flex, CABLE_META[index].flex);
    }
    assert_eq!(
      cable_outside_diameter("极细同轴，外径约 2.5 mm，柔性最好"),
      Some(2.5)
    );
    assert_eq!(cable_outside_diameter("没有外径"), None);
    assert_eq!(cable_od_pct(0.0), 0);
    assert_eq!(cable_od_pct(12.0), 100);
    assert!(CABLES[5].0.contains("75 Ω") && CABLES[5].1.contains("75 Ω"));
    assert!(CABLES[6].1.contains("空气"));
  }

  /// 选型 / 安装 / 故障的元数据与原文顺序对齐，排查四站按第 5 条原文先后拆出。
  #[test]
  fn tip_meta_aligns_with_tips_and_order_words() {
    let tables: [(&[CnTipMeta], usize); 3] = [
      (&SELECTION_META, SELECTION_TIPS.len()),
      (&INSTALL_META, INSTALL_TIPS.len()),
      (&FAULT_META, FAULTS.len() - 1),
    ];
    for (metas, len) in tables {
      assert_eq!(metas.len(), len);
      for (index, meta) in metas.iter().enumerate() {
        assert_eq!(meta.no, format!("{:02}", index + 1));
        assert!(!meta.key.is_empty());
        assert!(matches!(
          meta.tone,
          "blue" | "gold" | "green" | "accent" | "red"
        ));
      }
    }
    let select_words = ["频率", "位置", "阻抗", "转接", "功率", "波长"];
    for (index, word) in select_words.iter().enumerate() {
      assert!(
        SELECTION_TIPS[index].contains(word),
        "第 {} 条选型要点应提到 {word}",
        index + 1
      );
    }
    let install_words = ["焊接", "屏蔽", "防水", "弯曲", "复测"];
    for (index, word) in install_words.iter().enumerate() {
      assert!(
        INSTALL_TIPS[index].contains(word),
        "第 {} 条安装要点缺少 {word}",
        index + 1
      );
    }
    let fault_words = ["受潮进水", "屏蔽破损", "接头松动", "50 Ω 与 75 Ω 混用"];
    for (index, word) in fault_words.iter().enumerate() {
      assert!(
        FAULTS[index].starts_with(word),
        "第 {} 条故障以 {word} 开头：{}",
        index + 1,
        FAULTS[index]
      );
    }
    assert_eq!(FAULT_ORDER.len(), 4);
    let mut last = 0;
    for (index, station) in FAULT_ORDER.iter().enumerate() {
      assert_eq!(station.no, format!("{:02}", index + 1));
      let word = match station.key {
        "appearance" => "外观",
        "multimeter" => "万用表",
        "analyzer" => "驻波表",
        "locate" => "逐段定位",
        other => panic!("未知站键：{other}"),
      };
      let pos = FAULTS[4]
        .find(word)
        .unwrap_or_else(|| panic!("第 5 条排查顺序缺少 {word}"));
      assert!(pos >= last, "排查四站应按原文先后出现：{word}");
      last = pos;
    }
    assert_eq!(cn_tip_count(), 16);
    assert_eq!(cn_segment_count(), 64);
    assert_eq!(
      cn_segment_count(),
      CONNECTORS.len() * 3 + CABLES.len() * 3 + cn_tip_count()
    );
  }
}
