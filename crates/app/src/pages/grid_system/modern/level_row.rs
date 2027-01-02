//! 层级账簿一行：编号 / 位数 / 层级名 + 英文 + 用途标签 + 示例 chip + 精度整句 + pips。
//!
//! 精度整句经 `kt_tracked` 逐字取 core 原文；4 位是交换标准，8 位示例缺席。

use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::{
  bits_unit_text, example_empty_text, level, level_bit_text, level_bits_count_text, level_en_text,
  level_example, level_is_standard, level_name_text, level_tone, level_use_text, standard_text,
};
use super::pips::GrPips;
use crate::data::kt_tracked;

#[component]
pub(super) fn GrLevelRow(index: usize) -> impl IntoView {
  let tone = level_tone(index);
  let standard = level_is_standard(index);
  let en = level_en_text(index);
  let bit = level_bit_text(index);
  let example = level_example(index);
  let (_, _, precision) = level(index);

  let example_node = if example.is_empty() {
    view! {
      <span class="md-gr-example md-gr-example-empty md-mono">
        {move || example_empty_text()}
      </span>
    }
    .into_any()
  } else {
    view! { <span class="md-gr-example md-mono">{example}</span> }.into_any()
  };

  view! {
    <li class="md-gr-level" data-tone=tone data-standard=standard.then_some("1")>
      <span class="md-gr-level-no md-mono" aria-hidden="true">{format_ordinal(index)}</span>
      <span class="md-gr-level-bits">
        <b class="md-mono">{bit}</b>
        <i>{move || bits_unit_text()}</i>
      </span>
      <div class="md-gr-level-main">
        <div class="md-gr-level-head">
          <h3>{move || level_name_text(index)}</h3>
          <span class="md-gr-level-en md-mono">{en}</span>
          <span class="md-gr-level-use">{move || level_use_text(index)}</span>
          {standard
            .then(|| view! { <span class="md-gr-level-flag">{move || standard_text()}</span> })}
        </div>
        {example_node}
        <p class="md-gr-level-precision">{move || kt_tracked(precision)}</p>
      </div>
      <div class="md-gr-level-side">
        <GrPips level=index />
        <span class="md-gr-level-bits-label md-mono">
          {move || level_bits_count_text(index)}
        </span>
      </div>
    </li>
  }
}
