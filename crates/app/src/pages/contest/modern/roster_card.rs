//! 04 全年竞赛的一张竞赛卡：序号 / 下一届月份 / 等待、名称、月份原文、说明与 12 格开赛条。
//!
//! 12 格条只标 `start` 月份：橙色格 = 全站下一站的开赛月，蓝色格 = 该站其余开赛月，
//! 不表示持续时间（`aria-hidden`）；信息由底部开赛月文本承担。

use ham_web_core::contest_almanac::{CONTESTS, ScheduledContest};
use leptos::prelude::*;

use super::labels::{card_month_text, card_start_months_text, pad2};
use crate::i18n::{t, tp};

#[component]
pub(super) fn CtRosterCard(
  /// 稳定排序后的站序（1–7）。
  order: u32,
  /// 这一站在全年赛程里的位置。
  item: ScheduledContest,
  /// 是否为全局下一站（排序第一）。
  is_next: bool,
) -> impl IntoView {
  let contest = &CONTESTS[item.index];
  let bars = (1..=12u32)
    .map(|month| {
      let on = contest.start.contains(&month);
      let next_on = is_next && on && month == item.month;
      view! {
        <i
          data-on=if on { "1" } else { "0" }
          data-next=if next_on { "1" } else { "0" }
        ></i>
      }
    })
    .collect_view();

  view! {
    <article class="md-ct-card" data-next=if is_next { "1" } else { "0" }>
      <div class="md-ct-card-head">
        <span class="md-ct-card-no md-mono">{pad2(order)}</span>
        <span class="md-ct-card-month md-mono">{move || card_month_text(item.month)}</span>
        <span class="md-ct-card-wait">
          {move || {
            if item.wait == 0 {
              t("contest.this-month")
            } else {
              tp("contest.in-about-months", item.wait, &[&item.wait.to_string()])
            }
          }}
        </span>
      </div>
      <h3 class="md-ct-card-name">{move || crate::data::core_text_tracked(contest.name)}</h3>
      <p class="md-ct-card-months">{move || crate::data::core_text_tracked(contest.months)}</p>
      <p class="md-ct-card-desc">{move || crate::data::core_text_tracked(contest.desc)}</p>
      <div class="md-ct-card-foot">
        <span class="md-ct-card-starts" aria-hidden="true">
          {bars}
        </span>
        <span class="md-ct-card-start-months">{move || card_start_months_text(contest.start)}</span>
        {is_next
          .then(|| {
            view! {
              <span class="md-ct-card-flag">{move || t("knowledge.ct-next-flag")}</span>
            }
          })}
      </div>
    </article>
  }
}
