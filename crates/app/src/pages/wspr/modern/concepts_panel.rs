//! 01 核心概念面板：三张概念卡横向成链（`<1024` 纵向成链）。
//!
//! 面板口径只留可读计数 `3 条`；术语与说明逐字，读法键只摘原文里的词与数字。

use ham_web_core::wspr::WSPR_CONCEPTS;
use leptos::prelude::*;

use super::concept_card::WpConceptCard;
use super::item_count_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn WpConceptsPanel() -> impl IntoView {
  let cards = (0..WSPR_CONCEPTS.len())
    .map(|index| view! { <WpConceptCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-wp-concepts"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-wp-concepts-title"
      aria_labelledby="md-wp-concepts-title"
      title=TextValue::i18n("knowledge.ms-concepts-title")
      meta=TextValue::from(Signal::derive(|| item_count_text(WSPR_CONCEPTS.len())))
    >
      <div class="md-wp-concept-grid">{cards}</div>
      <ModernPanelFoot style=PanelFootStyle::Spaced>
        {move || t("knowledge.wspr-concepts-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
