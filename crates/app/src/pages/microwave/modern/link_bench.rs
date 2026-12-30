//! 页头点对点链路台：标题行 + A ⇄ B 窄波束示意 + 三格读数 + 读图注。
//!
//! 三格读数里第一格取自 `MW_BAND_META` / `MICROWAVE_BANDS` 的第一段（3cm 与
//! 10.0–10.5 GHz），另外两格是「窄波束 · 两台抛物面」与「先对准 · 再发射」的固定读法；
//! 示意只画两台抛物面之间的窄波束与对准点，不标距离、增益、功率或频点读数。

use ham_web_core::microwave::{MICROWAVE_BANDS, MW_BAND_META};
use leptos::prelude::*;

use super::link_fig::MwLinkFig;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn MwLinkBench() -> impl IntoView {
  let wave = MW_BAND_META[0].wave;
  let freq = MICROWAVE_BANDS[0].1;
  view! {
    <div class="md-mw-link">
      <div class="md-mw-link-head">
        <span>{move || t("knowledge.mw-link-title")}</span>
        <span class="md-mono">{move || t("knowledge.dcm-fig-tag")}</span>
      </div>
      <div class="md-mw-link-body">
        <MwLinkFig />
      </div>
      <div
        class="md-mw-link-read"
        role="list"
        aria-label=move || t("knowledge.mw-link-read-aria")
      >
        <div role="listitem">
          <span class="md-mono">{wave}</span>
          <b>{move || t("radio.band")}</b>
          <i>{move || kt_tracked(freq)}</i>
        </div>
        <div role="listitem">
          <span class="md-mono">{move || t("knowledge.mw-link-beam-code")}</span>
          <b>{move || t("knowledge.mw-chip-narrow-beam")}</b>
          <i>{move || t("knowledge.mw-link-beam-sub")}</i>
        </div>
        <div role="listitem">
          <span class="md-mono">{move || t("knowledge.mw-link-aim-code")}</span>
          <b>{move || t("knowledge.mw-link-aim-title")}</b>
          <i>{move || t("knowledge.mw-link-aim-sub")}</i>
        </div>
      </div>
      <p class="md-mw-link-note">{move || t("knowledge.mw-link-note")}</p>
    </div>
  }
}
