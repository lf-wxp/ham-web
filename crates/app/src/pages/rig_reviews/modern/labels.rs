//! 页面文案映射：派生页头计数、面板口径、读数小注与无障碍名。
//!
//! 计数全部由 `ham_web_core::rig_reviews::review_counts()` 派生；评测原文、条件、主观、
//! 人群、结论与名词经 `kt_tracked` 走知识库词典。

use ham_web_core::gear_rx;
use ham_web_core::rig_reviews::review_counts;

use crate::i18n::{t, tf, tp};

/// 页头计数 1：`5 篇`。
pub(super) fn review_count_text() -> String {
  let count = review_counts().reviews;
  tp("knowledge.rvw-count-reviews", count, &[&count.to_string()])
}

/// 页头计数 2：`4 台有实测`。
pub(super) fn measured_count_text() -> String {
  let count = review_counts().measured;
  tp("knowledge.rvw-count-measured", count, &[&count.to_string()])
}

/// 页头计数 3：`1 台未收录`。
pub(super) fn unmeasured_count_text() -> String {
  let count = review_counts().unmeasured;
  tp(
    "knowledge.rvw-count-unmeasured",
    count,
    &[&count.to_string()],
  )
}

/// 页头计数 4：`3 项指标`（复用 `knowledge.rcv-count-metrics`）。
pub(super) fn metric_count_text() -> String {
  let count = review_counts().metrics;
  tp("knowledge.rcv-count-metrics", count, &[&count.to_string()])
}

/// 页头范围说明（计数由 core 派生）。
pub(super) fn scope_text() -> String {
  let counts = review_counts();
  tf(
    "knowledge.rvw-scope",
    &[
      &counts.reviews.to_string(),
      &counts.measured.to_string(),
      &counts.unmeasured.to_string(),
    ],
  )
}

/// 覆盖盘无障碍名。
pub(super) fn coverage_aria_text() -> String {
  let counts = review_counts();
  tf(
    "knowledge.rvw-coverage-aria",
    &[
      &counts.reviews.to_string(),
      &counts.measured.to_string(),
      &counts.unmeasured.to_string(),
    ],
  )
}

/// 覆盖盘核对日期：`CHECKED 2026-10-08`。
pub(super) fn checked_text() -> String {
  tf("knowledge.rvw-checked", &[gear_rx::CHECKED_ON])
}

/// 档案状态药丸：`第三方实测` / `未收录`。
pub(super) fn state_text(measured: bool) -> String {
  if measured {
    t("knowledge.rvw-state-measured")
  } else {
    t("knowledge.not-listed")
  }
}

/// 覆盖槽状态：`实测`（复用 `radio.kp-kind-observed`）/ `未收录`。
pub(super) fn slot_text(measured: bool) -> String {
  if measured {
    t("radio.kp-kind-observed")
  } else {
    t("knowledge.not-listed")
  }
}

/// 读数小注 1：`4 台有实测 · 1 台未收录`。
pub(super) fn readout_reviews_sub() -> String {
  let counts = review_counts();
  tf(
    "knowledge.rvw-readout-reviews-sub",
    &[&counts.measured.to_string(), &counts.unmeasured.to_string()],
  )
}

/// 读数小注 2：`Rob Sherwood 表 · 与机型库同源`。
pub(super) fn readout_measured_sub() -> String {
  t("knowledge.rvw-readout-measured-sub")
}

/// 读数小注 3：`窄间隔 / 20 kHz / 噪声底`。
pub(super) fn readout_metrics_sub() -> String {
  t("knowledge.rvw-readout-metrics-sub")
}

/// 读数小注 4：`指标名互链到名词表`。
pub(super) fn readout_glossary_sub() -> String {
  t("knowledge.rvw-readout-glossary-sub")
}

/// 00 索引面板口径：`5 篇 · 4 实测 / 1 未收录`。
pub(super) fn index_meta_text() -> String {
  let counts = review_counts();
  tf(
    "knowledge.rvw-index-meta",
    &[
      &counts.reviews.to_string(),
      &counts.measured.to_string(),
      &counts.unmeasured.to_string(),
    ],
  )
}

/// 索引行的实测状态：`3 项有值` / `3 项未收录`。
pub(super) fn index_state_text(measured: bool) -> String {
  let metrics = review_counts().metrics.to_string();
  if measured {
    tf("knowledge.rvw-index-state-measured", &[&metrics])
  } else {
    tf("knowledge.rvw-index-state-unmeasured", &[&metrics])
  }
}

/// 索引「定位」按钮读屏名。
pub(super) fn jump_dossier_aria(brand: &str, model: &str) -> String {
  tf("knowledge.rvw-jump-dossier-aria", &[brand, model])
}

/// 指标名按钮读屏名。
pub(super) fn jump_gloss_aria(name: &str) -> String {
  tf("knowledge.rvw-jump-gloss-aria", &[name])
}

/// 01 档案带 meta：`5 篇 · 4 台有实测 · 1 台未收录`。
pub(super) fn dossiers_meta_text() -> String {
  let counts = review_counts();
  tf(
    "knowledge.rvw-dossiers-meta",
    &[
      &counts.reviews.to_string(),
      &counts.measured.to_string(),
      &counts.unmeasured.to_string(),
    ],
  )
}

/// 来源行的原文（复用界面既有 `knowledge.rx-metrics-from`）。
pub(super) fn source_line_text() -> String {
  tf(
    "knowledge.rx-metrics-from",
    &[&format!("{}({})", gear_rx::SOURCE, gear_rx::CHECKED_ON)],
  )
}

/// 02 面板口径：`3 条 · 指标名互链到这里`。
pub(super) fn gloss_meta_text() -> String {
  let count = review_counts().glossary;
  tp("knowledge.rvw-gloss-meta", count, &[&count.to_string()])
}

/// 02 面板说明：由名词条数派生开头数量。
pub(super) fn gloss_intro_text() -> String {
  let count = review_counts().glossary;
  tp("knowledge.rvw-gloss-intro", count, &[&count.to_string()])
}
