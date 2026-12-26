//! 04 增益口径面板：导语 + 双刻度与地面反射两栏 + 三张测量卡 + 三组概念 +
//! 要点 + 读图注。

use ham_web_core::antenna_topics::ATP_TOPICS;
use leptos::prelude::*;

use super::gain_ruler::AtpGainRuler;
use super::labels::{panel_meta_text, section_foot_key, section_lead_key};
use super::methods::AtpMethods;
use super::reflection::AtpReflection;
use super::register::AtpRegister;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AtpGainPanel() -> impl IntoView {
  let Some(topic) = ATP_TOPICS.get(3) else {
    return ().into_any();
  };
  let (Some(lead_key), Some(foot_key)) = (section_lead_key(3), section_foot_key(3)) else {
    return ().into_any();
  };

  view! {
    <ModernPanel
      class="md-atp-gain"
      title_tag=PanelTitleTag::H2
      title_id="md-atp-gain-title"
      aria_labelledby="md-atp-gain-title"
      id="md-atp-gain"
      title=TextValue::i18n("knowledge.antenna-topics-gain")
      meta=TextValue::from(Signal::derive(move || panel_meta_text(topic)))
    >
      <p class="md-atp-intro">{move || t(lead_key)}</p>
      <div class="md-atp-rig md-atp-rig--two">
        <div class="md-atp-rig-cell">
          <AtpGainRuler />
        </div>
        <div class="md-atp-rig-cell">
          <AtpReflection />
        </div>
      </div>
      <AtpMethods />
      <AtpRegister topic=topic topic_index=3 />
      <ModernPanelFoot>{move || t(foot_key)}</ModernPanelFoot>
    </ModernPanel>
  }
  .into_any()
}
