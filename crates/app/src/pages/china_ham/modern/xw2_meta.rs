//! 02 制式条与范围读数：5 枚制式短标签 + 下行范围 / 上行范围 / CW 信标范围。
//!
//! 制式短标签是概念原文的摘要；三个范围由 `ham_web_core::china_ham` 取表内最小 / 最大值。
//! 手机上这一排范围隐藏（页头频段梯与卡内读数已给出）。

use ham_web_core::china_ham::{xw2_beacon_range, xw2_downlink_range, xw2_uplink_range};
use leptos::prelude::*;

use super::labels::{MODE_CHIP_KEYS, range_text};
use crate::i18n::t;

#[component]
pub(super) fn ChmXw2Meta() -> impl IntoView {
  let chips = MODE_CHIP_KEYS
    .iter()
    .map(|&key| view! { <span class="md-chm-mode">{move || t(key)}</span> })
    .collect_view();

  view! {
    <div class="md-chm-xw2-meta">
      <div class="md-chm-modes" aria-label=move || t("knowledge.chm-modes-aria")>
        {chips}
      </div>
      <div class="md-chm-ranges">
        <div class="md-chm-range">
          <span>{move || t("knowledge.chm-range-down")}</span>
          <b class="md-mono">{move || range_text(xw2_downlink_range())}</b>
          <i>"MHz"</i>
        </div>
        <div class="md-chm-range">
          <span>{move || t("knowledge.chm-range-up")}</span>
          <b class="md-mono">{move || range_text(xw2_uplink_range())}</b>
          <i>"MHz"</i>
        </div>
        <div class="md-chm-range" data-tone="muted">
          <span>{move || t("knowledge.chm-range-beacon")}</span>
          <b class="md-mono">{move || range_text(xw2_beacon_range())}</b>
          <i>"MHz"</i>
        </div>
      </div>
    </div>
  }
}
