//! 一张选购决策卡：编号 + 短名 → 关键行 → 摘词 chips → 完整原句。
//!
//! 原句经 `kt_tracked` 走知识库词典；短名、关键行与摘词由 `TRX_TIP_META` 给出并映射到
//! 三语词条，只是扫读摘词，完整意思仍以原句为准。

use ham_web_core::transceiver::{BUYING_TIPS, TRX_TIP_META};
use leptos::prelude::*;

use super::labels::{chip_key, short_key, tip_key_key};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn TrxBuyCard(index: usize) -> impl IntoView {
  let tip = BUYING_TIPS[index];
  let meta = TRX_TIP_META[index];
  let no = meta.no;
  let tone = meta.tone;
  let short = short_key(meta.short);
  let key = tip_key_key(meta.key);
  let chips = meta
    .chips
    .iter()
    .map(|chip| {
      let chip_key = chip_key(chip);
      view! { <span>{move || t(chip_key)}</span> }
    })
    .collect_view();

  view! {
    <article class="md-trx-buy-card" data-tone=tone>
      <div class="md-trx-buy-head">
        <span class="md-trx-buy-no md-mono" aria-hidden="true">{no}</span>
        <span class="md-trx-buy-short">{move || t(short)}</span>
      </div>
      <p class="md-trx-buy-key">{move || t(key)}</p>
      <div class="md-trx-buy-chips">{chips}</div>
      <p class="md-trx-buy-text">{move || kt_tracked(tip)}</p>
    </article>
  }
}
