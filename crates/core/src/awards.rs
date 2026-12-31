//! DX 奖状体系：业余无线电主要国际奖状的简称、全称与基本规则。
//!
//! [`AWARDS`] 是唯一事实来源（7 条 × 4 字段）。[`AWARD_META`] 只放版面用的呈现元数据
//! （两位编号、机构色相、计数对象与门槛摘词、对象字形），与 [`AWARDS`] 同序等长；
//! 颁发机构分组、规模计数与唯一字符串数都由源表派生，不另存一份数据。

use std::collections::BTreeSet;

/// (简称, 全称, 颁发机构, 基本规则)
pub const AWARDS: &[(&str, &str, &str, &str)] = &[
  (
    "DXCC",
    "DX 世纪俱乐部（DX Century Club）",
    "ARRL",
    "与 100 个以上 DXCC 实体通联并确认，按波段/模式细分。",
  ),
  (
    "WAZ",
    "全部 CQ 分区（Worked All Zones）",
    "CQ 杂志",
    "通联全部 40 个 CQ 分区。",
  ),
  (
    "WAS",
    "全部美国州（Worked All States）",
    "ARRL",
    "通联美国全部 50 个州。",
  ),
  (
    "WAC",
    "全部大洲（Worked All Continents）",
    "IARU",
    "通联全部 6 大洲。",
  ),
  (
    "IOTA",
    "空中岛屿（Islands On The Air）",
    "RSGB",
    "通联规定数量的海岛组。",
  ),
  (
    "VUCC",
    "VHF/UHF 世纪俱乐部（VHF/UHF Century Club）",
    "ARRL",
    "VHF/UHF 通联 100 个网格定位方块。",
  ),
  (
    "WPX",
    "全部呼号前缀（Worked All Prefixes）",
    "CQ 杂志",
    "通联规定数量的不同呼号前缀。",
  ),
];

/// 每条奖状的原文字段数（简称 / 全称 / 颁发机构 / 基本规则）。
pub const AWARD_TEXT_FIELDS: usize = 4;

/// 颁发机构的呈现元数据：`(机构原文, 钢印环文英文名, 读数短名, 色相名)`。
///
/// 颜色只编码机构，不表示难度、含金量或先后；未知机构不套用四种色相里的任何一种。
pub const ISSUER_META: [(&str, &str, &str, &str); 4] = [
  ("ARRL", "ARRL", "ARRL", "accent"),
  ("CQ 杂志", "CQ MAGAZINE", "CQ", "blue"),
  ("IARU", "IARU", "IARU", "gold"),
  ("RSGB", "RSGB", "RSGB", "green"),
];

/// 颁发机构的呈现元数据；未知机构回落中性色相，英文名与短名用原文。
#[must_use]
pub fn issuer_meta(name: &str) -> (&str, &str, &str) {
  for &(n, en, short, tone) in &ISSUER_META {
    if n == name {
      return (en, short, tone);
    }
  }
  (name, name, "muted")
}

/// 一条奖状的呈现元数据（与 [`AWARDS`] 源顺序一一对应）。
///
/// `object` / `value` / `unit` / `note` 只从基本规则原句摘词：`value == "规定"` 时
/// 原文是「规定数量」，不补具体数字；`note` 只区分「按波段 / 模式细分」「数字门槛」
/// 与「按机构规定」，不表示难度。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AwardMeta {
  /// 两位编号（01–07）。
  pub no: &'static str,
  /// 机构色相名（与 [`issuer_meta`] 对同一机构给出的色相一致）。
  pub tone: &'static str,
  /// 计数对象字形：`entity` / `zone` / `state` / `continent` / `island` / `grid` / `prefix`。
  pub glyph: &'static str,
  /// 计数对象（从规则原句摘词）。
  pub object: &'static str,
  /// 门槛读数：数字串，或 `规定`（原文「规定数量」）。
  pub value: &'static str,
  /// 门槛单位：`个以上` / `个` / `数量`，或空串（原文「6 大洲」没有量词）。
  pub unit: &'static str,
  /// 门槛口径：`按波段 / 模式细分` / `数字门槛` / `按机构规定`。
  pub note: &'static str,
}

/// 7 张主要国际奖状的呈现元数据（顺序同 [`AWARDS`]）。
pub const AWARD_META: [AwardMeta; 7] = [
  AwardMeta {
    no: "01",
    tone: "accent",
    glyph: "entity",
    object: "DXCC 实体",
    value: "100",
    unit: "个以上",
    note: "按波段 / 模式细分",
  },
  AwardMeta {
    no: "02",
    tone: "blue",
    glyph: "zone",
    object: "CQ 分区",
    value: "40",
    unit: "个",
    note: "数字门槛",
  },
  AwardMeta {
    no: "03",
    tone: "accent",
    glyph: "state",
    object: "美国州",
    value: "50",
    unit: "个",
    note: "数字门槛",
  },
  AwardMeta {
    no: "04",
    tone: "gold",
    glyph: "continent",
    object: "大洲",
    value: "6",
    unit: "",
    note: "数字门槛",
  },
  AwardMeta {
    no: "05",
    tone: "green",
    glyph: "island",
    object: "海岛组",
    value: "规定",
    unit: "数量",
    note: "按机构规定",
  },
  AwardMeta {
    no: "06",
    tone: "accent",
    glyph: "grid",
    object: "网格定位方块",
    value: "100",
    unit: "个",
    note: "数字门槛",
  },
  AwardMeta {
    no: "07",
    tone: "blue",
    glyph: "prefix",
    object: "呼号前缀",
    value: "规定",
    unit: "数量",
    note: "按机构规定",
  },
];

/// 一家颁发机构的派生分组（不是新数据）。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct IssuerGroup {
  /// `AWARDS` 第三列原文（`ARRL` / `CQ 杂志` / `IARU` / `RSGB`）。
  pub name: &'static str,
  /// 钢印环文用的英文名（装饰文字）。
  pub en: &'static str,
  /// 页头读数用的短名（`CQ 杂志` → `CQ`）。
  pub short: &'static str,
  /// 机构色相名。
  pub tone: &'static str,
  /// 该机构颁发的奖状条数。
  pub count: usize,
  /// 该机构颁发的奖状简称（按 `AWARDS` 原序）。
  pub awards: Vec<&'static str>,
}

/// 按 `AWARDS` 第三列计数派生颁发机构分组：条数降序，同数按首次出现顺序。
#[must_use]
pub fn issuer_groups() -> Vec<IssuerGroup> {
  let mut groups: Vec<IssuerGroup> = Vec::new();
  for &(abbr, _, org, _) in AWARDS {
    if let Some(group) = groups.iter_mut().find(|g| g.name == org) {
      group.count += 1;
      group.awards.push(abbr);
    } else {
      let (en, short, tone) = issuer_meta(org);
      groups.push(IssuerGroup {
        name: org,
        en,
        short,
        tone,
        count: 1,
        awards: vec![abbr],
      });
    }
  }
  // `sort_by_key` 稳定：同条数保留首次出现顺序。
  groups.sort_by_key(|group| std::cmp::Reverse(group.count));
  groups
}

/// 奖状总条数。
#[must_use]
pub fn award_count() -> usize {
  AWARDS.len()
}

/// 原文段数 = 奖状条数 × 4 字段。
#[must_use]
pub fn award_segment_count() -> usize {
  AWARDS.len() * AWARD_TEXT_FIELDS
}

/// 四字段合起来的唯一字符串数（去重后）。
#[must_use]
pub fn award_unique_segment_count() -> usize {
  let mut set = BTreeSet::new();
  for &(abbr, full, org, rule) in AWARDS {
    set.insert(abbr);
    set.insert(full);
    set.insert(org);
    set.insert(rule);
  }
  set.len()
}

/// 颁发机构家数（去重）。
#[must_use]
pub fn issuer_count() -> usize {
  issuer_groups().len()
}

/// 计数对象类数（一奖一对象）。
#[must_use]
pub fn object_count() -> usize {
  AWARD_META.iter().filter(|m| !m.object.is_empty()).count()
}

/// 门槛读数是否为数字（`100` / `40` / `50` / `6` / `100`）。
#[must_use]
pub fn is_numeric(meta: &AwardMeta) -> bool {
  !meta.value.is_empty() && meta.value.chars().all(|c| c.is_ascii_digit())
}

/// 写明数字的奖状条数（5）。
#[must_use]
pub fn numeric_award_count() -> usize {
  AWARD_META.iter().filter(|m| is_numeric(m)).count()
}

/// 原文为「规定数量」的奖状条数（2）。
#[must_use]
pub fn quota_award_count() -> usize {
  AWARD_META.iter().filter(|m| !is_numeric(m)).count()
}

/// 第 `index` 条奖状的呈现元数据；越界时回落第一条。
#[must_use]
pub fn award_meta(index: usize) -> &'static AwardMeta {
  AWARD_META.get(index).unwrap_or(&AWARD_META[0])
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn awards_data_populated() {
    assert!(AWARDS.len() >= 6);
    for (abbr, full, org, rule) in AWARDS {
      assert!(!abbr.is_empty());
      assert!(!full.is_empty());
      assert!(!org.is_empty());
      assert!(!rule.is_empty());
    }
  }

  #[test]
  fn award_meta_aligns_with_source_rows() {
    assert_eq!(AWARD_META.len(), AWARDS.len());
    let mut glyphs = BTreeSet::new();
    for (index, meta) in AWARD_META.iter().enumerate() {
      let (abbr, _, org, rule) = AWARDS[index];
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert_eq!(meta.tone, issuer_meta(org).2, "{abbr} 的色相应与机构一致");
      assert!(glyphs.insert(meta.glyph), "{abbr} 的对象字形不应重复");
      assert!(!meta.object.is_empty(), "{abbr} 缺少计数对象");
      if is_numeric(meta) {
        assert!(
          rule.contains(meta.value),
          "{abbr} 的数字门槛应出现在规则原句里"
        );
      } else {
        assert_eq!(meta.value, "规定");
        assert!(rule.contains("规定数量"), "{abbr} 原文应为规定数量");
      }
      match meta.unit {
        "个以上" | "个" | "数量" | "" => {}
        other => panic!("{abbr} 出现未登记量词：{other}"),
      }
      match meta.note {
        "按波段 / 模式细分" | "数字门槛" | "按机构规定" => {}
        other => panic!("{abbr} 出现未登记口径：{other}"),
      }
    }
    // 按波段 / 模式细分只对应 DXCC；规定数量只对应 IOTA 与 WPX。
    assert_eq!(AWARD_META[0].note, "按波段 / 模式细分");
    assert_eq!(AWARD_META[0].value, "100");
    assert_eq!(AWARD_META[0].unit, "个以上");
    assert_eq!(AWARD_META[3].unit, "");
    assert_eq!(AWARD_META[4].value, "规定");
    assert_eq!(AWARD_META[6].value, "规定");
    assert_eq!(award_meta(99).no, "01");
  }

  #[test]
  fn issuer_groups_follow_awards_in_count_order() {
    let groups = issuer_groups();
    assert_eq!(groups.len(), 4);
    let summary: Vec<(&str, usize, &str, &str)> = groups
      .iter()
      .map(|g| (g.name, g.count, g.short, g.tone))
      .collect();
    assert_eq!(
      summary,
      vec![
        ("ARRL", 3, "ARRL", "accent"),
        ("CQ 杂志", 2, "CQ", "blue"),
        ("IARU", 1, "IARU", "gold"),
        ("RSGB", 1, "RSGB", "green"),
      ]
    );
    assert_eq!(groups[0].awards, vec!["DXCC", "WAS", "VUCC"]);
    assert_eq!(groups[1].awards, vec!["WAZ", "WPX"]);
    assert_eq!(groups[2].awards, vec!["WAC"]);
    assert_eq!(groups[3].awards, vec!["IOTA"]);
    assert_eq!(groups[1].en, "CQ MAGAZINE");
    assert_eq!(issuer_meta("ARRL"), ("ARRL", "ARRL", "accent"));
    assert_eq!(issuer_meta("未知"), ("未知", "未知", "muted"));
  }

  #[test]
  fn counts_derive_from_source_rows() {
    assert_eq!(award_count(), 7);
    assert_eq!(award_segment_count(), 28);
    assert_eq!(award_unique_segment_count(), 25);
    assert_eq!(issuer_count(), 4);
    assert_eq!(object_count(), 7);
    assert_eq!(numeric_award_count(), 5);
    assert_eq!(quota_award_count(), 2);
  }
}
