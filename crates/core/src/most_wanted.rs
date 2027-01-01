//! DXCC 稀有度榜单：Most Wanted 与追台策略。

/// 稀有度概念。
pub const WANTED_CONCEPTS: &[(&str, &str)] = &[
  (
    "Most Wanted",
    "按全球需求排行的稀有 DXCC 实体榜单，反映稀有程度。",
  ),
  (
    "稀有度来源",
    "由 Club Log 等平台根据全球通联日志统计活跃度。",
  ),
  ("实体数量", "DXCC 实体约 340 个，其中部分常年无人设台。"),
  ("追台价值", "稀有实体一旦有远征队出现，会吸引全球 pileup。"),
];

/// 追台策略。
pub const WANTED_TIPS: &[&str] = &[
  "把最想要的实体加入守候列表，关注其远征动态。",
  "稀有台出现时按分区耐心等待，不要反复无序呼叫。",
  "利用传播预测选择最佳时间与波段冲击稀有实体。",
  "通联成功后及时确认（LoTW / QSL），避免错失奖状进度。",
];

/// 内置的知名稀有 DXCC 实体清单（呼号前缀, 实体名, 稀有度），用于本地通联进度追踪。
pub const WANTED_ENTITIES: &[(&str, &str, &str)] = &[
  ("P5", "朝鲜", "极稀有"),
  ("3Y/B", "布韦岛", "极稀有"),
  ("FT5/W", "克罗泽岛", "极稀有"),
  ("KH1", "贝克岛 / 豪兰岛", "极稀有"),
  ("7O", "也门", "极稀有"),
  ("BV9P", "东沙群岛", "稀有"),
  ("VK0H", "赫德岛", "稀有"),
  ("FT5/X", "凯尔盖朗岛", "稀有"),
  ("ZS8", "爱德华王子 / 马里昂岛", "稀有"),
  ("T33", "巴纳巴岛", "稀有"),
  ("9N", "尼泊尔", "稀有"),
  ("XZ", "缅甸", "稀有"),
  ("3C", "赤道几内亚", "稀有"),
  ("FT5/Z", "阿姆斯特丹岛", "稀有"),
  ("3Y/P", "彼得一世岛", "稀有"),
  ("VP8S", "南桑威奇群岛", "稀有"),
  ("4W", "东帝汶", "较稀有"),
  ("E4", "巴勒斯坦", "较稀有"),
  ("A5", "不丹", "较稀有"),
  ("9U", "布隆迪", "较稀有"),
];

/// [`WANTED_ENTITIES`] 前缀 → DXCC 编号。
const WANTED_DXCC: &[(&str, u16)] = &[
  ("P5", 344),
  ("3Y/B", 24),
  ("FT5/W", 41),
  ("KH1", 20),
  ("7O", 492),
  ("BV9P", 505),
  ("VK0H", 111),
  ("FT5/X", 131),
  ("ZS8", 201),
  ("T33", 490),
  ("9N", 369),
  ("XZ", 309),
  ("3C", 49),
  ("FT5/Z", 10),
  ("3Y/P", 199),
  ("VP8S", 240),
  ("4W", 511),
  ("E4", 510),
  ("A5", 306),
  ("9U", 404),
];

/// Club Log 实时榜最多返回的条数（服务端 `/api/most-wanted` 直接引用本常量）。
pub const MOST_WANTED_TOP_N: usize = 30;

/// 稀有度三档的呈现元数据：标签（对应 [`WANTED_ENTITIES`] 第三列）、色相与三格热度。
///
/// 三档由 core 第三列决定，不新增分类；组内顺序仍按 [`WANTED_ENTITIES`] 原序。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct WantedLevel {
  pub label: &'static str,
  pub tone: &'static str,
  pub meter: u8,
}

/// 稀有度三档：极稀有 5 / 稀有 11 / 较稀有 4。
pub const WANTED_LEVELS: [WantedLevel; 3] = [
  WantedLevel {
    label: "极稀有",
    tone: "gold",
    meter: 3,
  },
  WantedLevel {
    label: "稀有",
    tone: "violet",
    meter: 2,
  },
  WantedLevel {
    label: "较稀有",
    tone: "blue",
    meter: 1,
  },
];

/// 稀有度档位的呈现元数据；未知标签回落到最后一档（不 panic）。
#[must_use]
pub fn wanted_level(label: &str) -> &'static WantedLevel {
  WANTED_LEVELS
    .iter()
    .find(|lv| lv.label == label)
    .unwrap_or(&WANTED_LEVELS[2])
}

/// 内置实体总数。
#[must_use]
pub fn wanted_entity_count() -> usize {
  WANTED_ENTITIES.len()
}

/// 稀有度概念条数。
#[must_use]
pub fn wanted_concept_count() -> usize {
  WANTED_CONCEPTS.len()
}

/// 追台策略条数。
#[must_use]
pub fn wanted_tip_count() -> usize {
  WANTED_TIPS.len()
}

/// 稀有度档位数（三档）。
#[must_use]
pub fn wanted_level_total() -> usize {
  WANTED_LEVELS.len()
}

/// 某一档的内置实体条数。
#[must_use]
pub fn wanted_level_count(label: &str) -> usize {
  WANTED_ENTITIES
    .iter()
    .filter(|(_, _, level)| *level == label)
    .count()
}

/// 三档各自的内置实体条数，顺序同 [`WANTED_LEVELS`]。
#[must_use]
pub fn wanted_level_counts() -> [usize; 3] {
  let mut counts = [0usize; 3];
  for (_, _, level) in WANTED_ENTITIES {
    let index = WANTED_LEVELS
      .iter()
      .position(|lv| lv.label == *level)
      .unwrap_or(WANTED_LEVELS.len() - 1);
    if let Some(slot) = counts.get_mut(index) {
      *slot += 1;
    }
  }
  counts
}

/// 名次条宽度百分比：只按名次递减（`max(8, round(100 - (rank - 1) × 3.1))`），不表示通联量。
///
/// 用饱和运算：上游若给出异常大的名次也不会溢出，宽度落到下限 8%。
#[must_use]
pub fn wanted_bar_width(rank: u32) -> u32 {
  let drop = rank.saturating_sub(1).saturating_mul(31).saturating_add(5) / 10;
  100u32.saturating_sub(drop).max(8)
}

/// 实时榜两列分栏：左列条数（`ceil(n / 2)`，30 条时为 15 / 15）。
#[must_use]
pub fn live_column_split(count: usize) -> usize {
  count.div_ceil(2)
}

/// 清单搜索匹配：前缀或任一候选名字（如中文原名与当前语言译名）的包含匹配，
/// 不区分大小写；空查询匹配全部。
///
/// 命中计数与行过滤都走这一条口径，避免两处各写一份条件后漂移。
#[must_use]
pub fn wanted_matches_any(prefix: &str, names: &[&str], query: &str) -> bool {
  let q = query.trim().to_lowercase();
  q.is_empty()
    || prefix.to_lowercase().contains(&q)
    || names.iter().any(|name| name.to_lowercase().contains(&q))
}

/// 清单搜索匹配（单个名字）：[`wanted_matches_any`] 的简写。
#[must_use]
pub fn wanted_matches(prefix: &str, name: &str, query: &str) -> bool {
  wanted_matches_any(prefix, &[name], query)
}

/// 猎取进度分计：`manual` 为手动勾选的档内条数，`from_log` 为日志识别条数，
/// `done` 为两者并集（范围 0..=total）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct WantedTotals {
  pub total: usize,
  pub manual: usize,
  pub from_log: usize,
  pub done: usize,
}

/// 计算「已通联 = 手动 ∪ 日志」的分计。
///
/// 只统计 [`WANTED_ENTITIES`] 里的前缀：存档里的陈旧前缀不算进度；同一实体既手动
/// 勾选又被日志命中时，手动与日志各计一条，并集只计一条。
#[must_use]
pub fn wanted_totals(
  manual: &[String],
  logged: &std::collections::HashSet<String>,
) -> WantedTotals {
  let mut totals = WantedTotals {
    total: WANTED_ENTITIES.len(),
    manual: 0,
    from_log: 0,
    done: 0,
  };
  for (prefix, _, _) in WANTED_ENTITIES {
    let is_manual = manual.iter().any(|p| p == prefix);
    let is_log = logged.contains(*prefix);
    if is_manual {
      totals.manual += 1;
    }
    if is_log {
      totals.from_log += 1;
    }
    if is_manual || is_log {
      totals.done += 1;
    }
  }
  totals
}

/// 判断呼号是否命中某个稀有 DXCC 实体，返回该实体在 [`WANTED_ENTITIES`] 中的前缀。
#[must_use]
pub fn wanted_prefix(callsign: &str) -> Option<&'static str> {
  let dxcc = crate::dxcc::lookup(callsign)?.dxcc;
  WANTED_DXCC
    .iter()
    .find(|(_, n)| *n == dxcc)
    .map(|(p, _)| *p)
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn most_wanted_data_populated() {
    assert!(WANTED_CONCEPTS.len() >= 4);
    assert!(!WANTED_TIPS.is_empty());
    assert_eq!(WANTED_DXCC.len(), WANTED_ENTITIES.len());
    assert!(
      WANTED_ENTITIES
        .iter()
        .all(|(p, _, _)| WANTED_DXCC.iter().any(|(q, _)| q == p))
    );
  }

  #[test]
  fn wanted_prefix_uses_dxcc_entity() {
    assert_eq!(wanted_prefix("P5DX"), Some("P5"));
    assert_eq!(wanted_prefix("FT4WA"), Some("FT5/W"));
    assert_eq!(wanted_prefix("BV9PA"), Some("BV9P"));
    assert_eq!(wanted_prefix("BV2AA"), None);
    assert_eq!(wanted_prefix("BG4XXX"), None);
  }

  #[test]
  fn wanted_levels_cover_every_entity() {
    assert_eq!(wanted_entity_count(), 20);
    assert_eq!(wanted_level_total(), 3);
    assert_eq!(wanted_concept_count(), 4);
    assert_eq!(wanted_tip_count(), 4);
    for (_, _, level) in WANTED_ENTITIES {
      assert!(WANTED_LEVELS.iter().any(|lv| lv.label == *level));
    }
    assert_eq!(wanted_level_counts(), [5, 11, 4]);
    assert_eq!(
      wanted_level_counts().iter().sum::<usize>(),
      wanted_entity_count()
    );
    assert_eq!(wanted_level_count("极稀有"), 5);
    assert_eq!(wanted_level_count("稀有"), 11);
    assert_eq!(wanted_level_count("较稀有"), 4);
    assert_eq!(wanted_level("极稀有").tone, "gold");
    assert_eq!(wanted_level("稀有").meter, 2);
    assert_eq!(wanted_level("较稀有").tone, "blue");
    assert_eq!(wanted_level("未知").label, "较稀有");
  }

  #[test]
  fn wanted_bar_width_follows_rank_only() {
    assert_eq!(wanted_bar_width(1), 100);
    assert_eq!(wanted_bar_width(2), 97);
    assert_eq!(wanted_bar_width(3), 94);
    assert_eq!(wanted_bar_width(4), 91);
    assert_eq!(wanted_bar_width(10), 72);
    assert_eq!(wanted_bar_width(15), 57);
    assert_eq!(wanted_bar_width(16), 53);
    assert_eq!(wanted_bar_width(29), 13);
    assert_eq!(wanted_bar_width(30), 10);
    assert_eq!(wanted_bar_width(0), 100);
    assert_eq!(wanted_bar_width(100), 8);
    // 异常大的名次不能溢出：饱和到下限 8%。
    assert_eq!(wanted_bar_width(u32::MAX), 8);
  }

  #[test]
  fn live_columns_split_half() {
    assert_eq!(live_column_split(30), 15);
    assert_eq!(live_column_split(2), 1);
    assert_eq!(live_column_split(5), 3);
    assert_eq!(live_column_split(1), 1);
    assert_eq!(live_column_split(0), 0);
  }

  #[test]
  fn wanted_matches_prefix_or_name() {
    assert!(wanted_matches("P5", "朝鲜", ""));
    assert!(wanted_matches("P5", "朝鲜", "  p5 "));
    assert!(wanted_matches("P5", "朝鲜", "朝鲜"));
    assert!(wanted_matches("3Y/B", "布韦岛", "布韦"));
    assert!(!wanted_matches("P5", "朝鲜", "zz"));
    assert!(wanted_matches("FT5/W", "克罗泽岛", "ft5/w"));
  }

  #[test]
  fn wanted_matches_any_checks_every_candidate_name() {
    assert!(wanted_matches_any("P5", &["朝鲜", "North Korea"], "north"));
    assert!(wanted_matches_any("P5", &["朝鲜", "North Korea"], "朝鲜"));
    assert!(wanted_matches_any("P5", &["朝鲜", "North Korea"], "p5"));
    assert!(!wanted_matches_any("P5", &["朝鲜", "North Korea"], "zz"));
    assert!(wanted_matches_any("P5", &[], ""));
  }

  #[test]
  fn wanted_totals_union_and_partial_counts() {
    let manual = vec![
      "BV9P".to_owned(),
      "ZS8".to_owned(),
      "4W".to_owned(),
      "陈旧".to_owned(),
    ];
    let logged: std::collections::HashSet<String> = ["P5", "3Y/B", "KH1"]
      .iter()
      .map(|s| (*s).to_owned())
      .collect();
    let totals = wanted_totals(&manual, &logged);
    assert_eq!(totals.total, 20);
    assert_eq!(totals.manual, 3);
    assert_eq!(totals.from_log, 3);
    assert_eq!(totals.done, 6);

    let overlap = vec!["P5".to_owned()];
    let one = ["P5"].iter().map(|s| (*s).to_owned()).collect();
    let totals = wanted_totals(&overlap, &one);
    assert_eq!(totals.manual, 1);
    assert_eq!(totals.from_log, 1);
    assert_eq!(totals.done, 1);

    let empty = std::collections::HashSet::new();
    let totals = wanted_totals(&[], &empty);
    assert_eq!(totals.done, 0);
    assert_eq!(totals.manual, 0);
    assert_eq!(totals.from_log, 0);
  }
}
