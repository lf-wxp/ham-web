//! D1 路线图：出发点 → 稀有 / 无人实体，虚线航迹与临时设台标签。
//!
//! 整块是 `role="img"` 的示意组合，读法由 `aria-label` 给出；只画两个节点与方向，
//! 不写呼号、日期、频率或具体地点。

use leptos::prelude::*;

use super::route_line::DxpRouteLine;
use crate::i18n::t;

#[component]
pub(super) fn DxpRouteFigure() -> impl IntoView {
  view! {
    <div
      class="md-dxp-route"
      role="img"
      aria-label=move || t("knowledge.dxp-route-aria")
    >
      <div class="md-dxp-route-track">
        <span class="md-dxp-route-node">
          <i aria-hidden="true"></i>
          <b>{move || t("knowledge.dxp-origin")}</b>
          <em class="md-mono">"ORIGIN"</em>
        </span>
        <span class="md-dxp-route-line" aria-hidden="true">
          <DxpRouteLine kind="route" />
        </span>
        <span class="md-dxp-route-node" data-end="1">
          <i aria-hidden="true"></i>
          <b>{move || t("knowledge.dxp-target")}</b>
          <em class="md-mono">"TARGET"</em>
        </span>
      </div>
      <div class="md-dxp-route-tags">
        <span class="md-mono">"TEMP STATION"</span>
        <span class="md-mono">"GLOBAL DEMAND"</span>
      </div>
    </div>
  }
}
