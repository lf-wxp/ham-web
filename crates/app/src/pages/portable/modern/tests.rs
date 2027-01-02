//! 这里只核对词条与显示结果；元数据长度、标记与段数由 core 的测试覆盖。

use ham_web_core::portable::{
  PORTABLE_LOOKUP_FIELDS, PORTABLE_MODE_META, PORTABLE_PACK, PORTABLE_PINS, PORTABLE_PROGRAM_META,
  PORTABLE_PROGRAMS, PORTABLE_TIP_META,
};

use super::labels::*;
use crate::i18n::{t, tf, tp};

/// 读者文案（页头、面板、图注与 aria）用到的词条。
const PAGE_KEYS: &[&str] = &[
  "knowledge.por-kicker",
  "knowledge.por-title-en",
  "knowledge.por-count-programs",
  "knowledge.por-count-modes",
  "knowledge.por-intro",
  "knowledge.por-read-1",
  "knowledge.por-read-2",
  "knowledge.por-read-3",
  "knowledge.por-scope",
  "knowledge.por-map-title",
  "knowledge.por-map-aria",
  "knowledge.por-map-legend-aria",
  "knowledge.por-map-note",
  "knowledge.por-legend-lookup",
  "knowledge.por-programs-title",
  "knowledge.por-lookup-title",
  "knowledge.por-tips-title",
  "knowledge.por-programs-intro",
  "knowledge.por-programs-foot",
  "knowledge.por-lookup-intro",
  "knowledge.por-lookup-foot",
  "knowledge.por-tips-intro",
  "knowledge.por-tips-foot",
  "knowledge.por-field-summit",
  "knowledge.por-field-park",
  "knowledge.por-field-reserve",
  "knowledge.por-play-sota",
  "knowledge.por-play-pota",
  "knowledge.por-play-wwff",
  "knowledge.por-program-key-sota",
  "knowledge.por-program-key-pota",
  "knowledge.por-program-key-wwff",
  "knowledge.por-console-title",
  "knowledge.por-mode-aria",
  "knowledge.por-console-rule",
  "knowledge.por-needs-backend",
  "knowledge.por-result-failed-tag",
  "knowledge.por-result-readout-aria",
  "knowledge.por-field-table-aria",
  "knowledge.por-fields-shown-head",
  "knowledge.por-field-region",
  "knowledge.por-field-points",
  "knowledge.por-field-altitude-grid",
  "knowledge.por-field-coord",
  "knowledge.por-field-local",
  "knowledge.por-shown-ref",
  "knowledge.por-shown-title",
  "knowledge.por-shown-secondary",
  "knowledge.por-shown-readout",
  "knowledge.por-shown-points",
  "knowledge.por-shown-coord",
  "knowledge.por-shown-local",
  "knowledge.por-tip-short-light",
  "knowledge.por-tip-short-spot",
  "knowledge.por-tip-key-light",
  "knowledge.por-tip-key-bands",
  "knowledge.por-tip-key-spot",
  "knowledge.por-tip-key-safety",
  "knowledge.por-scene-plan",
  "knowledge.por-scene-outdoor",
  "knowledge.por-scene-weight",
  "knowledge.por-scene-chaser",
  "knowledge.por-chip-battery-life",
  "knowledge.por-chip-20m",
  "knowledge.por-chip-40m",
  "knowledge.por-chip-ssb",
  "knowledge.por-chip-ft8-ft4",
  "knowledge.por-chip-announce",
  "knowledge.por-chip-sotawatch",
  "knowledge.por-chip-wait",
  "knowledge.por-chip-lightning",
  "knowledge.por-pack-head",
  "knowledge.por-pack-aria",
  "knowledge.por-pack-note",
  "knowledge.por-pack-radio",
  "knowledge.por-pack-antenna",
  "knowledge.por-pack-battery",
  "knowledge.por-pack-power",
  "knowledge.por-pack-rain",
  "knowledge.por-pack-water",
  // 复用的词条
  "knowledge.band",
  "rpg.station-safety",
  "knowledge.wlk-tag-gear",
  "contest.freq",
  "log.mode",
  "knowledge.dsp-role-risk",
  "knowledge.bp-legend-cw",
  "radio.altitude",
  "radio.grid",
  "radio.logged-locally",
  "radio.times",
  "radio.reference-label",
  "exam.name",
  "knowledge.radiogram-field",
  "radio.sota-summits",
  "radio.pota-parks",
  "radio.sota-summits-pota-parks",
  "radio.sota-pota-reference-lookup",
  "radio.enter-a-sota-summit",
  "radio.data-from-sota-pota",
  "radio.lookup-failed-the-reference",
  "radio.e-g-g-sp",
  "radio.e-g-k-0001",
  "log.look-up",
  "log.looking-up",
  "common.enter-a-reference-e",
  "shell.portable-operation",
  "knowledge.fl-readout-aria",
  "knowledge.pol-readpath-label",
  "knowledge.fl-readpath-aria",
  "knowledge.anz-scope-label",
  "knowledge.cw-tip-count",
  "learning.exam-schedule-count-checks",
  "knowledge.por-count-segments",
  "knowledge.rg-index-fields",
  "common.pair",
];

/// 读者文案不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let mut texts: Vec<String> = PAGE_KEYS.iter().map(|key| t(key)).collect();
  texts.extend([
    program_count_text(),
    tip_count_text(),
    mode_count_text(),
    segment_count_text(),
    readout_programs_sub(),
    readout_tips_sub(),
    readout_modes_sub(),
    readout_strings_sub(),
    programs_meta_text(),
    lookup_meta_text(),
    tips_meta_text(),
    lookup_foot_text(),
    map_range_text(),
    map_aria_text(),
    pack_range_text(),
  ]);
  for text in texts {
    assert!(
      !text.trim().is_empty() && !text.contains("knowledge."),
      "{text}"
    );
    for forbidden in [
      "逐字照录",
      "照录",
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
      "呈现派生",
      "设计标注",
      "独立路由",
      "不写 URL",
      "不落盘",
      "译键",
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
  for key in PAGE_KEYS {
    let text = t(key);
    assert!(!text.is_empty() && text != *key, "缺少词条：{key}");
  }
}

/// 中文界面下：场地 / 玩法 / 关键行 / 短名 / 场合 / 摘词 / 装包物件 / 字段表取值与 core 元数据逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for meta in PORTABLE_PROGRAM_META {
    assert_eq!(program_field_text(meta.field), meta.field);
    assert_eq!(program_play_text(meta.play), meta.play);
    assert_eq!(program_key_text(meta.key_line), meta.key_line);
  }
  for meta in PORTABLE_TIP_META {
    assert_eq!(tip_short_text(meta.short), meta.short);
    assert_eq!(tip_when_text(meta.scene_when), meta.scene_when);
    assert_eq!(tip_at_text(meta.scene_at), meta.scene_at);
    assert_eq!(tip_key_text(meta.key_line), meta.key_line);
    for chip in meta.chips {
      assert_eq!(tip_chip_text(chip), *chip);
    }
  }
  for item in PORTABLE_PACK {
    assert_eq!(pack_name_text(item.name), item.name);
  }
  for row in PORTABLE_LOOKUP_FIELDS {
    assert_eq!(field_label_text(row.label), row.label);
    assert_eq!(field_shown_text(row.shown), row.shown);
  }
  for meta in PORTABLE_MODE_META {
    assert_eq!(mode_name_text(meta.name), meta.name);
  }
}

/// core 的每条派生值都在映射表里显式登记：core 新增条目时在此拦下，不会静默落到兜底词条。
#[test]
fn every_core_label_is_registered() {
  for meta in PORTABLE_PROGRAM_META {
    assert!(
      PROGRAM_FIELD_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.field),
      "项目场地「{}」未在 labels.rs 登记",
      meta.field
    );
    assert!(
      PROGRAM_PLAY_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.play),
      "项目玩法「{}」未在 labels.rs 登记",
      meta.play
    );
    assert!(
      PROGRAM_KEY_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.key_line),
      "项目关键行「{}」未在 labels.rs 登记",
      meta.key_line
    );
  }
  for meta in PORTABLE_TIP_META {
    assert!(
      TIP_SHORT_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.short),
      "要点短名「{}」未在 labels.rs 登记",
      meta.short
    );
    assert!(
      TIP_WHEN_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.scene_when),
      "要点场合前段「{}」未在 labels.rs 登记",
      meta.scene_when
    );
    assert!(
      TIP_AT_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.scene_at),
      "要点场合后段「{}」未在 labels.rs 登记",
      meta.scene_at
    );
    assert!(
      TIP_KEY_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.key_line),
      "要点关键行「{}」未在 labels.rs 登记",
      meta.key_line
    );
    for chip in meta.chips {
      assert!(
        TIP_CHIP_ENTRIES.iter().any(|(name, _)| name == chip),
        "要点摘词「{chip}」未在 labels.rs 登记"
      );
    }
  }
  for item in PORTABLE_PACK {
    assert!(
      PACK_ENTRIES.iter().any(|(name, _)| *name == item.name),
      "装包物件「{}」未在 labels.rs 登记",
      item.name
    );
  }
  for row in PORTABLE_LOOKUP_FIELDS {
    assert!(
      FIELD_LABEL_ENTRIES
        .iter()
        .any(|(name, _)| *name == row.label),
      "字段表标签「{}」未在 labels.rs 登记",
      row.label
    );
    assert!(
      FIELD_SHOWN_ENTRIES
        .iter()
        .any(|(name, _)| *name == row.shown),
      "字段表显示位置「{}」未在 labels.rs 登记",
      row.shown
    );
  }
}

/// 未登记的 core 取值不落到第一项词条：键返回 `None`，文案回退 core 原文。
#[test]
fn unknown_core_values_do_not_fall_back_to_the_first_entry() {
  assert_eq!(program_field_key("未登记场地"), None);
  assert_eq!(program_play_key("未登记玩法"), None);
  assert_eq!(program_key_key("未登记关键行"), None);
  assert_eq!(tip_short_key("未登记短名"), None);
  assert_eq!(tip_when_key("未登记场合"), None);
  assert_eq!(tip_at_key("未登记场合"), None);
  assert_eq!(tip_key_key("未登记关键行"), None);
  assert_eq!(tip_chip_key("未登记摘词"), None);
  assert_eq!(pack_key("未登记物件"), None);
  assert_eq!(field_label_key("未登记字段"), None);
  assert_eq!(field_shown_key("未登记位置"), None);
  assert_eq!(program_field_text("未登记场地"), "未登记场地");
  assert_ne!(program_field_text("未登记场地"), program_field_text("山峰"));
  assert_eq!(tip_chip_text("未登记摘词"), "未登记摘词");
  assert_eq!(field_label_text("未登记字段"), "未登记字段");
  assert_eq!(field_shown_text("未登记位置"), "未登记位置");
  assert_eq!(mode_name_text("未登记模式"), "未登记模式");
}

/// 计数与读数由 core 集合长度派生，不写死在本页。
#[test]
fn counts_are_derived() {
  assert_eq!(
    program_count_text(),
    tp("knowledge.por-count-programs", 3, &["3"])
  );
  assert_eq!(tip_count_text(), tp("knowledge.cw-tip-count", 4, &["4"]));
  assert_eq!(
    mode_count_text(),
    tp("knowledge.por-count-modes", 2, &["2"])
  );
  assert_eq!(
    segment_count_text(),
    tp("knowledge.por-count-segments", 13, &["13"])
  );
  assert_eq!(readout_programs_sub(), "SOTA / POTA / WWFF");
  assert_eq!(readout_strings_sub(), "3 × 3 + 4");
  assert_eq!(programs_meta_text(), "3 项 · A1–A3");
  assert_eq!(lookup_meta_text(), "2 种编号 · 需后端");
  assert_eq!(tips_meta_text(), "4 条要点 · B1–B4");
  assert_eq!(map_range_text(), "A1–A3 · L");
  assert_eq!(pack_range_text(), "B1 + B4");
  assert_eq!(
    lookup_foot_text(),
    tf(
      "knowledge.por-lookup-foot",
      &[
        &tf("knowledge.rg-index-fields", &["7"]),
        &tf("knowledge.rg-index-fields", &["6"]),
      ]
    )
  );
  assert_eq!(PORTABLE_PROGRAMS.len(), PORTABLE_PROGRAM_META.len());
  assert_eq!(PORTABLE_PINS.len(), 4);
  assert_eq!(PORTABLE_PACK.len(), 6);
}
