//! 右侧当前分区读数：未选 / 已选 / 空分区三态，实体行点击高亮并居中地图。
//!
//! 读数栏固定在地图右侧（`<1024` 落到地图下方），点选在 1–2 屏之外的问题不存在；
//! 实体行按 core 的中文名排序，`aria-pressed` 跟随定位实体，空分区如实写 0。

use ham_web_core::zone::{entity_count, max_zone_count, zone_color, zone_entity_count};
use leptos::prelude::*;

use super::state::ZoneState;
use super::{
  bar_percent, entity_zones_text, live_text, mode_label, prompt_hint_text, readout_count_text,
  zone_entities, zone_max, zone_pad,
};
use crate::data::kt_tracked;
use crate::i18n::{t, tf, tp};
use crate::kit_modern::{MIcon, ModernIcon, width_style};

#[component]
pub(super) fn ZnRail(state: ZoneState) -> impl IntoView {
  let entities = Memo::new(move |_| match (state.is_cq.get(), state.selected.get()) {
    (cq, Some(zone)) => zone_entities(cq, zone),
    (_, None) => Vec::new(),
  });
  let max_count = Memo::new(move |_| max_zone_count(state.is_cq.get()));
  let state_key = move || match state.selected.get() {
    None => "ready",
    Some(_) => {
      if entities.get().is_empty() {
        "empty"
      } else {
        "locked"
      }
    }
  };

  view! {
    <aside class="md-zn-rail" data-zn-rail="" aria-label=move || t("knowledge.zn-rail-aria")>
      <div class="md-zn-rail-head">
        <span class="md-zn-rail-kicker md-mono">
          {move || t("knowledge.zn-rail-kicker")}
        </span>
        <span class="md-zn-rail-state md-mono" data-state=state_key>
          {move || match state_key() {
            "locked" => t("knowledge.zn-state-locked"),
            "empty" => t("knowledge.zn-state-empty"),
            _ => t("knowledge.zn-state-ready"),
          }}
        </span>
      </div>

      {move || {
        let Some(zone) = state.selected.get() else {
          return view! {
            <div class="md-zn-prompt">
              <span class="md-zn-prompt-icon" aria-hidden="true">
                <ModernIcon kind=MIcon::Grid />
              </span>
              <p class="md-zn-prompt-title">{move || t("knowledge.zn-prompt-title")}</p>
              <p class="md-zn-prompt-copy">{move || t("knowledge.zn-prompt-copy")}</p>
              <span class="md-zn-prompt-hint md-mono">{move || prompt_hint_text()}</span>
            </div>
          }
          .into_any();
        };
        let cq = state.is_cq.get();
        let max = zone_max(cq);
        let list = entities.get();
        let count = list.len();
        let max_zone_count = max_count.get();
        let percent = bar_percent(count, max_zone_count);
        let color = zone_color(zone, max);
        let detail = if count == 0 {
          tf(
            "knowledge.zn-readout-detail-empty",
            &[&entity_count().to_string()],
          )
        } else {
          let n = count.to_string();
          tp("knowledge.zn-readout-detail", count, &[&n])
        };
        let rows = list
          .into_iter()
          .map(|entity| {
            let id = entity.dxcc;
            let pressed = move || (state.hit.get() == Some(id)).to_string();
            view! {
              <button
                type="button"
                class="md-zn-ent"
                data-dxcc=id.to_string()
                aria-pressed=pressed
                on:click=move |_| state.focus_entity.run(id)
              >
                <span
                  class="md-zn-ent-swatch"
                  style=move || {
                    let cq = state.is_cq.get();
                    let zone = if cq { entity.cq } else { entity.itu };
                    format!("--zn-zc: {}", zone_color(zone, zone_max(cq)))
                  }
                  aria-hidden="true"
                ></span>
                <span class="md-zn-ent-name">{move || kt_tracked(entity.name)}</span>
                <span class="md-zn-ent-sub md-mono">
                  {move || entity_zones_text(state.is_cq.get(), entity)}
                </span>
              </button>
            }
          })
          .collect_view();
        view! {
          <div class="md-zn-readout">
            <div class="md-zn-readout-top">
              <span class="md-zn-no md-mono">{zone_pad(zone)}</span>
              <div class="md-zn-readout-meta">
                <span class="md-zn-readout-label">{mode_label(cq)}</span>
                <span class="md-zn-readout-count md-mono">
                  {readout_count_text(count)}
                </span>
              </div>
              <i
                class="md-zn-readout-swatch"
                style=format!("--zn-zc: {color}")
                aria-hidden="true"
              ></i>
            </div>
            <div class="md-zn-bar" aria-hidden="true">
              <i style=width_style(percent)></i>
            </div>
            <p class="md-zn-detail">{detail}</p>
            <div class="md-zn-ents" hidden=count == 0>{rows}</div>
            {(count == 0)
              .then(|| {
                view! {
                  <div class="md-zn-blank">
                    <b>{move || t("knowledge.zn-blank-title")}</b>
                    <p>{move || t("knowledge.zn-blank-copy")}</p>
                  </div>
                }
              })}
          </div>
        }
        .into_any()
      }}

      <p class="md-zn-live" role="status" aria-live="polite">
        {move || match state.selected.get() {
          None => t("knowledge.zn-live-none"),
          Some(zone) => {
            let cq = state.is_cq.get();
            live_text(cq, zone, zone_entity_count(cq, zone))
          }
        }}
      </p>

      <div class="md-zn-rail-foot">
        <span>{move || t("knowledge.zn-rail-foot-1")}</span>
        <span class="md-mono">{move || t("knowledge.zn-rail-foot-2")}</span>
      </div>
    </aside>
  }
}
