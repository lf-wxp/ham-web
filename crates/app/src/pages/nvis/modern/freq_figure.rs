//! 02 频率窗口左栏读数卡：`USABLE / WINDOW` 眉标 + `1.8–7.5 MHz` 大号读数 +
//! 说明 + 昼 / 夜两行波段窗 + 读图注。
//!
//! 频率区间与四个波段名都由 `ham_web_core::nvis` 从概念原文截出；波段窗只按昼夜
//! 分两行，不表示具体时刻或波段边界。

use leptos::prelude::*;

use super::labels::{day_bands, freq_range_parts, night_bands};
use crate::i18n::t;

#[component]
pub(super) fn NvisFreqFigure() -> impl IntoView {
  let (low, high) = freq_range_parts();
  let day = day_bands()
    .into_iter()
    .map(|band| view! { <b class="md-mono">{band}</b> })
    .collect_view();
  let night = night_bands()
    .into_iter()
    .map(|band| view! { <b class="md-mono">{band}</b> })
    .collect_view();

  view! {
    <div class="md-nvis-freq-figure">
      <span class="md-nvis-freq-kicker md-mono">
        {move || t("knowledge.nvis-freq-kicker")}
      </span>
      <div class="md-nvis-freq-read">
        <span>{low}</span>
        <b>"–"</b>
        <span>{high}</span>
        <i class="md-mono">"MHz"</i>
      </div>
      <p class="md-nvis-freq-caption">{move || t("knowledge.nvis-freq-caption")}</p>
      <div class="md-nvis-freq-window">
        <div class="md-nvis-freq-row" data-tone="gold">
          <span class="md-nvis-freq-day md-mono">
            {move || t("knowledge.nvis-freq-day")}
          </span>
          {day}
        </div>
        <div class="md-nvis-freq-row" data-tone="blue">
          <span class="md-nvis-freq-day md-mono">
            {move || t("knowledge.nvis-freq-night")}
          </span>
          {night}
        </div>
      </div>
      <p class="md-nvis-figure-note">{move || t("knowledge.nvis-freq-note")}</p>
    </div>
  }
}
