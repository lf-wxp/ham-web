//! 一张核心概念卡：编号 / 英文微标 / 术语 / 整句说明 / 摘词。
//!
//! 术语与说明经 `kt_tracked` 走知识库词典；编号、色相、英文微标与摘词来自
//! `MW_CONCEPT_META` 并映射到三语词条。卡片不是按钮：没有 hover 位移、没有详情入口或收藏星标。

use ham_web_core::microwave::{MICROWAVE_CONCEPTS, MW_CONCEPT_META};
use leptos::prelude::*;

use super::labels::concept_key_key;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn MwConceptCard(index: usize) -> impl IntoView {
  let (term, desc) = MICROWAVE_CONCEPTS[index];
  let meta = MW_CONCEPT_META[index];
  let no = meta.no;
  let tone = meta.tone;
  let en = meta.en;
  let key = concept_key_key(meta.key);

  view! {
    <article class="md-mw-concept" data-tone=tone data-no=no>
      <div class="md-mw-concept-top">
        <span class="md-mw-concept-no md-mono" aria-hidden="true">{no}</span>
        <span class="md-mw-concept-en md-mono">{en}</span>
      </div>
      <b class="md-mw-concept-name">{move || kt_tracked(term)}</b>
      <p class="md-mw-concept-desc">{move || kt_tracked(desc)}</p>
      <div class="md-mw-concept-key md-mono">{move || t(key)}</div>
    </article>
  }
}
