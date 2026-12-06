//! 模拟考试成绩历史与备考状态评估。

use serde::{Deserialize, Serialize};

use crate::bank::Bank;
use crate::exam::ExamRule;

/// 评估时看最近几次考试。
pub const RECENT: usize = 5;
/// 至少考几次才给出判断。
pub const MIN_EXAMS: usize = 3;
/// 「可以去考了」要求最近每次都比合格线至少多答对的题数。
pub const SAFE_MARGIN: usize = 2;

/// 一条考试成绩记录（`localStorage` 中 `exam-history` 的元素）。
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ExamRecord {
  /// 题库字母。
  pub bank: String,
  pub correct: usize,
  pub total: usize,
  /// 交卷时间（毫秒时间戳）。
  pub timestamp: i64,
  /// 是否为薄弱项组卷（题目偏难，不计入备考状态评估）。
  #[serde(default, skip_serializing_if = "std::ops::Not::not")]
  pub weak: bool,
}

impl ExamRecord {
  /// 正确率（0–100）。
  #[must_use]
  pub fn percent(&self) -> f64 {
    if self.total == 0 {
      0.0
    } else {
      self.correct as f64 / self.total as f64 * 100.0
    }
  }

  /// 所属题库。
  #[must_use]
  pub fn bank(&self) -> Option<Bank> {
    self.bank.parse().ok()
  }

  /// 是否达到所属题库的合格线；题库无法解析的旧记录不算通过。
  ///
  /// 所有「通过」判定（读数、成就、备考计划）都走这里，避免未知题库在各处被兜底成不同的默认题库。
  #[must_use]
  pub fn is_pass(&self) -> bool {
    self
      .bank()
      .is_some_and(|b| self.correct >= ExamRule::of(b).pass)
  }

  /// 是否满分（题库可解析、题数大于 0、全部答对）。
  #[must_use]
  pub fn is_perfect(&self) -> bool {
    self.bank().is_some() && self.total > 0 && self.correct == self.total
  }
}

/// 全部常规模拟考的计数与及格数（学习统计的「模拟考 / PASS」读数）。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct ExamSummary {
  /// 常规（非薄弱组卷）考试次数。
  pub count: usize,
  /// 其中达到合格线的次数。
  pub passed: usize,
  /// 是否有过满分的常规考试。
  pub perfect: bool,
}

/// 参与「读数 / 通过率 / 列表」的常规模拟考：薄弱组卷不计入，题库无法解析的旧记录跳过。
///
/// 汇总与明细列表都从这里取，避免列表里出现一行汇总数不到的记录。
pub fn regular(history: &[ExamRecord]) -> impl Iterator<Item = &ExamRecord> {
  history.iter().filter(|r| !r.weak && r.bank().is_some())
}

/// 统计全部常规模拟考（口径见 [`regular`]）。
#[must_use]
pub fn summarize(history: &[ExamRecord]) -> ExamSummary {
  let mut out = ExamSummary::default();
  for r in regular(history) {
    out.count += 1;
    out.passed += usize::from(r.is_pass());
    out.perfect |= r.is_perfect();
  }
  out
}

/// 备考状态。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Verdict {
  /// 考试次数不足 [`MIN_EXAMS`]。
  NeedMore,
  /// 最近几次都稳定高于合格线。
  Ready,
  /// 多数能及格，但还不稳定。
  Almost,
  /// 多数不及格。
  NotYet,
}

impl Verdict {
  /// 中文标签。
  #[must_use]
  pub const fn label(self) -> &'static str {
    match self {
      Self::NeedMore => "再多考几次",
      Self::Ready => "可以去考了",
      Self::Almost => "接近了",
      Self::NotYet => "还需努力",
    }
  }
}

/// 某题库最近考试的评估结果。
#[derive(Debug, Clone, PartialEq)]
pub struct Readiness {
  pub verdict: Verdict,
  /// 参与评估的考试次数（≤ [`RECENT`]）。
  pub count: usize,
  /// 其中及格次数。
  pub passed: usize,
  /// 平均正确率（0–100）。
  pub average: f64,
  /// 其中最好的一次正确率（0–100）：S 表的「峰值保持」读它，是真实考出过的成绩。
  pub best: f64,
  /// 最近一次减去最早一次的正确率（百分点），用于显示进步 / 退步。
  pub trend: f64,
}

/// 某题库的全部常规模拟考试记录（时间升序，不含薄弱项组卷）。
#[must_use]
pub fn of_bank(history: &[ExamRecord], bank: Bank) -> Vec<&ExamRecord> {
  let mut v: Vec<&ExamRecord> = history
    .iter()
    .filter(|r| !r.weak && r.bank() == Some(bank))
    .collect();
  v.sort_by_key(|r| r.timestamp);
  v
}

/// 根据最近 [`RECENT`] 次考试判断备考状态；没有记录时返回 `None`。
#[must_use]
pub fn assess(history: &[ExamRecord], bank: Bank) -> Option<Readiness> {
  let all = of_bank(history, bank);
  let recent = &all[all.len().saturating_sub(RECENT)..];
  let (first, last) = (recent.first()?, recent.last()?);
  let rule = ExamRule::of(bank);
  let count = recent.len();
  let passed = recent.iter().filter(|r| r.correct >= rule.pass).count();
  let average = recent.iter().map(|r| r.percent()).sum::<f64>() / count as f64;
  let best = recent.iter().map(|r| r.percent()).fold(0.0, f64::max);
  let verdict = if count < MIN_EXAMS {
    Verdict::NeedMore
  } else if recent.iter().all(|r| r.correct >= rule.pass + SAFE_MARGIN) {
    Verdict::Ready
  } else if passed * 5 >= count * 3 {
    Verdict::Almost
  } else {
    Verdict::NotYet
  };
  Some(Readiness {
    verdict,
    count,
    passed,
    average,
    best,
    trend: last.percent() - first.percent(),
  })
}

#[cfg(test)]
mod tests {
  use super::*;

  fn rec(bank: &str, correct: usize, ts: i64) -> ExamRecord {
    let total = ExamRule::of(bank.parse().expect("bank")).total;
    ExamRecord {
      bank: bank.into(),
      correct,
      total,
      timestamp: ts,
      weak: false,
    }
  }

  #[test]
  fn best_is_the_top_score_among_the_assessed_exams() {
    let total = ExamRule::of(Bank::A).total;
    let history = vec![rec("A", 20, 1), rec("A", 36, 2), rec("A", 30, 3)];
    let r = assess(&history, Bank::A).expect("有记录");
    assert!((r.best - 36.0 / total as f64 * 100.0).abs() < 1e-9);
    assert!(r.best >= r.average, "最好一次不会低于平均");
  }

  #[test]
  fn weak_exams_are_excluded_from_assessment() {
    let mut weak = rec("A", 0, 99);
    weak.weak = true;
    let h = vec![rec("A", 35, 1), weak.clone()];
    assert_eq!(of_bank(&h, Bank::A).len(), 1);
    let json = serde_json::to_string(&h[0]).expect("serialize");
    assert!(!json.contains("weak"), "常规记录不写 weak 字段，保持旧格式");
    let back: ExamRecord =
      serde_json::from_str(&serde_json::to_string(&weak).expect("serialize")).expect("parse");
    assert!(back.weak);
  }

  #[test]
  fn summarize_counts_only_regular_exams_that_pass() {
    let pass = ExamRule::of(Bank::A).pass;
    let mut weak = rec("A", pass + 5, 4);
    weak.weak = true;
    let history = vec![
      rec("A", pass - 1, 1),
      rec("A", pass, 2),
      weak,
      ExamRecord {
        bank: "Z".into(),
        correct: 40,
        total: 40,
        timestamp: 3,
        weak: false,
      },
    ];
    let s = summarize(&history);
    assert_eq!((s.count, s.passed), (2, 1), "薄弱组卷与未知题库都不计入");
    assert!(!s.perfect, "满分的薄弱组卷与未知题库不算满分");
    let mut full = history;
    full.push(rec("B", ExamRule::of(Bank::B).total, 5));
    assert!(summarize(&full).perfect);
  }

  #[test]
  fn regular_skips_weak_and_unknown_bank() {
    let mut weak = rec("A", 30, 2);
    weak.weak = true;
    let unknown = ExamRecord {
      bank: "Z".into(),
      correct: 1,
      total: 2,
      timestamp: 3,
      weak: false,
    };
    let history = vec![rec("B", 30, 1), weak, unknown];
    let got: Vec<i64> = regular(&history).map(|r| r.timestamp).collect();
    assert_eq!(got, [1]);
    assert_eq!(regular(&history).count(), summarize(&history).count);
  }

  #[test]
  fn none_without_history() {
    assert_eq!(assess(&[rec("B", 50, 0)], Bank::A), None);
  }

  #[test]
  fn needs_minimum_exams() {
    let h = [rec("A", 40, 0), rec("A", 40, 1)];
    let r = assess(&h, Bank::A).expect("has records");
    assert_eq!((r.verdict, r.count, r.passed), (Verdict::NeedMore, 2, 2));
  }

  #[test]
  fn verdicts_use_recent_window_and_margin() {
    // A 类合格线 30 / 40。
    let mut h: Vec<ExamRecord> = (0..5).map(|i| rec("A", 10, i)).collect();
    h.extend((5..10).map(|i| rec("A", 33, i)));
    let r = assess(&h, Bank::A).expect("has records");
    assert_eq!(r.verdict, Verdict::Ready);
    assert_eq!(r.count, RECENT);

    let h = [rec("A", 30, 0), rec("A", 31, 1), rec("A", 35, 2)];
    assert_eq!(
      assess(&h, Bank::A).expect("records").verdict,
      Verdict::Almost
    );

    let h = [rec("A", 20, 0), rec("A", 25, 1), rec("A", 31, 2)];
    let r = assess(&h, Bank::A).expect("records");
    assert_eq!(r.verdict, Verdict::NotYet);
    assert!((r.trend - 27.5).abs() < 1e-9);
  }

  #[test]
  fn sorts_by_time_and_parses_legacy_json() {
    let json = r#"[{"bank":"A","correct":32,"total":40,"timestamp":2},{"bank":"A","correct":20,"total":40,"timestamp":1}]"#;
    let h: Vec<ExamRecord> = serde_json::from_str(json).expect("legacy format");
    let v = of_bank(&h, Bank::A);
    assert_eq!(v[0].timestamp, 1);
    assert!((assess(&h, Bank::A).expect("records").trend - 30.0).abs() < 1e-9);
  }
}
