//! 现代风天线调试页：页头（扫频示意）→ 4 项读数 → 01 调试流程 → 02 调试要点。
//!
//! 页头、读数与 01 调试流程在首屏同步挂载；02 调试要点在首屏以下，
//! 包 `Deferred` 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。
//! 页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加，不画进页面。
//! 本页不是 `KnowledgePage`，`crates/core` 原文的词典在组件体里用 `data::use_knowledge_i18n()` 挂一次。

use leptos::prelude::*;

use super::head::AtHead;
use super::loop_panel::AtLoopPanel;
use super::readouts::AtReadouts;
use super::tips_panel::AtTipsPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernAntennaTuningPage() -> impl IntoView {
  // 现代风不走 `KnowledgePage` 外壳，渲染 crates/core 原文前在这里挂一次词典拉取。
  crate::data::use_knowledge_i18n();
  view! {
    <div class="md-root">
      <div class="md-page md-at-page">
        <AtHead />
        <AtReadouts />
        <AtLoopPanel />
        <Deferred min_height="18rem">
          <AtTipsPanel />
        </Deferred>
      </div>
    </div>
  }
}
