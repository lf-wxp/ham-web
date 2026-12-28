//! 01 馈线台右侧掩盖曲线屏：屏头（`掩盖曲线 / MASK` + `示意 · 非测量`）+ 560×312 曲线 +
//! 三枚图例（无损对角线 / 当前损耗 / 3.0 → 真值）+ 读图注。
//!
//! 图例按容器铺满 3 列等宽网格（`<640` 单列）；曲线是语义图（`role="img"` + 随损耗更新的
//! `aria-label`），只画形态与截断，不标频率、功率或电缆型号。

use ham_web_core::meters::{MEASUREMENT_LAB_METER_SWR, measurement_lab_true_swr};
use leptos::prelude::*;

use super::labels::{chart_note_text, dec};
use super::mask_chart::MlabMaskChart;
use crate::i18n::{t, tf};

#[component]
pub(super) fn MlabMaskScreen(loss_db: RwSignal<f64>) -> impl IntoView {
  view! {
    <div class="md-mlab-screen">
      <div class="md-mlab-screen-head">
        <span>{move || t("knowledge.mlab-screen-title")}</span>
        <span class="md-mono">{move || t("knowledge.at-sweep-flag")}</span>
      </div>
      <div class="md-mlab-screen-body">
        <MlabMaskChart loss_db=loss_db />
      </div>
      <div
        class="md-mlab-legend"
        role="list"
        aria-label=move || t("knowledge.mlab-legend-aria")
      >
        <span role="listitem" data-tone="green">
          <i aria-hidden="true"></i>
          {move || t("knowledge.mlab-legend-lossless")}
        </span>
        <span role="listitem" data-tone="gold">
          <i aria-hidden="true"></i>
          {move || tf("knowledge.mlab-legend-loss", &[&dec(loss_db.get())])}
        </span>
        <span role="listitem" data-tone="accent">
          <i aria-hidden="true"></i>
          {move || {
            let meter = dec(MEASUREMENT_LAB_METER_SWR);
            let truth = dec(measurement_lab_true_swr(loss_db.get()).min(999.0));
            format!("{meter} → {truth}")
          }}
        </span>
      </div>
      <p class="md-mlab-figure-note">{move || chart_note_text()}</p>
    </div>
  }
}
