//! 02 调试要点的一张卡：T1–T4 编号 + 右侧短标签 → 条件名 → 原文整句。
//!
//! 要点原文逐字取自 `TUNING_TIPS`（经 `kt_tracked` 挂词典）；编号、条件名与短标签只服务扫读，
//! 不补做法、数值或新的测量步骤。

use ham_web_core::antenna_tuning::{TUNING_TIP_META, TUNING_TIPS};
use leptos::prelude::*;

use super::labels::{tip_name_text, tip_short_text};
use crate::data::kt_tracked;

#[component]
pub(super) fn AtTipCard(index: usize) -> impl IntoView {
  let meta = &TUNING_TIP_META[index];
  let text = TUNING_TIPS[index];

  view! {
    <li class="md-at-tip" id=format!("md-at-tip-{}", meta.key) data-tone=meta.tone>
      <div class="md-at-tip-top">
        <span class="md-at-tip-no md-mono" aria-hidden="true">
          {meta.no}
        </span>
        <span class="md-at-tip-short md-mono">{move || tip_short_text(meta.key)}</span>
      </div>
      <h3 class="md-at-tip-name">{move || tip_name_text(meta.key)}</h3>
      <p class="md-at-tip-text">{move || kt_tracked(text)}</p>
    </li>
  }
}
