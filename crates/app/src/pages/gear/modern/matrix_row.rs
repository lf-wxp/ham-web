//! 机型矩阵的一行：类别短名 + 台数 + 该类的型号槽（RX 绿点来自 `gear_rx`）。

use ham_web_core::gear::{Gear, in_category};
use ham_web_core::gear_rx;
use leptos::prelude::*;

use super::super::shared::{category_short, category_tone};
use super::labels::matrix_slot_title;

#[component]
pub(super) fn GearMatrixRow(category: &'static str) -> impl IntoView {
  let models: Vec<&'static Gear> = in_category(category);
  let count = models.len();
  let slots = models
    .into_iter()
    .map(|g| {
      let rx = gear_rx::for_gear(g.id).is_some();
      view! {
        <span
          class="md-gear-matrix-slot"
          data-rx=rx.then_some("1")
          title=move || matrix_slot_title(g)
        >
          {g.model}
          {rx.then(|| view! { <i aria-hidden="true"></i> })}
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-gear-matrix-row" data-tone=category_tone(category)>
      <div class="md-gear-matrix-cat">
        <b class="md-mono">{move || category_short(category)}</b>
        <span class="md-mono">{count}</span>
      </div>
      <div class="md-gear-matrix-slots">{slots}</div>
    </div>
  }
}
