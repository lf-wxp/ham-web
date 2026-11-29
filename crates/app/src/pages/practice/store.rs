use std::collections::{HashMap, HashSet};
use std::sync::Arc;

use ham_web_core::Bank;
use ham_web_core::QuestionItem;
use ham_web_core::exam::shuffle_in_place;
use ham_web_core::mistake_book::RecordOutcome;
use ham_web_core::practice::{PracticeOrder, unique_to_bank};
use leptos::prelude::*;

use crate::data::{self, AppError, Questions};
use crate::util::random;

#[derive(Clone, Copy)]
pub(super) struct PracticeStore {
  /// 原始题库（顺序）。
  pub(super) all: RwSignal<Questions>,
  /// 当前题序：`all` 的下标。
  pub(super) order_idx: RwSignal<Vec<usize>>,
  pub(super) index: RwSignal<usize>,
  pub(super) answers: RwSignal<HashMap<String, Vec<String>>>,
  pub(super) order: RwSignal<PracticeOrder>,
  pub(super) show_answer: RwSignal<bool>,
  pub(super) show_explanation: RwSignal<bool>,
  pub(super) loading: RwSignal<bool>,
  /// 本轮已计入错题本 / 统计的作答 key。
  pub(super) recorded: StoredValue<HashSet<String>>,
  /// 本轮点过「显示正确答案」的题 key。
  ///
  /// 这类题看着答案作答，**答对**不计入错题本 / 掌握度 / 连对（见 `commit_current`）；
  /// 答错仍照记。进度（已作答数）照常计。
  pub(super) peeked: StoredValue<HashSet<String>>,
  /// 当前会话连续答对题数。
  pub(super) streak: RwSignal<u32>,
  /// 当前会话最长连续答对题数。
  pub(super) best_streak: RwSignal<u32>,
  /// 当前会话已计入统计的作答数（与题卡上的「已答」不同：看过答案的答对不计）。
  pub(super) session_answered: RwSignal<u32>,
  /// 当前会话答对数。
  pub(super) session_correct: RwSignal<u32>,
}

impl PracticeStore {
  pub(super) fn new() -> Self {
    Self {
      all: RwSignal::new(Arc::new(Vec::new())),
      order_idx: RwSignal::new(Vec::new()),
      index: RwSignal::new(0),
      answers: RwSignal::new(HashMap::new()),
      order: RwSignal::new(PracticeOrder::Sequential),
      show_answer: RwSignal::new(true),
      show_explanation: RwSignal::new(true),
      loading: RwSignal::new(true),
      recorded: StoredValue::new(HashSet::new()),
      peeked: StoredValue::new(HashSet::new()),
      streak: RwSignal::new(0),
      best_streak: RwSignal::new(0),
      session_answered: RwSignal::new(0),
      session_correct: RwSignal::new(0),
    }
  }

  /// 把当前题的作答计入错题本与统计；多选题可能反复修改，所以在离开题目时才计入，每题每轮只计一次。
  pub(super) fn commit_current(self) {
    let Some(pos) = self.index.try_get_untracked() else {
      return;
    };
    let Some(q) = self
      .order_idx
      .try_with_untracked(|o| o.get(pos).copied())
      .flatten()
      .and_then(|i| self.all.try_with_untracked(|a| a.get(i).cloned()).flatten())
    else {
      return;
    };
    let key = q.answer_key(pos);
    let Some(ans) = self
      .answers
      .try_with_untracked(|a| a.get(&key).cloned())
      .flatten()
      .filter(|a| !a.is_empty())
    else {
      return;
    };
    // 看过答案再作答：**答对不计**（那不是自测结果，否则一次偷看就能把没学会的题刷成
    // 「已掌握」）；**答错照记**——偷看只会抬高成绩，看了答案还选错更说明没掌握，漏记才误导。
    if q.is_answer_correct(&ans)
      && self
        .peeked
        .try_with_value(|p| p.contains(&key))
        .unwrap_or(false)
    {
      return;
    }
    if self.recorded.try_update_value(|r| r.insert(key)) == Some(true) {
      let correct = q.is_answer_correct(&ans);
      self.session_answered.update(|n| *n += 1);
      if correct {
        self.session_correct.update(|n| *n += 1);
      }
      if let Some(outcome) = crate::study::record_answer(&q, &ans) {
        match outcome {
          RecordOutcome::Wrong => self.streak.set(0),
          _ => {
            self.streak.update(|s| *s += 1);
            self
              .best_streak
              .update(|b| *b = (*b).max(self.streak.get_untracked()));
          }
        }
      }
    }
  }

  pub(super) fn reset(self) {
    self.commit_current();
    self.recorded.set_value(HashSet::new());
    self.peeked.set_value(HashSet::new());
    self.all.set(Arc::new(Vec::new()));
    self.order_idx.set(Vec::new());
    self.index.set(0);
    self.answers.set(HashMap::new());
    self.order.set(PracticeOrder::Sequential);
    self.show_answer.set(true);
    self.show_explanation.set(true);
    self.loading.set(true);
    self.session_answered.set(0);
    self.session_correct.set(0);
  }

  pub(super) fn load(self, qs: Questions) {
    self.reset();
    self.order_idx.set((0..qs.len()).collect());
    self.all.set(qs);
    self.loading.set(false);
    crate::study::note_question_start();
  }

  pub(super) fn set_order(self, order: PracticeOrder) {
    self.commit_current();
    self.recorded.set_value(HashSet::new());
    self.peeked.set_value(HashSet::new());
    let mut idx: Vec<usize> = (0..self.all.with_untracked(|a| a.len())).collect();
    if order == PracticeOrder::Random {
      let mut rng = random;
      shuffle_in_place(&mut idx, &mut rng);
    }
    self.order.set(order);
    self.order_idx.set(idx);
    self.index.set(0);
    self.answers.set(HashMap::new());
    self.session_answered.set(0);
    self.session_correct.set(0);
    crate::study::note_question_start();
  }

  pub(super) fn len(self) -> usize {
    self.order_idx.with(Vec::len)
  }

  pub(super) fn next(self) {
    self.commit_current();
    let max = self.len().saturating_sub(1);
    self.index.update(|i| *i = (*i + 1).min(max));
    crate::study::note_question_start();
  }

  pub(super) fn prev(self) {
    self.commit_current();
    self.index.update(|i| *i = i.saturating_sub(1));
    crate::study::note_question_start();
  }

  pub(super) fn jump(self, i: usize) {
    self.commit_current();
    self.index.set(i.min(self.len().saturating_sub(1)));
    crate::study::note_question_start();
  }

  pub(super) fn question_at(self, pos: usize) -> Option<QuestionItem> {
    let idx = self.order_idx.with(|o| o.get(pos).copied())?;
    self.all.with(|a| a.get(idx).cloned())
  }

  pub(super) fn current(self) -> Option<(usize, QuestionItem)> {
    let i = self.index.get();
    self.question_at(i).map(|q| (i, q))
  }

  pub(super) fn current_key(self) -> Option<String> {
    let i = self.index.get();
    self.question_at(i).map(|q| q.answer_key(i))
  }

  /// 记下当前题点过「显示正确答案」。
  pub(super) fn mark_peeked(self) {
    if let Some(key) = self.current_key() {
      self.peeked.update_value(|p| {
        p.insert(key);
      });
    }
  }

  /// 当前题是否点过「显示正确答案」（卡片按题重建，翻回来时据此恢复展开态）。
  pub(super) fn current_peeked(self) -> bool {
    self
      .current_key()
      .is_some_and(|k| self.peeked.with_value(|p| p.contains(&k)))
  }

  /// 当前题序下的题目引用列表。
  pub(super) fn ordered<R>(self, f: impl FnOnce(&[&QuestionItem]) -> R) -> R {
    self.all.with(|all| {
      self
        .order_idx
        .with(|idx| f(&idx.iter().filter_map(|&i| all.get(i)).collect::<Vec<_>>()))
    })
  }
}

pub(super) async fn load_questions(
  version: Option<&str>,
  bank: Bank,
  unique: bool,
) -> Result<Questions, AppError> {
  if !unique {
    return data::load_bank(version, bank, true).await;
  }
  let a = data::load_bank(version, Bank::A, false).await?;
  let b = data::load_bank(version, Bank::B, false).await?;
  let c = data::load_bank(version, Bank::C, false).await?;
  Ok(Arc::new(unique_to_bank(bank, &a, &b, &c)))
}
