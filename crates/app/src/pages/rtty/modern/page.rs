//! 现代风 RTTY / PSK31 页：页头（双通道监看）→ 模式带 → 波段梯 / 操作纸条。

use leptos::prelude::*;

use super::bands_panel::BandsPanel;
use super::head::RttyHead;
use super::mode_strip::ModeStrip;
use super::tape_panel::TapePanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernRttyPage() -> impl IntoView {
  // 页头与模式带在首屏可见；下半版两块各自排任务，按三语实测下限占位，
  // 避免挂载时顶动页尾自测。
  view! {
    <div class="md-root">
      <div class="md-page md-rt-page">
        <RttyHead />
        <ModeStrip />
        <div class="md-rt-deck">
          <Deferred min_height="26rem">
            <BandsPanel />
          </Deferred>
          <Deferred min_height="23rem">
            <TapePanel />
          </Deferred>
        </div>
      </div>
    </div>
  }
}
