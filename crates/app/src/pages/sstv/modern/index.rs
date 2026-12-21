//! 页头四概念索引：`01 SSTV / 02 频率调制 / 03 同步脉冲 / 04 VIS 码`，
//! 带 6px 橙色圆点。
//!
//! 索引只做总览、不是导航；下方扫描解剖的四张卡才是语义来源，整块 `aria-hidden`。

use ham_web_core::sstv::SSTV_CONCEPTS;
use leptos::prelude::*;

use super::ordinal;
use crate::data::kt_tracked;

#[component]
pub(super) fn SstvIndex() -> impl IntoView {
  view! {
    <div class="md-sv-index" aria-hidden="true">
      {SSTV_CONCEPTS
        .iter()
        .enumerate()
        .map(|(index, (term, _))| {
          let term = *term;
          view! {
            <div class="md-sv-index-item">
              <span class="md-sv-index-no md-mono">{ordinal(index)}</span>
              <span class="md-sv-index-name">{move || kt_tracked(term)}</span>
            </div>
          }
        })
        .collect_view()}
    </div>
  }
}
