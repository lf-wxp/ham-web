//! 参考台账的索引 chips：`结构 05 · 类别 04 · 分区 10 · 斜杠 07 · 规则 06`。
//!
//! 只是同一组台账的紧凑视图，不筛选、不跳转；计数由 core 表长派生。

use ham_web_core::callsign::{
  CALL_AREA_TABLE, CALLSIGN_RULES, CALLSIGN_STRUCTURE, SLASH_SUFFIXES, STATION_TYPES,
};
use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn AtlasIndex() -> impl IntoView {
  let items = [
    ("knowledge.rg-format-structure", CALLSIGN_STRUCTURE.len()),
    ("exam.class-column", STATION_TYPES.len()),
    ("knowledge.cls-atlas-chip-area", CALL_AREA_TABLE.len()),
    ("knowledge.cls-atlas-chip-slash", SLASH_SUFFIXES.len()),
    ("radio.rule", CALLSIGN_RULES.len()),
  ]
  .into_iter()
  .map(|(key, count)| {
    view! {
      <span class="md-cls-atlas-chip md-mono">
        <span>{move || t(key)}</span>
        <b>{format!("{count:02}")}</b>
      </span>
    }
  })
  .collect_view();

  view! {
    <div class="md-cls-atlas-index">
      <span class="md-label md-mono" aria-hidden="true">
        "INDEX"
      </span>
      {items}
    </div>
  }
}
