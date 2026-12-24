//! 02 报告链的一站：编号 / 字形 / 英文 / 站名 / 短句 / 来源标签。
//!
//! 站名、短句与来源标签取自 `WP_PATH[index]`；编号、英文与字形同在 `WP_PATH[index]` 里，
//! 只是呈现派生，原文整句仍在 01 / 03 里。

use ham_web_core::wspr::WP_PATH;
use leptos::prelude::*;

use super::step_glyph::WpStepGlyph;
use super::translated;

#[component]
pub(super) fn WpPathStep(index: usize) -> impl IntoView {
  let step = &WP_PATH[index];

  view! {
    <li class="md-wp-step" data-tone=step.tone.as_str()>
      <div class="md-wp-step-top">
        <span class="md-wp-step-no md-mono">{step.no}</span>
        <span class="md-wp-step-glyph" aria-hidden="true">
          <WpStepGlyph kind=step.glyph />
        </span>
        <span class="md-wp-step-en md-mono">{step.en}</span>
      </div>
      <h3>{translated(step.title)}</h3>
      <p>{translated(step.text)}</p>
      <span class="md-wp-step-src md-mono">{translated(step.src)}</span>
    </li>
  }
}
