//! 02 活动账本的一行：日期章 + 名称 / 类别 / 下一场旗 + 持续 / 地点 + 简介 + 操作列
//! （官网仅 3 场、加入提醒 10 场）。
//!
//! 日期章视觉拆成年 / 月 / 日 / 英文月缩写，读屏写完整「2027 年 1 月 25 日」；点击「加入提醒」
//! 把下一届开始日 UTC 零点写入 `/countdown`（标题「活动：名称」），成功 Toast，按钮描边转绿
//! 1.8 秒后复位（与 Toast 停留一致，不做「已加入」持久态，也不去重）。

use std::time::Duration;

use ham_web_core::events::{HAM_EVENTS, ScheduledEvent, kind_tone, utc_day_start_ms};
use leptos::prelude::*;

use super::labels::{
  dday_text, duration_text, event_desc, event_kind, event_location, event_name, full_date_text,
  month_abbr_text, pad2, remind_aria_text, website_aria_text,
};
use crate::data::core_text_tracked;
use crate::i18n::{t, tf};

/// 提醒按钮的描边反馈停留时长（与设计板 `S9.motion.toastDwell` 的 1.8s 一致）。
const REMIND_DWELL: Duration = Duration::from_millis(1800);

#[component]
pub(super) fn EvEventRow(entry: ScheduledEvent, is_next: bool) -> impl IntoView {
  let index = entry.index;
  let event = &HAM_EVENTS[index];
  let tone = kind_tone(event.kind);
  let (year, month, day) = entry.next;
  let source = event.source;

  let done = RwSignal::new(false);
  // 描边反馈计时句柄：连续点击时先清掉上一次的定时器，避免前一次点击提前复位。
  let dwell_timer: StoredValue<Option<TimeoutHandle>> = StoredValue::new(None);
  let clear_dwell = move || {
    if let Some(handle) = dwell_timer.get_value() {
      handle.clear();
    }
    let _ = dwell_timer.try_set_value(None);
  };
  on_cleanup(clear_dwell);
  let arm_dwell = move || {
    clear_dwell();
    let handle = set_timeout_with_handle(
      move || {
        let _ = done.try_set(false);
        let _ = dwell_timer.try_set_value(None);
      },
      REMIND_DWELL,
    )
    .ok();
    let _ = dwell_timer.try_set_value(handle);
  };

  let on_remind = move |_| {
    let name = core_text_tracked(event.name);
    let target = utc_day_start_ms((year, month, day));
    crate::pages::countdown::add_countdown(&tf("knowledge.event", &[&name]), target);
    crate::ui::push_success(tf("contest.added-to-countdown-reminders", &[&name]));
    done.set(true);
    arm_dwell();
  };

  view! {
    <li
      class="md-ev-entry"
      data-tone=tone
      data-next=if is_next { "1" } else { "0" }
      data-id=event.id
    >
      <div class="md-ev-date">
        <span class="sr-only">{move || full_date_text((year, month, day))}</span>
        <span class="md-ev-date-year md-mono" aria-hidden="true">
          {year}
        </span>
        <span class="md-ev-date-main" aria-hidden="true">
          <b class="md-mono">{pad2(month)}</b>
          <i class="md-mono">"/"</i>
          <b class="md-ev-date-day md-mono">{pad2(day)}</b>
        </span>
        <span class="md-ev-date-month md-mono" aria-hidden="true">
          {month_abbr_text(month)}
        </span>
        {is_next
          .then(|| {
            view! {
              <span class="md-ev-date-flag md-mono" aria-hidden="true">
                {move || dday_text(entry.days)}
              </span>
            }
          })}
      </div>
      <div class="md-ev-entry-main">
        <div class="md-ev-entry-title">
          <h3>{move || event_name(index)}</h3>
          <span class="md-ev-kind" data-tone=tone>
            {move || event_kind(index)}
          </span>
          {is_next
            .then(|| {
              view! { <span class="md-ev-nextflag">{move || t("knowledge.ct-next-flag")}</span> }
            })}
        </div>
        <div class="md-ev-entry-meta">
          <span>
            <b class="md-mono">{move || t("knowledge.ev-meta-duration")}</b>
            {move || duration_text(event.duration_days)}
          </span>
          <span>
            <b class="md-mono">{move || t("knowledge.ev-meta-location")}</b>
            {move || event_location(index)}
          </span>
        </div>
        <p class="md-ev-entry-desc">{move || event_desc(index)}</p>
      </div>
      <div class="md-ev-entry-actions">
        {(!source.is_empty())
          .then(|| {
            view! {
              <a
                class="md-ev-act md-ev-act-link"
                href=source
                target="_blank"
                rel="noopener noreferrer"
                aria-label=Signal::derive(move || website_aria_text(&event_name(index)))
              >
                {move || t("knowledge.website")}
                <span aria-hidden="true">"↗"</span>
              </a>
            }
          })}
        <button
          type="button"
          class="md-ev-act md-ev-act-remind"
          data-state=move || if done.get() { "done" } else { "idle" }
          aria-label=Signal::derive(move || remind_aria_text(&event_name(index)))
          on:click=on_remind
        >
          <span aria-hidden="true">"＋"</span>
          {move || t("contest.add-reminder")}
        </button>
      </div>
    </li>
  }
}
