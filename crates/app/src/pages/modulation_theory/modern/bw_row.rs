//! 一条带宽：序号 + 模式与公式 + 频谱布局示意 + 说明原文。
//!
//! 模式 / 公式 / 说明来自 `MOD_BANDWIDTH[index]`（经知识库词典逐字照录）；
//! 频谱种类按 core 顺序由 `BW_SPEC_KINDS` 对齐，只表达边带数量与相对位置。

use ham_web_core::modulation_theory::MOD_BANDWIDTH;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::BW_SPEC_KINDS;
use super::spectrum_glyph::{SpectrumGlyph, SpectrumSize};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn BwRow(index: usize) -> impl IntoView {
  let (mode, formula, desc) = MOD_BANDWIDTH[index];
  let kind = BW_SPEC_KINDS[index];

  view! {
    <article class="md-mdt-bw-row" data-kind=kind.as_str()>
      <span class="md-mdt-bw-no md-mono" aria-hidden="true">
        {format_ordinal(index)}
      </span>
      <div class="md-mdt-bw-id">
        <h3 class="md-mdt-bw-mode">{move || kt_tracked(mode)}</h3>
        <span class="md-mdt-bw-formula md-mono">{move || kt_tracked(formula)}</span>
      </div>
      <div class="md-mdt-bw-spec">
        <SpectrumGlyph kind=kind size=SpectrumSize::Row />
      </div>
      <div class="md-mdt-bw-text">
        <span class="md-mdt-field-label">{move || t("radio.notes")}</span>
        <p class="md-mdt-field-value">{move || kt_tracked(desc)}</p>
      </div>
    </article>
  }
}
