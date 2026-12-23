//! 现代风极光通信页：页头（极光椭圆仪）→ 01 六概念卡 → 02 四行波段台 →
//! 03 四判据卡与判读链 → 04 五行操作要点。
//!
//! 页头与 01 概念卡在首屏可见，同步挂载；02–04 各自包 `Deferred` 让出首帧，
//! 占位高度取三语实测下限（见 `docs/engineering/performance.md` §2）。

use leptos::prelude::*;

use super::bands_panel::AuBandsPanel;
use super::concepts_panel::AuConceptsPanel;
use super::forecast_panel::AuForecastPanel;
use super::head::AuHead;
use super::ops_panel::AuOpsPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernAuroraPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-au-page">
        <AuHead />
        <AuConceptsPanel />
        <Deferred min_height="24rem">
          <AuBandsPanel />
        </Deferred>
        <Deferred min_height="26rem">
          <AuForecastPanel />
        </Deferred>
        <Deferred min_height="17rem">
          <AuOpsPanel />
        </Deferred>
      </div>
    </div>
  }
}
