//! 03 要点的一个分组列：组头（标题 + 条数 / 编号范围）+ 该组的要点卡。

use ham_web_core::practical_antennas::PRACTICAL_TIPS_META;
use leptos::prelude::*;

use super::labels::{group_meta_text, group_title_key};
use super::tip_card::PtTipCard;
use crate::i18n::t;

#[component]
pub(super) fn PtTipGroup(group: &'static str) -> impl IntoView {
  let Some(title_key) = group_title_key(group) else {
    return ().into_any();
  };
  let tone = if group == "tx" { "accent" } else { "green" };
  let cards = PRACTICAL_TIPS_META
    .iter()
    .enumerate()
    .filter(|(_, tip)| tip.group == group)
    .map(|(index, _)| view! { <PtTipCard index=index /> })
    .collect_view();

  view! {
    <div class="md-pt-fcol" data-tone=tone>
      <div class="md-pt-fgroup-head">
        <span>{move || t(title_key)}</span>
        <span class="md-mono">{move || group_meta_text(group)}</span>
      </div>
      {cards}
    </div>
  }
  .into_any()
}
