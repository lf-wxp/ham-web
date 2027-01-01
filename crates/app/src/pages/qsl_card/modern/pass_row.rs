//! 设计四关的一行：编号（05–08）+ 单字工序标签 / 英文微标签 + 原文整句。
//!
//! 编号、标签与英文微标签来自 `QSL_PASS_META`（与 `QSL_DESIGN_TIPS` 同序）；
//! 原文经 `kt_tracked` 走知识库词典。

use ham_web_core::qsl_card::{QSL_DESIGN_TIPS, QSL_PASS_META, qsl_pass_no};
use leptos::prelude::*;

use super::labels::pass_label_text;
use crate::data::kt_tracked;

#[component]
pub(super) fn QslcPassRow(index: usize) -> impl IntoView {
  let meta = QSL_PASS_META[index];
  let tip = QSL_DESIGN_TIPS[index];
  view! {
    <div class="md-qslc-pass">
      <span class="md-qslc-pass-no md-mono" aria-hidden="true">{qsl_pass_no(index)}</span>
      <div class="md-qslc-pass-label">
        <b>{move || pass_label_text(meta.label)}</b>
        <span class="md-mono" aria-hidden="true">{meta.en}</span>
      </div>
      <p>{move || kt_tracked(tip)}</p>
    </div>
  }
}
