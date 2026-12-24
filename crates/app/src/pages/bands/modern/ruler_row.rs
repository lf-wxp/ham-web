//! 十进制谱的一行：14 个带号格（上行带号，下行只标是否有卫星划分）。

use ham_web_core::bands::{Allocation, BANDS};
use leptos::prelude::*;

#[component]
pub(super) fn RulerRow(row: &'static str) -> impl IntoView {
  let amateur = row == "amateur";
  let tone = if amateur { "accent" } else { "blue" };
  let cells = BANDS
    .iter()
    .map(move |band| {
      let on = if amateur {
        !band.allocations.is_empty()
      } else {
        band.allocations.iter().any(Allocation::is_satellite)
      };
      let label = amateur.then(|| view! { <i class="md-mono">{band.number}</i> });
      view! {
        <span
          class="md-bd-ruler-cell"
          data-row=row
          data-on=if on { "1" } else { "0" }
          data-tone=tone
          aria-hidden="true"
        >
          {label}
        </span>
      }
    })
    .collect_view();
  view! {
    <div class="md-bd-ruler-row" data-row=row aria-hidden="true">
      {cells}
    </div>
  }
}
