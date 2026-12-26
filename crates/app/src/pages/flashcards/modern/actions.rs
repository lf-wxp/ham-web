//! 卡面操作条：正面「显示答案」（唯一实心橙 + 箭头）/「跳过」；
//! 背面「会 ✓」（实心橙）/「不会 ✗」（危险描边）。右侧说明自评后果。

use leptos::prelude::*;

use super::FlashState;
use super::focus;
use crate::i18n::t;
use crate::ui::{Button, Size, Variant};

#[component]
pub(super) fn FlashActions(state: FlashState) -> impl IntoView {
  view! {
    <div class="md-flash-actions">
      {move || {
        if state.revealed.get() {
          view! {
            <Button
              variant=Variant::Default
              size=Size::Default
              on_click=Callback::new(move |_| {
                state.mark.run(true);
                focus::focus_primary();
              })
            >
              {move || t("learning.know-it")}
            </Button>
            <Button
              variant=Variant::Destructive
              size=Size::Default
              on_click=Callback::new(move |_| {
                state.mark.run(false);
                focus::focus_primary();
              })
            >
              {move || t("learning.don-t-know-mark")}
            </Button>
            <span class="md-flash-actions-note">
              {move || t("exam.flashcards-actions-back-note")}
            </span>
          }
            .into_any()
        } else {
          view! {
            <Button
              variant=Variant::Default
              size=Size::Default
              arrow=true
              on_click=Callback::new(move |_| {
                state.reveal.run(());
                focus::focus_answer();
              })
            >
              {move || t("learning.show-answer")}
            </Button>
            <Button
              variant=Variant::Outline
              size=Size::Default
              on_click=Callback::new(move |_| {
                state.skip.run(());
                focus::focus_primary();
              })
            >
              {move || t("exam.skip")}
            </Button>
            <span class="md-flash-actions-note">
              {move || t("exam.flashcards-actions-front-note")}
            </span>
          }
            .into_any()
        }
      }}
    </div>
  }
}
