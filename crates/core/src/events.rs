//! 业余无线电活动日历：展会 / 火腿节与年度通联活动（每年固定时段的重复事件）。
//!
//! 竞赛日历见 [`crate::contest_calendar`]；本模块补充「展会 · 火腿节」与「通联活动」两类，
//! 与竞赛一起构成完整的活动日历。日期按常见安排推算，具体以主办方公告为准。

/// 一项年度活动。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct HamEvent {
  /// 唯一标识。
  pub id: &'static str,
  /// 活动名称。
  pub name: &'static str,
  /// 类别（展会 · 火腿节 / 通联活动）。
  pub kind: &'static str,
  /// 起始月份（1～12）。
  pub month: u32,
  /// 起始日（1～31）。
  pub day: u32,
  /// 持续天数。
  pub duration_days: u32,
  /// 地点（国家 · 城市，或「全球」）。
  pub location: &'static str,
  /// 官网等外部链接；无则为空串。
  pub source: &'static str,
  /// 简介。
  pub desc: &'static str,
}

/// 活动类别。
pub const EVENT_KINDS: &[&str] = &["展会 · 火腿节", "通联活动"];

/// 年度活动（按月份、日期排序；日期为常见安排，每年略有浮动）。
pub const HAM_EVENTS: &[HamEvent] = &[
  HamEvent {
    id: "winter-field-day",
    name: "冬季野外设台日",
    kind: "通联活动",
    month: 1,
    day: 25,
    duration_days: 1,
    location: "全球",
    source: "",
    desc: "冬季户外架台与应急通信演练（Winter Field Day）。",
  },
  HamEvent {
    id: "parks-on-the-air",
    name: "POTA 支持公园日",
    kind: "通联活动",
    month: 4,
    day: 18,
    duration_days: 2,
    location: "全球",
    source: "",
    desc: "在公园设台通联的全球性活动，详见「SOTA / POTA」。",
  },
  HamEvent {
    id: "hamvention",
    name: "Dayton Hamvention",
    kind: "展会 · 火腿节",
    month: 5,
    day: 21,
    duration_days: 3,
    location: "美国 · 俄亥俄州 Xenia",
    source: "https://hamvention.org/",
    desc: "全球规模最大的业余无线电展销会，每年 5 月第 3 个周末。",
  },
  HamEvent {
    id: "museum-ships",
    name: "博物馆舰船周末",
    kind: "通联活动",
    month: 6,
    day: 6,
    duration_days: 2,
    location: "全球",
    source: "",
    desc: "在退役军舰、潜艇上设台通联的年度活动。",
  },
  HamEvent {
    id: "ham-radio",
    name: "HAM RADIO Friedrichshafen",
    kind: "展会 · 火腿节",
    month: 6,
    day: 25,
    duration_days: 3,
    location: "德国 · 腓特烈港",
    source: "https://www.hamradio-friedrichshafen.de/",
    desc: "欧洲最大的业余无线电展会。",
  },
  HamEvent {
    id: "field-day",
    name: "ARRL Field Day",
    kind: "通联活动",
    month: 6,
    day: 26,
    duration_days: 1,
    location: "全球",
    source: "",
    desc: "北美最大的野外应急设台演练，连续 24 小时通联。",
  },
  HamEvent {
    id: "iota-contest",
    name: "IOTA 海岛通联活动",
    kind: "通联活动",
    month: 7,
    day: 25,
    duration_days: 1,
    location: "全球海岛",
    source: "",
    desc: "海岛通联（Islands on the Air）年度活动，详见「IOTA」。",
  },
  HamEvent {
    id: "lighthouse-weekend",
    name: "灯塔与灯船周末",
    kind: "通联活动",
    month: 8,
    day: 15,
    duration_days: 2,
    location: "全球",
    source: "",
    desc: "在世界各地灯塔、灯船设台通联的年度活动。",
  },
  HamEvent {
    id: "tokyo-ham-fair",
    name: "东京 Ham Fair",
    kind: "展会 · 火腿节",
    month: 8,
    day: 22,
    duration_days: 2,
    location: "日本 · 东京",
    source: "https://www.jarl.org/",
    desc: "日本 JARL 主办，亚洲最具规模的业余无线电展。",
  },
  HamEvent {
    id: "jota",
    name: "JOTA 空中大露营",
    kind: "通联活动",
    month: 10,
    day: 17,
    duration_days: 1,
    location: "全球",
    source: "",
    desc: "童子军与业余无线电爱好者通过电台交流的年度活动。",
  },
];

/// 给定当前 UTC 年月日，返回某项活动下一次开始的 UTC 年月日（`(year, month, day)`）。
#[must_use]
pub fn next_start(event: &HamEvent, now: (i32, u32, u32)) -> (i32, u32, u32) {
  let now_year = now.0;
  let this_year = (now_year, event.month, event.day);
  if this_year >= now {
    this_year
  } else {
    (now_year + 1, event.month, event.day)
  }
}

/// 活动短名（顺序同 [`HAM_EVENTS`]；只服务年度轨道的窄格，全名与简介见活动账本）。
pub const EVENT_RAIL_SHORTS: [&str; 10] = [
  "冬季", "POTA", "Dayton", "舰船", "HAM", "Field", "IOTA", "灯塔", "东京", "JOTA",
];

/// 十二个月的英文缩写（1–12 月；轨道与日期章的等宽小标）。
pub const MONTH_ABBRS: [&str; 12] = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
];

/// 类别对应的色相：展会 · 火腿节 → `accent`，通联活动 → `blue`；只编码类别，不表示优先级。
#[must_use]
pub fn kind_tone(kind: &str) -> &'static str {
  if kind == EVENT_KINDS[0] {
    "accent"
  } else {
    "blue"
  }
}

/// 月份缩写；越界回落到 1 月。
#[must_use]
pub fn month_abbr(month: u32) -> &'static str {
  MONTH_ABBRS[(month.clamp(1, 12) - 1) as usize]
}

/// 月份所在季度（1–4）。
#[must_use]
pub fn quarter_of(month: u32) -> u8 {
  ((month.clamp(1, 12) - 1) / 3 + 1) as u8
}

/// 自 1970-01-01 起的天数（Howard Hinnant 的 civil-from-days 逆算法，纯整数、不依赖时区）。
fn days_from_civil((year, month, day): (i32, u32, u32)) -> i64 {
  let y = i64::from(year) - i64::from(month <= 2);
  let era = if y >= 0 { y } else { y - 399 } / 400;
  let yoe = y - era * 400;
  let m = i64::from(month);
  let doy = (153 * (m + if m > 2 { -3 } else { 9 }) + 2) / 5 + i64::from(day) - 1;
  let doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
  era * 146_097 + doe - 719_468
}

/// 两个 UTC 日期相差的天数（`to - from`）。
#[must_use]
pub fn days_between(from: (i32, u32, u32), to: (i32, u32, u32)) -> i64 {
  days_from_civil(to) - days_from_civil(from)
}

/// 某个 UTC 日期零点的 Unix 毫秒时间戳（用于把“加入提醒”的开始日写进倒计时）。
///
/// 纯整数换算，不依赖浏览器时区；`day` 为 1 时就是当天 00:00:00 UTC。
#[must_use]
pub fn utc_day_start_ms((year, month, day): (i32, u32, u32)) -> i64 {
  days_from_civil((year, month, day)) * 86_400_000
}

/// 排好序的一场活动（按下一届开始时间升序，同日期保持 [`HAM_EVENTS`] 原序）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ScheduledEvent {
  /// 在 [`HAM_EVENTS`] 里的下标。
  pub index: usize,
  /// 下一届开始的 UTC 日期。
  pub next: (i32, u32, u32),
  /// 距排序基准日 `now` 的天数（UTC 日期差）。
  pub days: i64,
  /// 下一届所在季度（1–4）。
  pub quarter: u8,
}

/// 按下一届开始时间升序排好的十场活动。
///
/// `now` 是基准 UTC 日期（`(年, 月, 日)`）；下一届日期由 [`next_start`] 算出。
#[must_use]
pub fn schedule(now: (i32, u32, u32)) -> Vec<ScheduledEvent> {
  let mut out: Vec<ScheduledEvent> = HAM_EVENTS
    .iter()
    .enumerate()
    .map(|(index, event)| {
      let next = next_start(event, now);
      ScheduledEvent {
        index,
        next,
        days: days_between(now, next),
        quarter: quarter_of(next.1),
      }
    })
    .collect();
  out.sort_by_key(|item| item.next);
  out
}

/// 活动账本的一个季度段（按 [`schedule`] 的日期顺序切出的连续同季度项）。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct QuarterGroup {
  /// 季度（1–4）。
  pub quarter: u8,
  /// 该季度段里的场次（保持 [`schedule`] 的日期升序）。
  pub items: Vec<ScheduledEvent>,
}

/// 把按日期排好的十场活动切成连续的季度段。
///
/// 季度只按下一届所在月份分组，但季度段本身保持时间顺序；跨年时可能出现
/// 多个同名季度段（如 2027 年 Q3 之后隔着 Q4 / Q1 / Q2 再出现 2028 年 Q3）。
#[must_use]
pub fn quarter_groups(scheduled: &[ScheduledEvent]) -> Vec<QuarterGroup> {
  let mut groups: Vec<QuarterGroup> = Vec::new();
  for &item in scheduled {
    match groups.last_mut() {
      Some(group) if group.quarter == item.quarter => group.items.push(item),
      _ => groups.push(QuarterGroup {
        quarter: item.quarter,
        items: vec![item],
      }),
    }
  }
  groups
}

/// 年度轨道的一格（未来 12 个月滚动窗里的一个月）。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RailMonth {
  /// 公历年。
  pub year: i32,
  /// 月份（1–12）。
  pub month: u32,
  /// 落在该月的活动下标（[`HAM_EVENTS`] 下标，按 [`schedule`] 顺序）。
  pub items: Vec<usize>,
}

/// 从 `now` 所在月起未来 12 个月的滚动窗；没有活动的月份保留空档。
#[must_use]
pub fn rail_months(now: (i32, u32, u32), scheduled: &[ScheduledEvent]) -> Vec<RailMonth> {
  let base = now.0 * 12 + (now.1.clamp(1, 12) as i32 - 1);
  (0..12)
    .map(|offset| {
      let index = base + offset;
      let year = index.div_euclid(12);
      let month = (index.rem_euclid(12) + 1) as u32;
      let items = scheduled
        .iter()
        .filter(|item| item.next.0 == year && item.next.1 == month)
        .map(|item| item.index)
        .collect();
      RailMonth { year, month, items }
    })
    .collect()
}

/// 目标年月相对基准月的偏移（月数）；早于基准月或超过 11 个月返回 `None`。
#[must_use]
pub fn month_offset(now: (i32, u32, u32), year: i32, month: u32) -> Option<usize> {
  let offset = i64::from(year - now.0) * 12 + i64::from(month) - i64::from(now.1);
  (0..12).contains(&offset).then_some(offset as usize)
}

/// 每个类别的活动数（顺序同 [`EVENT_KINDS`]）。
#[must_use]
pub fn kind_counts() -> [(&'static str, usize); 2] {
  let mut counts = [(EVENT_KINDS[0], 0usize), (EVENT_KINDS[1], 0usize)];
  for event in HAM_EVENTS {
    if let Some(slot) = counts.iter_mut().find(|(kind, _)| *kind == event.kind) {
      slot.1 += 1;
    }
  }
  counts
}

/// 有官网的活动数（官网为空串的场次不画按钮）。
#[must_use]
pub fn source_count() -> usize {
  HAM_EVENTS.iter().filter(|e| !e.source.is_empty()).count()
}

/// 年度轨道 12 格里有活动的月份数（空月不计；按轨道格数计，与轨道上看到的月份一致）。
///
/// 边界：某场活动的月 / 日已过、下一届正好在 12 个月后（同一月份的下一年）时，
/// 它落在 `rail_months` 的 12 格之外，不计入有活动月份。
#[must_use]
pub fn active_month_count(now: (i32, u32, u32), scheduled: &[ScheduledEvent]) -> usize {
  rail_months(now, scheduled)
    .iter()
    .filter(|month| !month.items.is_empty())
    .count()
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn events_sorted_and_populated() {
    assert!(HAM_EVENTS.len() >= 8);
    for w in HAM_EVENTS.windows(2) {
      let (a, b) = (w[0], w[1]);
      assert!(
        (a.month, a.day) <= (b.month, b.day),
        "活动应按月份、日期排序"
      );
    }
    for e in HAM_EVENTS {
      assert!(!e.id.is_empty());
      assert!(!e.name.is_empty());
      assert!(!e.location.is_empty());
      assert!(!e.desc.is_empty());
      assert!(EVENT_KINDS.contains(&e.kind), "未知类别：{}", e.kind);
      assert!((1..=12).contains(&e.month));
      assert!((1..=31).contains(&e.day));
      assert!(e.source.is_empty() || e.source.starts_with("https://"));
    }
  }

  #[test]
  fn next_start_rolls_over_year() {
    let hamvention = HAM_EVENTS.iter().find(|e| e.id == "hamvention").unwrap();
    assert_eq!(next_start(hamvention, (2026, 12, 1)), (2027, 5, 21));
    assert_eq!(next_start(hamvention, (2026, 1, 1)), (2026, 5, 21));
    assert_eq!(next_start(hamvention, (2026, 5, 21)), (2026, 5, 21));
  }

  /// 设计板快照日：2026-12-12（十场下一届都落到 2027 年）。
  const SNAPSHOT: (i32, u32, u32) = (2026, 12, 12);

  #[test]
  fn short_names_and_month_abbrs_line_up_with_events() {
    assert_eq!(EVENT_RAIL_SHORTS.len(), HAM_EVENTS.len());
    assert_eq!(EVENT_RAIL_SHORTS[0], "冬季");
    assert_eq!(EVENT_RAIL_SHORTS[9], "JOTA");
    assert_eq!(MONTH_ABBRS.len(), 12);
    assert_eq!(month_abbr(1), "JAN");
    assert_eq!(month_abbr(12), "DEC");
    assert_eq!(month_abbr(0), "JAN");
    assert_eq!(month_abbr(13), "DEC");
    assert_eq!(EVENT_KINDS.len(), 2);
    assert_eq!(kind_tone(EVENT_KINDS[0]), "accent");
    assert_eq!(kind_tone(EVENT_KINDS[1]), "blue");
    assert_eq!(quarter_of(1), 1);
    assert_eq!(quarter_of(3), 1);
    assert_eq!(quarter_of(4), 2);
    assert_eq!(quarter_of(12), 4);
  }

  #[test]
  fn days_between_handles_leap_years_and_negative_spans() {
    assert_eq!(days_between((2026, 12, 12), (2027, 1, 25)), 44);
    assert_eq!(days_between((2026, 12, 12), (2026, 12, 12)), 0);
    assert_eq!(days_between((2027, 1, 25), (2026, 12, 12)), -44);
    assert_eq!(days_between((2028, 2, 28), (2028, 3, 1)), 2);
    assert_eq!(days_between((2027, 2, 28), (2027, 3, 1)), 1);
    assert_eq!(days_between((2026, 12, 31), (2027, 1, 1)), 1);
    assert_eq!(days_between((2026, 1, 1), (2027, 1, 1)), 365);
    assert_eq!(days_between((2028, 1, 1), (2029, 1, 1)), 366);
  }

  #[test]
  fn schedule_sorts_by_next_start_from_snapshot() {
    let scheduled = schedule(SNAPSHOT);
    assert_eq!(scheduled.len(), HAM_EVENTS.len());
    let ids: Vec<&str> = scheduled
      .iter()
      .map(|item| HAM_EVENTS[item.index].id)
      .collect();
    assert_eq!(
      ids,
      [
        "winter-field-day",
        "parks-on-the-air",
        "hamvention",
        "museum-ships",
        "ham-radio",
        "field-day",
        "iota-contest",
        "lighthouse-weekend",
        "tokyo-ham-fair",
        "jota",
      ]
    );
    assert_eq!(scheduled[0].next, (2027, 1, 25));
    assert_eq!(scheduled[0].days, 44);
    assert_eq!(scheduled[0].quarter, 1);
    let quarters = [
      scheduled.iter().filter(|s| s.quarter == 1).count(),
      scheduled.iter().filter(|s| s.quarter == 2).count(),
      scheduled.iter().filter(|s| s.quarter == 3).count(),
      scheduled.iter().filter(|s| s.quarter == 4).count(),
    ];
    assert_eq!(quarters, [1, 5, 3, 1]);
    assert!(scheduled.windows(2).all(|w| w[0].next <= w[1].next));
    assert!(
      scheduled.iter().all(|s| s.next.0 == 2027),
      "快照日十场都落到 2027 年"
    );
  }

  #[test]
  fn schedule_keeps_this_year_when_the_event_has_not_passed() {
    let scheduled = schedule((2027, 6, 6));
    let ships = scheduled
      .iter()
      .find(|s| HAM_EVENTS[s.index].id == "museum-ships")
      .copied()
      .expect("博物馆舰船周末应在排程里");
    assert_eq!(ships.next, (2027, 6, 6));
    assert_eq!(ships.days, 0, "当天开始的活动算 0 天");
  }

  #[test]
  fn rail_months_covers_twelve_months_with_blank_cells() {
    let scheduled = schedule(SNAPSHOT);
    let months = rail_months(SNAPSHOT, &scheduled);
    assert_eq!(months.len(), 12);
    assert_eq!((months[0].year, months[0].month), (2026, 12));
    assert_eq!((months[11].year, months[11].month), (2027, 11));
    let counts: Vec<usize> = months.iter().map(|m| m.items.len()).collect();
    assert_eq!(
      counts,
      [0, 1, 0, 0, 1, 1, 3, 1, 2, 0, 1, 0],
      "12 月 / 2 / 3 / 9 / 11 月为空，6 月 3 场、8 月 2 场"
    );
    assert_eq!(active_month_count(SNAPSHOT, &scheduled), 7);
    assert_eq!(12 - active_month_count(SNAPSHOT, &scheduled), 5);
    // 6 月三场按下一届升序：博物馆舰船 6/6 → HAM RADIO 6/25 → ARRL Field Day 6/26。
    let june: Vec<&str> = months[6].items.iter().map(|&i| HAM_EVENTS[i].id).collect();
    assert_eq!(june, ["museum-ships", "ham-radio", "field-day"]);
    // 边界：2027-01-26 时冬季野外设台日下一届在 2028-01-25（12 个月后），落在 12 格之外，
    // 有活动月份数与轨道上看到的月份保持一致（6 个，而不是把窗外场次也算进去）。
    let late_jan = schedule((2027, 1, 26));
    let months = rail_months((2027, 1, 26), &late_jan);
    assert_eq!((months[0].year, months[0].month), (2027, 1));
    assert!(months[0].items.is_empty(), "2027 年 1 月已无下一届");
    assert!(
      months.iter().all(|m| !m.items.contains(&0)),
      "冬季野外设台日在窗外"
    );
    assert_eq!(active_month_count((2027, 1, 26), &late_jan), 6);
  }

  #[test]
  fn kind_and_source_counts_are_derived() {
    let counts = kind_counts();
    assert_eq!(counts[0].0, EVENT_KINDS[0]);
    assert_eq!(counts[0].1, 3, "展会 · 火腿节 3 场");
    assert_eq!(counts[1].1, 7, "通联活动 7 场");
    assert_eq!(counts[0].1 + counts[1].1, HAM_EVENTS.len());
    assert_eq!(source_count(), 3);
  }

  #[test]
  fn quarter_groups_follow_schedule_order_across_years() {
    let snapshot = quarter_groups(&schedule(SNAPSHOT));
    assert_eq!(
      snapshot.iter().map(|g| g.quarter).collect::<Vec<_>>(),
      [1, 2, 3, 4]
    );
    assert_eq!(
      snapshot.iter().map(|g| g.items.len()).collect::<Vec<_>>(),
      [1, 5, 3, 1]
    );
    assert!(snapshot[0].items[0].next == (2027, 1, 25));

    // 2027-01-26：冬季已过，下一届在 2028-01-25；季度段按日期排成 Q2 → Q3 → Q4 → Q1，
    // 不能把 2028 年的 Q1 排到 2027 年的 Q2 前面。
    let late_jan = schedule((2027, 1, 26));
    let groups = quarter_groups(&late_jan);
    assert_eq!(
      groups.iter().map(|g| g.quarter).collect::<Vec<_>>(),
      [2, 3, 4, 1]
    );
    assert_eq!(HAM_EVENTS[groups[0].items[0].index].id, "parks-on-the-air");
    assert_eq!(groups[0].items[0].next, (2027, 4, 18));
    assert_eq!(HAM_EVENTS[groups[3].items[0].index].id, "winter-field-day");
    assert_eq!(groups[3].items[0].next, (2028, 1, 25));
    let flattened: Vec<ScheduledEvent> = groups
      .iter()
      .flat_map(|g| g.items.iter().copied())
      .collect();
    assert_eq!(flattened, late_jan, "分组不改变全局日期顺序");
    assert!(groups.windows(2).all(|w| {
      let last = w[0].items.last().map(|item| item.next);
      let first = w[1].items.first().map(|item| item.next);
      last <= first
    }));

    // 2027-07-26：同名季度段 Q3 在 2027 与 2028 各出现一次，仍按日期先后排列。
    let summer = quarter_groups(&schedule((2027, 7, 26)));
    assert_eq!(
      summer.iter().map(|g| g.quarter).collect::<Vec<_>>(),
      [3, 4, 1, 2, 3]
    );
    let summer_dates: Vec<(i32, u32, u32)> = summer
      .iter()
      .flat_map(|g| g.items.iter().map(|item| item.next))
      .collect();
    let mut sorted = summer_dates.clone();
    sorted.sort_unstable();
    assert_eq!(summer_dates, sorted);
  }

  #[test]
  fn quarter_groups_empty_schedule_stays_empty() {
    assert!(quarter_groups(&[]).is_empty());
  }

  #[test]
  fn utc_day_start_ms_matches_calendar_days() {
    assert_eq!(utc_day_start_ms((1970, 1, 1)), 0);
    assert_eq!(utc_day_start_ms((2026, 12, 12)), 1_797_033_600_000);
    assert_eq!(utc_day_start_ms((2027, 1, 25)), 1_800_835_200_000);
    assert_eq!(utc_day_start_ms((2028, 2, 29)), 1_835_395_200_000);
    assert_eq!(
      utc_day_start_ms((2027, 1, 25)) - utc_day_start_ms((2026, 12, 12)),
      days_between((2026, 12, 12), (2027, 1, 25)) * 86_400_000
    );
  }

  #[test]
  fn month_offset_keeps_next_event_inside_the_window() {
    assert_eq!(month_offset(SNAPSHOT, 2026, 12), Some(0));
    assert_eq!(month_offset(SNAPSHOT, 2027, 1), Some(1));
    assert_eq!(month_offset(SNAPSHOT, 2027, 11), Some(11));
    assert_eq!(month_offset(SNAPSHOT, 2027, 12), None);
    assert_eq!(month_offset(SNAPSHOT, 2026, 11), None);
    let next = schedule(SNAPSHOT)[0].next;
    assert_eq!(month_offset(SNAPSHOT, next.0, next.1), Some(1));
  }
}
