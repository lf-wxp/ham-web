//! 现代风 DX 页面根：页头（三读数 + 分裂台）→ 01 核心概念 →（首帧后）02 追台四拍。
//!
//! 页头与 01 核心概念在首屏同步挂载；02 追台四拍在首屏以下，包一层 `Deferred`
//! 让出首帧（占位取三语 × 多档宽度实测高度的下限，见
//! `docs/engineering/performance.md` §2）。页尾「自测 3 题」与「相关主题 3 条」由路由
//! 外壳追加，页面本身不画。

use leptos::prelude::*;

use super::concepts_panel::DxConceptsPanel;
use super::head::DxHead;
use super::sequence_panel::DxSequencePanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernDxPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-dx-page">
        <DxHead />
        <DxConceptsPanel />
        <Deferred min_height="30rem">
          <DxSequencePanel />
        </Deferred>
      </div>
    </div>
  }
}
