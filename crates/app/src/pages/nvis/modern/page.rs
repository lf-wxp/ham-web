//! 现代风 NVIS 页：页头（天顶覆盖盘 + 三格读数）→ 01 垂直路径 → 02 频率窗口 →
//! 03 低架天线 → 04 应用与要点。
//!
//! 页头与 01 垂直路径在首屏同步挂载；02、03、04 在首屏以下，各自包 `Deferred`
//! 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。
//! 页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加，不画进页面。
//! 本页不是 `KnowledgePage`，`crates/core` 原文的词典在派发前由 `mod.rs` 挂一次。

use leptos::prelude::*;

use super::freq_panel::NvisFreqPanel;
use super::head::NvisHead;
use super::low_panel::NvisLowPanel;
use super::notes_panel::NvisNotesPanel;
use super::path_panel::NvisPathPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernNvisPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-nvis-page">
        <NvisHead />
        <NvisPathPanel />
        <Deferred min_height="18rem">
          <NvisFreqPanel />
        </Deferred>
        <Deferred min_height="18rem">
          <NvisLowPanel />
        </Deferred>
        <Deferred min_height="23rem">
          <NvisNotesPanel />
        </Deferred>
      </div>
    </div>
  }
}
