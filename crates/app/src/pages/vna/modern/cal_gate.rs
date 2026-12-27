//! 02 校准门右侧的门：头行（`校准件 / SOLT` + `SHORT · OPEN · LOAD · THRU`）+
//! 四枚 SOLT pip + 三枚金标（或电子校准 / 消除系统误差 / 准确测量的前提）+
//! 三条复校触发（预热后校准；改频率范围或线缆后重新校准）。
//!
//! 四件套与三条触发只是把 02 左侧两段原文里的括注与条件拆开扫读，不补校准步骤、
//! 标准件型号或误差模型。

use ham_web_core::text::format_ordinal;
use ham_web_core::vna::{VNA_RECAL, VNA_SOLT};
use leptos::prelude::*;

use super::labels::{recal_action_key, recal_word_key, solt_word_key};
use crate::i18n::t;
use crate::ui::{Badge, BadgeTone};

/// 门上的三枚金标词条。
const GATE_FLAGS: [&str; 3] = [
  "knowledge.vna-gate-flag-ecal",
  "knowledge.vna-gate-flag-error",
  "knowledge.vna-gate-flag-premise",
];

#[component]
pub(super) fn VnaCalGate() -> impl IntoView {
  let solt = VNA_SOLT
    .iter()
    .map(|item| {
      view! {
        <div class="md-vna-solt-pip" role="listitem">
          <span class="md-vna-solt-letter md-mono" aria-hidden="true">
            {item.letter}
          </span>
          <b>{move || t(solt_word_key(item.key))}</b>
          <i class="md-mono">{item.en}</i>
        </div>
      }
    })
    .collect_view();

  let flags = GATE_FLAGS
    .iter()
    .map(|&key| view! { <Badge tone=BadgeTone::Warn>{move || t(key)}</Badge> })
    .collect_view();

  let triggers = VNA_RECAL
    .iter()
    .enumerate()
    .map(|(index, item)| {
      let no = format_ordinal(index);
      let word_key = recal_word_key(item.key);
      let action_key = recal_action_key(item.key);
      view! {
        <div class="md-vna-trigger">
          <span class="md-mono" aria-hidden="true">
            {no}
          </span>
          <b>{move || t(word_key)}</b>
          <i>{move || t(action_key)}</i>
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-vna-gate">
      <div class="md-vna-gate-head">
        <span>{move || t("knowledge.vna-gate-title")}</span>
        <span class="md-mono">"SHORT · OPEN · LOAD · THRU"</span>
      </div>
      <div
        class="md-vna-solt"
        role="list"
        aria-label=move || t("knowledge.vna-solt-aria")
      >
        {solt}
      </div>
      <div class="md-vna-gate-flag">{flags}</div>
      <div class="md-vna-triggers">
        <span class="md-vna-triggers-head md-mono">
          {move || t("knowledge.vna-triggers-head")}
        </span>
        {triggers}
      </div>
    </div>
  }
}
