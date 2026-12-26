//! 03 算例读数：14–28 MHz、τ = 0.90、σ = 0.16 的 8 格读数（每格的值都由
//! `lpda_design` 派生）+ σ = 0.05 的对照一行。

use leptos::prelude::*;

use super::labels::{lpda_alt_texts, lpda_cells};
use crate::i18n::t;

#[component]
pub(super) fn AtpLpdaRead() -> impl IntoView {
  let cells = lpda_cells()
    .into_iter()
    .map(|(name, value, note)| {
      view! {
        <div class="md-atp-lpda-cell" role="listitem">
          <span>{name}</span>
          <b class="md-mono">{value}</b>
          <i>{note}</i>
        </div>
      }
    })
    .collect_view();
  let alt = lpda_alt_texts()
    .into_iter()
    .enumerate()
    .map(|(index, text)| {
      let class = (index == 0).then_some("md-mono");
      view! { <span class=class>{text}</span> }
    })
    .collect_view();

  view! {
    <div
      class="md-atp-lpda-read"
      role="list"
      aria-label=move || t("knowledge.atp-lpda-read-aria")
    >
      {cells}
    </div>
    <div class="md-atp-lpda-alt">{alt}</div>
  }
}
