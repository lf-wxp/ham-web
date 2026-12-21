//! 现代风 SSTV 慢扫描电视页：页头（接收屏 + 四概念索引）→ 扫描解剖 →
//! 模式尺 → 波段梯 / 接收条。

use leptos::prelude::*;

use super::bands_panel::BandsPanel;
use super::concepts_panel::ConceptsPanel;
use super::head::SstvHead;
use super::modes_panel::ModesPanel;
use super::notes_panel::NotesPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernSstvPage() -> impl IntoView {
  // 页头与扫描解剖在首屏可见；模式尺、波段梯与接收条各自排任务，按三语实测下限占位，
  // 避免顶动页尾自测。
  view! {
    <div class="md-root">
      <div class="md-page md-sv-page">
        <SstvHead />
        <ConceptsPanel />
        <Deferred min_height="67rem">
          <ModesPanel />
        </Deferred>
        <div class="md-sv-deck">
          <Deferred min_height="20rem">
            <BandsPanel />
          </Deferred>
          <Deferred min_height="17rem">
            <NotesPanel />
          </Deferred>
        </div>
      </div>
    </div>
  }
}
