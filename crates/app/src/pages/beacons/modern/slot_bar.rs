//! 01 当前时隙的 10 格进度条：前 `into` 格点亮，整块 `role="img"` 并带读屏名；
//! 10 个格子本身是装饰。

use ham_web_core::beacons::{SLOT_CELLS, slot_progress_cells};
use leptos::prelude::*;

use super::slot_bar_aria;
use crate::kit_modern::flag_attr;

#[component]
pub(super) fn BcSlotBar(#[prop(into)] into: Signal<i64>) -> impl IntoView {
  let cells = Memo::new(move |_| slot_progress_cells(into.get()));
  let spans = (0..SLOT_CELLS)
    .map(|i| {
      view! { <span data-on=move || flag_attr(cells.with(|lit| lit[i]))></span> }
    })
    .collect_view();

  view! {
    <div class="md-bc-now-bar" role="img" aria-label=move || slot_bar_aria(into.get())>
      {spans}
    </div>
  }
}
