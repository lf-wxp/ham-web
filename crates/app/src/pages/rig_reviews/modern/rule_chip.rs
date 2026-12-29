//! 页头三枚读法键：01 条件在前 / 02 指标同源 / 03 主观分开。
//!
//! 只重复立场句的三个分句，不新增判断；颜色只做块的身份（每条都有编号、名称与文字）。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn RvwRuleChip(
  no: &'static str,
  name_key: &'static str,
  note_key: &'static str,
  tone: &'static str,
) -> impl IntoView {
  view! {
    <span class="md-rvw-rule" data-tone=tone role="listitem">
      <b class="md-mono" aria-hidden="true">
        {no}
      </b>
      <span>
        <strong>{move || t(name_key)}</strong>
        {move || t(note_key)}
      </span>
    </span>
  }
}
