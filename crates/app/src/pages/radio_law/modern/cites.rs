//! 引用此条的题目块：块头（标题 / 数量 / 口径）+ 题目行列表。

use ham_web_core::radio_law::MappedQuestion;
use leptos::prelude::*;

use super::cite::CiteRow;
use crate::i18n::t;

#[component]
pub(super) fn ArticleCites(questions: &'static [MappedQuestion]) -> impl IntoView {
  view! {
    <div class="md-rl-cites">
      <div class="md-rl-cites-head">
        <span class="md-rl-cites-title">{move || t("knowledge.rl-cites-title")}</span>
        <span class="md-rl-cites-n md-mono">{questions.len()}</span>
        <span class="md-rl-cites-note">{move || t("knowledge.rl-cites-note")}</span>
      </div>
      <ul class="md-rl-cite-list">
        {questions
          .iter()
          .map(|question| view! { <CiteRow question=question /> })
          .collect_view()}
      </ul>
    </div>
  }
}
