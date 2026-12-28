//! 页头实验台卡片：头行（`实验台 / BENCH` + `示意 · 非测量`）+ 360×188 实验台 SVG +
//! 路径图例 + 两格读数（表头 / 天线端）+ 底注。
//!
//! 只画 `TX → 驻波表 → 馈线 → 天线` 与正向 / 反射两条路径，不标功率、频率或电缆型号；
//! 图是语义图（`role="img"` + 完整 `aria-label`）。

use ham_web_core::meters::{
  MEASUREMENT_LAB_LOSS_DEFAULT_DB, MEASUREMENT_LAB_METER_SWR, measurement_lab_true_swr,
};
use leptos::prelude::*;

use super::bench_svg::MlabBenchSvg;
use super::labels::{bench_note_text, swr_text};
use crate::i18n::t;

#[component]
pub(super) fn MlabBench() -> impl IntoView {
  view! {
    <div class="md-mlab-bench">
      <div class="md-mlab-bench-head">
        <span>{move || t("knowledge.mlab-bench-title")}</span>
        <span class="md-mono">{move || t("knowledge.at-sweep-flag")}</span>
      </div>
      <div class="md-mlab-bench-body">
        <MlabBenchSvg />
      </div>
      <div
        class="md-mlab-bench-legend"
        role="list"
        aria-label=move || t("knowledge.mlab-bench-legend-aria")
      >
        <span role="listitem" data-tone="blue">
          <i aria-hidden="true"></i>
          {move || t("knowledge.mlab-bench-fwd")}
        </span>
        <span role="listitem" data-tone="gold">
          <i aria-hidden="true"></i>
          {move || t("knowledge.mlab-bench-ref")}
        </span>
      </div>
      <div class="md-mlab-bench-read">
        <div data-tone="blue">
          <span class="md-mono">{move || t("knowledge.mlab-bench-meter")}</span>
          <b class="md-mono">{move || swr_text(MEASUREMENT_LAB_METER_SWR)}</b>
          <i>{move || t("knowledge.mlab-bench-meter-sub")}</i>
        </div>
        <div data-tone="gold">
          <span class="md-mono">{move || t("knowledge.mlab-bench-antenna")}</span>
          <b class="md-mono">
            {move || swr_text(measurement_lab_true_swr(MEASUREMENT_LAB_LOSS_DEFAULT_DB))}
          </b>
          <i>{move || t("knowledge.mlab-bench-antenna-sub")}</i>
        </div>
      </div>
      <p class="md-mlab-bench-note">{move || bench_note_text()}</p>
    </div>
  }
}
