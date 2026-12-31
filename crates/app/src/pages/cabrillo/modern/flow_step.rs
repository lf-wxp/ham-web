//! 提交动线的一步：序号 + 归属标签（本页 / 手工 / 官网 / 本地）+ 标题 + 要点原文 + 一行注。
//!
//! 第 1 步（导出）带 `data-tone="accent"` 与淡洗底；要点原文取 `CABRILLO_TIPS[index]`。

use ham_web_core::cabrillo::CABRILLO_TIPS;
use leptos::prelude::*;

use super::labels::{flow_step, pad2};
use crate::i18n::t;

#[component]
pub(super) fn CbFlowStep(index: usize) -> impl IntoView {
  let step = flow_step(index);
  let tip = CABRILLO_TIPS[index];
  let tone = step.tone;
  view! {
    <li class="md-cb-flow-step" data-tone=tone>
      <div class="md-cb-flow-top">
        <span class="md-cb-flow-no md-mono">{pad2(index + 1)}</span>
        <span class="md-cb-flow-who">{move || t(step.who)}</span>
      </div>
      <h3 class="md-cb-flow-title">{move || t(step.title)}</h3>
      <p class="md-cb-flow-tip">{move || crate::data::core_text_tracked(tip)}</p>
      <span class="md-cb-flow-note">{move || t(step.note)}</span>
    </li>
  }
}
