//! 最近开赛日卡片（01 右卡）：UPCOMING 首条的开赛日、UTC 倒计时读数与 12 格月份刻度。
//!
//! 已开赛（目标日 ≤ 此刻 UTC）时显示「已开赛」，不改写为下一届；刻度条只表示月份位置
//! （`aria-hidden`），信息由名称、日期与读数承担。

use ham_web_core::contest_almanac::{UPCOMING, countdown};
use leptos::prelude::*;

use super::labels::{gate_aria_text, gate_date_text, gate_day_tag, pad2};
use crate::i18n::t;

#[component]
pub(super) fn CtGate(
  /// 当前时刻（毫秒，每分钟刷新一次）。
  now: RwSignal<i64>,
  /// 当前 UTC 年份（`UPCOMING` 按当年推算）。
  year: i64,
) -> impl IntoView {
  let entry = &UPCOMING[0];
  let month = entry.month;
  let day = entry.day;
  let name = entry.name;
  let desc = entry.desc;
  // 每分钟只算一次读数，12 格刻度与读数 / 读屏句共享同一结果。
  let cd = Memo::new(move |_| countdown(year, entry, now.get()));

  let track = (1..=12)
    .map(|m| {
      view! {
        <span
          data-on=move || if !cd.get().past && m == month { "1" } else { "0" }
          data-past=move || if cd.get().past || m < month { "1" } else { "0" }
        ></span>
      }
    })
    .collect_view();

  view! {
    <div class="md-ct-gate">
      <div class="md-ct-gate-head">
        <span>{move || t("knowledge.ct-gate-title")}</span>
        <span class="md-mono">{move || gate_day_tag(cd.get())}</span>
      </div>
      <div class="md-ct-gate-name">{move || crate::data::core_text_tracked(name)}</div>
      <p class="md-ct-gate-date">{move || gate_date_text(month, day, desc)}</p>
      <div class="md-ct-gate-read">
        <span class="sr-only">{move || gate_aria_text(cd.get())}</span>
        <span class="md-ct-gate-read-vis" aria-hidden="true">
          {move || {
            let reading = cd.get();
            if reading.past {
              view! { <b class="md-mono md-ct-gate-past">{move || t("contest.started")}</b> }.into_any()
            } else {
              view! {
                <b class="md-mono">{pad2(reading.days)}</b>
                <i>{move || t("knowledge.ct-unit-days")}</i>
                <b class="md-mono">{pad2(reading.hours)}</b>
                <i>{move || t("knowledge.ct-unit-hours")}</i>
              }
              .into_any()
            }
          }}
        </span>
      </div>
      <div class="md-ct-gate-track" aria-hidden="true">{track}</div>
      <p class="md-ct-gate-note">{move || t("knowledge.ct-gate-note")}</p>
    </div>
  }
}
