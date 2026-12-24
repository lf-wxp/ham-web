//! 现代风波段规划页：页头（波段架）→ 4 项读数 → 01 题库频率窗口 → 02 要让开哪 →
//! 03 逐波段正册 → 溯源。
//!
//! 页头、读数与 01 窗口在首屏可见，同步挂载；02 避让与 03 正册（连同溯源）在首屏以下，
//! 各自包 `Deferred` 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。

use leptos::prelude::*;

use super::avoids_panel::AvoidsPanel;
use super::head::BpHead;
use super::readouts::BpReadouts;
use super::register_panel::RegisterPanel;
use super::windows_panel::WindowsPanel;
use crate::components::common::Deferred;
use crate::kit_modern::ModernProvenance;

#[component]
pub(crate) fn ModernBandPlanPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-bp-page">
        <BpHead />
        <BpReadouts />
        <WindowsPanel />
        <Deferred min_height="30rem">
          <AvoidsPanel />
        </Deferred>
        <Deferred min_height="140rem">
          <RegisterPanel />
          <ModernProvenance domain="bandplan" />
        </Deferred>
      </div>
    </div>
  }
}
