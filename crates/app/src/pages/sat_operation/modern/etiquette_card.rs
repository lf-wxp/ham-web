//! 一张通联纪律卡：编号 / 英文微标 / 字形 / 派生标题 / 原文整句 / 摘词 chips。
//!
//! 标题、英文微标与摘词只从原句摘出，不补新的规则、时长或设备型号；
//! 原文整句逐字经 `kt_tracked` 走知识库词典。

use ham_web_core::sat_operation::{SAT_ETIQUETTE, SAT_ETIQUETTE_META};
use leptos::prelude::*;

use super::chips::SoChips;
use super::glyph::SoGlyph;
use super::labels::etiquette_title_key;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn SoEtiquetteCard(index: usize) -> impl IntoView {
  let meta = SAT_ETIQUETTE_META[index];
  let title_key = etiquette_title_key(index);

  view! {
    <article class="md-so-eti" data-tone=meta.tone role="listitem">
      <div class="md-so-eti-top">
        <span class="md-so-eti-no md-mono">{meta.no}</span>
        <span class="md-so-eti-en md-mono">{meta.en}</span>
        <span class="md-so-eti-glyph" aria-hidden="true">
          <SoGlyph kind=meta.glyph />
        </span>
      </div>
      <b class="md-so-card-name">{move || t(title_key)}</b>
      <p>{move || kt_tracked(SAT_ETIQUETTE[index])}</p>
      <SoChips keys=meta.keys />
    </article>
  }
}
