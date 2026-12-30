//! 优先级的一行：代码方框 + 名称与注 + 说明 + 4 格尺。
//!
//! 色相取 `PRECEDENCE_TONES`（E 红 / P 金 / W 蓝 / R muted）；E 行注「报头写全称 ·
//! 不写 E」，其余为档位顺序；4 格尺是装饰（`aria-hidden`），语义由名称与说明承担。

use ham_web_core::radiogram_knowledge::{PRECEDENCE_TABLE, PRECEDENCE_TONES};
use leptos::prelude::*;

use super::labels::precedence_note_key;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn RgPrecedenceRow(index: usize) -> impl IntoView {
  let (code, name, desc) = PRECEDENCE_TABLE[index];
  let tone = PRECEDENCE_TONES.get(index).copied().unwrap_or("muted");
  let note_key = precedence_note_key(index);
  let total = PRECEDENCE_TABLE.len();
  let lit = total.saturating_sub(index);
  let meter = (0..total)
    .map(|cell| view! { <i data-on={(cell < lit).then_some("1")}></i> })
    .collect_view();

  view! {
    <div class="md-rg-prio-row" data-tone=tone>
      <span class="md-rg-prio-code md-mono">{code}</span>
      <div class="md-rg-prio-name">
        <b>{move || kt_tracked(name)}</b>
        <span class="md-rg-prio-note">{move || t(note_key)}</span>
      </div>
      <p class="md-rg-prio-desc">{move || kt_tracked(desc)}</p>
      <span class="md-rg-prio-meter" aria-hidden="true">{meter}</span>
    </div>
  }
}
