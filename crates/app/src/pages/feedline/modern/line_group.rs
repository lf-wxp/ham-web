//! 01 馈线册的一组：组头（组名 / 英文小标 / 条数）+ 列头 + 该组行。

use ham_web_core::feedline::{FeedlineGroup, feedline_group_count};
use leptos::prelude::*;

use super::line_row::FlLineRow;
use super::{group_meta, group_rows};
use crate::i18n::t;
use crate::kit_modern::knowledge_parts;

#[component]
pub(super) fn FlLineGroup(group: FeedlineGroup) -> impl IntoView {
  let meta = group_meta(group);
  let rows = group_rows(group)
    .into_iter()
    .map(|index| view! { <FlLineRow index=index /> })
    .collect_view();
  let count = feedline_group_count(group);

  view! {
    <div class="md-fl-group" data-tone=meta.tone>
      <div class="md-fl-group-head">
        <span class="md-fl-group-name">{move || t(meta.name)}</span>
        <span class="md-fl-group-en md-mono">{move || t(meta.en)}</span>
        <span class="md-fl-group-count md-mono">
          {move || knowledge_parts::item_count_text(count)}
        </span>
      </div>
      <div class="md-fl-colhead">
        <span>{move || t("knowledge.fl-colhead-line")}</span>
        <span>{move || t(meta.read_head)}</span>
      </div>
      <ol class="md-fl-line-list">{rows}</ol>
    </div>
  }
}
