//! 现代风 APRS 页：页头（台站链）→ 报告链 → 频率台 → 用法台。

use leptos::prelude::*;

use super::chain_panel::ChainPanel;
use super::freq_panel::FreqPanel;
use super::head::AprHead;
use super::uses_panel::UsesPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernAprsPage() -> impl IntoView {
  // 页头与报告链在首屏可见；频率台与用法台各自排任务，按三语实测下限占位，
  // 避免顶动页尾自测。
  view! {
    <div class="md-root">
      <div class="md-page md-apr-page">
        <AprHead />
        <ChainPanel />
        <Deferred min_height="30rem">
          <FreqPanel />
        </Deferred>
        <Deferred min_height="16rem">
          <UsesPanel />
        </Deferred>
      </div>
    </div>
  }
}
