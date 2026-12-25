//! 02 未来 24 小时 / HORIZON：仰角剖面 + 桌面六列 / <900 行卡的时刻表。
//!
//! 时刻表来自 `Plan.rows`（从此刻起每隔 1 小时、只列月球在地平线之上）；剖面与窗口
//! 阴影来自 `eme_plan::profile_shape`。`<900` 把 6 列折成 2 × 3 行卡（`data-label` 生成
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
use crate::ui::{
  Table, TableBody, TableCell, TableHead, TableHeader, TableReflow, TableRow, TextValue,
};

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
          let labels = [
            t("radio.eme-col-az"),
            t("radio.eme-col-el"),
            t("radio.eme-col-range"),
            t("radio.eme-col-loss"),
            t("radio.eme-col-doppler"),
          ];
          let rows = p
            .rows
            .iter()
            .map(|r| {
              let loss = path_loss_delta_db(r.topo.range_km)
                .map_or_else(|| "—".to_owned(), |d| signed(d, 2));
              let time = utc_stamp(r.t);
              let time_col = time_label.clone();
              let values = [
                format!("{:.1}", r.topo.az_deg),
                format!("{:.1}", r.topo.el_deg),
                format!("{:.0}", r.topo.range_km),
                loss,
                signed(r.doppler_hz, 0),
              ];
              let cells = values.into_iter().enumerate().map(|(i, value)| {
                view! {
                  <TableCell class="md-mono" label=labels[i].clone() attr:role="cell">
                    {value}
                  </TableCell>
                }
              }).collect_view();
              view! {
                <TableRow attr:role="row">
                  <TableHeader scope="row" class="md-eme-t-time md-mono" attr:role="rowheader" attr:data-label=time_col>
                    {time}
                  </TableHeader>
                  {cells}
                </TableRow>
              }
            })
            .collect_view();
          let headers = std::iter::once(time_label).chain(labels).map(|label| {
            view! { <TableHeader scope="col" attr:role="columnheader">{label}</TableHeader> }
          }).collect_view();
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
            <Table
              wrapper_class="md-eme-tbl-wrap"
              class="md-eme-tbl"
              aria_label=TextValue::i18n("radio.eme-table")
              reflow=TableReflow::Pairs
            >
              <TableHead attr:role="rowgroup">
                <TableRow attr:role="row">{headers}</TableRow>
              </TableHead>
              <TableBody attr:role="rowgroup">{rows}</TableBody>
            </Table>
            <ModernPanelFoot>
              {t("knowledge.eme-horizon-foot")}
            </ModernPanelFoot>
          }
          .into_any()
        }
      }}
    </ModernPanel>
  }
}
