//! 02 选用要点的 4 / 6 覆盖条：6 种器件里被四条要点点名的点亮，其余保持未点亮。
//!
//! 读数由 `filter_covered_indices()` 按器件名在四条原句里是否出现计算；覆盖条不是
//! 筛选器（没有点击、hover 或 tabindex），未点亮的 chip 以虚线边框 + 灰点 +
//! `aria-label` 后缀表示，不只靠颜色。

use ham_web_core::filters::{
  FILTER_TYPE_META, FILTER_TYPES, filter_covered_count, filter_covered_indices,
};
use leptos::prelude::*;

use super::labels::{cover_chip_aria, cover_foot_text};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn FltCoverageBar() -> impl IntoView {
  let covered = filter_covered_indices();
  let chips = FILTER_TYPE_META
    .iter()
    .enumerate()
    .map(|(index, meta)| {
      let lit = covered.contains(&index);
      let name = FILTER_TYPES[index].0;
      let tone = meta.tone;
      let aria = move || cover_chip_aria(index, lit);
      view! {
        <span
          role="listitem"
          data-tone=tone
          data-lit=if lit { "1" } else { "0" }
          aria-label=aria
        >
          <i aria-hidden="true"></i>
          {move || kt_tracked(name)}
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-flt-cover">
      <div class="md-flt-cover-head">
        <span class="md-flt-cover-title">{move || t("knowledge.flt-cover-title")}</span>
        <span class="md-flt-cover-value">
          <b class="md-mono">{filter_covered_count().to_string()}</b>
          <i class="md-mono">{format!("/ {}", FILTER_TYPES.len())}</i>
        </span>
        <span class="md-flt-cover-note">{move || t("knowledge.flt-cover-note")}</span>
      </div>
      <div
        class="md-flt-cover-chips"
        role="list"
        aria-label=move || t("knowledge.flt-cover-aria")
      >
        {chips}
      </div>
      <p class="md-flt-cover-foot">{move || cover_foot_text()}</p>
    </div>
  }
}
