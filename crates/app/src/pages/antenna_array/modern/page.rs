//! 现代风天线阵列与相控阵页：页头（孔径示意）→ 4 项读数 → 01 原理链 →
//! 02 五型图谱 → 03 设计要点。
//!
//! 页头、读数与 01 原理链在首屏可见，同步挂载；02 五型图谱与 03 设计要点在首屏以下，
//! 各自包 `Deferred` 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。

use leptos::prelude::*;

use super::alignment_panel::AlignmentPanel;
use super::atlas_panel::AtlasPanel;
use super::concept_chain::ConceptChain;
use super::head::AaHead;
use super::readouts::AaReadouts;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernAntennaArrayPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-aa-page">
        <AaHead />
        <AaReadouts />
        <ConceptChain />
        <Deferred min_height="49rem">
          <AtlasPanel />
        </Deferred>
        <Deferred min_height="36rem">
          <AlignmentPanel />
        </Deferred>
      </div>
    </div>
  }
}
