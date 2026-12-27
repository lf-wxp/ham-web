//! 页面文案：计数、面板口径、词条键与图例；编号、缩写与图形标签不翻译。
//!
//! 计数全部由 `ham_web_core::antenna_tuning` 的数组长度与派生函数、`topic_quiz::TOPIC_QUIZ_SIZE`
//! 给出；原文经 `kt_tracked` 挂知识库词典。

use ham_web_core::antenna_tuning::{
  TUNING_STEPS, TUNING_TIP_META, TUNING_TIPS, strip_step_ordinal, tuning_record_count,
};
use ham_web_core::topic_quiz::TOPIC_QUIZ_SIZE;

use crate::data::kt_tracked;
use crate::i18n::{t, tf, tp};

/// 扫频示意三项图例：词条键 + 色相。
pub(super) const SWEEP_LEGEND: [(&str, &str); 3] = [
  ("knowledge.at-sweep-legend-curve", "blue"),
  ("knowledge.at-sweep-legend-resonance", "green"),
  ("knowledge.at-sweep-legend-swr", "gold"),
];

/// 页头计数：`4 步`（复用 `knowledge.dcm-step-count`）。
pub(super) fn step_count_text() -> String {
  let count = TUNING_STEPS.len();
  tp("knowledge.dcm-step-count", count, &[&count.to_string()])
}

/// 页头计数：`4 条要点`（复用 `knowledge.cw-tip-count`）。
pub(super) fn tip_count_text() -> String {
  let count = TUNING_TIPS.len();
  tp("knowledge.cw-tip-count", count, &[&count.to_string()])
}

/// 页头计数：`12 段文字`（复用 `knowledge.wspr-segment-count`）。
pub(super) fn record_count_text() -> String {
  let count = tuning_record_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 页头计数：`自测 3 题`（题数取 `TOPIC_QUIZ_SIZE`）。
pub(super) fn quiz_count_text() -> String {
  let count = quiz_count();
  tp("knowledge.at-quiz-count", count, &[&count.to_string()])
}

/// 页头导语：四步闭环与四条测量条件。
pub(super) fn intro_text() -> String {
  t("knowledge.at-intro")
}

/// 步骤词名（去掉序号）：`初测` / `Initial measurement`。
pub(super) fn step_name_text(index: usize) -> String {
  let localized = kt_tracked(TUNING_STEPS[index].0);
  strip_step_ordinal(&localized).to_owned()
}

/// 读数带第 1 格小注：`初测 / 判断 / 修剪 / 验证`（步骤词名随界面语言）。
pub(super) fn readout_steps_sub_text() -> String {
  (0..TUNING_STEPS.len())
    .map(step_name_text)
    .collect::<Vec<_>>()
    .join(" / ")
}

/// 读数带第 2 格小注：`留余量 / 原位测 / 测天线端 / 边测边记`。
pub(super) fn readout_tips_sub_text() -> String {
  TUNING_TIP_META
    .iter()
    .map(|meta| tip_name_text(meta.key))
    .collect::<Vec<_>>()
    .join(" / ")
}

/// 读数带第 3 格小注：`4 步 + 4 条 · 全部列出`（复用 `knowledge.ai-readout-records-sub`）。
pub(super) fn readout_records_sub_text() -> String {
  let steps = TUNING_STEPS.len();
  let tips = TUNING_TIPS.len();
  tf(
    "knowledge.ai-readout-records-sub",
    &[
      &tp("knowledge.dcm-step-count", steps, &[&steps.to_string()]),
      &tp("exam.formula-item-count", tips, &[&tips.to_string()]),
    ],
  )
}

/// 读数带第 4 格小注：从「天线」题库抽题、无题时不出现。
pub(super) fn readout_quiz_sub_text() -> String {
  t("knowledge.at-readout-quiz-sub")
}

/// 步骤动作短句的词条键。未登记的步骤返回 `None`。
pub(super) fn step_short_key(key: &str) -> Option<&'static str> {
  match key {
    "sweep" => Some("knowledge.at-step-sweep-short"),
    "judge" => Some("knowledge.at-step-judge-short"),
    "trim" => Some("knowledge.at-step-trim-short"),
    "verify" => Some("knowledge.at-step-verify-short"),
    _ => None,
  }
}

/// 步骤动作短句文案：已登记的步骤走三语词条，否则为空串。
pub(super) fn step_short_text(key: &str) -> String {
  step_short_key(key).map(t).unwrap_or_default()
}

/// 步骤读法提示的词条键。未登记的步骤返回 `None`。
pub(super) fn step_read_key(key: &str) -> Option<&'static str> {
  match key {
    "sweep" => Some("knowledge.at-step-sweep-read"),
    "judge" => Some("knowledge.at-step-judge-read"),
    "trim" => Some("knowledge.at-step-trim-read"),
    "verify" => Some("knowledge.at-step-verify-read"),
    _ => None,
  }
}

/// 步骤读法提示文案：已登记的步骤走三语词条，否则为空串。
pub(super) fn step_read_text(key: &str) -> String {
  step_read_key(key).map(t).unwrap_or_default()
}

/// 步骤小图里的文字词条键，按步骤具名给出；`SWR 2.0` / `SWR 1.5` 是固定符号。
pub(super) enum StepFigKeys {
  Sweep {
    find_min: &'static str,
    sweep: &'static str,
  },
  Judge {
    resonance: &'static str,
    low: &'static str,
    long: &'static str,
    high: &'static str,
    short: &'static str,
  },
  Trim {
    margin: &'static str,
    small: &'static str,
    resweep: &'static str,
  },
  Verify {
    bandwidth: &'static str,
  },
}

/// 步骤键对应的小图文字键；未登记的步骤返回 `None`（小图不画文字，不会越界取键）。
pub(super) fn step_fig_keys(key: &str) -> Option<StepFigKeys> {
  match key {
    "sweep" => Some(StepFigKeys::Sweep {
      find_min: "knowledge.at-fig-find-min",
      sweep: "tools.nec-jump-sweep",
    }),
    "judge" => Some(StepFigKeys::Judge {
      resonance: "knowledge.at-fig-resonance",
      low: "knowledge.at-dir-low",
      long: "knowledge.at-dir-long",
      high: "knowledge.at-dir-high",
      short: "knowledge.at-dir-short",
    }),
    "trim" => Some(StepFigKeys::Trim {
      margin: "knowledge.at-tip-margin-name",
      small: "knowledge.at-fig-small",
      resweep: "knowledge.at-fig-resweep",
    }),
    "verify" => Some(StepFigKeys::Verify {
      bandwidth: "tools.bandwidth",
    }),
    _ => None,
  }
}

/// 要点条件名的词条键。未登记的要点返回 `None`。
pub(super) fn tip_name_key(key: &str) -> Option<&'static str> {
  match key {
    "margin" => Some("knowledge.at-tip-margin-name"),
    "inplace" => Some("knowledge.at-tip-inplace-name"),
    "at-antenna" => Some("knowledge.at-tip-antenna-name"),
    "record" => Some("knowledge.at-tip-record-name"),
    _ => None,
  }
}

/// 要点条件名文案：已登记的要点走三语词条，否则为空串。
pub(super) fn tip_name_text(key: &str) -> String {
  tip_name_key(key).map(t).unwrap_or_default()
}

/// 要点短标签的词条键（从原文摘出的短语）。未登记的要点返回 `None`。
pub(super) fn tip_short_key(key: &str) -> Option<&'static str> {
  match key {
    "margin" => Some("knowledge.at-tip-margin-short"),
    "inplace" => Some("knowledge.at-tip-inplace-short"),
    "at-antenna" => Some("knowledge.at-tip-antenna-short"),
    "record" => Some("knowledge.at-tip-record-short"),
    _ => None,
  }
}

/// 要点短标签文案：已登记的要点走三语词条，否则为空串。
pub(super) fn tip_short_text(key: &str) -> String {
  tip_short_key(key).map(t).unwrap_or_default()
}

/// 扫频图左向标注：`偏低 · 偏长`。
pub(super) fn sweep_low_text() -> String {
  format!(
    "{} · {}",
    t("knowledge.at-dir-low"),
    t("knowledge.at-dir-long")
  )
}

/// 扫频图右向标注：`偏高 · 偏短`。
pub(super) fn sweep_high_text() -> String {
  format!(
    "{} · {}",
    t("knowledge.at-dir-high"),
    t("knowledge.at-dir-short")
  )
}

/// 01 面板口径：`4 步 · 一圈闭环`。
pub(super) fn loop_meta_text() -> String {
  let steps = TUNING_STEPS.len();
  format!(
    "{} · {}",
    tp("knowledge.dcm-step-count", steps, &[&steps.to_string()]),
    t("knowledge.at-loop-closed"),
  )
}

/// 01 面板说明。
pub(super) fn loop_intro_text() -> String {
  t("knowledge.at-loop-intro")
}

/// 闭环条的无障碍名：`调试闭环的四步`。
pub(super) fn loop_aria_text() -> String {
  t("knowledge.at-loop-aria")
}

/// 回路说明：修剪 / 加长之后回到 01 复扫。
pub(super) fn loop_return_text() -> String {
  t("knowledge.at-loop-return")
}

/// 步骤列表的无障碍名：`四条调试步骤`。
pub(super) fn steps_aria_text() -> String {
  t("knowledge.at-steps-aria")
}

/// 02 面板口径：`4 条 · 测量条件`。
pub(super) fn tips_meta_text() -> String {
  let tips = TUNING_TIPS.len();
  format!(
    "{} · {}",
    tp("exam.formula-item-count", tips, &[&tips.to_string()]),
    t("knowledge.at-tips-conditions"),
  )
}

/// 02 面板说明。
pub(super) fn tips_intro_text() -> String {
  t("knowledge.at-tips-intro")
}

/// 要点列表的无障碍名：`四条调试要点`。
pub(super) fn tips_aria_text() -> String {
  t("knowledge.at-tips-aria")
}

/// 每个专题页的自测题数（与 `topic_quiz` 视图共用 `TOPIC_QUIZ_SIZE`）。
pub(super) fn quiz_count() -> usize {
  TOPIC_QUIZ_SIZE
}

/// 原文条目总数（`12`）。
pub(super) fn record_count() -> usize {
  tuning_record_count()
}
