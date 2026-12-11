//! 逐题判读面板：面板头 + 顶部范围 / 分页 + 当前页 10 条判读行 + 底部分页。
//!
//! 分页只切 `items` 的连续区间，题序与统计都不变；切页后滚回列表顶。
//! 只渲染当前页的 10 行（解析仍懒构建），刷新回到第 1 页，不写 URL / localStorage。

use ham_web_core::exam_review::ReviewItem;
use ham_web_core::explanation_index::ExplanationIndex;
use ham_web_core::pagination::{page_count, page_range};
use leptos::prelude::*;

use crate::i18n::tf;
use crate::kit_modern::ModernPanel;
use crate::ui::{Pagination, TextValue};

use super::question_row::ReviewQuestionRow;

/// 每页题数。
const PAGE_SIZE: usize = 10;

/// 逐题判读面板。
#[component]
pub(super) fn ReviewQuestionPanel(
  items: Vec<ReviewItem>,
  fresh: RwSignal<ExplanationIndex>,
) -> impl IntoView {
  let total = items.len();
  let total_pages = page_count(total, PAGE_SIZE);
  let page = RwSignal::new(1u32);
  let list = NodeRef::<leptos::html::Ol>::new();

  // 切片按 `page` 重算：题号取全卷下标，不随页变。区间计算在 core（带单测）。
  let rows = Memo::new(move |_| {
    let range = page_range(page.get(), total, PAGE_SIZE);
    let start = range.start;
    items[range]
      .iter()
      .enumerate()
      .map(|(offset, item)| (start + offset + 1, item.clone()))
      .collect::<Vec<_>>()
  });

  let range = Signal::derive(move || {
    let range = page_range(page.get(), total, PAGE_SIZE);
    tf(
      "exam.review-page-range",
      &[
        &(range.start + 1).to_string(),
        &range.end.to_string(),
        &total.to_string(),
      ],
    )
  });
  let page_now = Signal::derive(move || {
    tf(
      "log.page",
      &[&page.get().to_string(), &total_pages.to_string()],
    )
  });
  let on_page = Callback::new(move |next: u32| {
    page.set(next);
    // 切页后滚回列表顶（不播平滑动画，`prefers-reduced-motion` 下同样直接定位）。
    if let Some(el) = list.get() {
      crate::util::scroll_to_element(&el);
    }
  });
  let meta = Signal::derive(move || {
    tf(
      "exam.review-questions-meta",
      &[&total.to_string(), &PAGE_SIZE.to_string()],
    )
  });

  view! {
    <ModernPanel
      flush=true
      title=TextValue::i18n("exam.review-questions")
      meta=TextValue::from(meta)
    >
      <div class="md-review-listbar">
        <span class="md-review-range" role="status">{move || range.get()}</span>
        <Pagination
          page=page
          total_pages=Signal::derive(move || total_pages as u32)
          on_change=on_page
          aria_label=TextValue::i18n("exam.review-pager-top")
          compact_label=TextValue::from(page_now)
        />
      </div>
      <ol class="md-review-list" node_ref=list>
        <For
          each=move || rows.get()
          // 题序 + stable id 一起做 key：题序保证异常快照里重复 id 也不会让 `For` 复用错节点，
          // id 让同一题在重渲染时保持身份。
          key=|(number, item)| (*number, item.id.clone())
          children=move |(number, item)| {
            view! { <ReviewQuestionRow number=number item=item fresh=fresh /> }
          }
        />
      </ol>
      {(total_pages > 1)
        .then(|| {
          view! {
            <div class="md-review-list-foot">
              <Pagination
                page=page
                total_pages=Signal::derive(move || total_pages as u32)
                on_change=on_page
                aria_label=TextValue::i18n("exam.review-pager-bottom")
                compact_label=TextValue::from(page_now)
              />
            </div>
          }
        })}
    </ModernPanel>
  }
}
