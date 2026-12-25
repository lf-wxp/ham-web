//! 巴伦（Balun）与不平衡变压器（Unun）：平衡-不平衡转换、阻抗变换与共模抑制。

/// 核心概念。
pub const BALUN_CONCEPTS: &[(&str, &str)] = &[
  (
    "巴伦 Balun",
    "Balanced–Unbalanced，平衡-不平衡转换器，连接偶极等平衡天线与同轴等不平衡馈线。",
  ),
  (
    "Unun",
    "Unbalanced–Unbalanced，不平衡-不平衡变压器，仅做阻抗变换（如长线匹配）。",
  ),
  (
    "电流巴伦",
    "扼流型，用共模扼流圈强制电流平衡、抑制馈线外皮共模电流，损耗低、带宽大。",
  ),
  (
    "电压巴伦",
    "变压器型，靠绕组变压比做平衡转换与阻抗变换，结构简单但可能磁芯饱和。",
  ),
  (
    "共模扼流圈",
    "把同轴在磁环上绕多匝，让差模信号通过、抑制共模（外皮）电流，减少射频干扰。",
  ),
];

/// 阻抗比与典型用途。
pub const BALUN_RATIOS: &[(&str, &str, &str)] = &[
  (
    BalunRatioGroup::Ratio1To1.name(),
    "偶极 / 倒 V ↔ 同轴",
    "最常用：平衡-不平衡转换 + 共模抑制，不改变阻抗。",
  ),
  (
    BalunRatioGroup::Ratio4To1.name(),
    "Windom / OCF（偏馈）↔ 50Ω",
    "馈电点约 200Ω 的平衡天线匹配到 50Ω，兼作平衡转换。",
  ),
  (
    BalunRatioGroup::Ratio4To1.name(),
    "折叠偶极 ↔ 50Ω",
    "折叠偶极阻抗约为普通偶极的 4 倍（≈292Ω），4:1 后约 73Ω，配 50Ω 同轴约 1.5:1。注意与 Windom（≈200Ω）不是同一阻抗，别混为一谈。",
  ),
  (
    BalunRatioGroup::Ratio9To1.name(),
    "随机长线 / 端馈 ↔ 50Ω",
    "高阻长线匹配到 50Ω，常用于多波段长线天线。",
  ),
  (
    BalunRatioGroup::Ratio49To64.name(),
    "端馈半波 EFHW ↔ 50Ω",
    "端馈半波天线阻抗约 2.5–3.2 kΩ，匹配到 50Ω。",
  ),
];

/// 绕制与选型要点。
pub const BALUN_TIPS: &[&str; 4] = &[
  "铁氧体材质按频段选：31 型（1–300 MHz，低频阻抗最高）最适合 1.8–30 MHz，尤其 160/80m 的共模扼流圈；43 型适合约 5–50 MHz 及 VHF 低端；61 型适合 200 MHz 以上（VHF/UHF）。",
  "同轴绕环做共模扼流圈：#31 / #43 磁环（如 FT-240）上绕 4–8 匝即可覆盖 3.5–30 MHz；匝数过多会因匝间寄生电容自谐振，反而使高端阻抗下降（空心 ugly balun 才用 8–12 匝）。",
  "大功率时用大磁环并留散热空间，避免磁芯饱和导致发热与失真。",
  "1:1 电流巴伦是天线馈电点最实用的选择，优先于电压巴伦。",
];

/// 一条概念有术语与解释，一条阻抗比有比值、用途与说明，每条要点各算一段。
pub const BALUN_SEGMENT_COUNTS: [usize; 3] = [
  BALUN_CONCEPTS.len() * 2,
  BALUN_RATIOS.len() * 3,
  BALUN_TIPS.len(),
];

/// 页头与规模读数共用同一份分项统计。
#[must_use]
pub fn balun_segment_count() -> usize {
  BALUN_SEGMENT_COUNTS.into_iter().sum()
}

/// 概念分组：按原文语义分为「转换方向」（两端类型）与「实现方式」。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum BalunConceptGroup {
  /// 转换方向（巴伦 / Unun）。
  Direction,
  /// 实现方式（电流巴伦 / 电压巴伦 / 共模扼流圈）。
  Impl,
}

impl BalunConceptGroup {
  /// 两组的展示顺序。
  pub const ALL: [Self; 2] = [Self::Direction, Self::Impl];

  /// 原文先讲巴伦和 Unun 两种转换方向，其余概念都是实现方式。
  #[must_use]
  pub const fn indices(self) -> std::ops::Range<usize> {
    const DIRECTIONS: usize = 2;
    match self {
      Self::Direction => 0..DIRECTIONS,
      Self::Impl => DIRECTIONS..BALUN_CONCEPTS.len(),
    }
  }

  /// 稳定的分组键（供页面与测试对齐）。
  #[must_use]
  pub const fn key(self) -> &'static str {
    match self {
      Self::Direction => "direction",
      Self::Impl => "impl",
    }
  }
}

/// 第 `index` 条概念所属分组。
#[must_use]
pub fn balun_concept_group(index: usize) -> Option<BalunConceptGroup> {
  BalunConceptGroup::ALL
    .into_iter()
    .find(|group| group.indices().contains(&index))
}

/// 一组概念在 `BALUN_CONCEPTS` 里的条数。
#[must_use]
pub const fn balun_concept_count(group: BalunConceptGroup) -> usize {
  let indices = group.indices();
  indices.end - indices.start
}

/// 阻抗比分组：按比值从低到高。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum BalunRatioGroup {
  /// 1:1（不变换）。
  Ratio1To1,
  /// 4:1（Windom / OCF、折叠偶极）。
  Ratio4To1,
  /// 9:1（随机长线 / 端馈）。
  Ratio9To1,
  /// 49:1 / 64:1（端馈半波 EFHW）。
  Ratio49To64,
}

impl BalunRatioGroup {
  /// 四组的展示顺序。
  pub const ALL: [Self; 4] = [
    Self::Ratio1To1,
    Self::Ratio4To1,
    Self::Ratio9To1,
    Self::Ratio49To64,
  ];

  /// 组头与逐行原文共用的完整阻抗比。
  #[must_use]
  pub const fn name(self) -> &'static str {
    match self {
      Self::Ratio1To1 => "1:1",
      Self::Ratio4To1 => "4:1",
      Self::Ratio9To1 => "9:1",
      Self::Ratio49To64 => "49:1 / 64:1",
    }
  }

  /// 双比值组的稳定键比展示名短。
  #[must_use]
  pub const fn key(self) -> &'static str {
    match self {
      Self::Ratio49To64 => "49/64",
      _ => self.name(),
    }
  }

  /// 1:1 不变换；其余组只列算式，不补原文未给出的阻抗。
  #[must_use]
  pub const fn operation(self) -> Option<&'static str> {
    match self {
      Self::Ratio1To1 => None,
      Self::Ratio4To1 => Some("÷ 4"),
      Self::Ratio9To1 => Some("÷ 9"),
      Self::Ratio49To64 => Some("÷ 49 / ÷ 64"),
    }
  }
}

/// 阻抗比行右列的一段读数：原文数字，或需翻译的语义标签。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum BalunReading {
  /// 原文数字 / 记号（如 `≈ 200 Ω`、`2.5–3.2 kΩ`）。
  Value(&'static str),
  /// 天线馈电点。
  Feedpoint,
  /// 同轴馈线。
  Coax,
  /// 高阻长线。
  LongWire,
}

/// 读数小注按用途区分；同为 4:1 的两行不能混用。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum BalunRatioNote {
  Unchanged,
  Windom,
  Folded,
  LongWire,
  Efhw,
}

/// 阻抗比一行的变换读数派生。
///
/// 馈电点与「匹配到」只摘原文给出的数字 / 名词；算式由比值组决定。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct BalunRatioRow {
  /// 所属比值组。
  pub group: BalunRatioGroup,
  /// 馈电点侧的读数。
  pub zin: BalunReading,
  /// 匹配到一侧的读数。
  pub zout: BalunReading,
  /// 小注对应的用途。
  pub note: BalunRatioNote,
}

/// 5 条阻抗比的变换读数（与 `BALUN_RATIOS` 同序）。
pub const BALUN_RATIO_ROWS: &[BalunRatioRow; BALUN_RATIOS.len()] = &[
  BalunRatioRow {
    group: BalunRatioGroup::Ratio1To1,
    zin: BalunReading::Feedpoint,
    zout: BalunReading::Coax,
    note: BalunRatioNote::Unchanged,
  },
  BalunRatioRow {
    group: BalunRatioGroup::Ratio4To1,
    zin: BalunReading::Value("≈ 200 Ω"),
    zout: BalunReading::Value("50 Ω"),
    note: BalunRatioNote::Windom,
  },
  BalunRatioRow {
    group: BalunRatioGroup::Ratio4To1,
    zin: BalunReading::Value("≈ 292 Ω"),
    zout: BalunReading::Value("≈ 73 Ω"),
    note: BalunRatioNote::Folded,
  },
  BalunRatioRow {
    group: BalunRatioGroup::Ratio9To1,
    zin: BalunReading::LongWire,
    zout: BalunReading::Value("50 Ω"),
    note: BalunRatioNote::LongWire,
  },
  BalunRatioRow {
    group: BalunRatioGroup::Ratio49To64,
    zin: BalunReading::Value("2.5–3.2 kΩ"),
    zout: BalunReading::Value("50 Ω"),
    note: BalunRatioNote::Efhw,
  },
];

/// 4:1 易混对照引用的两条 `BALUN_RATIOS` 下标（Windom / OCF 与折叠偶极）。
pub const BALUN_TRAP_ROWS: [usize; 2] = [1, 2];

/// 4:1 易混对照的条数（两条 4:1 组成一条对照）。
pub const BALUN_TRAP_COMPARISONS: usize = BALUN_TRAP_ROWS.len() / 2;

/// 第 `index` 条阻抗比的变换读数。
#[must_use]
pub fn balun_ratio_row(index: usize) -> Option<BalunRatioRow> {
  BALUN_RATIO_ROWS.get(index).copied()
}

/// 某比值组在 `BALUN_RATIOS` 里的行下标（按源顺序）。
pub fn balun_ratio_group_rows(group: BalunRatioGroup) -> impl Iterator<Item = usize> {
  BALUN_RATIO_ROWS
    .iter()
    .enumerate()
    .filter(move |(_, row)| row.group == group)
    .map(|(index, _)| index)
}

/// 某比值组在 `BALUN_RATIOS` 里的条数。
#[must_use]
pub fn balun_ratio_group_count(group: BalunRatioGroup) -> usize {
  balun_ratio_group_rows(group).count()
}

/// 铁氧体材质型号（与 `BALUN_TIPS` 第 1 条的 31 / 43 / 61 同序）。
pub const BALUN_MIXES: &[&str] = &["31", "43", "61"];

/// 匝数尺的一段：`kind` 为 `toroid` / `air`，区间以匝为单位。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct BalunTurnsRange {
  /// 区间类型键：`toroid` / `air`。
  pub kind: &'static str,
  /// 起始匝数。
  pub from: u8,
  /// 结束匝数。
  pub to: u8,
}

impl BalunTurnsRange {
  /// 区间标签与整尺的读屏说明共用端点。
  #[must_use]
  pub fn numbers(self) -> [String; 2] {
    [self.from.to_string(), self.to.to_string()]
  }
}

/// 匝数尺的两段区间（来自 `BALUN_TIPS` 第 2 条：磁环 4–8 匝、空心 8–12 匝）。
pub const BALUN_TURNS_RANGES: &[BalunTurnsRange; 2] = &[
  BalunTurnsRange {
    kind: "toroid",
    from: 4,
    to: 8,
  },
  BalunTurnsRange {
    kind: "air",
    from: 8,
    to: 12,
  },
];

/// 匝数尺到空心绕法的上限为止，交界处只标一次。
pub const BALUN_TURNS_MAX: u8 = BALUN_TURNS_RANGES[1].to;
pub const BALUN_TURNS_TICKS: [u8; 4] = [
  0,
  BALUN_TURNS_RANGES[0].from,
  BALUN_TURNS_RANGES[0].to,
  BALUN_TURNS_MAX,
];

/// 先把两端向下取整到百分之一百分点，再相减，避免独立舍入导致区间之间留缝。
#[must_use]
pub fn balun_turns_span(range: &BalunTurnsRange) -> (f64, f64) {
  let position = |n: u8| i32::from(n) * 10_000 / i32::from(BALUN_TURNS_MAX);
  let left = position(range.from);
  let width = position(range.to) - left;
  (f64::from(left) / 100.0, f64::from(width) / 100.0)
}

/// 4 条要点的类型键（与 `BALUN_TIPS` 同序）：材质 / 匝数 / 功率 / 优先。
pub const BALUN_TIP_KINDS: [&str; 4] = ["mix", "turns", "power", "choice"];

/// 把读数里的小数点按语言改写：`decimal_comma` 为真时写成逗号（西语）。
#[must_use]
pub fn balun_number(text: &str, decimal_comma: bool) -> String {
  if decimal_comma {
    text.replace('.', ",")
  } else {
    text.to_owned()
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn balun_data_populated() {
    assert_eq!(BALUN_CONCEPTS.len(), 5);
    // 4:1 拆成 Windom(≈200Ω) 与折叠偶极(≈292Ω) 两条，故为 5。
    assert_eq!(BALUN_RATIOS.len(), 5);
    assert!(BALUN_TIPS.iter().all(|tip| !tip.is_empty()));
    for ((ratio, use_, desc), row) in BALUN_RATIOS.iter().zip(BALUN_RATIO_ROWS) {
      assert_eq!(*ratio, row.group.name());
      assert!(!use_.is_empty());
      assert!(!desc.is_empty());
    }
    assert_eq!(BALUN_TIP_KINDS.len(), BALUN_TIPS.len());
  }

  #[test]
  fn segment_total_counts_all_fields_including_both_four_to_one_rows() {
    assert_eq!(BALUN_SEGMENT_COUNTS, [10, 15, 4]);
    assert_eq!(balun_segment_count(), 29);
  }

  #[test]
  fn concept_groups_split_two_directions_and_three_implementations() {
    assert_eq!(
      BalunConceptGroup::ALL.map(BalunConceptGroup::key),
      ["direction", "impl"]
    );
    assert_eq!(balun_concept_count(BalunConceptGroup::Direction), 2);
    assert_eq!(balun_concept_count(BalunConceptGroup::Impl), 3);
    assert!(
      BalunConceptGroup::ALL
        .into_iter()
        .flat_map(BalunConceptGroup::indices)
        .eq(0..BALUN_CONCEPTS.len())
    );
    assert_eq!(balun_concept_group(0), Some(BalunConceptGroup::Direction));
    assert_eq!(balun_concept_group(1), Some(BalunConceptGroup::Direction));
    assert_eq!(balun_concept_group(2), Some(BalunConceptGroup::Impl));
    assert_eq!(balun_concept_group(4), Some(BalunConceptGroup::Impl));
    assert_eq!(balun_concept_group(5), None);
    assert!(BALUN_CONCEPTS[0].0.contains("巴伦"));
    assert!(BALUN_CONCEPTS[1].0.contains("Unun"));
    assert!(BALUN_CONCEPTS[2].1.contains("扼流型"));
    assert!(BALUN_CONCEPTS[3].1.contains("变压器型"));
  }

  #[test]
  fn ratio_groups_keep_source_order_and_counts() {
    assert_eq!(
      BalunRatioGroup::ALL.map(BalunRatioGroup::key),
      ["1:1", "4:1", "9:1", "49/64"]
    );
    assert_eq!(
      BalunRatioGroup::ALL.map(BalunRatioGroup::name),
      ["1:1", "4:1", "9:1", "49:1 / 64:1"]
    );
    assert_eq!(
      BalunRatioGroup::ALL.map(balun_ratio_group_count),
      [1, 2, 1, 1]
    );
    assert!(
      BalunRatioGroup::ALL
        .into_iter()
        .flat_map(balun_ratio_group_rows)
        .eq(0..BALUN_RATIOS.len())
    );
    assert!(balun_ratio_group_rows(BalunRatioGroup::Ratio4To1).eq(BALUN_TRAP_ROWS));
    assert_eq!(
      BALUN_TRAP_ROWS.map(|i| BALUN_RATIO_ROWS[i].note),
      [BalunRatioNote::Windom, BalunRatioNote::Folded]
    );
    assert_eq!(BALUN_TRAP_COMPARISONS, 1);
  }

  #[test]
  fn ratio_readings_come_from_the_source_numbers() {
    // 200 ÷ 4 → 50；292 ÷ 4 → ≈73；49:1 / 64:1 不补原文没给的每档结果。
    assert!(BALUN_RATIOS[1].2.contains("200Ω") && BALUN_RATIOS[1].2.contains("50Ω"));
    assert!(BALUN_RATIOS[2].2.contains("292Ω") && BALUN_RATIOS[2].2.contains("73Ω"));
    assert!(BALUN_RATIOS[3].2.contains("高阻长线") && BALUN_RATIOS[3].2.contains("50Ω"));
    assert!(BALUN_RATIOS[4].2.contains("2.5–3.2 kΩ") && BALUN_RATIOS[4].2.contains("50Ω"));
    assert_eq!(BALUN_RATIO_ROWS[0].zin, BalunReading::Feedpoint);
    assert_eq!(BALUN_RATIO_ROWS[0].zout, BalunReading::Coax);
    assert_eq!(BALUN_RATIO_ROWS[0].note, BalunRatioNote::Unchanged);
    assert_eq!(BALUN_RATIO_ROWS[1].zin, BalunReading::Value("≈ 200 Ω"));
    assert_eq!(BALUN_RATIO_ROWS[2].zout, BalunReading::Value("≈ 73 Ω"));
    assert_eq!(BALUN_RATIO_ROWS[3].zin, BalunReading::LongWire);
    assert_eq!(
      BalunRatioGroup::ALL.map(BalunRatioGroup::operation),
      [None, Some("÷ 4"), Some("÷ 9"), Some("÷ 49 / ÷ 64")]
    );
    assert_eq!(balun_ratio_row(5), None);
  }

  #[test]
  fn mixes_and_turns_are_excerpted_from_the_tips() {
    assert_eq!(BALUN_MIXES, ["31", "43", "61"]);
    for mix in BALUN_MIXES {
      assert!(BALUN_TIPS[0].contains(&format!("{mix} 型")));
    }
    for range in BALUN_TURNS_RANGES {
      let [from, to] = range.numbers();
      assert!(BALUN_TIPS[1].contains(&format!("{from}–{to} 匝")));
    }
    assert_eq!(BALUN_TIP_KINDS, ["mix", "turns", "power", "choice"]);
  }

  #[test]
  fn turns_share_a_tick_and_reach_the_end_of_the_scale() {
    let [toroid, air] = BALUN_TURNS_RANGES;
    assert_eq!([toroid.kind, air.kind], ["toroid", "air"]);
    assert_eq!(toroid.to, air.from);
    assert_eq!(BALUN_TURNS_TICKS, [0, 4, 8, 12]);
    assert_eq!(balun_turns_span(toroid), (33.33, 33.33));
    assert_eq!(balun_turns_span(air), (66.66, 33.34));
  }

  #[test]
  fn numbers_follow_the_locale_decimal_mark() {
    assert_eq!(balun_number("2.5–3.2 kΩ", false), "2.5–3.2 kΩ");
    assert_eq!(balun_number("2.5–3.2 kΩ", true), "2,5–3,2 kΩ");
    assert_eq!(balun_number("≈ 200 Ω", true), "≈ 200 Ω");
  }
}
