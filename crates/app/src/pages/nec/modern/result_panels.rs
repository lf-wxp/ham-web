//! 结果 · 观察（设计 B1–B3）：三组读数 + 方位面 / 仰角面方向图 + 精度与假设。
//!
//! 数据全部来自本次 `NecResult`：阻抗 / 驻波比 / 增益 / 前后比 / 效率 / 波长与分段，
//! 两张方向图的曲线与图下角度读数共用同一份采样点（按角度就近取，不假定 1° 步长）。
//! 无解时读数格写 `—`，并给一条红提示；求解中保留上一份结果（由状态条标明）。

use ham_web_core::nec::{NecResult, wavelength};
use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::kit_modern::{
  CalloutTone, ModernCallout, ModernChartStage, ModernPanel, ModernReadoutRow, ReadoutItem,
};
use crate::ui::intl::decimal;

use super::super::names::ground_label;
use super::super::nec_page::SolvePhase;
use super::super::{CART_H, CART_PAD, CART_W, POLAR, elevation_path, fmt, fmt_z, polar_path};
use super::labels::{
  label_directivity, label_eff, label_electrical, label_elev, label_fb, label_gain, label_loss,
  label_segments, label_swr, label_unknowns, label_wavelength, label_z,
};

/// 就近取该角度上的采样值。
fn sample_at(points: &[(f64, f64)], target: f64) -> Option<(f64, f64)> {
  points
    .iter()
    .copied()
    .min_by(|a, b| (a.0 - target).abs().total_cmp(&(b.0 - target).abs()))
}

/// 读数行的 dB 值：低于图面地板（峰值 − 30 dB）时标 `≤`，
/// 不把钳位后的数值伪装成实测值。
fn sample_value(db: f64, peak: f64) -> String {
  let floor = peak - 30.0;
  if db < floor {
    format!("≤{}", decimal(floor, 1))
  } else {
    decimal(db, 1)
  }
}

/// 一格读数（值缺失时写 `—`）。
fn cell(label: fn() -> String, value: String, unit: &'static str) -> ReadoutItem {
  ReadoutItem::new(
    Signal::derive(label),
    Signal::stored(value),
    Signal::stored(unit.to_owned()),
  )
}

fn dash(label: fn() -> String, unit: &'static str) -> ReadoutItem {
  cell(label, "—".to_owned(), unit)
}

/// 一组读数的面板。
#[component]
pub(super) fn ModernResultPanels(
  result: Memo<Option<NecResult>>,
  freq_hz: Signal<f64>,
  len_m: Signal<Option<f64>>,
  ground_kind: RwSignal<usize>,
  phase: Memo<SolvePhase>,
) -> impl IntoView {
  // 方位面：0° = +X、90° = +Y（与核心约定一致）；峰值落在 0 dB 圆上。
  let azimuth_panel = move || {
    let Some(r) = result.get() else {
      return view! {
        <ModernPanel
          title=Signal::derive(move || t("tools.nec-azimuth-pattern-alt"))
          meta=Signal::derive(move || t("tools.nec-this-solve"))
        >
          <ModernChartStage
            aria_label=Signal::derive(move || t("tools.nec-azimuth-pattern-alt"))
          >
            <div class="p-8 text-center md-muted text-sm">
              {move || t("tools.nec-no-signal")}
            </div>
          </ModernChartStage>
        </ModernPanel>
      }
      .into_any();
    };
    let peak = r.gain_max_dbi;
    let az_path = polar_path(&r.azimuth, peak);
    let c = POLAR / 2.0;
    let r_max = c - 18.0;
    let peak_az = r
      .azimuth
      .iter()
      .copied()
      .max_by(|a, b| a.1.total_cmp(&b.1))
      .map_or(0.0, |(az, _)| az);
    let (px, py) = super::super::polar_xy(peak_az, r_max);
    let samples: Vec<ReadoutItem> = [0.0, 45.0, 90.0, 135.0, 180.0, 225.0, 270.0, 315.0]
      .into_iter()
      .filter_map(|angle| sample_at(&r.azimuth, angle).map(|(_, db)| (angle, db)))
      .map(|(angle, db)| {
        ReadoutItem::new(
          format!("{}°", decimal(angle, 0)),
          sample_value(db, peak),
          "dBi",
        )
        .peak_if(db >= peak - 0.05)
      })
      .collect();
    let elev = decimal(r.gain_max_elevation_deg, 0);
    view! {
      <ModernPanel
        title=Signal::derive(move || t("tools.nec-azimuth-pattern-alt"))
        meta=Signal::derive(move || {
          tf("tools.nec-azimuth-meta", &[&elev])
        })
      >
        <div class="flex flex-col gap-2">
          <ModernChartStage
            aria_label=Signal::derive(move || t("tools.nec-azimuth-pattern-alt"))
          >
            <svg
              viewBox=format!("0 0 {POLAR} {POLAR}")
              role="img"
              aria-label=move || t("tools.nec-azimuth-pattern-alt")
            >
              {(0..3)
                .map(|i| {
                  let r = r_max * (i as f64 + 1.0) / 3.0;
                  view! { <circle cx=c cy=c r=r class="md-chart-grid" /> }
                })
                .collect_view()}
              {(0..12)
                .map(|i| {
                  let a = i as f64 * 30.0 * std::f64::consts::PI / 180.0;
                  let x = c + r_max * a.cos();
                  let y = c - r_max * a.sin();
                  view! { <line x1=c y1=c x2=x y2=y class="md-chart-grid" /> }
                })
                .collect_view()}
              <line
                x1=c - r_max - 6.0
                y1=c
                x2=c + r_max + 6.0
                y2=c
                class="md-chart-axis"
              />
              <line
                x1=c
                y1=c - r_max - 6.0
                x2=c
                y2=c + r_max + 6.0
                class="md-chart-axis"
              />
              <path d=az_path.clone() class="md-chart-fill" />
              <path d=az_path class="md-chart-curve" />
              <circle cx=px cy=py r="4" class="md-chart-peak" />
              <text x=c + r_max - 4.0 y=c - 6.0 text-anchor="end" class="md-chart-tick">
                "+X"
              </text>
              <text x=c y=c - r_max + 10.0 text-anchor="middle" class="md-chart-tick">
                "+Y"
              </text>
              <text x=c - r_max + 4.0 y=c - 6.0 class="md-chart-tick">"−X"</text>
              <text x=c y=c + r_max - 4.0 text-anchor="middle" class="md-chart-tick">
                "−Y"
              </text>
              <text
                x=c + r_max - 4.0
                y=c + 14.0
                text-anchor="end"
                class="md-chart-tick"
              >
                "0°"
              </text>
              {(0..2)
                .map(|i| {
                  let r = r_max * (i as f64 + 1.0) / 3.0;
                  let db = -10 * (2 - i);
                  view! {
                    <text
                      x=c - 6.0
                      y=c - r + 3.0
                      text-anchor="end"
                      class="md-chart-tick"
                    >
                      {format!("{db}")}
                    </text>
                  }
                })
                .collect_view()}
            </svg>
          </ModernChartStage>
          <ModernReadoutRow items=samples cols=8 narrow_cols=4 plain=true />
        </div>
      </ModernPanel>
    }
    .into_any()
  };

  // 仰角面：横轴 −90…+90°，纵轴峰值…−30 dB；0° 地面线画出来。
  let elevation_panel = move || {
    let Some(r) = result.get() else {
      return view! {
        <ModernPanel
          title=Signal::derive(move || t("tools.nec-elevation-pattern"))
          meta=Signal::derive(move || t("tools.nec-this-solve"))
        >
          <ModernChartStage
            aria_label=Signal::derive(move || t("tools.nec-elevation-pattern-alt"))
          >
            <div class="p-8 text-center md-muted text-sm">
              {move || t("tools.nec-no-signal")}
            </div>
          </ModernChartStage>
        </ModernPanel>
      }
      .into_any();
    };
    let peak = r.gain_max_dbi;
    let path = elevation_path(&r.elevation, peak);
    let h = CART_H - 2.0 * CART_PAD;
    let y = move |db: f64| CART_PAD + (peak - db).clamp(0.0, 30.0) / 30.0 * h;
    let grounded = ground_kind.get() != 0;
    let peak_el = r.gain_max_elevation_deg;
    let peak_x = super::super::el_to_x(peak_el);
    let samples: Vec<ReadoutItem> = [0.0, 15.0, 30.0, 45.0, 60.0, 90.0]
      .into_iter()
      .filter_map(|angle| sample_at(&r.elevation, angle).map(|(_, db)| (angle, db)))
      .map(|(angle, db)| {
        ReadoutItem::new(
          format!("{}°", decimal(angle, 0)),
          sample_value(db, peak),
          "dBi",
        )
        .peak_if(db >= peak - 0.05)
      })
      .collect();
    let ground = ground_label(ground_kind.get());
    let peak_label = format!(
      "{} {}° · {} dBi",
      t("tools.nec-peak"),
      decimal(peak_el, 0),
      decimal(peak, 1)
    );
    view! {
      <ModernPanel
        title=Signal::derive(move || t("tools.nec-elevation-pattern"))
        meta=Signal::derive(move || {
          tf("tools.nec-elevation-meta", &[&ground])
        })
      >
        <div class="flex flex-col gap-2">
          <ModernChartStage
            aria_label=Signal::derive(move || t("tools.nec-elevation-pattern-alt"))
          >
            <svg
              viewBox=format!("0 0 {CART_W} {CART_H}")
              role="img"
              aria-label=move || t("tools.nec-elevation-pattern-alt")
            >
              {[0.0, -10.0, -20.0, -30.0]
                .into_iter()
                .map(|db| {
                  let yy = y(peak + db);
                  view! {
                    <line
                      x1=CART_PAD
                      y1=yy
                      x2=CART_W - CART_PAD
                      y2=yy
                      class="md-chart-grid"
                    />
                    <text x=CART_PAD - 6.0 y=yy + 3.0 text-anchor="end" class="md-chart-tick">
                      {format!("{db:.0}")}
                    </text>
                  }
                })
                .collect_view()}
              {[-90.0, -45.0, 0.0, 45.0, 90.0]
                .into_iter()
                .map(|el| {
                  let x = super::super::el_to_x(el);
                  view! {
                    <line
                      x1=x
                      y1=CART_PAD
                      x2=x
                      y2=CART_H - CART_PAD
                      class="md-chart-grid"
                    />
                    <text
                      x=x
                      y=CART_H - 4.0
                      text-anchor="middle"
                      class="md-chart-tick"
                    >
                      {format!("{el:.0}°")}
                    </text>
                  }
                })
                .collect_view()}
              <line
                x1=super::super::el_to_x(0.0)
                y1=CART_PAD
                x2=super::super::el_to_x(0.0)
                y2=CART_H - CART_PAD
                class="md-chart-axis"
              />
              {grounded
                .then(|| {
                  view! {
                    <text
                      x=super::super::el_to_x(0.0) + 4.0
                      y=CART_PAD + 10.0
                      class="md-chart-tick"
                    >
                      {move || t("tools.nec-ground-line")}
                    </text>
                  }
                })}
              <line
                x1=peak_x
                y1=CART_PAD
                x2=peak_x
                y2=CART_H - CART_PAD
                class="md-chart-peak-line"
              />
              <path d=path class="md-chart-curve" />
              <circle cx=peak_x cy=y(peak) r="4" class="md-chart-peak" />
              <text x=CART_PAD + 4.0 y=CART_PAD + 12.0 class="md-chart-tick-text">
                {peak_label}
              </text>
            </svg>
          </ModernChartStage>
          <ModernReadoutRow items=samples cols=6 narrow_cols=4 plain=true />
        </div>
      </ModernPanel>
    }
    .into_any()
  };

  view! {
    <div class="flex flex-col gap-3.5 min-w-0">
      <ModernPanel
        title=Signal::derive(move || t("tools.nec-readout-feed"))
        meta=Signal::derive(move || t("tools.nec-readout-meta"))
      >
        {move || {
          if phase.get() == SolvePhase::Unsolved {
            return view! {
              <p class="md-danger-text text-xs">{move || t("tools.nec-cannot-solve")}</p>
            }
              .into_any();
          }
          let Some(r) = result.get() else {
            return view! {
              <ModernReadoutRow
                items=vec![
                  dash(label_z, "Ω"),
                  dash(label_swr, ""),
                  dash(label_gain, "dBi"),
                  dash(label_fb, "dB"),
                  dash(label_elev, "°"),
                ]
                cols=2
                plate=true
              />
            }
              .into_any();
          };
          view! {
            <ModernReadoutRow
              items=vec![
                cell(label_z, fmt_z(r.impedance.0, r.impedance.1), "Ω"),
                cell(label_swr, decimal(r.swr_50, 2), ""),
                cell(label_gain, decimal(r.gain_max_dbi, 2), "dBi"),
                cell(label_fb, decimal(r.front_to_back_db, 1), "dB"),
                cell(label_elev, decimal(r.gain_max_elevation_deg, 0), "°"),
              ]
              cols=2
              plate=true
            />
          }
            .into_any()
        }}
      </ModernPanel>

      <ModernPanel
        title=Signal::derive(move || t("tools.nec-readout-eff"))
        meta=Signal::derive(move || t("tools.nec-readout-meta"))
      >
        {move || {
          let Some(r) = result.get() else {
            return view! {
              <ModernReadoutRow
                items=vec![
                  dash(label_eff, "%"),
                  dash(label_loss, "dB"),
                  dash(label_directivity, "dBi"),
                ]
                cols=2
                plate=true
              />
            }
              .into_any();
          };
          view! {
            <ModernReadoutRow
              items=vec![
                cell(label_eff, decimal(r.efficiency * 100.0, 1), "%"),
                cell(label_loss, decimal(r.loss_db, 2), "dB"),
                cell(label_directivity, decimal(r.directivity_dbi, 2), "dBi"),
              ]
              cols=2
              plate=true
            />
          }
            .into_any()
        }}
      </ModernPanel>

      <ModernPanel
        title=Signal::derive(move || t("tools.nec-readout-scale"))
        meta=Signal::derive(move || t("tools.nec-readout-meta"))
      >
        {move || {
          let Some(r) = result.get() else {
            return view! {
              <ModernReadoutRow
                items=vec![
                  dash(label_wavelength, "m"),
                  dash(label_electrical, "λ"),
                  dash(label_segments, ""),
                  dash(label_unknowns, ""),
                ]
                cols=2
                plate=true
              />
            }
              .into_any();
          };
          let lam = wavelength(freq_hz.get());
          // 主尺寸解析不了时电长度没有意义，写 `—`，不拿默认值顶替。
          let elec = len_m
            .get()
            .map_or_else(|| "—".to_owned(), |len| decimal(len / lam, 3));
          view! {
            <ModernReadoutRow
              items=vec![
                cell(label_wavelength, fmt(lam), "m"),
                cell(label_electrical, elec, "λ"),
                cell(label_segments, r.segments.to_string(), ""),
                cell(label_unknowns, r.unknowns.to_string(), ""),
              ]
              cols=2
              plate=true
            />
          }
            .into_any()
        }}
      </ModernPanel>

      {azimuth_panel}
      {elevation_panel}

      <div class="flex flex-col gap-2">
        <ModernCallout
          tone=CalloutTone::Warn
          title=Signal::derive(move || t("tools.nec-accuracy-title"))
        >
          {move || t("tools.nec-accuracy-body")}
        </ModernCallout>
        <ModernCallout
          tone=CalloutTone::Info
          title=Signal::derive(move || t("tools.nec-assumptions-title"))
        >
          {move || t("tools.nec-assumptions-body")}
        </ModernCallout>
      </div>
    </div>
  }
}
