//! 现代风 SDR 页：页头（频谱 / 瀑布监看 + I/Q 正交环）→ 概念链 → 软件台 → 在线收听。

use leptos::prelude::*;

use super::chain_panel::ChainPanel;
use super::head::SdrHead;
use super::software_panel::SoftwarePanel;
use super::web_panel::WebPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernSdrPage() -> impl IntoView {
  // 页头与概念链在首屏可见；软件台与在线收听各自排任务，按三语实测下限占位，
  // 避免顶动页尾自测。
  view! {
    <div class="md-root">
      <div class="md-page md-sdr-page">
        <SdrHead />
        <ChainPanel />
        <Deferred min_height="18rem">
          <SoftwarePanel />
        </Deferred>
        <Deferred min_height="25rem">
          <WebPanel />
        </Deferred>
      </div>
    </div>
  }
}
