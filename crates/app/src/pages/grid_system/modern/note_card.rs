//! 一条读法卡：编号 / 键标签 + 键图 + 整句 +（第 3 条）跨页入口。
//!
//! 整句经 `kt_tracked` 逐字取 core 原文；键图只做扫读（`aria-hidden`）。

use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::{
  bits_unit_text, glyph_first_char, glyph_lat_text, glyph_lon_text, glyph_second_char,
  level_bit_text, note, note_key_text, note_kind, note_tone, standard_example, tools_link_text,
};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn GrNoteCard(index: usize) -> impl IntoView {
  let kind = note_kind(index);
  let tone = note_tone(index);
  let text = note(index);

  let glyphs = match kind {
    "order" => view! {
      <div class="md-gr-note-glyphs" aria-hidden="true">
        <span>
          <b class="md-mono">{glyph_first_char()}</b>
          <i>{move || glyph_lon_text()}</i>
        </span>
        <span>
          <b class="md-mono">{glyph_second_char()}</b>
          <i>{move || glyph_lat_text()}</i>
        </span>
      </div>
    }
    .into_any(),
    "standard" => view! {
      <div class="md-gr-note-standard" aria-hidden="true">
        <b class="md-mono">{level_bit_text(1)}</b>
        <i>{move || bits_unit_text()}</i>
        <span class="md-mono">{standard_example()}</span>
      </div>
    }
    .into_any(),
    _ => view! {
      <div class="md-gr-note-cross" aria-hidden="true">
        <b class="md-mono">"↔"</b>
        <span class="md-mono">"/grid-map"</span>
        <span class="md-mono">"/tools"</span>
      </div>
    }
    .into_any(),
  };

  let links = (kind == "cross").then(|| {
    view! {
      <div class="md-gr-note-links">
        <a href="/grid-map">{move || t("shell.grid-map")}</a>
        <a href="/tools">{move || tools_link_text()}</a>
      </div>
    }
  });

  view! {
    <article class="md-gr-note" data-tone=tone data-kind=kind>
      <div class="md-gr-note-head">
        <span class="md-gr-note-no md-mono" aria-hidden="true">{format_ordinal(index)}</span>
        <span class="md-gr-note-key md-mono">{move || note_key_text(index)}</span>
      </div>
      {glyphs}
      <p class="md-gr-note-text">{move || kt_tracked(text)}</p>
      {links}
    </article>
  }
}
