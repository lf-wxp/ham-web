//! 01 核心概念的一组：组头（字母 · 组名 / 英文微标 / 条数 / 提示）+ 组内概念卡网格。
//!
//! 成员按 `PA_GROUPS` 的 key 过滤，组内保持 `PA_CONCEPTS` 源顺序；组名与提示经
//! `labels.rs` 映射到三语词条，条数由分组成员数派生。

use ham_web_core::amplifier::{PaGroupMeta, pa_group_indices};
use leptos::prelude::*;

use super::concept_card::AmpConceptCard;
use super::labels::{group_count_text, group_hint_key, group_name_key};
use crate::i18n::t;

#[component]
pub(super) fn AmpGroup(group: PaGroupMeta) -> impl IntoView {
  let cards = pa_group_indices(group.key)
    .into_iter()
    .map(|index| view! { <AmpConceptCard index=index /> })
    .collect_view();
  let name_key = group_name_key(group.key);
  let hint_key = group_hint_key(group.key);
  let letter = group.letter;
  let en = group.en;
  let key = group.key;
  let tone = group.tone;

  view! {
    <section class="md-amp-group" data-tone=tone data-group=key>
      <div class="md-amp-group-head">
        <h3 class="md-amp-group-name">{letter}" · "{move || t(name_key)}</h3>
        <span class="md-amp-group-en md-mono">{en}</span>
        <span class="md-amp-group-count md-mono">{move || group_count_text(key)}</span>
        <span class="md-amp-group-hint">{move || t(hint_key)}</span>
      </div>
      <div class="md-amp-grid">{cards}</div>
    </section>
  }
}
