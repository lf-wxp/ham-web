//! 解剖条的一段：段名（`前缀 / PREFIX`）+ 示例字符 + 一句说明；斜杠段是可选段（虚线描边）。

use leptos::prelude::*;

use super::labels::{anatomy, seg_label, seg_note};

#[component]
pub(super) fn AnatomySeg(index: usize) -> impl IntoView {
  let segment = anatomy(index);
  view! {
    <div
      class="md-cls-seg"
      data-role=segment.role
      data-empty=segment.optional.then_some("1")
    >
      <span class="md-cls-seg-label md-label">{move || seg_label(index)}</span>
      <b class="md-cls-seg-ch md-mono">{segment.symbol}</b>
      <span class="md-cls-seg-note">{move || seg_note(index)}</span>
    </div>
  }
}
