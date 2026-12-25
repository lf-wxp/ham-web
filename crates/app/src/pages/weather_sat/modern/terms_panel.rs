//! 术语面板：2×2 四张术语卡（整段图像 / 数字位 / 短波传真 / 四臂螺旋）+ 读图提示。

use ham_web_core::weather_sat::WEATHER_CONCEPTS;
use leptos::prelude::*;

use super::term_card::TermCard;
use super::terms_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn TermsPanel() -> impl IntoView {
  let cards = (0..WEATHER_CONCEPTS.len())
    .map(|index| view! { <TermCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ws-terms"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.ws-terms-panel")
      meta=TextValue::from(Signal::derive(terms_meta_text))
    >
      <div class="md-ws-term-grid">{cards}</div>
      <ModernPanelFoot>{move || t("knowledge.ws-terms-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
