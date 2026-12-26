//! 现代风天线农场规划页：页头（台站总图）→ 4 项读数 → 01 规划要素 → 02 实践要点。
//!
//! 页头、读数与 01 规划要素在首屏同步挂载；02 实践要点在首屏以下，
//! 包 `Deferred` 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。
//! 页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加，不画进页面。
//! 本页不是 `KnowledgePage`，`crates/core` 原文的词典在组件体里用 `data::use_knowledge_i18n()` 挂一次。

use leptos::prelude::*;

use super::head::AfHead;
use super::ledger_panel::AfLedgerPanel;
use super::readouts::AfReadouts;
use super::tips_panel::AfTipsPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernAntennaFarmPage() -> impl IntoView {
  // 现代风不走 `KnowledgePage` 外壳，渲染 crates/core 原文前在这里挂一次词典拉取。
  crate::data::use_knowledge_i18n();
  view! {
    <div class="md-root">
      <div class="md-page md-af-page">
        <AfHead />
        <AfReadouts />
        <AfLedgerPanel />
        <Deferred min_height="24rem">
          <AfTipsPanel />
        </Deferred>
      </div>
    </div>
  }
}
