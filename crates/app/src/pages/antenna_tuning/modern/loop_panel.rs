//! 01 调试流程面板：说明 + 四步闭环条 + 回路说明 + 四条步骤（每步读法与小图）。
//!
//! 步骤词名与说明逐字取自 `TUNING_STEPS`（经 `kt_tracked` 挂词典）；序号取自 `TUNING_STEP_META`，
//! 小图只画本步关系，不承担读数。

use ham_web_core::antenna_tuning::{TUNING_STEP_META, TUNING_STEPS};
use leptos::prelude::*;

use super::labels::{
  loop_aria_text, loop_intro_text, loop_meta_text, loop_return_text, step_name_text,
  steps_aria_text,
};
use super::step_row::AtStepRow;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AtLoopPanel() -> impl IntoView {
  let nodes = TUNING_STEP_META
    .iter()
    .enumerate()
    .map(|(index, meta)| {
      view! {
        <li class="md-at-loop-node" data-tone=meta.tone>
          <b class="md-at-loop-no md-mono">{meta.no}</b>
          <span>{move || step_name_text(index)}</span>
        </li>
      }
    })
    .collect_view();
  let steps = (0..TUNING_STEPS.len())
    .map(|index| view! { <AtStepRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-at-loop-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-at-loop-title"
      aria_labelledby="md-at-loop-title"
      id="md-at-loop"
      title=TextValue::i18n("knowledge.at-loop-title")
      meta=TextValue::from(Signal::derive(loop_meta_text))
    >
      <p class="md-at-panel-intro">{move || loop_intro_text()}</p>
      <ol class="md-at-loop" aria-label=loop_aria_text>
        {nodes}
      </ol>
      <p class="md-at-loop-return">
        <span class="md-mono" aria-hidden="true">"↺"</span>
        {move || loop_return_text()}
      </p>
      <ol class="md-at-steps" aria-label=steps_aria_text>
        {steps}
      </ol>
    </ModernPanel>
  }
}
