//! 4 项读数中的一个读数格：26px 数字 + 单位 + 标签 + 派生小注。

use leptos::prelude::*;

use crate::ui::TextValue;

#[component]
pub(super) fn AaReadout(
  #[prop(into)] value: TextValue,
  #[prop(into)] unit: TextValue,
  #[prop(into)] label: TextValue,
  #[prop(into)] sub: TextValue,
) -> impl IntoView {
  view! {
    <div class="md-aa-readout">
      <div class="md-aa-readout-value">
        <b>{move || value.get()}</b>
        <span class="md-mono">{move || unit.get()}</span>
      </div>
      <div class="md-aa-readout-label">{move || label.get()}</div>
      <div class="md-aa-readout-sub">{move || sub.get()}</div>
    </div>
  }
}
