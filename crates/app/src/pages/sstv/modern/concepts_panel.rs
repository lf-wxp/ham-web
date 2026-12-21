//! 扫描解剖面板：4 张概念图示卡（整帧 / 变频音 / 同步脉冲 / VIS 位格）+ 读图提示。
//!
//! 术语与说明逐字照录 `ham_web_core::sstv::SSTV_CONCEPTS`（经知识库词典）；
//! 编号、概念标签与图示只做呈现，不新增数据字段。

use ham_web_core::sstv::SSTV_CONCEPTS;
use leptos::prelude::*;

use super::concept_card::ConceptCard;
use super::concepts_meta_text;
use super::panel_foot::PanelFoot;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ConceptsPanel() -> impl IntoView {
  let cards = (0..SSTV_CONCEPTS.len())
    .map(|index| view! { <ConceptCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-sv-anatomy"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.sv-concepts-panel")
      meta=TextValue::from(Signal::derive(concepts_meta_text))
    >
      <div class="md-sv-concepts">{cards}</div>
      <PanelFoot>{move || t("knowledge.sv-concepts-foot")}</PanelFoot>
    </ModernPanel>
  }
}
