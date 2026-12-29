//! 收发信机原理与选购：接收机关键指标、超外差架构与选购要点。

// 接收机指标与噪声概念的**单一数据源**在 `receiver` / `noise` 模块，这里只做再导出。
// 过去两个模块各写一份且口径不一致（例如动态范围只提 P1dB/IP3 而漏掉噪底这一半），
// 与 `knowledge_consistency.rs` 的建库初衷相悖。
pub use crate::noise::NOISE_CONCEPTS;
pub use crate::receiver::{NOISE_BASICS, RECEIVER_METRICS};

/// 超外差与发射机概念。
pub const TRANSCEIVER_CONCEPTS: &[(&str, &str)] = &[
  (
    "超外差",
    "把接收信号与本振混频，变频到固定中频（IF）再处理，选择性高。",
  ),
  (
    "镜像频率",
    "与本振相差一个中频的对称频率，抑制不足会产生假响应。",
  ),
  (
    "末级功放",
    "发射机的功率放大级，决定输出功率，需良好匹配天线。",
  ),
  (
    "驻波保护",
    "天线失配时自动降低功率，保护功放不被反射功率损坏。",
  ),
];

/// 选购要点。
pub const BUYING_TIPS: &[&str] = &[
  "按用途选择：本地通联选手台/车台（VHF/UHF），远距离 DX 选短波电台（HF）。",
  "关注接收指标：灵敏度、选择性、动态范围比发射功率更重要。",
  "考虑扩展：内置天调、数字模式接口（CAT/USB）、SDR 频谱显示。",
  "预算内优先保证天线与馈线质量，天线系统往往比电台本身更关键。",
];

/// 接收指标行的呈现元数据（与 [`RECEIVER_METRICS`] 源顺序一一对应）。
///
/// `en` 是行首的英文微标（固定英文，不随语言翻译）；`figure` 是关系图键：
/// `range`（动态范围的两端）/ `slope`（IP3 的 1 : 3），其余行无图。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct TrxMetricMeta {
  pub no: &'static str,
  pub en: &'static str,
  pub figure: Option<&'static str>,
}

/// 6 项接收指标的编号、英文微标与关系图键（顺序同 [`RECEIVER_METRICS`]）。
pub const TRX_METRIC_META: [TrxMetricMeta; 6] = [
  TrxMetricMeta {
    no: "01",
    en: "SENSITIVITY",
    figure: None,
  },
  TrxMetricMeta {
    no: "02",
    en: "SELECTIVITY",
    figure: None,
  },
  TrxMetricMeta {
    no: "03",
    en: "DYNAMIC RANGE",
    figure: Some("range"),
  },
  TrxMetricMeta {
    no: "04",
    en: "THIRD-ORDER INTERCEPT",
    figure: Some("slope"),
  },
  TrxMetricMeta {
    no: "05",
    en: "BLOCKING",
    figure: None,
  },
  TrxMetricMeta {
    no: "06",
    en: "IMAGE REJECTION",
    figure: None,
  },
];

/// 一条概念落点卡的呈现元数据（与 [`TRANSCEIVER_CONCEPTS`] 源顺序一一对应）。
///
/// `lane` 是所属链路（`RX` / `TX`）；`station` 是落点站名、`key` 是卡底关键行，
/// 两者都是呈现派生，不新增架构、器件或指标。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct TrxConceptMeta {
  pub no: &'static str,
  pub en: &'static str,
  pub tone: &'static str,
  pub lane: &'static str,
  pub station: &'static str,
  pub key: &'static str,
}

/// 4 条概念落点的编号、英文微标、色相、链路与落点（顺序同 [`TRANSCEIVER_CONCEPTS`]）。
pub const TRX_CONCEPT_META: [TrxConceptMeta; 4] = [
  TrxConceptMeta {
    no: "C1",
    en: "SUPERHETERODYNE",
    tone: "blue",
    lane: "RX",
    station: "混频 → 中频（IF）",
    key: "混频 → 固定中频",
  },
  TrxConceptMeta {
    no: "C2",
    en: "IMAGE FREQUENCY",
    tone: "violet",
    lane: "RX",
    station: "混频前的对称频率",
    key: "相差一个中频",
  },
  TrxConceptMeta {
    no: "C3",
    en: "FINAL AMPLIFIER",
    tone: "accent",
    lane: "TX",
    station: "发射链 · 末级",
    key: "决定输出功率",
  },
  TrxConceptMeta {
    no: "C4",
    en: "SWR PROTECTION",
    tone: "green",
    lane: "TX",
    station: "天线口 · 失配检测",
    key: "失配降功率",
  },
];

/// 一张选购决策卡的呈现元数据（与 [`BUYING_TIPS`] 源顺序一一对应）。
///
/// `short` 是短名（用途 / 指标 / 扩展 / 预算），`key` 是关键行，`chips` 是摘词；
/// 三者只服务扫读，完整意思仍以每条要点原句为准。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct TrxTipMeta {
  pub no: &'static str,
  pub tone: &'static str,
  pub short: &'static str,
  pub key: &'static str,
  pub chips: &'static [&'static str],
}

/// 4 张决策卡的编号、色相、短名、关键行与摘词（顺序同 [`BUYING_TIPS`]）。
pub const TRX_TIP_META: [TrxTipMeta; 4] = [
  TrxTipMeta {
    no: "01",
    tone: "blue",
    short: "用途",
    key: "本地 VHF/UHF · 远距离 DX HF",
    chips: &["本地通联", "VHF / UHF", "远距离 DX", "HF"],
  },
  TrxTipMeta {
    no: "02",
    tone: "gold",
    short: "指标",
    key: "接收指标 > 发射功率",
    chips: &["灵敏度", "选择性", "动态范围", "发射功率"],
  },
  TrxTipMeta {
    no: "03",
    tone: "violet",
    short: "扩展",
    key: "天调 · CAT/USB · SDR 频谱",
    chips: &["内置天调", "CAT / USB", "SDR 频谱显示"],
  },
  TrxTipMeta {
    no: "04",
    tone: "green",
    short: "预算",
    key: "天线与馈线优先",
    chips: &["天线", "馈线", "比电台更关键"],
  },
];

/// 双链仪一站（呈现派生）：站名与链位只表达概念落在链路哪一段。
///
/// `kind` 是站形符号键（与站名一一对应）；`concept` 指向 [`TRX_CONCEPT_META`] 的编号，
/// `dashed` 提示镜像站是对称频率而不是一条实体支路。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct TrxRigNode {
  pub kind: &'static str,
  pub label: &'static str,
  pub concept: Option<&'static str>,
  pub dashed: bool,
}

/// 接收链 5 站（解调 / 中频 / 混频 / 镜像 / 前端）。
pub const TRX_RX_NODES: [TrxRigNode; 5] = [
  TrxRigNode {
    kind: "demod",
    label: "解调",
    concept: None,
    dashed: false,
  },
  TrxRigNode {
    kind: "if",
    label: "中频",
    concept: None,
    dashed: false,
  },
  TrxRigNode {
    kind: "mixer",
    label: "混频",
    concept: Some("C1"),
    dashed: false,
  },
  TrxRigNode {
    kind: "image",
    label: "镜像",
    concept: Some("C2"),
    dashed: true,
  },
  TrxRigNode {
    kind: "frontend",
    label: "前端",
    concept: None,
    dashed: false,
  },
];

/// 发射链 4 站（话筒 / 驱动 / 功放 / 保护）。
pub const TRX_TX_NODES: [TrxRigNode; 4] = [
  TrxRigNode {
    kind: "mic",
    label: "话筒",
    concept: None,
    dashed: false,
  },
  TrxRigNode {
    kind: "driver",
    label: "驱动",
    concept: None,
    dashed: false,
  },
  TrxRigNode {
    kind: "pa",
    label: "功放",
    concept: Some("C3"),
    dashed: false,
  },
  TrxRigNode {
    kind: "swr",
    label: "保护",
    concept: Some("C4"),
    dashed: false,
  },
];

/// 本页原文段数：6 项指标 × 3 字段 + 4 条概念 × 2 字段 + 4 条要点 = 30。
#[must_use]
pub fn transceiver_segment_count() -> usize {
  RECEIVER_METRICS.len() * 3 + TRANSCEIVER_CONCEPTS.len() * 2 + BUYING_TIPS.len()
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn transceiver_data_populated() {
    assert!(RECEIVER_METRICS.len() >= 4);
    assert!(!TRANSCEIVER_CONCEPTS.is_empty());
    assert!(!BUYING_TIPS.is_empty());
    assert!(!NOISE_CONCEPTS.is_empty());
  }

  #[test]
  fn meta_lengths_and_numbers_match_the_source_tables() {
    assert_eq!(TRX_METRIC_META.len(), RECEIVER_METRICS.len());
    assert_eq!(TRX_CONCEPT_META.len(), TRANSCEIVER_CONCEPTS.len());
    assert_eq!(TRX_TIP_META.len(), BUYING_TIPS.len());
    assert_eq!(
      TRX_METRIC_META.map(|meta| meta.no),
      ["01", "02", "03", "04", "05", "06"]
    );
    assert_eq!(
      TRX_CONCEPT_META.map(|meta| meta.no),
      ["C1", "C2", "C3", "C4"]
    );
    assert_eq!(TRX_TIP_META.map(|meta| meta.no), ["01", "02", "03", "04"]);
    // 顺序锁定：页面按下标一一对应，改顺序必须同时改元数据与视图。
    assert_eq!(
      TRX_METRIC_META.map(|meta| meta.en),
      [
        "SENSITIVITY",
        "SELECTIVITY",
        "DYNAMIC RANGE",
        "THIRD-ORDER INTERCEPT",
        "BLOCKING",
        "IMAGE REJECTION"
      ]
    );
    assert_eq!(
      TRX_METRIC_META.map(|meta| meta.figure),
      [None, None, Some("range"), Some("slope"), None, None]
    );
    assert_eq!(
      TRX_CONCEPT_META.map(|meta| meta.tone),
      ["blue", "violet", "accent", "green"]
    );
    assert_eq!(
      TRX_CONCEPT_META.map(|meta| meta.lane),
      ["RX", "RX", "TX", "TX"]
    );
    assert_eq!(
      TRX_TIP_META.map(|meta| meta.tone),
      ["blue", "gold", "violet", "green"]
    );
    assert_eq!(
      TRX_TIP_META.map(|meta| meta.short),
      ["用途", "指标", "扩展", "预算"]
    );
  }

  #[test]
  fn every_meta_text_is_populated() {
    for meta in TRX_METRIC_META {
      assert!(!meta.no.is_empty() && !meta.en.is_empty());
    }
    for meta in TRX_CONCEPT_META {
      assert!(!meta.no.is_empty() && !meta.en.is_empty());
      assert!(!meta.station.is_empty() && !meta.key.is_empty());
      assert!(meta.lane == "RX" || meta.lane == "TX");
    }
    for (index, meta) in TRX_TIP_META.iter().enumerate() {
      assert!(!meta.short.is_empty() && !meta.key.is_empty());
      assert!(!meta.chips.is_empty(), "第 {index} 条要点没有摘词");
      for chip in meta.chips {
        assert!(!chip.is_empty(), "第 {index} 条要点有空摘词");
      }
      for (a, chip) in meta.chips.iter().enumerate() {
        assert!(
          meta.chips.iter().skip(a + 1).all(|other| other != chip),
          "第 {index} 条摘词重复：{chip}"
        );
      }
    }
  }

  #[test]
  fn rig_nodes_match_the_concept_meta() {
    assert_eq!(TRX_RX_NODES.len(), 5);
    assert_eq!(TRX_TX_NODES.len(), 4);
    let mut kinds: Vec<&str> = TRX_RX_NODES
      .iter()
      .chain(TRX_TX_NODES.iter())
      .map(|node| node.kind)
      .collect();
    kinds.sort_unstable();
    kinds.dedup();
    assert_eq!(kinds.len(), TRX_RX_NODES.len() + TRX_TX_NODES.len());
    for (nodes, lane) in [(&TRX_RX_NODES[..], "RX"), (&TRX_TX_NODES[..], "TX")] {
      for node in nodes {
        assert!(!node.label.is_empty());
        assert_eq!(node.dashed, node.kind == "image");
        if let Some(no) = node.concept {
          let meta = TRX_CONCEPT_META
            .iter()
            .find(|meta| meta.no == no)
            .unwrap_or_else(|| panic!("双链仪标记 {no} 不在 TRX_CONCEPT_META 里"));
          assert_eq!(meta.lane, lane, "标记 {no} 挂错了链路");
        }
      }
    }
    let concepts: Vec<&str> = TRX_RX_NODES
      .iter()
      .chain(TRX_TX_NODES.iter())
      .filter_map(|node| node.concept)
      .collect();
    assert_eq!(concepts, ["C1", "C2", "C3", "C4"]);
  }

  #[test]
  fn transceiver_segments_are_thirty_distinct_strings() {
    let mut all: Vec<&str> = Vec::new();
    for &(name, meaning, effect) in RECEIVER_METRICS {
      all.extend([name, meaning, effect]);
    }
    for &(term, desc) in TRANSCEIVER_CONCEPTS {
      all.extend([term, desc]);
    }
    all.extend(BUYING_TIPS.iter().copied());
    assert_eq!(all.len(), transceiver_segment_count());
    assert_eq!(transceiver_segment_count(), 30);
    let unique: std::collections::HashSet<&str> = all.iter().copied().collect();
    assert_eq!(unique.len(), all.len());
  }
}
