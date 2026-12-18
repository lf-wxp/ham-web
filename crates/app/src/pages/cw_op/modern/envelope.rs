//! 页头右侧的键控包络装饰：8 根亮 / 灰条按不同宽度交替落在一条基线上。
//! 它只是 CW 的视觉记号，不对应任何字符，读屏跳过（`aria-hidden`）。

use leptos::prelude::*;

#[component]
pub(super) fn CwEnvelope() -> impl IntoView {
  view! {
    <span class="md-cw-envelope" aria-hidden="true">
      <i></i>
      <i></i>
      <i></i>
      <i></i>
      <i></i>
      <i></i>
      <i></i>
      <i></i>
    </span>
  }
}
