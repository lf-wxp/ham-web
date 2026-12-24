//! 01 主体：矩阵与侧栏（路径 / 选中格 / 推荐）并排，下面通栏逐时曲线。
//!
//! 只在参数合法且 `heatmap()` 返回结果时挂载（无效输入由 `MatrixPanel` 先给出空态句）。

use leptos::prelude::*;

use super::HeatState;
use super::curve_block::CurveBlock;
use super::heat_matrix::HeatMatrix;
use super::heat_side::HeatSide;
use super::time_bar::TimeBar;

#[component]
pub(super) fn HeatBody(state: HeatState) -> impl IntoView {
  view! {
    <div class="md-muf-body">
      <div class="md-muf-main">
        <HeatMatrix state=state />
        <TimeBar state=state />
      </div>
      <HeatSide state=state />
    </div>
    <CurveBlock state=state />
  }
}
