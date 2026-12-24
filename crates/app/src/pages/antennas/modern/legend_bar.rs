//! 01 型式册图例条：6 族色块 + 族名 + 条数，右侧是共用刻度读法。

use ham_web_core::antennas::ANTENNA_FAMILIES;
use leptos::prelude::*;

use super::{family_name_text, legend_note_text};

#[component]
pub(super) fn LegendBar() -> impl IntoView {
  let items = ANTENNA_FAMILIES
    .iter()
    .enumerate()
    .map(|(index, family)| {
      let count = family.abbrs.len();
      view! {
        <span class="md-an-legitem" data-fam=family.key>
          <i></i>
          {move || family_name_text(index)}
          <b class="md-mono">{count}</b>
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-an-legend">
      {items}
      <span class="md-an-legnote">{move || legend_note_text()}</span>
    </div>
  }
}
