//! 计划题库的「未见题数」异步加载：首页计划卡与备考日历共用一份状态机。
//!
//! 三态：`Pending`（加载中）/ `Ready(n)` / `Failed`。切题库时先回到 `Pending`，
//! 避免把旧题库数字挂在新题库上；失败不再停在「加载题库中...」。

use ham_web_core::Bank;
use ham_web_core::mistake_book::StudyStats;
use leptos::prelude::*;
use leptos::task::spawn_local;

use crate::data;

/// 未见题数加载状态。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub(crate) enum UnseenState {
  #[default]
  Pending,
  Ready(usize),
  Failed,
}

/// 随 `bank` 变化异步加载未见题数，写回 `unseen`。
pub(crate) fn watch_unseen(
  bank: Memo<Bank>,
  stats: StoredValue<StudyStats>,
  unseen: RwSignal<UnseenState>,
) {
  Effect::new(move |_| {
    let b = bank.get();
    unseen.set(UnseenState::Pending);
    spawn_local(async move {
      match data::load_bank(None, b, false).await {
        Ok(qs) => {
          let covered = stats.with_value(|s| {
            s.bank(b)
              .map_or(0, |bs| bs.covered_keys(&data::bank_question_keys(&qs)))
          });
          if bank.get_untracked() == b {
            unseen.try_set(UnseenState::Ready(qs.len().saturating_sub(covered)));
          }
        }
        Err(_) => {
          if bank.get_untracked() == b {
            unseen.try_set(UnseenState::Failed);
          }
        }
      }
    });
  });
}
