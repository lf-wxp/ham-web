//! 一张值班纪律卡（02–05）：编号 / 短标签 / 英文小标 / 原文整句。
//!
//! 短标签经词条映射；正文经 `kt_tracked` 走知识库词典；四条平行，不表示执行步骤。

use ham_web_core::emcomm::{EMCOMM_RULE_META, EMCOMM_TIPS};
use leptos::prelude::*;

use super::labels::rule_tag_text;
use crate::data::kt_tracked;

#[component]
pub(super) fn EmcommRuleCard(index: usize) -> impl IntoView {
  let meta = EMCOMM_RULE_META[index];
  let tip = EMCOMM_TIPS[index];
  let key = meta.key;
  let no = meta.no;
  let tag = meta.tag;
  let en = meta.en;

  view! {
    <article class="md-ew-rule" data-key=key>
      <div class="md-ew-rule-top">
        <span class="md-ew-rule-no md-mono">{no}</span>
        <span class="md-ew-rule-tag">{move || rule_tag_text(tag)}</span>
        <span class="md-ew-rule-en md-mono">{en}</span>
      </div>
      <p>{move || kt_tracked(tip)}</p>
    </article>
  }
}
