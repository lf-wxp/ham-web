//! 03 要点面板：说明 + 发射与调谐 / 接收与低波段两列要点卡 + 读图小注。

use leptos::prelude::*;

use super::labels::tips_meta_text;
use super::tip_group::PtTipGroup;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PtTipsPanel() -> impl IntoView {
  view! {
    <ModernPanel
      class="md-pt-tips"
      title_tag=PanelTitleTag::H2
      title_id="md-pt-tips-title"
      aria_labelledby="md-pt-tips-title"
      id="md-pt-tips"
      title=TextValue::i18n("knowledge.pt-tips-title")
      meta=TextValue::from(Signal::derive(tips_meta_text))
    >
      <p class="md-pt-intro">{move || t("knowledge.pt-tips-intro")}</p>
      <div class="md-pt-field-grid">
        <PtTipGroup group="tx" />
        <PtTipGroup group="rx" />
      </div>
      <ModernPanelFoot>{move || t("knowledge.pt-tips-note")}</ModernPanelFoot>
    </ModernPanel>
  }
}
