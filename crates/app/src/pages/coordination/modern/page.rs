//! 现代风频率协调页：页头（协调链）→ 01 概念台 → 02 层级梯 → 03 区际矩阵 →
//! 04 三条流程 → 05 要点与边界。

use leptos::prelude::*;

use super::concepts_panel::ConceptsPanel;
use super::flows_panel::FlowsPanel;
use super::guard_panel::GuardPanel;
use super::head::CoHead;
use super::ladder_panel::LadderPanel;
use super::matrix_panel::MatrixPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernCoordinationPage() -> impl IntoView {
  // 页头与 01 概念台在首屏可见；02–05 各自排任务，按三语实测下限占位。
  view! {
    <div class="md-root">
      <div class="md-page md-co-page">
        <CoHead />
        <ConceptsPanel />
        <Deferred min_height="25rem">
          <LadderPanel />
        </Deferred>
        <Deferred min_height="30rem">
          <MatrixPanel />
        </Deferred>
        <Deferred min_height="43rem">
          <FlowsPanel />
        </Deferred>
        <Deferred min_height="19rem">
          <GuardPanel />
        </Deferred>
      </div>
    </div>
  }
}
