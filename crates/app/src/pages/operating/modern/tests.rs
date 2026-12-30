//! 这里只核对词条与显示结果；元数据长度、标记与段数由 core 的测试覆盖。

use ham_web_core::operating::{
  OP_GROUND_META, OP_REPEATER_META, OP_RUN_META, op_item_count, op_segment_count,
};

use super::labels::*;
use crate::i18n::t;

/// 页面用到的三语词条都能解析。
const PAGE_KEYS: &[&str] = &[
  "knowledge.op-kicker",
  "knowledge.op-title-en",
  "knowledge.op-intro",
  "knowledge.op-scope",
  "knowledge.op-count-processes",
  "knowledge.op-run-title",
  "knowledge.op-run-aria",
  "knowledge.op-run-sequence",
  "knowledge.op-run-ground",
  "knowledge.op-run-count-beats",
  "knowledge.op-run-count-log",
  "knowledge.op-run-count-qsl",
  "knowledge.op-run-quiz-count",
  "knowledge.op-seq-title",
  "knowledge.op-seq-meta",
  "knowledge.op-seq-intro",
  "knowledge.op-log-title",
  "knowledge.op-log-intro",
  "knowledge.op-log-sheet-title",
  "knowledge.op-qsl-title",
  "knowledge.op-qsl-meta",
  "knowledge.op-qsl-intro",
  "knowledge.op-qsl-kicker",
  "knowledge.op-rpt-title",
  "knowledge.op-rpt-meta",
  "knowledge.op-rpt-intro",
  "knowledge.op-duplex-aria",
  "knowledge.op-duplex-rig",
  "knowledge.op-duplex-up",
  "knowledge.op-duplex-down",
  "knowledge.op-duplex-tone",
  "knowledge.op-duplex-cap",
  "knowledge.op-rpt-short-offset",
  "knowledge.op-rpt-short-callsign",
  "knowledge.op-gnd-title",
  "knowledge.op-gnd-meta",
  "knowledge.op-gnd-intro",
  "knowledge.op-gnd-name-ground",
  "knowledge.op-gnd-name-arrester",
  "knowledge.op-gnd-name-storm",
  "knowledge.op-gnd-name-power-line",
  "knowledge.anz-scope-label",
  "knowledge.contact-procedure-log-qsl",
  "knowledge.wspr-segment-count",
  "knowledge.ai-related-count",
  "knowledge.rg-index-fields",
  "knowledge.rg-ics-sheet-count",
  "knowledge.gnu-canvas-blocks",
  "knowledge.flt-scene-repeater",
  "exam.formula-item-count",
  "radio.ctcss",
  "radio.offset",
  "shell.operating-practice",
  "shell.logbook",
  "shell.qsl-card",
];

/// 读者文案（导语、范围说明、读图注、面板口径与工序单文案）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let mut texts: Vec<String> = PAGE_KEYS.iter().map(|key| t(key)).collect();
  texts.extend([
    item_count_text(),
    segment_count_text(),
    process_count_text(),
    run_title_text(),
    run_aria_text(),
    run_count_text(0),
    run_count_text(1),
    run_count_text(2),
    run_count_text(3),
    run_quiz_text(),
    run_related_text(),
    seq_meta_text(),
    log_meta_text(),
    log_sheet_count_text(),
    qsl_meta_text(),
    qsl_block_count_text(),
    rpt_meta_text(),
    gnd_meta_text(),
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

/// 页面用到的词条与复用词条都能解析，且没有把语义 key 当文案显示。
#[test]
fn every_page_label_resolves() {
  for key in PAGE_KEYS {
    let text = t(key);
    assert!(!text.is_empty() && text != *key, "缺少词条：{key}");
  }
  for key in RUN_NAME_KEYS {
    let text = t(key);
    assert!(!text.is_empty() && text != key, "缺少词条：{key}");
  }
  for key in [
    "knowledge.op-run-count-beats",
    "knowledge.op-run-count-log",
    "knowledge.op-run-count-qsl",
  ] {
    let text = t(key);
    assert!(!text.is_empty() && text != key, "缺少词条：{key}");
  }
}

/// 中文界面下：中继短标签与接地短名的取值与 core 元数据逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for meta in OP_REPEATER_META {
    assert_eq!(t(repeater_short_key(meta.short)), meta.short);
  }
  for meta in OP_GROUND_META {
    assert_eq!(t(ground_name_key(meta.name)), meta.name);
  }
}

/// 页头计数、工序单与面板口径都由源表长度派生。
#[test]
fn counts_and_meta_are_derived() {
  assert_eq!(op_item_count(), 23);
  assert_eq!(op_segment_count(), 38);
  assert!(item_count_text().contains("23"), "{}", item_count_text());
  assert!(
    segment_count_text().contains("38"),
    "{}",
    segment_count_text()
  );
  assert!(
    process_count_text().contains(&OP_RUN_META.len().to_string()),
    "{}",
    process_count_text()
  );
  assert!(run_title_text().contains("5"), "{}", run_title_text());
  assert!(run_aria_text().contains("5"), "{}", run_aria_text());
  let expected = [4usize, 7, 4, 4, 4];
  for (index, count) in expected.into_iter().enumerate() {
    let text = run_count_text(index);
    assert!(
      text.contains(&count.to_string()),
      "第 {index} 行规模缺少 {count}：{text}"
    );
  }
  assert!(run_quiz_text().contains('3'), "{}", run_quiz_text());
  assert!(run_related_text().contains('3'), "{}", run_related_text());
  assert!(seq_meta_text().contains('4'), "{}", seq_meta_text());
  assert!(log_meta_text().contains('7'), "{}", log_meta_text());
  assert!(
    log_sheet_count_text().contains('7'),
    "{}",
    log_sheet_count_text()
  );
  assert!(qsl_meta_text().contains('4'), "{}", qsl_meta_text());
  assert!(
    qsl_block_count_text().contains('4'),
    "{}",
    qsl_block_count_text()
  );
  assert!(rpt_meta_text().contains('4'), "{}", rpt_meta_text());
  assert!(gnd_meta_text().contains('4'), "{}", gnd_meta_text());
  // 越过工序单行数的索引与 `run_name_key` 同回落（第一行），不 panic。
  assert_eq!(run_count_text(OP_RUN_META.len()), run_count_text(0));
  assert_eq!(run_name_key(OP_RUN_META.len()), RUN_NAME_KEYS[0]);
}

/// 读者需要的读图 / 口径提示保留：四拍不标时长、日志按 UTC、示意不标频率、雷电是停机条件。
#[test]
fn reader_hints_are_kept() {
  assert!(t("knowledge.op-seq-intro").contains("不标时长"));
  assert!(t("knowledge.op-log-intro").contains("UTC"));
  assert!(t("knowledge.op-duplex-cap").contains("不标具体频率"));
  assert!(t("knowledge.op-duplex-aria").contains("CTCSS"));
  assert!(t("knowledge.op-gnd-intro").contains("停机条件"));
}
