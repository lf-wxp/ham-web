//! 这里只核对词条与显示结果；派生计数与指标读数由 core 的测试覆盖。

use ham_web_core::gear_rx;
use ham_web_core::rig_reviews::{REVIEW_GLOSSARY, REVIEW_METRICS, RIG_REVIEWS, review_counts};

use super::labels::*;
use super::{dossier_id, gloss_code, gloss_id, metric_code, review_no};
use crate::i18n::t;

/// 读者文案（页头、覆盖盘、面板口径、读数小注与按钮读屏名）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let texts = [
    t("knowledge.rvw-kicker"),
    t("knowledge.rvw-title-en"),
    t("knowledge.rvw-rules-aria"),
    t("knowledge.rvw-rule-conditions"),
    t("knowledge.rvw-rule-conditions-note"),
    t("knowledge.rvw-rule-source"),
    t("knowledge.rvw-rule-source-note"),
    t("knowledge.rvw-rule-subject"),
    t("knowledge.rvw-rule-subject-note"),
    t("knowledge.rvw-readpath-index"),
    t("knowledge.rvw-readpath-dossier"),
    t("knowledge.rvw-readpath-glossary"),
    t("knowledge.rvw-gear-en"),
    t("knowledge.rvw-coverage-title"),
    t("knowledge.rvw-slots-aria"),
    t("knowledge.rvw-coverage-note"),
    t("knowledge.rvw-readout-reviews"),
    t("knowledge.rvw-readout-measured-sub"),
    t("knowledge.rvw-readout-metrics-sub"),
    t("knowledge.rvw-readout-glossary"),
    t("knowledge.rvw-readout-glossary-sub"),
    t("knowledge.rvw-index-title"),
    t("knowledge.rvw-index-intro"),
    t("knowledge.rvw-dossiers-title"),
    t("knowledge.rvw-dossiers-note"),
    t("knowledge.rvw-tag-conditions"),
    t("knowledge.rvw-tag-same-source"),
    t("knowledge.rvw-tag-no-data"),
    t("knowledge.rvw-tag-not-measured"),
    t("knowledge.rvw-state-measured"),
    t("knowledge.rvw-stamp"),
    t("knowledge.rvw-gloss-title"),
    t("knowledge.rvw-gloss-meta"),
    t("knowledge.rvw-gloss-intro"),
    t("knowledge.anz-scope-label"),
    t("knowledge.fl-readout-aria"),
    review_count_text(),
    measured_count_text(),
    unmeasured_count_text(),
    metric_count_text(),
    scope_text(),
    coverage_aria_text(),
    checked_text(),
    state_text(true),
    state_text(false),
    slot_text(true),
    slot_text(false),
    readout_reviews_sub(),
    readout_measured_sub(),
    readout_metrics_sub(),
    readout_glossary_sub(),
    index_meta_text(),
    index_state_text(true),
    index_state_text(false),
    jump_dossier_aria("Yaesu", "FT-710"),
    jump_gloss_aria("噪声底"),
    dossiers_meta_text(),
    source_line_text(),
    gloss_meta_text(),
    gloss_intro_text(),
  ];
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
      "编译期",
      "SIG ·",
      "段上页",
      "唯一串",
      "按器材 id",
      "唯一事实",
      "呈现派生",
      "数据契约",
      "不写 URL",
      "不落盘",
      "不新增数据",
      "不新增",
    ] {
      assert!(
        !text.contains(forbidden),
        "读者文案残留设计期说明「{forbidden}」：{text}"
      );
    }
  }
}

#[test]
fn derived_counts_match_the_core_tables() {
  let counts = review_counts();
  assert_eq!(counts.reviews, RIG_REVIEWS.len());
  assert_eq!(counts.metrics, REVIEW_METRICS.len());
  assert_eq!(counts.glossary, REVIEW_GLOSSARY.len());
  assert_eq!(counts.measured + counts.unmeasured, counts.reviews);
  let reviews = counts.reviews.to_string();
  let measured = counts.measured.to_string();
  assert!(scope_text().contains(&reviews));
  assert!(scope_text().contains(&measured));
  assert!(coverage_aria_text().contains(&measured));
  assert!(index_meta_text().contains(&reviews));
  assert!(dossiers_meta_text().contains(&reviews));
  assert!(index_state_text(true).contains(&counts.metrics.to_string()));
  assert!(gloss_meta_text().contains(&counts.glossary.to_string()));
}

#[test]
fn source_line_carries_source_and_check_date() {
  let line = source_line_text();
  assert!(line.contains(gear_rx::SOURCE));
  assert!(line.contains(gear_rx::CHECKED_ON));
  assert!(checked_text().contains(gear_rx::CHECKED_ON));
}

#[test]
fn codes_ids_and_numbers_are_stable() {
  assert_eq!(review_no(0), "01");
  assert_eq!(review_no(4), "05");
  assert_eq!(metric_code(0), "M-01");
  assert_eq!(metric_code(2), "M-03");
  assert_eq!(gloss_code(0), "G-01");
  assert_eq!(dossier_id("ft-710"), "rvw-ft-710");
  assert_eq!(gloss_id(2), "glossary-2");
  assert_eq!(REVIEW_GLOSSARY.len(), REVIEW_METRICS.len());
}
