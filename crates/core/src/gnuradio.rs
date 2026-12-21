//! SDR 硬件与 GNU Radio：接收机选型与软件无线电流图。

/// 硬件选型。
pub const SDR_HARDWARE: &[(&str, &str, &str)] = &[
  ("RTL-SDR", "接收", "约 24MHz–1.7GHz，廉价入门首选。"),
  ("Airspy", "接收", "高性能接收机，R2 / Mini 覆盖宽频。"),
  ("SDRplay RSP", "接收", "宽频接收，覆盖 LW/MW/HF/VHF/UHF。"),
  ("HackRF One", "收发", "1MHz–6GHz 半双工收发，适合实验。"),
  ("USRP", "收发", "高端软件无线电平台，科研与基站。"),
  ("ICOM IC-705", "收发一体", "内置频谱瀑布，便携全频段收发。"),
];

/// GNU Radio 概念。
pub const GNU_RADIO_CONCEPTS: &[(&str, &str)] = &[
  ("流图 Flowgraph", "用模块（block）连接成信号处理流水线。"),
  (
    "信号源 / 汇",
    "Source 采集、Sink 输出，中间连接滤波器、解调器等模块。",
  ),
  ("GNU Radio Companion", "图形化拖拽搭建流图的工具（GRC）。"),
  (
    "采样率与带宽",
    "采样率决定可观察带宽，需满足奈奎斯特采样定理。",
  ),
  ("应用", "解码数传、分析信号、自研接收机原型。"),
];

/// 上手要点。
pub const GNU_RADIO_TIPS: &[&str] = &[
  "入门从 GRC 拖拽「信号源 → 低通 → 解调 → 音频输出」开始。",
  "先熟悉 FM 接收流图，再尝试 AM / SSB 与数字模式解码。",
  "注意驱动与采样率设置，避免丢样（underflow / overflow）。",
  "配合 RTL-SDR 驱动（rtl-sdr）与 SoapySDR 通用接口。",
];

/// 身份色：接收蓝、收发紫、收发一体金；概念与阶段按承担的角色取色，只帮助扫读。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum GnuTone {
  Accent,
  Blue,
  Violet,
  Gold,
  Green,
}

impl GnuTone {
  /// 与页面 `data-tone` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Accent => "accent",
      Self::Blue => "blue",
      Self::Violet => "violet",
      Self::Gold => "gold",
      Self::Green => "green",
    }
  }
}

/// 选型架的一条类型栏：接收 3 · 收发 2 · 收发一体 1。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum GnuLane {
  Receive,
  Transceive,
  AllInOne,
}

impl GnuLane {
  /// 显示顺序：接收 → 收发 → 收发一体。
  pub const ALL: [Self; 3] = [Self::Receive, Self::Transceive, Self::AllInOne];

  /// 与页面 `data-lane` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Receive => "receive",
      Self::Transceive => "transceive",
      Self::AllInOne => "all-in-one",
    }
  }

  /// core 原文「类型」列的用词（显示时经知识库词典翻译）。
  #[must_use]
  pub const fn kind(self) -> &'static str {
    match self {
      Self::Receive => "接收",
      Self::Transceive => "收发",
      Self::AllInOne => "收发一体",
    }
  }

  /// 等宽英文缩写（不翻译）。
  #[must_use]
  pub const fn en(self) -> &'static str {
    match self {
      Self::Receive => "RX",
      Self::Transceive => "TX / RX",
      Self::AllInOne => "ALL-IN-ONE",
    }
  }

  /// 身份色：只帮助扫读，不表示推荐。
  #[must_use]
  pub const fn tone(self) -> GnuTone {
    match self {
      Self::Receive => GnuTone::Blue,
      Self::Transceive => GnuTone::Violet,
      Self::AllInOne => GnuTone::Gold,
    }
  }

  /// 该类型在 [`SDR_HARDWARE`] 中的行下标（组内保持原文顺序）。
  #[must_use]
  pub const fn rows(self) -> &'static [usize] {
    match self {
      Self::Receive => &[0, 1, 2],
      Self::Transceive => &[3, 4],
      Self::AllInOne => &[5],
    }
  }

  /// 该类型的机型条数（由行下标派生）。
  #[must_use]
  pub const fn count(self) -> usize {
    self.rows().len()
  }
}

/// 一条机型的呈现派生：覆盖（摘原文，空串表示说明未给出）与定位标签（只摘原文用词）。
pub struct GnuHardwareMeta {
  pub cover: &'static str,
  pub tags: &'static [&'static str],
}

/// 6 款机型的覆盖与定位标签（与 [`SDR_HARDWARE`] 同序）。
///
/// USRP 原文没有覆盖范围，保持空串，不补数、不猜范围。
pub const GNU_HARDWARE_META: [GnuHardwareMeta; SDR_HARDWARE.len()] = [
  GnuHardwareMeta {
    cover: "约 24MHz–1.7GHz",
    tags: &["廉价入门首选"],
  },
  GnuHardwareMeta {
    cover: "R2 / Mini 覆盖宽频",
    tags: &["高性能接收机"],
  },
  GnuHardwareMeta {
    cover: "LW/MW/HF/VHF/UHF",
    tags: &["宽频接收"],
  },
  GnuHardwareMeta {
    cover: "1MHz–6GHz",
    tags: &["半双工收发", "适合实验"],
  },
  GnuHardwareMeta {
    cover: "",
    tags: &["科研与基站"],
  },
  GnuHardwareMeta {
    cover: "全频段",
    tags: &["便携", "内置频谱瀑布"],
  },
];

/// 一个概念积木的呈现派生（与 [`GNU_RADIO_CONCEPTS`] 同序）。
pub struct GnuConceptMeta {
  pub role: &'static str,
  pub en: &'static str,
  pub tone: GnuTone,
}

/// 5 个概念积木：结构 → 端点 → 工具 → 约束 → 产物。
pub const GNU_CONCEPT_META: [GnuConceptMeta; GNU_RADIO_CONCEPTS.len()] = [
  GnuConceptMeta {
    role: "结构",
    en: "FLOWGRAPH",
    tone: GnuTone::Accent,
  },
  GnuConceptMeta {
    role: "端点",
    en: "SOURCE / SINK",
    tone: GnuTone::Blue,
  },
  GnuConceptMeta {
    role: "工具",
    en: "GRC",
    tone: GnuTone::Violet,
  },
  GnuConceptMeta {
    role: "约束",
    en: "RATE",
    tone: GnuTone::Gold,
  },
  GnuConceptMeta {
    role: "产物",
    en: "USE",
    tone: GnuTone::Green,
  },
];

/// 示例流图节点的类别：源不画输入端口，汇不画输出端口。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum GnuFlowKind {
  Source,
  Block,
  Sink,
}

impl GnuFlowKind {
  /// 与页面 `data-kind` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Source => "source",
      Self::Block => "block",
      Self::Sink => "sink",
    }
  }
}

/// 示例流图的一个节点（名称取自「上手要点」第 1 条）。
pub struct GnuFlowNode {
  pub name: &'static str,
  pub en: &'static str,
  pub kind: GnuFlowKind,
}

/// 4 个节点：信号源 → 低通 → 解调 → 音频输出。
pub const GNU_FLOW_NODES: [GnuFlowNode; 4] = [
  GnuFlowNode {
    name: "信号源",
    en: "SOURCE",
    kind: GnuFlowKind::Source,
  },
  GnuFlowNode {
    name: "低通",
    en: "LPF",
    kind: GnuFlowKind::Block,
  },
  GnuFlowNode {
    name: "解调",
    en: "DEMOD",
    kind: GnuFlowKind::Block,
  },
  GnuFlowNode {
    name: "音频输出",
    en: "SINK",
    kind: GnuFlowKind::Sink,
  },
];

/// 一条上手要点的呈现派生（与 [`GNU_RADIO_TIPS`] 同序）。
pub struct GnuTipMeta {
  pub stage: &'static str,
  pub en: &'static str,
  pub tone: GnuTone,
}

/// 4 条要点：装第一张图 → 换模式 → 稳采样 → 接硬件。
pub const GNU_TIP_META: [GnuTipMeta; GNU_RADIO_TIPS.len()] = [
  GnuTipMeta {
    stage: "装第一张图",
    en: "BUILD",
    tone: GnuTone::Accent,
  },
  GnuTipMeta {
    stage: "换模式",
    en: "EXPAND",
    tone: GnuTone::Blue,
  },
  GnuTipMeta {
    stage: "稳采样",
    en: "STABILIZE",
    tone: GnuTone::Violet,
  },
  GnuTipMeta {
    stage: "接硬件",
    en: "DRIVER",
    tone: GnuTone::Green,
  },
];

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn gnuradio_data_populated() {
    assert!(!SDR_HARDWARE.is_empty());
    assert!(!GNU_RADIO_CONCEPTS.is_empty());
    assert!(!GNU_RADIO_TIPS.is_empty());
  }

  #[test]
  fn lanes_cover_every_hardware_row_once_in_order() {
    let indices: Vec<usize> = GnuLane::ALL
      .into_iter()
      .flat_map(|lane| lane.rows().iter().copied())
      .collect();
    assert_eq!(indices, (0..SDR_HARDWARE.len()).collect::<Vec<_>>());
    assert_eq!(
      GnuLane::ALL.each_ref().map(|lane| lane.as_str()),
      ["receive", "transceive", "all-in-one"]
    );
    assert_eq!(GnuLane::ALL.each_ref().map(|lane| lane.count()), [3, 2, 1]);
    assert_eq!(
      GnuLane::ALL.each_ref().map(|lane| lane.en()),
      ["RX", "TX / RX", "ALL-IN-ONE"]
    );
    assert_eq!(
      GnuLane::ALL.each_ref().map(|lane| lane.tone()),
      [GnuTone::Blue, GnuTone::Violet, GnuTone::Gold]
    );
    for lane in GnuLane::ALL {
      for &row in lane.rows() {
        assert_eq!(
          SDR_HARDWARE[row].1,
          lane.kind(),
          "机型 {} 的类型应落在 {} 栏",
          SDR_HARDWARE[row].0,
          lane.kind()
        );
      }
    }
  }

  #[test]
  fn hardware_meta_comes_from_the_original_text() {
    assert_eq!(GNU_HARDWARE_META.len(), SDR_HARDWARE.len());
    for (index, meta) in GNU_HARDWARE_META.iter().enumerate() {
      let (name, _, desc) = SDR_HARDWARE[index];
      if !meta.cover.is_empty() {
        assert!(
          desc.contains(meta.cover),
          "{name} 的覆盖「{}」应出自说明原文",
          meta.cover
        );
      }
      assert!(!meta.tags.is_empty(), "{name} 应至少有一个定位标签");
      for tag in meta.tags {
        assert!(desc.contains(tag), "{name} 的标签「{tag}」应出自说明原文");
      }
    }
    // USRP 原文没有覆盖范围：保持空串，不补数、不猜范围。
    assert!(GNU_HARDWARE_META[4].cover.is_empty());
    assert!(!SDR_HARDWARE[4].2.contains("覆盖"));
  }

  #[test]
  fn concept_and_tip_meta_track_the_tables() {
    assert_eq!(GNU_CONCEPT_META.len(), GNU_RADIO_CONCEPTS.len());
    assert_eq!(GNU_TIP_META.len(), GNU_RADIO_TIPS.len());
    assert_eq!(
      GNU_CONCEPT_META.each_ref().map(|meta| meta.en),
      ["FLOWGRAPH", "SOURCE / SINK", "GRC", "RATE", "USE"]
    );
    assert_eq!(
      GNU_CONCEPT_META.each_ref().map(|meta| meta.tone),
      [
        GnuTone::Accent,
        GnuTone::Blue,
        GnuTone::Violet,
        GnuTone::Gold,
        GnuTone::Green,
      ]
    );
    assert_eq!(
      GNU_TIP_META.each_ref().map(|meta| meta.en),
      ["BUILD", "EXPAND", "STABILIZE", "DRIVER"]
    );
    assert_eq!(
      GNU_TIP_META.each_ref().map(|meta| meta.tone),
      [
        GnuTone::Accent,
        GnuTone::Blue,
        GnuTone::Violet,
        GnuTone::Green,
      ]
    );
    for meta in &GNU_CONCEPT_META {
      assert!(!meta.role.is_empty());
    }
    for meta in &GNU_TIP_META {
      assert!(!meta.stage.is_empty());
    }
  }

  #[test]
  fn flow_nodes_come_from_the_first_tip() {
    assert_eq!(GNU_FLOW_NODES.len(), 4);
    let first = GNU_RADIO_TIPS[0];
    for node in &GNU_FLOW_NODES {
      assert!(
        first.contains(node.name),
        "示例流图节点「{}」应出自第一条要点",
        node.name
      );
    }
    assert_eq!(
      GNU_FLOW_NODES.each_ref().map(|node| node.en),
      ["SOURCE", "LPF", "DEMOD", "SINK"]
    );
    assert_eq!(
      GNU_FLOW_NODES.each_ref().map(|node| node.kind),
      [
        GnuFlowKind::Source,
        GnuFlowKind::Block,
        GnuFlowKind::Block,
        GnuFlowKind::Sink,
      ]
    );
    assert_eq!(
      GNU_FLOW_NODES.each_ref().map(|node| node.kind.as_str()),
      ["source", "block", "block", "sink"]
    );
  }
}
