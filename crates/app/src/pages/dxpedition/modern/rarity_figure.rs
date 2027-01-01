//! D2 稀有度尺：活跃台多 → 少，右端标 `MOST WANTED · 越稀有越热`。
//!
//! 只画方向，不列实体、不标数量或排名；整块 `role="img"`，读法由 `aria-label` 给出。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn DxpRarityFigure() -> impl IntoView {
  view! {
    <div
      class="md-dxp-rarity"
      role="img"
      aria-label=move || t("knowledge.dxp-rarity-aria")
    >
      <div class="md-dxp-rarity-scale" aria-hidden="true">
        <i></i>
      </div>
      <div class="md-dxp-rarity-ends">
        <span>{move || t("knowledge.dxp-rarity-more")}</span>
        <span>{move || t("knowledge.dxp-rarity-less")}</span>
      </div>
      <div class="md-dxp-rarity-tag md-mono">{move || t("knowledge.dxp-rarity-tag")}</div>
    </div>
  }
}
