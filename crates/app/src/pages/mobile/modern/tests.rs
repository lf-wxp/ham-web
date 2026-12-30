//! 这里只核对词条与显示结果；元数据长度、标记与段数由 core 的测试覆盖。

use ham_web_core::mobile::{
  MOB_CONCEPT_META, MOB_INSTALL_META, MOB_TIP_META, MOBILE_CONCEPTS, MOBILE_INSTALL, MOBILE_TIPS,
  mob_segment_count,
};

use super::bay_glyph::glyph_markup;
use super::labels::*;
use crate::i18n::t;

/// 读者文案（导语、范围说明、读图注、面板口径与读数小注）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let texts = [
    t("knowledge.mob-kicker"),
    t("knowledge.mob-title-en"),
    t("knowledge.mob-intro"),
    t("knowledge.mob-scope"),
    t("knowledge.mob-readpath-concepts"),
    t("knowledge.mob-readpath-install"),
    t("knowledge.mob-readpath-tips"),
    t("knowledge.mob-concepts-intro"),
    t("knowledge.mob-install-intro"),
    t("knowledge.mob-tips-intro"),
    t("knowledge.mob-map-title"),
    t("knowledge.mob-map-aria"),
    t("knowledge.mob-map-note"),
    t("knowledge.mob-legend-aria"),
    t("knowledge.ms-concepts-title"),
    t("knowledge.ms-ops-title"),
    t("knowledge.mob-install-title"),
    t("knowledge.mob-readout-install"),
    t("knowledge.mw-readout-tips"),
    t("knowledge.trx-readout-concepts"),
    t("knowledge.bn-readout-segments"),
    t("knowledge.anz-scope-label"),
    t("knowledge.pol-readpath-label"),
    t("knowledge.fl-readpath-aria"),
    t("knowledge.fl-readout-aria"),
    concept_count_text(),
    install_count_text(),
    tip_count_text(),
    segment_count_text(),
    intro_text(),
    concepts_meta_text(),
    install_meta_text(),
    tips_meta_text(),
    readout_concepts_sub(),
    readout_install_sub(),
    readout_tips_sub(),
    readout_strings_sub(),
    map_range_text(),
    map_aria_text(),
  ];
  for text in texts {
    assert!(
      !text.trim().is_empty() && !text.contains("knowledge."),
      "{text}"
    );
    for forbidden in [
      "逐字照录",
      "照录",
      "原句",
      "原文顺序",
      "顺序不变",
      "取自 core",
      "crates/",
      "路由外壳",
      "页尾",
      "版式状态",
      "数据契约",
      "族级参考",
      "STATIC",
      "SIG ·",
      "TOPIC_TOPS",
      "RELATED",
      "呈现派生",
      "设计标注",
      "独立路由",
      "不写 URL",
      "不落盘",
    ] {
      assert!(
        !text.contains(forbidden),
        "含设计期说明「{forbidden}」：{text}"
      );
    }
  }
}

/// 页面自己用的每条新词条与复用词条都能解析。
#[test]
fn every_page_label_resolves() {
  let keys = [
    "knowledge.mob-kicker",
    "knowledge.mob-title-en",
    "knowledge.mob-intro",
    "knowledge.mob-scope",
    "knowledge.mob-readpath-concepts",
    "knowledge.mob-readpath-install",
    "knowledge.mob-readpath-tips",
    "knowledge.mob-count-install",
    "knowledge.mob-readout-install",
    "knowledge.mob-readout-strings-sub",
    "knowledge.mob-concepts-meta",
    "knowledge.mob-concepts-intro",
    "knowledge.mob-station-in-car",
    "knowledge.mob-station-front",
    "knowledge.mob-station-main",
    "knowledge.mob-station-battery",
    "knowledge.mob-station-ignition",
    "knowledge.mob-station-antenna-base",
    "knowledge.mob-station-body",
    "knowledge.mob-key-rig",
    "knowledge.mob-key-battery",
    "knowledge.mob-key-ignition",
    "knowledge.mob-key-rfground",
    "knowledge.mob-install-title",
    "knowledge.mob-install-meta",
    "knowledge.mob-install-intro",
    "knowledge.mob-bay-power",
    "knowledge.mob-bay-antenna",
    "knowledge.mob-bay-noise",
    "knowledge.mob-bay-ground",
    "knowledge.mob-bay-key-power",
    "knowledge.mob-bay-key-antenna",
    "knowledge.mob-bay-key-noise",
    "knowledge.mob-bay-key-ground",
    "knowledge.mob-chip-positive-negative",
    "knowledge.mob-chip-fuse",
    "knowledge.mob-chip-wire-gauge",
    "knowledge.mob-chip-voltage-drop",
    "knowledge.mob-chip-magnetic",
    "knowledge.mob-chip-lip",
    "knowledge.mob-chip-roof-centre",
    "knowledge.mob-chip-body-ground",
    "knowledge.mob-chip-ignition-filter",
    "knowledge.mob-chip-toroid",
    "knowledge.mob-chip-shield",
    "knowledge.mob-chip-common-mode",
    "knowledge.mob-chip-body-metal",
    "knowledge.mob-chip-reliable-bond",
    "knowledge.mob-chip-ground-braid",
    "knowledge.mob-tips-meta",
    "knowledge.mob-tips-intro",
    "knowledge.mob-tip-short-driving",
    "knowledge.mob-tip-short-flutter",
    "knowledge.mob-tip-short-off-limits",
    "knowledge.mob-scene-driving",
    "knowledge.mob-scene-moving",
    "knowledge.mob-scene-parked",
    "knowledge.mob-scene-local-rules",
    "knowledge.mob-scene-propagation",
    "knowledge.mob-scene-hazard",
    "knowledge.mob-scene-mobile-id",
    "knowledge.mob-tip-key-driving",
    "knowledge.mob-tip-key-flutter",
    "knowledge.mob-tip-key-off-limits",
    "knowledge.mob-tip-key-suffix",
    "knowledge.mob-map-title",
    "knowledge.mob-map-aria",
    "knowledge.mob-map-note",
    "knowledge.mob-legend-aria",
    "knowledge.ms-concepts-title",
    "knowledge.ms-ops-title",
    "knowledge.trx-count-concepts",
    "knowledge.atv-op-tip-count",
    "knowledge.wspr-segment-count",
    "knowledge.trx-readout-concepts",
    "knowledge.mw-readout-tips",
    "knowledge.bn-readout-segments",
    "knowledge.anz-scope-label",
    "knowledge.pol-readpath-label",
    "knowledge.fl-readpath-aria",
    "knowledge.fl-readout-aria",
    "radio.suffix",
    "log.callsign",
    "shell.mobile-stations",
    "radio.mobile-installation-power-wiring",
  ];
  for key in keys {
    let text = t(key);
    assert!(!text.is_empty() && text != key, "缺少词条：{key}");
  }
}

/// 中文界面下：落点 / 摘词 / 短名 / 场合 / 关键行的取值与 core 元数据逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for meta in MOB_CONCEPT_META {
    assert_eq!(t(station_where_key(meta.station_where)), meta.station_where);
    assert_eq!(t(station_at_key(meta.station_at)), meta.station_at);
    assert_eq!(t(concept_key_key(meta.key)), meta.key);
  }
  for meta in MOB_INSTALL_META {
    assert_eq!(t(bay_where_key(meta.bay)), meta.bay);
    assert_eq!(t(bay_key_key(meta.key)), meta.key);
    for chip in meta.chips {
      assert_eq!(t(bay_chip_key(chip)), *chip);
    }
  }
  for meta in MOB_TIP_META {
    assert_eq!(t(tip_short_key(meta.short)), meta.short);
    assert_eq!(t(tip_scene_when_key(meta.scene_when)), meta.scene_when);
    assert_eq!(t(tip_scene_at_key(meta.scene_at)), meta.scene_at);
    assert_eq!(t(tip_key_key(meta.key)), meta.key);
  }
}

/// core 的每条派生值都在映射表里显式登记：core 新增条目时在此拦下，不会静默落到兜底词条。
#[test]
fn every_core_label_is_registered() {
  for meta in MOB_CONCEPT_META {
    assert!(
      STATION_WHERE_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.station_where),
      "概念落点「{}」未在 labels.rs 登记",
      meta.station_where
    );
    assert!(
      STATION_AT_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.station_at),
      "概念落点「{}」未在 labels.rs 登记",
      meta.station_at
    );
    assert!(
      CONCEPT_KEY_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.key),
      "概念摘词「{}」未在 labels.rs 登记",
      meta.key
    );
  }
  for meta in MOB_INSTALL_META {
    assert!(
      BAY_WHERE_ENTRIES.iter().any(|(name, _)| *name == meta.bay),
      "工位位置「{}」未在 labels.rs 登记",
      meta.bay
    );
    assert!(
      BAY_KEY_ENTRIES.iter().any(|(name, _)| *name == meta.key),
      "工位关键行「{}」未在 labels.rs 登记",
      meta.key
    );
    for chip in meta.chips {
      assert!(
        BAY_CHIP_ENTRIES.iter().any(|(name, _)| name == chip),
        "工位摘词「{chip}」未在 labels.rs 登记"
      );
    }
  }
  for meta in MOB_TIP_META {
    assert!(
      TIP_SHORT_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.short),
      "规则短名「{}」未在 labels.rs 登记",
      meta.short
    );
    assert!(
      TIP_WHEN_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.scene_when),
      "规则场合「{}」未在 labels.rs 登记",
      meta.scene_when
    );
    assert!(
      TIP_AT_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.scene_at),
      "规则场合「{}」未在 labels.rs 登记",
      meta.scene_at
    );
    assert!(
      TIP_KEY_ENTRIES.iter().any(|(name, _)| *name == meta.key),
      "规则关键行「{}」未在 labels.rs 登记",
      meta.key
    );
  }
  for (name, key) in STATION_WHERE_ENTRIES {
    assert_eq!(station_where_key(name), key, "落点映射错位：{name}");
  }
  for (name, key) in STATION_AT_ENTRIES {
    assert_eq!(station_at_key(name), key, "落点映射错位：{name}");
  }
  for (name, key) in CONCEPT_KEY_ENTRIES {
    assert_eq!(concept_key_key(name), key, "概念摘词映射错位：{name}");
  }
  for (name, key) in BAY_WHERE_ENTRIES {
    assert_eq!(bay_where_key(name), key, "工位位置映射错位：{name}");
  }
  for (name, key) in BAY_KEY_ENTRIES {
    assert_eq!(bay_key_key(name), key, "工位关键行映射错位：{name}");
  }
  for (name, key) in BAY_CHIP_ENTRIES {
    assert_eq!(bay_chip_key(name), key, "工位摘词映射错位：{name}");
  }
  for (name, key) in TIP_SHORT_ENTRIES {
    assert_eq!(tip_short_key(name), key, "规则短名映射错位：{name}");
  }
  for (name, key) in TIP_WHEN_ENTRIES {
    assert_eq!(tip_scene_when_key(name), key, "规则场合映射错位：{name}");
  }
  for (name, key) in TIP_AT_ENTRIES {
    assert_eq!(tip_scene_at_key(name), key, "规则场合映射错位：{name}");
  }
  for (name, key) in TIP_KEY_ENTRIES {
    assert_eq!(tip_key_key(name), key, "规则关键行映射错位：{name}");
  }
}

/// 计数与口径都由源表长度派生，不写死数字。
#[test]
fn counts_and_meta_texts_derive_from_the_source_tables() {
  assert_eq!(
    concept_count_text(),
    format!("{} 个核心概念", MOBILE_CONCEPTS.len())
  );
  assert_eq!(
    install_count_text(),
    format!("{} 条安装要点", MOBILE_INSTALL.len())
  );
  assert_eq!(
    tip_count_text(),
    format!("{} 条操作要点", MOBILE_TIPS.len())
  );
  assert_eq!(segment_count_text(), "20 段文字");
  assert_eq!(
    intro_text(),
    "只做速查：先认四个词（车台、直连电瓶、点火噪声、射频接地），再按四个工位装（电源、天线、降噪、接地），最后记住四条行车与呼号规则。本页不接电台、不测电压，也不列线径与机型。"
  );
  assert_eq!(
    concepts_meta_text(),
    format!("{} 个 · C1–C4 车上的位置", MOBILE_CONCEPTS.len())
  );
  assert_eq!(
    install_meta_text(),
    format!("{} 条 · P1–P4 四工位", MOBILE_INSTALL.len())
  );
  assert_eq!(
    tips_meta_text(),
    format!("{} 条 · 行车 / 传播 / 安全 / 呼号", MOBILE_TIPS.len())
  );
  assert_eq!(
    readout_concepts_sub(),
    "车台 / 直连电瓶 / 点火噪声 / 射频接地"
  );
  assert_eq!(readout_install_sub(), "电源 → 天线 → 降噪 → 接地");
  assert_eq!(readout_tips_sub(), "驾驶 / 起伏 / 禁区 / 后缀");
  assert_eq!(readout_strings_sub(), "4 × 2 + 4 × 2 + 4 = 20");
  assert_eq!(map_range_text(), "P1–P4 · C1–C4");
  assert_eq!(
    map_aria_text(),
    "整车安装示意：P1 电源、P2 天线、P3 降噪、P4 接地四条安装要点，C1 车台、C2 直连电瓶、C3 点火噪声、C4 射频接地四条核心概念"
  );
  assert_eq!(mob_segment_count(), 20);
}

/// 未知取值统一回落到各映射表的首项（与 core 元数据的首条一致）。
#[test]
fn unknown_labels_fall_back_to_the_first_entry() {
  assert_eq!(station_where_key("unknown"), STATION_WHERE_ENTRIES[0].1);
  assert_eq!(station_at_key("unknown"), STATION_AT_ENTRIES[0].1);
  assert_eq!(concept_key_key("unknown"), CONCEPT_KEY_ENTRIES[0].1);
  assert_eq!(bay_where_key("unknown"), BAY_WHERE_ENTRIES[0].1);
  assert_eq!(bay_key_key("unknown"), BAY_KEY_ENTRIES[0].1);
  assert_eq!(bay_chip_key("unknown"), BAY_CHIP_ENTRIES[0].1);
  assert_eq!(tip_short_key("unknown"), TIP_SHORT_ENTRIES[0].1);
  assert_eq!(tip_scene_when_key("unknown"), TIP_WHEN_ENTRIES[0].1);
  assert_eq!(tip_scene_at_key("unknown"), TIP_AT_ENTRIES[0].1);
  assert_eq!(tip_key_key("unknown"), TIP_KEY_ENTRIES[0].1);
}

/// 每枚工位字形都有标记（未知键回退为空串）。
#[test]
fn every_bay_glyph_has_markup() {
  for meta in MOB_INSTALL_META {
    assert!(
      !glyph_markup(meta.glyph).is_empty(),
      "字形缺失：{}",
      meta.glyph
    );
  }
  assert!(glyph_markup("unknown").is_empty());
}

/// 01–03 导语保留设计板脚注里的读者边界句（不是设计期派生说明）。
#[test]
fn panel_intros_keep_reader_boundaries() {
  let concepts = t("knowledge.mob-concepts-intro");
  assert!(concepts.contains("不展开电路图") && concepts.contains("保险丝安培数"));
  let install = t("knowledge.mob-install-intro");
  assert!(install.contains("不标线径、保险丝安培数、功率、频率或机型"));
  let tips = t("knowledge.mob-tips-intro");
  assert!(tips.contains("不提供法规条文、路线建议或通联计划"));
}
