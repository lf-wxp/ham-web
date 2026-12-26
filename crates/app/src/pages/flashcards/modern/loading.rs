//! 加载态卡面：卡头（CARD — / —、题库类别、加载中）+ 三行骨架 + 「正在加载题目…」。
//! 不显示假题面或假计数；右栏只保留自评口径（由页面组合）。

use leptos::prelude::*;

use super::FlashState;
use super::labels::waiting_bank_text;
use crate::i18n::{bank_class, t};
use crate::ui::Badge;

#[component]
pub(super) fn FlashLoading(state: FlashState) -> impl IntoView {
  view! {
    <section class="md-panel md-panel-flush md-flash-card" aria-busy="true">
      <div class="md-flash-card-head">
        <div class="md-flash-card-lead">
          <b class="md-flash-card-no">"CARD — / —"</b>
          <span class="md-flash-card-cat">
            {move || waiting_bank_text(state.bank.get().as_str())}
          </span>
        </div>
        <div class="md-flash-card-meta">
          <Badge>{move || bank_class(state.bank.get().as_str())}</Badge>
          <Badge>{move || t("exam.flashcards-loading-tag")}</Badge>
        </div>
      </div>
      <div class="md-flash-card-body">
        <div class="md-flash-loading" role="status" aria-live="polite">
          <div class="md-skel md-flash-skel" style="width: 100%"></div>
          <div class="md-skel md-flash-skel" style="width: 82%"></div>
          <div class="md-skel md-flash-skel" style="width: 64%"></div>
          <p class="md-flash-note">{move || t("exam.flashcards-loading-text")}</p>
        </div>
      </div>
    </section>
  }
}
