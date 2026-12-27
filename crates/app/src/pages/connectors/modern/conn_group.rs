//! 01 接头册的一组：组头（组名 / 英文小标 / 种数）+ 小注 + 列头 + 该组行。

use ham_web_core::connectors::{ConnectorGroup, connector_group_count, connector_group_rows};
use leptos::prelude::*;

use super::conn_group_meta;
use super::conn_row::CnConnRow;
use super::kind_count_text;
use crate::i18n::t;

#[component]
pub(super) fn CnConnGroup(group: ConnectorGroup) -> impl IntoView {
  let meta = conn_group_meta(group);
  let rows = connector_group_rows(group)
    .into_iter()
    .map(|index| view! { <CnConnRow index=index /> })
    .collect_view();
  let count = connector_group_count(group);

  view! {
    <div class="md-cn-group" data-tone=meta.tone>
      <div class="md-cn-group-head">
        <span class="md-cn-group-name">{move || t(meta.name)}</span>
        <span class="md-cn-group-en md-mono">{move || t(meta.en)}</span>
        <span class="md-cn-group-count md-mono">{kind_count_text(count)}</span>
      </div>
      <div class="md-cn-group-hint">{move || t(meta.hint)}</div>
      <div class="md-cn-colhead">
        <span>{move || t("knowledge.cn-colhead-model-spec")}</span>
        <span>{move || t(meta.read_head)}</span>
      </div>
      <ol class="md-cn-conn-list">{rows}</ol>
    </div>
  }
}
