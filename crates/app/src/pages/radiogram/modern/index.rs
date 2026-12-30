//! 报文索引：6 项锚点，桌面吸顶、窄屏横滑；只跳锚点，不筛选、不改集合、不写 URL。
//!
//! 跳转反馈（焦点移交 / 2s 高亮清除）由页面壳的 `on_jump` 统一处理。

use leptos::prelude::*;

use super::labels::{
  format_count_text, hx_count_text, ics_count_text, index_fields_text, index_sections_text,
  precedence_count_text,
};
use super::{FORMATS_ID, HX_ID, ICS_ID, NTS_ID, PREAMBLE_ID, PRECEDENCE_ID};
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

fn nts_count() -> String {
  index_sections_text()
}

fn preamble_count() -> String {
  index_fields_text()
}

fn ics_fields_count() -> String {
  ics_count_text()
}

const ITEMS: [IndexItem; 6] = [
  IndexItem {
    id: FORMATS_ID,
    no: "01",
    name_key: "knowledge.rg-index-formats",
    count: format_count_text,
  },
  IndexItem {
    id: NTS_ID,
    no: "02",
    name_key: "knowledge.rg-index-nts",
    count: nts_count,
  },
  IndexItem {
    id: PREAMBLE_ID,
    no: "03",
    name_key: "knowledge.rg-index-preamble",
    count: preamble_count,
  },
  IndexItem {
    id: PRECEDENCE_ID,
    no: "04",
    name_key: "tools.radiogram-precedence",
    count: precedence_count_text,
  },
  IndexItem {
    id: HX_ID,
    no: "05",
    name_key: "tools.radiogram-hx",
    count: hx_count_text,
  },
  IndexItem {
    id: ICS_ID,
    no: "06",
    name_key: "knowledge.rg-index-ics",
    count: ics_fields_count,
  },
];

#[component]
pub(super) fn RgIndex(on_jump: Callback<&'static str>) -> impl IntoView {
  view! {
    <StickyPanel class="md-rg-index">
      <span class="md-rg-index-label">
        {move || t("knowledge.rg-index-label")}
      </span>
      <nav
        class="md-rg-index-list"
        aria-label=move || t("knowledge.rg-index-nav")
      >
        {ITEMS
          .iter()
          .map(|item| {
            let id = item.id;
            let no = item.no;
            let name_key = item.name_key;
            let count = item.count;
            view! {
              <a
                class="md-rg-index-row"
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
                <span class="md-rg-index-no md-mono" aria-hidden="true">{no}</span>
                <span>{move || t(name_key)}</span>
                <span class="md-rg-index-count md-mono">{move || count()}</span>
              </a>
            }
          })
          .collect_view()}
      </nav>
    </StickyPanel>
  }
}
