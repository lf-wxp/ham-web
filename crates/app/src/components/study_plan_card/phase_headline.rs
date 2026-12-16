//! 今日任务上方的阶段句：首页计划卡与备考日历共用同一套词条。

use ham_web_core::Bank;
use ham_web_core::study_plan::{DailyGoal, Phase};

use crate::i18n::{t, tp};

/// 按阶段生成标题句（距考试 N 天 / 冲刺 / 考试当天 / 已过）。
#[must_use]
pub(crate) fn phase_headline(goal: &DailyGoal, bank: Bank) -> String {
  let b = bank.to_string();
  match goal.phase {
    Phase::Over => t("common.the-exam-date-has"),
    Phase::ExamDay => t("common.exam-today-good-luck"),
    Phase::Sprint => tp(
      "common.days-until-the-class-sprint",
      goal.days_left,
      &[&b, &goal.days_left.to_string()],
    ),
    Phase::Learn => tp(
      "common.days-until-the-class",
      goal.days_left,
      &[&b, &goal.days_left.to_string()],
    ),
  }
}
