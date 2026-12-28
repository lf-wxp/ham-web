//! 一条安全红线：`DO NOT · 01` / `CHECK · 02` + 语气药丸（`严禁` / `必须`）+ 摘词标题 +
//! 要点整句。
//!
//! 语气词是原文摘要，整句原文仍逐字保留；页内不给保护板型号、充电电流、电压阈值或
//! 熔断规格。

use ham_web_core::power::{POWER_SAFETY, POWER_TIPS};
use leptos::prelude::*;

use super::labels::{safety_title_key, safety_verdict_key};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn PwSafetyLine(index: usize) -> impl IntoView {
  let line = POWER_SAFETY[index];
  let key = line.key;
  let tag = line.tag;
  let no = line.no;
  let tag_text = format!("{tag} · {no}");
  let verdict_key = safety_verdict_key(key);
  let title_key = safety_title_key(key);
  let tip = POWER_TIPS[line.tip];

  view! {
    <li class="md-pw-line">
      <div class="md-pw-line-top">
        <span class="md-pw-line-tag md-mono">{tag_text}</span>
        <span class="md-pw-line-verdict">{move || t(verdict_key)}</span>
      </div>
      <b class="md-pw-line-title">{move || t(title_key)}</b>
      <p class="md-pw-line-text">{move || kt_tracked(tip)}</p>
    </li>
  }
}
