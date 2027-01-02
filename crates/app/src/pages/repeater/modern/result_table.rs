//! 桌面（`≥900px`）的 8 列结果表：呼号 / 频率 / 频差 / 亚音 / 城市 / 使用 / 状态 /
//! 无线电地平线。列宽按设计板固定（城市列自适应），整表不设横向滚动下限。
//!
//! 表格走共享 `ui::Table`（语义、滚动区与键盘可达由它保证），视觉由
//! `131-repeater.css` 末尾的层外规则收紧到设计板。

use leptos::prelude::*;

use super::super::horizon::HorizonTarget;
use super::super::lookup::ResultRow;
use super::horizon_cell::RptHorizonCell;
use super::labels::or_dash;
use crate::i18n::t;
use crate::ui::{
  Table, TableBody, TableCell, TableDensity, TableHead, TableHeader, TableRow, TextValue,
};

/// 表头 8 列的词条（顺序与结果字段一致）。
const COLUMN_KEYS: [&str; 8] = [
  "log.callsign",
  "contest.freq",
  "radio.offset",
  "radio.ctcss",
  "radio.city",
  "radio.use",
  "radio.status-column",
  "radio.horizon-column",
];

#[component]
pub(super) fn RptResultTable(
  rows: Signal<Vec<ResultRow>>,
  horizon_target: RwSignal<Option<HorizonTarget>>,
) -> impl IntoView {
  let heads = COLUMN_KEYS
    .iter()
    .map(|&key| view! { <TableHeader scope="col">{move || t(key)}</TableHeader> })
    .collect_view();

  view! {
    <Table
      wrapper_class="md-rpt-tablewrap"
      class="md-rpt-table"
      density=TableDensity::Standard
      aria_label=TextValue::i18n("knowledge.rpt-results-aria")
    >
      <TableHead>
        <TableRow>{heads}</TableRow>
      </TableHead>
      <TableBody>
        <For
          each=move || rows.get()
          key=|row| {
            (
              row.index,
              row.repeater.callsign.clone(),
              row.repeater.frequency_mhz.clone(),
            )
          }
          children=move |row| {
            let ResultRow { index: _, repeater } = row;
            let callsign = repeater.callsign.clone();
            let frequency_mhz = repeater.frequency_mhz.clone();
            let offset_mhz = repeater.offset_mhz.clone();
            let pl = repeater.pl.clone();
            let city = repeater.city.clone();
            let use_text = repeater.r#use.clone();
            let status = repeater.status.clone();
            let lat = repeater.lat;
            let lon = repeater.lon;
            let header_call = callsign.clone();
            let horizon_call = callsign;
            let freq_cell = frequency_mhz.clone();
            let horizon_freq = frequency_mhz;
            view! {
              <TableRow>
                <TableHeader scope="row" class="md-mono">
                  {header_call}
                </TableHeader>
                <TableCell class="md-mono">{or_dash(&freq_cell)}</TableCell>
                <TableCell class="md-mono">{or_dash(&offset_mhz)}</TableCell>
                <TableCell class="md-mono">{or_dash(&pl)}</TableCell>
                <TableCell>{city}</TableCell>
                <TableCell>{use_text}</TableCell>
                <TableCell>{status}</TableCell>
                <TableCell class="md-rpt-actcell">
                  <RptHorizonCell
                    callsign=horizon_call
                    frequency_mhz=horizon_freq
                    lat=lat
                    lon=lon
                    horizon_target=horizon_target
                  />
                </TableCell>
              </TableRow>
            }
          }
        />
      </TableBody>
    </Table>
  }
}
