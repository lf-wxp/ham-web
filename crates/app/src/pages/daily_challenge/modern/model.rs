//! 每日挑战的派生读数：逐题结论、本次得分、连击行。
//!
//! 判定口径与交卷时一致（`QuestionItem::is_answer_correct`：同一组选项 = 答对），
//! 未作答单独计一类 —— 它在计分时按答错处理，但结算面板要把它从答错里分开显示。
//! 全部从现有 `questions` + `answers` 推出，不新增存储。
//!
//! 逐题结论只在 [`Readings`] 里算一次：会话条的已答计数、答题卡、每张题卡的状态轨、
//! 结算与复盘都读这一份，不各自再比一遍答案。

use std::collections::HashMap;

use ham_web_core::QuestionItem;
use ham_web_core::daily_challenge::{current_streak, longest_streak};
use leptos::prelude::*;

use crate::i18n::{t, tp};
use crate::kit_modern::Verdict;

use super::super::DailyState;

/// 本次作答的汇总。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub(crate) struct Tally {
  pub(crate) right: usize,
  pub(crate) wrong: usize,
  pub(crate) blank: usize,
}

impl Tally {
  /// 从逐题结论汇总。
  pub(crate) fn of(verdicts: &[Verdict]) -> Self {
    let mut out = Self::default();
    for verdict in verdicts {
      match verdict {
        Verdict::Right => out.right += 1,
        Verdict::Wrong => out.wrong += 1,
        Verdict::Blank => out.blank += 1,
      }
    }
    out
  }

  pub(crate) fn total(self) -> usize {
    self.right + self.wrong + self.blank
  }

  /// 已作答的题数（答对 + 答错）。
  pub(crate) fn answered(self) -> usize {
    self.right + self.wrong
  }

  /// 正确率（四舍五入），与 `DailyResult::percent` 同一口径。
  pub(crate) fn percent(self) -> i64 {
    let total = self.total();
    if total == 0 {
      return 0;
    }
    (self.right as f64 / total as f64 * 100.0).round() as i64
  }

  /// 「今日已完成：答对 x / y（z%）」，结算与复盘共用同一句。
  pub(crate) fn done_line(self) -> String {
    let total = self.total();
    tp(
      "learning.done-today-correct",
      total as u32,
      &[
        &self.right.to_string(),
        &total.to_string(),
        &self.percent().to_string(),
      ],
    )
  }
}

/// 第 `pos` 题的结论（多选题选了一项也算已作答）。
pub(crate) fn verdict_at(
  question: &QuestionItem,
  pos: usize,
  answers: &HashMap<String, Vec<String>>,
) -> Verdict {
  match answers.get(&question.answer_key(pos)) {
    Some(selected) if !selected.is_empty() => {
      if question.is_answer_correct(selected) {
        Verdict::Right
      } else {
        Verdict::Wrong
      }
    }
    _ => Verdict::Blank,
  }
}

/// 整卷的逐题结论。
pub(crate) fn verdicts(
  questions: &[QuestionItem],
  answers: &HashMap<String, Vec<String>>,
) -> Vec<Verdict> {
  questions
    .iter()
    .enumerate()
    .map(|(pos, question)| verdict_at(question, pos, answers))
    .collect()
}

/// 页面共用的派生读数。`Memo` 只在结论真的变了才通知下游，
/// 选一个已选过的选项不会让十张题卡重算。
#[derive(Clone, Copy)]
pub(crate) struct Readings {
  pub(crate) verdicts: Memo<Vec<Verdict>>,
  pub(crate) tally: Memo<Tally>,
}

impl Readings {
  pub(crate) fn new(state: DailyState) -> Self {
    let verdicts = Memo::new(move |_| {
      state
        .questions
        .with(|qs| state.answers.with(|answers| self::verdicts(qs, answers)))
    });
    let tally = Memo::new(move |_| verdicts.with(|v| Tally::of(v)));
    Self { verdicts, tally }
  }
}

/// 「连续挑战 / 最长」两行读数（标签，数值）。
///
/// 没有任何历史时显示 `—`，不写 0 冒充数据；有历史但连续为 0 时如实显示 `0 天`（真实的断连）。
/// 「今日战绩」与结算的「今日打卡」共用这一份。
pub(crate) fn streak_rows(state: DailyState) -> Vec<(String, String)> {
  let has_history = state.results.with(|r| !r.days.is_empty());
  let current = state
    .results
    .with(|r| state.today.with_value(|day| current_streak(&r.days, day)));
  let best = state.results.with(|r| longest_streak(&r.days));
  let days = |n: usize| {
    if has_history {
      tp("common.days", n as u32, &[&n.to_string()])
    } else {
      "—".to_owned()
    }
  };
  vec![
    (t("learning.daily-current-streak"), days(current)),
    (t("learning.daily-best-streak"), days(best)),
  ]
}
