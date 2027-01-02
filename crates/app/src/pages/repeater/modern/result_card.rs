//! 窄屏的一行中继台条目卡：第一行呼号 + 频率 + 地平线按钮；第二行频差 / 亚音 /
//! 城市 / 使用 / 状态（`em` 标签 + 值），8 个字段一个不少。

use leptos::prelude::*;

use super::super::horizon::HorizonTarget;
use super::super::lookup::ResultRow;
use super::horizon_cell::RptHorizonCell;
use super::labels::or_dash;
use crate::i18n::t;

#[component]
pub(super) fn RptResultCard(
  row: ResultRow,
  horizon_target: RwSignal<Option<HorizonTarget>>,
) -> impl IntoView {
  let callsign = row.repeater.callsign.clone();
  let frequency = row.repeater.frequency_mhz.clone();
  let offset = row.repeater.offset_mhz.clone();
  let pl = row.repeater.pl.clone();
  let city = row.repeater.city.clone();
  let use_text = row.repeater.r#use.clone();
  let status = row.repeater.status.clone();
  let lat = row.repeater.lat;
  let lon = row.repeater.lon;
  let off = if status == "Off-air" { "1" } else { "0" };

  view! {
    <article class="md-rpt-card">
      <div class="md-rpt-card-top">
        <span class="md-rpt-card-cs md-mono">{callsign.clone()}</span>
        <span class="md-rpt-card-freq md-mono">
          {or_dash(&frequency)}
          <em>"MHz"</em>
        </span>
        <span class="md-rpt-card-act">
          <RptHorizonCell
            callsign=callsign
            frequency_mhz=frequency
            lat=lat
            lon=lon
            horizon_target=horizon_target
          />
        </span>
      </div>
      <div class="md-rpt-card-meta">
        <span class="md-rpt-meta">
          <em>{move || t("radio.offset")}</em>
          <b class="md-mono">{or_dash(&offset)}</b>
        </span>
        <span class="md-rpt-meta">
          <em>{move || t("radio.ctcss")}</em>
          <b class="md-mono">{or_dash(&pl)}</b>
        </span>
        <span class="md-rpt-meta">
          <em>{move || t("radio.city")}</em>
          <b>{city}</b>
        </span>
        <span class="md-rpt-meta">
          <em>{move || t("radio.use")}</em>
          <b>{use_text}</b>
        </span>
        <span class="md-rpt-meta">
          <em>{move || t("radio.status-column")}</em>
          <b class="md-rpt-card-status" data-off=off>
            {status}
          </b>
        </span>
      </div>
    </article>
  }
}
