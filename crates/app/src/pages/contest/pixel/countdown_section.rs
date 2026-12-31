//! 像素风未来赛事倒计时（UTC），每分钟刷新。

use std::time::Duration;

use ham_web_core::contest_almanac::{UPCOMING, countdown};
use leptos::prelude::*;

use crate::i18n::{t, tf};

#[component]
pub(super) fn CountdownSection() -> impl IntoView {
  let now = RwSignal::new(js_sys::Date::new_0().get_time() as i64);
  if let Ok(handle) = set_interval_with_handle(
    move || now.set(js_sys::Date::new_0().get_time() as i64),
    Duration::from_secs(60),
  ) {
    on_cleanup(move || handle.clear());
  }

  let year = js_sys::Date::new_0().get_utc_full_year() as i64;

  view! {
    <section class=crate::kit::card_class()>
      <h2 class=crate::kit::card_title_class()>{move || t("contest.upcoming-contest-countdown-utc")}</h2>
      <div class="divide-y">
        {UPCOMING
          .iter()
          .map(|entry| {
            let name = entry.name;
            let month = entry.month;
            let day = entry.day;
            let desc = entry.desc;
            view! {
              <div class="grid gap-1 px-4 py-3 sm:grid-cols-[10rem_1fr_9rem]">
                <div>{move || crate::data::core_text_tracked(name)}</div>
                <div class="text-sm text-muted-foreground">{move || tf("contest.entry", &[&month.to_string(), &day.to_string(), &(crate::data::core_text_tracked(desc)).to_string()])}</div>
                <div class="text-right text-sm tabular-nums text-primary">
                  {move || {
                    let cd = countdown(year, entry, now.get());
                    if cd.past {
                      t("contest.started")
                    } else {
                      tf(
                        "contest.d-h",
                        &[&cd.days.to_string(), &cd.hours.to_string()],
                      )
                    }
                  }}
                </div>
              </div>
            }
          })
          .collect_view()}
      </div>
      <p class="px-4 py-3 text-xs text-muted-foreground">
        {move || t("contest.dates-are-estimated-from")}
      </p>
    </section>
  }
}
