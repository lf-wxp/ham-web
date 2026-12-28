//! 现代风电源与电池页：页头（13.8V 母线屏 + 四档读法索引）→ 4 项读数 → 01 电池柜 →
//! 02 母线台 → 03 安全红线 → 04 应急与存放。
//!
//! 页头、读数与 01 电池柜在首屏同步挂载；02、03、04 在首屏以下，各自包 `Deferred`
//! 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。
//! 页尾「自测 3 题」与「相关主题」由路由外壳追加，页面本身不画。本页不是 `KnowledgePage`，
//! `crates/core` 原文的词典在派发前由 `mod.rs` 挂一次。

use leptos::prelude::*;

use super::bus_panel::PwBusPanel;
use super::head::PwHead;
use super::kit_panel::PwKitPanel;
use super::rack_panel::PwRackPanel;
use super::readouts::PwReadouts;
use super::safety_panel::PwSafetyPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernPowerPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-pw-page">
        <PwHead />
        <PwReadouts />
        <PwRackPanel />
        <Deferred min_height="14.5rem">
          <PwBusPanel />
        </Deferred>
        <Deferred min_height="10.5rem">
          <PwSafetyPanel />
        </Deferred>
        <Deferred min_height="14.5rem">
          <PwKitPanel />
        </Deferred>
      </div>
    </div>
  }
}
