//! 4 项读数中的一个读数格：26px 数字 + 标签 + 派生小注。

use leptos::prelude::*;

use crate::ui::TextValue;

#[component]
pub(super) fn FlReadout(
  tone: &'static str,
  #[prop(into)] value: TextValue,
  #[prop(into)] label: TextValue,
  #[prop(into)] sub: TextValue,
) -> impl IntoView {
  view! {
    <div class="md-fl-readout-cell" data-tone=tone role="listitem">
      <b class="md-mono">{move || value.get()}</b>
      <span>{move || label.get()}</span>
      <i>{move || sub.get()}</i>
    </div>
  }
}
