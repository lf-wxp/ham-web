//! 页面读数与面板文案的翻译。只在响应式闭包内取词，让原地切换语言同时更新可见与读屏文案。

use crate::i18n::{bank_class, t, tf, tp};

/// 会话带范围注（`A 类 · 洗牌后整库过题`）。
pub(super) fn session_note_text(bank: &str) -> String {
  tf("exam.flashcards-session-note", &[&bank_class(bank)])
}

/// 卡组 / 结算面板 meta（`A 类 · 洗牌整库`）。
pub(super) fn deck_meta_text(bank: &str) -> String {
  tf("exam.flashcards-deck-meta", &[&bank_class(bank)])
}

/// 读数面板 meta（`A 类 · 洗牌`）。
pub(super) fn rail_meta_text(bank: &str) -> String {
  format!("{} · {}", bank_class(bank), t("exam.flashcards-shuffled"))
}

/// 加载卡头分类（`A 类 · 等待题库`）。
pub(super) fn waiting_bank_text(bank: &str) -> String {
  tf("exam.flashcards-waiting-bank", &[&bank_class(bank)])
}

/// 空题库卡头分类（`A 类 · 题库为空`）。
pub(super) fn empty_bank_text(bank: &str) -> String {
  tf("exam.flashcards-empty-cat", &[&bank_class(bank)])
}

/// `N 题`：量词与单复数走既有 `common.questions`（`tp`，中文 `{} 题`）。
pub(super) fn count_text(n: usize) -> String {
  tp("common.questions", n, &[&n.to_string()])
}

/// 会话带主读数（`第 N / M 题` / `No. N / M questions`），与旧页 e2e 文本一致；
/// 后半段同样走 `common.questions` 的复数（1 题题库时为 `1 question`）。
pub(super) fn position_text(position: usize, total: usize) -> String {
  format!(
    "{}{} / {}",
    t("exam.no"),
    position,
    tp("common.questions", total, &[&total.to_string()])
  )
}

/// 结算一行（`共 N 题 · 会 x · 不会 y · 跳过 z`）；总题数段走
/// `exam.flashcards-finish-total` 的复数词形。
pub(super) fn finish_counts_text(
  total: usize,
  known: usize,
  unknown: usize,
  skipped: usize,
) -> String {
  format!(
    "{}{}{}{}{}{}",
    tp("exam.flashcards-finish-total", total, &[&total.to_string()]),
    known,
    t("exam.don-t-know"),
    unknown,
    t("exam.skipped"),
    skipped
  )
}

/// 题库范围注：`A / B / C` 由 `Bank::ALL` 派生，不写死。
pub(super) fn bank_list_text() -> String {
  ham_web_core::Bank::ALL
    .iter()
    .map(|b| b.as_str())
    .collect::<Vec<_>>()
    .join(" / ")
}
