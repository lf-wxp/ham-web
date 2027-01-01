//! 像素风活动日历：保留旧版三块卡片（全年活动 / 流星雨时刻表 / 追踪 DX 远征与竞赛）。
//!
//! 逐场列出 `HAM_EVENTS` 的八字段并按下一届开始时间排序；流星雨时刻表复用
//! `MeteorShowerSection`；追踪入口取页面常量 [`super::TRACKING_LINKS`]。「加入提醒」把
//! 下一届开始日 UTC 零点写入 `/countdown`，标题与 Toast 用当前语言的活动名。

use ham_web_core::events::{HAM_EVENTS, HamEvent, next_start, utc_day_start_ms};
use leptos::prelude::*;

use super::TRACKING_LINKS;
use crate::components::common::{PageContainer, PageHeader};
use crate::components::meteor_shower_section::MeteorShowerSection;
use crate::i18n::{t, tf, tp};
use crate::ui::{Button, ButtonLink, Size, Variant};

#[component]
pub(super) fn PixelEventsPage() -> impl IntoView {
  let now = js_sys::Date::new_0();
  let now_t = (
    now.get_utc_full_year() as i32,
    now.get_utc_month() + 1,
    now.get_utc_date(),
  );

  // 按下一次开始时间排序。
  let mut scheduled: Vec<(&HamEvent, (i32, u32, u32))> = HAM_EVENTS
    .iter()
    .map(|e| (e, next_start(e, now_t)))
    .collect();
  scheduled.sort_by_key(|(_, (y, m, d))| (*y, *m, *d));

  let add_reminder = move |e: &'static HamEvent| {
    // 与页面展示、现代风同一口径：倒计时标题和 Toast 用当前语言的活动名。
    let name = crate::data::core_text_tracked(e.name);
    let target = utc_day_start_ms(next_start(e, now_t));
    crate::pages::countdown::add_countdown(&tf("knowledge.event", &[&name]), target);
    crate::ui::push_success(tf("contest.added-to-countdown-reminders", &[&name]));
  };

  view! {
    <div class="min-h-svh animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("knowledge.event-calendar")
        subtitle=move || t("knowledge.conventions-ham-fests-annual")
        actions=ViewFn::from(move || {
          view! {
            <ButtonLink
              href="/contest-calendar"
              variant=Variant::Outline
              size=Size::Sm
            >
              {move || t("shell.contest-calendar")}
            </ButtonLink>
            <ButtonLink
              href="/countdown"
              variant=Variant::Outline
              size=Size::Sm
            >
              {move || t("contest.my-countdowns")}
            </ButtonLink>
          }
        })
      />

      <PageContainer>
        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>
            {move || t("knowledge.events-all-year-sorted")}
          </h2>
          <div class="divide-y">
            {scheduled
              .iter()
              .map(|(e, (y, m, d))| {
                let ev = *e;
                let (y, m, d) = (*y, *m, *d);
                view! {
                  <div class="grid gap-2 px-4 py-3 sm:grid-cols-[1fr_auto]">
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-baseline gap-x-2">
                        <span>{move || crate::data::core_text_tracked(ev.name)}</span>
                        <span class=crate::kit::tile_class("px-2 py-0.5 text-xs text-muted-foreground")>
                          {move || crate::data::core_text_tracked(ev.kind)}
                        </span>
                      </div>
                      <div class="mt-0.5 text-xs tabular-nums text-muted-foreground">
                        {move || {
                          let dur = if ev.duration_days <= 1 {
                            t("knowledge.1-day")
                          } else {
                            tp("common.days", ev.duration_days, &[&ev.duration_days.to_string()])
                          };
                          tf(
                            "knowledge.entry",
                            &[
                              &y.to_string(),
                              &m.to_string(),
                              &d.to_string(),
                              &dur,
                              &crate::data::core_text_tracked(ev.location),
                            ],
                          )
                        }}
                      </div>
                      <div class="mt-1 text-sm text-muted-foreground">{move || crate::data::core_text_tracked(ev.desc)}</div>
                    </div>
                    <div class="flex items-center gap-2 sm:justify-end">
                      {(!ev.source.is_empty())
                        .then(|| {
                          view! {
                            <ButtonLink
                              href=ev.source
                              variant=Variant::Outline
                              size=Size::Sm
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {move || t("knowledge.website")}
                            </ButtonLink>
                          }
                        })}
                      <Button
                        variant=Variant::Secondary
                        size=Size::Sm
                        on_click=Callback::new(move |_| add_reminder(ev))
                      >
                        {move || t("contest.add-reminder")}
                      </Button>
                    </div>
                  </div>
                }
              })
              .collect_view()}
          </div>
          <p class="px-4 py-3 text-xs text-muted-foreground">
            {move || {
              t(
                "knowledge.dates-follow-the-usual",
              )
            }}
          </p>
        </section>

        <MeteorShowerSection today=now_t />

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>
            {move || t("knowledge.track-dx-expeditions-and")}
          </h2>
          <div class="grid gap-2 p-4 sm:grid-cols-2">
            {TRACKING_LINKS
              .iter()
              .map(|(href, name, desc)| {
                view! {
                  <a
                    href=*href
                    class="flex flex-col gap-0.5 border px-3 py-2 transition-colors hover:bg-accent"
                  >
                    <span class="text-sm">{move || crate::data::core_text_tracked(name)}</span>
                    <span class="text-xs text-muted-foreground">{move || crate::data::core_text_tracked(desc)}</span>
                  </a>
                }
              })
              .collect_view()}
          </div>
        </section>
      </PageContainer>
    </div>
  }
}
