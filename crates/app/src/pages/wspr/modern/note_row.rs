//! 03 使用要点的一行：编号 / 标签（功率 · 时间 · 核验 · 边界）/ 正文 / 读法键。
//!
//! 正文取自 `WSPR_NOTES[index]`（逐字）；编号、标签、读法键与边界标记取自
//! `WP_NOTE_META[index]`。第 4 行是使用边界，单独着色。

use ham_web_core::wspr::{WP_NOTE_META, WSPR_NOTES};
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn WpNoteRow(index: usize) -> impl IntoView {
  let meta = &WP_NOTE_META[index];
  let text = WSPR_NOTES[index];

  view! {
    <li
      class="md-wp-note"
      data-tone=meta.tone.as_str()
      data-boundary=meta.boundary.then_some("1")
    >
      <span class="md-wp-note-no md-mono">{meta.no}</span>
      <div class="md-wp-note-main">
        <div class="md-wp-note-top">
          <span class="md-wp-note-tag">{translated(meta.tag)}</span>
          {meta.boundary.then(|| view! {
            <span class="md-wp-note-flag md-mono">"BOUNDARY"</span>
          })}
        </div>
        <p>{translated(text)}</p>
      </div>
      <span class="md-wp-note-key md-mono">{translated(meta.key)}</span>
    </li>
  }
}
