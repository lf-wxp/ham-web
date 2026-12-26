//! 02 天线陷阱面板：导语 + 谐振曲线与四种替代做法两栏 + 两组概念 + 要点 + 读图注。

use ham_web_core::antenna_topics::ATP_TOPICS;
use leptos::prelude::*;

use super::labels::{choice_count_text, panel_meta_text, section_foot_key, section_lead_key};
use super::register::AtpRegister;
use super::trap_choices::AtpTrapChoices;
use super::trap_curve::AtpTrapCurve;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AtpTrapPanel() -> impl IntoView {
  let Some(topic) = ATP_TOPICS.get(1) else {
    return ().into_any();
  };
  let (Some(lead_key), Some(foot_key)) = (section_lead_key(1), section_foot_key(1)) else {
    return ().into_any();
  };

  view! {
    <ModernPanel
      class="md-atp-trap"
      title_tag=PanelTitleTag::H2
      title_id="md-atp-trap-title"
      aria_labelledby="md-atp-trap-title"
      id="md-atp-trap"
      title=TextValue::i18n("knowledge.antenna-topics-trap")
      meta=TextValue::from(Signal::derive(move || panel_meta_text(topic)))
    >
      <p class="md-atp-intro">{move || t(lead_key)}</p>
      <div class="md-atp-rig md-atp-rig--two">
        <div class="md-atp-rig-cell">
          <AtpTrapCurve />
        </div>
        <div class="md-atp-rig-cell">
          <div class="md-atp-rig-head">
            <span>{move || t("knowledge.atp-choices-title")}</span>
            <span class="md-mono">{move || choice_count_text()}</span>
          </div>
          <AtpTrapChoices />
        </div>
      </div>
      <AtpRegister topic=topic topic_index=1 />
      <ModernPanelFoot>{move || t(foot_key)}</ModernPanelFoot>
    </ModernPanel>
  }
  .into_any()
}
