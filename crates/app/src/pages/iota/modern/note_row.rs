//! 一条参与要点批注：两位编号 + 标签 / 摘词标记 + 原文整句。
//!
//! 编号按行序号 01–04；标签与标记只从原文摘词，含汉字的摘词走三语词条；
//! 正文经 `kt_tracked` 挂知识库词典，顺序与 `IOTA_TIPS` 一致。

use ham_web_core::iota::{IOTA_TIP_META, IOTA_TIPS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::{tip_mark_text, tip_tag_text};
use crate::data::kt_tracked;

#[component]
pub(super) fn IotaNoteRow(index: usize) -> impl IntoView {
  let meta = IOTA_TIP_META
    .get(index)
    .copied()
    .unwrap_or(IOTA_TIP_META[0]);
  let tip = IOTA_TIPS.get(index).copied().unwrap_or("");
  let no = format_ordinal(index);

  view! {
    <li class="md-iota-note">
      <span class="md-iota-note-no md-mono">{no}</span>
      <div class="md-iota-note-main">
        <div class="md-iota-note-head">
          <span class="md-iota-note-tag">{move || tip_tag_text(meta.tag)}</span>
          <span class="md-iota-note-mark">{move || tip_mark_text(meta.mark)}</span>
        </div>
        <p class="md-iota-note-text">{move || kt_tracked(tip)}</p>
      </div>
    </li>
  }
}
