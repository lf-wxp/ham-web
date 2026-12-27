//! 02 校准门面板：导语 + 左侧校准定义与流程 01 原文 + 右侧 SOLT 四件套与三条复校触发。
//!
//! 两段原文（核心概念 05 与流程 01）沿用 01 的概念卡与 `STEP 01` 流程卡样式；右侧门只把
//! SOLT 括注拆成四件套、把流程 01 的三个条件拆成三行扫读，整句仍留在左侧。

use ham_web_core::vna::{vna_concept_index, vna_step_index};
use leptos::prelude::*;

use super::cal_gate::VnaCalGate;
use super::cal_step_card::VnaCalStepCard;
use super::concept_card::VnaConceptCard;
use super::labels::cal_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn VnaCalPanel() -> impl IntoView {
  let concept = vna_concept_index("cal");
  let step = vna_step_index("cal");

  view! {
    <ModernPanel
      class="md-vna-cal"
      title_tag=PanelTitleTag::H2
      title_id="md-vna-cal-title"
      aria_labelledby="md-vna-cal-title"
      id="md-vna-cal"
      title=TextValue::i18n("knowledge.vna-cal-title")
      meta=TextValue::from(Signal::derive(cal_meta_text))
    >
      <p class="md-vna-panel-intro">{move || t("knowledge.vna-cal-intro")}</p>
      <div class="md-vna-cal-body">
        <div class="md-vna-cal-text">
          {concept.map(|index| view! { <VnaConceptCard index=index /> })}
          {step.map(|index| view! { <VnaCalStepCard index=index /> })}
        </div>
        <VnaCalGate />
      </div>
    </ModernPanel>
  }
}
