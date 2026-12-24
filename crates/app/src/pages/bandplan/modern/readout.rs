//! 4 项读数中的一个读数格：标签 + 24px 等宽数字 + 派生小注。

use leptos::prelude::*;

use crate::ui::TextValue;

#[component]
pub(super) fn BpReadout(value: usize, label: TextValue, note: Signal<String>) -> impl IntoView {
  view! {
    <div class="md-bp-readout">
      <span class="md-label">{move || label.get()}</span>
      <b class="md-mono">{value}</b>
      <span class="md-bp-readout-note">{move || note.get()}</span>
    </div>
  }
}
