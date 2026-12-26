//! 概念组与要点区：A / B / C 分组的概念卡（每卡带 KEY 摘录）→ 该专题的要点列表。
//!
//! 四条专题共用这一块；分组只影响排列，概念与要点正文经 `kt_tracked` 走知识库词典。

use ham_web_core::antenna_topics::AtpTopic;
use leptos::prelude::*;

use super::concept_group::AtpGroupBlock;
use super::labels::tips_title_key;
use crate::i18n::{t, tp};
use crate::kit_modern::knowledge_parts::ModernNumberedTips;

#[component]
pub(super) fn AtpRegister(topic: &'static AtpTopic, topic_index: usize) -> impl IntoView {
  let Some(tips_key) = tips_title_key(topic_index) else {
    return ().into_any();
  };
  let groups = topic
    .groups
    .iter()
    .map(|group| view! { <AtpGroupBlock topic=topic topic_index=topic_index group=group /> })
    .collect_view();
  let tips = topic.tips;
  let tip_count = tips.len();

  view! {
    <div class="md-atp-reg">{groups}</div>
    <div class="md-atp-tipsblock">
      <div class="md-atp-tips-head">
        <h3>{move || t(tips_key)}</h3>
        <span class="md-mono">
          {tp("exam.formula-item-count", tip_count, &[&tip_count.to_string()])}
        </span>
      </div>
      <ModernNumberedTips
        class="md-atp-tips"
        row_class="md-atp-tip"
        number_class="md-atp-tip-no md-mono"
        tips=tips
        decorative_number=true
      />
    </div>
  }
  .into_any()
}
