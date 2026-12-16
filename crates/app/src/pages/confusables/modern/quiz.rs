//! 辨析练习状态容器：19 道判断共用一份作答记录。
//!
//! `index` 是当前题序，`history` 每格是 `Option<bool>`（`None` 未答、`Some(true)`
//! 答对、`Some(false)` 答错）—— 计数、进度轨、判定带与完成态全部从这一份数据派生，
//! 不再维护第二套 correct / wrong 计数器。状态只在内存，刷新清零。

use ham_web_core::confusables::{CONFUSABLE_QUIZ, QuizTally, quiz_tally};
use leptos::prelude::*;

use super::drill::ConfusablesDrill;
use super::result::ConfusablesResult;
use super::session::ConfusablesSession;

#[component]
pub(super) fn ConfusablesQuiz(on_review: Callback<usize>) -> impl IntoView {
  let total = CONFUSABLE_QUIZ.len();
  let index = RwSignal::new(0usize);
  let history = RwSignal::new(vec![None::<bool>; total]);
  let finished = RwSignal::new(false);
  // 本轮汇总只在容器里派生一份，判断台 / 本轮读数 / 完成态共用。
  let tallied: Memo<QuizTally> = Memo::new(move |_| history.with(|history| quiz_tally(history)));
  // 「再来一轮」递增一次：新挂载的判断台据此把焦点交给题干（首次进入不抢焦点）。
  let focus_request = RwSignal::new(0u32);

  let answer = Callback::new(move |choice: bool| {
    let current = index.get_untracked();
    let Some(item) = CONFUSABLE_QUIZ.get(current) else {
      return;
    };
    // 选项的 disabled 要等下一帧才落 DOM：这里再守一道，快速连点不会重复计分。
    if history.with_untracked(|history| history.get(current).copied().flatten().is_some()) {
      return;
    }
    history.update(|history| {
      if let Some(slot) = history.get_mut(current) {
        *slot = Some(choice == item.answer);
      }
    });
  });

  let next = Callback::new(move |()| {
    if finished.get_untracked() {
      return;
    }
    let current = index.get_untracked();
    let answered =
      history.with_untracked(|history| history.get(current).copied().flatten().is_some());
    if !answered {
      return;
    }
    if current + 1 >= total {
      finished.set(true);
    } else {
      index.set(current + 1);
    }
  });

  let restart = Callback::new(move |()| {
    history.set(vec![None; total]);
    index.set(0);
    finished.set(false);
    focus_request.update(|request| *request = request.wrapping_add(1));
  });

  view! {
    <div class="md-conf-quiz-grid">
      {move || {
        if finished.get() {
          view! { <ConfusablesResult total=total tallied=tallied on_restart=restart /> }
            .into_any()
        } else {
          view! {
            <ConfusablesDrill
              index=index
              history=history
              tallied=tallied
              focus_request=focus_request
              on_answer=answer
              on_next=next
              on_review=on_review
            />
          }
            .into_any()
        }
      }}
      <ConfusablesSession index=index history=history finished=finished tallied=tallied />
    </div>
  }
}
