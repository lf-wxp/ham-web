//! 现代风 IOTA 页面根：页头（岛组档案读数 + 示意印记）→ 01 核心概念 →
//! （首帧后）02 参与要点。
//!
//! 页头与 01 核心概念在首屏同步挂载；02 参与要点在首屏以下，包一层 `Deferred`
//! 让出首帧（占位取三语 × 多档宽度实测高度的下限，见
//! `docs/engineering/performance.md` §2）。页尾「自测 3 题」与「相关主题 3 条」由路由
//! 外壳追加，页面本身不画。

use leptos::prelude::*;

use super::concepts_panel::IotaConceptsPanel;
use super::head::IotaHead;
use super::notes_panel::IotaNotesPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernIotaPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-iota-page">
        <IotaHead />
        <IotaConceptsPanel />
        <Deferred min_height="22rem">
          <IotaNotesPanel />
        </Deferred>
      </div>
    </div>
  }
}
