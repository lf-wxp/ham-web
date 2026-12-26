//! 03 要点的一张卡（F1–F4）：编号 / 标签 / 关联候选 → 标题 → 原文 → 胶囊。
//!
//! 原文逐字取自 `PRACTICAL_ANTENNAS_TIPS`（经 `kt_tracked`）；关联候选只列名称、
//! 不可点击；F2 额外挂两档电压块。

use ham_web_core::practical_antennas::{
  PRACTICAL_ANTENNAS_TABLE, PRACTICAL_ANTENNAS_TIPS, PRACTICAL_TIPS_META,
};
use leptos::prelude::*;

use super::chips::PtChips;
use super::hv_tiers::PtHvTiers;
use super::labels::{TIP_CHIPS, TIP_TAG_KEYS, TIP_TITLE_KEYS};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn PtTipCard(index: usize) -> impl IntoView {
  let Some(meta) = PRACTICAL_TIPS_META.get(index) else {
    return ().into_any();
  };
  let Some(&text) = PRACTICAL_ANTENNAS_TIPS.get(index) else {
    return ().into_any();
  };
  let title_key = TIP_TITLE_KEYS[index];
  let tag_key = TIP_TAG_KEYS[index];
  let chips = TIP_CHIPS[index];
  let links = meta
    .links
    .iter()
    .filter_map(|&link| {
      PRACTICAL_ANTENNAS_TABLE.get(link).map(|&(name, _, _, _)| {
        view! { <span class="md-pt-link-chip">{move || kt_tracked(name)}</span> }
      })
    })
    .collect_view();

  view! {
    <article class="md-pt-tip" data-tone=meta.tone>
      <header class="md-pt-tip-head">
        <span class="md-pt-tip-no md-mono">{meta.no}</span>
        <span class="md-pt-tip-tag">{move || t(tag_key)}</span>
        <span class="md-pt-tip-links">{links}</span>
      </header>
      <h3>{move || t(title_key)}</h3>
      <p class="md-pt-tip-text">{move || kt_tracked(text)}</p>
      {(meta.figure == "hv").then(|| view! { <PtHvTiers /> })}
      <PtChips keys=chips />
    </article>
  }
  .into_any()
}
