//! 现代风 LoRa / Meshtastic / AREDN 页：页头（数据网身份梯）→ 身份三读 →
//! 调制台 → 频段与法律身份 → 操作底线。

use leptos::prelude::*;

use super::bands_panel::BandsPanel;
use super::bench_panel::BenchPanel;
use super::head::LorHead;
use super::identities_panel::IdentitiesPanel;
use super::tips_panel::TipsPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernLoraPage() -> impl IntoView {
  // 身份三读与调制台在桌面首屏可见；频段与要点分别排任务，按三语实测下限占位，
  // 避免顶动页尾。
  view! {
    <div class="md-root">
      <div class="md-page md-lor-page">
        <LorHead />
        <IdentitiesPanel />
        <BenchPanel />
        <Deferred min_height="30rem">
          <BandsPanel />
        </Deferred>
        <Deferred min_height="18rem">
          <TipsPanel />
        </Deferred>
      </div>
    </div>
  }
}
