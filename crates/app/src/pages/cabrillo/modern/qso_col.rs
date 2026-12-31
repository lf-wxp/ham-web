//! QSO 行的一列：标签 + 示例值 + 短注；顶边 2px 语气条按列分组着色
//! （格式列 blue / 本台列 accent / 对方列 gold / 发射机 muted）。标签与短注同时可读。

use ham_web_core::cabrillo::CabrilloQsoColumn;
use leptos::prelude::*;

use super::labels::col_tone;

#[component]
pub(super) fn CbQsoCol(column: CabrilloQsoColumn) -> impl IntoView {
  let tone = col_tone(column.tone);
  view! {
    <li class="md-cb-col" data-tone=tone>
      <span class="md-cb-col-label">
        {move || crate::data::core_text_tracked(column.label)}
      </span>
      <b class="md-cb-col-value md-mono">{column.sample}</b>
      <span class="md-cb-col-note">
        {move || crate::data::core_text_tracked(column.note)}
      </span>
    </li>
  }
}
