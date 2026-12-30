//! 01 核心概念：4 张落点卡（C1–C4：术语 / 说明 / 车上落点 / 关键行）。
//!
//! 四条顺序照 `MOBILE_CONCEPTS` / `MOB_CONCEPT_META`；术语与说明逐字经 `kt_tracked`
//! 走知识库词典，落点与关键行映射到三语词条；C1–C4 与页头安装图上的标记对应。

use ham_web_core::mobile::MOB_CONCEPT_META;
use leptos::prelude::*;

use super::concept_card::MobConceptCard;
use super::labels::concepts_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn MobConceptsPanel() -> impl IntoView {
  let cards = (0..MOB_CONCEPT_META.len())
    .map(|index| view! { <MobConceptCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-mob-concepts-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-mob-concepts-title"
      aria_labelledby="md-mob-concepts-title"
      id="md-mob-concepts"
      title=TextValue::i18n("knowledge.ms-concepts-title")
      meta=TextValue::from(Signal::derive(concepts_meta_text))
    >
      <p class="md-mob-intro-p">{move || t("knowledge.mob-concepts-intro")}</p>
      <div class="md-mob-concepts">{cards}</div>
    </ModernPanel>
  }
}
