//! 页头右栏「极光椭圆 / OVAL」：65°–70° 环带俯视示意 + Kp 0–9 刻度 + 窄屏三段尺。
//!
//! 示意图只表达环带位置与 Kp 南扩，是示意不是实时预报；Kp 刻度只作阈值示意，
//! 不是当前读数。`<720` 收起椭圆仪，换成高度随译文变化的三段尺，避免首屏被仪器占满。

use ham_web_core::aurora::{AU_CONCEPT_META, AU_LITE_READS};
use leptos::prelude::*;

use super::oval::AuOval;
use crate::i18n::t;

/// Kp 刻度 0–9 共 10 格，5 及以上为地磁暴档。
const KP_CELLS: usize = 10;
const KP_STORM_FROM: usize = 5;

#[component]
pub(super) fn AuSection() -> impl IntoView {
  let cells = (0..KP_CELLS)
    .map(|i| {
      let storm = if i >= KP_STORM_FROM { "1" } else { "0" };
      view! { <span data-storm=storm></span> }
    })
    .collect_view();

  view! {
    <div class="md-au-inst">
      <div class="md-au-inst-head">
        <span>{move || t("knowledge.au-inst-title")}</span>
        <span class="md-mono">{AU_CONCEPT_META[1].read}</span>
      </div>
      <div class="md-au-inst-full">
        <div class="md-au-oval" aria-hidden="true">
          <AuOval />
        </div>
        <div class="md-au-oval-legend" aria-hidden="true">
          <span>
            <i></i>
            {move || t("knowledge.au-legend-oval")}
          </span>
          <span data-tone="storm">
            <i></i>
            {move || t("knowledge.au-legend-storm")}
          </span>
        </div>
        <div class="md-au-kp" role="img" aria-label=move || t("knowledge.au-kp-aria")>
          {cells}
        </div>
        <div class="md-au-kp-foot">
          <span class="md-mono">"0"</span>
          <span>{move || t("knowledge.au-kp-foot")}</span>
          <span class="md-mono">"9"</span>
        </div>
        <p class="md-au-oval-note">{move || t("knowledge.au-inst-note")}</p>
      </div>
      <div
        class="md-au-inst-lite"
        role="group"
        aria-label=move || t("knowledge.au-lite-aria")
      >
        <span>
          <b class="md-mono">{AU_LITE_READS[0]}</b>
          <i>{move || t("knowledge.au-lite-lat")}</i>
        </span>
        <span>
          <b class="md-mono">{AU_LITE_READS[1]}</b>
          <i>{move || t("knowledge.au-lite-storm")}</i>
        </span>
        <span>
          <b class="md-mono">{AU_LITE_READS[2]}</b>
          <i>{move || t("knowledge.au-lite-mhz")}</i>
        </span>
      </div>
    </div>
  }
}
