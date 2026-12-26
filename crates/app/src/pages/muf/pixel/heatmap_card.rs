//! 24 小时 × 波段热力矩阵：纯本地计算（不依赖后端），一眼看出「几点开通、守哪个波段」。
//!
//! 矩阵本身不依赖网络；实时太阳活动（`/api/solar`，HamQSL）只是把太阳通量换算成
//! 太阳黑子数后**填入**输入框，取不到时按手动值计算，离线用法不受影响。

use ham_web_core::voacap::{band_in_window, hop_geometry, reliability_level, top_bands_at};
use leptos::prelude::*;

use super::super::heat::{HeatState, hour_label};
use crate::cn::cn;
use crate::data::kt_tracked;
use crate::i18n::{t, tf, tp};
use crate::ui::{
  BarMeter, BarSize, Button, ControlSize, Input, InputType, NumberField, ProgressTone,
  ScrollRegion, Size, Slider, TextValue, Tooltip, Variant,
};

const NOTE: &str = "text-xs text-muted-foreground";
const RESULT: &str = "bg-inset px-3 py-2 text-sm text-muted-foreground";
const CURVE_W: f64 = 600.0;
const CURVE_H: f64 = 110.0;
const CURVE_PAD: f64 = 24.0;

/// 被选中的热力图格子：`(波段, UTC 整点)`。
type Cell = (&'static str, usize);

/// 可靠度 → 色块类名（Tailwind 需完整字面量，不能拼接片段）。
fn cell_class(r: f64) -> &'static str {
  match reliability_level(r) {
    "l1" => "bg-xp/25",
    "l2" => "bg-xp/50",
    "l3" => "bg-win/60",
    "l4" => "bg-win/90",
    _ => "bg-muted",
  }
}

#[component]
pub(super) fn HeatmapCard() -> impl IntoView {
  let state = HeatState::new();
  let HeatState {
    tx,
    rx,
    month,
    ssn,
    hour,
    map,
    live,
    fetched,
    touched,
    ..
  } = state;
  let selected = RwSignal::new(None::<Cell>);
  let hour_idx = move || state.hour_idx();

  // 选定时刻的波段推荐（按可靠度降序）。
  let top_bands = move || {
    let h = hour_idx();
    map.with(|opt| {
      opt
        .as_ref()
        .map(|m| top_bands_at(m, h, 4))
        .unwrap_or_default()
    })
  };

  let curve_path = move |which: u8| -> String {
    map.with(|opt| {
      let Some(m) = opt.as_ref() else {
        return String::new();
      };
      let y_max = m
        .muf_hourly
        .iter()
        .copied()
        .fold(35.0f64, f64::max)
        .max(35.0)
        * 1.1;
      let py = |v: f64| CURVE_H - CURVE_PAD - (v / y_max) * (CURVE_H - 2.0 * CURVE_PAD);
      let px = |h: usize| CURVE_PAD + h as f64 / 23.0 * (CURVE_W - 2.0 * CURVE_PAD);
      let series = if which == 0 {
        &m.muf_hourly
      } else {
        &m.luf_hourly
      };
      series
        .iter()
        .enumerate()
        .map(|(h, &v)| {
          if h == 0 {
            format!("M {:.1} {:.1}", px(h), py(v))
          } else {
            format!(" L {:.1} {:.1}", px(h), py(v))
          }
        })
        .collect()
    })
  };
  let marker_x = move || CURVE_PAD + hour_idx() as f64 / 23.0 * (CURVE_W - 2.0 * CURVE_PAD);

  view! {
    <section id="heatmap" class=crate::kit::card_class_with("scroll-mt-24")>
      <h2 class=crate::kit::card_title_class()>{move || t("tools.24-hour-opening-window")}</h2>
      <p class="px-4 pt-3 text-xs text-muted-foreground">
        {move || t("tools.running-the-prediction-for")}
      </p>

      <div class="space-y-1.5 px-4 pt-2">
        {move || {
          let Some(l) = live.get() else {
            return if fetched.get() {
              view! {
                <p class=NOTE>
                  {move || t("tools.live-solar-data-unavailable")}
                </p>
              }
              .into_any()
            } else {
              view! {
                <p class=NOTE>{move || t("tools.fetching-live-solar-activity")}</p>
              }
              .into_any()
            };
          };
          let sfi = format!("{:.0}", l.sfi);
          let ssn_s = format!("{:.0}", l.ssn);
          let a_s = l.a.map_or_else(|| "—".to_owned(), |v| format!("{v:.0}"));
          let k_s = l.k.map_or_else(|| "—".to_owned(), |v| format!("{v:.0}"));
          let geomagnetic = l.geomagnetic_alert();
          view! {
            <div class="flex flex-wrap items-center gap-2">
              <p class=NOTE>
                {tf(
                  "common.live-solar-activity-source",
                  &[&sfi, &ssn_s, &a_s, &k_s],
                )}
              </p>
              <Button variant=Variant::Outline size=Size::Sm on_click=Callback::new(move |_| state.apply_live())>
                {move || t("tools.update-ssn-from-live")}
              </Button>
            </div>
            {if geomagnetic {
              view! {
                <p class=NOTE>
                  {tf(
                    "common.geomagnetically-active-k-high",
                    &[&k_s],
                  )}
                </p>
              }
              .into_any()
            } else {
              ().into_any()
            }}
          }
          .into_any()
        }}
      </div>

      <div class="grid gap-3 p-4 sm:grid-cols-4">
        <label class="flex flex-col gap-1.5">
          <span class=NOTE>{move || t("log.station-grid")}</span>
          <Input
            value=Signal::derive(move || tx.get())
            on_change=Callback::new(move |v: String| tx.set(v))
            kind=InputType::Text
            size=ControlSize::Sm
            placeholder="OM89"
            aria_label=Signal::derive(move || t("radio.transmit-grid"))
          />
        </label>
        <label class="flex flex-col gap-1.5">
          <span class=NOTE>{move || t("log.their-grid")}</span>
          <Input
            value=Signal::derive(move || rx.get())
            on_change=Callback::new(move |v: String| rx.set(v))
            kind=InputType::Text
            size=ControlSize::Sm
            placeholder="IO91"
            aria_label=Signal::derive(move || t("radio.receive-grid"))
          />
        </label>
        <label class="flex flex-col gap-1.5">
          <span class=NOTE>{move || t("radio.month")}</span>
          <NumberField
            value=Signal::derive(move || month.get())
            on_change=Callback::new(move |v: String| month.set(v))
            step=1.0
            min=1.0
            max=12.0
            size=ControlSize::Sm
            aria_label=Signal::derive(move || t("radio.month"))
          />
        </label>
        <label class="flex flex-col gap-1.5">
          <span class=NOTE>{move || t("radio.sunspot-number")}</span>
          <NumberField
            value=Signal::derive(move || ssn.get())
            on_change=Callback::new(move |v: String| {
              touched.set(true);
              ssn.set(v);
            })
            step=10.0
            min=0.0
            max=400.0
            size=ControlSize::Sm
            aria_label=Signal::derive(move || t("radio.sunspot-number"))
          />
        </label>
      </div>

      {move || {
        if state.incomplete() {
          return view! {
            <p class="px-4 pb-4 text-sm text-muted-foreground">
              {move || t("tools.enter-at-least-a")}
            </p>
          }
          .into_any();
        }
        let Some(m) = map.get() else {
          return view! {
            <p class="px-4 pb-4 text-sm text-muted-foreground">
              {move || t("tools.unrecognised-grid-format-check")}
            </p>
          }
          .into_any();
        };
        // 先把需要的字段取成局部量：`m` 会被下面的多个闭包分别捕获，
        // 直接引用会让它被移动两次。逐小时的向量与矩阵行还要被「矩阵」「摘要」
        // 「逐格下钻」三处共用，用 `StoredValue`（Copy）共享而不是克隆三份。
        let distance_km = m.distance_km;
        let bearing_deg = m.bearing_deg;
        let best_hour = m.best_hour_utc;
        let local_hours = StoredValue::new(m.local_hours);
        let muf_hourly = StoredValue::new(m.muf_hourly);
        let luf_hourly = StoredValue::new(m.luf_hourly);
        let rows = StoredValue::new(m.rows);
        view! {
          <div class="space-y-3 px-4 pb-4">
            <ScrollRegion class="overflow-x-auto" aria_label=TextValue::i18n("knowledge.muf-scroll-aria")>
              <div class="min-w-[560px] space-y-0.5">
                <div class="flex items-center gap-0.5">
                  <div class="w-12 shrink-0"></div>
                  <div class="flex flex-1 gap-0.5">
                    {(0..24usize)
                      .map(|h| {
                        view! {
                          <div class="flex-1 text-center text-xs tabular-nums text-muted-foreground">
                            {hour_label(h)}
                          </div>
                        }
                      })
                      .collect_view()}
                  </div>
                </div>
                {rows
                  .with_value(|rows| {
                    rows
                      .iter()
                      .rev()
                      .map(|row| {
                        let band = row.band;
                        let cells = row.cells.clone();
                        view! {
                      <div class="flex items-center gap-0.5">
                        <div class="w-12 shrink-0 text-xs">{move || kt_tracked(band)}</div>
                        <div class="flex flex-1 gap-0.5">
                          {cells
                            .iter()
                            .enumerate()
                            .map(|(h, &c)| {
                              let label = format!("{band} · {h:02}:00 UTC · {:.0}%", c * 100.0);
                              let aria = label.clone();
                              // 格子高度 24：20px 时指针目标只有 39.9×20，
                              // 达不到 WCAG 2.5.8 的 24×24（axe target-size 会红）。
                              // 底色在建格子时算一次；选中态只切两个类（`class:`），不再整串重算：
                              // 此前 class 是读 `selected` 的闭包、每次都过一遍 `cn` 合并，
                              // 点一格要把 240 格的类名全部重算一遍，进页面也要先算 240 次。
                              let class = cn(&[
                                "h-6 flex-1 cursor-pointer p-0 transition-shadow",
                                cell_class(c),
                              ]);
                              let is_selected = move || selected.get() == Some((band, h));
                              view! {
                                // 格子已有 aria-label + aria-pressed，tooltip 只是视觉增强：
                                // 悬停与聚焦（`:focus-within`）都显示。
                                <Tooltip class="flex-1" label=label.clone()>
                                  <button
                                    type="button"
                                    class=class
                                    class:ring-primary=is_selected
                                    class:ring-inset=is_selected
                                    aria-label=aria
                                    aria-pressed=move || {
                                      if selected.get() == Some((band, h)) { "true" } else { "false" }
                                    }
                                    on:click=move |_| selected.set(Some((band, h)))
                                  ></button>
                                </Tooltip>
                              }
                            })
                            .collect_view()}
                        </div>
                      </div>
                    }
                  })
                  .collect_view()
                  })}
              </div>
            </ScrollRegion>

            <div class="flex flex-wrap items-center gap-3">
              <Button
                variant=Variant::Outline
                size=Size::Sm
                on_click=Callback::new(move |_| hour.set(best_hour))
              >
                {move || tf("tools.jump-to-the-best", &[&format!("{best_hour:02}")])}
              </Button>
              <div class="flex min-w-[16rem] flex-1 items-center gap-3">
                <span class=NOTE>{move || tf("tools.viewing-00-utc", &[&format!("{:02}", hour.get())])}</span>
                <Slider
                  value=Signal::derive(move || f64::from(hour.get()))
                  on_change=Callback::new(move |v: f64| hour.set(v.round().clamp(0.0, 23.0) as u32))
                  min=0.0
                  max=23.0
                  step=1.0
                  aria_label=Signal::derive(move || t("tools.hour-to-view-utc"))
                  aria_valuetext=Signal::derive(move || format!("{:02}:00 UTC", hour.get()))
                  class="flex-1"
                />
              </div>
            </div>

            <div class=RESULT>
              {move || {
                let h = hour_idx();
                tf(
                  "tools.distance-km-bearing-local",
                  &[
                    &format!("{distance_km:.0}"),
                    &format!("{bearing_deg:.0}"),
                    &format!("{:.1}", local_hours.with_value(|v| v.get(h).copied().unwrap_or(0.0))),
                    &format!("{:.1}", muf_hourly.with_value(|v| v.get(h).copied().unwrap_or(0.0))),
                    &format!("{:.1}", luf_hourly.with_value(|v| v.get(h).copied().unwrap_or(0.0))),
                  ],
                )
              }}
            </div>

            <div class="space-y-2">
              {move || {
                let Some((band, h)) = selected.get() else {
                  return view! {
                    <p class=NOTE>
                      {move || t("tools.click-a-cell-in")}
                    </p>
                  }
                  .into_any();
                };
                let Some((freq_mhz, reliability)) = rows.with_value(|rows| {
                  rows
                    .iter()
                    .find(|r| r.band == band)
                    .map(|r| (r.freq_mhz, r.cells.get(h).copied().unwrap_or(0.0)))
                }) else {
                  return ().into_any();
                };
                let muf = muf_hourly.with_value(|v| v.get(h).copied().unwrap_or(0.0));
                let luf = luf_hourly.with_value(|v| v.get(h).copied().unwrap_or(0.0));
                let local = local_hours.with_value(|v| v.get(h).copied().unwrap_or(0.0));
                // 跳数与仰角取自与实际计算同一份几何（`hop_geometry`），
                // 保证「说明里的跳数」就是「算 MUF 用的跳数」。
                let geom = hop_geometry(distance_km);
                let usable = band_in_window(freq_mhz, muf, luf);
                let band_s = band.to_owned();
                let hour_s = format!("{h:02}");
                let freq_s = format!("{freq_mhz:.3}");
                let muf_s = format!("{muf:.1}");
                let luf_s = format!("{luf:.1}");
                let rel_s = format!("{:.0}", reliability * 100.0);
                let local_s = format!("{local:.1}");
                let hops_s = format!("{}", geom.hops);
                let hop_km_s = format!("{:.0}", geom.hop_km);
                let elev_s = format!("{:.1}", geom.elevation_deg);
                view! {
                  <div class=RESULT>
                    {tf(
                      "common.00-utc-frequency-mhz",
                      &[&band_s, &hour_s, &freq_s, &muf_s, &luf_s, &rel_s],
                    )}
                  </div>
                  <div class=RESULT>
                    {tp(
                      "common.local-time-at-path",
                      geom.hops,
                      &[&local_s, &hops_s, &hop_km_s, &elev_s],
                    )}
                  </div>
                  {if usable {
                    ().into_any()
                  } else {
                    view! {
                      <p class=NOTE>
                        {move || t("tools.this-band-is-outside")}
                      </p>
                    }
                    .into_any()
                  }}
                }
                .into_any()
              }}
            </div>

            <div>
              <div class=NOTE>{move || t("tools.hourly-muf-luf-blue")}</div>
              <svg
                viewBox=format!("0 0 {CURVE_W} {CURVE_H}")
                class="mx-auto w-full"
                role="img"
                aria-label=move || t("tools.hourly-muf-and-luf")
              >
                <line
                  x1=CURVE_PAD
                  y1=CURVE_H - CURVE_PAD
                  x2=CURVE_W - CURVE_PAD
                  y2=CURVE_H - CURVE_PAD
                  class="stroke-muted-foreground/30"
                  stroke-width="1"
                />
                <line
                  x1=marker_x
                  y1=CURVE_PAD
                  x2=marker_x
                  y2=CURVE_H - CURVE_PAD
                  class="stroke-gold/60"
                  stroke-dasharray="3 3"
                  stroke-width="1"
                />
                <path
                  d=move || curve_path(1)
                  class="fill-none stroke-gold/70"
                  stroke-width="1.5"
                  vector-effect="non-scaling-stroke"
                />
                <path
                  d=move || curve_path(0)
                  class="fill-none stroke-xp/70"
                  stroke-width="1.8"
                  vector-effect="non-scaling-stroke"
                />
              </svg>
            </div>

            <div>
              <div class=NOTE>{move || t("tools.recommended-bands-at-this")}</div>
              <div class="mt-1 space-y-1.5">
                {move || {
                  let bands = top_bands();
                  if bands.is_empty() {
                    return view! {
                      <p class="text-sm text-muted-foreground">
                        {move || t("tools.no-usable-band-at")}
                      </p>
                    }
                    .into_any();
                  }
                  let list = bands
                    .into_iter()
                    .map(|(band, r)| {
                      let pct = r * 100.0;
                      view! {
                        <div class="flex items-center gap-2 text-sm">
                          <span class="w-12 shrink-0">{move || kt_tracked(band)}</span>
                          <BarMeter
                            value=pct
                            tone=ProgressTone::Green
                            size=BarSize::Lg
                            class="flex-1"
                          />
                          <span class="w-14 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                            {format!("{pct:.0}%")}
                          </span>
                        </div>
                      }
                    })
                    .collect_view();
                  list.into_any()
                }}
              </div>
            </div>
          </div>
        }
        .into_any()
      }}
    </section>
  }
}
