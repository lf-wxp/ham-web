//! 现代风天线建模软件页：页头（建模链路）→ 4 项读数 → 01 方向图台 → 02 三联尺寸估算 →
//! 03 软件与流程 → 04 要点与工具。
//!
//! 页头、读数与 01 方向图台在首屏同步挂载；02、03、04 在首屏以下，各自包 `Deferred`
//! 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。
//! 页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加，不画进页面。
//! 本页不是 `KnowledgePage`，`crates/core` 原文的词典在组件体里用 `data::use_knowledge_i18n()` 挂一次。

use leptos::prelude::*;

use super::estimate_panel::AmtEstimatePanel;
use super::head::AmtHead;
use super::notes_panel::AmtNotesPanel;
use super::readouts::AmtReadouts;
use super::scope_panel::AmtScopePanel;
use super::software_panel::AmtSoftwarePanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernAntennaModelingPage() -> impl IntoView {
  // 现代风不走 `KnowledgePage` 外壳，渲染 crates/core 原文前在这里挂一次词典拉取。
  crate::data::use_knowledge_i18n();
  view! {
    <div class="md-root">
      <div class="md-page md-amt-page">
        <AmtHead />
        <AmtReadouts />
        <AmtScopePanel />
        <Deferred min_height="42rem">
          <AmtEstimatePanel />
        </Deferred>
        <Deferred min_height="23rem">
          <AmtSoftwarePanel />
        </Deferred>
        <Deferred min_height="19rem">
          <AmtNotesPanel />
        </Deferred>
      </div>
    </div>
  }
}
