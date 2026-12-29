//! 一张概念落点卡：C 编号 + 术语 + 英文微标 → RX / TX 与落点站名 → 说明 → 卡底关键行。
//!
//! 术语与说明经 `kt_tracked` 走知识库词典；编号、英文微标、色相、链路、站名与关键行
//! 由 `TRX_CONCEPT_META` 给出（与 `TRANSCEIVER_CONCEPTS` 源顺序一一对应），
//! 站名与关键行经映射表走三语词条。

use ham_web_core::transceiver::{TRANSCEIVER_CONCEPTS, TRX_CONCEPT_META};
use leptos::prelude::*;

use super::labels::{concept_key_key, station_key};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn TrxConceptCard(index: usize) -> impl IntoView {
  let (term, desc) = TRANSCEIVER_CONCEPTS[index];
  let meta = TRX_CONCEPT_META[index];
  let no = meta.no;
  let en = meta.en;
  let tone = meta.tone;
  let lane = meta.lane;
  let station = station_key(meta.station);
  let key = concept_key_key(meta.key);

  view! {
    <article class="md-trx-concept" data-tone=tone>
      <div class="md-trx-concept-head">
        <span class="md-trx-concept-no md-mono" aria-hidden="true">{no}</span>
        <h3 class="md-trx-concept-name">{move || kt_tracked(term)}</h3>
        <span class="md-trx-concept-en md-mono">{en}</span>
      </div>
      <p class="md-trx-concept-station">
        <span class="md-mono">{lane}</span>
        {move || t(station)}
      </p>
      <p class="md-trx-concept-desc">{move || kt_tracked(desc)}</p>
      <span class="md-trx-concept-key">{move || t(key)}</span>
    </article>
  }
}
