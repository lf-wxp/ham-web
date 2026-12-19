//! 单位换算读数行：名称 + 常驻「计算 →」+ 换算公式 + `例` 数值示例。
//!
//! 14 项全部有对应计算器，全部是 `<a href="/tools#…">`，没有「仅展示」分支。

use ham_web_core::text::format_ordinal;
use ham_web_core::unit_conversions::UnitConversion;
use leptos::prelude::*;

use super::action::FormulaAction;
use crate::data::{core_text_tracked, kt_tracked};
use crate::i18n::t;

#[component]
pub(super) fn UnitRow(index: usize, item: UnitConversion) -> impl IntoView {
  let no = format_ordinal(index);
  let name = item.name;
  let expr = item.expr;
  let example = item.example;
  let tool = item.tool;

  view! {
    <a class="md-form-row" data-units="1" href=format!("/tools#{tool}")>
      <span class="md-form-row-no md-mono" aria-hidden="true">{no}</span>
      <div class="md-form-row-main">
        <div class="md-form-row-head">
          <span class="md-form-row-name">{move || core_text_tracked(name)}</span>
          <FormulaAction />
        </div>
        <div class="md-form-expr md-formula">{move || kt_tracked(expr)}</div>
        <p class="md-form-example">
          <b>{move || t("exam.formula-example")}</b>
          {move || core_text_tracked(example)}
        </p>
      </div>
    </a>
  }
}
