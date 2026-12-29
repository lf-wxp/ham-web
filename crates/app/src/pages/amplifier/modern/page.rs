//! 现代风功率放大器页面根：页头（末级功放台 + 三步读法）→ 4 项读数 →
//! 01 核心概念 →（首帧后）02 使用要点。
//!
//! 页头、读数与 01 在首屏同步挂载；02 在首屏以下，包 `Deferred` 让出首帧
//! （占位取三语 × 多档宽度实测高度的下限，见 `docs/engineering/performance.md` §2）。
//! 页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加，页面本身不画。

use leptos::prelude::*;

use super::concepts_panel::AmpConceptsPanel;
use super::head::AmpHead;
use super::readouts::AmpReadouts;
use super::tips_panel::AmpTipsPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernAmplifierPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-amp-page">
        <AmpHead />
        <AmpReadouts />
        <AmpConceptsPanel />
        <Deferred min_height="24rem">
          <AmpTipsPanel />
        </Deferred>
      </div>
    </div>
  }
}
