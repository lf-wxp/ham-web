//! 值班总则卡（第 1 条）：编号 / 总则标签 / 英文小标 / 压缩标题 / 原文整句 + 右侧印章。
//!
//! 标题「统一指挥，先听后发」是从第 1 条原文压缩的读者标题，正文仍是原文整句（经
//! `kt_tracked` 走知识库词典）；印章是静态装饰（`aria-hidden`），不表示状态。

use ham_web_core::emcomm::{EMCOMM_RULE_META, EMCOMM_TIPS};
use leptos::prelude::*;

use super::labels::rule_tag_text;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn EmcommRuleLead(index: usize) -> impl IntoView {
  let meta = EMCOMM_RULE_META[index];
  let tip = EMCOMM_TIPS[index];
  let key = meta.key;
  let no = meta.no;
  let tag = meta.tag;
  let en = meta.en;

  view! {
    <article class="md-ew-rule-lead" data-key=key>
      <div class="md-ew-rule-lead-main">
        <div class="md-ew-rule-top">
          <span class="md-ew-rule-no md-mono">{no}</span>
          <span class="md-ew-rule-tag">{move || rule_tag_text(tag)}</span>
          <span class="md-ew-rule-en md-mono">{en}</span>
        </div>
        <h4 class="md-ew-rule-title">
          {move || t("knowledge.emcomm-rule-lead-title")}
        </h4>
        <p>{move || kt_tracked(tip)}</p>
      </div>
      <div class="md-ew-stamp" aria-hidden="true">
        <b>{move || t("knowledge.emcomm-stamp-listen")}</b>
        <b>{move || t("knowledge.emcomm-stamp-send")}</b>
        <i class="md-mono">"LISTEN FIRST"</i>
      </div>
    </article>
  }
}
