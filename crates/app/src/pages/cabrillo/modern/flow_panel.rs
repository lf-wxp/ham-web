//! 提交动线面板：4 步（导出 → 核对 → 提交 → 留档）+ 站外边界脚注。
//!
//! 4 条要点原文取 `CABRILLO_TIPS`（经 `core_text_tracked` 走译文词典），只有第 1 步
//! 标「本页」并在页内高亮；第 2–4 步分别标「手工 / 官网 / 本地」。面板口径
//! `4 步 · 只有第 1 步在页内` 由 `CABRILLO_TIPS` 长度派生。

use ham_web_core::cabrillo::CABRILLO_TIPS;
use leptos::prelude::*;

use super::SUBMIT_ID;
use super::flow_step::CbFlowStep;
use super::jump::SectionJumps;
use super::labels::flow_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn CbFlowPanel(jumps: SectionJumps) -> impl IntoView {
  jumps.retry_on_mount();
  let steps = (0..CABRILLO_TIPS.len())
    .map(|index| view! { <CbFlowStep index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      id=SUBMIT_ID
      tabindex="-1"
      aria_labelledby="cb-submit-title"
      title_id="cb-submit-title"
      class="md-cb-submit"
      flush=true
      title_tag=PanelTitleTag::H2
      title=TextValue::i18n("knowledge.cb-flow-title")
      meta=TextValue::from(Signal::derive(flow_meta_text))
    >
      <ol class="md-cb-flow">
        {steps}
      </ol>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.cb-flow-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
