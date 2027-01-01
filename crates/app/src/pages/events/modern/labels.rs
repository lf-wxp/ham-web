//! 页面文案与派生读数：把 core 的年度活动、月度轨道、季度分组、流星窗口与 ZHR 缩放
//! 接到三语词条。
//!
//! 计数由源表长度与 [`ham_web_core::events::schedule`] / [`meteor_showers::timetable`] 派生；
//! 日期换算、排序、轨道与窗口端点都由 core 纯函数给出，页面只读本机 UTC 日期。

use ham_web_core::events::{
  EVENT_RAIL_SHORTS, HAM_EVENTS, RailMonth, ScheduledEvent, active_month_count, kind_counts,
  month_abbr, month_offset, rail_months, schedule, source_count,
};
use ham_web_core::meteor_showers::{
  TimetableEntry, WINDOW_DAYS, passed_peak, timetable, upcoming_in_window, window_end,
};

use crate::data::core_text_tracked;
use crate::i18n::{t, tf, tp};
use crate::pages::events::TRACKING_LINKS;

/// 两位补零（月份、日期章、序号）。
pub(super) fn pad2(n: u32) -> String {
  format!("{n:02}")
}

/// 月份缩写（`JAN`–`DEC`）。
pub(super) fn month_abbr_text(month: u32) -> &'static str {
  month_abbr(month)
}

/// `YYYY-MM`（闸门脚注与轨道读数的等宽小标）。
pub(super) fn iso_ym((year, month): (i32, u32)) -> String {
  format!("{year}-{month:02}")
}

/// `YYYY-MM-DD`（流星窗口两端）。
pub(super) fn iso_date((year, month, day): (i32, u32, u32)) -> String {
  format!("{year}-{month:02}-{day:02}")
}

/// 持续时间：1 天写「1 天」，多天按天数复数化。
pub(super) fn duration_text(days: u32) -> String {
  if days <= 1 {
    t("knowledge.1-day")
  } else {
    tp("common.days", days, &[&days.to_string()])
  }
}

/// 页头计数 1：`10 场活动`。
pub(super) fn event_count_text() -> String {
  let count = HAM_EVENTS.len();
  tp("knowledge.ev-count-events", count, &[&count.to_string()])
}

/// 页头计数 2：`2 类活动`。
pub(super) fn kind_count_text() -> String {
  let count = kind_counts().len();
  tp("knowledge.ev-count-kinds", count, &[&count.to_string()])
}

/// 页头计数 3：`7 个月有活动`。
pub(super) fn month_count_text(today: (i32, u32, u32)) -> String {
  let count = active_month_count(today, &schedule(today));
  tp("knowledge.ev-count-months", count, &[&count.to_string()])
}

/// 页头计数 4：`7 场流星雨`。
pub(super) fn meteor_count_text(today: (i32, u32, u32)) -> String {
  let count = timetable(today, WINDOW_DAYS).len();
  tp("knowledge.ms-shower-count", count, &[&count.to_string()])
}

/// 页头计数 5：`6 个延伸入口`。
pub(super) fn follow_count_text() -> String {
  let count = TRACKING_LINKS.len();
  tp("knowledge.ev-count-follow", count, &[&count.to_string()])
}

/// 页头范围说明：窗口天数由 `WINDOW_DAYS` 派生。
pub(super) fn scope_text() -> String {
  tf("knowledge.ev-scope", &[&WINDOW_DAYS.to_string()])
}

/// 活动名称（经知识库词典）。
pub(super) fn event_name(index: usize) -> String {
  core_text_tracked(HAM_EVENTS[index].name)
}

/// 活动类别（经知识库词典）。
pub(super) fn event_kind(index: usize) -> String {
  core_text_tracked(HAM_EVENTS[index].kind)
}

/// 活动地点（经知识库词典）。
pub(super) fn event_location(index: usize) -> String {
  core_text_tracked(HAM_EVENTS[index].location)
}

/// 活动简介（经知识库词典）。
pub(super) fn event_desc(index: usize) -> String {
  core_text_tracked(HAM_EVENTS[index].desc)
}

/// 下一场（排序第一条）；十场活动恒非空，兜底取第一条。
pub(super) fn next_event(today: (i32, u32, u32)) -> ScheduledEvent {
  schedule(today).first().copied().unwrap_or(ScheduledEvent {
    index: 0,
    next: (today.0, HAM_EVENTS[0].month, HAM_EVENTS[0].day),
    days: 0,
    quarter: 1,
  })
}

/// 闸门年月：`2027 年 1 月`。
pub(super) fn gate_year_month_text((year, month): (i32, u32)) -> String {
  tf(
    "knowledge.ev-year-month",
    &[&year.to_string(), &month.to_string()],
  )
}

/// 闸门读数：`D-44`（复用竞赛页的 D-N 词条）。
pub(super) fn dday_text(days: i64) -> String {
  tf("knowledge.ct-gate-d-minus", &[&days.to_string()])
}

/// 闸门脚注：场次数取 `HAM_EVENTS` 长度，不写死「十场」。
pub(super) fn gate_note_text() -> String {
  tf("knowledge.ev-gate-note", &[&HAM_EVENTS.len().to_string()])
}

/// 闸门的读屏名：写全日期、活动名与天数（当天写「就是今天」）。
pub(super) fn gate_aria_text(entry: &ScheduledEvent) -> String {
  let name = event_name(entry.index);
  let year = entry.next.0.to_string();
  let month = entry.next.1.to_string();
  let day = entry.next.2.to_string();
  if entry.days == 0 {
    tf(
      "knowledge.ev-gate-aria-today",
      &[&year, &month, &day, &name],
    )
  } else {
    tf(
      "knowledge.ev-gate-aria",
      &[&year, &month, &day, &name, &entry.days.to_string()],
    )
  }
}

/// 闸门脚注左段：`2026-12 → 2027-01`。
pub(super) fn gate_range_text(today: (i32, u32, u32), next: (i32, u32, u32)) -> String {
  format!(
    "{} → {}",
    iso_ym((today.0, today.1)),
    iso_ym((next.0, next.1))
  )
}

/// 闸门月轨里下一场所在的格位（0–11）；窗口外返回 `None`。
pub(super) fn gate_next_tick(today: (i32, u32, u32), next: (i32, u32, u32)) -> Option<usize> {
  month_offset(today, next.0, next.1)
}

/// 01 面板口径：`未来 12 个月 · 7 个月有活动 · 5 个空月`。
pub(super) fn rail_meta_text(today: (i32, u32, u32)) -> String {
  let months = active_month_count(today, &schedule(today));
  let blank = 12usize.saturating_sub(months);
  tf(
    "log.labels-qsos-pages",
    &[
      &t("knowledge.ev-rail-window"),
      &tp("knowledge.ev-count-months", months, &[&months.to_string()]),
      &tp(
        "knowledge.ev-count-blank-months",
        blank,
        &[&blank.to_string()],
      ),
    ],
  )
}

/// 轨道顶部读数：`现在 2026-12-12 · 下一场 2027-01-25`。
pub(super) fn rail_now_text(today: (i32, u32, u32), next: (i32, u32, u32)) -> String {
  tf(
    "knowledge.ev-rail-now",
    &[&iso_date(today), &iso_date(next)],
  )
}

/// 未来 12 个月轨道（从 `today` 所在月起，空月保留）。
pub(super) fn rail_months_for(today: (i32, u32, u32)) -> Vec<RailMonth> {
  rail_months(today, &schedule(today))
}

/// 一格月份的读屏名：`2027 年 1 月：冬季野外设台日；现在`。
pub(super) fn month_aria_text(month: &RailMonth, is_now: bool) -> String {
  let names = if month.items.is_empty() {
    t("knowledge.ev-month-no-events")
  } else {
    month
      .items
      .iter()
      .map(|&index| event_name(index))
      .collect::<Vec<_>>()
      .join(&t("knowledge.qcode-alias-sep"))
  };
  let base = tf(
    "knowledge.ev-month-aria",
    &[&month.year.to_string(), &month.month.to_string(), &names],
  );
  if is_now {
    format!("{base}{}", t("knowledge.ev-month-now-suffix"))
  } else {
    base
  }
}

/// 活动短名在 core 里的中文 → 三语词条键（顺序同 [`EVENT_RAIL_SHORTS`]）。
pub(super) const SHORT_ENTRIES: [(&str, &str); 10] = [
  ("冬季", "knowledge.ev-short-winter"),
  ("POTA", "knowledge.ev-short-pota"),
  ("Dayton", "knowledge.ev-short-dayton"),
  ("舰船", "knowledge.ev-short-ships"),
  ("HAM", "knowledge.ev-short-ham"),
  ("Field", "knowledge.ev-short-field"),
  ("IOTA", "knowledge.ev-short-iota"),
  ("灯塔", "knowledge.ev-short-lighthouse"),
  ("东京", "common.tokyo"),
  ("JOTA", "knowledge.ev-short-jota"),
];

/// 轨道短名的三语文本；未登记回落到 core 原词。
pub(super) fn short_name_text(index: usize) -> String {
  let Some(&short) = EVENT_RAIL_SHORTS.get(index) else {
    return String::new();
  };
  match SHORT_ENTRIES.iter().find(|(core, _)| *core == short) {
    Some(&(_, key)) => t(key),
    None => short.to_owned(),
  }
}

/// 02 面板口径：`10 场 · 官网 3 · 加入提醒 10`。
pub(super) fn ledger_meta_text() -> String {
  let events = HAM_EVENTS.len();
  let sources = source_count();
  tf(
    "log.labels-qsos-pages",
    &[
      &tp("knowledge.ev-event-count", events, &[&events.to_string()]),
      &tp(
        "knowledge.ev-source-count",
        sources,
        &[&sources.to_string()],
      ),
      &tp("knowledge.ev-remind-count", events, &[&events.to_string()]),
    ],
  )
}

/// 季度头左段：该季涉及年份（去重升序，`2027` 或 `2027 / 2028`）。
pub(super) fn quarter_years_text(items: &[ScheduledEvent]) -> String {
  let mut years: Vec<i32> = items.iter().map(|item| item.next.0).collect();
  years.sort_unstable();
  years.dedup();
  years
    .iter()
    .map(i32::to_string)
    .collect::<Vec<_>>()
    .join(" / ")
}

/// 季度头中段：`2027 · 1–3 月`。
pub(super) fn quarter_range_text(years: &str, quarter: u8) -> String {
  let from = (quarter.saturating_sub(1) * 3 + 1).to_string();
  let to = (u16::from(quarter) * 3).to_string();
  tf("knowledge.ev-quarter-range", &[years, &from, &to])
}

/// 条目数：`共 3 场`（季度头与月度格共用）。
pub(super) fn unit_count_text(count: usize) -> String {
  tp("knowledge.ev-event-count", count, &[&count.to_string()])
}

/// 日期章的可读整句：`2027 年 1 月 25 日`。
pub(super) fn full_date_text((year, month, day): (i32, u32, u32)) -> String {
  tf(
    "common.entry",
    &[&year.to_string(), &month.to_string(), &day.to_string()],
  )
}

/// 加入提醒按钮的读屏名：`加入提醒：冬季野外设台日`。
pub(super) fn remind_aria_text(name: &str) -> String {
  tf("knowledge.ev-remind-aria", &[name])
}

/// 官网链接的读屏名：`官网：Dayton Hamvention（在新窗口打开）`。
pub(super) fn website_aria_text(name: &str) -> String {
  tf("knowledge.ev-website-aria", &[name])
}

/// 03 面板口径：`7 场流星雨 · 30 天窗口 · 数据：IMO Meteor Shower Calendar 2026`。
pub(super) fn meteor_meta_text(today: (i32, u32, u32)) -> String {
  let count = timetable(today, WINDOW_DAYS).len();
  tf(
    "log.labels-qsos-pages",
    &[
      &tp("knowledge.ms-shower-count", count, &[&count.to_string()]),
      &tf("knowledge.ev-window", &[&WINDOW_DAYS.to_string()]),
      &t("knowledge.imo-source"),
    ],
  )
}

/// 03 面板导语：按 `WINDOW_DAYS` 派生。
pub(super) fn meteor_intro_text() -> String {
  tf("knowledge.ev-meteor-intro", &[&WINDOW_DAYS.to_string()])
}

/// 夜窗左上读数：`窗口 · 30 天`。
pub(super) fn sky_window_text() -> String {
  tf("knowledge.ev-sky-window", &[&WINDOW_DAYS.to_string()])
}

/// 夜窗右上日期范围：`2026-12-12 → 2027-01-11`。
pub(super) fn sky_range_text(today: (i32, u32, u32)) -> String {
  format!(
    "{} → {}",
    iso_date(today),
    iso_date(window_end(today, WINDOW_DAYS))
  )
}

/// 峰值针在 30 天标尺上的位置：`left: 6.67%`（按天数线性落位）。
pub(super) fn sky_marker_style(entry: &TimetableEntry) -> String {
  let pct = (entry.days as f64 / WINDOW_DAYS as f64 * 100.0).clamp(0.0, 100.0);
  format!("left:{pct:.2}%")
}

/// 夜窗末端读数：`+30`。
pub(super) fn sky_end_text() -> String {
  format!("+{WINDOW_DAYS}")
}

/// 标尺上要画的「即将到峰值」场次（峰值未过且在 `WINDOW_DAYS` 天内；按 `timetable` 的 `(days, code)` 顺序）。
pub(super) fn upcoming_entries(rows: &[TimetableEntry]) -> Vec<TimetableEntry> {
  upcoming_in_window(rows, WINDOW_DAYS)
}

/// 峰值已过但仍在活动期的场次。
pub(super) fn passed_entries(rows: &[TimetableEntry]) -> Vec<TimetableEntry> {
  passed_peak(rows)
}

/// 峰值日期：`12/14`。
pub(super) fn peak_md(entry: &TimetableEntry) -> String {
  let (month, day) = entry.shower.peak;
  tf(
    "knowledge.month-day",
    &[&month.to_string(), &day.to_string()],
  )
}

/// 峰值单元格的读屏句：`峰值 12/14（2 天后）` / `峰值今天（12/14）` / `峰值已过（12/7）`。
pub(super) fn peak_aria_text(entry: &TimetableEntry) -> String {
  let date = peak_md(entry);
  if entry.days == 0 {
    tf("knowledge.peak-today", &[&date])
  } else if entry.peak_passed {
    tf("knowledge.peak-passed", &[&date])
  } else {
    tf("knowledge.peak-in-days", &[&date, &entry.days.to_string()])
  }
}

/// 峰值单元格的第二行：`2 天后` / `峰值今天` / `峰值已过`。
pub(super) fn peak_sub_text(entry: &TimetableEntry) -> String {
  if entry.days == 0 {
    t("knowledge.ev-peak-today")
  } else if entry.peak_passed {
    t("knowledge.ev-peak-passed")
  } else {
    tf("exam.in-days", &[&entry.days.to_string()])
  }
}

/// ZHR 数值（等宽列与 `zhr_value_text` 共用同一份取整格式）。
pub(super) fn zhr_number_text(value: f64) -> String {
  format!("{value:.0}")
}

/// ZHR 数值文本：`ZHR 150` 或 `ZHR 可变`。
pub(super) fn zhr_value_text(zhr: Option<f64>) -> String {
  match zhr {
    Some(value) => tf("knowledge.zhr-value", &[&zhr_number_text(value)]),
    None => t("knowledge.zhr-variable"),
  }
}

/// ZHR 条宽度：按本窗最大值线性缩放（`0.00%`–`100.00%`）。
pub(super) fn zhr_bar_width(zhr: Option<f64>, max: f64) -> String {
  match zhr {
    Some(value) if max > 0.0 => {
      format!("{:.2}%", (value / max * 100.0).clamp(0.0, 100.0))
    }
    _ => "0%".to_owned(),
  }
}

/// ZHR 列头：`ZHR · 满格 150`。
pub(super) fn zhr_col_text(max: f64) -> String {
  tf("knowledge.ev-col-zhr", &[&format!("{max:.0}")])
}

/// 03 面板窗口 / ZHR 条口径脚注。
pub(super) fn meteor_foot_window_text(max: f64) -> String {
  tf(
    "knowledge.ev-meteor-foot-window",
    &[&WINDOW_DAYS.to_string(), &format!("{max:.0}")],
  )
}

/// 去掉连字符与空格、忽略大小写的比较串（判断译名是否与 IMO 英文名相同）。
pub(super) fn squash(name: &str) -> String {
  name
    .chars()
    .filter(|c| !matches!(c, '-' | ' '))
    .flat_map(char::to_lowercase)
    .collect()
}

/// 是否显示 IMO 英文名：译名与英文名写法相同（忽略连字符 / 空格 / 大小写）时不重复显示。
pub(super) fn show_en_name(entry: &TimetableEntry) -> bool {
  squash(&shower_name(entry)) != squash(entry.shower.name_en)
}

/// 流星雨的译名（经知识库词典）。
pub(super) fn shower_name(entry: &TimetableEntry) -> String {
  core_text_tracked(entry.shower.name)
}

/// 04 面板口径：`6 个入口`。
pub(super) fn follow_meta_text() -> String {
  let count = TRACKING_LINKS.len();
  tp(
    "learning.exam-schedule-count-next",
    count,
    &[&count.to_string()],
  )
}

/// 04 导语：出口数取 `TRACKING_LINKS` 长度，不写死「六个」。
pub(super) fn follow_intro_text() -> String {
  tf(
    "knowledge.ev-follow-intro",
    &[&TRACKING_LINKS.len().to_string()],
  )
}

/// 追踪入口名称（经知识库词典）。
pub(super) fn follow_name(index: usize) -> String {
  core_text_tracked(TRACKING_LINKS[index].1)
}

/// 追踪入口说明（经知识库词典）。
pub(super) fn follow_desc(index: usize) -> String {
  core_text_tracked(TRACKING_LINKS[index].2)
}

/// 追踪入口的读屏名：`打开竞赛日历`。
pub(super) fn follow_aria_text(name: &str) -> String {
  tf("knowledge.ev-follow-aria", &[name])
}
