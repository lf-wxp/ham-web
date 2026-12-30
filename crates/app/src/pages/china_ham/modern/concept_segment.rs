//! 概念段（A 太空段 / B 地面段）：段轨（字母 / 段名 / 英文短名 / 条数）+ 2 张概念卡。
//!
//! 段轨只表达归属；`<640` 时两张卡收成单列，段轨变成横条（顶部 3px 色条）。

use leptos::prelude::*;

use super::labels::segment_count_text;
use crate::i18n::t;

#[component]
pub(super) fn ChmConceptSegment(
  tone: &'static str,
  no: &'static str,
  name_key: &'static str,
  en_key: &'static str,
  count: usize,
  children: Children,
) -> impl IntoView {
  view! {
    <div class="md-chm-segment" data-tone=tone>
      <div class="md-chm-segment-rail">
        <span class="md-chm-segment-no md-mono" aria-hidden="true">{no}</span>
        <b class="md-chm-segment-name">{move || t(name_key)}</b>
        <span class="md-chm-segment-en md-mono">{move || t(en_key)}</span>
        <span class="md-chm-segment-n md-mono">{move || segment_count_text(count)}</span>
      </div>
      <div class="md-chm-segment-cards">{children()}</div>
    </div>
  }
}
