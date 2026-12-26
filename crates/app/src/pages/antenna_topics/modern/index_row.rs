//! 四题索引的一行：题号 / 题名与范围 / 右对齐的键读数。

use ham_web_core::antenna_topics::ATP_TOPICS;
use leptos::prelude::*;

use super::labels::{index_hint_key, index_key_key, index_name_key};
use crate::i18n::t;

#[component]
pub(super) fn AtpIndexRow(index: usize) -> impl IntoView {
  let Some(topic) = ATP_TOPICS.get(index) else {
    return ().into_any();
  };
  let (Some(name_key), Some(hint_key), Some(key_key)) = (
    index_name_key(index),
    index_hint_key(index),
    index_key_key(index),
  ) else {
    return ().into_any();
  };

  view! {
    <div class="md-atp-index-row" data-tone=topic.tone role="listitem">
      <span class="md-atp-index-no md-mono">{topic.no}</span>
      <div class="md-atp-index-main">
        <b>{move || t(name_key)}</b>
        <i>{move || t(hint_key)}</i>
      </div>
      <span class="md-atp-index-key md-mono">{move || t(key_key)}</span>
    </div>
  }
  .into_any()
}
