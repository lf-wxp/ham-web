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
  /// 当前会话按一级分类的作答统计（`key → (作答数, 答对数)`，仪器面板频谱用）。
  pub(super) session_cat: RwSignal<HashMap<String, (u32, u32)>>,
  /// 显式提交模式（现代风）：选择不算作答，只有点过「提交答案」的题才计入错题本 / 统计 / 进度。
  /// 像素风为 `false`：单选选完即判、多选点卡内「检查答案」，沿用「离开时计入」的老语义。
  pub(super) require_submit: bool,
  /// 已提交的题 key（仅 `require_submit` 时有意义）。判分态按题绑定：翻回已提交的题仍是判分态，
  /// 改选即移出（回到未提交）—— 不靠 Effect 清标志，切题时不会闪一帧上一题的判分态。
  pub(super) submitted: RwSignal<HashSet<String>>,
}

impl PracticeStore {
  pub(super) fn new(require_submit: bool) -> Self {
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
      session_cat: RwSignal::new(HashMap::new()),
      require_submit,
      submitted: RwSignal::new(HashSet::new()),
    }
  }

  /// 写入当前题的作答。显式提交模式下，改选（含键盘数字键）会把这道题移出「已提交」。
  pub(super) fn set_answer(self, ans: Vec<String>) {
    let Some(key) = self.current_key() else {
      return;
    };
    if self.require_submit {
      self.submitted.update(|s| {
        s.remove(&key);
      });
    }
    self.answers.update(|a| {
      a.insert(key, ans);
    });
  }

  /// 提交当前题（没选任何项时不动）。
  pub(super) fn submit_current(self) {
    let Some(key) = self.current_key() else {
      return;
    };
    if self
      .answers
      .with_untracked(|a| a.get(&key).is_some_and(|v| !v.is_empty()))
    {
      self.submitted.update(|s| {
        s.insert(key);
      });
    }
  }

  /// 当前题是否处于「已提交」判分态。
  pub(super) fn current_submitted(self) -> bool {
    self
      .current_key()
      .is_some_and(|k| self.submitted.with(|s| s.contains(&k)))
  }

  /// 「已作答」题数：显式提交模式只数已提交的，否则数所有非空作答。进度条与底栏统计共用这一口径。
  pub(super) fn answered_count(self) -> usize {
    self.answers.with(|a| {
      self.submitted.with(|sub| {
        a.iter()
          .filter(|(k, v)| !v.is_empty() && (!self.require_submit || sub.contains(*k)))
          .count()
      })
    })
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
    // 显式提交模式：没点「提交答案」就离开的题不算作答（不进错题本 / 统计 / 连对）。
    if self.require_submit
      && !self
        .submitted
        .try_with_untracked(|s| s.contains(&key))
        .unwrap_or(false)
    {
      return;
    }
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
      // 按一级分类累计会话统计：频谱柱要回答「这一场哪类答得怎么样」。
      if let Some(top) = q
        .codes
        .p
        .as_deref()
        .and_then(ham_web_core::categories::top_of)
      {
        self.session_cat.update(|m| {
          let e = m.entry(top.key.to_owned()).or_insert((0, 0));
          e.0 += 1;
          if correct {
            e.1 += 1;
          }
        });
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
    self.session_cat.set(HashMap::new());
    self.submitted.set(HashSet::new());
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
    self.session_cat.set(HashMap::new());
    self.submitted.set(HashSet::new());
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
    let target = i.min(self.len().saturating_sub(1));
    // 跳到当前题等于没动：旋钮 / 滚轮在首尾题、拖拽中会反复给出同一个目标，
    // 不拦的话每次都会重置本题计时，答题耗时统计偏小。
    if target == self.index.get_untracked() {
      return;
    }
    self.commit_current();
    self.index.set(target);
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
