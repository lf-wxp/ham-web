//! 页面文案与派生读数：把 core 的计数、月份名、倒计时与季度分组接到三语词条。
//!
//! 计数由源表长度与 `start` 并集派生（`CONTESTS` / `UPCOMING` / `CONTEST_TIPS`）；日期与倒计时
//! 走 `ham_web_core::contest_almanac` 的纯函数，页面只读本机月份与 UTC 时钟。

use ham_web_core::contest_almanac::{
  CONTEST_TIPS, CONTESTS, Countdown, UPCOMING, UpcomingContest, blank_months, event_months,
  start_month_count, utc_hhmm,
};

use crate::i18n::{t, tf, tp};

/// 12 个月份名称的词条键（顺序 1–12；7 / 9 / 12 月复用既有 `contest.*` 词条）。
pub(super) const MONTH_NAME_KEYS: [&str; 12] = [
  "knowledge.ct-month-1",
  "knowledge.ct-month-2",
  "knowledge.ct-month-3",
  "knowledge.ct-month-4",
  "knowledge.ct-month-5",
  "knowledge.ct-month-6",
  "contest.july",
  "knowledge.ct-month-8",
  "contest.september",
  "knowledge.ct-month-10",
  "knowledge.ct-month-11",
  "contest.december",
];

/// 月度格名称的词条键；越界回落到 1 月。
pub(super) fn month_name_key(month: u32) -> &'static str {
  let index = month.clamp(1, 12) as usize - 1;
  MONTH_NAME_KEYS
    .get(index)
    .copied()
    .unwrap_or(MONTH_NAME_KEYS[0])
}

/// 两位补零（序号、月份、倒计时读数）。
pub(super) fn pad2(n: u32) -> String {
  format!("{n:02}")
}

/// 页头范围说明：站数由 `CONTESTS` 长度派生。
pub(super) fn scope_text() -> String {
  let count = CONTESTS.len();
  tf("knowledge.ct-scope", &[&count.to_string()])
}

/// 赛历结构牌四个标签的词条键（顺序：站竞赛 / 开赛日 / 有赛月份 / 要点）。
pub(super) const STRUCT_LABEL_KEYS: [&str; 4] = [
  "knowledge.ct-struct-contests",
  "knowledge.ct-struct-starts",
  "knowledge.ct-struct-months",
  "knowledge.bn-readout-tips",
];

/// 赛历结构的四个计数：7 站 / 10 个开赛日 / 8 个有赛月份 / 5 条要点。
pub(super) fn structure_numbers() -> [String; 4] {
  [
    CONTESTS.len().to_string(),
    UPCOMING.len().to_string(),
    event_months().to_string(),
    CONTEST_TIPS.len().to_string(),
  ]
}

/// 赛历结构牌的无障碍名。
pub(super) fn struct_aria_text() -> String {
  let numbers = structure_numbers();
  tf(
    "knowledge.ct-struct-aria",
    &[&numbers[0], &numbers[1], &numbers[2], &numbers[3]],
  )
}

/// 面板头的 UTC 时钟读数：`HH:MM`。
pub(super) fn clock_text(now_ms: i64) -> String {
  utc_hhmm(now_ms)
}

/// 下一个竞赛标签：`下一届 2 月`。
pub(super) fn next_edition_text(month: u32) -> String {
  tf("knowledge.ct-tag-next-edition", &[&month.to_string()])
}

/// 下一站名次标签：`第 01 / 07 站`。
pub(super) fn order_text(order: u32, total: u32) -> String {
  tf("knowledge.ct-tag-order", &[&pad2(order), &pad2(total)])
}

/// 下一站文案：本月态 `本月：CQ WW（12 月）` / 未来态 `下一场：ARRL DX（2 月）`。
pub(super) fn next_copy_text(wait: u32, month: u32, name: &'static str) -> String {
  let name = crate::data::core_text_tracked(name);
  let month = month.to_string();
  if wait == 0 {
    tf("contest.this-month-with-name", &[&name, &month])
  } else {
    tf("contest.next", &[&name, &month])
  }
}

/// 下一站等待文案：本月态与未来态（按月）。
pub(super) fn next_wait_text(wait: u32) -> String {
  if wait == 0 {
    t("contest.get-ready-and-remember")
  } else {
    tp("contest.held-in-about-months", wait, &[&wait.to_string()])
  }
}

/// 最近开赛日卡片的日期与说明：`2 月 14 日 · RTTY 模式，交换序号`。
pub(super) fn gate_date_text(month: u32, day: u32, desc: &'static str) -> String {
  let desc = crate::data::core_text_tracked(desc);
  tf(
    "contest.entry",
    &[&month.to_string(), &day.to_string(), &desc],
  )
}

/// 最近开赛日卡片右上角的读数：`D-39` 或 `PAST`。
pub(super) fn gate_day_tag(cd: Countdown) -> String {
  if cd.past {
    t("knowledge.ct-gate-past-tag")
  } else {
    tf("knowledge.ct-gate-d-minus", &[&cd.days.to_string()])
  }
}

/// 最近开赛日读数的读屏句（`距离 2 月 14 日的 CQ WPX RTTY 还有 39 天 16 小时` / `… 已开赛`）。
pub(super) fn gate_aria_text(cd: Countdown) -> String {
  let entry = &UPCOMING[0];
  let name = crate::data::core_text_tracked(entry.name);
  if cd.past {
    tf(
      "knowledge.ct-gate-aria-past",
      &[&entry.month.to_string(), &entry.day.to_string(), &name],
    )
  } else {
    tf(
      "knowledge.ct-gate-aria-future",
      &[
        &entry.month.to_string(),
        &entry.day.to_string(),
        &name,
        &cd.days.to_string(),
        &cd.hours.to_string(),
      ],
    )
  }
}

/// 02 面板口径：`12 个月 · 8 个月有赛事 · 10 个开赛月`。
pub(super) fn rail_meta_text() -> String {
  let months = MONTH_NAME_KEYS.len().to_string();
  let events = event_months().to_string();
  let starts = start_month_count().to_string();
  tf("knowledge.ct-rail-meta", &[&months, &events, &starts])
}

/// 赛季轨道的无障碍名。
pub(super) fn rail_aria_text() -> String {
  t("knowledge.ct-rail-aria")
}

/// 月份格的无障碍名：月份 + 本月 / 下一场标记 + 该月开赛站全名。
pub(super) fn month_aria_text(month: u32, current: u32, next_month: u32) -> String {
  let mut flags = String::new();
  if month == current {
    flags.push_str(&t("knowledge.ct-month-current-suffix"));
  }
  if month == next_month {
    flags.push_str(&t("knowledge.ct-month-next-suffix"));
  }
  let names: Vec<String> = CONTESTS
    .iter()
    .filter(|c| c.start.contains(&month))
    .map(|c| crate::data::core_text_tracked(c.name))
    .collect();
  let items = if names.is_empty() {
    t("knowledge.ct-month-no-events")
  } else {
    names.join(&t("knowledge.qcode-alias-sep"))
  };
  tf(
    "knowledge.ct-month-aria",
    &[&month.to_string(), &flags, &items],
  )
}

/// 赛季轨道图例注：`短名只作月份标签，全名见 04；N 个月没有开赛，保留空档。`
pub(super) fn rail_legend_note_text() -> String {
  let blank = blank_months();
  tf("knowledge.ct-rail-legend-note", &[&blank.to_string()])
}

/// 03 面板口径：`10 个开赛日 · 每分钟刷新`。
pub(super) fn list_meta_text() -> String {
  let count = UPCOMING.len();
  tf("knowledge.ct-list-meta", &[&count.to_string()])
}

/// 发令表一行的读屏句：`距离 CQ WPX RTTY 还有 39 天 16 小时` / `CQ WPX RTTY 已开赛`。
pub(super) fn row_read_aria(entry: &UpcomingContest, cd: Countdown) -> String {
  let name = crate::data::core_text_tracked(entry.name);
  if cd.past {
    tf("knowledge.ct-row-aria-past", &[&name])
  } else {
    tf(
      "knowledge.ct-row-aria-future",
      &[&name, &cd.days.to_string(), &cd.hours.to_string()],
    )
  }
}

/// 04 面板口径：`7 站 · 按下一届所在季度`。
pub(super) fn roster_meta_text() -> String {
  let count = CONTESTS.len();
  tf("knowledge.ct-roster-meta", &[&count.to_string()])
}

/// 季度列的月份范围：`1–3 月`。
pub(super) fn quarter_months_text(quarter: usize) -> String {
  let from = quarter * 3 + 1;
  let to = quarter * 3 + 3;
  tf(
    "knowledge.ct-quarter-months",
    &[&from.to_string(), &to.to_string()],
  )
}

/// 季度列的站数：`N 站`。
pub(super) fn quarter_count_text(count: usize) -> String {
  tp("knowledge.ct-quarter-count", count, &[&count.to_string()])
}

/// 竞赛卡顶部与底部的月份：`2 月`（不补零，英 / 西语同为 `Month 2`）。
pub(super) fn card_month_text(month: u32) -> String {
  tf("knowledge.ct-card-month", &[&month.to_string()])
}

/// 竞赛卡底部的开赛月列表：`2 月 / 3 月`。
pub(super) fn card_start_months_text(start: &[u32]) -> String {
  start
    .iter()
    .map(|&month| card_month_text(month))
    .collect::<Vec<_>>()
    .join(" / ")
}

/// 05 面板口径：`5 条`（复用公式页的通用「{} 条」词条）。
pub(super) fn notes_meta_text() -> String {
  let count = CONTEST_TIPS.len();
  tp("exam.formula-item-count", count, &[&count.to_string()])
}
