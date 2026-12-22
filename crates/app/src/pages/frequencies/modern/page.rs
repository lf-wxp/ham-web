//! 现代风常用频率页：页头（频点分布）→ 01 应急频带 → 02–06 频道台。

use leptos::prelude::*;

use super::deck_panel::DeckPanel;
use super::head::FrHead;
use super::watch_panel::WatchPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernFrequenciesPage() -> impl IntoView {
  // 页头与 01 应急频带在首屏可见；02–06 频道台排到首帧之后，按三语实测下限占位。
  view! {
    <div class="md-root">
      <div class="md-page md-fr-page">
        <FrHead />
        <WatchPanel />
        <Deferred min_height="61rem">
          <DeckPanel />
        </Deferred>
      </div>
    </div>
  }
}
