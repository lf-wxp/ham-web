//! 第 07 章单位换算：4 个子组、14 项，每项多一行「例」数值示例。
//!
//! 换算表不是第 7 组公式：章尾一句话说明其中 9 项与第 02–04 章同式（计数由
//! `repeated_formula_count()` 派生），不重复计数、不删除、不合并。

use ham_web_core::formulas::FORMULA_GROUPS;
use ham_web_core::unit_conversions::{UNIT_CONVERSION_GROUPS, repeated_formula_count};
use leptos::prelude::*;

use super::unit_group::UnitGroup;
use super::{chapter_id, chapter_no, total_unit_rows, units_meta_text};
use crate::i18n::{t, tf};

#[component]
pub(super) fn UnitsChapter() -> impl IntoView {
  let index = FORMULA_GROUPS.len();
  let id = chapter_id(index);
  let title_id = format!("{id}-title");
  let no = chapter_no(index);
  let items = total_unit_rows();
  let groups = UNIT_CONVERSION_GROUPS.len();
  let repeated = repeated_formula_count();

  view! {
    <section class="md-form-chapter" id=id aria-labelledby=title_id.clone() tabindex="-1">
      <div class="md-form-chapter-head">
        <span class="md-form-chapter-no md-mono" aria-hidden="true">{no}</span>
        <h2 class="md-form-chapter-name" id=title_id.clone()>
          {move || t("exam.units-title")}
        </h2>
        <span class="md-form-chapter-meta md-mono">
          {move || units_meta_text(items, groups)}
        </span>
      </div>
      <div class="md-form-unit-groups">
        {UNIT_CONVERSION_GROUPS
          .iter()
          .map(|group| view! { <UnitGroup group=*group /> })
          .collect_view()}
      </div>
      <p class="md-form-chapter-note">
        {move || {
          tf(
            "exam.formula-duplicate-note",
            &[&items.to_string(), &repeated.to_string()],
          )
        }}
      </p>
    </section>
  }
}
