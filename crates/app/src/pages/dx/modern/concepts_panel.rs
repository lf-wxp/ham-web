//! 01 核心概念面板：4 张通道卡（双列，`<720` 单列）。
//!
//! 面板走 `ModernPanel` 默认正文内距（不写 `flush`）；四张卡按 `DX_CONCEPTS` 顺序排，
//! 读法键、通道标签与迷你字形只服务扫读，原文整句仍在卡内。

use ham_web_core::dx::DX_CONCEPTS;
use leptos::prelude::*;

use super::concept_card::DxConceptCard;
use super::labels::concepts_meta_text;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn DxConceptsPanel() -> impl IntoView {
  view! {
    <ModernPanel
      title_tag=PanelTitleTag::H2
      title_id="md-dx-concepts-title"
      aria_labelledby="md-dx-concepts-title"
      id="md-dx-concepts"
      title=TextValue::i18n("knowledge.ms-concepts-title")
      meta=TextValue::from(Signal::derive(concepts_meta_text))
    >
      <div class="md-dx-concept-grid">
        {(0..DX_CONCEPTS.len())
          .map(|index| view! { <DxConceptCard index=index /> })
          .collect_view()}
      </div>
    </ModernPanel>
  }
}
