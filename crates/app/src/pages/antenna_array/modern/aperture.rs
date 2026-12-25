//! 页头右栏的相控阵孔径面板：面板头 + 6×4 孔径示意 + 三格脚注 + 读图注。
//!
//! 图形只表达原文里的排布与相位关系；单元数、偏转角与相位值不是产品读数。

use leptos::prelude::*;

use super::aperture_svg::AaApertureSvg;
use crate::i18n::t;

#[component]
pub(super) fn AaAperture() -> impl IntoView {
  view! {
    <div class="md-aa-aperture">
      <div class="md-aa-aperture-head">
        <span class="md-aa-aperture-title">{move || t("knowledge.aa-aperture-title")}</span>
        <span class="md-aa-aperture-flag md-mono">{move || t("knowledge.aa-aperture-flag")}</span>
      </div>
      <div
        class="md-aa-aperture-art"
        role="img"
        aria-label=Signal::derive(|| t("knowledge.aa-aperture-aria"))
      >
        <AaApertureSvg />
        <span class="md-aa-aperture-lobe" aria-hidden="true">
          {move || t("knowledge.aa-aperture-lobe")}
        </span>
      </div>
      <div class="md-aa-aperture-foot">
        <div class="md-aa-afoot">
          <span class="md-label">{move || t("knowledge.aa-label-spacing")}</span>
          <b class="md-mono">"0.5–1λ"</b>
        </div>
        <div class="md-aa-afoot">
          <span class="md-label">{move || t("tools.nec-feed")}</span>
          <b>{move || t("knowledge.aa-aperture-feed")}</b>
        </div>
        <div class="md-aa-afoot">
          <span class="md-label">{move || t("knowledge.aa-label-phase-ctrl")}</span>
          <b class="md-mono">{move || t("knowledge.aa-aperture-scan")}</b>
        </div>
      </div>
      <p class="md-aa-aperture-cap">{move || t("knowledge.aa-aperture-cap")}</p>
    </div>
  }
}
