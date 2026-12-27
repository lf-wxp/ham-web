//! 页头三格读数：可用频率 / 架高 / 波段。
//!
//! 数字与波段名都由 `ham_web_core::nvis` 的派生函数从概念原文截出；
//! 这里只排三格（`<480` 两列 + 第三格整行），单位 `MHz` / `λ` 是固定符号。

use leptos::prelude::*;

use super::labels::{fact_bands_value, fact_freq_value, fact_height_value};
use crate::i18n::t;

#[component]
pub(super) fn NvisFacts() -> impl IntoView {
  view! {
    <div
      class="md-nvis-facts"
      role="list"
      aria-label=move || t("knowledge.nvis-facts-aria")
    >
      <div class="md-nvis-fact" role="listitem">
        <span>{move || t("knowledge.nvis-fact-freq")}</span>
        <b class="md-mono">{move || fact_freq_value()}</b>
        <i>"MHz"</i>
      </div>
      <div class="md-nvis-fact" role="listitem">
        <span>{move || t("knowledge.height")}</span>
        <b class="md-mono">{move || fact_height_value()}</b>
        <i>"λ"</i>
      </div>
      <div class="md-nvis-fact" role="listitem">
        <span>{move || t("radio.band")}</span>
        <b>{move || fact_bands_value()}</b>
      </div>
    </div>
  }
}
