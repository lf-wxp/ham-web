//! 脚注索引的一行按钮：编号 / 首见带号与划分 / 引用次数，点编号跳回原文。

use ham_web_core::bands::{footnote_first, footnote_ref_count};
use leptos::prelude::*;

use super::fn_count_text;
use crate::data::kt_tracked;
use crate::i18n::tf;

#[component]
pub(super) fn FnIndexRow(
  code: &'static str,
  active: RwSignal<Option<&'static str>>,
  jump: Callback<&'static str>,
) -> impl IntoView {
  let first = footnote_first(code);
  let count = footnote_ref_count(code);
  let where_text = move || match first {
    Some(entry) => {
      let range = kt_tracked(entry.range);
      tf(
        "knowledge.bd-fn-where",
        &[&entry.band_number.to_string(), &range],
      )
    }
    None => String::new(),
  };
  let count_text = move || fn_count_text(count);
  let aria_label = move || {
    let where_s = where_text();
    let count_s = count_text();
    tf("knowledge.bd-fn-aria", &[code, &where_s, &count_s])
  };

  view! {
    <button
      type="button"
      class="md-bd-fnrow"
      data-hit=move || if active.get() == Some(code) { "1" } else { "0" }
      aria-label=aria_label
      on:click=move |_| jump.run(code)
    >
      <span class="md-bd-fncode md-mono">{code}</span>
      <span class="md-bd-fnwhere">{where_text}</span>
      <span class="md-bd-fncount md-mono">{count_text}</span>
    </button>
  }
}
