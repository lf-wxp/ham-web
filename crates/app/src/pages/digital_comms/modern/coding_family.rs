//! 编码一族：9 格编码块 + 族名 / 英文 / 族注 / 条数 + 组内编码行。

use ham_web_core::digital_comms::CodingFamily;
use leptos::prelude::*;

use super::code_glyph::CodeGlyph;
use super::coding_row::CodingRow;
use super::{CODING_FAMILY_META, CountKind, count_text};
use crate::i18n::t;

#[component]
pub(super) fn CodingFamilyBlock(index: usize) -> impl IntoView {
  let family = CodingFamily::ALL[index];
  let meta = &CODING_FAMILY_META[index];
  let count = family.rows().len();
  let rows = family
    .rows()
    .iter()
    .map(|&row| view! { <CodingRow index=row /> })
    .collect_view();

  view! {
    <section
      class="md-dcm-code-family"
      data-family=family.as_str()
      data-tone=meta.tone
      aria-label=move || t(meta.name_key)
    >
      <header class="md-dcm-code-family-head">
        <CodeGlyph kind=family />
        <span class="md-dcm-code-family-name">{move || t(meta.name_key)}</span>
        <span class="md-dcm-code-family-en md-mono">{meta.en}</span>
        <span class="md-dcm-code-family-note">{move || t(meta.note_key)}</span>
        <span class="md-dcm-code-family-count md-mono">
          {move || count_text(CountKind::Item, count)}
        </span>
      </header>
      {rows}
    </section>
  }
}
