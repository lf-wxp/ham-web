//! 一张聚集频点牌：波段 + 频点数字 + `聚集频点` 标签。
//!
//! 频点只复述原文给出的两个聚集频点，不是波段规划或实时传播预测。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn QrpSpotPlate(band: &'static str, freq: &'static str) -> impl IntoView {
  view! {
    <div class="md-qrp-plate" role="listitem">
      <span class="md-qrp-plate-band md-mono">{band}</span>
      <b class="md-qrp-plate-freq md-mono">{freq}</b>
      <span class="md-qrp-plate-label">{move || t("knowledge.qrp-plate-label")}</span>
    </div>
  }
}
