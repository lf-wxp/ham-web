//! 空题库卡面：明确说明「这个题库暂时没有可用题目」+ 换题库提示；
//! 不显示 0 / 0 进度，也不加现有页面没有的重试按钮。

use leptos::prelude::*;

use super::FlashState;
use super::labels::empty_bank_text;
use crate::i18n::{bank_class, t};
use crate::kit_modern::{MIcon, ModernIcon};
use crate::ui::Badge;

#[component]
pub(super) fn FlashEmpty(state: FlashState) -> impl IntoView {
  view! {
    <section class="md-panel md-panel-flush md-flash-card">
      <div class="md-flash-card-head">
        <div class="md-flash-card-lead">
          <b class="md-flash-card-no">"CARD 000 / 0"</b>
          <span class="md-flash-card-cat">
            {move || empty_bank_text(state.bank.get().as_str())}
          </span>
        </div>
        <div class="md-flash-card-meta">
          <Badge>{move || bank_class(state.bank.get().as_str())}</Badge>
          <Badge>{move || t("exam.flashcards-empty-tag")}</Badge>
        </div>
      </div>
      <div class="md-flash-card-body">
        <div class="md-flash-empty" role="status">
          <span class="md-flash-empty-mark" aria-hidden="true">
            <ModernIcon kind=MIcon::Info />
          </span>
          <b>{move || t("exam.flashcards-empty")}</b>
          <p class="md-flash-note">{move || t("exam.flashcards-empty-hint")}</p>
        </div>
      </div>
    </section>
  }
}
