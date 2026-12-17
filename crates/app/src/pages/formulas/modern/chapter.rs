//! 公式单章：32px 等宽章号 + 17px 章名 + 右侧「N 条 · M 可算」+ 1px 章头线。
//!
//! 章内条目按两列成对排版：同一视觉行的两行共用上方一条 1px 线，不画卡片边框。

use ham_web_core::formulas::FormulaGroup;
use leptos::prelude::*;

use super::row::FormulaRow;
use super::{chapter_id, chapter_meta_text, chapter_no, formula_tool_count};

#[component]
pub(super) fn FormulaChapter(index: usize, group: FormulaGroup) -> impl IntoView {
  let id = chapter_id(index);
  let title_id = format!("{id}-title");
  let no = chapter_no(index);
  let count = group.items.len();
  let tool_count = formula_tool_count(group.items);
  let name = group.name;
  let items = group.items;

  view! {
    <section class="md-form-chapter" id=id aria-labelledby=title_id.clone() tabindex="-1">
      <div class="md-form-chapter-head">
        <span class="md-form-chapter-no md-mono" aria-hidden="true">{no}</span>
        <h2 class="md-form-chapter-name" id=title_id.clone()>
          {move || crate::data::kt_tracked(name)}
        </h2>
        <span class="md-form-chapter-meta md-mono">
          {move || chapter_meta_text(count, tool_count)}
        </span>
      </div>
      <div class="md-form-rows">
        {items
          .chunks(2)
          .enumerate()
          .map(|(pair_index, pair)| {
            view! {
              <div class="md-form-pair">
                {pair
                  .iter()
                  .enumerate()
                  .map(|(column, formula)| {
                    let row_index = pair_index * 2 + column;
                    view! { <FormulaRow index=row_index formula=*formula /> }
                  })
                  .collect_view()}
              </div>
            }
          })
          .collect_view()}
      </div>
    </section>
  }
}
