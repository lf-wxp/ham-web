//! D3 团队矩阵：操作员 / 设备 / 波段 · 模式 / 轮班四格。
//!
//! 只列维度与「多名 / 多台 / 多个 / 昼夜」，不标人数、型号或频段；
//! 整块 `role="img"`，读法由 `aria-label` 给出。

use leptos::prelude::*;

use super::glyph::DxpGlyph;
use crate::i18n::t;

#[component]
pub(super) fn DxpCrewFigure() -> impl IntoView {
  view! {
    <div class="md-dxp-crew" role="img" aria-label=move || t("knowledge.dxp-crew-aria")>
      <div class="md-dxp-crew-cell">
        <DxpGlyph kind="operator" />
        <b>{move || t("log.operator")}</b>
        <span>{move || t("knowledge.dxp-crew-operator-value")}</span>
      </div>
      <div class="md-dxp-crew-cell">
        <DxpGlyph kind="radio" />
        <b>{move || t("log.rig")}</b>
        <span>{move || t("knowledge.dxp-crew-radio-value")}</span>
      </div>
      <div class="md-dxp-crew-cell">
        <DxpGlyph kind="wave" />
        <b>{move || t("knowledge.dxp-crew-bands")}</b>
        <span>{move || t("knowledge.dxp-crew-bands-value")}</span>
      </div>
      <div class="md-dxp-crew-cell">
        <DxpGlyph kind="clock" />
        <b>{move || t("knowledge.dxp-crew-shift")}</b>
        <span>{move || t("knowledge.dxp-crew-shift-value")}</span>
      </div>
    </div>
  }
}
