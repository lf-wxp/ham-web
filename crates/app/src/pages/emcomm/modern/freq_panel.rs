//! 03 应急频率面板：金色警示条 + 三个波段（VHF / UHF / HF）+ 脚注。
//!
//! 波段分组按 `EMCOMM_BAND_ORDER` 与 `EMCOMM_FREQ_META` 派生；面板走 `ModernPanel` 默认
//! 正文内距，警示条 / 波段网格 / 脚注不再额外加外层内距。频点只复述原文，不是完整波段规划。

use ham_web_core::emcomm::EMCOMM_BAND_ORDER;
use leptos::prelude::*;

use super::band_card::EmcommBandCard;
use super::caveat_strip::EmcommCaveatStrip;
use super::labels::{freq_foot_text, freq_meta_text};
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn EmcommFreqPanel() -> impl IntoView {
  let bands = EMCOMM_BAND_ORDER
    .iter()
    .map(|&band| view! { <EmcommBandCard band=band /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ew-freq-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-ew-freq-title"
      aria_labelledby="md-ew-freq-title"
      id="md-ew-freq"
      title=TextValue::i18n("knowledge.emcomm-freq-title")
      meta=TextValue::from(Signal::derive(freq_meta_text))
    >
      <EmcommCaveatStrip />
      <div class="md-ew-bands">{bands}</div>
      <ModernPanelFoot>{move || freq_foot_text()}</ModernPanelFoot>
    </ModernPanel>
  }
}
