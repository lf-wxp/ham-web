//! 现代风滤波器与双工器页：页头（六格响应矩阵 + 三步读法）→ 4 项读数 →
//! 01 器件类型 → 02 选用要点。
//!
//! 页头、读数与 01 器件类型在首屏同步挂载；02 选用要点在首屏以下，包 `Deferred`
//! 让出首帧，占位 `31rem`（496px ≤ 三语多宽度实测下限 508.3px，见
//! `docs/engineering/performance.md` §2）。
//! 页尾「自测 3 题」与「相关主题」由路由外壳追加，页面本身不画。本页不是
//! `KnowledgePage`，`crates/core` 原文的词典在派发前由 `mod.rs` 挂一次。

use leptos::prelude::*;

use super::atlas_panel::FltAtlasPanel;
use super::head::FltHead;
use super::readouts::FltReadouts;
use super::selection_panel::FltSelectionPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernFiltersPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-flt-page">
        <FltHead />
        <FltReadouts />
        <FltAtlasPanel />
        <Deferred min_height="31rem">
          <FltSelectionPanel />
        </Deferred>
      </div>
    </div>
  }
}
