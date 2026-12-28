//! 现代风电源供应页：页头（13.8V 母线示意 + 三档读法索引）→ 4 项读数 → 01 电源三型 →
//! 02 直流母线 → 03 选用四查。
//!
//! 页头、读数与 01 电源三型在首屏同步挂载；02、03 在首屏以下，各自包 `Deferred`
//! 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。
//! 页尾「自测 3 题」与「相关主题」由路由外壳追加，页面本身不画。本页不是 `KnowledgePage`，
//! `crates/core` 原文的词典在派发前由 `mod.rs` 挂一次。

use leptos::prelude::*;

use super::checks_panel::PwsChecksPanel;
use super::head::PwsHead;
use super::rail_panel::PwsRailPanel;
use super::readouts::PwsReadouts;
use super::types_panel::PwsTypesPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernPowerSupplyPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-pws-page">
        <PwsHead />
        <PwsReadouts />
        <PwsTypesPanel />
        <Deferred min_height="34rem">
          <PwsRailPanel />
        </Deferred>
        <Deferred min_height="21rem">
          <PwsChecksPanel />
        </Deferred>
      </div>
    </div>
  }
}
