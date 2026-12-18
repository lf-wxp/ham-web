//! 通道索引：5 项锚点，桌面吸顶、窄屏横滑；只跳锚点，不筛选、不改集合、不写 URL。
//!
//! 跳转反馈（焦点移交 / 2s 高亮清除）由页面壳的 `on_jump` 统一处理。

use leptos::prelude::*;

use super::{
  ANATOMY_ID, DRILLS_ID, R_ID, S_ID, T_ID, example_items_text, items_text, level_count_text,
};
use crate::after_paint::is_plain_click;
use crate::components::common::StickyPanel;
use crate::i18n::{t, tf};
use crate::kit_modern::{MIcon, ModernIcon};
use ham_web_core::rst::{READABILITY, RST_EXAMPLES, SIGNAL_STRENGTH, TONE};

/// 索引项：目标 id、两位编号、名称词条、计数文案函数。
struct IndexItem {
  id: &'static str,
  no: &'static str,
  name_key: &'static str,
  count: fn() -> String,
}

fn anatomy_count() -> String {
  example_items_text(RST_EXAMPLES.len())
}

fn r_count() -> String {
  level_count_text(READABILITY.len())
}

fn s_count() -> String {
  level_count_text(SIGNAL_STRENGTH.len())
}

fn t_count() -> String {
  level_count_text(TONE.len())
}

fn drills_count() -> String {
  items_text(super::DRILL_COUNT)
}

const ITEMS: [IndexItem; 5] = [
  IndexItem {
    id: ANATOMY_ID,
    no: "01",
    name_key: "knowledge.rst-anatomy-name",
    count: anatomy_count,
  },
  IndexItem {
    id: R_ID,
    no: "02",
    name_key: "knowledge.rst-r-name",
    count: r_count,
  },
  IndexItem {
    id: S_ID,
    no: "03",
    name_key: "knowledge.rst-s-name",
    count: s_count,
  },
  IndexItem {
    id: T_ID,
    no: "04",
    name_key: "knowledge.rst-t-name",
    count: t_count,
  },
  IndexItem {
    id: DRILLS_ID,
    no: "05",
    name_key: "knowledge.rst-drills-name",
    count: drills_count,
  },
];

#[component]
pub(super) fn RstIndex(on_jump: Callback<&'static str>) -> impl IntoView {
  view! {
    <StickyPanel class="md-rst-index">
      <span class="md-rst-index-label">
        {move || t("knowledge.rst-index-label")}
      </span>
      <nav
        class="md-rst-index-list"
        aria-label=move || t("knowledge.rst-index-nav")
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
                class="md-rst-index-row"
                href=format!("#{id}")
                aria-controls=id
                aria-label=move || {
                  tf(
                    "knowledge.rst-jump-aria",
                    &[&t(name_key), &count()],
                  )
                }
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
                <span class="md-rst-index-no md-mono" aria-hidden="true">{no}</span>
                <span>{move || t(name_key)}</span>
                <span class="md-rst-index-count md-mono">{move || count()}</span>
              </a>
            }
          })
          .collect_view()}
      </nav>
      <a
        class="md-rst-index-jump"
        href=format!("#{DRILLS_ID}")
        on:click=move |ev| {
          if !is_plain_click(&ev) {
            return;
          }
          ev.prevent_default();
          on_jump.run(DRILLS_ID);
        }
      >
        {move || t("knowledge.rst-drills-name")}
        <ModernIcon kind=MIcon::ChevronDown />
      </a>
    </StickyPanel>
  }
}
