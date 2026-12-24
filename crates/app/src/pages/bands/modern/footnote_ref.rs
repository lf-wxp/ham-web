//! 行内脚注编号按钮：点它滚到该编号首次引用的原文块并高亮 1.6s。

use leptos::prelude::*;

#[component]
pub(super) fn FootnoteRef(
  code: &'static str,
  active: RwSignal<Option<&'static str>>,
  jump: Callback<&'static str>,
) -> impl IntoView {
  view! {
    <button
      type="button"
      class="md-bd-ref"
      data-hit=move || if active.get() == Some(code) { "1" } else { "0" }
      aria-label=move || crate::i18n::tf("common.view-footnote", &[code])
      on:click=move |_| jump.run(code)
    >
      {code}
    </button>
  }
}
