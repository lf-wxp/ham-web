//! 中继台建设与维护：选址、双工器、覆盖与日常维护。

/// 建设要素。
pub const REPEATER_BUILD: &[(&str, &str)] = &[
  ("选址", "选高处以扩大覆盖，兼顾电源、天线与馈线条件。"),
  ("双工器", "收发共用天线，需足够收发隔离度（通常 ≥ 80dB）。"),
  ("天线", "高增益全向或定向天线，馈线损耗要小。"),
  ("电源", "UPS + 电池，保证停电仍能工作。"),
  (
    "频率",
    "按当地频率协调结果设定输入 / 输出频差（如 ±5MHz）。",
  ),
];

/// 维护要点。
pub const REPEATER_MAINT: &[&str] = &[
  "定期检测输出功率、驻波比与接收灵敏度。",
  "记录通联日志与故障，便于追溯与排障。",
  "做好防雷接地，雷雨季节前重点检查。",
  "遵守频率协调与执照要求，避免干扰其他台站。",
];

/// 一条建设要素的呈现元数据（顺序同 [`REPEATER_BUILD`]）。
///
/// `en` 是英文扫读小标，`domain` 是扫读分组，`words` 是从原句里摘出的 2–3 枚词；
/// 它们只服务扫读，不改写原文，也不表示施工顺序。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct RepeaterBuildMeta {
  /// 编号（B1–B5）。
  pub no: &'static str,
  /// 稳定键（页面锚点与测试定位用）。
  pub key: &'static str,
  /// 英文扫读小标（不翻译）。
  pub en: &'static str,
  /// 色相（accent / blue / green / gold / violet）。
  pub tone: &'static str,
  /// 扫读分组（选址 / 射频 / 供电 / 频差）。
  pub domain: &'static str,
  /// 从原句摘出的 2–3 枚词。
  pub words: &'static [&'static str],
}

/// 5 条建设要素的编号、英文小标、分组与摘词（顺序同 [`REPEATER_BUILD`]）。
pub const REPEATER_BUILD_META: [RepeaterBuildMeta; 5] = [
  RepeaterBuildMeta {
    no: "B1",
    key: "site",
    en: "SITE",
    tone: "accent",
    domain: "选址",
    words: &["高处", "扩大覆盖", "电源 / 天线 / 馈线"],
  },
  RepeaterBuildMeta {
    no: "B2",
    key: "duplexer",
    en: "DUPLEXER",
    tone: "blue",
    domain: "射频",
    words: &["收发共用天线", "收发隔离度", "通常 ≥ 80dB"],
  },
  RepeaterBuildMeta {
    no: "B3",
    key: "antenna",
    en: "ANTENNA",
    tone: "green",
    domain: "射频",
    words: &["高增益", "全向或定向", "馈线损耗要小"],
  },
  RepeaterBuildMeta {
    no: "B4",
    key: "power",
    en: "POWER",
    tone: "gold",
    domain: "供电",
    words: &["UPS + 电池", "停电仍能工作"],
  },
  RepeaterBuildMeta {
    no: "B5",
    key: "offset",
    en: "OFFSET",
    tone: "violet",
    domain: "频差",
    words: &["频率协调", "输入/输出", "如 ±5 MHz"],
  },
];

/// 一条维护要点的呈现元数据（顺序同 [`REPEATER_MAINT`]）。
///
/// `tag` 是卡片短标签，`objects` 是从正文里摘出的三枚词；
/// 它们只服务扫读，不补周期、阈值、检查表状态或负责人。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct RepeaterMaintMeta {
  /// 编号（M1–M4）。
  pub no: &'static str,
  /// 稳定键（图标与测试定位用）。
  pub key: &'static str,
  /// 英文扫读小标（不翻译）。
  pub en: &'static str,
  /// 色相（accent / blue / green / gold）。
  pub tone: &'static str,
  /// 卡片短标签（检测 / 日志 / 防雷 / 合规）。
  pub tag: &'static str,
  /// 从正文摘出的三枚词。
  pub objects: &'static [&'static str],
}

/// 4 条维护要点的编号、英文小标、短标签与摘词（顺序同 [`REPEATER_MAINT`]）。
pub const REPEATER_MAINT_META: [RepeaterMaintMeta; 4] = [
  RepeaterMaintMeta {
    no: "M1",
    key: "test",
    en: "TEST",
    tone: "accent",
    tag: "检测",
    objects: &["输出功率", "驻波比", "接收灵敏度"],
  },
  RepeaterMaintMeta {
    no: "M2",
    key: "log",
    en: "LOG",
    tone: "blue",
    tag: "日志",
    objects: &["通联日志", "故障", "追溯与排障"],
  },
  RepeaterMaintMeta {
    no: "M3",
    key: "ground",
    en: "GROUND",
    tone: "green",
    tag: "防雷",
    objects: &["防雷接地", "雷雨季节前", "重点检查"],
  },
  RepeaterMaintMeta {
    no: "M4",
    key: "comply",
    en: "COMPLY",
    tone: "gold",
    tag: "合规",
    objects: &["频率协调", "执照要求", "避免干扰其他台站"],
  },
];

/// 铭牌读数：双工器收发隔离度（原文第 2 条的「通常 ≥ 80dB」，只加排版空格）。
pub const REPEATER_PLATE_ISOLATION: &str = "≥ 80 dB";

/// 铭牌读数：频差示例（原文第 5 条的「如 ±5MHz」，只加排版空格）。
pub const REPEATER_PLATE_OFFSET: &str = "±5 MHz";

/// 建设要素条数（`5`）。
#[must_use]
pub fn repeater_build_count() -> usize {
  REPEATER_BUILD.len()
}

/// 维护要点条数（`4`）。
#[must_use]
pub fn repeater_maint_count() -> usize {
  REPEATER_MAINT.len()
}

#[cfg(test)]
mod tests {
  use super::*;

  fn squash(text: &str) -> String {
    text
      .chars()
      .filter(|c| !c.is_whitespace())
      .collect::<String>()
      .to_lowercase()
  }

  #[test]
  fn repeater_build_data_populated() {
    assert!(REPEATER_BUILD.len() >= 5);
    assert!(!REPEATER_MAINT.is_empty());
    assert_eq!(repeater_build_count(), 5);
    assert_eq!(repeater_maint_count(), 4);
  }

  #[test]
  fn build_meta_matches_source_rows() {
    assert_eq!(REPEATER_BUILD_META.len(), REPEATER_BUILD.len());
    let tones = ["accent", "blue", "green", "gold", "violet"];
    let mut keys = std::collections::BTreeSet::new();
    for (index, meta) in REPEATER_BUILD_META.iter().enumerate() {
      assert_eq!(meta.no, format!("B{}", index + 1));
      assert!(keys.insert(meta.key), "重复的 key：{}", meta.key);
      assert!(!meta.en.is_empty() && meta.en.is_ascii());
      assert!(tones.contains(&meta.tone), "未知色相：{}", meta.tone);
      assert!(!meta.domain.is_empty());
      assert!(
        (2..=3).contains(&meta.words.len()),
        "{} 的摘词应为 2–3 枚",
        meta.no
      );
      for word in meta.words {
        assert!(!word.is_empty(), "{} 有空摘词", meta.no);
      }
    }
  }

  #[test]
  fn maint_meta_matches_source_rows() {
    assert_eq!(REPEATER_MAINT_META.len(), REPEATER_MAINT.len());
    let tones = ["accent", "blue", "green", "gold"];
    let mut keys = std::collections::BTreeSet::new();
    for (index, meta) in REPEATER_MAINT_META.iter().enumerate() {
      assert_eq!(meta.no, format!("M{}", index + 1));
      assert!(keys.insert(meta.key), "重复的 key：{}", meta.key);
      assert!(!meta.en.is_empty() && meta.en.is_ascii());
      assert!(tones.contains(&meta.tone), "未知色相：{}", meta.tone);
      assert!(!meta.tag.is_empty());
      assert_eq!(meta.objects.len(), 3, "{} 的摘词应为 3 枚", meta.no);
      for object in meta.objects {
        assert!(!object.is_empty(), "{} 有空摘词", meta.no);
      }
    }
  }

  #[test]
  fn plate_values_quote_the_source() {
    assert!(squash(REPEATER_BUILD[1].1).contains(&squash(REPEATER_PLATE_ISOLATION)));
    assert!(squash(REPEATER_BUILD[4].1).contains(&squash(REPEATER_PLATE_OFFSET)));
  }
}
