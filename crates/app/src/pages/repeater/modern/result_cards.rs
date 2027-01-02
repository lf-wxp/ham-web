//! 窄屏（`<900px`）的结果条目卡片列表：同一组 8 个字段折成两行，不横向滚动。

use leptos::prelude::*;

use super::super::horizon::HorizonTarget;
use super::super::lookup::ResultRow;
use super::result_card::RptResultCard;

#[component]
pub(super) fn RptResultCards(
  rows: Signal<Vec<ResultRow>>,
  horizon_target: RwSignal<Option<HorizonTarget>>,
) -> impl IntoView {
  view! {
    <div class="md-rpt-cards">
      <For
        each=move || rows.get()
        key=|row| {
          (
            row.index,
            row.repeater.callsign.clone(),
            row.repeater.frequency_mhz.clone(),
          )
        }
        let(row)
      >
        <RptResultCard row=row horizon_target=horizon_target />
      </For>
    </div>
  }
}
