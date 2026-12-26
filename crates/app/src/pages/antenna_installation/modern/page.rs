//! 现代风天线架设页：页头（架设剖面）→ 4 项读数 → 01 支撑方式 → 02 架设要点。
//!
//! 页头、读数与 01 支撑阶梯在首屏同步挂载；02 架设要点在首屏以下，
//! 包 `Deferred` 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。
//! 页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加，不画进页面。

use leptos::prelude::*;

use super::gates_panel::AiGatesPanel;
use super::head::AiHead;
use super::ladder_panel::AiLadderPanel;
use super::readouts::AiReadouts;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernAntennaInstallationPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-ai-page">
        <AiHead />
        <AiReadouts />
        <AiLadderPanel />
        <Deferred min_height="26rem">
          <AiGatesPanel />
        </Deferred>
      </div>
    </div>
  }
}
