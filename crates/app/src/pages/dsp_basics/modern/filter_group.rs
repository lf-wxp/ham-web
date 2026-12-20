//! 滤波器的两个组头：组名 + 英文 + 一句取舍，下挂该组的卡片。

use ham_web_core::dsp_basics::FilterGroup;
use leptos::prelude::*;

use super::FILTER_GROUP_META;
use super::filter_card::FilterCard;
use crate::i18n::t;

#[component]
pub(super) fn FilterGroupBlock(position: usize) -> impl IntoView {
  let group = FilterGroup::ALL[position];
  let meta = &FILTER_GROUP_META[position];
  let name_key = meta.name_key;
  let note_key = meta.note_key;
  let cards = group
    .rows()
    .iter()
    .map(|&index| view! { <FilterCard index=index /> })
    .collect_view();

  view! {
    <div class="md-dsp-filter-group" data-group=group.as_str()>
      <header class="md-dsp-filter-group-head">
        <span class="md-dsp-filter-group-name">{move || t(name_key)}</span>
        <span class="md-dsp-filter-group-en md-mono">{meta.en}</span>
        <span class="md-dsp-filter-group-note">{move || t(note_key)}</span>
      </header>
      <div class="md-dsp-filter-grid">{cards}</div>
    </div>
  }
}
