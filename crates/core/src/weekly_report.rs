//! 学习周报（`/weekly`）的读数派生：近 7 天滚动窗口、近 14 天趋势与连续打卡。
//!
//! 只做算术，不读存储、不依赖浏览器：页面把 [`DailyLog`] 交给 [`WeeklyReport::build`]，
//! 两套皮肤共用同一份结果。口径（见 `docs/design/modern/s9-weekly-page-redesign.md` §4.10）：
//!
//! - `week` 是**最近 7 天（含今天）的滚动窗口**，不是自然周；
//! - 趋势固定 14 天（含今天），缺日补零；
//! - 新题按首次作答判定，复习 = 总作答 − 新题；异常存储下用饱和减法，不出现负数；
//! - 连续打卡从今天往回数，受 [`KEEP_DAYS`](crate::study_plan::KEEP_DAYS) 保留期限制，
//!   不再被旧页面的 14 天窗口截断。

use crate::study_plan::DailyLog;

/// 趋势图覆盖的天数（含今天）。
///
/// 界面词条里的「近 14 天」「14 天日均」是写死在译文里的数字：改这里要同步
/// `data/i18n/*/learning.json` 的 `learning.weekly-*` 与 `answering-trend-over-the`。
pub const TREND_DAYS: usize = 14;
/// 读数带的滚动窗口天数（含今天）。译文里的「近 7 天」同上，要一起改。
pub const WEEK_DAYS: usize = 7;

/// 趋势图上的一天。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ReportDay {
  /// 本地日期 `YYYY-MM-DD`。
  pub date: String,
  /// 当日作答题数（含重复）。
  pub answered: u32,
  /// 其中第一次作答的题数。
  pub new: u32,
  /// 当日累计作答耗时（毫秒）。
  pub duration_ms: u64,
}

impl ReportDay {
  /// 复习题数：总作答 − 新题（饱和减法，异常存储不画负段）。
  #[must_use]
  pub fn review(&self) -> u32 {
    self.answered.saturating_sub(self.new)
  }

  /// `MM-DD`（工具提示与日期范围用）。
  #[must_use]
  pub fn month_day(&self) -> &str {
    self.date.get(5..).unwrap_or(&self.date)
  }

  /// 柱下的两位日期（`DD`）。
  #[must_use]
  pub fn day_label(&self) -> &str {
    self.date.get(8..).unwrap_or(&self.date)
  }
}

/// 周报的全部派生读数。
#[derive(Debug, Clone, Default, PartialEq)]
pub struct WeeklyReport {
  /// 近 14 天，按日期升序、含今天。
  pub days: Vec<ReportDay>,
  /// 近 7 天作答合计。
  pub week_answered: u32,
  /// 近 7 天新题合计。
  pub week_new: u32,
  /// 近 7 天学习时长（毫秒）。
  pub week_duration_ms: u64,
  /// 连续打卡天数（从今天往回，保留期内全量回溯）。
  pub streak: usize,
  /// 14 天里单日最大作答量；全零时为 0。
  pub max_day: u32,
  /// 14 天日均（含没有作答的日子）。
  pub mean: f64,
  /// 14 天里有作答的天数。
  pub active_days: usize,
  /// 峰值所在的下标（并列取日期较晚的一天）；全零时为 `None`。
  pub peak_index: Option<usize>,
}

impl WeeklyReport {
  /// 从每日记录派生一份周报读数。
  #[must_use]
  pub fn build(daily: &DailyLog, today: &str) -> Self {
    let days: Vec<ReportDay> = daily
      .recent(today, TREND_DAYS)
      .into_iter()
      .map(|(date, t)| ReportDay {
        date,
        answered: t.answered,
        new: t.new,
        duration_ms: t.duration_ms,
      })
      .collect();

    let mut week_answered = 0u32;
    let mut week_new = 0u32;
    let mut week_duration_ms = 0u64;
    for day in days.iter().rev().take(WEEK_DAYS) {
      week_answered = week_answered.saturating_add(day.answered);
      week_new = week_new.saturating_add(day.new);
      week_duration_ms = week_duration_ms.saturating_add(day.duration_ms);
    }

    let max_day = days.iter().map(|d| d.answered).max().unwrap_or(0);
    let total: u64 = days.iter().map(|d| u64::from(d.answered)).sum();
    let mean = if days.is_empty() {
      0.0
    } else {
      total as f64 / days.len() as f64
    };
    let active_days = days.iter().filter(|d| d.answered > 0).count();
    // 并列峰值取日期较晚的一天：把下标一起比较，`max_by_key` 才不会因实现细节漂移。
    let peak_index = days
      .iter()
      .enumerate()
      .max_by_key(|(i, d)| (d.answered, *i))
      .map(|(i, _)| i)
      .filter(|_| max_day > 0);

    Self {
      days,
      week_answered,
      week_new,
      week_duration_ms,
      streak: daily.current_streak(today),
      max_day,
      mean,
      active_days,
      peak_index,
    }
  }

  /// 近 7 天复习题数。
  #[must_use]
  pub fn week_review(&self) -> u32 {
    self.week_answered.saturating_sub(self.week_new)
  }

  /// 新题占比（0–100）；本周没有作答时返回 `None`，界面显示占位符而不是 0%。
  ///
  /// 异常存储里 `new` 可能大于 `answered`（手改或旧版本口径不同），按 100% 封顶 ——
  /// 与 [`week_review`](Self::week_review) 的饱和减法同一套防御。
  #[must_use]
  pub fn new_percent(&self) -> Option<f64> {
    (self.week_answered > 0)
      .then(|| (f64::from(self.week_new) / f64::from(self.week_answered) * 100.0).min(100.0))
  }

  /// 近 7 天起始下标（窗口底色从这一列开始）。
  #[must_use]
  pub fn window_start(&self) -> usize {
    self.days.len().saturating_sub(WEEK_DAYS)
  }

  /// 趋势图有没有数据。
  #[must_use]
  pub fn is_empty(&self) -> bool {
    self.max_day == 0
  }

  /// 峰值那一天。
  #[must_use]
  pub fn peak_day(&self) -> Option<&ReportDay> {
    self.peak_index.and_then(|i| self.days.get(i))
  }
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::study_plan::DayTally;

  fn tally(answered: u32, new: u32) -> DayTally {
    DayTally {
      answered,
      new,
      duration_ms: 0,
    }
  }

  #[test]
  fn trend_has_fourteen_days_ending_today() {
    let mut daily = DailyLog::default();
    daily.days.insert("2026-12-11".to_owned(), tally(3, 1));
    let report = WeeklyReport::build(&daily, "2026-12-11");
    assert_eq!(report.days.len(), TREND_DAYS);
    assert_eq!(report.days.last().unwrap().date, "2026-12-11");
    assert_eq!(report.days.first().unwrap().date, "2026-11-28");
    // 缺日补零，不把窗口截短。
    assert_eq!(report.days[0].answered, 0);
  }

  #[test]
  fn week_sums_only_the_last_seven_days() {
    let mut daily = DailyLog::default();
    // 14 天里每天 1 题；只有最早 3 天（落在 7 天窗口之外）是新题，窗口内全是复习。
    for day in 1..=14 {
      let date = format!("2026-11-{:02}", day + 10);
      daily.days.insert(date, tally(1, u32::from(day <= 3)));
    }
    let report = WeeklyReport::build(&daily, "2026-11-24");
    assert_eq!(report.days.len(), TREND_DAYS);
    assert_eq!(report.week_answered, 7);
    assert_eq!(report.week_new, 0);
    assert_eq!(report.week_review(), 7);
    assert_eq!(report.new_percent(), Some(0.0));
  }

  #[test]
  fn streak_is_not_truncated_at_fourteen_days() {
    let mut daily = DailyLog::default();
    for day in 1..=20 {
      daily.days.insert(format!("2026-10-{day:02}"), tally(2, 1));
    }
    let report = WeeklyReport::build(&daily, "2026-10-20");
    assert_eq!(report.streak, 20);
  }

  #[test]
  fn streak_stops_at_a_gap_or_an_empty_today() {
    let mut daily = DailyLog::default();
    daily.days.insert("2026-10-20".to_owned(), tally(2, 1));
    daily.days.insert("2026-10-19".to_owned(), tally(2, 1));
    daily.days.insert("2026-10-17".to_owned(), tally(2, 1));
    assert_eq!(daily.current_streak("2026-10-20"), 2);
    // 今天没有作答：连续段为 0，不把昨天算成「今天还在连」。
    assert_eq!(daily.current_streak("2026-10-21"), 0);
    assert_eq!(daily.current_streak("not-a-date"), 0);
  }

  #[test]
  fn review_never_goes_negative_on_broken_storage() {
    let mut daily = DailyLog::default();
    daily.days.insert("2026-10-20".to_owned(), tally(2, 5));
    let report = WeeklyReport::build(&daily, "2026-10-20");
    assert_eq!(report.week_answered, 2);
    assert_eq!(report.week_new, 5);
    assert_eq!(report.week_review(), 0);
    assert_eq!(report.days.last().unwrap().review(), 0);
  }

  #[test]
  fn new_percent_is_capped_on_broken_storage() {
    let mut daily = DailyLog::default();
    daily.days.insert("2026-10-20".to_owned(), tally(2, 5));
    let report = WeeklyReport::build(&daily, "2026-10-20");
    assert_eq!(report.new_percent(), Some(100.0));
  }

  #[test]
  fn peak_ties_pick_the_later_day() {
    let mut daily = DailyLog::default();
    daily.days.insert("2026-10-18".to_owned(), tally(9, 1));
    daily.days.insert("2026-10-20".to_owned(), tally(9, 2));
    let report = WeeklyReport::build(&daily, "2026-10-20");
    assert_eq!(report.peak_index, Some(13));
    assert_eq!(report.peak_day().unwrap().date, "2026-10-20");
  }

  #[test]
  fn mean_and_activity_include_zero_days() {
    let mut daily = DailyLog::default();
    daily.days.insert("2026-10-20".to_owned(), tally(14, 2));
    let report = WeeklyReport::build(&daily, "2026-10-20");
    assert_eq!(report.active_days, 1);
    assert!((report.mean - 1.0).abs() < f64::EPSILON);
    assert_eq!(report.max_day, 14);
  }

  #[test]
  fn zero_week_has_no_percentage_and_no_peak() {
    let report = WeeklyReport::build(&DailyLog::default(), "2026-10-20");
    assert!(report.is_empty());
    assert_eq!(report.new_percent(), None);
    assert_eq!(report.peak_index, None);
    assert_eq!(report.mean, 0.0);
    assert_eq!(report.window_start(), TREND_DAYS - WEEK_DAYS);
  }
}
