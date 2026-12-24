//! 01 侧栏：路径读数 / 选中格 / 该时刻推荐波段三块；桌面 300px，`<1024` 变两列（推荐跨两列）。

use leptos::prelude::*;

use super::HeatState;
use super::cell_block::CellBlock;
use super::path_block::PathBlock;
use super::reco_block::RecoBlock;

#[component]
pub(super) fn HeatSide(state: HeatState) -> impl IntoView {
  view! {
    <div class="md-muf-side">
      <PathBlock state=state />
      <CellBlock state=state />
      <RecoBlock state=state />
    </div>
  }
}
