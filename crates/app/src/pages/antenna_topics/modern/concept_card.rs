//! 一张概念卡：编号 / 术语 → 概念正文 → 底部 KEY 摘录。
//!
//! 术语与正文逐字取自 `ham_web_core::antenna_topics` 的四组常量（经 `kt_tracked`
//! 挂知识库词典）；KEY 只摘原文里的数字 / 公式 / 结论词，供扫读。
//! 编号按展示顺序，KEY 按源数组下标，避免陷阱重排后摘录错挂。

use ham_web_core::antenna_topics::ATP_TOPICS;
use leptos::prelude::*;

use super::labels::key_read_key;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AtpConceptCard(
  topic_index: usize,
  concept_index: usize,
  display_no: usize,
) -> impl IntoView {
  let Some(topic) = ATP_TOPICS.get(topic_index) else {
    return ().into_any();
  };
  let Some(&(term, text)) = topic.concepts.get(concept_index) else {
    return ().into_any();
  };
  let no = format!("{display_no:02}");
  // KEY 只是扫读摘录：缺词条时只省掉 KEY 行，不能把术语与正文一起隐藏。
  let key = key_read_key(topic_index, concept_index).map(|key_key| {
    view! {
      <div class="md-atp-key">
        <span class="md-mono">"KEY"</span>
        <i>{move || t(key_key)}</i>
      </div>
    }
  });

  view! {
    <article class="md-atp-concept">
      <div class="md-atp-concept-top">
        <span class="md-atp-concept-no md-mono">{no}</span>
        <h3>{move || kt_tracked(term)}</h3>
      </div>
      <p>{move || kt_tracked(text)}</p>
      {key}
    </article>
  }
  .into_any()
}
