//! 03 测量四法面板：导语 + 2×2 四张步骤卡（测天线 / 测滤波器 / 测馈线 / 读数）。
//!
//! 四张卡取 `vna_procedure_indices()`（流程 02–05，跳过 01 校准——它由 02 校准门承担），
//! 每张卡带一张只复述原文关系的小图；不新增「开始测量」按钮或读数。

use ham_web_core::vna::vna_procedure_indices;
use leptos::prelude::*;

use super::labels::proc_meta_text;
use super::step_card::VnaStepCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn VnaProcPanel() -> impl IntoView {
  let cards = vna_procedure_indices()
    .into_iter()
    .map(|index| view! { <VnaStepCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-vna-proc-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-vna-proc-title"
      aria_labelledby="md-vna-proc-title"
      id="md-vna-proc"
      title=TextValue::i18n("knowledge.vna-proc-title")
      meta=TextValue::from(Signal::derive(proc_meta_text))
    >
      <p class="md-vna-panel-intro">{move || t("knowledge.vna-proc-intro")}</p>
      <div class="md-vna-step-grid">{cards}</div>
    </ModernPanel>
  }
}
