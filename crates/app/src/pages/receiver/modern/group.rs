//! 01 指标牌的一组：组头（字母 / 组名 / 英文微标 / 条数 / 提示）+ 组内指标牌网格。
//!
//! 成员按 `RCV_METRIC_META.group` 过滤，组内保持 `RECEIVER_METRICS` 源顺序；
//! 组名与提示经 `labels.rs` 映射到三语词条，条数由分组成员数派生。

use ham_web_core::receiver::{RCV_METRIC_META, RcvGroupMeta};
use leptos::prelude::*;

use super::labels::{group_count_text, group_hint_key, group_name_key};
use super::metric_card::RcvMetricCard;
use crate::i18n::t;

#[component]
pub(super) fn RcvGroup(group: RcvGroupMeta) -> impl IntoView {
  let cards = RCV_METRIC_META
    .iter()
    .enumerate()
    .filter(|(_, meta)| meta.group == group.key)
    .map(|(index, _)| view! { <RcvMetricCard index=index /> })
    .collect_view();
  let name_key = group_name_key(group.name);
  let hint_key = group_hint_key(group.hint);
  let letter = group.letter;
  let en = group.en;
  let key = group.key;

  view! {
    <div class="md-rcv-group" data-tone=group.tone>
      <div class="md-rcv-group-head">
        <h3 class="md-rcv-group-name">{letter}" · "{move || t(name_key)}</h3>
        <span class="md-rcv-group-en md-mono">{en}</span>
        <span class="md-rcv-group-count md-mono">{move || group_count_text(key)}</span>
        <span class="md-rcv-group-hint">{move || t(hint_key)}</span>
      </div>
      <div class="md-rcv-grid">{cards}</div>
    </div>
  }
}
