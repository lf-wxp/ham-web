//! 04 取舍卡：`TRADE-OFF / 取舍` 眉标 + `0–500 km` 大号读数 + 地波盲区 → NVIS 覆盖 +
//! 近距 ↑ / DX ↓ 两行 + 应急 / 山区 / 城市三枚旗标 + 读图注。
//!
//! 覆盖读数截自原理原文；两行只表达取舍方向，无刻度；三枚旗标只摘要点里的词。

use leptos::prelude::*;

use super::labels::trade_cover_value;
use crate::i18n::t;

#[component]
pub(super) fn NvisTradeCard() -> impl IntoView {
  view! {
    <div class="md-nvis-trade">
      <span class="md-nvis-trade-kicker md-mono">
        {move || t("knowledge.nvis-trade-kicker")}
      </span>
      <div class="md-nvis-trade-read">
        <span>{move || trade_cover_value()}</span>
        <i class="md-mono">"km"</i>
      </div>
      <p class="md-nvis-trade-caption">
        {move || t("knowledge.nvis-trade-caption")}
      </p>
      <div class="md-nvis-trade-rows">
        <div>
          <span>{move || t("knowledge.nvis-trade-near")}</span>
          <b class="md-nvis-trade-up" aria-hidden="true">"↑"</b>
        </div>
        <div>
          <span>{move || t("knowledge.nvis-trade-far")}</span>
          <b class="md-nvis-trade-down" aria-hidden="true">"↓"</b>
        </div>
      </div>
      <div class="md-nvis-trade-tags">
        <span class="md-nvis-tag">{move || t("knowledge.mdm-tag-emergency")}</span>
        <span class="md-nvis-tag">{move || t("knowledge.nvis-tag-mountain")}</span>
        <span class="md-nvis-tag">{move || t("radio.city")}</span>
      </div>
      <p class="md-nvis-figure-note">{move || t("knowledge.nvis-trade-note")}</p>
    </div>
  }
}
