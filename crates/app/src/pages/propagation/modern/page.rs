//! 现代风传播与电离层页：页头（剖面仪）→ 01 电离层剖面 → 02 传播方式 →
//! 03 关键概念 → 04 低频段。
//!
//! 页头与 01 剖面在首屏可见；02–04 各自包 `Deferred` 让出首帧，占位高度取三语实测下限
//! （见 `docs/engineering/performance.md` §2）。

use leptos::prelude::*;

use super::concepts_panel::ConceptsPanel;
use super::head::PrHead;
use super::layers_panel::LayersPanel;
use super::low_band_panel::LowBandPanel;
use super::paths_panel::PathsPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernPropagationPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-pr-page">
        <PrHead />
        <LayersPanel />
        <Deferred min_height="34rem">
          <PathsPanel />
        </Deferred>
        <Deferred min_height="38rem">
          <ConceptsPanel />
        </Deferred>
        <Deferred min_height="22rem">
          <LowBandPanel />
        </Deferred>
      </div>
    </div>
  }
}
