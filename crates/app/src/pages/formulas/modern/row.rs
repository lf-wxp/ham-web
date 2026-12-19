//! 公式读数行：序号 + 名称 + 常驻入口（「计算 →」/「仅展示」）+ 18px 等宽公式 + 说明。
//!
//! 有 `tool` 的整行是 `<a href="/tools#…">`；没有的渲染成 `<div>`，不加 role / aria-disabled，
//! 也不出箭头与悬停。

use ham_web_core::formulas::{Formula, tex_of};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::action::FormulaAction;
use crate::data::kt_tracked;

#[component]
pub(super) fn FormulaRow(index: usize, formula: Formula) -> impl IntoView {
  let no = format_ordinal(index);
  let name = formula.name;
  let expr = formula.expr;
  let desc = formula.desc;
  let tex = tex_of(name);
  let tool = formula.tool;

  let body = view! {
    <span class="md-form-row-no md-mono" aria-hidden="true">{no}</span>
    <div class="md-form-row-main">
      <div class="md-form-row-head">
        <span class="md-form-row-name">{move || kt_tracked(name)}</span>
        <FormulaAction readonly=tool.is_none() />
      </div>
      // KaTeX 可用时渲染 data-tex，否则保留 Unicode 表达式。
      <div class="md-form-expr md-formula" data-tex=tex>
        {move || kt_tracked(expr)}
      </div>
      <p class="md-form-desc">{move || kt_tracked(desc)}</p>
    </div>
  };

  match tool {
    Some(tool) => view! {
      <a class="md-form-row" href=format!("/tools#{tool}")>
        {body}
      </a>
    }
    .into_any(),
    None => view! { <div class="md-form-row">{body}</div> }.into_any(),
  }
}
