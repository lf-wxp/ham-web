//! 01 垂直天线与地网面板：导语 + 三栏仪器（效率双读数 / 下垂地网 / 根数尺）+
//! 两组概念 + 要点 + 读图注。

use ham_web_core::antenna_topics::ATP_TOPICS;
use leptos::prelude::*;

use super::droop_figure::AtpDroopFigure;
use super::eff_figure::AtpEffFigure;
use super::labels::{panel_meta_text, section_foot_key, section_lead_key};
use super::radial_figure::AtpRadialFigure;
use super::register::AtpRegister;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AtpVerticalPanel() -> impl IntoView {
  let Some(topic) = ATP_TOPICS.first() else {
    return ().into_any();
  };
  let (Some(lead_key), Some(foot_key)) = (section_lead_key(0), section_foot_key(0)) else {
    return ().into_any();
  };

  view! {
    <ModernPanel
      class="md-atp-vertical"
      title_tag=PanelTitleTag::H2
      title_id="md-atp-vertical-title"
      aria_labelledby="md-atp-vertical-title"
      id="md-atp-vertical"
      title=TextValue::i18n("knowledge.antenna-topics-vertical")
      meta=TextValue::from(Signal::derive(move || panel_meta_text(topic)))
    >
      <p class="md-atp-intro">{move || t(lead_key)}</p>
      <div class="md-atp-rig md-atp-rig--three">
        <div class="md-atp-rig-cell">
          <div class="md-atp-rig-head">
            <span>{move || t("knowledge.atp-eff-title")}</span>
            <span class="md-mono">{move || t("knowledge.atp-eff-formula")}</span>
          </div>
          <AtpEffFigure />
        </div>
        <div class="md-atp-rig-cell">
          <div class="md-atp-rig-head">
            <span>{move || t("knowledge.atp-droop-title")}</span>
            <span class="md-mono">{move || t("knowledge.atp-droop-meta")}</span>
          </div>
          <AtpDroopFigure />
        </div>
        <div class="md-atp-rig-cell">
          <div class="md-atp-rig-head">
            <span>{move || t("knowledge.atp-radial-title")}</span>
            <span class="md-mono">{move || t("knowledge.atp-radial-meta")}</span>
          </div>
          <AtpRadialFigure />
        </div>
      </div>
      <AtpRegister topic=topic topic_index=0 />
      <ModernPanelFoot>{move || t(foot_key)}</ModernPanelFoot>
    </ModernPanel>
  }
  .into_any()
}
