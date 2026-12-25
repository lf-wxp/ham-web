//! 窄屏五段速览：≤720px 驻波表收起后，用五行读数保留五档的档位、状态与反射功率。

use ham_web_core::feedline::{MISMATCH_BENCH, feedline_number};
use leptos::prelude::*;

use super::{pct_text, state_key};
use crate::i18n::{decimal_comma, t};

#[component]
pub(super) fn FlGaugeLite() -> impl IntoView {
  let items = MISMATCH_BENCH
    .iter()
    .map(|step| {
      let tone = step.tone;
      let short = step.short;
      let state = state_key(step.state);
      view! {
        <span role="listitem" data-tone=tone>
          <b class="md-mono">{move || feedline_number(short, decimal_comma())}</b>
          <i>{move || t(state)}" · "{move || pct_text(step)}</i>
        </span>
      }
    })
    .collect_view();

  view! {
    <div
      class="md-fl-gauge-lite"
      role="list"
      aria-label=move || t("knowledge.fl-gauge-lite-aria")
    >
      {items}
    </div>
  }
}
