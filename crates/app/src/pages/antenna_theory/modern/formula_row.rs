//! 一条公式行：F 编号 + 名称 / `FORMULA` 或 `EXAMPLE` 徽标 + 17px 表达式（带 `data-tex`）+
//! TeX 源小字 + 说明 + 实例两栏对照 + 右侧读法键。
//!
//! 行的版式复用共享 `ModernKeyedTip`（与极化 / WSPR 的要点台账同一套 DOM 与间距）：
//! `boundary` 放类型徽标、`detail` 放表达式与 TeX 源、`after` 放实例对照。名称、表达式与
//! 说明逐字取自 `THEORY_SECTIONS`（经 `core_text_tracked` / `kt_tracked` 挂词典）；
//! `F1`–`F11`、类型徽标、读法键与两栏对照只服务扫读，不新增数据。
//! 表达式节点带 `data-tex`：KaTeX 可用时由前端渲染，不可用时保留 Unicode 回退文本。

use ham_web_core::antenna_theory::{
  THEORY_SECTION_META, THEORY_SECTIONS, TheoryFormulaKind, theory_formula_id, theory_formula_index,
};
use leptos::prelude::*;

use super::example_cmp::AthExampleCmp;
use super::labels::formula_read_key;
use crate::data::{core_text_tracked, kt_tracked};
use crate::kit_modern::knowledge_parts::{KeyedTipClasses, ModernKeyedTip};

const ROW_CLASSES: KeyedTipClasses = KeyedTipClasses {
  row: "md-ath-row",
  number: "md-ath-row-no md-mono",
  main: "md-ath-row-main",
  top: "md-ath-row-top",
  tag: "md-ath-row-name",
  key: "md-ath-row-read md-mono",
};

#[component]
pub(super) fn AthFormulaRow(section: usize, row: usize) -> impl IntoView {
  let Some(section_ref) = THEORY_SECTIONS.get(section) else {
    return ().into_any();
  };
  let (_, rows) = *section_ref;
  let Some(formula) = rows.get(row) else {
    return ().into_any();
  };
  let Some(flat) = theory_formula_index(section, row) else {
    return ().into_any();
  };
  let Some(meta) = THEORY_SECTION_META.get(section) else {
    return ().into_any();
  };
  let id = theory_formula_id(flat);
  let kind = formula.kind;
  let read = formula_read_key(formula.key).unwrap_or_default();
  let badge = match kind {
    TheoryFormulaKind::Example => "EXAMPLE",
    TheoryFormulaKind::Formula => "FORMULA",
  };
  let boundary = view! { <span class="md-ath-row-kind md-mono">{badge}</span> }.into_any();
  let expr = formula.expr;
  let tex = formula.tex;
  let detail = view! {
    <>
      <div class="md-ath-expr md-mono" data-tex=tex>
        {move || kt_tracked(expr)}
      </div>
      <div class="md-ath-tex md-mono" aria-hidden="true">
        {tex}
      </div>
    </>
  }
  .into_any();
  let after = (kind == TheoryFormulaKind::Example)
    .then(|| view! { <AthExampleCmp formula_key=formula.key /> }.into_any());

  view! {
    <ModernKeyedTip
      classes=ROW_CLASSES
      no=id.clone()
      tone=meta.tone
      text=formula.desc
      tag=formula.name
      read=read
      label_text=core_text_tracked
      boundary=Some(boundary)
      detail=Some(detail)
      after=after
      row_id=id.clone()
      row_kind=kind.as_str().to_owned()
    />
  }
  .into_any()
}
