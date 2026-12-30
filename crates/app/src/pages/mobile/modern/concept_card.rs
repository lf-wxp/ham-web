//! 一张核心概念落点卡：编号 / 英文微标 / 术语 / 车上落点 / 说明 / 关键行。
//!
//! 术语与说明经 `kt_tracked` 走知识库词典；编号、色相、英文微标、落点与关键行来自
//! `MOB_CONCEPT_META` 并映射到三语词条。卡片不是按钮：没有 hover 位移、没有详情入口或收藏星标。

use ham_web_core::mobile::{MOB_CONCEPT_META, MOBILE_CONCEPTS};
use leptos::prelude::*;

use super::labels::{concept_key_key, station_at_key, station_where_key};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn MobConceptCard(index: usize) -> impl IntoView {
  let (term, desc) = MOBILE_CONCEPTS[index];
  let meta = MOB_CONCEPT_META[index];
  let no = meta.no;
  let tone = meta.tone;
  let en = meta.en;
  let key = concept_key_key(meta.key);
  let where_key = station_where_key(meta.station_where);
  let at_key = station_at_key(meta.station_at);

  view! {
    <article class="md-mob-concept" data-tone=tone data-no=no>
      <div class="md-mob-concept-head">
        <span class="md-mob-concept-no md-mono" aria-hidden="true">{no}</span>
        <b class="md-mob-concept-name">{move || kt_tracked(term)}</b>
        <span class="md-mob-concept-en md-mono">{en}</span>
      </div>
      <p class="md-mob-concept-station">
        <span class="md-mono">{move || t(where_key)}</span>
        {move || t(at_key)}
      </p>
      <p class="md-mob-concept-desc">{move || kt_tracked(desc)}</p>
      <span class="md-mob-concept-key">{move || t(key)}</span>
    </article>
  }
}
