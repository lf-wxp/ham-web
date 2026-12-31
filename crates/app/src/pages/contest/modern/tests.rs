//! 现代风 `/contest` 的文案与派生单测：词条齐全、无设计期说明、计数与读数由源表派生。
//!
//! 这里只核对词条与显示结果；日期换算、倒计时与排序由 core 的测试覆盖。

use ham_web_core::contest_almanac::{UPCOMING, countdown, utc_start_ms};

use super::labels::*;
use crate::i18n::t;

/// 读者文案（页头、结构牌、五块面板、图注与卡片标签）用到的词条。
const PAGE_KEYS: &[&str] = &[
  "knowledge.ct-kicker",
  "knowledge.ct-title-en",
  "knowledge.ct-subtitle",
  "knowledge.ct-scope",
  "knowledge.ct-struct-title",
  "knowledge.ct-struct-contests",
  "knowledge.ct-struct-starts",
  "knowledge.ct-struct-months",
  "knowledge.bn-readout-tips",
  "knowledge.ct-struct-aria",
  "knowledge.ct-next-title",
  "knowledge.ct-rail-title",
  "knowledge.ct-list-title",
  "knowledge.ct-roster-title",
  "knowledge.ct-notes-title",
  "knowledge.ct-next-kicker",
  "knowledge.ct-next-note",
  "knowledge.ct-next-foot",
  "knowledge.ct-tag-next-edition",
  "knowledge.ct-tag-order",
  "knowledge.ct-gate-title",
  "knowledge.ct-gate-past-tag",
  "knowledge.ct-gate-d-minus",
  "knowledge.ct-gate-aria-future",
  "knowledge.ct-gate-aria-past",
  "knowledge.ct-gate-note",
  "knowledge.ct-unit-days",
  "knowledge.ct-unit-hours",
  "knowledge.ct-rail-aria",
  "knowledge.ct-month-aria",
  "knowledge.ct-month-current-suffix",
  "knowledge.ct-month-next-suffix",
  "knowledge.ct-month-no-events",
  "knowledge.ct-rail-meta",
  "knowledge.ct-rail-legend-note",
  "knowledge.ct-rail-foot",
  "knowledge.ct-legend-event",
  "knowledge.ct-next-flag",
  "knowledge.ct-list-meta",
  "knowledge.ct-col-date",
  "knowledge.ct-col-event",
  "knowledge.ct-col-read",
  "knowledge.ct-first-flag",
  "knowledge.ct-first-flag-short",
  "knowledge.ct-row-aria-future",
  "knowledge.ct-row-aria-past",
  "knowledge.ct-roster-meta",
  "knowledge.ct-quarter-months",
  "knowledge.ct-quarter-count",
  "knowledge.ct-card-month",
  "knowledge.ct-roster-foot",
  "knowledge.ct-notes-foot",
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
  "数据契约",
  "版式状态",
  "族级参考",
  "路由外壳",
  "页尾",
  "设计板",
  "TOPIC_TOPS",
  "RELATED",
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
fn month_names_cover_all_twelve_months() {
  assert_eq!(MONTH_NAME_KEYS.len(), 12);
  assert_eq!(month_name_key(1), "knowledge.ct-month-1");
  assert_eq!(month_name_key(7), "contest.july");
  assert_eq!(month_name_key(9), "contest.september");
  assert_eq!(month_name_key(12), "contest.december");
  assert_eq!(month_name_key(0), month_name_key(1));
  assert_eq!(month_name_key(13), month_name_key(12));
  for month in 1..=12 {
    let text = t(month_name_key(month));
    assert!(!text.is_empty(), "{month} 月名称缺失");
  }
}

#[test]
fn header_counts_are_derived_from_sources() {
  assert_eq!(structure_numbers(), ["7", "10", "8", "5"]);
  assert!(scope_text().contains("7 站"), "{}", scope_text());
  assert_eq!(
    struct_aria_text(),
    "赛历结构：7 站竞赛、10 个开赛日、8 个有赛月份、5 条要点"
  );
  assert_eq!(rail_meta_text(), "12 个月 · 8 个月有赛事 · 10 个开赛月");
  assert_eq!(list_meta_text(), "10 个开赛日 · 每分钟刷新");
  assert_eq!(roster_meta_text(), "7 站 · 按下一届所在季度");
  assert_eq!(notes_meta_text(), "5 条");
}

/// 设计板快照：2026-01-05 08:00 UTC。
fn snapshot() -> i64 {
  utc_start_ms(2026, 1, 5) + 8 * 3_600_000
}

#[test]
fn gate_readout_matches_snapshot_and_past_state() {
  let cd = countdown(2026, &UPCOMING[0], snapshot());
  assert_eq!(gate_day_tag(cd), "D-39");
  assert_eq!(
    gate_aria_text(cd),
    "距离 2 月 14 日的 CQ WPX RTTY 还有 39 天 16 小时"
  );
  assert_eq!(
    gate_date_text(2, 14, "RTTY 模式，交换序号"),
    "2 月 14 日 · RTTY 模式，交换序号"
  );

  let past = countdown(2026, &UPCOMING[0], utc_start_ms(2026, 2, 14));
  assert!(past.past);
  assert_eq!(gate_day_tag(past), "PAST");
  assert_eq!(gate_aria_text(past), "2 月 14 日的 CQ WPX RTTY 已开赛");
}

#[test]
fn start_row_aria_covers_future_and_past() {
  let now = snapshot();
  assert_eq!(
    row_read_aria(&UPCOMING[0], countdown(2026, &UPCOMING[0], now)),
    "距离 CQ WPX RTTY 还有 39 天 16 小时"
  );
  assert_eq!(
    row_read_aria(
      &UPCOMING[0],
      countdown(2026, &UPCOMING[0], utc_start_ms(2026, 2, 14))
    ),
    "CQ WPX RTTY 已开赛"
  );
}

#[test]
fn next_contest_tags_and_copy_are_derived() {
  assert_eq!(next_edition_text(2), "下一届 2 月");
  assert_eq!(order_text(1, 7), "第 01 / 07 站");
  assert_eq!(next_copy_text(1, 2, "ARRL DX"), "下一场：ARRL DX（2 月）");
  assert_eq!(next_wait_text(1), "约 1 个月后举行。");
  assert_eq!(next_copy_text(0, 12, "CQ WW"), "本月：CQ WW（12 月）");
  assert_eq!(next_wait_text(0), "准备参赛，记得及时提交 Cabrillo 日志。");
}

#[test]
fn rail_month_aria_and_legend_are_derived() {
  assert_eq!(month_aria_text(1, 1, 2), "1 月，本月：无开赛");
  assert_eq!(month_aria_text(3, 1, 3), "3 月，下一场：CQ WPX、ARRL DX");
  assert_eq!(month_aria_text(2, 1, 2), "2 月，下一场：ARRL DX");
  assert!(rail_legend_note_text().contains("4 个月没有开赛"));
}

#[test]
fn roster_quarters_and_cards_are_derived() {
  assert_eq!(quarter_months_text(0), "1–3 月");
  assert_eq!(quarter_months_text(3), "10–12 月");
  assert_eq!(quarter_count_text(2), "2 场");
  assert_eq!(card_month_text(2), "2 月");
  assert_eq!(card_start_months_text(&[11, 12]), "11 月 / 12 月");
  assert_eq!(pad2(3), "03");
}
