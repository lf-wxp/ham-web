//! 今日任务文案：把 [`TodayTask`] 落到词条，供像素计划卡与现代风任务行共用。

use ham_web_core::study_plan::{TodayTask, TodayTaskKind};

use crate::i18n::{t, tf, tp};

/// 复习行详情的两种口径：共享卡用通用句，备考日历写明计划题库。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum ReviewDetail {
  /// `common.review-mistakes-due-by`
  Shared,
  /// `learning.review-mistakes-class`（带类别）
  ClassScoped,
}

/// 一行任务的已翻译文案与链接。
#[derive(Debug, Clone)]
pub(crate) struct TaskCopy {
  pub title: String,
  pub detail: String,
  pub action: String,
  pub href: String,
  pub done: bool,
}

/// 按任务种类选词条；`review_detail` 只影响复习行说明。
#[must_use]
pub(crate) fn task_copy(task: TodayTask, review_detail: ReviewDetail) -> TaskCopy {
  let bank = task.bank.to_string();
  let (title, detail, action) = match task.kind {
    TodayTaskKind::NewQuestions {
      done,
      target,
      unseen,
    } => (
      tp(
        "common.do-new-questions",
        target as u32,
        &[&done.to_string(), &target.to_string()],
      ),
      tp(
        "common.questions-left-unseen-in",
        unseen,
        &[&bank, &unseen.to_string()],
      ),
      t("common.go"),
    ),
    TodayTaskKind::ReviewMistakes { count } => (
      if count == 0 {
        t("common.all-mistakes-reviewed")
      } else {
        tp("common.review-mistakes", count, &[&count.to_string()])
      },
      match review_detail {
        ReviewDetail::Shared => t("common.review-mistakes-due-by"),
        ReviewDetail::ClassScoped => tf("learning.review-mistakes-class", &[&bank]),
      },
      t("common.review"),
    ),
    TodayTaskKind::MockExam { .. } => (
      tf("common.one-class-mock-exam", &[&bank]),
      t("common.one-mock-exam-a"),
      t("common.take-one"),
    ),
    TodayTaskKind::CheatSheet => (
      t("common.must-know-exam-points"),
      t("common.rules-formulas-and-high"),
      t("common.remove-background"),
    ),
  };
  TaskCopy {
    title,
    detail,
    action,
    href: task.href(),
    done: task.done,
  }
}
