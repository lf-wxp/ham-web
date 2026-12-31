//! 提交台索引：5 项锚点（生成器 / 文件剖面 / QSO 行 / 记分 / 提交动线），
//! 桌面吸顶、窄屏横滑；只跳锚点，不筛选、不改集合、不写 URL。
//!
//! 跳转反馈（焦点移交 / 2s 高亮清除）由页面壳的 `on_jump` 统一处理。

use leptos::prelude::*;

use super::labels::{
  index_cols_text, index_concepts_text, index_contests_text, index_score_text, index_steps_text,
};
use super::{ANATOMY_ID, GENERATE_ID, QSO_ID, SCORE_ID, SUBMIT_ID};
use crate::after_paint::is_plain_click;
use crate::components::common::StickyPanel;
use crate::i18n::{t, tf};

/// 索引项：目标 id、两位编号、名称词条、计数文案函数。
struct IndexItem {
  id: &'static str,
  no: &'static str,
  name_key: &'static str,
  count: fn() -> String,
}

const ITEMS: [IndexItem; 5] = [
  IndexItem {
    id: GENERATE_ID,
    no: "01",
    name_key: "knowledge.cb-index-generate",
    count: index_contests_text,
  },
  IndexItem {
    id: ANATOMY_ID,
    no: "02",
    name_key: "knowledge.cb-index-anatomy",
    count: index_concepts_text,
  },
  IndexItem {
    id: QSO_ID,
    no: "03",
    name_key: "log.qso-lines",
    count: index_cols_text,
  },
  IndexItem {
    id: SCORE_ID,
    no: "04",
    name_key: "log.scoring",
    count: index_score_text,
  },
  IndexItem {
    id: SUBMIT_ID,
    no: "05",
    name_key: "knowledge.cb-index-flow",
    count: index_steps_text,
  },
];

#[component]
pub(super) fn CbIndex(on_jump: Callback<&'static str>) -> impl IntoView {
  view! {
    <StickyPanel class="md-cb-index">
      <span class="md-cb-index-label">{move || t("knowledge.cb-index-label")}</span>
      <nav class="md-cb-index-list" aria-label=move || t("knowledge.cb-index-nav")>
        {ITEMS
          .iter()
          .map(|item| {
            let id = item.id;
            let no = item.no;
            let name_key = item.name_key;
            let count = item.count;
            view! {
              <a
                class="md-cb-index-row"
                href=format!("#{id}")
                aria-controls=id
                aria-label=move || tf("knowledge.rst-jump-aria", &[&t(name_key), &count()])
                on:focus=move |ev| {
                  // 浏览器会把只露出一部分的链接视作已可见。只补齐键盘焦点的横向差值，
                  // 不让吸顶栏带着整页滚，也不在指针按下时移动点击目标。
                  let link = event_target::<web_sys::HtmlAnchorElement>(&ev);
                  if !link.matches(":focus-visible").unwrap_or(false) {
                    return;
                  }
                  if let Some(list) = link.parent_element() {
                    let item = link.get_bounding_client_rect();
                    let bounds = list.get_bounding_client_rect();
                    let dx = (item.left() - bounds.left()).min(0.0)
                      + (item.right() - bounds.right()).max(0.0);
                    if dx != 0.0 {
                      list.scroll_by_with_x_and_y(dx, 0.0);
                    }
                  }
                }
                on:click=move |ev| {
                  if !is_plain_click(&ev) {
                    return;
                  }
                  ev.prevent_default();
                  on_jump.run(id);
                }
              >
                <span class="md-cb-index-no md-mono" aria-hidden="true">{no}</span>
                <span>{move || t(name_key)}</span>
                <span class="md-cb-index-count md-mono">{move || count()}</span>
              </a>
            }
          })
          .collect_view()}
      </nav>
    </StickyPanel>
  }
}
