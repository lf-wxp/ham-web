//! 缩放格：10×10 表示一个字段被分成 100 个网格；24×24 表示一个网格被分成 576 个子网格。
//!
//! 格子只表达相对细分，不按地理面积等比；8 位没有数值细分，画虚线框与 `?`。

use leptos::prelude::*;

use super::labels::{level_en_text, level_tone, zoom_factor_text, zoom_label_text, zoom_n};

#[component]
pub(super) fn GrZoomFigure(index: usize) -> impl IntoView {
  let tone = level_tone(index);
  let en = level_en_text(index);
  let level_attr = (index + 1).to_string();

  let frame = match zoom_n(index) {
    Some(n) => view! {
      <div class="md-gr-zoom-frame" data-n=n.to_string() aria-hidden="true">
        <i class="md-gr-zoom-hit"></i>
        <span class="md-gr-zoom-factor md-mono">{move || zoom_factor_text(index)}</span>
      </div>
    }
    .into_any(),
    None => view! {
      <div class="md-gr-zoom-frame" data-n="none" aria-hidden="true">
        <span class="md-gr-zoom-q md-mono">"?"</span>
        <span class="md-gr-zoom-factor md-mono">{move || zoom_factor_text(index)}</span>
      </div>
    }
    .into_any(),
  };

  view! {
    <figure class="md-gr-zoom-fig" data-tone=tone data-level=level_attr>
      {frame}
      <figcaption>
        <b class="md-mono">{en}</b>
        <span>{move || zoom_label_text(index)}</span>
      </figcaption>
    </figure>
  }
}
