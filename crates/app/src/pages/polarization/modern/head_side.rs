//! 页头右栏：`RHCP / LHCP` 领域标签 + 波前平面仪 + 窄屏四形态速览。

use leptos::prelude::*;

use super::POL_RHCP;
use super::wave_lite::PolWaveLite;
use super::wavefront::PolWavefront;

#[component]
pub(super) fn PolHeadSide() -> impl IntoView {
  view! {
    <div class="md-pol-head-stack">
      <div class="md-pol-tags">
        <span class="md-pol-tag md-mono">{POL_RHCP}</span>
      </div>
      <PolWavefront />
      <PolWaveLite />
    </div>
  }
}
