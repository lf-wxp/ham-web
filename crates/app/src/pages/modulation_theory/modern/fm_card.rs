//! 一张 FM 效应卡：序号 + 术语 + 方向示意图与图注 + 说明原文。
//!
//! 术语与说明来自 `FM_EFFECTS[index]`（经知识库词典逐字照录）；图注取
//! `FM_FIGURES[index]`（呈现派生），编号是装饰（`aria-hidden`）。

use ham_web_core::modulation_theory::FM_EFFECTS;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::FM_FIGURES;
use super::fm_glyph::FmGlyph;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::ModernTermName;

#[component]
pub(super) fn FmCard(index: usize) -> impl IntoView {
  let (term, text) = FM_EFFECTS[index];
  let (kind, note_key) = FM_FIGURES[index];

  view! {
    <article class="md-mdt-fm-card" data-effect=(index + 1).to_string()>
      <header class="md-mdt-fm-head">
        <span class="md-mdt-fm-no md-mono" aria-hidden="true">
          {format_ordinal(index)}
        </span>
        <h3 class="md-mdt-fm-name">
          <ModernTermName term=term />
        </h3>
      </header>
      <div class="md-mdt-fm-figure">
        <FmGlyph kind=kind />
        <span class="md-mdt-fm-note md-mono">{move || t(note_key)}</span>
      </div>
      <p class="md-mdt-fm-text">{move || kt_tracked(text)}</p>
    </article>
  }
}
