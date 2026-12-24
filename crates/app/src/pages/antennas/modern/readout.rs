//! 4 项读数中的一个读数格：26px 数字 + 单位 + 标签 + 派生小注。

use leptos::prelude::*;

use crate::ui::TextValue;

#[component]
pub(super) fn AnReadout(
  value: usize,
  unit: TextValue,
  label: TextValue,
  note: Signal<String>,
) -> impl IntoView {
  view! {
    <div class="md-an-readout">
      <div class="md-an-readout-value">
        <b>{value}</b>
        <span>{move || unit.get()}</span>
      </div>
      <div class="md-an-readout-label">{move || label.get()}</div>
      <div class="md-an-readout-sub">{move || note.get()}</div>
    </div>
  }
}
