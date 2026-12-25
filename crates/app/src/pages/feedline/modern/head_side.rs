//! 页头右栏：`50 Ω / 75 Ω` 领域标签 + 驻波表 + 窄屏五段速览。

use leptos::prelude::*;

use super::FL_IMPEDANCE_TAG;
use super::gauge::FlGauge;
use super::gauge_lite::FlGaugeLite;

#[component]
pub(super) fn FlHeadSide() -> impl IntoView {
  view! {
    <div class="md-fl-head-stack">
      <div class="md-fl-tags">
        <span class="md-fl-tag md-mono">{FL_IMPEDANCE_TAG}</span>
      </div>
      <FlGauge />
      <FlGaugeLite />
    </div>
  }
}
