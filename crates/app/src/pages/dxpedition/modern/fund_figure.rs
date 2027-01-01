//! D4 经费来源：基金会赞助 / 个人募捐 / OQRS 确认费用三条来源。
//!
//! 不标金额、比例或赞助方；整块 `role="img"`，读法由 `aria-label` 给出。

use leptos::prelude::*;

use super::glyph::DxpGlyph;
use crate::i18n::t;

#[component]
pub(super) fn DxpFundFigure() -> impl IntoView {
  view! {
    <div class="md-dxp-fund" role="img" aria-label=move || t("knowledge.dxp-fund-aria")>
      <span class="md-dxp-fund-item">
        <DxpGlyph kind="fund" />
        <b>{move || t("knowledge.dxp-fund-foundation")}</b>
      </span>
      <span class="md-dxp-fund-item">
        <DxpGlyph kind="fund" />
        <b>{move || t("knowledge.dxp-fund-donation")}</b>
      </span>
      <span class="md-dxp-fund-item">
        <DxpGlyph kind="fund" />
        <b>{move || t("knowledge.dxp-fund-oqrs")}</b>
      </span>
    </div>
  }
}
