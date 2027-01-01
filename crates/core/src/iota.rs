//! IOTA 海岛通联：Islands On The Air 奖状与岛组。

/// 核心概念。
pub const IOTA_CONCEPTS: &[(&str, &str)] = &[
  (
    "IOTA",
    "Islands On The Air，英国 RSGB 主办的海岛通联奖状计划。",
  ),
  (
    "岛组编号",
    "全球海岛按地理分组编号，如 AS-xxx（亚洲）、OC-xxx（大洋洲）。",
  ),
  ("激活者", "登岛设台的电台，可激活岛组并积累积分。"),
  ("追逐者", "与海岛台通联以收集岛组，满足奖状要求。"),
  ("奖状", "通联规定数量的岛组可获得 IOTA 奖状与奖牌。"),
];

/// 参与要点。
pub const IOTA_TIPS: &[&str] = &[
  "海岛台呼号常带 /P（便携/登岛）；/MM 表示海上移动，不属海岛设台。通联前确认其所在岛组编号。",
  "岛组编号与 DXCC 实体不同，同一实体可能有多个岛组。",
  "稀有岛组远征同样会形成 pileup，遵守分裂操作礼仪。",
  "记录岛组编号，配合日志软件与奖状追踪工具。",
];

/// 主办机构。
pub const IOTA_ISSUER: &str = "RSGB";

/// 核心概念的呈现元数据：编号与英文微标（顺序同 [`IOTA_CONCEPTS`]）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct IotaConceptMeta {
  pub no: &'static str,
  pub en: &'static str,
}

/// 5 条核心概念的编号与英文微标。
pub const IOTA_CONCEPT_META: [IotaConceptMeta; 5] = [
  IotaConceptMeta {
    no: "01",
    en: "THE PROGRAM",
  },
  IotaConceptMeta {
    no: "02",
    en: "GROUP CODE",
  },
  IotaConceptMeta {
    no: "03",
    en: "ACTIVATOR",
  },
  IotaConceptMeta {
    no: "04",
    en: "CHASER",
  },
  IotaConceptMeta {
    no: "05",
    en: "AWARD",
  },
];

/// 参与要点的摘词（顺序同 [`IOTA_TIPS`]）：左侧标签与右侧标记只从原文摘词。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct IotaTipMeta {
  pub tag: &'static str,
  pub mark: &'static str,
}

/// 4 条参与要点的标签与标记。
pub const IOTA_TIP_META: [IotaTipMeta; 4] = [
  IotaTipMeta {
    tag: "呼号",
    mark: "/P · /MM",
  },
  IotaTipMeta {
    tag: "编号",
    mark: "≠ DXCC",
  },
  IotaTipMeta {
    tag: "礼仪",
    mark: "PILE-UP",
  },
  IotaTipMeta {
    tag: "记录",
    mark: "日志",
  },
];

/// 两种通联角色的呈现元数据（顺序同 `IOTA_CONCEPTS[2..4]`）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct IotaRoleMeta {
  pub tone: &'static str,
  pub tags: [&'static str; 2],
}

/// 激活者（行动橙）与追逐者（蓝）的色相与摘词标签。
pub const IOTA_ROLE_META: [IotaRoleMeta; 2] = [
  IotaRoleMeta {
    tone: "accent",
    tags: ["登岛设台", "积累积分"],
  },
  IotaRoleMeta {
    tone: "blue",
    tags: ["通联收集", "满足奖状要求"],
  },
];

/// 奖状条的两格读数（门槛 / 结果），只从 `IOTA_CONCEPTS[4]` 原文摘词。
pub const IOTA_AWARD_READS: [(&str, &str); 2] = [("门槛", "规定数量"), ("结果", "奖状 + 奖牌")];

/// 关系链四步（把原文动作按顺序摆开，非官方流程）。
pub const IOTA_FLOW: [&str; 4] = ["登岛设台", "激活岛组", "通联收集", "获得奖状与奖牌"];

/// 岛组编号示例（从 `IOTA_CONCEPTS[1]` 原文的「如 AS-xxx（亚洲）、OC-xxx（大洋洲）」摘出）。
pub fn group_code_examples() -> Vec<(&'static str, &'static str)> {
  let Some(desc) = IOTA_CONCEPTS.get(1).map(|&(_, desc)| desc) else {
    return Vec::new();
  };
  let Some((_, tail)) = desc.split_once("，如 ") else {
    return Vec::new();
  };
  tail
    .trim_end_matches('。')
    .split('、')
    .filter_map(|item| {
      let (code, region) = item.split_once('（')?;
      let code = code.trim();
      let region = region.trim_end_matches('）');
      (!code.is_empty() && !region.is_empty()).then_some((code, region))
    })
    .collect()
}

/// 岛组编号的拆读（洲代码 / 组号占位），从第一个示例 `AS-xxx` 拆出。
pub fn group_code_parts() -> Option<(&'static str, &'static str)> {
  let (example, _) = *group_code_examples().first()?;
  example.split_once('-')
}

/// 奖状计划数（IOTA 只有一个奖状计划）。
pub fn iota_program_count() -> usize {
  1
}

/// 核心概念数（取自 [`IOTA_CONCEPTS`] 长度）。
pub fn iota_concept_count() -> usize {
  IOTA_CONCEPTS.len()
}

/// 通联角色数（取自 [`IOTA_ROLE_META`] 长度）。
pub fn iota_role_count() -> usize {
  IOTA_ROLE_META.len()
}

/// 参与要点数（取自 [`IOTA_TIPS`] 长度）。
pub fn iota_tip_count() -> usize {
  IOTA_TIPS.len()
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn iota_data_populated() {
    assert!(IOTA_CONCEPTS.len() >= 4);
    assert!(!IOTA_TIPS.is_empty());
  }

  #[test]
  fn concept_meta_matches_concepts() {
    assert_eq!(IOTA_CONCEPT_META.len(), IOTA_CONCEPTS.len());
    for (index, meta) in IOTA_CONCEPT_META.iter().enumerate() {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(!meta.en.trim().is_empty());
    }
  }

  #[test]
  fn tip_meta_tags_are_excerpts() {
    assert_eq!(IOTA_TIP_META.len(), IOTA_TIPS.len());
    for (index, meta) in IOTA_TIP_META.iter().enumerate() {
      assert!(!meta.tag.trim().is_empty());
      assert!(!meta.mark.trim().is_empty());
      assert!(
        IOTA_TIPS[index].contains(meta.tag),
        "要点 {} 的标签「{}」应能在原文找到",
        index + 1,
        meta.tag
      );
    }
    assert!(IOTA_TIPS[0].contains("/P") && IOTA_TIPS[0].contains("/MM"));
    assert!(IOTA_TIPS[1].contains("DXCC"));
    assert!(IOTA_TIPS[2].contains("pileup"));
  }

  #[test]
  fn role_meta_matches_roles() {
    assert_eq!(IOTA_ROLE_META.len(), 2);
    assert_eq!(IOTA_ROLE_META[0].tone, "accent");
    assert_eq!(IOTA_ROLE_META[1].tone, "blue");
    for meta in &IOTA_ROLE_META {
      for tag in meta.tags {
        assert!(!tag.trim().is_empty());
      }
    }
    assert!(IOTA_CONCEPTS[2].1.contains(IOTA_ROLE_META[0].tags[0]));
    assert!(IOTA_CONCEPTS[3].1.contains(IOTA_ROLE_META[1].tags[1]));
  }

  #[test]
  fn group_code_examples_derive_from_concept() {
    assert_eq!(
      group_code_examples(),
      vec![("AS-xxx", "亚洲"), ("OC-xxx", "大洋洲")]
    );
    assert_eq!(group_code_parts(), Some(("AS", "xxx")));
  }

  #[test]
  fn award_reads_and_flow_are_excerpts() {
    assert_eq!(IOTA_AWARD_READS.len(), 2);
    assert_eq!(IOTA_AWARD_READS[0], ("门槛", "规定数量"));
    assert_eq!(IOTA_FLOW.len(), 4);
    let award = IOTA_CONCEPTS[4].1;
    assert!(award.contains("规定数量"));
    assert!(award.contains("奖状") && award.contains("奖牌"));
  }

  #[test]
  fn counts_follow_source_rows() {
    assert_eq!(iota_program_count(), 1);
    assert_eq!(iota_concept_count(), 5);
    assert_eq!(iota_role_count(), 2);
    assert_eq!(iota_tip_count(), 4);
    assert_eq!(IOTA_ISSUER, "RSGB");
  }
}
