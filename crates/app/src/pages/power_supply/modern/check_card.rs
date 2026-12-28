//! 一张选用检查卡：`C1` 方框 + 查项 + `CHECK` 旗标 → 原句整句 → 底部摘词。
//!
//! 原句经 `kt_tracked` 走知识库词典；查项与摘词由 `SUPPLY_CHECK_META` 给出并映射到三语词条，
//! 摘词全部是原句里出现的词。

use ham_web_core::power_supply::{SUPPLY_CHECK_META, SUPPLY_TIPS};
use leptos::prelude::*;

use super::labels::{check_key_key, tag_key};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn PwsCheckCard(index: usize) -> impl IntoView {
  let meta = SUPPLY_CHECK_META[index];
  let tip = SUPPLY_TIPS[index];
  let no = meta.no;
  let tone = meta.tone;
  let key_key = check_key_key(meta.key);
  let tags = meta
    .tags
    .iter()
    .map(|tag| {
      let key = tag_key(tag);
      view! { <span>{move || t(key)}</span> }
    })
    .collect_view();

  view! {
    <article class="md-pws-check" data-tone=tone>
      <div class="md-pws-check-head">
        <span class="md-pws-check-box md-mono" aria-hidden="true">{no}</span>
        <b class="md-pws-check-key">{move || t(key_key)}</b>
        <span class="md-pws-check-flag md-mono">
          {move || t("knowledge.pws-check-flag")}
        </span>
      </div>
      <p class="md-pws-check-text">{move || kt_tracked(tip)}</p>
      <div class="md-pws-check-tags">{tags}</div>
    </article>
  }
}
