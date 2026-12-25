//! 01 方向卡：编号 / 英文小标 + 术语 + 端口条 + 原文整句 + 典型用途。
//!
//! 术语与原文经 `kt_tracked` 走知识库词典；端口条只区分两端类型，不表示好坏。

use ham_web_core::balun::{BALUN_CONCEPTS, BalunConceptGroup, balun_concept_count};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::ports::BnPorts;
use crate::data::kt_tracked;
use crate::i18n::t;

/// 英文小标、天线侧端口和典型用途；馈线侧都是不平衡端口。
pub(super) type DirectionLabels = (&'static str, &'static str, &'static str);
pub(super) const DIRECTION_LABELS: [DirectionLabels;
  balun_concept_count(BalunConceptGroup::Direction)] = [
  (
    "BALUN",
    "knowledge.fl-kind-balanced",
    "knowledge.bn-dir-balun-key",
  ),
  (
    "UNUN",
    "knowledge.bn-port-unbalanced",
    "knowledge.bn-dir-unun-key",
  ),
];

#[component]
pub(super) fn BnDirectionCard(index: usize, labels: DirectionLabels) -> impl IntoView {
  let (term, text) = BALUN_CONCEPTS[index];
  let (en, first, key) = labels;
  let no = format_ordinal(index);

  view! {
    <article class="md-bn-dir" data-tone="blue">
      <div class="md-bn-dir-top">
        <span class="md-bn-no md-mono">{no}</span>
        <span class="md-bn-dir-en md-mono">{en}</span>
      </div>
      <h3>{move || kt_tracked(term)}</h3>
      <BnPorts first=first second="knowledge.bn-port-unbalanced" />
      <p>{move || kt_tracked(text)}</p>
      <div class="md-bn-card-key">
        <span>{move || t("knowledge.bn-key-typical")}</span>
        <b>{move || t(key)}</b>
      </div>
    </article>
  }
}
