//! 现代风 `/awards` 的文案与派生单测：词条齐全、无设计期说明、计数与摘词由 core 派生。
//!
//! 这里只核对词条与显示结果；分组、计数与元数据对齐由 core 的测试覆盖。

use ham_web_core::awards::{AWARD_META, is_numeric};

use super::labels::*;
use crate::i18n::{t, tf};

/// 读者文案（页头、读数、奖状墙、计数索引与面板脚注）用到的词条。
const PAGE_KEYS: &[&str] = &[
  "knowledge.aw-kicker",
  "knowledge.fl-readpath-aria",
  "knowledge.fl-readout-aria",
  "knowledge.anz-scope-label",
  "log.col-award",
  "knowledge.el-origin-label",
  "knowledge.bn-readout-segments",
  "knowledge.wspr-segment-count",
  "log.dxcc-entities",
  "contest.cq-zone",
  "radio.continent",
  "shell.callsign-prefixes",
  "rpg.dex-unit",
  "tools.table-count",
  "knowledge.aw-title-en",
  "knowledge.aw-sub",
  "knowledge.aw-count-awards",
  "knowledge.aw-count-issuers",
  "knowledge.aw-count-objects",
  "knowledge.aw-count-numeric",
  "knowledge.aw-count-quota",
  "knowledge.aw-intro",
  "knowledge.aw-readpath-label",
  "knowledge.aw-readpath-1",
  "knowledge.aw-readpath-2",
  "knowledge.aw-readpath-3",
  "knowledge.aw-scope",
  "knowledge.aw-specimen-head",
  "knowledge.aw-specimen-aria",
  "knowledge.aw-specimen-chip",
  "knowledge.aw-specimen-schematic",
  "knowledge.aw-issuer-line",
  "knowledge.aw-readout-unit-awards",
  "knowledge.aw-readout-unit-issuers",
  "knowledge.aw-readout-unit-objects",
  "knowledge.aw-readout-label-issuers",
  "knowledge.aw-readout-label-objects",
  "knowledge.aw-readout-objects-note",
  "knowledge.aw-readout-segments-note",
  "knowledge.aw-wall-title",
  "knowledge.aw-wall-intro",
  "knowledge.aw-wall-foot",
  "knowledge.aw-card-no",
  "knowledge.aw-count-label",
  "knowledge.aw-object-was",
  "knowledge.aw-object-iota",
  "knowledge.aw-object-vucc",
  "knowledge.aw-note-split",
  "knowledge.aw-note-numeric",
  "knowledge.aw-note-quota",
  "knowledge.aw-value-quota",
  "knowledge.aw-unit-plus",
  "knowledge.aw-threshold-aria",
  "knowledge.aw-threshold-aria-note",
  "knowledge.aw-threshold-aria-nounit",
  "knowledge.aw-threshold-quota-aria",
  "knowledge.aw-placard-kicker",
  "knowledge.aw-placard-title",
  "knowledge.aw-placard-aria",
  "knowledge.aw-placard-note",
  "knowledge.aw-index-title",
  "knowledge.aw-index-intro",
  "knowledge.aw-index-foot",
];

/// 读者文案不得残留设计期说明片段。
const DESIGN_PHRASES: &[&str] = &[
  "逐字照录",
  "原文照录",
  "呈现派生",
  "取自 core",
  "crates/",
  "STATIC",
  "SIG ·",
  "LOCAL ·",
  "数据契约",
  "版式状态",
  "族级参考",
  "路由外壳",
  "页尾",
  "设计板",
  "TOPIC_TOPS",
  "RELATED",
  "不写 URL",
  "不请求后端",
  "静态数据",
  "静态页",
  "原文顺序",
];

#[test]
fn page_keys_exist_and_have_no_design_notes() {
  for key in PAGE_KEYS {
    let text = t(key);
    assert_ne!(text, *key, "缺少中文词条：{key}");
    assert!(!text.trim().is_empty(), "词条为空：{key}");
    for phrase in DESIGN_PHRASES {
      assert!(
        !text.contains(phrase),
        "词条 {key} 残留设计期说明「{phrase}」：{text}"
      );
    }
  }
}

#[test]
fn counts_and_readings_follow_the_source_rows() {
  assert_eq!(award_count_text(), "7 张奖状");
  assert_eq!(issuer_count_text(), "4 家机构");
  assert_eq!(object_count_text(), "7 类对象");
  assert_eq!(segment_count_text(), "28 段文字");
  assert_eq!(wall_meta_text(), "7 张奖状 · 4 家机构");
  assert_eq!(
    index_meta_text(),
    "7 类对象 · 5 张写明数字 · 2 张按机构规定"
  );
  assert_eq!(awards_range_text(), "DXCC → WPX");
  assert_eq!(issuers_note_text(), "ARRL / CQ / IARU / RSGB");
  assert_eq!(segments_note_text(), "7 × 4 字段");
  assert_eq!(scope_text(), t("knowledge.aw-scope").replace("{}", "7"));
  assert!(index_intro_text().starts_with("7 张奖状"));
  for text in [
    award_count_text(),
    issuer_count_text(),
    object_count_text(),
    segment_count_text(),
    wall_meta_text(),
    index_meta_text(),
    awards_range_text(),
    issuers_note_text(),
    segments_note_text(),
    scope_text(),
    index_intro_text(),
  ] {
    assert!(!text.contains("{}"), "文案里残留占位符：{text}");
  }
}

#[test]
fn object_note_value_and_unit_keys_match_core_meta() {
  for meta in &AWARD_META {
    assert!(
      OBJECT_KEYS.iter().any(|&(name, _)| name == meta.object),
      "未知对象：{}",
      meta.object
    );
    assert_eq!(
      t(object_key(meta.object).expect("对象已登记词条")),
      meta.object
    );
    assert!(
      NOTE_KEYS.iter().any(|&(name, _)| name == meta.note),
      "未知口径：{}",
      meta.note
    );
    assert_eq!(
      t(note_key(meta.note).expect("口径已登记词条")),
      meta.note,
      "口径词条应与 core 摘词逐字一致"
    );
    if is_numeric(meta) {
      assert_eq!(value_text(meta), meta.value);
    } else {
      assert_eq!(t("knowledge.aw-value-quota"), meta.value);
    }
    match meta.unit {
      "个以上" => assert_eq!(unit_text(meta), meta.unit),
      "个" => assert_eq!(unit_text(meta), meta.unit),
      "数量" => assert_eq!(unit_text(meta), meta.unit),
      "" => assert_eq!(unit_text(meta), ""),
      other => panic!("未登记量词：{other}"),
    }
  }
  assert_eq!(
    threshold_aria_text(&AWARD_META[0]),
    "门槛：100 个以上 DXCC 实体，按波段 / 模式细分"
  );
  assert_eq!(threshold_aria_text(&AWARD_META[1]), "门槛：40 个 CQ 分区");
  assert_eq!(threshold_aria_text(&AWARD_META[2]), "门槛：50 个美国州");
  assert_eq!(threshold_aria_text(&AWARD_META[3]), "门槛：6 大洲");
  assert_eq!(
    threshold_aria_text(&AWARD_META[4]),
    "门槛：规定数量的海岛组，按机构规定"
  );
  assert_eq!(
    threshold_aria_text(&AWARD_META[5]),
    "门槛：100 个网格定位方块"
  );
  assert_eq!(
    threshold_aria_text(&AWARD_META[6]),
    "门槛：规定数量的呼号前缀，按机构规定"
  );
}

#[test]
fn specimen_chip_derives_number_and_unit_from_first_meta() {
  let meta = &AWARD_META[0];
  let chip = tf(
    "knowledge.aw-specimen-chip",
    &[&value_text(meta), &unit_text(meta)],
  );
  assert_eq!(chip, "100 个以上实体");
  assert_eq!(chip, format!("{} {}实体", meta.value, unit_text(meta)));
}

#[test]
fn unknown_object_and_note_fall_back_to_core_wording() {
  let mut meta = AWARD_META[0];
  meta.object = "新计数对象";
  meta.note = "新口径";
  assert_eq!(object_key(meta.object), None);
  assert_eq!(note_key(meta.note), None);
  assert_eq!(object_text(&meta), "新计数对象");
  assert_eq!(note_text(&meta), "新口径");
}

#[test]
fn mapping_tables_cover_every_source_row() {
  for meta in &AWARD_META {
    assert!(
      OBJECT_KEYS.iter().any(|&(name, _)| name == meta.object),
      "对象未登记词条：{}",
      meta.object
    );
    assert!(
      NOTE_KEYS.iter().any(|&(name, _)| name == meta.note),
      "口径未登记词条：{}",
      meta.note
    );
  }
  for key in PAGE_KEYS {
    let text = t(key);
    assert!(
      !text.contains("knowledge."),
      "词条 {key} 未命中词典：{text}"
    );
  }
}
