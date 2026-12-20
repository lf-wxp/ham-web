//! 一条公式读数：序号 + 名称（同式标记）+ 等宽公式 + 方向小图 + 说明原文。

use ham_web_core::dsp_basics::{DSP_FORMULAS, FORMULA_VIZ};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::formula_viz::FormulaVizGlyph;
use crate::data::kt_tracked;
use crate::i18n::{t, tf};

#[component]
pub(super) fn FormulaRow(index: usize) -> impl IntoView {
  let (name, formula, desc) = DSP_FORMULAS[index];
  let viz = FORMULA_VIZ[index];
  let same = viz.shares_formula();
  let no = format_ordinal(index);

  view! {
    <article class="md-dsp-formula" data-viz=viz.as_str()>
      <span class="md-dsp-formula-no md-mono" aria-hidden="true">
        {no.clone()}
      </span>
      <div class="md-dsp-formula-id">
        <h3 class="md-dsp-formula-name">
          <span class="sr-only">{move || tf("knowledge.dsp-ref-formula", &[&no])}" "</span>
          {move || kt_tracked(name)}
          {same
            .then(|| {
              view! { <span class="md-dsp-same">{move || t("knowledge.dsp-same")}</span> }
            })}
        </h3>
        <code class="md-dsp-formula-exp md-mono">{move || kt_tracked(formula)}</code>
      </div>
      <FormulaVizGlyph viz=viz />
      <div class="md-dsp-formula-text">
        <span class="md-dsp-field-label">{move || t("radio.notes")}</span>
        <p class="md-dsp-field-value">{move || kt_tracked(desc)}</p>
      </div>
    </article>
  }
}
