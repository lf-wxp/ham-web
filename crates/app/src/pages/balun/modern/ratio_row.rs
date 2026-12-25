//! 02 阻抗比与用途的一行：编号 / 典型用途 + 说明 / 右侧变换读数（馈电点 ÷ 匹配到 + 小注）。

use ham_web_core::balun::{BALUN_RATIO_ROWS, BALUN_RATIOS, BalunRatioNote};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::{op_text, reading_text};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn BnRatioRow(index: usize) -> impl IntoView {
  let (_, use_text, text) = BALUN_RATIOS[index];
  let row = BALUN_RATIO_ROWS[index];
  let no = format_ordinal(index);
  let (tone, note_key) = match row.note {
    BalunRatioNote::Unchanged => ("", "knowledge.bn-note-unchanged"),
    BalunRatioNote::Windom => ("", "knowledge.bn-note-windom"),
    BalunRatioNote::Folded => ("gold", "knowledge.bn-note-folded"),
    BalunRatioNote::LongWire => ("", "knowledge.bn-note-long-wire"),
    BalunRatioNote::Efhw => ("", "knowledge.bn-note-efhw"),
  };

  view! {
    <li class="md-bn-row" data-tone=tone>
      <span class="md-bn-row-no md-mono">{no}</span>
      <div class="md-bn-row-main">
        <b class="md-bn-row-use">{move || kt_tracked(use_text)}</b>
        <p>{move || kt_tracked(text)}</p>
      </div>
      <div class="md-bn-row-read">
        <div class="md-bn-read-pair">
          <span>
            <i>{move || t("tools.nec-legend-feed")}</i>
            <b class="md-mono">{move || reading_text(row.zin)}</b>
          </span>
          <span class="md-bn-read-op md-mono">{move || op_text(row.group)}</span>
          <span>
            <i>{move || t("knowledge.bn-ratio-zout")}</i>
            <b class="md-mono">{move || reading_text(row.zout)}</b>
          </span>
        </div>
        <span class="md-bn-read-note">{move || t(note_key)}</span>
      </div>
    </li>
  }
}
