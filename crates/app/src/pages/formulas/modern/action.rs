//! 公式 / 换算行右侧的常驻入口：有计算器写「计算 →」，没有写「仅展示」。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn FormulaAction(#[prop(optional)] readonly: bool) -> impl IntoView {
  if readonly {
    view! {
      <span class="md-form-action md-mono" data-readonly="1">
        {move || t("exam.formula-readonly")}
      </span>
    }
    .into_any()
  } else {
    view! {
      <span class="md-form-action md-mono">
        {move || t("exam.formula-calc")}
        " "
        <span aria-hidden="true">"→"</span>
      </span>
    }
    .into_any()
  }
}
