//! 现代风 `/events` 的文案与派生单测：词条齐全、无设计期说明、计数与读数由 core 派生。
//!
//! 排序、日期换算、月度轨道、窗口端点与 ZHR 最大值由 `ham-web-core` 的测试覆盖；
//! 这里只核对三语词条与显示结果。

use ham_web_core::events::{
  EVENT_RAIL_SHORTS, HAM_EVENTS, ScheduledEvent, quarter_groups, rail_months, schedule,
};
use ham_web_core::meteor_showers::{WINDOW_DAYS, timetable, zhr_max};

use super::READPATH;
use super::labels::*;
use crate::i18n::t;

/// 读者文案（页头、闸门、四块面板、图注与 aria）用到的词条。
const PAGE_KEYS: &[&str] = &[
  "knowledge.ev-kicker",
  "knowledge.ev-title-en",
  "knowledge.ev-count-events",
  "knowledge.ev-count-kinds",
  "knowledge.ev-count-months",
  "knowledge.ev-count-blank-months",
  "knowledge.ev-count-follow",
  "knowledge.ev-scope",
  "knowledge.ev-read-1",
  "knowledge.ev-read-2",
  "knowledge.ev-read-3",
  "knowledge.ev-read-4",
  "knowledge.ev-gate-kicker",
  "knowledge.ev-year-month",
  "knowledge.ev-gate-aria",
  "knowledge.ev-gate-aria-today",
  "knowledge.ev-gate-utc",
  "knowledge.ev-gate-note",
  "knowledge.ev-rail-title",
  "knowledge.ev-rail-window",
  "knowledge.ev-rail-now",
  "knowledge.ev-rail-aria",
  "knowledge.ev-month-aria",
  "knowledge.ev-month-now-suffix",
  "knowledge.ev-month-no-events",
  "knowledge.ev-rail-legend-note",
  "knowledge.ev-rail-foot",
  "knowledge.ev-short-winter",
  "knowledge.ev-short-pota",
  "knowledge.ev-short-dayton",
  "knowledge.ev-short-ships",
  "knowledge.ev-short-ham",
  "knowledge.ev-short-field",
  "knowledge.ev-short-iota",
  "knowledge.ev-short-lighthouse",
  "knowledge.ev-short-jota",
  "knowledge.ev-ledger-title",
  "knowledge.ev-ledger-intro",
  "knowledge.ev-event-count",
  "knowledge.ev-source-count",
  "knowledge.ev-remind-count",
  "knowledge.ev-quarter-range",
  "knowledge.ev-meta-duration",
  "knowledge.ev-meta-location",
  "knowledge.ev-website-aria",
  "knowledge.ev-remind-aria",
  "knowledge.ev-ledger-foot",
  "knowledge.ev-meteor-title",
  "knowledge.ev-meteor-intro",
  "knowledge.ev-window",
  "knowledge.ev-sky-window",
  "knowledge.ev-sky-legend-aria",
  "knowledge.ev-passed-title",
  "knowledge.ev-col-shower",
  "knowledge.ev-col-peak",
  "knowledge.ev-col-zhr",
  "knowledge.ev-peak-today",
  "knowledge.ev-peak-passed",
  "knowledge.ev-meteor-foot-window",
  "knowledge.ev-follow-title",
  "knowledge.ev-follow-intro",
  "knowledge.ev-follow-aria",
  // 复用的词条
  "knowledge.event-calendar",
  "knowledge.conventions-ham-fests-annual",
  "knowledge.events-all-year-sorted",
  "knowledge.meteor-showers-title",
  "knowledge.imo-source",
  "knowledge.dates-follow-the-usual",
  "knowledge.peak-dates-are-accurate-only",
  "knowledge.no-meteor-showers-in-window",
  "knowledge.active-now",
  "knowledge.zhr-value",
  "knowledge.zhr-variable",
  "knowledge.peak-in-days",
  "knowledge.peak-today",
  "knowledge.peak-passed",
  "knowledge.month-day",
  "knowledge.1-day",
  "knowledge.website",
  "contest.add-reminder",
  "knowledge.event",
  "contest.added-to-countdown-reminders",
  "contest.my-countdowns",
  "shell.contest-calendar",
  "common.days",
  "common.entry",
  "common.tokyo",
  "radio.now",
  "exam.in-days",
  "knowledge.ct-gate-d-minus",
  "knowledge.ct-next-flag",
  "knowledge.qcode-alias-sep",
  "knowledge.ms-shower-count",
  "learning.exam-schedule-count-next",
  "log.labels-qsos-pages",
  "knowledge.pol-readpath-label",
  "knowledge.fl-readpath-aria",
];

/// 读者文案不得残留设计期说明片段。
const DESIGN_PHRASES: &[&str] = &[
  "逐字照录",
  "原文照录",
  "呈现派生",
  "取自",
  "crates/",
  "STATIC",
  "SIG ·",
  "LOCAL ",
  "NO FILTER",
  "数据契约",
  "版式状态",
  "族级参考",
  "路由外壳",
  "页尾",
  "设计板",
  "TOPIC_TOPS",
  "RELATED",
  "SCOPE",
];

#[test]
fn page_keys_exist_and_have_no_design_notes() {
  for key in PAGE_KEYS {
    let text = t(key);
    assert_ne!(text, *key, "缺少中文词条：{key}");
    assert!(!text.is_empty(), "词条为空：{key}");
    for phrase in DESIGN_PHRASES {
      assert!(
        !text.contains(phrase),
        "词条 {key} 残留设计期说明「{phrase}」：{text}"
      );
    }
  }
}

#[test]
fn short_names_map_to_core_and_cover_every_event() {
  assert_eq!(SHORT_ENTRIES.len(), EVENT_RAIL_SHORTS.len());
  assert_eq!(SHORT_ENTRIES.len(), HAM_EVENTS.len());
  for (index, &(core, key)) in SHORT_ENTRIES.iter().enumerate() {
    assert_eq!(core, EVENT_RAIL_SHORTS[index], "短名顺序应与 core 一致");
    assert_eq!(t(key), core, "中文词条应与 core 短名逐字一致：{key}");
  }
  assert_eq!(short_name_text(0), "冬季");
  assert_eq!(short_name_text(9), "JOTA");
  assert_eq!(month_abbr_text(1), "JAN");
  assert_eq!(month_abbr_text(12), "DEC");
}

/// 设计板快照日：2026-12-12。
fn snapshot() -> (i32, u32, u32) {
  (2026, 12, 12)
}

#[test]
fn header_counts_are_derived_from_sources() {
  let today = snapshot();
  assert_eq!(event_count_text(), format!("{} 场活动", HAM_EVENTS.len()));
  assert_eq!(kind_count_text(), "2 类活动");
  assert_eq!(month_count_text(today), "7 个月有活动");
  assert_eq!(meteor_count_text(today), "7 场流星雨");
  assert_eq!(follow_count_text(), "6 个延伸入口");
  assert!(scope_text().contains("30 天窗口"), "{}", scope_text());
  assert!(
    scope_text().contains("/contest-calendar"),
    "{}",
    scope_text()
  );
  assert_eq!(t("knowledge.aa-label-read"), "读法");
  assert_eq!(t("knowledge.fl-readpath-aria"), "本页读法顺序");
  assert_eq!(READPATH.len(), 4);
  assert_eq!(
    READPATH.map(|item| item.0),
    ["01", "02", "03", "04"],
    "共享读法条的编号顺序"
  );
  assert_eq!(
    READPATH.map(|item| item.2),
    ["accent", "blue", "gold", "green"],
    "四步读法色相"
  );
}

#[test]
fn gate_readouts_match_the_snapshot() {
  let today = snapshot();
  let next = next_event(today);
  assert_eq!(next.days, 44);
  assert_eq!(next.next, (2027, 1, 25));
  assert_eq!(dday_text(next.days), "D-44");
  assert_eq!(gate_year_month_text((2027, 1)), "2027 年 1 月");
  assert_eq!(gate_range_text(today, next.next), "2026-12 → 2027-01");
  assert_eq!(gate_next_tick(today, next.next), Some(1));
  assert_eq!(gate_next_tick(today, (2027, 11, 1)), Some(11));
  assert_eq!(
    gate_aria_text(&next),
    "下一场活动：2027 年 1 月 25 日，冬季野外设台日，44 天后"
  );
  let on_day = ScheduledEvent { days: 0, ..next };
  assert_eq!(
    gate_aria_text(&on_day),
    "下一场活动：2027 年 1 月 25 日，冬季野外设台日，就是今天"
  );
  assert_eq!(duration_text(1), "1 天");
  assert_eq!(duration_text(3), "3 天");
  assert_eq!(
    gate_note_text(),
    "10 场活动按下一届开始时间排序，第一条就是下一场。"
  );
}

#[test]
fn rail_copy_and_month_aria_are_derived() {
  let today = snapshot();
  let months = rail_months_for(today);
  assert_eq!(months.len(), 12);
  assert_eq!(iso_ym((2026, 12)), "2026-12");
  assert_eq!(iso_date(today), "2026-12-12");
  assert_eq!(
    rail_meta_text(today),
    "未来 12 个月 · 7 个月有活动 · 5 个空月"
  );
  assert_eq!(next_event(today).next, (2027, 1, 25));
  assert_eq!(
    rail_now_text(today, (2027, 1, 25)),
    "现在 2026-12-12 · 下一场 2027-01-25"
  );
  let first = &months[0];
  assert_eq!(month_aria_text(first, true), "2026 年 12 月：无活动；现在");
  assert_eq!(
    month_aria_text(&months[1], false),
    "2027 年 1 月：冬季野外设台日"
  );
  let june = &months[6];
  assert_eq!(
    month_aria_text(june, false),
    "2027 年 6 月：博物馆舰船周末、HAM RADIO Friedrichshafen、ARRL Field Day"
  );
  assert_eq!(months, rail_months(today, &schedule(today)));
}

#[test]
fn ledger_copy_and_derived_strings() {
  assert_eq!(ledger_meta_text(), "共 10 场 · 官网 3 · 加入提醒 10");
  assert_eq!(quarter_range_text("2027", 1), "2027 · 1–3 月");
  assert_eq!(
    quarter_range_text("2027 / 2028", 4),
    "2027 / 2028 · 10–12 月"
  );
  assert_eq!(unit_count_text(3), "共 3 场");
  assert_eq!(full_date_text((2027, 1, 25)), "2027 年 1 月 25 日");
  assert_eq!(
    remind_aria_text("冬季野外设台日"),
    "加入提醒：冬季野外设台日"
  );
  assert_eq!(
    website_aria_text("Dayton Hamvention"),
    "官网：Dayton Hamvention（在新窗口打开）"
  );
  let scheduled = schedule(snapshot());
  let q2: Vec<ScheduledEvent> = scheduled
    .iter()
    .filter(|item| item.quarter == 2)
    .copied()
    .collect();
  assert_eq!(quarter_years_text(&q2), "2027");
  assert!(quarter_years_text(&[]).is_empty());
}

#[test]
fn meteor_copy_scale_and_branches() {
  let today = snapshot();
  let rows = timetable(today, WINDOW_DAYS);
  assert_eq!(rows.len(), 7);
  let max = zhr_max(&rows);
  assert_eq!(max, 150.0);
  assert_eq!(upcoming_entries(&rows).len(), 4);
  assert_eq!(passed_entries(&rows).len(), 3);
  assert_eq!(
    meteor_meta_text(today),
    "7 场流星雨 · 30 天窗口 · 数据：IMO Meteor Shower Calendar 2026"
  );
  assert_eq!(
    meteor_intro_text(),
    "只列正在活动或 30 天内到峰值的场次；标尺与图例只标这段时间内到峰值的场次，峰值已过但仍在活动期的场次单列在标尺下方。"
  );
  assert_eq!(sky_window_text(), "窗口 · 30 天");
  assert_eq!(sky_range_text(today), "2026-12-12 → 2027-01-11");
  assert_eq!(sky_end_text(), "+30");
  assert_eq!(zhr_col_text(max), "ZHR · 满格 150");
  assert!(meteor_foot_window_text(max).contains("满格为本窗最大的 150"));

  let gem = rows
    .iter()
    .find(|e| e.shower.code == "GEM")
    .copied()
    .expect("双子座应在快照窗口内");
  assert_eq!(peak_md(&gem), "12/14");
  assert_eq!(peak_aria_text(&gem), "峰值 12/14（2 天后）");
  assert_eq!(peak_sub_text(&gem), "2 天后");
  assert_eq!(sky_marker_style(&gem), "left:6.67%");
  assert_eq!(zhr_value_text(gem.shower.zhr), "ZHR 150");
  assert_eq!(zhr_bar_width(gem.shower.zhr, max), "100.00%");
  let qua = rows
    .iter()
    .find(|e| e.shower.code == "QUA")
    .copied()
    .expect("象限仪座应在快照窗口内");
  assert_eq!(zhr_bar_width(qua.shower.zhr, max), "53.33%");
  assert_eq!(zhr_value_text(None), "ZHR 可变");
  assert_eq!(zhr_bar_width(None, max), "0%");
  assert_eq!(zhr_bar_width(Some(10.0), 0.0), "0%");

  let pup = rows
    .iter()
    .find(|e| e.shower.code == "PUP")
    .copied()
    .expect("船尾座–船帆座应在快照窗口内");
  assert!(pup.peak_passed);
  assert_eq!(peak_aria_text(&pup), "峰值已过（12/7）");
  assert_eq!(peak_sub_text(&pup), "峰值已过");

  // 峰值当天（2026-12-14）：双子座写「峰值今天」。
  let on_peak = timetable((2026, 12, 14), WINDOW_DAYS);
  let today_gem = on_peak
    .iter()
    .find(|e| e.shower.code == "GEM")
    .copied()
    .expect("峰值当天仍应在窗口内");
  assert_eq!(today_gem.days, 0);
  assert_eq!(peak_sub_text(&today_gem), "峰值今天");
  assert_eq!(peak_aria_text(&today_gem), "峰值今天（12/14）");
}

#[test]
fn meteor_english_name_is_hidden_only_when_it_matches() {
  let rows = timetable(snapshot(), WINDOW_DAYS);
  let gem = rows.iter().find(|e| e.shower.code == "GEM").unwrap();
  // 中文界面的译名是汉字，与 IMO 英文名不同：显示英文名。
  assert!(show_en_name(gem));
  assert_eq!(squash("Sigma-Hydrids"), squash("sigmahydrids"));
  assert_ne!(squash("后发座贝伦尼斯流星雨"), squash("Comae Berenicids"));
  assert_eq!(shower_name(gem), "双子座流星雨");
}

#[test]
fn follow_copy_is_derived_from_tracking_links() {
  assert_eq!(follow_meta_text(), "6 个入口");
  assert_eq!(
    follow_intro_text(),
    "6 个延伸出口：竞赛日历、DX 远征、DX 实时热点、IOTA 海岛通联、SOTA / POTA、DXCC 稀有度榜单，各自跳到对应页面。"
  );
  assert_eq!(follow_name(0), "竞赛日历");
  assert_eq!(follow_desc(0), "全球主要竞赛的开赛时间，可一键加入提醒。");
  assert_eq!(follow_aria_text("竞赛日历"), "打开竞赛日历");
}

#[test]
fn upcoming_entries_only_marks_peaks_inside_the_window() {
  let rows = timetable((2026, 9, 20), WINDOW_DAYS);
  assert_eq!(rows.len(), 7);
  let upcoming = upcoming_entries(&rows);
  assert_eq!(upcoming.len(), 4);
  assert!(upcoming.iter().all(|entry| entry.days <= WINDOW_DAYS));
  assert!(upcoming.iter().all(|entry| !entry.peak_passed));
  assert!(
    rows
      .iter()
      .any(|entry| entry.shower.code == "STA" && !entry.peak_passed && entry.days == 46),
    "南金牛座仍在时刻表里，但不落到 30 天标尺"
  );
  assert_eq!(passed_entries(&rows).len(), 2);
}

#[test]
fn ledger_quarter_groups_follow_chronological_order_across_years() {
  let late_jan = schedule((2027, 1, 26));
  let groups = quarter_groups(&late_jan);
  assert_eq!(
    groups.iter().map(|g| g.quarter).collect::<Vec<_>>(),
    [2, 3, 4, 1],
    "2027-01-26 的账本应从 Q2 2027 读到 Q1 2028"
  );
  assert_eq!(HAM_EVENTS[groups[0].items[0].index].id, "parks-on-the-air");
  let flattened: Vec<ScheduledEvent> = groups
    .iter()
    .flat_map(|g| g.items.iter().copied())
    .collect();
  assert_eq!(flattened, late_jan, "账本分组不改变按下一届开始时间的顺序");
}
