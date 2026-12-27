//! NVIS 近垂直入射天波：近距离盲区通信的天线技术。

/// 核心概念。
pub const NVIS_CONCEPTS: &[(&str, &str)] = &[
  ("NVIS", "Near Vertical Incidence Skywave，近垂直入射天波。"),
  (
    "原理",
    "天线向正上方辐射，经电离层近乎垂直反射，覆盖 0–500km 地波盲区。",
  ),
  ("适用频率", "通常 1.8–7.5 MHz，取决于当时电离层临界频率。"),
  ("典型波段", "白天 40m / 60m，夜间 80m / 160m。"),
  (
    "天线形态",
    "低架设的偶极、倒 V 或环形天线，架高约 1/10–1/4 波长。",
  ),
];

/// 应用与要点。
pub const NVIS_TIPS: &[&str] = &[
  "应急通信与山区、城市近距离通信的理想方案，无地波盲区。",
  "天线架设低（数米），主瓣朝上，牺牲远距离 DX 能力换取近距离覆盖。",
  "地面或金属网作反射面可增强向上辐射。",
  "根据实时临界频率选择波段，频率过高会穿透电离层失去反射。",
];

/// 一条核心概念的呈现元数据：两位序号、稳定键、英文小标、色相与所属分区。
///
/// 术语与说明仍以 [`NVIS_CONCEPTS`] 为唯一事实；`key` 供页面取对应的读法键，
/// `en` 是只服务扫读的英文小标（不随界面语言翻译），`slot` 决定落在 01 / 02 / 03 哪一段。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct NvisConceptMeta {
  /// 两位序号（`01`–`05`）。
  pub no: &'static str,
  /// 稳定键（`nvis` / `principle` / `freq` / `bands` / `antenna`）。
  pub key: &'static str,
  /// 英文小标。
  pub en: &'static str,
  /// 色相名（`accent` / `blue` / `gold` / `green`）。
  pub tone: &'static str,
  /// 所属分区（`path` / `freq` / `antenna`）。
  pub slot: &'static str,
}

/// 5 条核心概念的呈现元数据，顺序与 [`NVIS_CONCEPTS`] 一致。
pub const NVIS_CONCEPT_META: [NvisConceptMeta; 5] = [
  NvisConceptMeta {
    no: "01",
    key: "nvis",
    en: "NEAR VERTICAL INCIDENCE SKYWAVE",
    tone: "accent",
    slot: "path",
  },
  NvisConceptMeta {
    no: "02",
    key: "principle",
    en: "PRINCIPLE",
    tone: "blue",
    slot: "path",
  },
  NvisConceptMeta {
    no: "03",
    key: "freq",
    en: "USABLE FREQUENCIES",
    tone: "gold",
    slot: "freq",
  },
  NvisConceptMeta {
    no: "04",
    key: "bands",
    en: "TYPICAL BANDS",
    tone: "gold",
    slot: "freq",
  },
  NvisConceptMeta {
    no: "05",
    key: "antenna",
    en: "ANTENNA FORMS",
    tone: "green",
    slot: "antenna",
  },
];

/// 一条应用要点的呈现元数据：两位序号、稳定键与色相。
///
/// 要点原文仍以 [`NVIS_TIPS`] 为唯一事实；`key` 供页面取旗标与扫读键。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct NvisTipMeta {
  /// 两位序号（`01`–`04`）。
  pub no: &'static str,
  /// 稳定键（`emergency` / `tradeoff` / `reflector` / `band-select`）。
  pub key: &'static str,
  /// 色相名（`accent` / `gold` / `green` / `blue`）。
  pub tone: &'static str,
}

/// 4 条应用要点的呈现元数据，顺序与 [`NVIS_TIPS`] 一致。
pub const NVIS_TIP_META: [NvisTipMeta; 4] = [
  NvisTipMeta {
    no: "01",
    key: "emergency",
    tone: "accent",
  },
  NvisTipMeta {
    no: "02",
    key: "tradeoff",
    tone: "gold",
  },
  NvisTipMeta {
    no: "03",
    key: "reflector",
    tone: "green",
  },
  NvisTipMeta {
    no: "04",
    key: "band-select",
    tone: "blue",
  },
];

/// 三种低架天线形态的稳定键，顺序与原文「偶极、倒 V 或环形天线」一致。
pub const NVIS_FORMS: [&str; 3] = ["dipole", "vee", "loop"];

/// 天顶覆盖盘的三条刻度（km）：0 / 250 / 500；250 只是中间刻度，不是数据点。
pub const NVIS_DISC_TICKS: [&str; 3] = ["0", "250", "500"];

/// 原文条目总数：5 条核心概念 + 4 条应用与要点。
#[must_use]
pub fn nvis_record_count() -> usize {
  NVIS_CONCEPTS.len() + NVIS_TIPS.len()
}

/// 截出 `start` 与 `end` 之间的一段（两端空白去掉），截不到时给空串。
fn between<'a>(text: &'a str, start: &str, end: &str) -> &'a str {
  text
    .split_once(start)
    .and_then(|(_, rest)| rest.split_once(end))
    .map_or("", |(value, _)| value.trim())
}

/// 覆盖范围读数 `0–500`：截自原理原文「覆盖 0–500km 地波盲区」。
#[must_use]
pub fn nvis_cover_range() -> &'static str {
  between(NVIS_CONCEPTS[1].1, "覆盖 ", "km")
}

/// 适用频率读数 `1.8–7.5`：截自原文「通常 1.8–7.5 MHz」。
#[must_use]
pub fn nvis_freq_range() -> &'static str {
  between(NVIS_CONCEPTS[2].1, "通常 ", " MHz")
}

/// 架高读数 `1/10–1/4`：截自原文「架高约 1/10–1/4 波长」。
#[must_use]
pub fn nvis_height_range() -> &'static str {
  between(NVIS_CONCEPTS[4].1, "架高约 ", " 波长")
}

fn band_pair(part: &'static str) -> [&'static str; 2] {
  let mut pieces = part
    .split('/')
    .map(str::trim)
    .filter(|piece| !piece.is_empty());
  [pieces.next().unwrap_or(""), pieces.next().unwrap_or("")]
}

/// 典型波段（昼 / 夜各两条）：拆自原文「白天 40m / 60m，夜间 80m / 160m」。
///
/// 返回 `(昼, 夜)`；解析不到的一侧给空串，不补默认波段。
#[must_use]
pub fn nvis_bands() -> ([&'static str; 2], [&'static str; 2]) {
  let text = NVIS_CONCEPTS[3].1;
  let day = between(text, "白天 ", "，夜间 ");
  let night = between(text, "，夜间 ", "。");
  (band_pair(day), band_pair(night))
}

#[cfg(test)]
mod tests {
  use std::collections::HashSet;

  use super::*;

  #[test]
  fn nvis_data_populated() {
    assert!(NVIS_CONCEPTS.len() >= 4);
    assert!(!NVIS_TIPS.is_empty());
  }

  #[test]
  fn concept_meta_aligns_with_rows() {
    assert_eq!(NVIS_CONCEPT_META.len(), NVIS_CONCEPTS.len());
    let mut keys = HashSet::new();
    for (index, (meta, (term, desc))) in NVIS_CONCEPT_META.iter().zip(NVIS_CONCEPTS).enumerate() {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(!meta.en.is_empty());
      assert!(matches!(meta.tone, "accent" | "blue" | "gold" | "green"));
      assert!(matches!(meta.slot, "path" | "freq" | "antenna"));
      assert!(!term.is_empty() && !desc.is_empty());
      assert!(keys.insert(meta.key), "稳定键重复：{}", meta.key);
    }
    let slots: Vec<&str> = NVIS_CONCEPT_META.iter().map(|meta| meta.slot).collect();
    assert_eq!(slots, ["path", "path", "freq", "freq", "antenna"]);
  }

  #[test]
  fn tip_meta_aligns_with_tips() {
    assert_eq!(NVIS_TIP_META.len(), NVIS_TIPS.len());
    let mut keys = HashSet::new();
    for (index, (meta, tip)) in NVIS_TIP_META.iter().zip(NVIS_TIPS).enumerate() {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(matches!(meta.tone, "accent" | "blue" | "green" | "gold"));
      assert!(!tip.is_empty());
      assert!(keys.insert(meta.key), "稳定键重复：{}", meta.key);
    }
  }

  #[test]
  fn readings_come_from_source_text() {
    let cover = nvis_cover_range();
    assert_eq!(cover, "0–500");
    assert!(NVIS_CONCEPTS[1].1.contains(&format!("{cover}km")));
    let freq = nvis_freq_range();
    assert_eq!(freq, "1.8–7.5");
    assert!(NVIS_CONCEPTS[2].1.contains(&format!("{freq} MHz")));
    let height = nvis_height_range();
    assert_eq!(height, "1/10–1/4");
    assert!(
      NVIS_CONCEPTS[4]
        .1
        .contains(&format!("架高约 {height} 波长"))
    );
    let (day, night) = nvis_bands();
    assert_eq!(day, ["40m", "60m"]);
    assert_eq!(night, ["80m", "160m"]);
    assert!(NVIS_CONCEPTS[3].1.contains("白天 40m / 60m"));
    assert!(NVIS_CONCEPTS[3].1.contains("夜间 80m / 160m"));
  }

  #[test]
  fn forms_ticks_and_records_are_derived() {
    assert_eq!(NVIS_FORMS, ["dipole", "vee", "loop"]);
    assert_eq!(NVIS_FORMS.len(), 3);
    let text = NVIS_CONCEPTS[4].1;
    for form in ["偶极", "倒 V", "环形"] {
      assert!(text.contains(form), "形态原文缺少 {form}");
    }
    assert_eq!(NVIS_DISC_TICKS, ["0", "250", "500"]);
    assert_eq!(nvis_record_count(), NVIS_CONCEPTS.len() + NVIS_TIPS.len());
    assert_eq!(nvis_record_count(), 9);
  }
}
