//! 正面思考提示（渲染在共享题卡正文末尾的 `foot` 槽位）：先想答案再揭晓，
//! 揭晓后原地消失，不重建题卡。

use leptos::prelude::*;

use super::FlashState;
use crate::i18n::t;

#[component]
pub(super) fn FlashThink(state: FlashState) -> impl IntoView {
  view! {
    {move || {
      (!state.revealed.get())
        .then(|| {
          view! {
            <div class="md-flash-think">
              <span class="md-flash-think-mark">
                {move || t("exam.flashcards-think-mark")}
              </span>
              <span class="md-flash-think-copy">{move || t("exam.flashcards-think")}</span>
              <span class="md-flash-think-gesture">
                {move || t("exam.flashcards-gesture")}
              </span>
            </div>
          }
        })
    }}
  }
}
