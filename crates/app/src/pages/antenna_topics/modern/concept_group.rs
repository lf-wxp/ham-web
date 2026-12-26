//! 一个概念组：组头（组键 / 组名 / 副行）+ 两列概念卡（窄屏单列）。

use ham_web_core::antenna_topics::{AtpConceptGroup as AtpGroupMeta, AtpTopic};
use leptos::prelude::*;

use super::concept_card::AtpConceptCard;
use super::labels::group_copy;
use crate::i18n::t;

#[component]
pub(super) fn AtpGroupBlock(
  topic: &'static AtpTopic,
  topic_index: usize,
  group: &'static AtpGroupMeta,
) -> impl IntoView {
  let Some(copy) = group_copy(topic_index, group.key) else {
    return ().into_any();
  };
  // 展示编号按组序累加，不跟源下标走：陷阱「代价」源下标是 2，展示时排在第 5 张。
  let display_start = topic
    .groups
    .iter()
    .take_while(|item| item.key != group.key)
    .map(|item| item.indices.len())
    .sum::<usize>()
    + 1;
  let cards = group
    .indices
    .iter()
    .copied()
    .enumerate()
    .map(|(offset, concept_index)| {
      let display_no = display_start + offset;
      view! {
        <AtpConceptCard
          topic_index=topic_index
          concept_index=concept_index
          display_no=display_no
        />
      }
    })
    .collect_view();

  view! {
    <div class="md-atp-grp" data-group=group.key>
      <div class="md-atp-grp-head">
        <span class="md-mono">{group.key}</span>
        <b>{move || t(copy.label)}</b>
        <i>{move || t(copy.hint)}</i>
      </div>
      <div class="md-atp-grp-items">{cards}</div>
    </div>
  }
  .into_any()
}
