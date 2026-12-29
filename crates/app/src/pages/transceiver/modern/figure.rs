//! 关系图：两张只画关系的示意图。
//!
//! `range` = 动态范围的左右两端 + 中间横条（两端之差才是动态范围）；
//! `slope` = 输入的 1 格与三阶产物的 3 格（输入 +1 dB → 产物 +3 dB）。
//! 两张图都不标数值、量程、频率或测试条件；图形部分 `aria-hidden`，读屏只读可见文字注记。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn TrxFigure(kind: &'static str) -> impl IntoView {
  match kind {
    "range" => view! {
      <div class="md-trx-figure">
        <div class="md-trx-range" aria-hidden="true">
          <span class="md-trx-range-end">
            <b>{move || t("knowledge.trx-fig-range-low")}</b>
            <em>{move || t("knowledge.trx-fig-range-low-text")}</em>
          </span>
          <span class="md-trx-range-bar"></span>
          <span class="md-trx-range-end">
            <b>{move || t("knowledge.trx-fig-range-high")}</b>
            <em>{move || t("knowledge.trx-fig-range-high-text")}</em>
          </span>
        </div>
        <p class="md-trx-figure-note">{move || t("knowledge.trx-fig-range-note")}</p>
      </div>
    }
    .into_any(),
    "slope" => view! {
      <div class="md-trx-figure">
        <div class="md-trx-slope" aria-hidden="true">
          <div class="md-trx-slope-row">
            <span>{move || t("knowledge.mdt-role-input")}</span>
            <i class="md-trx-slope-bar" data-steps="1"><b></b></i>
            <em class="md-mono">{move || t("knowledge.trx-fig-slope-input-db")}</em>
          </div>
          <div class="md-trx-slope-row">
            <span>{move || t("knowledge.trx-fig-slope-product")}</span>
            <i class="md-trx-slope-bar" data-steps="3"><b></b><b></b><b></b></i>
            <em class="md-mono">{move || t("knowledge.trx-fig-slope-product-db")}</em>
          </div>
        </div>
        <p class="md-trx-figure-note">{move || t("knowledge.trx-fig-slope-note")}</p>
      </div>
    }
    .into_any(),
    // 图键由 core 元数据约束（`range` / `slope`）；未知键不画图，避免静默画成另一种图。
    _ => ().into_any(),
  }
}
