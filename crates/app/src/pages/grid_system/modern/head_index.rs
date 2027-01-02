//! 页头右栏：4 级层级索引卡（编号 / 位数 / 英文名 + 层级名 / 短精度 / pips）。
//!
//! 索引只是同一组 4 条的紧凑视图，不筛选、不跳转。

use ham_web_core::grid_system::GRID_LEVELS;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::{
  bits_unit_text, level_bit_text, level_en_text, level_name_text, level_short_text, level_tone,
};
use super::pips::GrPips;
use crate::i18n::t;

#[component]
pub(super) fn GrHeadIndex() -> impl IntoView {
  let rows = (0..GRID_LEVELS.len())
    .map(|index| {
      let tone = level_tone(index);
      let bit = level_bit_text(index);
      let en = level_en_text(index);
      view! {
        <li class="md-gr-index-row" data-tone=tone>
          <span class="md-gr-index-no md-mono" aria-hidden="true">{format_ordinal(index)}</span>
          <span class="md-gr-index-bits">
            <b class="md-mono">{bit}</b>
            <i>{move || bits_unit_text()}</i>
          </span>
          <span class="md-gr-index-name">
            <span class="md-gr-index-en md-mono">{en}</span>
            <i>{move || level_name_text(index)}</i>
          </span>
          <span class="md-gr-index-prec md-mono">{move || level_short_text(index)}</span>
          <GrPips level=index />
        </li>
      }
    })
    .collect_view();

  view! {
    <aside class="md-gr-index" aria-label=Signal::derive(|| t("knowledge.gr-index-aria"))>
      <div class="md-gr-index-head">
        <span>{move || t("knowledge.gr-index-title")}</span>
        <span class="md-mono">{move || t("knowledge.gr-index-range")}</span>
      </div>
      <ol class="md-gr-index-list">{rows}</ol>
    </aside>
  }
}
