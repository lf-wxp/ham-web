//! 03 的无线电地平线子块：左栏填天线高度并给半径读数与说明，右栏地图画中心点与圆环。
//!
//! 半径与取点在 `ham_web_core::repeater_horizon`；高度默认留空、不编数（数据源没有
//! 这一项）。高度放在条件之外：换一台中继、关掉再选，填过的高度还在。地图复用共享
//! `MapView`，圆与中心点是几何示意，不是覆盖预测。

use ham_web_core::repeater_horizon::{self, Horizon, HorizonError};
use leptos::prelude::*;

use super::super::horizon::{HorizonTarget, ring_points};
use crate::i18n::{t, tf, tf_parts};
use crate::pages::map::{MapView, project};
use crate::ui::{Button, Field, Input, Size, Variant};
use crate::util::unique_id;

#[component]
pub(super) fn RptLookupHorizon(selected: RwSignal<Option<HorizonTarget>>) -> impl IntoView {
  let height = RwSignal::new(String::new());
  let height_id = unique_id("repeater-horizon-height");

  // 外层只跟「有没有选中」：直接读 `selected` 的话每换一台都把整块（含地图）重建。
  let open = Memo::new(move |_| selected.with(Option::is_some));
  let outcome = Memo::new(move |_| {
    selected.with(|s| {
      s.as_ref()
        .map(|t| repeater_horizon::horizon(t.lat, t.lon, &height.get()))
    })
  });
  let focus = Signal::derive(move || selected.with(|s| s.as_ref().map(|t| (t.lat, t.lon))));

  move || {
    open.get().then(|| {
      let label_for = height_id.clone();
      let input_id = height_id.clone();
      view! {
        <div class="md-rpt-horizon" data-testid="repeater-horizon">
          <div class="md-rpt-horizon-head">
            <h3>
              {move || {
                selected
                  .get()
                  .map(|s| tf("radio.horizon-title", &[&s.callsign, &s.frequency_mhz]))
              }}
            </h3>
            <Button
              variant=Variant::Ghost
              size=Size::Sm
              on_click=Callback::new(move |_| selected.set(None))
            >
              {move || t("log.close")}
            </Button>
          </div>

          <div class="md-rpt-horizon-body">
            <div class="md-rpt-horizon-side">
              <Field
                class="md-rpt-horizon-field"
                label=Signal::derive(move || t("radio.horizon-height"))
                r#for=label_for
              >
                <Input
                  id=input_id
                  inputmode="decimal"
                  placeholder=Signal::derive(move || t("radio.horizon-height-placeholder"))
                  value=Signal::derive(move || height.get())
                  on_change=Callback::new(move |v: String| height.set(v))
                  invalid=Signal::derive(move || {
                    matches!(outcome.get(), Some(Err(HorizonError::BadHeight)))
                  })
                />
              </Field>

              <p class="md-rpt-radius" role="status" data-testid="horizon-status">
                {move || match outcome.get() {
                  Some(Ok(h)) => {
                    let parts = tf_parts("radio.horizon-radius");
                    let number = format!("{:.1}", h.radius_km);
                    view! {
                      {parts.first().cloned().unwrap_or_default()}
                      <b class="md-mono">{number}</b>
                      {parts.get(1).cloned().unwrap_or_default()}
                    }
                      .into_any()
                  }
                  Some(Err(HorizonError::BadHeight)) => {
                    view! { {t("radio.horizon-bad-height")} }.into_any()
                  }
                  Some(Err(HorizonError::NoCoordinates)) => {
                    view! { {t("radio.horizon-no-coords")} }.into_any()
                  }
                  Some(Err(HorizonError::NoHeight)) | None => {
                    view! { {t("radio.horizon-need-height")} }.into_any()
                  }
                }}
              </p>

              <p class="md-rpt-horizon-note">{move || t("radio.horizon-note")}</p>
            </div>

            <div class="md-rpt-mapbox">
              // 聚焦与放大上限都要抬高：地平线只有几十公里，缺省的 45° 宽视野里它不到一个像素。
              <MapView
                aria_label=Signal::derive(move || t("radio.horizon-map-aria"))
                focus=focus
                focus_zoom=120.0
                max_zoom=400.0
              >
                {move || {
                  selected
                    .get()
                    .map(|s| {
                      let (x, y) = project(s.lon, s.lat);
                      let ring = outcome
                        .get()
                        .and_then(Result::ok)
                        .map(|h: Horizon| ring_points(&h.ring));
                      view! {
                        {ring.map(|points| view! {
                          <polygon
                            data-testid="horizon-ring"
                            points=points
                            class="md-rpt-map-ring"
                            stroke-width="2"
                            vector-effect="non-scaling-stroke"
                          />
                        })}
                        // 中心点：半径取极小、靠不随缩放的粗描边撑出一个固定大小的圆点。
                        <circle
                          data-testid="horizon-centre"
                          cx=x.to_string()
                          cy=y.to_string()
                          r="0.01"
                          class="md-rpt-map-dot"
                          stroke-width="9"
                          stroke-linecap="round"
                          vector-effect="non-scaling-stroke"
                        >
                          <title>{format!("{} {} MHz", s.callsign, s.frequency_mhz)}</title>
                        </circle>
                      }
                    })
                }}
              </MapView>
              <span class="md-rpt-map-tag md-mono">
                {move || t("knowledge.rpt-map-tag")}
              </span>
            </div>
          </div>
        </div>
      }
    })
  }
}
