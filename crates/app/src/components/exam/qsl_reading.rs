//! 信号报告的读法文案：合格线是 S9，成绩正好 / 高出 / 差几题读作多少。
//!
//! 像素风 QSL 卡（`boss_verdict.rs`）与现代风整页结算（`kit_modern::ModernExamReport`）共用这一句：
//! 「相对合格线在哪」由 core 的 `pass_margin` 判定（有单测），这里只负责挑词条与填参数。

use ham_web_core::ExamScore;
use ham_web_core::rig_panel::{PassMargin, pass_margin, s_reading};

use crate::i18n::{t, tf, tp};

/// 例：「合格线 30 / 40 = S9；本次差 3 题，读作 S8。」
///
/// `units` 是调用点已算好的 S 表读数（`exam_s_units`）：boss_verdict 的信号表与结算页的
/// 表盘各算一份，这里不再重算，避免同一公式在渲染树里跑两遍。
pub fn qsl_reading_line(score: ExamScore, pass_line: usize, units: Option<u8>) -> String {
  let reading = units.map_or_else(|| t("common.no-signal"), s_reading);
  let (line, total) = (pass_line.to_string(), score.total.to_string());
  match pass_margin(score.correct, pass_line) {
    PassMargin::At => tf("exam.qsl-reading-at", &[&line, &total, &reading]),
    PassMargin::Above(n) => tp(
      "exam.qsl-reading-above",
      n,
      &[&line, &total, &n.to_string(), &reading],
    ),
    PassMargin::Below(n) => tp(
      "exam.qsl-reading-below",
      n,
      &[&line, &total, &n.to_string(), &reading],
    ),
  }
}
