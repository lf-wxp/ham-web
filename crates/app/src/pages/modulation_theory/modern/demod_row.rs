//! 一条检波方式：序号 + 动作图标 + 方式与「适用」徽标 + 原理原文。
//!
//! 方式 / 适用 / 原理来自 `DEMOD_METHODS[index]`（经知识库词典逐字照录）；
//! 适用是原文照录，不改写成「只能用于」；图标种类按 core 顺序由 `DEMOD_GLYPHS`
//! 对齐，图标与序号是装饰。

use ham_web_core::modulation_theory::DEMOD_METHODS;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::DEMOD_GLYPHS;
use super::demod_icon::DemodIcon;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn DemodRow(index: usize) -> impl IntoView {
  let (name, applies, desc) = DEMOD_METHODS[index];
  let glyph = DEMOD_GLYPHS[index];

  view! {
    <article class="md-mdt-demod-row" data-demod=glyph.as_str()>
      <span class="md-mdt-demod-no md-mono" aria-hidden="true">
        {format_ordinal(index)}
      </span>
      <span class="md-mdt-demod-ico" aria-hidden="true">
        <DemodIcon kind=glyph />
      </span>
      <div class="md-mdt-demod-id">
        <h3 class="md-mdt-demod-name">{move || kt_tracked(name)}</h3>
        <span class="md-mdt-use">
          {move || t("knowledge.applicable")} " "
          <b class="md-mono">{move || kt_tracked(applies)}</b>
        </span>
      </div>
      <div class="md-mdt-demod-text">
        <span class="md-mdt-field-label">{move || t("common.principle")}</span>
        <p class="md-mdt-field-value">{move || kt_tracked(desc)}</p>
      </div>
    </article>
  }
}
