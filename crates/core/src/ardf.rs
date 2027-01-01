//! 无线电测向 ARDF：测向原理、竞赛频段与页面呈现元数据。
//!
//! 原文（概念 / 频段）保持 `ARDF_CONCEPTS` / `ARDF_BANDS` 的源顺序不动；现代风的信号链
//! 排列、编号、英文微标签、摘词与频段读数只是呈现层派生，放在同文件里、由单测锁定与原文
//! 的对应关系。

/// 核心概念（原文）。
pub const ARDF_CONCEPTS: &[(&str, &str)] = &[
  (
    "ARDF",
    "Amateur Radio Direction Finding，业余无线电测向，俗称「猎狐」。",
  ),
  (
    "测向原理",
    "利用指向性天线（如环形天线、八木）判断信号来向，用三角定位确定位置。",
  ),
  (
    "隐蔽电台",
    "竞赛中隐藏发射信标的电台，选手依据信号找到它们。",
  ),
  (
    "测向天线",
    "环形天线双向性、加垂直振子合成心形方向图，可辨单向。",
  ),
];

/// 常用频段（原文）。
pub const ARDF_BANDS: &[(&str, &str)] = &[
  ("2m（144MHz）", "常用测向频段，天线尺寸小、方向性好。"),
  ("80m（3.5MHz）", "长波测向，需较大环形天线。"),
];

/// ARDF 的俗称（原文摘词）与英文写法。
pub const ARDF_ALIAS: &str = "猎狐";
pub const ARDF_ALIAS_EN: &str = "FOX HUNTING";

/// 信号链呈现顺序（`ARDF_CONCEPTS` 的下标）：定义 → 信号源 → 传感器 → 定位方法。
///
/// 顺序只是阅读组织，不表示操作步骤；ARDF 独立作定义，其余三条按信号链排列。
pub const ARDF_CHAIN_ORDER: [usize; 4] = [0, 2, 3, 1];

/// 一条概念的呈现元数据（与 `ARDF_CONCEPTS` 同序）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ArdfConceptMeta {
  /// 稳定定位键（也是字形名：`ardf` / `beacon` / `antenna` / `principle`）。
  pub key: &'static str,
  /// 英文微标签（固定英文，不随界面语言翻译）。
  pub en: &'static str,
  /// 信号链角色：`lead` / `source` / `sensor` / `method`。
  pub role: &'static str,
  /// 呈现层的词对：原文摘词与版式短标签（中文原文；界面层再映射到三语词条）。
  pub read: &'static [(&'static str, &'static str)],
}

/// 4 条概念的呈现元数据（顺序同 [`ARDF_CONCEPTS`]）。
pub const ARDF_CONCEPT_META: [ArdfConceptMeta; 4] = [
  ArdfConceptMeta {
    key: "ardf",
    en: "THE SPORT",
    role: "lead",
    read: &[],
  },
  ArdfConceptMeta {
    key: "principle",
    en: "TRIANGULATION",
    role: "method",
    read: &[("定向", "环形 / 八木"), ("定位法", "三角交汇")],
  },
  ArdfConceptMeta {
    key: "beacon",
    en: "HIDDEN TRANSMITTER",
    role: "source",
    read: &[("角色", "信号源"), ("线索", "信标")],
  },
  ArdfConceptMeta {
    key: "antenna",
    en: "DF ANTENNA",
    role: "sensor",
    read: &[("环形", "双向性"), ("加垂直振子", "心形 · 可辨单向")],
  },
];

/// 信号链上的一条概念：术语、说明（原文）与呈现元数据。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ArdfChainConcept {
  pub term: &'static str,
  pub text: &'static str,
  pub meta: ArdfConceptMeta,
}

/// 按信号链顺序排列的 4 条概念（定义 → 信号源 → 传感器 → 定位方法）。
#[must_use]
pub fn ardf_chain() -> [ArdfChainConcept; 4] {
  ARDF_CHAIN_ORDER.map(|i| ArdfChainConcept {
    term: ARDF_CONCEPTS[i].0,
    text: ARDF_CONCEPTS[i].1,
    meta: ARDF_CONCEPT_META[i],
  })
}

/// 一个竞赛频段的呈现元数据（与 `ARDF_BANDS` 同序）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ArdfBandMeta {
  /// 稳定定位键（`2m` / `80m`）。
  pub key: &'static str,
  /// 波段短名（读数）。
  pub band: &'static str,
  /// 频率读数（拆分自原文括注）。
  pub freq: &'static str,
  /// 频段短标签（中文原文摘词；界面层映射到三语词条）。
  pub tag: &'static str,
  /// 呈现层的词对：原文摘词与版式短标签（中文原文；界面层映射到三语词条）。
  pub read: &'static [(&'static str, &'static str)],
  /// 环形字形尺寸档：`sm` / `lg`（只表示较小 / 较大，不按波长比例）。
  pub loop_size: &'static str,
  /// 色相名：`accent` / `blue`。
  pub tone: &'static str,
}

/// 2 个竞赛频段的呈现元数据（顺序同 [`ARDF_BANDS`]）。
pub const ARDF_BAND_META: [ArdfBandMeta; 2] = [
  ArdfBandMeta {
    key: "2m",
    band: "2m",
    freq: "144 MHz",
    tag: "常用",
    read: &[("天线", "尺寸小"), ("方向性", "好")],
    loop_size: "sm",
    tone: "accent",
  },
  ArdfBandMeta {
    key: "80m",
    band: "80m",
    freq: "3.5 MHz",
    tag: "长波",
    read: &[("环形天线", "较大"), ("波长", "长")],
    loop_size: "lg",
    tone: "blue",
  },
];

/// 测向账本的固定行数（4 行 × 4 字段）。
pub const ARDF_DF_ROWS: usize = 4;

/// 一条结果的呈现状态：稳定键与等宽英文码（固定英文，不随界面语言翻译）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ArdfStateMeta {
  pub key: &'static str,
  pub en: &'static str,
}

/// 结果六态（顺序即设计板状态词顺序）。
pub const ARDF_STATE_META: [ArdfStateMeta; 6] = [
  ArdfStateMeta {
    key: "waiting",
    en: "WAITING",
  },
  ArdfStateMeta {
    key: "invalid",
    en: "INVALID",
  },
  ArdfStateMeta {
    key: "parallel",
    en: "PARALLEL",
  },
  ArdfStateMeta {
    key: "fix",
    en: "FIX",
  },
  ArdfStateMeta {
    key: "wide",
    en: "WIDE",
  },
  ArdfStateMeta {
    key: "behind",
    en: "BEHIND",
  },
];

/// 概念条数。
#[must_use]
pub fn ardf_concept_count() -> usize {
  ARDF_CONCEPTS.len()
}

/// 竞赛频段条数。
#[must_use]
pub fn ardf_band_count() -> usize {
  ARDF_BANDS.len()
}

/// 测向方位线行数。
#[must_use]
pub fn ardf_df_rows() -> usize {
  ARDF_DF_ROWS
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn ardf_data_populated() {
    assert_eq!(ARDF_CONCEPTS.len(), 4);
    assert_eq!(ARDF_BANDS.len(), 2);
    assert_eq!(ARDF_CONCEPT_META.len(), ARDF_CONCEPTS.len());
    assert_eq!(ARDF_BAND_META.len(), ARDF_BANDS.len());
  }

  #[test]
  fn chain_order_is_lead_source_sensor_method() {
    let chain = ardf_chain();
    let terms: Vec<&str> = chain.iter().map(|c| c.term).collect();
    assert_eq!(terms, ["ARDF", "隐蔽电台", "测向天线", "测向原理"]);
    let roles: Vec<&str> = chain.iter().map(|c| c.meta.role).collect();
    assert_eq!(roles, ["lead", "source", "sensor", "method"]);
    let keys: Vec<&str> = chain.iter().map(|c| c.meta.key).collect();
    assert_eq!(keys, ["ardf", "beacon", "antenna", "principle"]);
  }

  #[test]
  fn alias_comes_from_the_source_text_and_read_pairs_are_well_formed() {
    assert!(ARDF_CONCEPTS[0].1.contains(ARDF_ALIAS));
    for ((term, _), meta) in ARDF_CONCEPTS.iter().zip(ARDF_CONCEPT_META) {
      assert_eq!(meta.read.len(), if meta.role == "lead" { 0 } else { 2 });
      for (label, value) in meta.read {
        assert!(!label.trim().is_empty() && !value.trim().is_empty());
        assert_eq!(*label, label.trim(), "{term} 的摘词带首尾空白");
        assert_eq!(*value, value.trim(), "{term} 的摘词带首尾空白");
        assert_ne!(label, value, "{term} 的摘词不能重复");
      }
    }
  }

  #[test]
  fn band_meta_matches_band_labels_and_texts() {
    for (meta, (label, text)) in ARDF_BAND_META.iter().zip(ARDF_BANDS) {
      assert!(label.contains(meta.band), "{}", meta.band);
      assert!(label.contains(&meta.freq.replace(' ', "")), "{}", meta.freq);
      assert!(text.contains(meta.tag), "{}", meta.tag);
      assert_eq!(meta.read.len(), 2);
      for (key, value) in meta.read {
        assert!(!key.trim().is_empty() && !value.trim().is_empty());
        assert_ne!(key, value);
      }
    }
  }

  #[test]
  fn counts_and_states_are_complete() {
    assert_eq!(ardf_concept_count(), 4);
    assert_eq!(ardf_band_count(), 2);
    assert_eq!(ardf_df_rows(), 4);
    let keys: Vec<&str> = ARDF_STATE_META.iter().map(|s| s.key).collect();
    assert_eq!(
      keys,
      ["waiting", "invalid", "parallel", "fix", "wide", "behind"]
    );
  }
}
