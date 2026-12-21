//! APRS：自动位置报告系统。

/// 核心概念。
pub const APRS_CONCEPTS: &[(&str, &str)] = &[
  (
    "APRS",
    "Automatic Packet Reporting System，用分组无线电自动广播位置、气象、短消息等信息。",
  ),
  (
    "定位",
    "通过 GPS 获取坐标，用 AX.25 分组经 VHF 发射，由数字中继（digipeater）转发。",
  ),
  (
    "IGate",
    "互联网网关，把收到的 APRS 分组转发到互联网，实现全球跟踪。",
  ),
  (
    "数字中继",
    "digipeater，接收并转发 APRS 分组，扩大覆盖范围。",
  ),
  ("信标", "台站按设定周期自动发送位置或状态分组。"),
];

/// 常用频率。
pub const APRS_FREQS: &[(&str, &str)] = &[
  ("144.390 MHz", "北美 / ITU 二区 APRS 标准频率（VHF）。"),
  ("144.640 MHz", "中国 APRS 常用频率。"),
  ("144.800 MHz", "欧洲 / ITU 一区 APRS 标准频率。"),
  ("144.640 MHz", "日本 APRS 频率（9600 bps）。"),
  ("145.175 MHz", "澳大利亚 APRS 频率。"),
];

/// 呼号 SSID：附加在呼号后的 `-0` 到 `-15`，用于区分同一呼号下的不同台站。
pub const APRS_SSIDS: &[(&str, &str)] = &[
  ("-0", "默认（通常指固定台 / 家用）"),
  ("-1", "通用附加（如中继、igate 之外的其他用途）"),
  ("-7", "手持机 / 步行"),
  ("-9", "车载移动台（最常见的移动 SSID）"),
  ("-11", "气球 / 飞行器"),
  ("-15", "其它 / 备用"),
];

/// 路径与报文格式。
pub const APRS_PROTOCOL: &[(&str, &str)] = &[
  (
    "WIDE1-1",
    "第一跳由本地 digipeater 填充，用于覆盖本地区域（家用台常用 WIDE1-1 起手）。",
  ),
  (
    "WIDE2-1 / WIDE2-2",
    "广域路径：数字表示还允许被转发的跳数，每转发一次递减，减到 0 后不再转发。",
  ),
  (
    "MIC-E",
    "把经纬度、速度与航向压缩编码进 AX.25 目的地址字段的紧凑报文格式，节省带宽，移动台常用。",
  ),
  (
    "位置格式",
    "未压缩格式为 `ddmm.mmN/dddmm.mmE`（纬度两位小数、经度两位小数，不足补零）。",
  ),
  (
    "符号表 / 符号码",
    "用两个字符表示台站图标（如车辆、房屋、气象站）。",
  ),
  (
    "时间戳",
    "可带 DDHHMM 的 UTC 或本地时间戳，缺省时由接收端补当前时间。",
  ),
];

/// 主要应用。
pub const APRS_USES: &[(&str, &str)] = &[
  ("位置追踪", "车辆、徒步、气球、船舶实时位置显示在地图上。"),
  ("气象站", "自动上传温湿度、气压、风速等数据。"),
  ("短消息", "台站之间发送文本消息与问候。"),
  ("应急定位", "灾害中用于人员与物资定位，是应急通信重要手段。"),
];

/// 报告链、频点卡与页头台站链的身份色：只帮助扫读，不表示优先级或法规状态。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum AprTone {
  Blue,
  Accent,
  Gold,
  Green,
}

impl AprTone {
  /// 与页面 `data-tone` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Blue => "blue",
      Self::Accent => "accent",
      Self::Gold => "gold",
      Self::Green => "green",
    }
  }
}

/// 报告链节点的角色词：APRS 作系统导语，其余四条按「采集 → 发射 → 转发 → 汇入」排列。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum AprRole {
  System,
  Collect,
  Transmit,
  Relay,
  Gate,
}

impl AprRole {
  /// 显示顺序：系统 → 采集 → 发射 → 转发 → 汇入。
  pub const ALL: [Self; 5] = [
    Self::System,
    Self::Collect,
    Self::Transmit,
    Self::Relay,
    Self::Gate,
  ];

  /// 与页面 `data-role` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::System => "system",
      Self::Collect => "collect",
      Self::Transmit => "transmit",
      Self::Relay => "relay",
      Self::Gate => "gate",
    }
  }

  /// 角色词（呈现派生，不是原文句子的一部分）。
  #[must_use]
  pub const fn label(self) -> &'static str {
    match self {
      Self::System => "系统",
      Self::Collect => "采集",
      Self::Transmit => "发射",
      Self::Relay => "转发",
      Self::Gate => "汇入",
    }
  }
}

/// APRS 导语：系统身份放在报告链最前，原文取自 [`APRS_CONCEPTS`] 第 0 条。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct AprLeadMeta {
  /// [`APRS_CONCEPTS`] 下标。
  pub concept: usize,
  pub role: AprRole,
  /// 英文全称（系统身份，不译）。
  pub en: &'static str,
}

/// 报告链导语（APRS 系统身份）。
pub const APR_LEAD: AprLeadMeta = AprLeadMeta {
  concept: 0,
  role: AprRole::System,
  en: "AUTOMATIC PACKET REPORTING SYSTEM",
};

/// 报告链的一个节点：`concept` 指向 [`APRS_CONCEPTS`] 下标，其余字段是呈现派生。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct AprChainNode {
  /// [`APRS_CONCEPTS`] 下标；每条概念只出现一次。
  pub concept: usize,
  pub role: AprRole,
  /// 英文小标（不译）。
  pub en: &'static str,
  pub tone: AprTone,
  /// 从原文动作里摘出的交接读数，原文整句仍由概念说明给出。
  pub handoff: &'static str,
}

/// 报告链四条节点：定位（采集）→ 信标（发射）→ 数字中继（转发）→ IGate（汇入）。
pub const APR_CHAIN: [AprChainNode; 4] = [
  AprChainNode {
    concept: 1,
    role: AprRole::Collect,
    en: "GPS / POSITION",
    tone: AprTone::Blue,
    handoff: "GPS 坐标 → AX.25 分组 → VHF",
  },
  AprChainNode {
    concept: 4,
    role: AprRole::Transmit,
    en: "BEACON",
    tone: AprTone::Accent,
    handoff: "按设定周期自动发送",
  },
  AprChainNode {
    concept: 3,
    role: AprRole::Relay,
    en: "DIGIPEATER",
    tone: AprTone::Gold,
    handoff: "接收并转发 · 扩大覆盖范围",
  },
  AprChainNode {
    concept: 2,
    role: AprRole::Gate,
    en: "INTERNET GATEWAY",
    tone: AprTone::Green,
    handoff: "互联网 · 全球跟踪",
  },
];

/// 频率尺下限（MHz）。
pub const APR_DIAL_MIN_MHZ: f64 = 144.3;
/// 频率尺上限（MHz）。
pub const APR_DIAL_MAX_MHZ: f64 = 145.2;

/// 频率尺刻度：144.300–145.200 MHz 每 0.1 MHz 一根，共 10 根；主刻度带标签。
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct AprDialTick {
  pub mhz: f64,
  /// 主刻度标签（纯数字，不译）；次刻度为空串。
  pub label: &'static str,
  pub major: bool,
}

/// 频率尺的 10 根刻度（主刻度 144.3 / 144.6 / 144.9 / 145.2）。
pub const APR_DIAL_TICKS: [AprDialTick; 10] = [
  AprDialTick {
    mhz: 144.3,
    label: "144.3",
    major: true,
  },
  AprDialTick {
    mhz: 144.4,
    label: "",
    major: false,
  },
  AprDialTick {
    mhz: 144.5,
    label: "",
    major: false,
  },
  AprDialTick {
    mhz: 144.6,
    label: "144.6",
    major: true,
  },
  AprDialTick {
    mhz: 144.7,
    label: "",
    major: false,
  },
  AprDialTick {
    mhz: 144.8,
    label: "",
    major: false,
  },
  AprDialTick {
    mhz: 144.9,
    label: "144.9",
    major: true,
  },
  AprDialTick {
    mhz: 145.0,
    label: "",
    major: false,
  },
  AprDialTick {
    mhz: 145.1,
    label: "",
    major: false,
  },
  AprDialTick {
    mhz: 145.2,
    label: "145.2",
    major: true,
  },
];

/// 频点数值（MHz）：`144.390 MHz` → 144.39（去掉单位后缀再解析，解析失败返回 0）。
#[must_use]
pub fn freq_mhz(freq: &str) -> f64 {
  freq_value(freq).parse().unwrap_or(0.0)
}

/// 频点显示值（不带 `MHz` 后缀）：`144.390 MHz` → `144.390`。
#[must_use]
pub fn freq_value(freq: &str) -> &str {
  freq.strip_suffix(" MHz").unwrap_or(freq)
}

/// 数值在频率尺上的百分比位置（144.300–145.200 MHz 线性映射）。
#[must_use]
pub fn dial_pos(mhz: f64) -> f64 {
  (mhz - APR_DIAL_MIN_MHZ) / (APR_DIAL_MAX_MHZ - APR_DIAL_MIN_MHZ) * 100.0
}

/// 一个频点分组里的区域：`source` 指向 [`APRS_FREQS`] 下标，原文用途整句仍从那里取。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct AprFreqRegion {
  /// [`APRS_FREQS`] 下标。
  pub source: usize,
  /// 区域名（从原文用途句里提取的扫读键）。
  pub name: &'static str,
  /// 原文括号里的补充（如 `9600 bps`）。
  pub tag: Option<&'static str>,
}

/// 按频率值合并后的频点：同一个频率值只出现一次，区域各自成行。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct AprFreqGroup {
  /// 该频率值在 [`APRS_FREQS`] 里的首个下标（取频点与数值）。
  pub source: usize,
  pub tone: AprTone,
  pub regions: &'static [AprFreqRegion],
  /// 频率尺上的短区域标签（共用频点由各区域名拼接，此字段为 `None`）。
  pub dial_label: Option<&'static str>,
}

impl AprFreqGroup {
  /// 频点数值（MHz）：由 `APRS_FREQS[source]` 解析，图上与读数共用同一来源。
  #[must_use]
  pub fn mhz(&self) -> f64 {
    APRS_FREQS
      .get(self.source)
      .map_or(0.0, |entry| freq_mhz(entry.0))
  }

  /// 频点在频率尺上的百分比位置。
  #[must_use]
  pub fn pos(&self) -> f64 {
    dial_pos(self.mhz())
  }

  /// 同一频点是否登记了多个区域（如 144.640 MHz 的中国与日本）。
  #[must_use]
  pub fn shared(&self) -> bool {
    self.regions.len() > 1
  }
}

/// 频点分组：144.390 / 144.640（中国 + 日本）/ 144.800 / 145.175，按频率升序。
pub const APR_FREQ_GROUPS: [AprFreqGroup; 4] = [
  AprFreqGroup {
    source: 0,
    tone: AprTone::Blue,
    regions: &[AprFreqRegion {
      source: 0,
      name: "北美 / ITU 二区",
      tag: None,
    }],
    dial_label: Some("北美"),
  },
  AprFreqGroup {
    source: 1,
    tone: AprTone::Accent,
    dial_label: None,
    regions: &[
      AprFreqRegion {
        source: 1,
        name: "中国",
        tag: None,
      },
      AprFreqRegion {
        source: 3,
        name: "日本",
        tag: Some("9600 bps"),
      },
    ],
  },
  AprFreqGroup {
    source: 2,
    tone: AprTone::Green,
    regions: &[AprFreqRegion {
      source: 2,
      name: "欧洲 / ITU 一区",
      tag: None,
    }],
    dial_label: Some("欧洲"),
  },
  AprFreqGroup {
    source: 4,
    tone: AprTone::Gold,
    regions: &[AprFreqRegion {
      source: 4,
      name: "澳大利亚",
      tag: None,
    }],
    dial_label: Some("澳大利亚"),
  },
];

/// 频点分组的区域总数（各频点区域行之和）。
#[must_use]
pub const fn region_count() -> usize {
  let mut total = 0;
  let mut index = 0;
  while index < APR_FREQ_GROUPS.len() {
    total += APR_FREQ_GROUPS[index].regions.len();
    index += 1;
  }
  total
}

/// 用法形态小图：只表示形态，不是 APRS 报文格式、符号码或设备界面。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum AprUseGlyph {
  Track,
  Weather,
  Message,
  Emergency,
}

impl AprUseGlyph {
  /// 与页面 `data-glyph` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Track => "track",
      Self::Weather => "weather",
      Self::Message => "message",
      Self::Emergency => "emergency",
    }
  }
}

/// 一条用途的呈现派生：形态小图与身份色（下标与 [`APRS_USES`] 对齐）。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct AprUseMeta {
  pub glyph: AprUseGlyph,
  pub tone: AprTone,
}

/// 4 条用途的形态与色调，顺序与 [`APRS_USES`] 一致。
pub const APR_USE_META: [AprUseMeta; 4] = [
  AprUseMeta {
    glyph: AprUseGlyph::Track,
    tone: AprTone::Accent,
  },
  AprUseMeta {
    glyph: AprUseGlyph::Weather,
    tone: AprTone::Blue,
  },
  AprUseMeta {
    glyph: AprUseGlyph::Message,
    tone: AprTone::Green,
  },
  AprUseMeta {
    glyph: AprUseGlyph::Emergency,
    tone: AprTone::Gold,
  },
];

/// 页头台站链的一个节点：短键 + 名称（名称取自概念名或原文动作）。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct AprStationNode {
  /// 等宽短键（不译）：`GPS` / `TX` / `DIGI` / `IGATE` / `NET`。
  pub key: &'static str,
  pub name: &'static str,
  pub tone: AprTone,
}

/// 页头台站链：GPS → 信标 → 数字中继 → IGate → 全球跟踪，只示意流向。
pub const APR_STATION_CHAIN: [AprStationNode; 5] = [
  AprStationNode {
    key: "GPS",
    name: "定位",
    tone: AprTone::Blue,
  },
  AprStationNode {
    key: "TX",
    name: "信标",
    tone: AprTone::Accent,
  },
  AprStationNode {
    key: "DIGI",
    name: "数字中继",
    tone: AprTone::Gold,
  },
  AprStationNode {
    key: "IGATE",
    name: "IGate",
    tone: AprTone::Green,
  },
  AprStationNode {
    key: "NET",
    name: "全球跟踪",
    tone: AprTone::Green,
  },
];

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn aprs_data_populated() {
    assert!(!APRS_CONCEPTS.is_empty());
    assert!(!APRS_FREQS.is_empty());
    assert!(!APRS_USES.is_empty());
  }

  #[test]
  fn chain_covers_every_concept_once_in_report_order() {
    let mut covered: Vec<usize> = std::iter::once(APR_LEAD.concept)
      .chain(APR_CHAIN.iter().map(|node| node.concept))
      .collect();
    covered.sort_unstable();
    assert_eq!(covered, (0..APRS_CONCEPTS.len()).collect::<Vec<_>>());
    assert_eq!(
      APR_CHAIN.map(|node| node.role),
      [
        AprRole::Collect,
        AprRole::Transmit,
        AprRole::Relay,
        AprRole::Gate,
      ]
    );
    assert_eq!(
      APR_ROLE_LABELS,
      AprRole::ALL.map(AprRole::label),
      "角色词顺序应与 ALL 一致"
    );
    assert_eq!(
      APR_CHAIN.map(|node| node.en),
      ["GPS / POSITION", "BEACON", "DIGIPEATER", "INTERNET GATEWAY"]
    );
    assert!(APR_CHAIN.iter().all(|node| !node.handoff.is_empty()));
  }

  const APR_ROLE_LABELS: [&str; 5] = ["系统", "采集", "发射", "转发", "汇入"];

  #[test]
  fn roles_use_distinct_labels_and_tags() {
    assert_eq!(
      AprRole::ALL.map(AprRole::as_str),
      ["system", "collect", "transmit", "relay", "gate"]
    );
    let mut labels: Vec<&str> = AprRole::ALL.iter().map(|role| role.label()).collect();
    labels.sort_unstable();
    labels.dedup();
    assert_eq!(labels.len(), AprRole::ALL.len());
    let mut tags: Vec<&str> = [
      AprTone::Blue,
      AprTone::Accent,
      AprTone::Gold,
      AprTone::Green,
    ]
    .map(AprTone::as_str)
    .to_vec();
    tags.sort_unstable();
    tags.dedup();
    assert_eq!(tags, ["accent", "blue", "gold", "green"]);
  }

  #[test]
  fn frequency_groups_cover_every_source_once_in_ascending_order() {
    let mut sources: Vec<usize> = APR_FREQ_GROUPS
      .iter()
      .flat_map(|group| group.regions.iter().map(|region| region.source))
      .collect();
    sources.sort_unstable();
    assert_eq!(sources, (0..APRS_FREQS.len()).collect::<Vec<_>>());
    for window in APR_FREQ_GROUPS.windows(2) {
      assert!(window[0].mhz() < window[1].mhz(), "频点分组应按频率升序");
    }
    for group in &APR_FREQ_GROUPS {
      assert_eq!(
        freq_value(APRS_FREQS[group.source].0).matches('.').count(),
        1,
        "频点显示值只带一个小数点"
      );
      assert!(
        group.mhz() >= APR_DIAL_MIN_MHZ && group.mhz() <= APR_DIAL_MAX_MHZ,
        "{} MHz 超出频率尺范围",
        group.mhz()
      );
      for region in group.regions {
        let (freq, usage) = APRS_FREQS[region.source];
        assert_eq!(
          freq, APRS_FREQS[group.source].0,
          "{} 的原始频率与分组读数不一致",
          region.name
        );
        assert!(
          usage.starts_with(region.name),
          "区域名应从用途原文开头提取：{}",
          region.name
        );
        if let Some(tag) = region.tag {
          assert!(usage.contains(tag), "补充标签应出现在原文里：{tag}");
        }
      }
    }
    for group in &APR_FREQ_GROUPS {
      match (group.shared(), group.dial_label) {
        (true, None) => {}
        (false, Some(label)) => assert!(
          group.regions[0].name.starts_with(label),
          "短区域标签应取自区域名：{label}"
        ),
        (true, Some(_)) | (false, None) => {
          panic!("共用频点不带短标签，单区域频点必须带短标签")
        }
      }
    }
    let shared: Vec<&AprFreqGroup> = APR_FREQ_GROUPS
      .iter()
      .filter(|group| group.shared())
      .collect();
    assert_eq!(shared.len(), 1);
    assert_eq!(freq_value(APRS_FREQS[shared[0].source].0), "144.640");
    assert_eq!(
      shared[0]
        .regions
        .iter()
        .map(|region| region.name)
        .collect::<Vec<_>>(),
      ["中国", "日本"]
    );
    assert_eq!(region_count(), APRS_FREQS.len());
  }

  #[test]
  fn dial_positions_are_linear_over_the_ruler() {
    assert!((APR_DIAL_MIN_MHZ - 144.3).abs() < f64::EPSILON);
    assert!((APR_DIAL_MAX_MHZ - 145.2).abs() < f64::EPSILON);
    assert!(dial_pos(APR_DIAL_MIN_MHZ).abs() < 1e-9);
    assert!((dial_pos(APR_DIAL_MAX_MHZ) - 100.0).abs() < 1e-9);
    assert!((dial_pos(144.39) - 10.0).abs() < 1e-9);
    assert!((dial_pos(144.64) - 37.777_777_8).abs() < 1e-6);
    assert!((dial_pos(144.8) - 55.555_555_6).abs() < 1e-6);
    assert!((dial_pos(145.175) - 97.222_222_2).abs() < 1e-6);
    for group in &APR_FREQ_GROUPS {
      assert!(
        (group.pos() - dial_pos(group.mhz())).abs() < 1e-9,
        "分组位置应统一走 dial_pos"
      );
    }
    assert_eq!(freq_value("144.390 MHz"), "144.390");
    assert!((freq_mhz("144.390 MHz") - 144.39).abs() < 1e-9);
    assert_eq!(freq_mhz("not-a-number"), 0.0);
    for group in &APR_FREQ_GROUPS {
      assert!(group.mhz() > 0.0, "频率字段都应能解析成 MHz 数值");
    }
  }

  #[test]
  fn dial_ticks_match_the_ruler_bounds() {
    assert_eq!(APR_DIAL_TICKS.len(), 10);
    assert!(APR_DIAL_TICKS[0].major && APR_DIAL_TICKS[0].label == "144.3");
    assert!(APR_DIAL_TICKS[9].major && APR_DIAL_TICKS[9].label == "145.2");
    let majors: Vec<&AprDialTick> = APR_DIAL_TICKS.iter().filter(|tick| tick.major).collect();
    assert_eq!(majors.len(), 4);
    assert_eq!(
      majors.iter().map(|tick| tick.label).collect::<Vec<_>>(),
      ["144.3", "144.6", "144.9", "145.2"]
    );
    assert!(
      APR_DIAL_TICKS
        .iter()
        .all(|tick| tick.major == !tick.label.is_empty())
    );
    assert!((APR_DIAL_TICKS[0].mhz - APR_DIAL_MIN_MHZ).abs() < f64::EPSILON);
    assert!((APR_DIAL_TICKS[9].mhz - APR_DIAL_MAX_MHZ).abs() < f64::EPSILON);
    for window in APR_DIAL_TICKS.windows(2) {
      assert!((window[1].mhz - window[0].mhz - 0.1).abs() < 1e-9);
    }
  }

  #[test]
  fn use_meta_aligns_with_the_use_list() {
    assert_eq!(APR_USE_META.len(), APRS_USES.len());
    let glyphs: Vec<&str> = APR_USE_META
      .iter()
      .map(|meta| meta.glyph.as_str())
      .collect();
    assert_eq!(glyphs, ["track", "weather", "message", "emergency"]);
    let tones: Vec<&str> = APR_USE_META.iter().map(|meta| meta.tone.as_str()).collect();
    assert_eq!(tones, ["accent", "blue", "green", "gold"]);
    for (index, (name, _)) in APRS_USES.iter().enumerate() {
      assert!(!name.is_empty(), "第 {} 条用途缺少名称", index + 1);
    }
  }

  #[test]
  fn station_chain_names_come_from_the_concept_text() {
    assert_eq!(
      APR_STATION_CHAIN.map(|node| node.key),
      ["GPS", "TX", "DIGI", "IGATE", "NET"]
    );
    for node in &APR_STATION_CHAIN {
      let appears = APRS_CONCEPTS
        .iter()
        .any(|(name, desc)| *name == node.name || desc.contains(node.name));
      assert!(appears, "台站链名称应出自概念名或原文：{}", node.name);
    }
    let net = APR_STATION_CHAIN[4];
    assert_eq!(net.name, "全球跟踪");
    assert!(APRS_CONCEPTS[2].1.contains(net.name));
  }
}
