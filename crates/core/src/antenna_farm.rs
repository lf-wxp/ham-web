//! 天线农场规划：多天线台站的布局、隔离与馈线管理。

/// 规划要素。
pub const FARM_FACTORS: &[(&str, &str)] = &[
  (
    "场地评估",
    "记录可用面积、可架设高度、与邻居和电力线的距离。",
  ),
  (
    "天线清单",
    "列出所需波段与天线类型：HF 偶极、八木、垂直、VHF/UHF。",
  ),
  ("间距与隔离", "天线间保持足够间距，减小互耦与方向图畸变。"),
  ("高度分层", "不同波段天线错层架设，高频在上、低频在下。"),
  ("馈线走向", "馈线集中走线、就近接地，避免与天线平行耦合。"),
  (
    "旋转器与切换",
    "多天线共用塔时配置旋转器与天线切换器、堆叠开关。",
  ),
];

/// 实践要点。
pub const FARM_TIPS: &[&str] = &[
  "HF 偶极相互垂直布置可显著减小相互影响。",
  "多部电台同时工作时，用带通滤波器隔离收发链路。",
  "记录每根天线的谐振点与驻波比，便于快速定位故障。",
  "塔与天线做好防雷接地，统一接入地网。",
];

/// 一条规划要素的呈现派生：编号 / 键 / 色相 / 所属分组 / 总图锚点。
///
/// 术语与说明仍以 [`FARM_FACTORS`] 为唯一事实；编号与锚点按数组顺序给，
/// 锚点与总图上的 A1–A6 一一对应，色相只区分条目身份，不表示能力分级。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct FarmFactorMeta {
  pub no: &'static str,
  pub key: &'static str,
  pub tone: &'static str,
  pub group: &'static str,
  pub anchor: &'static str,
}

/// 6 条规划要素的呈现派生，与 [`FARM_FACTORS`] 逐项对应（单测钉住顺序与长度）。
pub const FARM_FACTOR_META: &[FarmFactorMeta] = &[
  FarmFactorMeta {
    no: "F1",
    key: "site",
    tone: "accent",
    group: "survey",
    anchor: "A1",
  },
  FarmFactorMeta {
    no: "F2",
    key: "list",
    tone: "blue",
    group: "survey",
    anchor: "A2",
  },
  FarmFactorMeta {
    no: "F3",
    key: "spacing",
    tone: "green",
    group: "layout",
    anchor: "A3",
  },
  FarmFactorMeta {
    no: "F4",
    key: "height",
    tone: "gold",
    group: "layout",
    anchor: "A4",
  },
  FarmFactorMeta {
    no: "F5",
    key: "feedline",
    tone: "green",
    group: "route",
    anchor: "A5",
  },
  FarmFactorMeta {
    no: "F6",
    key: "switch",
    tone: "blue",
    group: "route",
    anchor: "A6",
  },
];

/// 一个规划要素分组：段号 / 键 / 色相。
///
/// 分组只按 [`FARM_FACTORS`] 的原顺序切分，不重排、不改写原文。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct FarmGroup {
  pub no: &'static str,
  pub key: &'static str,
  pub tone: &'static str,
}

/// 3 个规划要素分组，按 [`FARM_FACTORS`] 原顺序分成 2 / 2 / 2 条。
pub const FARM_GROUPS: &[FarmGroup] = &[
  FarmGroup {
    no: "01",
    key: "survey",
    tone: "accent",
  },
  FarmGroup {
    no: "02",
    key: "layout",
    tone: "green",
  },
  FarmGroup {
    no: "03",
    key: "route",
    tone: "blue",
  },
];

/// 一条实践要点的呈现派生：编号 / 键 / 色相 / 小图键 / 对应要素编号。
///
/// 要点原文仍以 [`FARM_TIPS`] 为唯一事实；`glyph` 只画关系（不写读数），
/// `links` 指向 [`FARM_FACTOR_META`] 的编号，方便回到台账与总图。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct FarmTipMeta {
  pub no: &'static str,
  pub key: &'static str,
  pub tone: &'static str,
  pub glyph: &'static str,
  pub links: &'static [&'static str],
}

/// 4 条实践要点的呈现派生，与 [`FARM_TIPS`] 逐项对应（单测钉住顺序与长度）。
pub const FARM_TIP_META: &[FarmTipMeta] = &[
  FarmTipMeta {
    no: "T1",
    key: "orthogonal",
    tone: "accent",
    glyph: "cross",
    links: &["F3", "F4"],
  },
  FarmTipMeta {
    no: "T2",
    key: "filter",
    tone: "blue",
    glyph: "bpf",
    links: &["F6"],
  },
  FarmTipMeta {
    no: "T3",
    key: "record",
    tone: "green",
    glyph: "ledger",
    links: &["F2"],
  },
  FarmTipMeta {
    no: "T4",
    key: "ground",
    tone: "gold",
    glyph: "ground",
    links: &["F5"],
  },
];

/// 按分组键取出该组的要素下标（保持 [`FARM_FACTORS`] 原顺序）。
#[must_use]
pub fn farm_group_indices(group_key: &str) -> Vec<usize> {
  FARM_FACTOR_META
    .iter()
    .enumerate()
    .filter(|(_, meta)| meta.group == group_key)
    .map(|(index, _)| index)
    .collect()
}

/// 按要素编号（`F1`–`F6`）查下标；实践要点的「对应要素」用它回到 [`FARM_FACTORS`]。
#[must_use]
pub fn farm_factor_index(no: &str) -> Option<usize> {
  FARM_FACTOR_META.iter().position(|meta| meta.no == no)
}

#[cfg(test)]
mod tests {
  use super::*;
  use std::collections::HashSet;

  const TONES: [&str; 4] = ["accent", "blue", "green", "gold"];

  #[test]
  fn antenna_farm_data_populated() {
    assert!(FARM_FACTORS.len() >= 5);
    assert!(!FARM_TIPS.is_empty());
  }

  #[test]
  fn factor_meta_align_with_source_rows() {
    assert_eq!(FARM_FACTOR_META.len(), FARM_FACTORS.len());
    let group_keys: Vec<&str> = FARM_GROUPS.iter().map(|group| group.key).collect();
    let mut keys = HashSet::new();
    let mut anchors = HashSet::new();
    for (index, (meta, (term, text))) in FARM_FACTOR_META.iter().zip(FARM_FACTORS).enumerate() {
      assert_eq!(meta.no, format!("F{}", index + 1));
      assert_eq!(meta.anchor, format!("A{}", index + 1));
      assert!(keys.insert(meta.key), "要素键重复：{}", meta.key);
      assert!(anchors.insert(meta.anchor), "锚点重复：{}", meta.anchor);
      assert!(TONES.contains(&meta.tone), "未知色相：{}", meta.tone);
      assert!(group_keys.contains(&meta.group), "未知分组：{}", meta.group);
      assert!(!term.is_empty() && !text.is_empty());
    }
  }

  #[test]
  fn groups_partition_factors_in_order() {
    assert_eq!(FARM_GROUPS.len(), 3);
    let mut flattened = Vec::new();
    for (index, group) in FARM_GROUPS.iter().enumerate() {
      assert_eq!(group.no, format!("{:02}", index + 1));
      assert!(TONES.contains(&group.tone), "未知色相：{}", group.tone);
      let indices = farm_group_indices(group.key);
      assert_eq!(indices.len(), 2, "每组两条：{}", group.key);
      flattened.extend(indices);
    }
    assert_eq!(flattened, (0..FARM_FACTORS.len()).collect::<Vec<_>>());
    assert!(farm_group_indices("unknown").is_empty());
  }

  #[test]
  fn tips_align_with_tips() {
    assert_eq!(FARM_TIP_META.len(), FARM_TIPS.len());
    let mut keys = HashSet::new();
    for (index, (meta, tip)) in FARM_TIP_META.iter().zip(FARM_TIPS).enumerate() {
      assert_eq!(meta.no, format!("T{}", index + 1));
      assert!(keys.insert(meta.key), "要点键重复：{}", meta.key);
      assert!(TONES.contains(&meta.tone), "未知色相：{}", meta.tone);
      assert!(
        matches!(meta.glyph, "cross" | "bpf" | "ledger" | "ground"),
        "未知小图：{}",
        meta.glyph
      );
      assert!(!tip.is_empty());
      assert!(!meta.links.is_empty(), "{} 缺少对应要素", meta.no);
      let mut last_link = 0;
      for &no in meta.links {
        let factor =
          farm_factor_index(no).unwrap_or_else(|| panic!("{} 指向未知要素 {no}", meta.no));
        assert!(factor >= last_link, "{} 的对应要素应按编号顺序", meta.no);
        last_link = factor;
      }
    }
  }

  #[test]
  fn factor_index_lookup() {
    assert_eq!(farm_factor_index("F1"), Some(0));
    assert_eq!(farm_factor_index("F5"), Some(4));
    assert_eq!(farm_factor_index("F6"), Some(5));
    assert_eq!(farm_factor_index("F7"), None);
    assert_eq!(farm_factor_index("A1"), None);
  }
}
