//! 软件定义无线电 SDR：概念、架构与常用软件。

/// 核心概念。
pub const SDR_CONCEPTS: &[(&str, &str)] = &[
  (
    "SDR",
    "Software Defined Radio，用软件完成调制解调、滤波等大部分信号处理。",
  ),
  (
    "正交采样",
    "I/Q 两路信号采样，可还原幅度与相位，是 SDR 的核心。",
  ),
  (
    "直接采样",
    "ADC 直接对射频采样，无需模拟变频，代表高端 SDR。",
  ),
  (
    "RTL-SDR",
    "基于电视棒芯片的廉价接收机，覆盖约 24MHz–1.7GHz，入门首选。",
  ),
  (
    "频谱瀑布图",
    "实时显示频率-时间-强度的三维视图，直观观察信号。",
  ),
];

/// 常用软件。
pub const SDR_SOFTWARE: &[(&str, &str)] = &[
  ("SDR#", "Windows 平台最流行的 SDR 接收软件。"),
  ("Gqrx", "Linux/macOS 常用 SDR 接收软件。"),
  ("SDR++", "跨平台、开源、界面现代的 SDR 软件。"),
  ("HDSDR", "Windows 常用，支持多种硬件与插件。"),
  (
    "WSJT-X / JTDX",
    "基于 SDR 收发的弱信号数字模式软件（FT8/FT4/JT65）。",
  ),
];

/// 在线 SDR 平台（无需本地硬件，浏览器直接收听）。
pub const WEB_SDR: &[(&str, &str)] = &[
  (
    "WebSDR",
    "荷兰 Twente 大学运营，全球多站点，浏览器直接收听。",
  ),
  ("KiwiSDR", "全球爱好者架设的在线接收机，覆盖 0–30MHz。"),
  ("KFS WebSDR", "美国 Half Moon Bay 站点，覆盖范围广。"),
  ("GlobalTuners", "远程电台控制，可操作全球各地接收机。"),
];

/// 概念链上一站的角色：从原文身份词摘出，只帮助扫读。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum SdrRole {
  Definition,
  Method,
  Architecture,
  Device,
  View,
}

impl SdrRole {
  /// 显示顺序：定义 → 方法 → 架构 → 设备 → 视图。
  pub const ALL: [Self; SDR_CONCEPTS.len()] = [
    Self::Definition,
    Self::Method,
    Self::Architecture,
    Self::Device,
    Self::View,
  ];

  /// 与页面 `data-role` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Definition => "definition",
      Self::Method => "method",
      Self::Architecture => "architecture",
      Self::Device => "device",
      Self::View => "view",
    }
  }
}

/// 概念链的分段：原理 3 · 硬件 1 · 显示 1。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum SdrSegment {
  Principle,
  Hardware,
  Display,
}

impl SdrSegment {
  /// 显示顺序：原理 → 硬件 → 显示。
  pub const ALL: [Self; 3] = [Self::Principle, Self::Hardware, Self::Display];

  /// 与页面 `data-seg` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Principle => "principle",
      Self::Hardware => "hardware",
      Self::Display => "display",
    }
  }

  /// 该分段覆盖的概念下标（与 [`SDR_NODES`] 的 `segment` 一致）。
  #[must_use]
  pub const fn row_indices(self) -> &'static [usize] {
    match self {
      Self::Principle => &[0, 1, 2],
      Self::Hardware => &[3],
      Self::Display => &[4],
    }
  }

  /// 该分段的概念条数（由行下标派生）。
  #[must_use]
  pub const fn count(self) -> usize {
    self.row_indices().len()
  }
}

/// 节点形态小图：只表达原文所述形态，不是频谱或实测曲线。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum SdrGlyph {
  Sine,
  Iq,
  Adc,
  Dongle,
  Fall,
}

impl SdrGlyph {
  /// 与设计板一致的图形标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Sine => "sine",
      Self::Iq => "iq",
      Self::Adc => "adc",
      Self::Dongle => "dongle",
      Self::Fall => "fall",
    }
  }
}

/// 概念节点的身份色：只帮助扫读，不表示推荐。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum SdrTone {
  Accent,
  Blue,
  Violet,
  Green,
  Gold,
}

impl SdrTone {
  /// 与页面 `data-tone` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Accent => "accent",
      Self::Blue => "blue",
      Self::Violet => "violet",
      Self::Green => "green",
      Self::Gold => "gold",
    }
  }
}

/// 概念链一站的呈现派生（与 [`SDR_CONCEPTS`] 同序）。
pub struct SdrNode {
  pub role: SdrRole,
  pub segment: SdrSegment,
  pub en: &'static str,
  pub tone: SdrTone,
  pub glyph: SdrGlyph,
}

/// 5 站：定义 → 采样方法 → 采样架构 → 设备 → 显示。
pub const SDR_NODES: [SdrNode; SDR_CONCEPTS.len()] = [
  SdrNode {
    role: SdrRole::Definition,
    segment: SdrSegment::Principle,
    en: "DEF",
    tone: SdrTone::Accent,
    glyph: SdrGlyph::Sine,
  },
  SdrNode {
    role: SdrRole::Method,
    segment: SdrSegment::Principle,
    en: "IQ",
    tone: SdrTone::Blue,
    glyph: SdrGlyph::Iq,
  },
  SdrNode {
    role: SdrRole::Architecture,
    segment: SdrSegment::Principle,
    en: "ADC",
    tone: SdrTone::Violet,
    glyph: SdrGlyph::Adc,
  },
  SdrNode {
    role: SdrRole::Device,
    segment: SdrSegment::Hardware,
    en: "USB",
    tone: SdrTone::Green,
    glyph: SdrGlyph::Dongle,
  },
  SdrNode {
    role: SdrRole::View,
    segment: SdrSegment::Display,
    en: "VIEW",
    tone: SdrTone::Gold,
    glyph: SdrGlyph::Fall,
  },
];

/// 常用软件的分组：接收软件 4 + 数字模式 1。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum SdrSoftwareGroup {
  Receive,
  Digital,
}

impl SdrSoftwareGroup {
  /// 显示顺序：接收软件 → 数字模式。
  pub const ALL: [Self; 2] = [Self::Receive, Self::Digital];

  /// 与页面 `data-group` 一致的标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Receive => "rx",
      Self::Digital => "digital",
    }
  }

  /// 该组在 [`SDR_SOFTWARE`] 中的行下标（组内保持原文顺序）。
  #[must_use]
  pub const fn rows(self) -> &'static [usize] {
    match self {
      Self::Receive => &[0, 1, 2, 3],
      Self::Digital => &[4],
    }
  }

  /// 该组的软件条数（由行下标派生）。
  #[must_use]
  pub const fn count(self) -> usize {
    self.rows().len()
  }
}

/// 平台标签：只摘原文用词，原文没写平台的条目不补平台。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum SdrChip {
  Windows,
  LinuxMacos,
  CrossPlatform,
  OpenSource,
  Plugin,
  WeakDigital,
  Ft8Ft4Jt65,
}

/// 一条常用软件的呈现派生（与 [`SDR_SOFTWARE`] 同序）。
pub struct SdrSoftwareMeta {
  pub group: SdrSoftwareGroup,
  pub chips: &'static [SdrChip],
}

/// 接收 4 条（SDR# / Gqrx / SDR++ / HDSDR）+ 数字模式 1 条（WSJT-X / JTDX）。
pub const SDR_SOFTWARE_META: [SdrSoftwareMeta; SDR_SOFTWARE.len()] = [
  SdrSoftwareMeta {
    group: SdrSoftwareGroup::Receive,
    chips: &[SdrChip::Windows],
  },
  SdrSoftwareMeta {
    group: SdrSoftwareGroup::Receive,
    chips: &[SdrChip::LinuxMacos],
  },
  SdrSoftwareMeta {
    group: SdrSoftwareGroup::Receive,
    chips: &[SdrChip::CrossPlatform, SdrChip::OpenSource],
  },
  SdrSoftwareMeta {
    group: SdrSoftwareGroup::Receive,
    chips: &[SdrChip::Windows, SdrChip::Plugin],
  },
  SdrSoftwareMeta {
    group: SdrSoftwareGroup::Digital,
    chips: &[SdrChip::WeakDigital, SdrChip::Ft8Ft4Jt65],
  },
];

/// 在线收听三列（站点 / 运营 · 覆盖 / 能力 · 方式）：只重排原文用词。
///
/// 空串表示原文未给出该字段（KFS 未给方式、GlobalTuners 未给站点），不补数、不猜。
pub struct SdrWebMeta {
  pub org: &'static str,
  pub coverage: &'static str,
  pub access: &'static str,
}

/// 4 条在线入口的三列读数（与 [`WEB_SDR`] 同序）。
pub const SDR_WEB_META: [SdrWebMeta; WEB_SDR.len()] = [
  SdrWebMeta {
    org: "荷兰 Twente 大学",
    coverage: "全球多站点",
    access: "浏览器直接收听",
  },
  SdrWebMeta {
    org: "全球爱好者架设",
    coverage: "0–30MHz",
    access: "在线接收机",
  },
  SdrWebMeta {
    org: "美国 Half Moon Bay",
    coverage: "覆盖范围广",
    access: "",
  },
  SdrWebMeta {
    org: "",
    coverage: "全球各地接收机",
    access: "远程电台控制",
  },
];

/// 页头监看的频谱柱高度（百分比，左 → 右）：只表示形态，不标刻度。
pub const SDR_MONITOR_BARS: [u8; 20] = [
  18, 26, 34, 22, 30, 16, 24, 40, 52, 62, 44, 28, 20, 30, 24, 34, 18, 26, 22, 16,
];

/// 峰值柱下标（两根，与载波竖带对齐）：取 [`SDR_MONITOR_BARS`] 里最高的两根。
pub const SDR_MONITOR_PEAKS: [usize; 2] = [8, 9];

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn sdr_data_populated() {
    assert!(!SDR_CONCEPTS.is_empty());
    assert!(!SDR_SOFTWARE.is_empty());
    assert!(!WEB_SDR.is_empty());
  }

  #[test]
  fn nodes_track_the_concept_table() {
    assert_eq!(SDR_NODES.len(), SDR_CONCEPTS.len());
    assert_eq!(SDR_NODES.each_ref().map(|node| node.role), SdrRole::ALL);
    assert_eq!(
      SDR_NODES.each_ref().map(|node| node.role.as_str()),
      ["definition", "method", "architecture", "device", "view"]
    );
    assert_eq!(
      SDR_NODES.each_ref().map(|node| node.segment),
      [
        SdrSegment::Principle,
        SdrSegment::Principle,
        SdrSegment::Principle,
        SdrSegment::Hardware,
        SdrSegment::Display,
      ]
    );
    assert_eq!(
      SDR_NODES.each_ref().map(|node| node.tone),
      [
        SdrTone::Accent,
        SdrTone::Blue,
        SdrTone::Violet,
        SdrTone::Green,
        SdrTone::Gold,
      ]
    );
    assert_eq!(
      SDR_NODES.each_ref().map(|node| node.glyph.as_str()),
      ["sine", "iq", "adc", "dongle", "fall"]
    );
    assert_eq!(
      SDR_NODES.each_ref().map(|node| node.en),
      ["DEF", "IQ", "ADC", "USB", "VIEW"]
    );
  }

  #[test]
  fn segments_cover_every_concept_once_in_order() {
    let indices: Vec<usize> = SdrSegment::ALL
      .into_iter()
      .flat_map(|segment| segment.row_indices().iter().copied())
      .collect();
    assert_eq!(indices, (0..SDR_CONCEPTS.len()).collect::<Vec<_>>());
    for (index, node) in SDR_NODES.iter().enumerate() {
      assert!(
        node.segment.row_indices().contains(&index),
        "概念 {index} 应落在自身分段里"
      );
    }
    assert_eq!(
      SdrSegment::ALL.each_ref().map(|segment| segment.as_str()),
      ["principle", "hardware", "display"]
    );
    assert_eq!(SdrSegment::ALL.map(|segment| segment.count()), [3, 1, 1]);
  }

  #[test]
  fn software_meta_groups_follow_the_table() {
    assert_eq!(SDR_SOFTWARE_META.len(), SDR_SOFTWARE.len());
    let indices: Vec<usize> = SdrSoftwareGroup::ALL
      .into_iter()
      .flat_map(|group| group.rows().iter().copied())
      .collect();
    assert_eq!(indices, (0..SDR_SOFTWARE.len()).collect::<Vec<_>>());
    assert_eq!(
      SdrSoftwareGroup::ALL.each_ref().map(|group| group.as_str()),
      ["rx", "digital"]
    );
    assert_eq!(SdrSoftwareGroup::ALL.map(|group| group.count()), [4, 1]);
    for (index, meta) in SDR_SOFTWARE_META.iter().enumerate() {
      assert!(
        meta.group.rows().contains(&index),
        "软件 {index} 应落在自身分组里"
      );
      assert!(!meta.chips.is_empty(), "软件 {index} 应至少有一个平台标签");
    }
    assert_eq!(
      SDR_SOFTWARE_META[4].chips,
      [SdrChip::WeakDigital, SdrChip::Ft8Ft4Jt65]
    );
    assert_eq!(
      SDR_SOFTWARE_META[3].chips,
      [SdrChip::Windows, SdrChip::Plugin]
    );
    // 平台标签只摘原文用词：每条标签的原文词都应出现在对应说明里。
    let source_word = |chip: SdrChip| match chip {
      SdrChip::Windows => "Windows",
      SdrChip::LinuxMacos => "Linux/macOS",
      SdrChip::CrossPlatform => "跨平台",
      SdrChip::OpenSource => "开源",
      SdrChip::Plugin => "插件",
      SdrChip::WeakDigital => "弱信号数字模式",
      SdrChip::Ft8Ft4Jt65 => "FT8/FT4/JT65",
    };
    for (index, meta) in SDR_SOFTWARE_META.iter().enumerate() {
      for chip in meta.chips {
        let word = source_word(*chip);
        assert!(
          SDR_SOFTWARE[index].1.contains(word),
          "{} 的标签「{word}」应出自原文",
          SDR_SOFTWARE[index].0
        );
      }
    }
  }

  #[test]
  fn web_meta_reorders_the_original_without_guessing() {
    assert_eq!(SDR_WEB_META.len(), WEB_SDR.len());
    for (index, meta) in SDR_WEB_META.iter().enumerate() {
      let (_, desc) = WEB_SDR[index];
      for field in [meta.org, meta.coverage, meta.access] {
        if !field.is_empty() {
          assert!(
            desc.contains(field),
            "在线入口 {index} 的字段「{field}」应出自原文"
          );
        }
      }
    }
    // 原文缺项保持空串：KFS 未给方式，GlobalTuners 未给站点。
    assert!(SDR_WEB_META[2].access.is_empty());
    assert!(SDR_WEB_META[3].org.is_empty());
    assert!(!WEB_SDR[2].1.contains("方式"));
    assert!(!WEB_SDR[3].1.contains("站点"));
  }

  #[test]
  fn monitor_peaks_are_the_two_tallest_bars() {
    assert_eq!(SDR_MONITOR_BARS.len(), 20);
    let mut ranked: Vec<(usize, u8)> = SDR_MONITOR_BARS.iter().copied().enumerate().collect();
    ranked.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(&b.0)));
    let mut peaks = SDR_MONITOR_PEAKS;
    peaks.sort_unstable();
    let mut top: [usize; 2] = [ranked[0].0, ranked[1].0];
    top.sort_unstable();
    assert_eq!(peaks, top);
    assert!(
      SDR_MONITOR_PEAKS
        .iter()
        .all(|&i| i < SDR_MONITOR_BARS.len())
    );
  }
}
