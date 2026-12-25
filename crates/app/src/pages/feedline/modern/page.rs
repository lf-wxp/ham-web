//! 现代风天线匹配与馈线页：页头（驻波表）→ 4 项读数 → 01 馈线册 →
//! 02 匹配与读数 → 03 失配阶梯。
//!
//! 页头、读数与 01 馈线册在首屏可见，同步挂载；02 匹配与读数与 03 失配阶梯在首屏以下，
//! 各自包 `Deferred` 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。

use leptos::prelude::*;

use super::head::FlHead;
use super::ladder_panel::FlLadderPanel;
use super::lines_panel::FlLinesPanel;
use super::match_panel::FlMatchPanel;
use super::readouts::FlReadouts;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernFeedlinePage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-fl-page">
        <FlHead />
        <FlReadouts />
        <FlLinesPanel />
        <Deferred min_height="52rem">
          <FlMatchPanel />
        </Deferred>
        <Deferred min_height="34rem">
          <FlLadderPanel />
        </Deferred>
      </div>
    </div>
  }
}
