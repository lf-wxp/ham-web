//! 固定带宽下的 SF 阶梯：金色表示该示例中建议开启低速率优化的档位。

use ham_web_core::lora_knowledge::{SF_EXAMPLE_BW_KHZ, SF_STEPS};
use leptos::prelude::*;

use super::sf_aria_text;
use crate::i18n::tf;
use crate::kit_modern::flag_attr;

#[component]
pub(super) fn SfGlyph() -> impl IntoView {
  let steps = SF_STEPS
    .iter()
    .enumerate()
    .map(|(index, step)| {
      let bar_style = format!("--h:{}px", 18 + index * 8);
      view! {
        <div class="md-lor-sf-step" data-low=flag_attr(step.low_rate())>
          <span class="md-lor-sf-chips md-mono">{step.chips}</span>
          <span class="md-lor-sf-bar" style=bar_style></span>
          <span class="md-lor-sf-label md-mono">{format!("SF{}", step.sf)}</span>
          <span class="md-lor-sf-speed md-mono">{step.speed}</span>
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-lor-sf" role="img" aria-label=Signal::derive(sf_aria_text)>
      <div class="md-lor-sf-head">
        <div class="md-lor-sf-ends-row">
          <span class="md-lor-sf-ends md-mono">
            {move || {
              let label = format!("SF{}", SF_STEPS[0].sf);
              tf("knowledge.lor-sf-end-fast", &[&label])
            }}
          </span>
          <span class="md-lor-sf-ends md-mono">
            {move || {
              let label = format!("SF{}", SF_STEPS[SF_STEPS.len() - 1].sf);
              tf("knowledge.lor-sf-end-far", &[&label])
            }}
          </span>
        </div>
        <span class="md-lor-sf-axis md-mono">
          {move || tf("knowledge.lor-sf-axis", &[&SF_EXAMPLE_BW_KHZ.to_string()])}
        </span>
      </div>
      <div class="md-lor-sf-plot">{steps}</div>
    </div>
  }
}
