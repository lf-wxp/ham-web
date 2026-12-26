//! F2 的两档电压块：QRP 几瓦 → 数百伏；100 W → 数千伏（kV 量级）。
//!
//! 只列原文给出的两档，不画连续曲线，也不推算中间功率；第二行用 gold ink 强调。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn PtHvTiers() -> impl IntoView {
  view! {
    <div class="md-pt-hv">
      <div class="md-pt-hv-head">
        <span>{move || t("knowledge.pt-hv-head")}</span>
        <span class="md-pt-hv-flag">{move || t("knowledge.pt-tip-tag-hv")}</span>
      </div>
      <div class="md-pt-hv-row">
        <span>{move || t("knowledge.pt-hv-qrp")}</span>
        <b class="md-mono">{move || t("knowledge.pt-hv-qrp-value")}</b>
      </div>
      <div class="md-pt-hv-row" data-strong="1">
        <span>"100 W"</span>
        <b class="md-mono">{move || t("knowledge.pt-hv-100w-value")}</b>
      </div>
    </div>
  }
}
