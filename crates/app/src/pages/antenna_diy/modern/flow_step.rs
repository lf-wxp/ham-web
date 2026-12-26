//! 交接流程的一步：序号 + 动作 + 小注，非末步带箭头。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn AdFlowStep(
  no: &'static str,
  title_key: &'static str,
  note_key: &'static str,
  last: bool,
) -> impl IntoView {
  let arrow =
    (!last).then(|| view! { <span class="md-ad-flow-arrow" aria-hidden="true">"→"</span> });

  view! {
    <div class="md-ad-flow-step" role="listitem">
      <span class="md-ad-flow-no md-mono">{no}</span>
      <b>{move || t(title_key)}</b>
      <i>{move || t(note_key)}</i>
      {arrow}
    </div>
  }
}
