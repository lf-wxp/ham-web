//! 单位换算子组：12px 600 子组名 + 右侧「N 项」；子组首行上一条 1px 线。
//!
//! 编号在每个子组内从 01 重新开始（与设计板一致），条目两列成对排版。

use ham_web_core::unit_conversions::UnitConversionGroup;
use leptos::prelude::*;

use super::unit_count_text;
use super::unit_row::UnitRow;

#[component]
pub(super) fn UnitGroup(group: UnitConversionGroup) -> impl IntoView {
  let count = group.items.len();
  let name = group.name;
  let items = group.items;

  view! {
    <div class="md-form-unit">
      <div class="md-form-unit-head">
        <h3 class="md-form-unit-name">{move || crate::data::core_text_tracked(name)}</h3>
        <span class="md-form-unit-count md-mono">{move || unit_count_text(count)}</span>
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
                  .map(|(column, item)| {
                    let row_index = pair_index * 2 + column;
                    view! { <UnitRow index=row_index item=*item /> }
                  })
                  .collect_view()}
              </div>
            }
          })
          .collect_view()}
      </div>
    </div>
  }
}
