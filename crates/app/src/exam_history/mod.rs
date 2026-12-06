//! 模拟考试成绩历史：本地存储与趋势展示。

mod exam_trend;
mod history_chart;

pub use exam_trend::ExamTrend;
// 备考结论的一句话提示：像素风 `ExamTrend` 与现代风 `kit_modern::ModernExamTrend` 共用，口径只写一份。
pub(crate) use exam_trend::verdict_hint;
pub use history_chart::HistoryChart;

use ham_web_core::exam_history::ExamRecord;
use ham_web_core::{Bank, ExamScore};

use crate::util::{local_day, now_ms, storage};

const KEY: &str = "exam-history";
const MAX: usize = 50;

/// 保存一次考试成绩（最多保留最近 50 次）；`weak` 为薄弱项组卷。
pub fn save(bank: Bank, score: ExamScore, weak: bool) {
  let mut history = load();
  history.push(ExamRecord {
    bank: bank.as_str().to_owned(),
    correct: score.correct,
    total: score.total,
    timestamp: now_ms(),
    weak,
  });
  if history.len() > MAX {
    let drain = history.len() - MAX;
    history.drain(..drain);
  }
  storage::set_json(KEY, &history);
}

/// 全部考试记录。
pub fn load() -> Vec<ExamRecord> {
  storage::get_json(KEY).unwrap_or_default()
}

/// `day`（本地日期 `YYYY-MM-DD`）当天有没有考过 `bank` 的模拟考（薄弱组卷也算考过）。
///
/// 首页与学习统计的备考计划卡共用，「今天这场模拟考做了没」只有这一个口径。
#[must_use]
pub fn taken_on(records: &[ExamRecord], bank: Bank, day: &str) -> bool {
  records
    .iter()
    .any(|r| r.bank() == Some(bank) && local_day(r.timestamp as f64) == day)
}
