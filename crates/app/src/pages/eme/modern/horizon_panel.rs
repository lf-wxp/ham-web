//! 02 未来 24 小时 / HORIZON：仰角剖面 + 桌面六列 / <900 行卡的时刻表。
//!
//! 时刻表来自 `Plan.rows`（从此刻起每隔 1 小时、只列月球在地平线之上）；剖面与窗口
//! 阴影来自 `eme_plan::profile_shape`。`≤900` 把 6 列折成 2 × 3 行卡（`data-label` 生成
//! 标签），不再把六列挤进窄屏。空态（月球一直在地平线之下）显示原文句，不补示例行。

use ham_web_core::eme_plan::{
  clock_hhmm, degree_value, profile_fall_minute, profile_shape, signed, utc_stamp,
};
use ham_web_core::moon::path_loss_delta_db;
use leptos::prelude::*;

use super::super::PlannerState;
use super::horizon_meta_text;
use super::profile_svg::EmeProfileSvg;
use super::time_axis::TimeAxis;
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn HorizonPanel(state: PlannerState) -> impl IntoView {
  let plan = state.plan;
  let meta = Signal::derive(move || {
    horizon_meta_text(plan.with(|opt| opt.as_ref().map_or(0, |p| p.rows.len())))
  });

  view! {
    <ModernPanel
      class="md-eme-horizon"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-eme-horizon-title"
      aria_labelledby="md-eme-horizon-title"
      title=TextValue::i18n("knowledge.eme-horizon-title")
      meta=TextValue::from(meta)
    >
      {move || match plan.read().as_ref() {
        None => {
          view! { <p class="md-eme-empty">{state.empty_reason()}</p> }.into_any()
        }
        Some(p) if p.rows.is_empty() => {
          view! { <p class="md-eme-empty">{move || t("radio.eme-no-rows")}</p> }.into_any()
        }
        Some(p) => {
          let shape = profile_shape(p);
          let flag = profile_fall_minute(p)
            .map(|minute| {
              tf(
                "knowledge.eme-profile-flag",
                &[&clock_hhmm(p.now + minute * 60.0)],
              )
            });
          let window_legend = p.mine.iter().map(|w| {
            let text = tf(
              "knowledge.eme-profile-window",
              &[
                &utc_stamp(w.start_unix),
                &utc_stamp(w.end_unix),
                &format!("{:.0}", w.peak_el_deg),
              ],
            );
            view! { <span data-tone="window"><i></i>{text}</span> }
          }).collect_view();
          let threshold_text = tf(
            "knowledge.eme-profile-threshold",
            &[&degree_value(p.min_el)],
          );
          let time_label = t("radio.eme-col-time");
          let az_label = t("radio.eme-col-az");
          let el_label = t("radio.eme-col-el");
          let range_label = t("radio.eme-col-range");
          let loss_label = t("radio.eme-col-loss");
          let dop_label = t("radio.eme-col-doppler");
          let table_name = t("radio.eme-table");
          let rows = p
            .rows
            .iter()
            .map(|r| {
              let loss = path_loss_delta_db(r.topo.range_km)
                .map_or_else(|| "—".to_owned(), |d| signed(d, 2));
              view! {
                <tr>
                  <th
                    scope="row"
                    class="md-eme-t-time md-mono"
                    data-label=time_label.clone()
                  >
                    {utc_stamp(r.t)}
                  </th>
                  <td class="md-mono" data-label=az_label.clone()>
                    {format!("{:.1}", r.topo.az_deg)}
                  </td>
                  <td class="md-mono" data-label=el_label.clone()>
                    {format!("{:.1}", r.topo.el_deg)}
                  </td>
                  <td class="md-mono" data-label=range_label.clone()>
                    {format!("{:.0}", r.topo.range_km)}
                  </td>
                  <td class="md-mono" data-label=loss_label.clone()>{loss}</td>
                  <td class="md-mono" data-label=dop_label.clone()>
                    {signed(r.doppler_hz, 0)}
                  </td>
                </tr>
              }
            })
            .collect_view();
          view! {
            <div class="md-eme-profile">
              <div class="md-eme-profile-head">
                <span>{t("knowledge.eme-profile-title")}</span>
                <span class="md-mono">{t("knowledge.eme-profile-step")}</span>
              </div>
              <div class="md-eme-profile-figure">
                <EmeProfileSvg shape=shape />
                {flag.map(|text| view! { <span class="md-eme-profile-flag">{text}</span> })}
              </div>
              <TimeAxis class="md-eme-profile-axis md-mono" />
              <div class="md-eme-profile-legend">
                <span data-tone="curve">
                  <i></i>
                  {t("knowledge.eme-profile-curve")}
                </span>
                <span data-tone="threshold">
                  <i></i>
                  {threshold_text}
                </span>
                {window_legend}
              </div>
              <p class="md-eme-profile-note">{t("knowledge.eme-profile-note")}</p>
            </div>
            <div class="md-eme-tbl-wrap">
              <table class="md-eme-tbl">
                <caption class="sr-only">{table_name}</caption>
                <thead>
                  <tr>
                    <th scope="col">{time_label.clone()}</th>
                    <th scope="col">{az_label.clone()}</th>
                    <th scope="col">{el_label.clone()}</th>
                    <th scope="col">{range_label.clone()}</th>
                    <th scope="col">{loss_label.clone()}</th>
                    <th scope="col">{dop_label.clone()}</th>
                  </tr>
                </thead>
                <tbody>{rows}</tbody>
              </table>
            </div>
            <ModernPanelFoot class="md-eme-panel-foot">
              {t("knowledge.eme-horizon-foot")}
            </ModernPanelFoot>
          }
          .into_any()
        }
      }}
    </ModernPanel>
  }
}
