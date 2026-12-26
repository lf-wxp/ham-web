//! 03 对数周期天线（LPDA）面板：导语 + 楔形与算例两栏 + 模型条 + 两组概念 +
//! 要点 + 读图注。

use ham_web_core::antenna_topics::ATP_TOPICS;
use leptos::prelude::*;

use super::labels::{lpda_meta_text, section_foot_key, section_lead_key};
use super::lpda_read::AtpLpdaRead;
use super::lpda_vs::AtpLpdaVs;
use super::model_bar::AtpModelBar;
use super::register::AtpRegister;
use super::wedge::AtpWedge;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AtpLpdaPanel() -> impl IntoView {
  let Some(topic) = ATP_TOPICS.get(2) else {
    return ().into_any();
  };
  let (Some(lead_key), Some(foot_key)) = (section_lead_key(2), section_foot_key(2)) else {
    return ().into_any();
  };

  view! {
    <ModernPanel
      class="md-atp-lpda"
      title_tag=PanelTitleTag::H2
      title_id="md-atp-lpda-title"
      aria_labelledby="md-atp-lpda-title"
      id="md-atp-lpda"
      title=TextValue::i18n("knowledge.antenna-topics-lpda")
      meta=TextValue::from(Signal::derive(lpda_meta_text))
    >
      <p class="md-atp-intro">{move || t(lead_key)}</p>
      <div class="md-atp-rig md-atp-rig--lpda">
        <div class="md-atp-rig-cell">
          <AtpWedge />
        </div>
        <div class="md-atp-rig-cell">
          <div class="md-atp-rig-head">
            <span>{move || t("knowledge.atp-lpda-title")}</span>
            <span class="md-mono">{move || t("knowledge.atp-lpda-range")}</span>
          </div>
          <AtpLpdaRead />
          <AtpLpdaVs />
        </div>
      </div>
      <AtpModelBar />
      <AtpRegister topic=topic topic_index=2 />
      <ModernPanelFoot>{move || t(foot_key)}</ModernPanelFoot>
    </ModernPanel>
  }
  .into_any()
}
