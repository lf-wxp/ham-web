//! 04 要点与工具的一张 T 卡：编号 + 短标签 → 要点名 → 原文整句。
//!
//! 要点原文逐字取自 `MODELING_TIPS`（经 `kt_tracked` 挂词典）；编号、名称与短标签
//! 只服务扫读，不补做法、数值或新的步骤。

use ham_web_core::antenna_modeling::{MODELING_TIP_META, MODELING_TIPS};
use leptos::prelude::*;

use super::labels::{tip_name_text, tip_short_text};
use crate::data::kt_tracked;

#[component]
pub(super) fn AmtTipCard(index: usize) -> impl IntoView {
  let meta = &MODELING_TIP_META[index];
  let text = MODELING_TIPS[index];
  view! {
    <li class="md-amt-tip" id=format!("md-amt-tip-{}", meta.key) data-tone=meta.tone>
      <div class="md-amt-tip-top">
        <span class="md-amt-tip-no md-mono" aria-hidden="true">
          {meta.no}
        </span>
        <span class="md-amt-tip-short">{move || tip_short_text(meta.key)}</span>
      </div>
      <h3 class="md-amt-tip-name">{move || tip_name_text(meta.key)}</h3>
      <p class="md-amt-tip-text">{move || kt_tracked(text)}</p>
    </li>
  }
}
