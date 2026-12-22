//! 地图本体：共享 `MapView` + `ZoneOverlay`，外加分区台 HUD（制式灯、光标经纬度、
//! 当前分区读数）与悬停实体气泡。
//!
//! 地图底图、拖拽 / 缩放 / 重置 / 聚焦与反子午线平铺都复用 `pages::map::MapView`；
//! 着色、选中压暗、定位金边与脉冲标记只更新 `ZoneOverlay` 的内容，不重建底图。

use std::collections::BTreeMap;
use std::sync::Arc;

use ham_web_core::dxcc;
use ham_web_core::dxcc_map::DxccShapes;
use ham_web_core::zone::{coord_text, zone_color_lifted, zone_entity_count};
use leptos::html;
use leptos::prelude::*;

use super::state::ZoneState;
use super::{mode_short, tooltip_zones_text, zone_max, zone_pad, zone_tag};
use crate::data::kt_tracked;
use crate::i18n::{t, tf, tp};
use crate::pages::map::{MapView, ZoneOverlay};
use crate::ui::Size;

#[component]
pub(super) fn ZnMapCanvas(state: ZoneState, shapes: Signal<Arc<DxccShapes>>) -> impl IntoView {
  let map_ref = NodeRef::<html::Div>::new();
  let zone_of = Memo::new(move |_| {
    let cq = state.is_cq.get();
    dxcc::entities()
      .iter()
      .map(|entity| {
        (
          entity.dxcc.to_string(),
          if cq { entity.cq } else { entity.itu },
        )
      })
      .collect::<BTreeMap<String, u8>>()
  });
  let max_zone = Signal::derive(move || zone_max(state.is_cq.get()));
  let highlight = Signal::derive(move || state.hit.get());
  let selected_zone = Signal::derive(move || state.selected.get());
  let reset = Signal::derive(move || state.view_reset.get());
  let title_of = Callback::new(move |key: String| {
    let Ok(id) = key.parse::<u16>() else {
      return key;
    };
    let Some(entity) = dxcc::entity_by_dxcc(id) else {
      return key;
    };
    let cq = state.is_cq.get_untracked();
    let zone = if cq { entity.cq } else { entity.itu };
    tf(
      "radio.zone-with-entity",
      &[&kt_tracked(entity.name), &mode_short(cq), &zone_pad(zone)],
    )
  });
  let on_hover = Callback::new(move |value: Option<(u16, f64, f64)>| {
    state.tip.set(value);
  });
  // 指针离开地图（或开始拖拽）时 MapView 会把经纬度清空：同时收起实体气泡。
  Effect::new(move |_| {
    if state.hover.get().is_none() {
      state.tip.set(None);
    }
  });

  view! {
    <div
      class="md-zn-map"
      data-zn-map=""
      data-pause-offscreen=""
      node_ref=map_ref
    >
      <MapView
        aria_label=Signal::derive(move || t("knowledge.zn-map-aria"))
        focus=state.focus
        reset=reset
        hover_signal=state.hover
        hide_hover_tip=true
        zoom_button_size=Size::IconXs
      >
        <ZoneOverlay
          shapes=shapes
          zone_of=zone_of
          max_zone=max_zone
          highlight=highlight
          title_of=title_of
          on_click=state.pick_region
          selected_zone=selected_zone
          plotter=true
          on_hover=on_hover
        />
      </MapView>

      <div class="md-zn-hud-mode">
        <i aria-hidden="true"></i>
        <span class="md-mono">
          {move || {
            let cq = state.is_cq.get();
            tf(
              "knowledge.zn-hud-mode",
              &[&mode_short(cq), &zone_max(cq).to_string()],
            )
          }}
        </span>
      </div>

      <div class="md-zn-hud-coords md-mono">
        <span>{move || t("knowledge.zn-cursor")}</span>
        {" "}
        <b>
          {move || {
            state
              .hover
              .get()
              .map_or_else(|| "—".to_owned(), |(lat, lon)| coord_text(lat, lon))
          }}
        </b>
      </div>

      {move || {
        state
          .selected
          .get()
          .map(|zone| {
            let cq = state.is_cq.get();
            let count = zone_entity_count(cq, zone);
            let color = zone_color_lifted(zone, zone_max(cq), 0);
            view! {
              <div class="md-zn-hud-sel">
                <i style=format!("--zn-zc: {color}") aria-hidden="true"></i>
                <b class="md-mono">{zone_tag(cq, zone)}</b>
                {" "}
                <span>{tp("knowledge.zn-count-entities", count, &[&count.to_string()])}</span>
              </div>
            }
          })
      }}

      {move || {
        state
          .tip
          .get()
          .and_then(|(id, client_x, client_y)| {
            let entity = dxcc::entity_by_dxcc(id)?;
            let (left, top) = map_ref.get_untracked().map_or((8.0, 8.0), |el| {
              let rect = el.get_bounding_client_rect();
              let width = rect.width();
              let height = rect.height();
              let x = (client_x - rect.left() + 14.0).clamp(8.0, (width - 196.0).max(8.0));
              let y = (client_y - rect.top() - 16.0).clamp(8.0, (height - 54.0).max(8.0));
              (x, y)
            });
            Some(
              view! {
                <div
                  class="md-zn-tip"
                  style=format!("left:{left:.0}px;top:{top:.0}px;")
                >
                  <b>{move || kt_tracked(entity.name)}</b>
                  <span class="md-mono">{move || tooltip_zones_text(entity)}</span>
                </div>
              },
            )
          })
      }}
    </div>
  }
}
