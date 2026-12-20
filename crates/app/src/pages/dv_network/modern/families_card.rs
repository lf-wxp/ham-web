//! 页头右侧两族分列卡：只做计数与差异索引（4:3 分色条 + 两行族名 / 计数 / 差异），
//! 不复制网络卡正文；比例由两族条数经 `family_split_pct` 派生。
//!
//! 两族分列是内容事实：数字语音（声码器 + 通话组）与模拟语音（VoIP，无通话组）
//! 是两套东西，不混排。

use ham_web_core::dv_network::{ANALOG_LINKS, DV_NETWORKS, family_split_pct};
use leptos::prelude::*;

use crate::i18n::{t, tf};

#[component]
pub(super) fn FamiliesCard() -> impl IntoView {
  let nets = DV_NETWORKS.len();
  let gateways = ANALOG_LINKS.len();
  let (digital_pct, analog_pct) = family_split_pct(nets, gateways);
  let nets_text = nets.to_string();
  let gateways_text = gateways.to_string();

  view! {
    <div class="md-dvn-families">
      <div class="md-dvn-families-head">
        <span>{move || t("knowledge.dvn-families-title")}</span>
        <span class="md-mono">{nets + gateways}</span>
      </div>
      <div class="md-dvn-split" aria-hidden="true">
        <i data-tone="blue" style=format!("width:{digital_pct:.2}%")></i>
        <i data-tone="accent" style=format!("width:{analog_pct:.2}%")></i>
      </div>
      <div class="md-dvn-family-row" data-tone="blue">
        <i class="md-dvn-family-dot" aria-hidden="true"></i>
        <span class="md-dvn-family-name">{move || t("knowledge.mdm-lane-voice")}</span>
        <span class="md-dvn-family-count md-mono">{nets}</span>
        <span class="md-dvn-family-note">{move || t("knowledge.dvn-digital-payload")}</span>
      </div>
      <div class="md-dvn-family-row" data-tone="accent">
        <i class="md-dvn-family-dot" aria-hidden="true"></i>
        <span class="md-dvn-family-name">{move || t("knowledge.dvn-family-analog-voice")}</span>
        <span class="md-dvn-family-count md-mono">{gateways}</span>
        <span class="md-dvn-family-note">{move || t("knowledge.dvn-family-analog-note")}</span>
      </div>
      <div class="md-dvn-families-foot">
        {move || tf("knowledge.dvn-families-foot", &[&nets_text, &gateways_text])}
      </div>
    </div>
  }
}
