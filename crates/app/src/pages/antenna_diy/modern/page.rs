//! 现代风天线 DIY 页：页头（长度关系图）→ 4 项读数 → 01 工单册 → 02 尺寸同源 →
//! 03 模型交接。
//!
//! 页头、读数与 01 工单册在首屏同步挂载；02 尺寸同源与 03 模型交接在首屏以下，
//! 各自包 `Deferred` 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。

use leptos::prelude::*;

use super::handoff_panel::AdHandoffPanel;
use super::head::AdHead;
use super::origin_panel::AdOriginPanel;
use super::readouts::AdReadouts;
use super::register_panel::AdRegisterPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernAntennaDiyPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-ad-page">
        <AdHead />
        <AdReadouts />
        <AdRegisterPanel />
        <Deferred min_height="18rem">
          <AdOriginPanel />
        </Deferred>
        <Deferred min_height="22rem">
          <AdHandoffPanel />
        </Deferred>
      </div>
    </div>
  }
}
