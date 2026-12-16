//! 手册单章：大号等宽章号 + 章名 + 右侧计数 + 1px 横线；条目是只读定义行。
//!
//! 条目两栏按行优先排列（Grid），不截断、不折叠、不加详情；条目不可点，也不进 Tab 序列。

use ham_web_core::cheat_sheet::CheatSheetSection;
use leptos::prelude::*;

use super::super::points_text;
use super::{chapter_id, chapter_no};

#[component]
pub(super) fn CheatSheetChapter(index: usize, section: CheatSheetSection) -> impl IntoView {
  let section_id = chapter_id(index);
  let title_id = format!("{section_id}-title");
  let no = chapter_no(index);
  let name = section.name;
  let items = section.items;
  let count = items.len();

  view! {
    <section class="md-cheat-chapter" id=section_id aria-labelledby=title_id.clone()>
      <div class="md-cheat-chapter-head">
        <span class="md-cheat-chapter-num md-mono" aria-hidden="true">{no}</span>
        <h2 class="md-cheat-chapter-name" id=title_id.clone()>
          {move || crate::data::core_text_tracked(name)}
        </h2>
        <span class="md-cheat-chapter-count md-mono">
          {move || points_text(count)}
        </span>
      </div>
      <dl class="md-cheat-items">
        {items
          .into_iter()
          .map(|item| {
            let item_name = item.name;
            let code = item.code;
            let note = item.note;
            view! {
              <div class="md-cheat-item">
                <dt class="md-cheat-item-head">
                  <span class="md-cheat-item-name">
                    {move || crate::data::kt_tracked(item_name)}
                  </span>
                  <span class="md-cheat-item-code md-mono">{code}</span>
                </dt>
                <dd class="md-cheat-item-note">{move || crate::data::kt_tracked(note)}</dd>
              </div>
            }
          })
          .collect_view()}
      </dl>
    </section>
  }
}
