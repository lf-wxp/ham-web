//! 下一场闸门（页头右栏 360px）：把排序第一条放大成 `D-N`、年月、`MM / DD`、活动名、
//! 类别 / 地点 / 持续、12 格月轨与脚注。
//!
//! 闸门不是新数据：日期、名称、类别、地点、持续全部来自 `HAM_EVENTS` 与 `next_start`；
//! 月轨只标「现在」（第 1 格）与「下一场」，`role="group"` 的读屏名写全日期、名称与天数。

use ham_web_core::events::{HAM_EVENTS, kind_tone};
use leptos::prelude::*;

use super::labels::{
  dday_text, duration_text, event_kind, event_location, event_name, gate_aria_text, gate_next_tick,
  gate_note_text, gate_range_text, gate_year_month_text, iso_ym, next_event, pad2, rail_months_for,
};
use crate::i18n::t;

#[component]
pub(super) fn EvGate(today: (i32, u32, u32)) -> impl IntoView {
  let next = next_event(today);
  let index = next.index;
  let event = &HAM_EVENTS[index];
  let tone = kind_tone(event.kind);
  let (year, month, day) = next.next;
  let next_tick = gate_next_tick(today, next.next);
  let months = rail_months_for(today);

  let ticks = months
    .iter()
    .enumerate()
    .map(|(offset, cell)| {
      let key = iso_ym((cell.year, cell.month));
      view! {
        <span
          class="md-ev-gate-tick"
          data-now=if offset == 0 { "1" } else { "0" }
          data-next=if next_tick == Some(offset) { "1" } else { "0" }
          title=key
        ></span>
      }
    })
    .collect_view();

  view! {
    <div class="md-ev-gate" role="group" aria-label=move || gate_aria_text(&next)>
      <div class="md-ev-gate-head">
        <span class="md-ev-gate-kicker md-mono">{move || t("knowledge.ev-gate-kicker")}</span>
        <span class="md-ev-gate-dday md-mono">{move || dday_text(next.days)}</span>
      </div>
      <div class="md-ev-gate-year md-mono">
        {move || gate_year_month_text((year, month))}
      </div>
      <div class="md-ev-gate-date" aria-hidden="true">
        <b class="md-mono">{pad2(month)}</b>
        <i class="md-mono">"/"</i>
        <b class="md-mono">{pad2(day)}</b>
      </div>
      <p class="md-ev-gate-name">{move || event_name(index)}</p>
      <div class="md-ev-gate-meta">
        <span class="md-ev-gate-kind" data-tone=tone>
          {move || event_kind(index)}
        </span>
        <span>{move || event_location(index)}</span>
        <span>{move || duration_text(event.duration_days)}</span>
      </div>
      <div class="md-ev-gate-months" aria-hidden="true">{ticks}</div>
      <div class="md-ev-gate-foot md-mono">
        <span>{move || gate_range_text(today, next.next)}</span>
        <span>{move || t("knowledge.ev-gate-utc")}</span>
      </div>
      <p class="md-ev-gate-note">{move || gate_note_text()}</p>
    </div>
  }
}
