//! 03 理论要点的一格：T 序号 + 术语 + 公式片段 + 原文。

use ham_web_core::antennas::ANTENNA_THEORY;
use leptos::prelude::*;

use super::FORMULA_KEYS;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn TheoryItem(index: usize) -> impl IntoView {
  let Some(&(term, desc)) = ANTENNA_THEORY.get(index) else {
    return ().into_any();
  };
  let Some(&formula_key) = FORMULA_KEYS.get(index) else {
    return ().into_any();
  };
  let no = format!("T{}", index + 1);

  view! {
    <div class="md-an-titem">
      <span class="md-an-tno md-mono">{no}</span>
      <div class="md-an-tbody">
        <h3>
          {move || kt_tracked(term)}
          <span class="md-an-formula md-mono">{move || t(formula_key)}</span>
        </h3>
        <p>{move || kt_tracked(desc)}</p>
      </div>
    </div>
  }
  .into_any()
}
