//! 现代风接收机关键指标页：页头（信号窗口 + 三步读法索引）→ 4 项读数 →
//! 01 指标牌 → 02 噪声链 → 03 接收调整。
//!
//! 页头、读数与 01 在首屏同步挂载；02、03 在首屏以下，各自包 `Deferred` 让出首帧，
//! 占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。页尾「自测 3 题」
//! 与「相关主题 3 条」由路由外壳追加，页面本身不画。本页不是 `KnowledgePage`，
//! `crates/core` 原文的词典在派发前由 `mod.rs` 挂一次。

use leptos::prelude::*;

use super::adjust_panel::RcvAdjustPanel;
use super::head::RcvHead;
use super::noise_panel::RcvNoisePanel;
use super::readouts::RcvReadouts;
use super::spec_panel::RcvSpecPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernReceiverPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-rcv-page">
        <RcvHead />
        <RcvReadouts />
        <RcvSpecPanel />
        <Deferred min_height="34rem">
          <RcvNoisePanel />
        </Deferred>
        <Deferred min_height="24rem">
          <RcvAdjustPanel />
        </Deferred>
      </div>
    </div>
  }
}
