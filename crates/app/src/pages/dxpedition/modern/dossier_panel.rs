//! 01 远征任务书面板：D1 宽卡 + D2–D5 2×2。
//!
//! 面板走 `ModernPanel` 默认正文内距（不写 `flush`）；五张卡按 `DXPED_CONCEPTS` 顺序排，
//! 读序是「是什么 → 为什么追 → 谁在做 → 谁出钱 → 怎么确认」。

use ham_web_core::dxpedition::DXPED_CONCEPTS;
use leptos::prelude::*;

use super::concept_card::DxpConceptCard;
use super::labels::dossier_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn DxpDossierPanel() -> impl IntoView {
  view! {
    <ModernPanel
      title_tag=PanelTitleTag::H2
      title_id="md-dxp-dossier-title"
      aria_labelledby="md-dxp-dossier-title"
      id="md-dxp-dossier"
      class="md-dxp-dossier"
      title=TextValue::i18n("knowledge.dxp-dossier-title")
      meta=TextValue::from(Signal::derive(dossier_meta_text))
    >
      <p class="md-dxp-panel-intro">{move || t("knowledge.dxp-dossier-intro")}</p>
      <div class="md-dxp-grid">
        {(0..DXPED_CONCEPTS.len())
          .map(|index| view! { <DxpConceptCard index=index /> })
          .collect_view()}
      </div>
    </ModernPanel>
  }
}
