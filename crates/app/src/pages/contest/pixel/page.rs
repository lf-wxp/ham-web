//! 像素风通联竞赛页：旧版「页头 + 四张卡片：下一个竞赛 / 未来赛事倒计时 / 全年竞赛日历 / 参赛要点」。

use ham_web_core::contest_almanac::{CONTEST_TIPS, CONTESTS, months_until};
use leptos::prelude::*;

use super::countdown_section::CountdownSection;
use crate::components::common::{PageContainer, PageHeader};
use crate::i18n::{t, tf, tp};

#[component]
pub(crate) fn PixelContestPage() -> impl IntoView {
  // 当前月份（1–12），用于计算下一个竞赛。
  let current = js_sys::Date::new_0().get_month() + 1;

  let mut scheduled: Vec<(u32, u32, usize)> = CONTESTS
    .iter()
    .enumerate()
    .map(|(index, c)| {
      let (wait, month) = months_until(c.start, current);
      (wait, month, index)
    })
    .collect();
  scheduled.sort_by_key(|&(w, m, _)| (w, m));

  let next = scheduled
    .first()
    .map(|&(w, m, index)| (w, m, CONTESTS[index].name));

  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.contesting")
        subtitle="CQ WW · WPX · IARU · ARRL".to_string()
      />

      <PageContainer>
        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("contest.next-contest")}</h2>
          <div class="p-4">
            {match next {
              Some((0, m, name)) => view! {
                <div class="border bg-primary/10 px-4 py-3">
                  <div class="text-sm">{move || tf("contest.this-month-with-name", &[&(crate::data::core_text_tracked(name)).to_string(), &m.to_string()])}</div>
                  <div class="mt-1 text-xs text-muted-foreground">{move || t("contest.get-ready-and-remember")}</div>
                </div>
              }
              .into_any(),
              Some((w, m, name)) => view! {
                <div class="border bg-primary/10 px-4 py-3">
                  <div class="text-sm">{move || tf("contest.next", &[&(crate::data::core_text_tracked(name)).to_string(), &m.to_string()])}</div>
                  <div class="mt-1 text-xs text-muted-foreground">
                    {move || tp("contest.held-in-about-months", w, &[&w.to_string()])}
                  </div>
                </div>
              }
              .into_any(),
              None => view! { <div></div> }.into_any(),
            }}
          </div>
        </section>

        <CountdownSection />

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("contest.full-year-contest-calendar")}</h2>
          <div class="divide-y">
            {scheduled
              .iter()
              .map(|&(wait, _month, index)| {
                let c = &CONTESTS[index];
                view! {
                  <div class="grid gap-1 px-4 py-3 sm:grid-cols-[10rem_11rem_6rem_1fr]">
                    <div>{move || crate::data::core_text_tracked(c.name)}</div>
                    <div class="text-xs text-muted-foreground">{move || crate::data::core_text_tracked(c.months)}</div>
                    <div class=if wait == 0 { "text-xs text-primary" } else { "text-xs text-muted-foreground" }>
                      {move || {
                        if wait == 0 {
                          t("contest.this-month")
                        } else {
                          tp("contest.in-about-months", wait, &[&wait.to_string()])
                        }
                      }}
                    </div>
                    <div class="text-sm text-muted-foreground">{move || crate::data::core_text_tracked(c.desc)}</div>
                  </div>
                }
              })
              .collect_view()}
          </div>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("contest.contest-tips-heading")}</h2>
          <ul class="space-y-2 p-4">
            {CONTEST_TIPS
              .iter()
              .map(|tip| {
                view! {
                  <li class="flex gap-2 text-sm text-muted-foreground">
                    <span class="mt-0.5 shrink-0 text-primary">"•"</span>
                    <span>{move || crate::data::core_text_tracked(tip)}</span>
                  </li>
                }
              })
              .collect_view()}
          </ul>
        </section>
      </PageContainer>
    </div>
  }
}
