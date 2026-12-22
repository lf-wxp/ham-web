//! 页头右栏「轮询结构 / STRUCTURE」：只回答「这页有多大」——18 台信标 / 5 个波段 /
//! 10 秒每台 / 4 级功率，计数全部由集合长度与 core 常量派生。

use ham_web_core::beacons::{BEACON_BANDS, BEACONS, DASH_POWERS, SLOT_SECS};
use leptos::prelude::*;

use super::struct_note_text;
use crate::i18n::t;

#[component]
pub(super) fn BcStructure() -> impl IntoView {
  let stats = [
    (BEACONS.len().to_string(), "knowledge.bc-stat-beacons"),
    (BEACON_BANDS.len().to_string(), "knowledge.bc-stat-bands"),
    (SLOT_SECS.to_string(), "knowledge.bc-stat-slot"),
    (DASH_POWERS.len().to_string(), "knowledge.bc-stat-dashes"),
  ];
  let cells = stats
    .into_iter()
    .map(|(value, label_key)| {
      view! {
        <div class="md-bc-struct-cell">
          <b class="md-mono">{value}</b>
          <span>{move || t(label_key)}</span>
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-bc-struct">
      <div class="md-bc-struct-head">
        <span>{move || t("knowledge.bc-struct-title")}</span>
        <span class="md-mono">{move || t("knowledge.bc-struct-clock")}</span>
      </div>
      <div class="md-bc-struct-grid">{cells}</div>
      <p class="md-bc-struct-note">{move || struct_note_text()}</p>
    </div>
  }
}
