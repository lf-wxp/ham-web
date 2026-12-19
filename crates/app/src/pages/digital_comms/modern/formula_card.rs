//! 一条公式卡：序号 + 名称 + 「示意」标签 + 等宽公式读数 + 方向图 + 含义原文。
//!
//! 名称 / 公式 / 含义来自 `DIGITAL_FORMULAS[index]`（经知识库词典逐字照录）；
//! 图形种类按 core 顺序由 `FORMULA_KINDS` 对齐，香农容量占满整行。

use ham_web_core::digital_comms::{DIGITAL_FORMULAS, FormulaKind};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::formula_glyph::FormulaGlyph;
use super::formula_kind;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn FormulaCard(index: usize) -> impl IntoView {
  let (name, formula, desc) = DIGITAL_FORMULAS[index];
  let kind = formula_kind(index);
  let wide = kind == FormulaKind::Shannon;

  view! {
    <article
      class="md-dcm-formula"
      data-kind=kind.as_str()
      data-wide=wide.then_some("1")
    >
      <header class="md-dcm-formula-head">
        <span class="md-dcm-formula-no md-mono" aria-hidden="true">
          {format_ordinal(index)}
        </span>
        <h3 class="md-dcm-formula-name">{move || kt_tracked(name)}</h3>
        <span class="md-dcm-fig-tag">{move || t("knowledge.dcm-fig-tag")}</span>
      </header>
      <div class="md-dcm-formula-readout md-mono">{move || kt_tracked(formula)}</div>
      <div class="md-dcm-formula-figure">
        <FormulaGlyph kind=kind />
      </div>
      <div class="md-dcm-formula-text">
        <span class="md-dcm-field-label">{move || t("knowledge.meaning")}</span>
        <p class="md-dcm-field-value">{move || kt_tracked(desc)}</p>
      </div>
    </article>
  }
}
