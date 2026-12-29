//! 一张核心概念卡：编号 / 术语 / 英文微标 / 关系图 / 整句说明 / 摘词。
//!
//! 术语与说明经 `kt_tracked` 走知识库词典；编号、色相、关系图键与摘词来自
//! `PA_CONCEPT_META`。C5 是宽卡（`data-wide="1"`）：图在左、说明与摘词在右并整体垂直居中。
//! 卡片不是按钮：没有 hover 位移、没有详情入口或收藏星标。

use ham_web_core::amplifier::{PA_CONCEPT_META, PA_CONCEPTS};
use leptos::prelude::*;

use super::concept_fig::AmpConceptFig;
use super::labels::concept_key_key;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AmpConceptCard(index: usize) -> impl IntoView {
  let (term, desc) = PA_CONCEPTS[index];
  let meta = PA_CONCEPT_META[index];
  let no = meta.no;
  let en = meta.en;
  let tone = meta.tone;
  let fig = meta.fig;
  let wide = meta.wide;
  let key = concept_key_key(meta.key);

  let body = if wide {
    view! {
      <div class="md-amp-concept-side">
        <p class="md-amp-concept-desc">{move || kt_tracked(desc)}</p>
        <div class="md-amp-concept-foot">
          <span class="md-amp-label">{move || t("knowledge.flt-chip-label")}</span>
          <span class="md-amp-concept-key">{move || t(key)}</span>
        </div>
      </div>
    }
    .into_any()
  } else {
    view! {
      <>
        <p class="md-amp-concept-desc">{move || kt_tracked(desc)}</p>
        <div class="md-amp-concept-foot">
          <span class="md-amp-label">{move || t("knowledge.flt-chip-label")}</span>
          <span class="md-amp-concept-key">{move || t(key)}</span>
        </div>
      </>
    }
    .into_any()
  };

  view! {
    <article
      class="md-amp-concept"
      data-tone=tone
      data-no=no
      data-wide=wide.then_some("1")
    >
      <div class="md-amp-concept-head">
        <span class="md-amp-concept-no md-mono" aria-hidden="true">{no}</span>
        <b class="md-amp-concept-name">{move || kt_tracked(term)}</b>
        <span class="md-amp-concept-en md-mono">{en}</span>
      </div>
      <AmpConceptFig fig=fig />
      {body}
    </article>
  }
}
