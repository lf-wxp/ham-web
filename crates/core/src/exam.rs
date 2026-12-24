//! 考试规则、抽题与计分。

use std::collections::BTreeMap;

use crate::bank::Bank;
use crate::categories::top_of;
use crate::question::QuestionItem;

/// 某类考试的规则。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ExamRule {
  /// 总题数。
  pub total: usize,
  /// 单选题数。
  pub singles: usize,
  /// 多选题数。
  pub multiples: usize,
  /// 限时（分钟）。
  pub minutes: u32,
  /// 合格线（答对题数）。
  pub pass: usize,
}

impl ExamRule {
  /// 获取题库对应规则。
  #[must_use]
  pub const fn of(bank: Bank) -> Self {
    match bank {
      Bank::A => Self {
        total: 40,
        singles: 32,
        multiples: 8,
        minutes: 40,
        pass: 30,
      },
      Bank::B => Self {
        total: 60,
        singles: 45,
        multiples: 15,
        minutes: 60,
        pass: 45,
      },
      Bank::C => Self {
        total: 90,
        singles: 70,
        multiples: 20,
        minutes: 90,
        pass: 70,
      },
    }
  }

  /// 合格线占总题数的百分比（0–100）。各题库不同：A / B 为 75%，C 约 77.8%。
  #[must_use]
  pub fn pass_percent(&self) -> f64 {
    self.pass as f64 / self.total.max(1) as f64 * 100.0
  }

  /// 限时（毫秒）。
  #[must_use]
  pub const fn duration_ms(self) -> i64 {
    self.minutes as i64 * 60 * 1000
  }
}

/// Fisher–Yates 洗牌，`rng` 返回 `[0, 1)` 区间的随机数。
pub fn shuffle_in_place<T>(items: &mut [T], rng: &mut impl FnMut() -> f64) {
  for i in (1..items.len()).rev() {
    let j = ((rng() * (i + 1) as f64).floor() as usize).min(i);
    items.swap(i, j);
  }
}

/// 返回洗牌后的副本。
#[must_use]
pub fn shuffled<T: Clone>(items: &[T], rng: &mut impl FnMut() -> f64) -> Vec<T> {
  let mut v = items.to_vec();
  shuffle_in_place(&mut v, rng);
  v
}

/// 四选一抽题结果：正确项下标与打乱后的 4 个选项下标（含正确项）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ChoicePick {
  /// 正确项在题池里的下标。
  pub answer: usize,
  /// 4 个选项在题池里的下标（含正确项，已洗牌）。
  pub options: [usize; 4],
}

/// 从题池随机抽 1 个正确项 + 3 个不同干扰项并洗牌。
///
/// `key` 给出判重键（同一键只出现一次，且不与正确项同键）；池不足 4 条或抽不出
/// 3 个不同干扰项时返回 `None`。`rng` 返回 `[0, 1)`；越界值夹到末项。
/// 字母解释法 / 呼号分区 / 简语三个四选一出题器共用这一份实现。
#[must_use]
pub fn pick_four_choices<T, K: Eq>(
  pool: &[T],
  key: impl Fn(&T) -> K,
  rng: &mut impl FnMut() -> f64,
) -> Option<ChoicePick> {
  pick_four_choices_except(pool, key, None, rng)
}

/// 与 [`pick_four_choices`] 相同，但上题的正确项下标只能作为干扰项；越界下标忽略。
#[must_use]
pub fn pick_four_choices_except<T, K: Eq>(
  pool: &[T],
  key: impl Fn(&T) -> K,
  previous: Option<usize>,
  rng: &mut impl FnMut() -> f64,
) -> Option<ChoicePick> {
  let len = pool.len();
  if len < 4 {
    return None;
  }
  // 在缩短的下标区间均匀抽一次，再跳过上题；无需反复重抽，也不改变选项下标。
  let previous = previous.filter(|&i| i < len);
  let available = len - usize::from(previous.is_some());
  let index = ((rng() * available as f64) as usize).min(available - 1);
  let answer = index + usize::from(previous.is_some_and(|i| index >= i));
  let answer_key = key(&pool[answer]);
  let mut options = [answer; 4];
  let mut count = 1;
  let mut guard = 0;
  while count < 4 && guard < 200 {
    guard += 1;
    let idx = ((rng() * len as f64) as usize).min(len - 1);
    if idx == answer {
      continue;
    }
    let k = key(&pool[idx]);
    if k == answer_key || (1..count).any(|i| key(&pool[options[i]]) == k) {
      continue;
    }
    options[count] = idx;
    count += 1;
  }
  if count < 4 {
    return None;
  }
  shuffle_in_place(&mut options, rng);
  Some(ChoicePick { answer, options })
}

/// 按真实规则抽题：先按单选/多选配额随机抽取，不足时从剩余题目补齐，最后整体打乱。
///
/// 返回的是 `all` 中的下标。
#[must_use]
pub fn pick_exam(
  all: &[QuestionItem],
  rule: ExamRule,
  rng: &mut impl FnMut() -> f64,
) -> Vec<usize> {
  let (singles, multiples): (Vec<usize>, Vec<usize>) =
    (0..all.len()).partition(|&i| !all[i].is_multiple());
  let take_s = rule.singles.min(singles.len());
  let take_m = rule.multiples.min(multiples.len());
  let mut picked: Vec<usize> = shuffled(&singles, rng).into_iter().take(take_s).collect();
  picked.extend(shuffled(&multiples, rng).into_iter().take(take_m));
  if picked.len() < rule.total {
    let remaining: Vec<usize> = (0..all.len()).filter(|i| !picked.contains(i)).collect();
    let need = rule.total - picked.len();
    picked.extend(shuffled(&remaining, rng).into_iter().take(need));
  }
  let mut picked = shuffled(&picked, rng);
  picked.truncate(rule.total);
  picked
}

/// 无分类码题目归入的兜底分类。
const OTHER: &str = "其他";

/// 在一组题目内，按一级分类占比分配 `quota` 个名额（贴近真实考试的知识点分布）。
fn pick_group_by_category(
  group: &[usize],
  quota: usize,
  all: &[QuestionItem],
  rng: &mut impl FnMut() -> f64,
) -> Vec<usize> {
  let mut by_cat: BTreeMap<&'static str, Vec<usize>> = BTreeMap::new();
  for &i in group {
    let cat = all[i].p_code().and_then(top_of).map_or(OTHER, |c| c.key);
    by_cat.entry(cat).or_default().push(i);
  }

  let total = group.len().max(1);
  let mut picked: Vec<usize> = Vec::new();
  for idxs in by_cat.values() {
    let share = (idxs.len() as f64 / total as f64 * quota as f64).round() as usize;
    picked.extend(shuffled(idxs, rng).into_iter().take(share));
  }
  if picked.len() < quota {
    let remaining: Vec<usize> = group
      .iter()
      .filter(|i| !picked.contains(i))
      .copied()
      .collect();
    picked.extend(
      shuffled(&remaining, rng)
        .into_iter()
        .take(quota - picked.len()),
    );
  }
  picked.truncate(quota);
  picked
}

/// 按真实规则抽题，并按一级分类占比分配名额（`pick_exam` 的「贴近真实」变体）。
///
/// 先按单选 / 多选配额拆分，每组内部再按分类占比精确分配，消除随机抽题的方差，
/// 使每次模拟考的知识点分布稳定、贴近官方大纲。返回的是 `all` 中的下标。
#[must_use]
pub fn pick_exam_by_category(
  all: &[QuestionItem],
  rule: ExamRule,
  rng: &mut impl FnMut() -> f64,
) -> Vec<usize> {
  let (singles, multiples): (Vec<usize>, Vec<usize>) =
    (0..all.len()).partition(|&i| !all[i].is_multiple());
  let take_s = rule.singles.min(singles.len());
  let take_m = rule.multiples.min(multiples.len());
  let mut picked = pick_group_by_category(&singles, take_s, all, rng);
  picked.extend(pick_group_by_category(&multiples, take_m, all, rng));
  if picked.len() < rule.total {
    let remaining: Vec<usize> = (0..all.len()).filter(|i| !picked.contains(i)).collect();
    picked.extend(
      shuffled(&remaining, rng)
        .into_iter()
        .take(rule.total - picked.len()),
    );
  }
  let mut picked = shuffled(&picked, rng);
  picked.truncate(rule.total);
  picked
}

/// 自定义组卷配置：自选题量、限时与一级分类范围。
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct CustomPaper {
  /// 单选题数。
  pub singles: usize,
  /// 多选题数。
  pub multiples: usize,
  /// 限定的一级分类 key（空 = 不限分类）。
  pub categories: Vec<&'static str>,
  /// 限时（分钟）；0 表示不限时。
  pub minutes: u32,
}

impl CustomPaper {
  /// 总题数。
  #[must_use]
  pub const fn total(&self) -> usize {
    self.singles + self.multiples
  }

  /// 生成对应的考试规则（合格线按 75% 取整，与 A/B/C 一致；`minutes == 0` 表示不限时）。
  #[must_use]
  pub fn rule(&self) -> ExamRule {
    ExamRule {
      total: self.total(),
      singles: self.singles,
      multiples: self.multiples,
      minutes: self.minutes,
      pass: ((self.total() as f64) * 0.75).round() as usize,
    }
  }
}

/// 按自定义配置抽题：先按一级分类过滤（可选），再按单选 / 多选配额抽取，最后整体打乱。
///
/// 分类或题型数量不足时从范围外补齐到目标题量（题型配额优先）。返回 `all` 中的下标。
#[must_use]
pub fn pick_custom(
  all: &[QuestionItem],
  paper: &CustomPaper,
  rng: &mut impl FnMut() -> f64,
) -> Vec<usize> {
  let total = paper.total();
  if total == 0 {
    return Vec::new();
  }
  let scope: Vec<usize> = if paper.categories.is_empty() {
    (0..all.len()).collect()
  } else {
    (0..all.len())
      .filter(|&i| {
        all[i]
          .p_code()
          .and_then(top_of)
          .is_some_and(|c| paper.categories.contains(&c.key))
      })
      .collect()
  };
  let (singles, multiples): (Vec<usize>, Vec<usize>) =
    scope.into_iter().partition(|&i| !all[i].is_multiple());
  let take_s = paper.singles.min(singles.len());
  let take_m = paper.multiples.min(multiples.len());
  let mut picked: Vec<usize> = shuffled(&singles, rng).into_iter().take(take_s).collect();
  picked.extend(shuffled(&multiples, rng).into_iter().take(take_m));
  if picked.len() < total {
    let remaining: Vec<usize> = (0..all.len()).filter(|i| !picked.contains(i)).collect();
    picked.extend(
      shuffled(&remaining, rng)
        .into_iter()
        .take(total - picked.len()),
    );
  }
  let mut picked = shuffled(&picked, rng);
  picked.truncate(total);
  picked
}

/// 成绩。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub struct ExamScore {
  /// 答对题数。
  pub correct: usize,
  /// 总题数。
  pub total: usize,
}

impl ExamScore {
  /// 计算成绩：`answer_of(question, pos)` 返回该题作答。
  #[must_use]
  pub fn calculate<'a, F>(questions: &'a [QuestionItem], mut answer_of: F) -> Self
  where
    F: FnMut(&'a QuestionItem, usize) -> Option<&'a [String]>,
  {
    let correct = questions
      .iter()
      .enumerate()
      .filter(|&(i, q)| q.is_answer_correct(answer_of(q, i).unwrap_or(&[])))
      .count();
    Self {
      correct,
      total: questions.len(),
    }
  }

  /// 是否合格。
  #[must_use]
  pub const fn is_passed(self, pass_line: usize) -> bool {
    self.correct >= pass_line
  }

  /// 正确率（四舍五入百分比）。
  #[must_use]
  pub fn percent(self) -> i64 {
    if self.total == 0 {
      return 0;
    }
    (self.correct as f64 / self.total as f64 * 100.0).round() as i64
  }

  /// 把正确率换算成业余无线电的「信号报告」：`(R 可读度 1–5, S 强度 1–9)`。
  ///
  /// 这是 Ham 圈的通用语言 —— 看到 R5 S9 就知道「满格」，比 92 分更有记忆点。
  /// R 按正确率分五档（90 / 75 / 60 / 40）；S 把 0–100% 线性铺到 1–9。
  #[must_use]
  pub fn signal_report(self) -> (u8, u8) {
    let p = self.percent();
    let r = match p {
      90.. => 5,
      75..=89 => 4,
      60..=74 => 3,
      40..=59 => 2,
      _ => 1,
    };
    let s = (p as f64 / 100.0 * 8.0).round() as i64 + 1;
    (r, s.clamp(1, 9) as u8)
  }
}

/// 数字框写回：空串 / 半截输入 / 负数 / 非数字按 0，超过 `max` 夹住。
///
/// 只有 `min` / `max` 属性是不够的 —— 原生属性只约束提交，不约束输入；不夹住的话
/// 手输 `9999` 会原样进组卷参数。
#[must_use]
pub fn clamp_count(raw: &str, max: u32) -> u32 {
  raw.trim().parse::<u32>().map_or(0, |v| v.min(max))
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::question::{Codes, QuestionType};

  #[test]
  fn pass_percent_differs_by_bank() {
    assert_eq!(ExamRule::of(Bank::A).pass_percent(), 75.0);
    assert_eq!(ExamRule::of(Bank::B).pass_percent(), 75.0);
    assert!((ExamRule::of(Bank::C).pass_percent() - 77.78).abs() < 0.01);
  }

  #[test]
  fn signal_report_maps_percent_to_rs() {
    let score = |correct, total| ExamScore { correct, total };
    // R 五档的边界：90 / 75 / 60 / 40。
    assert_eq!(score(100, 100).signal_report(), (5, 9));
    assert_eq!(score(90, 100).signal_report().0, 5);
    assert_eq!(score(89, 100).signal_report().0, 4);
    assert_eq!(score(75, 100).signal_report().0, 4);
    assert_eq!(score(74, 100).signal_report().0, 3);
    assert_eq!(score(60, 100).signal_report().0, 3);
    assert_eq!(score(59, 100).signal_report().0, 2);
    assert_eq!(score(40, 100).signal_report().0, 2);
    assert_eq!(score(39, 100).signal_report().0, 1);
    // S 线性铺到 1–9，零分是 S1，满分是 S9；没有题目时不除零。
    assert_eq!(score(0, 100).signal_report(), (1, 1));
    assert_eq!(score(50, 100).signal_report(), (2, 5));
    assert_eq!(score(0, 0).signal_report(), (1, 1));
  }

  #[test]
  fn clamp_count_handles_garbage_input() {
    assert_eq!(clamp_count("12", 300), 12);
    assert_eq!(clamp_count("  7 ", 300), 7);
    assert_eq!(clamp_count("9999", 300), 300);
    assert_eq!(clamp_count("", 300), 0);
    assert_eq!(clamp_count("-5", 300), 0);
    assert_eq!(clamp_count("abc", 300), 0);
    assert_eq!(clamp_count("1.5", 300), 0);
    assert_eq!(
      clamp_count("99999999999999999999", 300),
      0,
      "溢出的数当作无效输入"
    );
  }

  fn q(id: usize, kind: QuestionType) -> QuestionItem {
    QuestionItem {
      id: Some(format!("A-{id}")),
      codes: Codes::default(),
      question: format!("q{id}"),
      options: vec![],
      answer_keys: vec!["A".into()],
      kind,
      pages: None,
      image_url: None,
      explanation: None,
    }
  }

  fn lcg() -> impl FnMut() -> f64 {
    let mut s: u64 = 42;
    move || {
      s = s.wrapping_mul(6_364_136_223_846_793_005).wrapping_add(1);
      (s >> 11) as f64 / (1u64 << 53) as f64
    }
  }

  #[test]
  fn picks_by_quota() {
    let mut all: Vec<_> = (0..100).map(|i| q(i, QuestionType::Single)).collect();
    all.extend((100..130).map(|i| q(i, QuestionType::Multiple)));
    let picked = pick_exam(&all, ExamRule::of(Bank::A), &mut lcg());
    assert_eq!(picked.len(), 40);
    assert_eq!(picked.iter().filter(|&&i| all[i].is_multiple()).count(), 8);
    let mut dedup = picked.clone();
    dedup.sort_unstable();
    dedup.dedup();
    assert_eq!(dedup.len(), 40);
  }

  #[test]
  fn fills_up_when_multiples_are_short() {
    let mut all: Vec<_> = (0..50).map(|i| q(i, QuestionType::Single)).collect();
    all.push(q(50, QuestionType::Multiple));
    let picked = pick_exam(&all, ExamRule::of(Bank::A), &mut lcg());
    assert_eq!(picked.len(), 40);
  }

  #[test]
  fn picks_by_category_keeps_quota_and_distribution() {
    // 法规 80 题 + 天线 20 题（均单选），验证按分类占比分配 32 个单选名额。
    let mut all: Vec<_> = (0..80)
      .map(|i| {
        let mut item = q(i, QuestionType::Single);
        item.codes.p = Some("1.1.1".into()); // 法规
        item
      })
      .collect();
    all.extend((0..20).map(|i| {
      let mut item = q(100 + i, QuestionType::Single);
      item.codes.p = Some("3.3.1".into()); // 天线
      item
    }));
    // 8 个多选题（也归入法规），补齐总题数到 40。
    all.extend((0..8).map(|i| {
      let mut item = q(200 + i, QuestionType::Multiple);
      item.codes.p = Some("1.1.1".into());
      item
    }));
    let picked = pick_exam_by_category(&all, ExamRule::of(Bank::A), &mut lcg());
    assert_eq!(picked.len(), 40);
    // 单选里法规：天线 ≈ 4:1（32 个名额 → 约 26:6）。
    let law_singles = picked
      .iter()
      .filter(|&&i| !all[i].is_multiple() && all[i].codes.p.as_deref() == Some("1.1.1"))
      .count();
    assert!(
      (26..=32).contains(&law_singles),
      "law singles {law_singles}"
    );
    let mut dedup = picked.clone();
    dedup.sort_unstable();
    dedup.dedup();
    assert_eq!(dedup.len(), 40);
  }

  #[test]
  fn picks_custom_by_category_and_quota() {
    // 法规 40 单选 + 天线 10 单选 + 5 多选（法规）。
    let mut all: Vec<_> = (0..40)
      .map(|i| {
        let mut item = q(i, QuestionType::Single);
        item.codes.p = Some("1.1.1".into());
        item
      })
      .collect();
    all.extend((0..10).map(|i| {
      let mut item = q(100 + i, QuestionType::Single);
      item.codes.p = Some("3.3.1".into());
      item
    }));
    all.extend((0..5).map(|i| {
      let mut item = q(200 + i, QuestionType::Multiple);
      item.codes.p = Some("1.1.1".into());
      item
    }));
    let paper = CustomPaper {
      singles: 6,
      multiples: 3,
      categories: vec!["法规"],
      minutes: 0,
    };
    let picked = pick_custom(&all, &paper, &mut lcg());
    assert_eq!(picked.len(), 9);
    // 仅来自「法规」分类。
    assert!(
      picked
        .iter()
        .all(|&i| all[i].codes.p.as_deref() == Some("1.1.1"))
    );
    // 单选 / 多选配额符合。
    assert_eq!(picked.iter().filter(|&&i| all[i].is_multiple()).count(), 3);
  }

  #[test]
  fn custom_paper_empty_returns_nothing() {
    let all: Vec<_> = (0..10).map(|i| q(i, QuestionType::Single)).collect();
    let picked = pick_custom(
      &all,
      &CustomPaper {
        singles: 0,
        multiples: 0,
        categories: vec![],
        minutes: 0,
      },
      &mut lcg(),
    );
    assert!(picked.is_empty());
  }

  #[test]
  fn scores_answers() {
    let qs = vec![q(1, QuestionType::Single), q(2, QuestionType::Single)];
    let right = vec!["A".to_owned()];
    let score = ExamScore::calculate(&qs, |_, i| (i == 0).then_some(right.as_slice()));
    assert_eq!(
      score,
      ExamScore {
        correct: 1,
        total: 2
      }
    );
    assert_eq!(score.percent(), 50);
    assert!(!score.is_passed(2));
  }

  #[test]
  fn pick_four_choices_is_unique_and_shuffled() {
    let pool = ["A", "B", "C", "D", "E", "F"];
    let mut rng = lcg();
    for _ in 0..30 {
      let pick = pick_four_choices(&pool, |s| *s, &mut rng).expect("six entries yield 4 options");
      assert!(pick.options.contains(&pick.answer));
      let mut unique = pick.options.to_vec();
      unique.sort_unstable();
      unique.dedup();
      assert_eq!(unique.len(), 4);
    }
  }

  #[test]
  fn excluding_previous_answer_keeps_it_available_as_a_distractor() {
    let pool = ["A", "B", "C", "D"];
    for previous in 0..pool.len() {
      for (slot, answer) in (0..pool.len()).filter(|&i| i != previous).enumerate() {
        let mut draws = [slot as f64 / 3.0, 0.0, 0.25, 0.5, 0.75].into_iter();
        let pick = pick_four_choices_except(&pool, |s| *s, Some(previous), &mut || {
          draws.next().unwrap_or(0.0)
        })
        .unwrap();
        assert_eq!(pick.answer, answer);
        let mut options = pick.options;
        options.sort_unstable();
        assert_eq!(options, [0, 1, 2, 3]);
      }
    }
  }

  #[test]
  fn pick_four_choices_rejects_small_or_constant_pools() {
    let mut rng = lcg();
    assert!(pick_four_choices(&["A", "B", "C"], |s| *s, &mut rng).is_none());
    // 判重键全相同：凑不齐 3 个不同干扰项。
    let same = ["X", "X", "X", "X", "X"];
    let mut zero = || 0.0;
    assert!(pick_four_choices(&same, |s| *s, &mut zero).is_none());
  }
}
