//! 某一套制式的分区网格（CQ 10 列 / ITU 桌面 15 列、`<720` 10 列）。
//!
//! 全部 40 / 90 格按 `zone_counts(cq)` 派生，含 0 实体的空区；网格只显示当前制式那一套。

use ham_web_core::zone::zone_counts;
use leptos::prelude::*;

use super::mode_short;
use super::ruler_cell::ZnRulerCell;
use super::state::ZoneState;
use crate::i18n::tf;

#[component]
pub(super) fn ZnRulerGrid(state: ZoneState, cq: bool) -> impl IntoView {
  let counts = zone_counts(cq);
  let cells = counts
    .into_iter()
    .map(|(zone, count)| view! { <ZnRulerCell state=state cq=cq zone=zone count=count /> })
    .collect_view();
  let grid_key = if cq { "cq" } else { "itu" };
  let cols = if cq { 10 } else { 15 };
  let hidden = move || state.is_cq.get() != cq;

  view! {
    <div
      class="md-zn-grid"
      data-zn-grid=grid_key
      role="group"
      aria-label=move || tf("knowledge.zn-ruler-aria", &[&mode_short(cq)])
      hidden=hidden
      style=format!("--zn-cols: {cols}")
    >
      {cells}
    </div>
  }
}

/// 网格的格数（供测试核对 40 / 90 全部列出，不含死数据）。
#[cfg(test)]
mod tests {
  use super::*;
  use ham_web_core::zone::{CQ_ZONE_MAX, ITU_ZONE_MAX};

  #[test]
  fn both_grids_keep_every_zone_including_empty_ones() {
    assert_eq!(zone_counts(true).len(), usize::from(CQ_ZONE_MAX));
    assert_eq!(zone_counts(false).len(), usize::from(ITU_ZONE_MAX));
    assert_eq!(zone_counts(true)[0].0, 1);
  }
}
