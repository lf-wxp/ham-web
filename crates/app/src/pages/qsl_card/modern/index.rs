//! 校样目录：3 项页内锚点（01 卡面剖面 / 02 必备信息 / 03 设计四关）。
//!
//! 目录只做锚点与 2 秒高亮，不筛选、不改集合、不写 URL；计数器由 core 派生。
//! 跳转反馈（焦点移交 / 2s 高亮清除）由页面壳的 `on_jump` 统一处理。

use leptos::prelude::*;

use super::labels::{required_item_count_text, tip_item_count_text, zone_count_text};
use super::{CARD_ID, PASSES_ID, REQUIRED_ID};
use crate::after_paint::is_plain_click;
use crate::i18n::t;

/// 索引项：目标 id、两位编号、名称词条、计数文案函数。
struct IndexItem {
  id: &'static str,
  no: &'static str,
  name_key: &'static str,
  count: fn() -> String,
}

const ITEMS: [IndexItem; 3] = [
  IndexItem {
    id: CARD_ID,
    no: "01",
    name_key: "knowledge.qslc-index-card",
    count: zone_count_text,
  },
  IndexItem {
    id: REQUIRED_ID,
    no: "02",
    name_key: "common.essential-information",
    count: required_item_count_text,
  },
  IndexItem {
    id: PASSES_ID,
    no: "03",
    name_key: "knowledge.qslc-index-passes",
    count: tip_item_count_text,
  },
];

#[component]
pub(super) fn QslcIndex(on_jump: Callback<&'static str>) -> impl IntoView {
  view! {
    <nav
      class="md-panel md-panel-flush md-qslc-index"
      aria-label=move || t("knowledge.qslc-index-aria")
    >
      <span class="md-qslc-index-label md-label">
        {move || t("knowledge.qslc-index-label")}
      </span>
      <div class="md-qslc-index-list">
        {ITEMS
          .iter()
          .map(|item| {
            let id = item.id;
            let no = item.no;
            let name_key = item.name_key;
            let count = item.count;
            view! {
              <a
                class="md-qslc-index-row"
                href=format!("#{id}")
                aria-controls=id
                on:click=move |ev| {
                  if !is_plain_click(&ev) {
                    return;
                  }
                  ev.prevent_default();
                  on_jump.run(id);
                }
              >
                <span class="md-qslc-index-no md-mono" aria-hidden="true">{no}</span>
                <span class="md-qslc-index-name">{move || t(name_key)}</span>
                <span class="md-qslc-index-count md-mono">{move || count()}</span>
              </a>
            }
          })
          .collect_view()}
      </div>
    </nav>
  }
}
