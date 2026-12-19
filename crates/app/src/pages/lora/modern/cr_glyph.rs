//! 编码率格子：4/5 → 4/8 每行前 4 格为数据位、其余为冗余位，只表达冗余比例，
//! 不标编码增益或码长；比例来自 `CR_RATIOS`。

use ham_web_core::lora_knowledge::{CR_DATA_BITS, CR_RATIOS};
use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::flag_attr;

#[component]
pub(super) fn CrGlyph() -> impl IntoView {
  let rows = CR_RATIOS
    .iter()
    .enumerate()
    .map(|(row, &total)| {
      let cells = (0..total as usize)
        .map(|cell| view! { <i data-redundant=flag_attr(cell >= CR_DATA_BITS)></i> })
        .collect_view();
      let note = match row {
        0 => Some("knowledge.lor-cr-note-fast"),
        last if last + 1 == CR_RATIOS.len() => Some("knowledge.lor-cr-note-robust"),
        _ => None,
      };
      let note_view = match note {
        Some(key) => view! { <span class="md-lor-cr-note">{move || t(key)}</span> }.into_any(),
        None => view! { <span class="md-lor-cr-note"></span> }.into_any(),
      };
      view! {
        <div class="md-lor-cr-row">
          <span class="md-lor-cr-rate md-mono">{format!("4/{total}")}</span>
          <span class="md-lor-cr-cells">{cells}</span>
          {note_view}
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-lor-cr" role="img" aria-label=move || t("knowledge.lor-cr-aria")>
      <div class="md-lor-cr-head md-mono">
        <span>{move || t("knowledge.lor-cr-head-data")}</span>
        <span>{move || t("knowledge.lor-cr-head-redundant")}</span>
      </div>
      {rows}
    </div>
  }
}
