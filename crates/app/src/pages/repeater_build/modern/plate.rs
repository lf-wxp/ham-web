//! 页头右栏的台站铭牌：两枚原文数值（`≥ 80 dB` / `±5 MHz`）+ 5 / 4 计数 + 脚注。
//!
//! 铭牌不是配置单，两枚数值也不是本台实测：数值取自 `REPEATER_PLATE_ISOLATION` /
//! `REPEATER_PLATE_OFFSET`（只摘原文门槛与示例），计数取 core 数组长度；
//! 脚注写明来源与「不是本台实测」。四角铆钉是装饰，`aria-hidden`。

use ham_web_core::repeater_build::{
  REPEATER_PLATE_ISOLATION, REPEATER_PLATE_OFFSET, repeater_build_count, repeater_maint_count,
};
use leptos::prelude::*;

use super::labels::plate_aria_text;
use crate::i18n::t;

#[component]
pub(super) fn StationPlate() -> impl IntoView {
  let build = repeater_build_count();
  let maint = repeater_maint_count();

  view! {
    <div class="md-rpb-plate" role="group" aria-label=plate_aria_text>
      <span class="md-rpb-rivet md-rpb-rivet--tl" aria-hidden="true"></span>
      <span class="md-rpb-rivet md-rpb-rivet--tr" aria-hidden="true"></span>
      <span class="md-rpb-rivet md-rpb-rivet--bl" aria-hidden="true"></span>
      <span class="md-rpb-rivet md-rpb-rivet--br" aria-hidden="true"></span>
      <div class="md-rpb-plate-head">
        <span>{move || t("knowledge.rpb-plate-head")}</span>
      </div>
      <div class="md-rpb-plate-title">
        <b>{move || t("knowledge.flt-scene-repeater")}</b>
        <i class="md-mono">{move || t("knowledge.rpb-plate-title-en")}</i>
      </div>
      <div class="md-rpb-plate-specs">
        <div class="md-rpb-plate-spec">
          <b class="md-mono">{REPEATER_PLATE_ISOLATION}</b>
          <span>{move || t("knowledge.rpb-plate-iso-label")}</span>
          <i>{move || t("knowledge.flt-short-duplex")}</i>
        </div>
        <div class="md-rpb-plate-spec">
          <b class="md-mono">{REPEATER_PLATE_OFFSET}</b>
          <span>{move || t("knowledge.rpb-plate-offset-label")}</span>
          <i>{move || t("knowledge.rpb-plate-offset-sub")}</i>
        </div>
      </div>
      <div class="md-rpb-plate-foot">
        <span>
          <b class="md-mono">{build}</b>
          " "
          {move || t("common.build-elements")}
        </span>
        <span>
          <b class="md-mono">{maint}</b>
          " "
          {move || t("common.maintenance-notes")}
        </span>
      </div>
      <p class="md-rpb-plate-note">{move || t("knowledge.rpb-plate-note")}</p>
    </div>
  }
}
