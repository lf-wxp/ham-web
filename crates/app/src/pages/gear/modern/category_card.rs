//! 一张类别卡：类别色点 + 完整类别名 + 台数（由 `in_category` 长度派生）；
//! 选中态用类别色边框 + 淡底，点击切换类别（互斥）。

use ham_web_core::gear::in_category;
use leptos::prelude::*;

use super::super::shared::{category_label, category_tone};
use super::state::GearState;

#[component]
pub(super) fn GearCategoryCard(category: &'static str) -> impl IntoView {
  let state = GearState::use_state();
  let count = in_category(category).len();
  let active = Signal::derive(move || state.category.get() == category);

  view! {
    <button
      type="button"
      class="md-gear-cat"
      data-tone=category_tone(category)
      data-on=move || if active.get() { "1" } else { "0" }
      aria-pressed=move || active.get().to_string()
      on:click=move |_| state.switch_category(category)
    >
      <i class="md-gear-tone-dot" aria-hidden="true"></i>
      <span class="md-gear-cat-name">{move || category_label(category)}</span>
      <span class="md-gear-cat-count md-mono">{count}</span>
    </button>
  }
}
