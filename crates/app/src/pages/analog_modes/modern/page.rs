//! 现代风模拟模式页：页头（带宽谱）→ 模式机架 → 边带惯例 → 模拟 vs 数字。

use leptos::prelude::*;

use super::compare::ComparePanel;
use super::head::AnalogHead;
use super::rack::ModeRack;
use super::sideband::SidebandPanel;

#[component]
pub(crate) fn ModernAnalogModesPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-am-page">
        <AnalogHead />
        <ModeRack />
        <SidebandPanel />
        <ComparePanel />
      </div>
    </div>
  }
}
