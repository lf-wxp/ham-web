//! 03 夜窗：仪器屏上的 30 天标尺 —— 现在 → +30 天，四枚金色峰值针，下方是即将到峰值
//! 的图例（日期 / 名称 / 天数）与「已过峰值 · 仍在活动」虚线框。屏底走 `--md-screen-bg`，
//! 浅色主题与其它仪器屏一样是冷灰屏，不另做始终深色的取值。
//!
//! 峰值针按天数线性落位（`left = days / 30`），已过峰值的场次不落针、单列在虚线框里；
//! 标尺与针对读屏隐藏，图例以 `role="list"` 念出逐条日期、名称与天数。

use ham_web_core::meteor_showers::TimetableEntry;
use leptos::prelude::*;

use super::labels::{
  passed_entries, peak_md, shower_name, sky_end_text, sky_marker_style, sky_range_text,
  sky_window_text, upcoming_entries,
};
use crate::i18n::{t, tf};

#[component]
pub(super) fn EvSkyWindow(rows: Vec<TimetableEntry>, today: (i32, u32, u32)) -> impl IntoView {
  let upcoming = upcoming_entries(&rows);
  let passed = passed_entries(&rows);

  let markers = upcoming
    .iter()
    .copied()
    .map(|entry| {
      let style = sky_marker_style(&entry);
      view! {
        <i
          class="md-ev-sky-dot"
          style=style
          title=move || {
            format!(
              "{} · {}",
              shower_name(&entry),
              tf("exam.in-days", &[&entry.days.to_string()]),
            )
          }
        ></i>
      }
    })
    .collect_view();

  let legend = upcoming
    .iter()
    .copied()
    .map(|entry| {
      view! {
        <span role="listitem">
          <b class="md-mono">{move || peak_md(&entry)}</b>
          {move || shower_name(&entry)}
          <i class="md-mono">{move || tf("exam.in-days", &[&entry.days.to_string()])}</i>
        </span>
      }
    })
    .collect_view();

  let passed_items = passed
    .iter()
    .copied()
    .map(|entry| {
      view! {
        <span class="md-ev-passed-item">
          <b class="md-mono">{move || peak_md(&entry)}</b>
          {move || shower_name(&entry)}
        </span>
      }
    })
    .collect_view();

  let legend_node = (!upcoming.is_empty()).then(|| {
    view! {
      <div
        class="md-ev-sky-legend"
        role="list"
        aria-label=Signal::derive(move || t("knowledge.ev-sky-legend-aria"))
      >
        {legend}
      </div>
    }
  });
  let passed_node = (!passed.is_empty()).then(|| {
    view! {
      <div class="md-ev-passed">
        <span class="md-ev-passed-title md-mono">
          {move || t("knowledge.ev-passed-title")}
        </span>
        <div class="md-ev-passed-list">{passed_items}</div>
      </div>
    }
  });

  view! {
    <div class="md-ev-sky">
      <div class="md-ev-sky-head md-mono">
        <span>{move || sky_window_text()}</span>
        <span>{move || sky_range_text(today)}</span>
      </div>
      <div class="md-ev-sky-track" aria-hidden="true">
        <span class="md-ev-sky-line"></span>
        <span class="md-ev-sky-now md-mono" style="left:0%">
          {move || t("radio.now")}
        </span>
        <span class="md-ev-sky-end md-mono" style="left:100%">
          {sky_end_text()}
        </span>
        {markers}
      </div>
      {legend_node}
      {passed_node}
    </div>
  }
}
