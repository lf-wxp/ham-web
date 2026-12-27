//! 现代风线材与连接器页：页头（接头剖面 + 五步速览）→ 4 项读数 → 01 接头册 →
//! 02 电缆册 → 03 工艺台 → 04 故障台。
//!
//! 页头、读数与 01 接头册在首屏同步挂载；02、03、04 在首屏以下，各自包 `Deferred`
//! 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。
//! 页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加，不画进页面。
//! 本页不是 `KnowledgePage`，`crates/core` 原文的词典在派发前由 `mod.rs` 挂一次。

use leptos::prelude::*;

use super::cables_panel::CnCablesPanel;
use super::connectors_panel::CnConnectorsPanel;
use super::faults_panel::CnFaultsPanel;
use super::head::CnHead;
use super::readouts::CnReadouts;
use super::work_panel::CnWorkPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernConnectorsPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-cn-page">
        <CnHead />
        <CnReadouts />
        <CnConnectorsPanel />
        <Deferred min_height="60rem">
          <CnCablesPanel />
        </Deferred>
        <Deferred min_height="50rem">
          <CnWorkPanel />
        </Deferred>
        <Deferred min_height="23rem">
          <CnFaultsPanel />
        </Deferred>
      </div>
    </div>
  }
}
