//! 03 模型交接面板：说明 + 四步流程 + 4 行模型台账。

use leptos::prelude::*;

use super::flow::AdFlow;
use super::labels::handoff_meta_text;
use super::models::AdModels;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AdHandoffPanel() -> impl IntoView {
  view! {
    <ModernPanel
      class="md-ad-handoff"
      title_tag=PanelTitleTag::H2
      title_id="md-ad-handoff-title"
      aria_labelledby="md-ad-handoff-title"
      id="md-ad-handoff"
      title=TextValue::i18n("knowledge.ad-handoff-title")
      meta=TextValue::from(Signal::derive(handoff_meta_text))
    >
      <p class="md-ad-intro">{move || t("knowledge.ad-handoff-intro")}</p>
      <AdFlow />
      <AdModels />
    </ModernPanel>
  }
}
