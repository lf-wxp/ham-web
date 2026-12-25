//! 现代风巴伦与不平衡变压器页：页头（转换示意）→ 4 项读数 → 01 类型判读 →
//! 02 阻抗比与用途 → 03 绕制与选型。
//!
//! 页头、读数与 01 类型判读在首屏可见，同步挂载；02 与 03 在首屏以下，各自包
//! `Deferred` 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。

use leptos::prelude::*;

use super::build_panel::BnBuildPanel;
use super::head::BnHead;
use super::identify_panel::BnIdentifyPanel;
use super::ratios_panel::BnRatiosPanel;
use super::readouts::BnReadouts;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernBalunPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-bn-page">
        <BnHead />
        <BnReadouts />
        <BnIdentifyPanel />
        <Deferred min_height="63rem">
          <BnRatiosPanel />
        </Deferred>
        <Deferred min_height="28rem">
          <BnBuildPanel />
        </Deferred>
      </div>
    </div>
  }
}
