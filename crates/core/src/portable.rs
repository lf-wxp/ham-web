//! 户外便携操作：SOTA、POTA 等热门项目与便携装备。

/// 主要项目。
pub const PORTABLE_PROGRAMS: &[(&str, &str, &str)] = &[
  (
    "SOTA",
    "Summits On The Air，山峰通联",
    "在指定山峰登顶设台，激活者与追逐者均可积分。",
  ),
  (
    "POTA",
    "Parks On The Air，公园通联",
    "在指定公园内设台，与 SOTA 类似但更易参与。",
  ),
  (
    "WWFF",
    "World Wide Flora & Fauna，全球动植物保护区",
    "在保护区设台，国际版 POTA。",
  ),
];

/// 便携要点。
pub const PORTABLE_TIPS: &[&str] = &[
  "装备轻量化：便携电台 + 便携天线 + 电池（磷酸铁锂）。",
  "常用频段：20m/40m SSB 或 CW，配合 FT8/FT4 快速积累通联。",
  "提前发布激活计划（SOTAwatch 等），让追逐者守候。",
  "户外注意安全：防雷、防雨、携带充足电源与饮水。",
];

/// 一条主要项目的呈现元数据（与 [`PORTABLE_PROGRAMS`] 一一对应）。
///
/// `en` 是全称里逗号前的英文名，`field` / `play` / `key_line` 是从全称与说明里
/// 摘出的扫读用词，不改写原文，也不新增规则、积分表或编号段位。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PortableProgramMeta {
  pub key: &'static str,
  pub no: &'static str,
  pub en: &'static str,
  pub tone: &'static str,
  pub glyph: &'static str,
  pub field: &'static str,
  pub play: &'static str,
  pub key_line: &'static str,
}

/// 3 条主要项目的编号、英文小标、场地字形、色相与摘词（顺序同 [`PORTABLE_PROGRAMS`]）。
pub const PORTABLE_PROGRAM_META: [PortableProgramMeta; 3] = [
  PortableProgramMeta {
    key: "sota",
    no: "A1",
    en: "SUMMITS ON THE AIR",
    tone: "blue",
    glyph: "summit",
    field: "山峰",
    play: "激活 + 追逐",
    key_line: "登顶设台 · 双方积分",
  },
  PortableProgramMeta {
    key: "pota",
    no: "A2",
    en: "PARKS ON THE AIR",
    tone: "green",
    glyph: "park",
    field: "公园",
    play: "更易参与",
    key_line: "公园设台 · 门槛更低",
  },
  PortableProgramMeta {
    key: "wwff",
    no: "A3",
    en: "WORLD WIDE FLORA & FAUNA",
    tone: "gold",
    glyph: "reserve",
    field: "保护区",
    play: "国际版 POTA",
    key_line: "保护区 · 国际版 POTA",
  },
];

/// 一条便携要点的呈现元数据（与 [`PORTABLE_TIPS`] 一一对应）。
///
/// `short` / `scene_when` / `scene_at` / `key_line` / `chips` 都是摘词，做法仍以每条
/// 原句为准；本页不给频点、功率、装备型号或路线建议。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PortableTipMeta {
  pub key: &'static str,
  pub no: &'static str,
  pub short: &'static str,
  pub en: &'static str,
  pub tone: &'static str,
  pub scene_when: &'static str,
  pub scene_at: &'static str,
  pub key_line: &'static str,
  pub chips: &'static [&'static str],
}

/// 4 条便携要点的编号、短名、场合、关键行与摘词（顺序同 [`PORTABLE_TIPS`]）。
pub const PORTABLE_TIP_META: [PortableTipMeta; 4] = [
  PortableTipMeta {
    key: "light",
    no: "B1",
    short: "轻装",
    en: "LIGHT PACK",
    tone: "gold",
    scene_when: "装备",
    scene_at: "重量",
    key_line: "电台 + 天线 + 电池",
    chips: &["便携电台", "便携天线", "电池（磷酸铁锂）"],
  },
  PortableTipMeta {
    key: "bands",
    no: "B2",
    short: "频段",
    en: "BANDS",
    tone: "blue",
    scene_when: "频率",
    scene_at: "模式",
    key_line: "20m/40m · SSB / CW",
    chips: &["20m", "40m", "SSB", "CW", "FT8/FT4"],
  },
  PortableTipMeta {
    key: "spot",
    no: "B3",
    short: "公告",
    en: "SPOT",
    tone: "accent",
    scene_when: "计划",
    scene_at: "追逐者",
    key_line: "提前发布激活计划",
    chips: &["提前发布", "SOTAwatch 等", "让追逐者守候"],
  },
  PortableTipMeta {
    key: "safety",
    no: "B4",
    short: "安全",
    en: "SAFETY",
    tone: "red",
    scene_when: "户外",
    scene_at: "风险",
    key_line: "防雷 · 防雨 · 电源 · 饮水",
    chips: &["防雷", "防雨", "充足电源", "饮水"],
  },
];

/// 装包带里的一件物件（只从 B1 / B4 的原句里摘物，不新增器材）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PortablePackMeta {
  pub name: &'static str,
  pub tone: &'static str,
  pub glyph: &'static str,
}

/// 装包带的 6 件物件：便携电台、便携天线、电池、充足电源、防雨、饮水。
pub const PORTABLE_PACK: [PortablePackMeta; 6] = [
  PortablePackMeta {
    name: "便携电台",
    tone: "gold",
    glyph: "radio",
  },
  PortablePackMeta {
    name: "便携天线",
    tone: "blue",
    glyph: "antenna",
  },
  PortablePackMeta {
    name: "电池",
    tone: "gold",
    glyph: "battery",
  },
  PortablePackMeta {
    name: "充足电源",
    tone: "gold",
    glyph: "power",
  },
  PortablePackMeta {
    name: "防雨",
    tone: "blue",
    glyph: "rain",
  },
  PortablePackMeta {
    name: "饮水",
    tone: "green",
    glyph: "water",
  },
];

/// 编号查询的一种模式（SOTA 山峰 / POTA 公园）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PortableModeMeta {
  pub key: &'static str,
  pub code: &'static str,
  pub name: &'static str,
  pub en: &'static str,
  pub tone: &'static str,
}

/// 两种查询模式（顺序即界面展示顺序：SOTA 在前、POTA 在后）。
pub const PORTABLE_MODE_META: [PortableModeMeta; 2] = [
  PortableModeMeta {
    key: "sota",
    code: "SOTA",
    name: "山峰",
    en: "SUMMIT",
    tone: "blue",
  },
  PortableModeMeta {
    key: "pota",
    code: "POTA",
    name: "公园",
    en: "PARK",
    tone: "green",
  },
];

/// SOTA 山峰接口返回的 7 个字段（顺序同 `SummitInfo`）。
pub const PORTABLE_SOTA_FIELDS: [&str; 7] = [
  "reference",
  "name",
  "region",
  "altitude_m",
  "points",
  "latitude",
  "longitude",
];

/// POTA 公园接口返回的 6 个字段（顺序同 `ParkInfo`）。
pub const PORTABLE_POTA_FIELDS: [&str; 6] = [
  "reference",
  "name",
  "entity",
  "grid",
  "latitude",
  "longitude",
];

/// 查询结果字段表的一行：字段名、SOTA / POTA 返回字段与页面显示位置。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PortableFieldRow {
  pub label: &'static str,
  pub sota: &'static str,
  pub pota: &'static str,
  pub shown: &'static str,
}

/// 查询结果字段对照的 7 行（SOTA 7 字段 / POTA 6 字段，坐标两值一行显示）。
pub const PORTABLE_LOOKUP_FIELDS: [PortableFieldRow; 7] = [
  PortableFieldRow {
    label: "编号",
    sota: "reference",
    pota: "reference",
    shown: "结果标题行（等宽）",
  },
  PortableFieldRow {
    label: "名称",
    sota: "name",
    pota: "name",
    shown: "标题行",
  },
  PortableFieldRow {
    label: "地区 / 实体",
    sota: "region",
    pota: "entity",
    shown: "标题行次要文字",
  },
  PortableFieldRow {
    label: "海拔 / 网格",
    sota: "altitude_m",
    pota: "grid",
    shown: "读数行",
  },
  PortableFieldRow {
    label: "积分",
    sota: "points",
    pota: "—",
    shown: "SOTA 读数行；POTA 不显示",
  },
  PortableFieldRow {
    label: "坐标",
    sota: "latitude · longitude",
    pota: "latitude · longitude",
    shown: "读数行（4 位小数）",
  },
  PortableFieldRow {
    label: "本地激活",
    sota: "logbook · my_sota_ref",
    pota: "logbook · my_pota_ref",
    shown: "结果底部（不区分大小写）",
  },
];

/// 野外设台图的 4 枚标记：A1–A3 是三个项目，L 是编号查询台。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PortablePinMeta {
  pub p: &'static str,
  pub tone: &'static str,
}

/// 设台图标记（顺序同图上的 A1 / A2 / A3 / L，也与图例顺序一致）。
pub const PORTABLE_PINS: [PortablePinMeta; 4] = [
  PortablePinMeta {
    p: "A1",
    tone: "blue",
  },
  PortablePinMeta {
    p: "A2",
    tone: "green",
  },
  PortablePinMeta {
    p: "A3",
    tone: "gold",
  },
  PortablePinMeta {
    p: "L",
    tone: "accent",
  },
];

/// 主要项目条数。
#[must_use]
pub fn portable_program_count() -> usize {
  PORTABLE_PROGRAMS.len()
}

/// 便携要点条数。
#[must_use]
pub fn portable_tip_count() -> usize {
  PORTABLE_TIPS.len()
}

/// 编号查询模式数。
#[must_use]
pub fn portable_mode_count() -> usize {
  PORTABLE_MODE_META.len()
}

/// 上页文字段数：3 条项目 × 3 字段 + 4 条要点。
#[must_use]
pub fn portable_segment_count() -> usize {
  PORTABLE_PROGRAMS.len() * 3 + PORTABLE_TIPS.len()
}

/// SOTA 返回字段数。
#[must_use]
pub fn portable_sota_field_count() -> usize {
  PORTABLE_SOTA_FIELDS.len()
}

/// POTA 返回字段数。
#[must_use]
pub fn portable_pota_field_count() -> usize {
  PORTABLE_POTA_FIELDS.len()
}

#[cfg(test)]
mod tests {
  use std::collections::BTreeSet;

  use super::*;

  #[test]
  fn portable_data_populated() {
    assert!(PORTABLE_PROGRAMS.len() >= 2);
    assert!(!PORTABLE_TIPS.is_empty());
  }

  #[test]
  fn program_meta_lines_up_with_source() {
    assert_eq!(PORTABLE_PROGRAM_META.len(), PORTABLE_PROGRAMS.len());
    for (index, meta) in PORTABLE_PROGRAM_META.iter().enumerate() {
      let (name, full, desc) = PORTABLE_PROGRAMS[index];
      assert!(!meta.key.is_empty());
      assert!(!meta.no.is_empty());
      assert!(
        full
          .to_ascii_lowercase()
          .starts_with(&meta.en.to_ascii_lowercase()),
        "英文小标应取自全称前半段：{} / {}",
        meta.en,
        full
      );
      assert!(
        desc.contains(meta.field) || full.contains(meta.field),
        "场地词应从全称或说明里摘出：{}",
        meta.field
      );
      assert!(
        !meta.key_line.is_empty() && !meta.play.is_empty(),
        "{} 的摘词不能为空",
        name
      );
      assert!(
        ["blue", "green", "gold"].contains(&meta.tone),
        "未知色相：{}",
        meta.tone
      );
      assert!(
        ["summit", "park", "reserve"].contains(&meta.glyph),
        "未知场地字形：{}",
        meta.glyph
      );
    }
    let keys: BTreeSet<&str> = PORTABLE_PROGRAM_META.iter().map(|m| m.key).collect();
    assert_eq!(keys.len(), PORTABLE_PROGRAM_META.len());
    let nos: BTreeSet<&str> = PORTABLE_PROGRAM_META.iter().map(|m| m.no).collect();
    assert_eq!(nos, BTreeSet::from(["A1", "A2", "A3"]));
  }

  #[test]
  fn tip_meta_lines_up_with_tips() {
    assert_eq!(PORTABLE_TIP_META.len(), PORTABLE_TIPS.len());
    for (index, meta) in PORTABLE_TIP_META.iter().enumerate() {
      let text = PORTABLE_TIPS[index];
      assert!(!meta.key.is_empty());
      assert!(!meta.short.is_empty());
      assert!(!meta.en.is_empty());
      assert!(!meta.key_line.is_empty());
      assert!(
        ["gold", "blue", "accent", "red"].contains(&meta.tone),
        "未知色相：{}",
        meta.tone
      );
      assert!(!meta.scene_when.is_empty() && !meta.scene_at.is_empty());
      assert!(!meta.chips.is_empty(), "{} 没有摘词", text);
      for chip in meta.chips {
        assert!(text.contains(chip), "摘词「{chip}」不在原句里：{text}");
      }
    }
    let keys: BTreeSet<&str> = PORTABLE_TIP_META.iter().map(|m| m.key).collect();
    assert_eq!(keys.len(), PORTABLE_TIP_META.len());
    let nos: BTreeSet<&str> = PORTABLE_TIP_META.iter().map(|m| m.no).collect();
    assert_eq!(nos, BTreeSet::from(["B1", "B2", "B3", "B4"]));
  }

  #[test]
  fn pack_items_come_from_the_tips() {
    for pack in PORTABLE_PACK {
      assert!(
        PORTABLE_TIPS[0].contains(pack.name) || PORTABLE_TIPS[3].contains(pack.name),
        "装包物件「{}」应来自 B1 或 B4 原句",
        pack.name
      );
      assert!(!pack.glyph.is_empty());
      assert!(["gold", "blue", "green"].contains(&pack.tone));
    }
    assert_eq!(PORTABLE_PACK.len(), 6);
  }

  #[test]
  fn lookup_fields_cover_both_apis() {
    assert_eq!(PORTABLE_SOTA_FIELDS.len(), 7);
    assert_eq!(PORTABLE_POTA_FIELDS.len(), 6);
    let sota_joined = PORTABLE_LOOKUP_FIELDS
      .iter()
      .map(|row| row.sota)
      .collect::<Vec<_>>()
      .join(" ");
    for field in PORTABLE_SOTA_FIELDS {
      assert!(
        sota_joined.split_whitespace().any(|word| word == field),
        "字段表漏了 SOTA 字段：{field}"
      );
    }
    let pota_joined = PORTABLE_LOOKUP_FIELDS
      .iter()
      .map(|row| row.pota)
      .collect::<Vec<_>>()
      .join(" ");
    for field in PORTABLE_POTA_FIELDS {
      assert!(
        pota_joined.split_whitespace().any(|word| word == field),
        "字段表漏了 POTA 字段：{field}"
      );
    }
    let labels: BTreeSet<&str> = PORTABLE_LOOKUP_FIELDS.iter().map(|row| row.label).collect();
    assert_eq!(labels.len(), PORTABLE_LOOKUP_FIELDS.len());
  }

  #[test]
  fn counts_are_derived_from_the_tables() {
    assert_eq!(portable_program_count(), 3);
    assert_eq!(portable_tip_count(), 4);
    assert_eq!(portable_mode_count(), 2);
    assert_eq!(portable_segment_count(), 13);
    assert_eq!(portable_sota_field_count(), 7);
    assert_eq!(portable_pota_field_count(), 6);
    assert_eq!(PORTABLE_PINS.len(), 4);
    assert_eq!(PORTABLE_PINS[0].p, "A1");
    assert_eq!(PORTABLE_PINS[1].p, "A2");
    assert_eq!(PORTABLE_PINS[2].p, "A3");
    assert_eq!(PORTABLE_PINS[3].p, "L");
  }
}
