//! 一张对比卡：左侧波形示意 + 标题与一句话正文。
//!
//! 标题与正文逐字照录 `ham_web_core::analog_modes::ANALOG_VS_DIGITAL`（经知识库词典）。

use leptos::prelude::*;

use super::compare_glyph::CompareGlyph;
use crate::data::kt_tracked;

#[component]
pub(super) fn CompareCard(title: &'static str, text: &'static str, digital: bool) -> impl IntoView {
  let kind = if digital { "digital" } else { "analog" };

  view! {
    <article class="md-am-compare-card" data-kind=kind>
      <CompareGlyph digital=digital />
      <div class="md-am-compare-main">
        <h3 class="md-am-compare-title">{move || kt_tracked(title)}</h3>
        <p class="md-am-compare-text">{move || kt_tracked(text)}</p>
      </div>
    </article>
  }
}
