//! 04 应用与要点的一条：两位序号 + 旗标 + 扫读键 + 要点整句。
//!
//! 要点原文逐字取自 `NVIS_TIPS`（经 `kt_tracked` 挂词典）；序号、旗标与扫读键
//! 来自 `NVIS_TIP_META`，只取原文里的词，不替代原文。

use ham_web_core::nvis::{NVIS_TIP_META, NVIS_TIPS};
use leptos::prelude::*;

use super::labels::{tip_key_text, tip_tag_text};
use crate::data::kt_tracked;

#[component]
pub(super) fn NvisTipRow(index: usize) -> impl IntoView {
  let meta = NVIS_TIP_META
    .get(index)
    .copied()
    .unwrap_or(NVIS_TIP_META[0]);
  let text = NVIS_TIPS.get(index).copied().unwrap_or("");

  view! {
    <li class="md-nvis-note" data-tone=meta.tone>
      <span class="md-nvis-note-no md-mono">{meta.no}</span>
      <div class="md-nvis-note-main">
        <div class="md-nvis-note-head">
          <span class="md-nvis-note-tag">{move || tip_tag_text(meta.key)}</span>
          <span class="md-nvis-note-key md-mono">{move || tip_key_text(meta.key)}</span>
        </div>
        <p>{move || kt_tracked(text)}</p>
      </div>
    </li>
  }
}
