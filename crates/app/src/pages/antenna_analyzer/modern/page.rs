//! 现代风天线分析仪与史密斯圆图页：页头（史密斯盘 + 四档读法索引）→ 4 项读数 →
//! 01 测量工具 → 02 史密斯圆图 → 03 测量应用 → 04 使用要点。
//!
//! 页头、读数与 01 测量工具在首屏同步挂载；02、03、04 在首屏以下，各自包 `Deferred`
//! 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。
//! 页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加，不画进页面。
//! 本页不是 `KnowledgePage`，`crates/core` 原文的词典在派发前由 `mod.rs` 挂一次。

use leptos::prelude::*;

use super::chart_panel::AnzChartPanel;
use super::head::AnzHead;
use super::readouts::AnzReadouts;
use super::tips_panel::AnzTipsPanel;
use super::tools_panel::AnzToolsPanel;
use super::uses_panel::AnzUsesPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernAntennaAnalyzerPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-anz-page">
        <AnzHead />
        <AnzReadouts />
        <AnzToolsPanel />
        <Deferred min_height="38rem">
          <AnzChartPanel />
        </Deferred>
        <Deferred min_height="28rem">
          <AnzUsesPanel />
        </Deferred>
        <Deferred min_height="30rem">
          <AnzTipsPanel />
        </Deferred>
      </div>
    </div>
  }
}
