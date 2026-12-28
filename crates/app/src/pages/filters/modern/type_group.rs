//! 01 器件类型的一个分组：组头（名称 / 英文小标 / 计数 / 提示）+ 组内曲线卡。
//!
//! 分组只按原文用途归成「频率门 / 专用器件」两组，组内保持 `FILTER_TYPES` 源顺序；
//! 组名与提示映射到界面词条。

use ham_web_core::filters::{FILTER_GROUPS, filter_group_indices};
use leptos::prelude::*;

use super::labels::{group_count_text, group_hint_key, group_name_key};
use super::type_card::FltTypeCard;
use crate::i18n::t;

#[component]
pub(super) fn FltTypeGroup(group_index: usize) -> impl IntoView {
  let group = FILTER_GROUPS[group_index];
  let key = group.key;
  let tone = group.tone;
  let en = group.en;
  let name_key = group_name_key(key);
  let hint_key = group_hint_key(key);
  let indices = filter_group_indices(key);
  let count = indices.len();
  let cards = indices
    .into_iter()
    .map(|index| view! { <FltTypeCard index=index /> })
    .collect_view();

  view! {
    <section class="md-flt-group" data-tone=tone data-size=count.to_string()>
      <div class="md-flt-group-head">
        <span class="md-flt-group-name">{move || t(name_key)}</span>
        <span class="md-flt-group-en md-mono">{en}</span>
        <span class="md-flt-group-count md-mono">{move || group_count_text(count)}</span>
        <span class="md-flt-group-hint">{move || t(hint_key)}</span>
      </div>
      <ol class="md-flt-grid">{cards}</ol>
    </section>
  }
}
