//! 现代风收发信机页：页头（双链仪 + 三档读法索引）→ 4 项读数 → 01 接收指标 →
//! 02 概念落点 → 03 选购。
//!
//! 页头、读数与 01 在首屏同步挂载；02、03 在首屏以下，各自包 `Deferred` 让出首帧，
//! 占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。页尾「自测 3 题」
//! 与「相关主题 4 条」由路由外壳追加，页面本身不画。本页不是 `KnowledgePage`，
//! `crates/core` 原文的词典在派发前由 `mod.rs` 挂一次。

use leptos::prelude::*;

use super::buy_panel::TrxBuyPanel;
use super::concept_panel::TrxConceptPanel;
use super::head::TrxHead;
use super::readouts::TrxReadouts;
use super::spec_panel::TrxSpecPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernTransceiverPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-trx-page">
        <TrxHead />
        <TrxReadouts />
        <TrxSpecPanel />
        <Deferred min_height="25rem">
          <TrxConceptPanel />
        </Deferred>
        <Deferred min_height="23.5rem">
          <TrxBuyPanel />
        </Deferred>
      </div>
    </div>
  }
}
