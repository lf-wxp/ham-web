//! 现代风 WSPR 页：页头（1 mW 链路仪）→ 01 三概念链 → 02 报告链四站 →
//! 03 功率下限 + 四行要点。
//!
//! 页头与 01 在首屏可见，同步挂载；02 / 03 在首屏以下，各自包 `Deferred` 让出首帧，
//! 占位高度取三语实测下限（见 `docs/engineering/performance.md` §2）。

use leptos::prelude::*;

use super::concepts_panel::WpConceptsPanel;
use super::head::WpHead;
use super::ops_panel::WpOpsPanel;
use super::path_panel::WpPathPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernWsprPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-wp-page">
        <WpHead />
        <WpConceptsPanel />
        <Deferred min_height="15rem">
          <WpPathPanel />
        </Deferred>
        <Deferred min_height="22rem">
          <WpOpsPanel />
        </Deferred>
      </div>
    </div>
  }
}
