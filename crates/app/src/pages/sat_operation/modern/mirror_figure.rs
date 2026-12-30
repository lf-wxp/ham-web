//! 02 倒置镜像条：头（倒置关系 / MIRROR · UPLINK USB → DOWNLINK LSB）+ 示意图 +
//! 三段图例（上行 · USB / 镜像 · 高 ↔ 低 / 下行 · LSB）+ 读图注。
//!
//! 只画边带与频率方向的镜像关系；不标具体频率、卫星编号或调谐读数。

use leptos::prelude::*;

use super::mirror_svg::SoMirrorSvg;
use crate::i18n::t;

#[component]
pub(super) fn SoMirrorFigure() -> impl IntoView {
  view! {
    <div class="md-so-mirror">
      <div class="md-so-mirror-head">
        <span>{move || t("knowledge.so-mirror-title")}</span>
        <span class="md-mono">{move || t("knowledge.so-mirror-route")}</span>
      </div>
      <SoMirrorSvg />
      <div
        class="md-so-mirror-legend"
        role="list"
        aria-label=move || t("knowledge.so-mirror-legend-aria")
      >
        <span role="listitem" data-tone="tx">
          <i aria-hidden="true"></i>
          {move || t("knowledge.so-mirror-legend-tx")}
        </span>
        <span role="listitem" data-tone="mirror">
          <i aria-hidden="true"></i>
          {move || t("knowledge.so-mirror-legend-mirror")}
        </span>
        <span role="listitem" data-tone="rx">
          <i aria-hidden="true"></i>
          {move || t("knowledge.so-mirror-legend-rx")}
        </span>
      </div>
      <p class="md-so-figure-note">{move || t("knowledge.so-mirror-note")}</p>
    </div>
  }
}
