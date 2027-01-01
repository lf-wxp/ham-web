//! 这里只核对词条与显示结果；元数据长度、标记与编号由 core 的测试覆盖。

use ham_web_core::qsl_card::{QSL_PASS_META, QSL_ZONE_META};

use super::labels::*;
use crate::i18n::t;

/// 页面用到的三语词条都能解析（含复用的既有词条）。
const PAGE_KEYS: &[&str] = &[
  "shell.qsl-card-design-reference",
  "log.essential-information-design-advice",
  "knowledge.qslc-kicker",
  "knowledge.qslc-scope",
  "knowledge.qslc-jump",
  "knowledge.qslc-index-label",
  "knowledge.qslc-index-aria",
  "knowledge.qslc-index-card",
  "knowledge.qslc-index-passes",
  "knowledge.qslc-card-title",
  "knowledge.qslc-card-meta",
  "knowledge.qslc-card-aria",
  "knowledge.qslc-caption",
  "knowledge.qslc-required-title",
  "knowledge.qslc-required-foot",
  "knowledge.qslc-passes-title",
  "knowledge.qslc-passes-meta",
  "knowledge.qslc-passes-note",
  "knowledge.qslc-passes-foot",
  "knowledge.qslc-count-required",
  "knowledge.qslc-count-tips",
  "knowledge.qslc-count-total",
  "knowledge.qslc-zone-count",
  "knowledge.qslc-field-sign",
  "knowledge.qslc-pass-read",
  "knowledge.qslc-pass-art",
  "knowledge.qslc-pass-fill",
  "knowledge.qslc-pass-print",
  "common.essential-information",
  "learning.exam-schedule-count-checks",
  "exam.formula-item-count",
  "log.home",
  "morse.their-call",
  "log.date",
  "log.time",
  "contest.freq",
  "log.mode",
  "exam.signal-report",
  "radio.name",
  "radio.qth",
  "log.rig",
];

/// 读者文案（范围说明、图注与面板口径）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let mut texts: Vec<String> = PAGE_KEYS.iter().map(|key| t(key)).collect();
  texts.extend([
    required_count_text(),
    tip_count_text(),
    total_count_text(),
    zone_count_text(),
    required_item_count_text(),
    tip_item_count_text(),
    passes_meta_text(),
    scope_text(),
    caption_text(),
    stamp_pair_text(),
    pass_sequence_text(),
  ]);
  for text in texts {
    assert!(
      !text.trim().is_empty() && !text.contains("knowledge.") && !text.contains("shell."),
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
      "版式矩阵",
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
      "译键",
    ] {
      assert!(
        !text.contains(forbidden),
        "含设计期说明「{forbidden}」：{text}"
      );
    }
  }
}

/// 页面用到的词条都能解析，且没有把语义 key 当文案显示。
#[test]
fn every_page_label_resolves() {
  for key in PAGE_KEYS {
    let text = t(key);
    assert!(!text.is_empty() && text != *key, "缺少词条：{key}");
  }
}

/// 中文界面下：卡面填写位摘词与设计关单字标签与 core 元数据逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for meta in QSL_ZONE_META {
    for field in meta.fields {
      assert_eq!(field_text(field), *field);
    }
  }
  for meta in QSL_PASS_META {
    assert_eq!(pass_label_text(meta.label), meta.label);
  }
  // 未知值原样回落。
  assert_eq!(field_text("未知词"), "未知词");
  assert_eq!(pass_label_text("未"), "未");
}

/// 映射表覆盖 core 的每一条摘词 / 单字标签，且键都登记在页面词条表里。
#[test]
fn mapping_tables_cover_core_fields_and_labels() {
  let core_fields: Vec<&str> = QSL_ZONE_META
    .iter()
    .flat_map(|zone| zone.fields.iter().copied())
    .collect();
  let mapped_fields: Vec<&str> = FIELD_ENTRIES.iter().map(|&(name, _)| name).collect();
  assert_eq!(mapped_fields, core_fields);
  let core_labels: Vec<&str> = QSL_PASS_META.iter().map(|pass| pass.label).collect();
  let mapped_labels: Vec<&str> = PASS_LABEL_ENTRIES.iter().map(|&(name, _)| name).collect();
  assert_eq!(mapped_labels, core_labels);
  for &(_, key) in FIELD_ENTRIES.iter().chain(PASS_LABEL_ENTRIES.iter()) {
    assert!(PAGE_KEYS.contains(&key), "映射词条未登记：{key}");
  }
}

/// 计数、口径、读法与图注都由 core 长度 / 编号派生，中文界面下逐字对上设计口径。
#[test]
fn derived_texts_match_the_chinese_copy() {
  assert_eq!(required_count_text(), "4 必备");
  assert_eq!(tip_count_text(), "4 建议");
  assert_eq!(total_count_text(), "8 项校样");
  assert_eq!(zone_count_text(), "4 个区");
  assert_eq!(required_item_count_text(), "4 项");
  assert_eq!(tip_item_count_text(), "4 条");
  assert_eq!(passes_meta_text(), "05–08 · 4 条建议");
  assert_eq!(scope_text(), "读法：01–04 看卡面四区，05–08 过四道设计关。");
  assert_eq!(
    caption_text(),
    "卡面示意 · 四区对应 01–04；背面另留填写 / 邮票 / 回邮位（见 07）。"
  );
  assert_eq!(stamp_pair_text(), "04 + 04");
  assert_eq!(pass_sequence_text(), "READ → ART → FILL → PRINT");
}
