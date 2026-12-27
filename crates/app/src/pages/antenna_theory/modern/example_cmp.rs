//! 实例公式的两栏对照（2m / 20m 八木、7 MHz / 小环天线）：波段 + 条件 + 结果。
//!
//! 两栏内容由 `example_cmp_keys` 按 core 稳定键给出，只摘原文里的词与数字，不是新数据。

use leptos::prelude::*;

use super::labels::example_cmp_keys;
use crate::i18n::t;

#[component]
pub(super) fn AthExampleCmp(formula_key: &'static str) -> impl IntoView {
  let Some(cells) = example_cmp_keys(formula_key) else {
    return ().into_any();
  };
  view! {
    <div class="md-ath-cmp">
      {cells
        .into_iter()
        .map(|[band, meta, value]| {
          view! {
            <span class="md-ath-cmp-item">
              <b class="md-mono">{move || t(band)}</b>
              <i>{move || t(meta)}</i>
              <em class="md-mono">{move || t(value)}</em>
            </span>
          }
        })
        .collect_view()}
    </div>
  }
  .into_any()
}
