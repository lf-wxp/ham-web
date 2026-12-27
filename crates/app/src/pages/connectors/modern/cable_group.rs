//! 02 电缆册的一组：组头（组名 / 英文小标 / 种数）+ 小注 + 列头 + 该组行。

use ham_web_core::connectors::{CableGroup, cable_group_count, cable_group_rows};
use leptos::prelude::*;

use super::cable_group_meta;
use super::cable_row::CnCableRow;
use super::coax50_hint_text;
use super::kind_count_text;
use crate::i18n::t;

#[component]
pub(super) fn CnCableGroup(group: CableGroup) -> impl IntoView {
  let meta = cable_group_meta(group);
  let rows = cable_group_rows(group)
    .into_iter()
    .map(|index| view! { <CnCableRow index=index /> })
    .collect_view();
  let count = cable_group_count(group);
  let hint = move || {
    if group == CableGroup::Coax50 {
      coax50_hint_text()
    } else {
      t(meta.hint)
    }
  };

  view! {
    <div class="md-cn-group" data-tone=meta.tone>
      <div class="md-cn-group-head">
        <span class="md-cn-group-name">{move || t(meta.name)}</span>
        <span class="md-cn-group-en md-mono">{move || t(meta.en)}</span>
        <span class="md-cn-group-count md-mono">{kind_count_text(count)}</span>
      </div>
      <div class="md-cn-group-hint">{hint}</div>
      <div class="md-cn-colhead">
        <span>{move || t("knowledge.cn-colhead-model-structure")}</span>
        <span>{move || t(meta.read_head)}</span>
      </div>
      <ol class="md-cn-cable-list">{rows}</ol>
    </div>
  }
}
