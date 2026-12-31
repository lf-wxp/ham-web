//! 通联竞赛速查（`/contest`）：7 站主要竞赛、10 个 UTC 开赛日与 5 条参赛要点。
//!
//! 7 站竞赛、10 个开赛日与 5 条要点是页面唯一的事实；按月判定下一站、按日判定最近开赛日、
//! 倒计时读数、季度分组、月份轨道与各项计数都由这里的纯函数派生，不依赖浏览器（时钟由调用方
//! 传入）。页面只做 DOM 与视图；竞赛记分模板 / 乘数 / Cabrillo 导入属于
//! [`crate::contest`]，不在这里。

/// 一项竞赛。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ContestDef {
  /// 竞赛名称。
  pub name: &'static str,
  /// 月份原文。
  pub months: &'static str,
  /// 开赛月份（1–12，升序）。
  pub start: &'static [u32],
  /// 说明原文。
  pub desc: &'static str,
}

/// 主要竞赛（原顺序；页面按 `(wait, month)` 稳定排序后展示）。
pub const CONTESTS: &[ContestDef] = &[
  ContestDef {
    name: "CQ WW",
    months: "11 月（SSB）/ 12 月（CW）",
    start: &[11, 12],
    desc: "全球最大竞赛之一，交换 CQ 分区与序号。",
  },
  ContestDef {
    name: "CQ WPX",
    months: "3 月（SSB）/ 5 月（CW）",
    start: &[3, 5],
    desc: "按不同呼号前缀数量计分，交换序号。",
  },
  ContestDef {
    name: "IARU HF 锦标赛",
    months: "7 月",
    start: &[7],
    desc: "交换 ITU 分区号与参赛协会缩写。",
  },
  ContestDef {
    name: "ARRL DX",
    months: "2 月（CW）/ 3 月（SSB）",
    start: &[2, 3],
    desc: "仅与 DXCC 实体通联计分。",
  },
  ContestDef {
    name: "ARRL 十米竞赛",
    months: "12 月",
    start: &[12],
    desc: "仅限 10 米波段，交换州 / 省 / 序号。",
  },
  ContestDef {
    name: "CQ WW RTTY",
    months: "9 月",
    start: &[9],
    desc: "RTTY 模式的全球大赛，交换 CQ 分区与序号。",
  },
  ContestDef {
    name: "ARRL Field Day",
    months: "6 月第四个周末",
    start: &[6],
    desc: "野外应急设台 24 小时，北美最大型活动。",
  },
];

/// 月份轨道的短名（与 [`CONTESTS`] 同序）：只作月份格里的定位标签，全名见竞赛名册。
pub const CONTEST_RAIL: [&str; 7] = [
  "CQ WW",
  "CQ WPX",
  "IARU",
  "ARRL DX",
  "10m",
  "RTTY",
  "FIELD DAY",
];

/// 参赛要点原文。
pub const CONTEST_TIPS: &[&str] = &[
  "竞赛中「TEST」表示比赛，呼叫用「CQ CONTEST」或「CQ TEST」。",
  "「UP 5」表示在发射频率上方 5kHz 守听，回答前先听清对方守听频率。",
  "参加竞赛应及时提交日志（常用 Cabrillo 格式），以便对方确认通联有效性。",
  "交换内容常见：信号报告 + 序号 / 分区 / 年龄等，须遵守竞赛规则。",
  "「B4」或「WKD」表示该台之前已通过，避免重复通联。",
];

/// 参赛要点的摘词（与 [`CONTEST_TIPS`] 同序）：只从对应正文里摘出，作扫读索引。
pub const CONTEST_TIP_TAGS: [&str; 5] = ["TEST", "UP 5", "CABRILLO", "EXCHANGE", "B4 / WKD"];

/// 一个 UTC 开赛日（2026 赛季）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct UpcomingContest {
  /// 赛事名称。
  pub name: &'static str,
  /// 起始月份（1–12）。
  pub month: u32,
  /// 起始日（UTC）。
  pub day: u32,
  /// 说明原文。
  pub desc: &'static str,
}

/// 10 个 UTC 开赛日（按日期顺序）。
pub const UPCOMING: &[UpcomingContest] = &[
  UpcomingContest {
    name: "CQ WPX RTTY",
    month: 2,
    day: 14,
    desc: "RTTY 模式，交换序号",
  },
  UpcomingContest {
    name: "ARRL DX CW",
    month: 2,
    day: 21,
    desc: "仅与 DXCC 实体通联",
  },
  UpcomingContest {
    name: "CQ WPX SSB",
    month: 3,
    day: 28,
    desc: "按前缀数量计分",
  },
  UpcomingContest {
    name: "CQ WPX CW",
    month: 5,
    day: 30,
    desc: "CW 模式，按前缀计分",
  },
  UpcomingContest {
    name: "ARRL Field Day",
    month: 6,
    day: 27,
    desc: "野外应急设台 24 小时",
  },
  UpcomingContest {
    name: "IARU HF",
    month: 7,
    day: 11,
    desc: "交换 ITU 分区",
  },
  UpcomingContest {
    name: "CQ WW RTTY",
    month: 9,
    day: 26,
    desc: "RTTY 全球大赛",
  },
  UpcomingContest {
    name: "CQ WW SSB",
    month: 10,
    day: 24,
    desc: "全球最大 SSB 竞赛",
  },
  UpcomingContest {
    name: "CQ WW CW",
    month: 11,
    day: 28,
    desc: "全球最大 CW 竞赛",
  },
  UpcomingContest {
    name: "ARRL 十米",
    month: 12,
    day: 12,
    desc: "仅限 10 米波段",
  },
];

/// 排进全年赛程的一站：`index` 指回 [`CONTESTS`]。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ScheduledContest {
  /// 在 [`CONTESTS`] 里的下标。
  pub index: usize,
  /// 距下一次开赛还有几个月（0 = 本月）。
  pub wait: u32,
  /// 下一届所在月份（1–12）。
  pub month: u32,
}

/// 计算某项竞赛距下一次的月数（0 = 本月）与下一届月份。
///
/// 只按月比较 `start`：取第一个不早于 `current` 的开赛月；跨年则回到第一个开赛月。
#[must_use]
pub fn months_until(start: &[u32], current: u32) -> (u32, u32) {
  for &m in start {
    if m >= current {
      return (m - current, m);
    }
  }
  let first = *start.first().unwrap_or(&1);
  (12 - current + first, first)
}

/// 全年赛程：按 `(wait, month)` 稳定排序（同值保持 [`CONTESTS`] 原序）。
#[must_use]
pub fn schedule(current: u32) -> Vec<ScheduledContest> {
  let mut list: Vec<ScheduledContest> = CONTESTS
    .iter()
    .enumerate()
    .map(|(index, c)| {
      let (wait, month) = months_until(c.start, current);
      ScheduledContest { index, wait, month }
    })
    .collect();
  list.sort_by_key(|s| (s.wait, s.month));
  list
}

/// 月份所属季度下标（0 = Q1 … 3 = Q4）。
#[must_use]
pub fn quarter_of(month: u32) -> usize {
  ((month.clamp(1, 12) - 1) / 3) as usize
}

/// 开赛月总数（各站 `start` 长度之和，重复月份多次计）。
#[must_use]
pub fn start_month_count() -> usize {
  CONTESTS.iter().map(|c| c.start.len()).sum()
}

/// 有赛月份数（各站 `start` 的并集大小）。
#[must_use]
pub fn event_months() -> usize {
  (1..=12)
    .filter(|m| CONTESTS.iter().any(|c| c.start.contains(m)))
    .count()
}

/// 没有开赛的月份数（12 − 有赛月份数）。
#[must_use]
pub fn blank_months() -> usize {
  12 - event_months()
}

/// UTC 目标日零点距 1970-01-01 的毫秒数（与 JS `Date.UTC(year, month - 1, day)` 同口径）。
#[must_use]
pub fn utc_start_ms(year: i64, month: u32, day: u32) -> i64 {
  days_from_civil(year, month, day) * 86_400_000
}

/// 公历日期距 1970-01-01 的天数（Howard Hinnant 的 `days_from_civil` 算法）。
#[must_use]
pub fn days_from_civil(year: i64, month: u32, day: u32) -> i64 {
  let m = i64::from(month.clamp(1, 12));
  let d = i64::from(day.clamp(1, 31));
  let y = if m <= 2 { year - 1 } else { year };
  let era = if y >= 0 { y } else { y - 399 } / 400;
  let yoe = y - era * 400;
  let doy = (153 * (m + if m > 2 { -3 } else { 9 }) + 2) / 5 + d - 1;
  let doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
  era * 146_097 + doe - 719_468
}

/// 倒计时读数：距目标日零点还有多少天 / 时；`past` 为真表示目标日已到。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Countdown {
  /// 剩余整天数（已开赛为 0）。
  pub days: u32,
  /// 去掉整天后的剩余小时数（已开赛为 0）。
  pub hours: u32,
  /// 目标日 ≤ 当前时刻（已开赛）。
  pub past: bool,
}

/// 按 `year` 年的 `entry` 开赛日零点（UTC）与 `now_ms` 计算倒计时；≤ 0 显示已开赛。
#[must_use]
pub fn countdown(year: i64, entry: &UpcomingContest, now_ms: i64) -> Countdown {
  let left = utc_start_ms(year, entry.month, entry.day) - now_ms;
  if left <= 0 {
    return Countdown {
      days: 0,
      hours: 0,
      past: true,
    };
  }
  let days = (left / 86_400_000) as u32;
  let hours = ((left % 86_400_000) / 3_600_000) as u32;
  Countdown {
    days,
    hours,
    past: false,
  }
}

/// 把时刻（毫秒）读成 UTC 的 `HH:MM`。
#[must_use]
pub fn utc_hhmm(now_ms: i64) -> String {
  let minutes = now_ms.div_euclid(60_000).rem_euclid(24 * 60);
  format!("{:02}:{:02}", minutes / 60, minutes % 60)
}

/// 月份三字母缩写（发令表的仪器字）。
pub const MONTH_ABBR: [&str; 12] = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
];

/// 取月份的三字母缩写；越界回落到空串。
#[must_use]
pub fn month_abbr(month: u32) -> &'static str {
  MONTH_ABBR
    .get((month.clamp(1, 12) - 1) as usize)
    .copied()
    .unwrap_or("")
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn counts_are_derived_from_source_tables() {
    assert_eq!(CONTESTS.len(), 7);
    assert_eq!(UPCOMING.len(), 10);
    assert_eq!(CONTEST_TIPS.len(), 5);
    assert_eq!(CONTEST_RAIL.len(), CONTESTS.len());
    assert_eq!(CONTEST_TIP_TAGS.len(), CONTEST_TIPS.len());
    assert_eq!(start_month_count(), 10);
    assert_eq!(event_months(), 8);
    assert_eq!(blank_months(), 4);
  }

  #[test]
  fn rail_short_names_are_distinct() {
    let mut seen = std::collections::BTreeSet::new();
    for name in CONTEST_RAIL {
      assert!(seen.insert(name), "重复的轨道短名：{name}");
    }
  }

  #[test]
  fn months_until_picks_first_start_not_before_current_and_wraps() {
    assert_eq!(months_until(&[11, 12], 1), (10, 11));
    assert_eq!(months_until(&[11, 12], 11), (0, 11));
    assert_eq!(months_until(&[11, 12], 12), (0, 12));
    assert_eq!(months_until(&[2, 3], 2), (0, 2));
    assert_eq!(months_until(&[2, 3], 4), (10, 2));
    assert_eq!(months_until(&[7], 8), (11, 7));
  }

  #[test]
  fn schedule_sorts_by_wait_then_month_stably() {
    let jan = schedule(1);
    let order: Vec<usize> = jan.iter().map(|s| s.index).collect();
    assert_eq!(order, vec![3, 1, 6, 2, 5, 0, 4]);
    assert_eq!((jan[0].wait, jan[0].month), (1, 2));
    assert_eq!((jan[0].index, CONTESTS[jan[0].index].name), (3, "ARRL DX"));
    assert_eq!((jan[6].wait, jan[6].month), (11, 12));

    // 12 月：CQ WW 与 ARRL 十米都是本月，按 CONTESTS 原序排在前；跨年的站按等待月数落位。
    let dec = schedule(12);
    let order: Vec<usize> = dec.iter().map(|s| s.index).collect();
    assert_eq!(order, vec![0, 4, 3, 1, 6, 2, 5]);
    assert_eq!((dec[0].wait, dec[0].month), (0, 12));
    assert_eq!((dec[1].wait, dec[1].month), (0, 12));
    assert_eq!((dec[2].wait, dec[2].month), (2, 2));
  }

  #[test]
  fn every_current_month_has_a_next_contest() {
    for current in 1..=12 {
      let next = schedule(current)[0];
      assert!(next.wait <= 11, "{current} 月下一站等待 {} 个月", next.wait);
      assert!((1..=12).contains(&next.month));
    }
  }

  #[test]
  fn quarters_follow_calendar_quarters_and_cover_all_four() {
    assert_eq!(quarter_of(1), 0);
    assert_eq!(quarter_of(3), 0);
    assert_eq!(quarter_of(4), 1);
    assert_eq!(quarter_of(6), 1);
    assert_eq!(quarter_of(7), 2);
    assert_eq!(quarter_of(9), 2);
    assert_eq!(quarter_of(10), 3);
    assert_eq!(quarter_of(12), 3);
    assert_eq!(quarter_of(0), 0);
    assert_eq!(quarter_of(99), 3);

    for current in 1..=12 {
      let mut counts = [0usize; 4];
      for item in schedule(current) {
        counts[quarter_of(item.month)] += 1;
      }
      assert_eq!(counts.iter().sum::<usize>(), CONTESTS.len());
      assert!(counts.iter().all(|&n| n > 0), "{current} 月有空季度");
    }
  }

  #[test]
  fn civil_days_match_known_dates() {
    assert_eq!(days_from_civil(1970, 1, 1), 0);
    assert_eq!(days_from_civil(2000, 1, 1), 10_957);
    assert_eq!(days_from_civil(2026, 1, 5), 20_458);
    assert_eq!(days_from_civil(2026, 2, 14), 20_498);
    assert_eq!(days_from_civil(2026, 12, 31), 20_818);
    assert_eq!(days_from_civil(2024, 2, 29), 19_782);
  }

  #[test]
  fn countdown_matches_utc_start_of_day() {
    let now = utc_start_ms(2026, 1, 5) + 8 * 3_600_000;
    let cd = countdown(2026, &UPCOMING[0], now);
    assert!(!cd.past);
    assert_eq!((cd.days, cd.hours), (39, 16));

    let target = utc_start_ms(2026, 2, 14);
    assert_eq!(
      countdown(2026, &UPCOMING[0], target),
      Countdown {
        days: 0,
        hours: 0,
        past: true
      }
    );
    assert!(countdown(2026, &UPCOMING[0], target + 1).past);
    let just_before = countdown(2026, &UPCOMING[0], target - 1);
    assert!(!just_before.past);
    assert_eq!((just_before.days, just_before.hours), (0, 0));
    assert!(countdown(2026, &UPCOMING[9], utc_start_ms(2026, 12, 12)).past);
  }

  #[test]
  fn utc_hhmm_reads_utc_time() {
    let now = utc_start_ms(2026, 1, 5) + 8 * 3_600_000;
    assert_eq!(utc_hhmm(now), "08:00");
    assert_eq!(
      utc_hhmm(utc_start_ms(2026, 1, 5) + 23 * 3_600_000 + 59 * 60_000),
      "23:59"
    );
    assert_eq!(utc_hhmm(0), "00:00");
    assert_eq!(utc_hhmm(60_000 * 60 * 25), "01:00");
  }

  #[test]
  fn month_abbr_matches_calendar() {
    assert_eq!(month_abbr(1), "JAN");
    assert_eq!(month_abbr(2), "FEB");
    assert_eq!(month_abbr(12), "DEC");
    assert_eq!(month_abbr(0), "JAN");
    assert_eq!(month_abbr(13), "DEC");
  }

  #[test]
  fn upcoming_is_sorted_by_date() {
    for pair in UPCOMING.windows(2) {
      let [a, b] = pair else { continue };
      assert!(
        (a.month, a.day) < (b.month, b.day),
        "{} 应排在 {} 之前",
        a.name,
        b.name
      );
    }
  }
}
