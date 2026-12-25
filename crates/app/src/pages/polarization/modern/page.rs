//! 现代风天线极化页：页头（波前仪）→ 01 四类极化 → 02 极化匹配 → 03 判断四问。
//!
//! 页头与 01 四类极化在首屏可见，同步挂载；02 极化匹配与 03 判断四问在首屏以下，
//! 各自包 `Deferred` 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。

use leptos::prelude::*;

use super::align_panel::PolAlignPanel;
use super::chain_panel::PolChainPanel;
use super::head::PolHead;
use super::types_panel::PolTypesPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernPolarizationPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-pol-page">
        <PolHead />
        <PolTypesPanel />
        <Deferred min_height="25rem">
          <PolAlignPanel />
        </Deferred>
        <Deferred min_height="15rem">
          <PolChainPanel />
        </Deferred>
      </div>
    </div>
  }
}
