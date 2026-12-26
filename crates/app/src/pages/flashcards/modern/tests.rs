//! 这里只核对词条与显示结果；阶段、进度、已过 / 剩余的派生由 core 的测试覆盖。

use super::labels::*;
use crate::i18n::t;

#[test]
fn readout_texts_follow_the_locale() {
  assert_eq!(session_note_text("A"), "A 类 · 洗牌后整库过题");
  assert_eq!(deck_meta_text("A"), "A 类 · 洗牌整库");
  assert_eq!(rail_meta_text("A"), "A 类 · 洗牌");
  assert_eq!(waiting_bank_text("A"), "A 类 · 等待题库");
  assert_eq!(empty_bank_text("A"), "A 类 · 题库为空");
  assert_eq!(count_text(11), "11 题");
  assert_eq!(count_text(1), "1 题");
  assert_eq!(position_text(1, 683), "第 1 / 683 题");
  assert_eq!(position_text(12, 683), "第 12 / 683 题");
  assert_eq!(position_text(1, 1), "第 1 / 1 题");
  assert_eq!(
    finish_counts_text(683, 410, 198, 75),
    "共 683 题 · 会 410 · 不会 198 · 跳过 75"
  );
  assert_eq!(
    finish_counts_text(1, 1, 0, 0),
    "共 1 题 · 会 1 · 不会 0 · 跳过 0"
  );
  assert_eq!(bank_list_text(), "A / B / C");
}

#[test]
fn readout_copy_has_no_design_notes() {
  for key in [
    "exam.flashcards-session",
    "exam.flashcards-deck-note",
    "exam.flashcards-rail-note",
    "exam.flashcards-rules-note",
    "exam.flashcards-empty-hint",
    "exam.flashcards-actions-front-note",
    "exam.flashcards-actions-back-note",
    "exam.flashcards-retry-note",
  ] {
    let text = t(key);
    assert_ne!(text, key);
    for banned in [
      "示意样本",
      "非业务读数",
      "不写 URL",
      "SIG ·",
      "LOCAL SAVE",
      "不预置题目",
      "数据契约",
      "派生",
    ] {
      assert!(
        !text.contains(banned),
        "{key} 含设计期说明「{banned}」：{text}"
      );
    }
  }
}
