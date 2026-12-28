//! 母线屏：13.8V 大读数 + 三节点轨道（电源 / 线材 · 接头 / 电台）+ 注记。
//!
//! 只表达「电源经足够粗的电源线与可靠接头接到电台」的读法示意，不读实时电压、电流
//! 或电池余量；读数与注记取自要点第 1 条的摘词。
//!
//! `role="img"` 与语义名只包图形部分（读头 / 读数 / 轨道 / 标签），注记 `.md-pw-bb-note`
//! 留在外层卡片内作为普通文本读出，避免被 `role="img"` 当装饰静音。

use ham_web_core::power::POWER_BUS_NODES;
use leptos::prelude::*;

use super::labels::busboard_label_key;
use crate::i18n::t;

#[component]
pub(super) fn PwBusboard() -> impl IntoView {
  let labels = POWER_BUS_NODES
    .iter()
    .map(|node| {
      let key = node.key;
      let label_key = busboard_label_key(key);
      view! { <span>{move || t(label_key)}</span> }
    })
    .collect_view();

  view! {
    <div class="md-pw-busboard">
      <div role="img" aria-label=move || t("knowledge.pw-busboard-aria")>
        <div class="md-pw-bb-head">
          <span class="md-mono">{move || t("knowledge.pw-busboard-kicker")}</span>
          <span class="md-mono">{move || t("knowledge.pw-busboard-design")}</span>
        </div>
        <div class="md-pw-bb-value">
          <b class="md-mono">{move || t("knowledge.pw-bus-digits")}</b>
          <span class="md-mono">"V"</span>
        </div>
        <div class="md-pw-bb-track" aria-hidden="true">
          <span class="md-pw-bb-node"></span>
          <span class="md-pw-bb-wire"></span>
          <span class="md-pw-bb-node" data-mid=""></span>
          <span class="md-pw-bb-wire"></span>
          <span class="md-pw-bb-node"></span>
        </div>
        <div class="md-pw-bb-labels md-mono" aria-hidden="true">
          {labels}
        </div>
      </div>
      <p class="md-pw-bb-note">{move || t("knowledge.pw-bb-note")}</p>
    </div>
  }
}
