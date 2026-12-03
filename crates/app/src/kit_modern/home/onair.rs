//! 今日开台：每日挑战 / 错题复习 / 推进关卡三条「频道」。
//!
//! 设计稿把这一块画成一张带标题栏的面板（`今日开台 / 三件事`），三行是面板里的
//! 紧凑清单：状态灯 + 任务 + 右侧短注 + 箭头（行本身见 [`OnAirRow`]）。
//! 数据与像素首页 `quest_board` 同源（本地存档，进页面读一次）。

use ham_web_core::daily_challenge::{CHALLENGE_COUNT, DailyResults};
use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::{t, tf, tp};
use crate::kit_modern::LedKind;
use crate::study;
use crate::util::{local_today, now_ms, storage};

use super::onair_row::OnAirRow;

#[component]
pub(super) fn OnAir() -> impl IntoView {
  let today = local_today();
  let results = storage::get_json::<DailyResults>("daily-challenge").unwrap_or_default();
  let daily_done = results.days.contains_key(&today);
  let due = study::load_book().due_count(now_ms());
  let review_done = due == 0;

  let stars = crate::rpg::load_stars().total();

  // 灯色就是状态：已完成 = 蓝（RX），待办 = 橙（TX），随时可做 = 紫（INFO）。
  // 文案一律在 `move ||` 里现算：切语言时这几行要跟着变。
  let state_of = move |done: bool| {
    if done {
      t("rpg.done-tag")
    } else {
      t("home.onair-state-todo")
    }
  };
  let kind_of = |done: bool| if done { LedKind::Rx } else { LedKind::Tx };

  view! {
    <SectionCard
      title=Signal::derive(move || t("home.onair-panel"))
      meta=ViewFn::from(move || t("home.onair-checklist"))
    >
      <ol class="md-onair">
        <OnAirRow
          href="/daily-challenge"
          kind=kind_of(daily_done)
          state=Signal::derive(move || state_of(daily_done))
          title=Signal::derive(move || t("learning.daily-challenge"))
          meta=Signal::derive(move || {
            tp("common.questions", CHALLENGE_COUNT, &[&CHALLENGE_COUNT.to_string()])
          })
        />
        <OnAirRow
          href="/battle?mode=revenge"
          kind=kind_of(review_done)
          state=Signal::derive(move || state_of(review_done))
          title=Signal::derive(move || t("rpg.revenge-all"))
          meta=Signal::derive(move || tf("radio.entry-count", &[&due.to_string()]))
        />
        <OnAirRow
          href="/map"
          kind=LedKind::Info
          state=Signal::derive(move || t("home.onair-state-open"))
          title=Signal::derive(move || t("rpg.quest-stage"))
          meta=Signal::derive(move || tf("home.stars-count", &[&stars.to_string()]))
        />
      </ol>
    </SectionCard>
  }
}
