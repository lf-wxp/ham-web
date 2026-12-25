//! 01 实现卡：编号 + 标签 + 英文小标 + 术语 + 原文 + 三个要点 chips。
//!
//! 术语与原文经 `kt_tracked` 走知识库词典；chips 只摘原文词组，不写推荐语。

use ham_web_core::balun::{BALUN_CONCEPTS, BalunConceptGroup, balun_concept_count};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;

/// 同一实现的小标、标签与要点放在一起，避免按三份下标表拼接。
pub(super) type ImplLabels = (&'static str, &'static str, [&'static str; 3]);
pub(super) const IMPL_LABELS: [ImplLabels; balun_concept_count(BalunConceptGroup::Impl)] = [
  (
    "CURRENT",
    "knowledge.bn-impl-tag-choke",
    [
      "knowledge.bn-chip-cur-1",
      "knowledge.bn-chip-cur-2",
      "knowledge.bn-chip-cur-3",
    ],
  ),
  (
    "VOLTAGE",
    "knowledge.bn-impl-tag-transformer",
    [
      "knowledge.bn-chip-vol-1",
      "knowledge.bn-chip-vol-2",
      "knowledge.bn-chip-vol-3",
    ],
  ),
  (
    "CHOKE",
    "knowledge.bn-impl-tag-coil",
    [
      "knowledge.bn-chip-chk-1",
      "knowledge.bn-chip-chk-2",
      "knowledge.bn-chip-chk-3",
    ],
  ),
];

#[component]
pub(super) fn BnImplCard(index: usize, labels: ImplLabels) -> impl IntoView {
  let (term, text) = BALUN_CONCEPTS[index];
  let (en, tag, chips) = labels;
  let no = format_ordinal(index);
  let chips_view = chips
    .into_iter()
    .map(|key| view! { <span>{move || t(key)}</span> })
    .collect_view();

  view! {
    <article class="md-bn-impl" data-tone="accent">
      <div class="md-bn-impl-top">
        <span class="md-bn-no md-mono">{no}</span>
        <span class="md-bn-impl-tag">{move || t(tag)}</span>
        <span class="md-bn-impl-en md-mono">{en}</span>
      </div>
      <h3>{move || kt_tracked(term)}</h3>
      <p>{move || kt_tracked(text)}</p>
      <div class="md-bn-chips">{chips_view}</div>
    </article>
  }
}
