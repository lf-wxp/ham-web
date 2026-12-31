//! 03 发令表的一行：序号 / 日期（`02 / 14` + `FEB`）/ 赛事与说明 / T-minus 读数 / 标记。
//!
//! 首条开赛日（且未开赛）带「最近开赛」标记；已开赛行只降为次要色并保留「已开赛」，
//! 不改写为下一届。读数另有完整读屏句（`sr-only`），可见数字与单位对读屏隐藏。

use ham_web_core::contest_almanac::{UpcomingContest, countdown, month_abbr};
use leptos::prelude::*;

use super::labels::{pad2, row_read_aria};
use crate::i18n::t;

#[component]
pub(super) fn CtStartRow(
  index: usize,
  name: &'static str,
  month: u32,
  day: u32,
  desc: &'static str,
  /// 当前时刻（毫秒，每分钟刷新一次）。
  now: RwSignal<i64>,
  /// 当前 UTC 年份（`UPCOMING` 按当年推算）。
  year: i64,
) -> impl IntoView {
  let entry = UpcomingContest {
    name,
    month,
    day,
    desc,
  };
  let is_first = index == 0;
  // 每分钟只算一次读数，行状态、标记、读屏句与可见读数共享同一结果。
  let cd = Memo::new(move |_| countdown(year, &entry, now.get()));

  view! {
    <li
      class="md-ct-start"
      data-first=move || if is_first && !cd.get().past { "1" } else { "0" }
      data-past=move || if cd.get().past { "1" } else { "0" }
    >
      <span class="md-ct-start-no md-mono">{pad2(index as u32 + 1)}</span>
      <span class="md-ct-start-date">
        <b class="md-mono">{pad2(month)}</b>
        <i class="md-mono">"/"</i>
        <b class="md-mono">{pad2(day)}</b>
        <em class="md-mono">{month_abbr(month)}</em>
        {move || {
          (is_first && !cd.get().past)
            .then(|| {
              view! {
                <span class="md-ct-start-flag">
                  {move || t("knowledge.ct-first-flag-short")}
                </span>
              }
            })
        }}
      </span>
      <span class="md-ct-start-main">
        <span class="md-ct-start-name">{move || crate::data::core_text_tracked(name)}</span>
        <span class="md-ct-start-desc">{move || crate::data::core_text_tracked(desc)}</span>
      </span>
      <span class="md-ct-start-read">
        <span class="sr-only">{move || row_read_aria(&entry, cd.get())}</span>
        <span class="md-ct-start-read-vis" aria-hidden="true">
          {move || {
            let reading = cd.get();
            if reading.past {
              view! { <b class="md-mono">{move || t("contest.started")}</b> }.into_any()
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
      </span>
      <span class="md-ct-start-mark">
        {move || {
          if is_first && !cd.get().past {
            t("knowledge.ct-first-flag")
          } else {
            String::new()
          }
        }}
      </span>
    </li>
  }
}
