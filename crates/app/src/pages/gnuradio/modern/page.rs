//! 现代风 SDR 硬件与 GNU Radio 页：页头（计数 + 接线板）→ 01 选型架 →
//! 02 流图台 → 03 上手链。

use leptos::prelude::*;

use super::flow_panel::FlowPanel;
use super::head::GnuHead;
use super::rack_panel::RackPanel;
use super::tips_panel::TipsPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernGnuradioPage() -> impl IntoView {
  // 页头与选型架在首屏可见；流图台与上手链各自排任务，按三语实测下限占位，
  // 避免顶动页尾自测。
  view! {
    <div class="md-root">
      <div class="md-page md-gnu-page">
        <GnuHead />
        <RackPanel />
        <Deferred min_height="18rem">
          <FlowPanel />
        </Deferred>
        <Deferred min_height="19rem">
          <TipsPanel />
        </Deferred>
      </div>
    </div>
  }
}
