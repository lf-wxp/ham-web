//! 现代风选机决策台页面根：页头（机型矩阵 + 四步读法）→ 4 项读数 → 01 按用途推荐
//! →（首帧后）02 选机台 → 03 对比台 → 04 实测台 → 05 选购要点。
//!
//! 页头、读数与 01 在首屏同步挂载；02–05 在首屏以下，各自包 `Deferred` 让出首帧
//! （占位取三语 × 多档宽度实测高度的下限，见 `docs/engineering/performance.md` §2）。
//! 页面终止于 05 选购要点：相关主题由路由外壳追加，页面本身不画。

use leptos::prelude::*;

use super::after_panel::GearAfterPanel;
use super::compare_panel::GearComparePanel;
use super::head::GearHead;
use super::measure_panel::GearMeasurePanel;
use super::picks_panel::GearPicksPanel;
use super::readouts::GearReadouts;
use super::select_panel::GearSelectPanel;
use super::state::GearState;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernGearPage() -> impl IntoView {
  let _ = GearState::provide();

  view! {
    <div class="md-root">
      <div class="md-page md-gear-page">
        <GearHead />
        <GearReadouts />
        <GearPicksPanel />
        <Deferred min_height="32rem">
          <GearSelectPanel />
        </Deferred>
        <Deferred min_height="78rem">
          <GearComparePanel />
        </Deferred>
        <Deferred min_height="32rem">
          <GearMeasurePanel />
        </Deferred>
        <Deferred min_height="17rem">
          <GearAfterPanel />
        </Deferred>
      </div>
    </div>
  }
}
