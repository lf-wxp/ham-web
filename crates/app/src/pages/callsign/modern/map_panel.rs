//! 05 分区地图 / ZONE OVERLAY：CQ / ITU 切换 + 当前实体读数 + `ZoneMap` + 图例 + 跳完整地图。
//!
//! 地图复用共享 `ZoneMap`（真实 DXCC 边界数据、按实体主分区着色、高亮当前呼号所属实体）；
//! 不复制完整分区地图的拖拽 / 缩放 / 搜索 / 点选。当前实体与分区读数由 `dxcc::lookup`
//! 派生，未输入 / 未识别时留空不猜。

use ham_web_core::dxcc::lookup;
use leptos::prelude::*;

use super::labels::{map_meta_text, map_mode_cq_text, map_mode_itu_text};
use crate::data::core_text_tracked;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::pages::map::ZoneMap;
use crate::ui::{Chip, ChipGroup, TextValue};

#[component]
pub(super) fn MapPanel(
  input: RwSignal<String>,
  is_cq: RwSignal<bool>,
  zone_dxcc: Signal<Option<u16>>,
) -> impl IntoView {
  let current = move || -> Option<(String, String)> {
    let call = input.get().trim().to_ascii_uppercase();
    if call.is_empty() {
      return None;
    }
    lookup(&call).map(|entity| {
      (
        format!("{} · {}", core_text_tracked(entity.name), entity.dxcc),
        format!("CQ {} / ITU {}", entity.cq, entity.itu),
      )
    })
  };

  view! {
    <ModernPanel
      class="md-cls-map"
      title_tag=PanelTitleTag::H2
      title_id="cls-map-title"
      aria_labelledby="cls-map-title"
      id="cls-map"
      title=TextValue::i18n("knowledge.cls-map-title")
      meta=TextValue::from(Signal::derive(map_meta_text))
    >
      <div class="md-cls-map-head">
        <div class="md-cls-map-modes">
          <ChipGroup
            value=Signal::derive(move || (if is_cq.get() { "cq" } else { "itu" }).to_string())
            on_change=Callback::new(move |value: String| is_cq.set(value == "cq"))
            aria_label=TextValue::i18n("radio.zone-map-cq-itu")
          >
            <Chip value="cq".to_string()>{move || map_mode_cq_text()}</Chip>
            <Chip value="itu".to_string()>{move || map_mode_itu_text()}</Chip>
          </ChipGroup>
        </div>
        <div class="md-cls-map-current">
          <span class="md-label">{move || t("knowledge.cls-map-current")}</span>
          {move || match current() {
            Some((entity, zones)) => {
              view! {
                <b class="md-cls-map-entity md-mono">{entity}</b>
                <span class="md-cls-map-zones md-mono">{zones}</span>
              }
                .into_any()
            }
            None => {
              view! {
                <b class="md-cls-map-entity md-mono">"—"</b>
                <span class="md-cls-map-zones md-mono">"—"</span>
              }
                .into_any()
            }
          }}
        </div>
      </div>
      <div class="md-cls-map-wrap">
        <ZoneMap is_cq=Signal::derive(move || is_cq.get()) highlight=zone_dxcc />
        <div class="md-cls-map-legend">
          <span>
            <i data-tone="accent"></i>
            {move || t("knowledge.cls-map-legend-highlight")}
          </span>
          <span>
            <i data-tone="land"></i>
            {move || t("knowledge.cls-map-legend-land")}
          </span>
          <span>
            <i data-tone="line"></i>
            {move || t("knowledge.cls-map-legend-line")}
          </span>
        </div>
      </div>
      <p class="md-cls-map-foot">
        <span>{move || t("radio.coloured-by-each-dxcc")}</span>
        <a
          href=move || {
            let call = input.get().trim().to_ascii_uppercase();
            if call.is_empty() {
              "/zone-map".to_owned()
            } else {
              format!("/zone-map?q={}", js_sys::encode_uri_component(&call))
            }
          }
          class="md-cls-link"
        >
          {move || t("radio.open-the-full-zone")}
          <span aria-hidden="true">" →"</span>
        </a>
      </p>
    </ModernPanel>
  }
}
