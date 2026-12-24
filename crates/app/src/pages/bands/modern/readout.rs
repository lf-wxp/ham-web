//! 4 项读数中的一个读数格：28px 等宽数字 + 标签 + 派生小注。

use leptos::prelude::*;

use crate::ui::TextValue;

#[component]
pub(super) fn BdReadout(value: usize, label: TextValue, note: Signal<String>) -> impl IntoView {
  view! {
    <div class="md-bd-readout">
      <b class="md-mono">{value}</b>
      <span>{move || label.get()}</span>
      <i>{move || note.get()}</i>
    </div>
  }
}
