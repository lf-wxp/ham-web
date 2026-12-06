//! 学习统计的分类正确率：一级分类 + 官方分类码（P 码）下钻，按正确率升序（薄弱在前）。
//!
//! 像素风与现代风的「薄弱知识点」共用这一份口径；界面只负责把 [`RateLevel`] 映射成颜色。

use crate::bank::Bank;
use crate::categories::{sub_category, top_category};
use crate::mistake_book::StudyStats;

/// 低于这个正确率（%）算「危险」。
pub const LOW_BELOW: f64 = 50.0;
/// 低于这个正确率（%）算「还要练」；达到则算掌握良好。
pub const MID_BELOW: f64 = 80.0;

/// 正确率的档位：界面据此选语气（危险 / 金色 / 绿色），阈值只在这里定义一次。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RateLevel {
  /// 低于 [`LOW_BELOW`]。
  Low,
  /// 低于 [`MID_BELOW`]。
  Mid,
  /// 其余。
  High,
}

/// 正确率（0–100）所属的档位。
#[must_use]
pub fn rate_level(percent: f64) -> RateLevel {
  if percent < LOW_BELOW {
    RateLevel::Low
  } else if percent < MID_BELOW {
    RateLevel::Mid
  } else {
    RateLevel::High
  }
}

/// 正确率（0–100）；没有作答时按 0 处理。
#[must_use]
pub fn percent_of(correct: usize, total: usize) -> f64 {
  if total == 0 {
    0.0
  } else {
    correct as f64 / total as f64 * 100.0
  }
}

/// 一个分类码（P 码）的正确率。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SubStat {
  /// 分类码。
  pub code: String,
  /// 子类名称（查不到时回落为分类码本身）。
  pub name: String,
  /// 答对次数。
  pub correct: usize,
  /// 作答次数。
  pub total: usize,
}

impl SubStat {
  /// 正确率（0–100）。
  #[must_use]
  pub fn rate(&self) -> f64 {
    percent_of(self.correct, self.total)
  }
}

/// 一个一级分类的正确率与细分考点。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct CategoryStat {
  /// 一级分类 key。
  pub key: &'static str,
  /// 一级分类名称（中文原文，界面经 `t()` 反查译文）。
  pub name: String,
  /// 答对次数。
  pub correct: usize,
  /// 作答次数。
  pub total: usize,
  /// 细分考点，按正确率升序。
  pub subs: Vec<SubStat>,
}

impl CategoryStat {
  /// 正确率（0–100）。
  #[must_use]
  pub fn rate(&self) -> f64 {
    percent_of(self.correct, self.total)
  }
}

/// 指定题库（`None` 为全部）的分类正确率，按正确率升序（薄弱在前）；没作答过的分类不列出。
#[must_use]
pub fn category_stats(stats: &StudyStats, bank: Option<Bank>) -> Vec<CategoryStat> {
  let Some(c) = stats.categories_of(bank) else {
    return Vec::new();
  };
  let mut out: Vec<CategoryStat> = c
    .categories
    .iter()
    .filter_map(|(key, t)| {
      let top = top_category(key)?;
      if t.answered == 0 {
        return None;
      }
      let mut subs: Vec<SubStat> = c
        .subs_of(top.key)
        .into_iter()
        .filter(|(_, t)| t.answered > 0)
        .map(|(code, t)| SubStat {
          code: code.to_owned(),
          name: sub_category(code).map_or_else(|| code.to_owned(), |s| s.name.to_owned()),
          correct: t.correct as usize,
          total: t.answered as usize,
        })
        .collect();
      subs.sort_by(|a, b| a.rate().total_cmp(&b.rate()));
      Some(CategoryStat {
        key: top.key,
        name: top.name.to_owned(),
        correct: t.correct as usize,
        total: t.answered as usize,
        subs,
      })
    })
    .collect();
  out.sort_by(|a, b| a.rate().total_cmp(&b.rate()));
  out
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::categories::{TOP_CATEGORIES, sub_codes_of};
  use crate::mistake_book::Tally;

  fn tally(answered: u32, correct: u32) -> Tally {
    Tally { answered, correct }
  }

  #[test]
  fn levels_split_at_the_documented_thresholds() {
    assert_eq!(rate_level(0.0), RateLevel::Low);
    assert_eq!(rate_level(49.9), RateLevel::Low);
    assert_eq!(rate_level(50.0), RateLevel::Mid);
    assert_eq!(rate_level(79.9), RateLevel::Mid);
    assert_eq!(rate_level(80.0), RateLevel::High);
    assert_eq!(rate_level(100.0), RateLevel::High);
  }

  #[test]
  fn percent_of_handles_zero_total() {
    assert_eq!(percent_of(0, 0), 0.0);
    assert_eq!(percent_of(3, 4), 75.0);
  }

  #[test]
  fn weakest_category_comes_first_and_unanswered_are_dropped() {
    let (a, b, c) = (
      TOP_CATEGORIES[0].key,
      TOP_CATEGORIES[1].key,
      TOP_CATEGORIES[2].key,
    );
    let mut stats = StudyStats::default();
    stats.total.categories.insert(a.to_owned(), tally(10, 9));
    stats.total.categories.insert(b.to_owned(), tally(10, 3));
    stats.total.categories.insert(c.to_owned(), tally(0, 0));
    stats
      .total
      .categories
      .insert("不存在的分类".to_owned(), tally(5, 5));
    let rows = category_stats(&stats, None);
    assert_eq!(rows.iter().map(|r| r.key).collect::<Vec<_>>(), [b, a]);
    assert_eq!(rows[0].rate(), 30.0);
  }

  #[test]
  fn subs_are_sorted_and_skip_unanswered_codes() {
    let top = TOP_CATEGORIES
      .iter()
      .find(|t| sub_codes_of(t.key).len() >= 3)
      .expect("至少有一个一级分类带 3 个以上分类码");
    let codes = sub_codes_of(top.key);
    let mut stats = StudyStats::default();
    stats
      .total
      .categories
      .insert(top.key.to_owned(), tally(30, 20));
    stats.total.subs.insert(codes[0].to_owned(), tally(10, 9));
    stats.total.subs.insert(codes[1].to_owned(), tally(10, 2));
    stats.total.subs.insert(codes[2].to_owned(), tally(0, 0));
    let rows = category_stats(&stats, None);
    let subs = &rows[0].subs;
    assert_eq!(
      subs.iter().map(|s| s.code.as_str()).collect::<Vec<_>>(),
      [codes[1], codes[0]],
      "按正确率升序，0 题的码不列出"
    );
  }

  #[test]
  fn unknown_bank_has_no_rows() {
    assert!(category_stats(&StudyStats::default(), Some(Bank::A)).is_empty());
  }
}
