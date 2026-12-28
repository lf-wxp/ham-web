//! 现代风测量仪表页：页头（仪表台 + 三步读法）→ 4 项读数 → 01 台面 → 02 选表盘。
//!
//! 页头、读数与 01 台面在首屏同步挂载；02 选表盘在首屏以下，包 `Deferred` 让出首帧，
//! 占位 `21rem`（336px ≤ 三语多宽度实测下限 349.6px，见 `docs/engineering/performance.md` §2）。
//! 页尾「自测 3 题」与「相关主题」由路由外壳追加，页面本身不画。本页不是
//! `KnowledgePage`，`crates/core` 原文的词典在派发前由 `mod.rs` 挂一次。

use leptos::prelude::*;

use super::bench_panel::MtrBenchPanel;
use super::head::MtrHead;
use super::readouts::MtrReadouts;
use super::selector_panel::MtrSelectorPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernMetersPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-mtr-page">
        <MtrHead />
        <MtrReadouts />
        <MtrBenchPanel />
        <Deferred min_height="21rem">
          <MtrSelectorPanel />
        </Deferred>
      </div>
    </div>
  }
}
