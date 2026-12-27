//! 一节左栏的仪器卡：头行（名称 + 右旗标）+ 300 × 132 示意图 + 两条读数 + 读图注。
//!
//! 仪器只画本节原文里的关系，不是读数；读屏由两条要点（`role="list"`）与读图注承担，
//! SVG 本身 `aria-hidden`。旗标（`2 BOUNDARIES` / `SAME f₀` / `T sys` / `d ≥ λ/2`）
//! 取自 `THEORY_SECTION_META`，只服务扫读、不翻译。

use ham_web_core::antenna_theory::THEORY_SECTION_META;
use leptos::prelude::*;

use super::instrument_svg::AthInstrumentSvg;
use super::labels::{inst_note_text, inst_reads, inst_reads_aria_text, inst_title_text};
use crate::i18n::t;

#[component]
pub(super) fn AthInstrument(index: usize) -> impl IntoView {
  let Some(meta) = THEORY_SECTION_META.get(index) else {
    return ().into_any();
  };
  let key = meta.key;
  let reads = inst_reads(key)
    .into_iter()
    .flat_map(|items| items.into_iter())
    .map(|(label, value)| {
      view! {
        <span role="listitem">
          <i>{move || t(label)}</i>
          <b>{move || t(value)}</b>
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-ath-inst">
      <div class="md-ath-inst-head">
        <span>{move || inst_title_text(key)}</span>
        <span class="md-mono">{meta.flag}</span>
      </div>
      <div class="md-ath-inst-figure">
        <AthInstrumentSvg kind=key />
      </div>
      <div
        class="md-ath-inst-read"
        role="list"
        aria-label=move || inst_reads_aria_text(index)
      >
        {reads}
      </div>
      <p class="md-ath-inst-note">{move || inst_note_text(key)}</p>
    </div>
  }
  .into_any()
}
