//! 发报与缩语速答：浏览器只负责提供按键时长、随机数和换题时机。

use super::{Target, idx};
use crate::cw_op::CW_ABBREVIATIONS;
use crate::exam::{ChoicePick, pick_four_choices};
use crate::morse::{DIGITS, LETTERS, code_of};
use crate::morse_store::SendStats;

/// 发报的词长和呼号范围比解码练习窄，不能直接复用解码的随机题。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SendTarget {
  Char,
  Word,
  CallSign,
}

impl SendTarget {
  pub const ALL: [Self; 3] = [Self::Char, Self::Word, Self::CallSign];

  pub const fn label(self) -> &'static str {
    match self {
      Self::Char => Target::Single.label(),
      Self::Word => Target::Word.label(),
      Self::CallSign => Target::CallSign.label(),
    }
  }

  fn random_text(self, rng: &mut impl FnMut() -> f64) -> String {
    match self {
      Self::Char | Self::Word => {
        let len = if self == Self::Char {
          1
        } else {
          2 + idx(2, rng)
        };
        (0..len)
          .map(|_| {
            let i = idx(LETTERS.len() + DIGITS.len(), rng);
            if i < LETTERS.len() {
              LETTERS[i].ch
            } else {
              DIGITS[i - LETTERS.len()].ch
            }
          })
          .collect()
      }
      // 个人业余电台呼号：B + 种类 A–H + 分区号 0–9 + 两个字母。
      Self::CallSign => format!(
        "B{}{}{}{}",
        LETTERS[idx(8, rng)].ch,
        DIGITS[idx(DIGITS.len(), rng)].ch,
        LETTERS[idx(LETTERS.len(), rng)].ch,
        LETTERS[idx(LETTERS.len(), rng)].ch,
      ),
    }
  }
}

/// 本次拍发的按键时值，单位为毫秒。
#[derive(Debug, Clone, Copy, Default)]
pub struct KeyingStats {
  dot_sum: f64,
  dot_sum2: f64,
  dot_n: u32,
  dash_sum: f64,
  dash_n: u32,
}

impl KeyingStats {
  fn record(&mut self, ms: f64) -> char {
    if ms < 200.0 {
      // 同一时钟刻度内按下又松开仍是点，但不能用零时长估计速度。
      if ms > 0.0 {
        self.dot_sum += ms;
        self.dot_sum2 += ms * ms;
        self.dot_n += 1;
      }
      '.'
    } else {
      self.dash_sum += ms;
      self.dash_n += 1;
      '-'
    }
  }

  fn mean_dot(self) -> Option<f64> {
    (self.dot_n > 0).then(|| self.dot_sum / f64::from(self.dot_n))
  }

  pub fn wpm(self) -> Option<f64> {
    Some(1200.0 / self.mean_dot()?)
  }

  /// 点划比例越接近 1:3、点长越一致，得分越接近 100。
  pub fn rhythm_score(self) -> Option<f64> {
    let mean = self.mean_dot()?;
    if self.dash_n == 0 {
      return None;
    }
    let ratio = (self.dash_sum / f64::from(self.dash_n)) / mean;
    let variance = (self.dot_sum2 / f64::from(self.dot_n) - mean * mean).max(0.0);
    let cv = variance.sqrt() / mean;
    Some((100.0 - (ratio - 3.0).abs() * 30.0 - cv * 60.0).clamp(0.0, 100.0))
  }
}

/// 一道发报题。连拍只识别点划，不要求用户用停顿分隔字符。
#[derive(Debug)]
pub struct SendRound {
  target: String,
  expected: String,
  marks: String,
  keying: KeyingStats,
  feedback: Option<bool>,
}

impl Default for SendRound {
  fn default() -> Self {
    Self::new("A".to_owned())
  }
}

impl SendRound {
  fn new(target: String) -> Self {
    Self {
      expected: target.chars().filter_map(code_of).collect(),
      target,
      marks: String::new(),
      keying: KeyingStats::default(),
      feedback: None,
    }
  }

  pub fn random(kind: SendTarget, rng: &mut impl FnMut() -> f64) -> Self {
    Self::new(kind.random_text(rng))
  }

  pub fn target(&self) -> &str {
    &self.target
  }

  pub fn expected(&self) -> &str {
    &self.expected
  }

  pub fn marks(&self) -> &str {
    &self.marks
  }

  pub fn keying(&self) -> KeyingStats {
    self.keying
  }

  pub fn feedback(&self) -> Option<bool> {
    self.feedback
  }

  pub fn record(&mut self, ms: f64) {
    if ms.is_finite() && ms >= 0.0 {
      self.marks.push(self.keying.record(ms));
      self.feedback = None;
    }
  }

  pub fn clear(&mut self) {
    self.marks.clear();
    self.keying = KeyingStats::default();
    self.feedback = None;
  }

  pub fn can_judge(&self) -> bool {
    !self.marks.is_empty() && self.feedback.is_none()
  }

  /// 空记录或同一份拍发记录已判过时返回 `None`，不改变成绩。
  pub fn judge(&mut self, stats: &mut SendStats, streak: &mut usize) -> Option<bool> {
    if !self.can_judge() {
      return None;
    }
    let ok = self.marks == self.expected;
    if ok {
      stats.correct += 1;
      *streak += 1;
      stats.best_streak = stats.best_streak.max(*streak);
    } else {
      stats.wrong += 1;
      *streak = 0;
    }
    self.feedback = Some(ok);
    self.feedback
  }
}

/// 发报正确率（百分比），未判过题时显示 0。
pub fn send_accuracy(stats: &SendStats) -> f64 {
  stats.correct as f64 / (stats.correct + stats.wrong).max(1) as f64 * 100.0
}

/// 缩语速答的选项和作答都用原表下标，避免把洗牌后的序号当成答案。
#[derive(Debug)]
pub struct AbbrevQuiz {
  pub pick: ChoicePick,
  pub chosen: Option<usize>,
  pub correct: usize,
  pub wrong: usize,
}

impl AbbrevQuiz {
  fn draw(rng: &mut impl FnMut() -> f64) -> ChoicePick {
    // 随机源退化时仍给出四个不同含义，不能只剩下正确答案。
    pick_four_choices(CW_ABBREVIATIONS, |&(_, meaning)| meaning, rng).unwrap_or(ChoicePick {
      answer: 0,
      options: [0, 1, 2, 3],
    })
  }

  pub fn new(rng: &mut impl FnMut() -> f64) -> Self {
    Self {
      pick: Self::draw(rng),
      chosen: None,
      correct: 0,
      wrong: 0,
    }
  }

  pub fn advance(&mut self, rng: &mut impl FnMut() -> f64) {
    self.pick = Self::draw(rng);
    self.chosen = None;
  }

  pub fn feedback(&self) -> Option<bool> {
    self.chosen.map(|idx| idx == self.pick.answer)
  }

  /// 仅在首次选中本题有效选项时计分、请求自动换题。
  pub fn choose(&mut self, idx: usize) -> bool {
    if self.chosen.is_some() || !self.pick.options.contains(&idx) {
      return false;
    }
    self.chosen = Some(idx);
    if idx == self.pick.answer {
      self.correct += 1;
    } else {
      self.wrong += 1;
    }
    true
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn send_targets_cover_the_original_ranges() {
    let mut first = || 0.0;
    let mut last = || 0.999;
    assert_eq!(SendRound::default().target(), "A");
    assert_eq!(
      SendRound::random(SendTarget::Char, &mut first).target(),
      "A"
    );
    assert_eq!(SendRound::random(SendTarget::Char, &mut last).target(), "9");
    let word = SendRound::random(SendTarget::Word, &mut first);
    assert_eq!((word.target(), word.expected()), ("AA", ".-.-"));
    assert_eq!(
      SendRound::random(SendTarget::Word, &mut last).target(),
      "999"
    );
    assert_eq!(SendTarget::CallSign.random_text(&mut first), "BA0AA");
    assert_eq!(SendTarget::CallSign.random_text(&mut last), "BH9ZZ");
  }

  #[test]
  fn keying_threshold_and_unmeasurable_dots() {
    let mut round = SendRound::default();
    round.record(200.0);
    round.record(0.0);
    assert_eq!(round.keying().wpm(), None);
    assert_eq!(round.keying().rhythm_score(), None);
    round.record(199.0);
    assert_eq!(round.marks(), "-..");
    assert_eq!(round.keying().wpm(), Some(1200.0 / 199.0));
  }

  #[test]
  fn rhythm_penalizes_ratio_and_dot_variation() {
    let mut round = SendRound::default();
    round.record(100.0);
    assert_eq!(round.keying().wpm(), Some(12.0));
    assert_eq!(round.keying().rhythm_score(), None);
    round.record(300.0);
    assert_eq!(round.keying().rhythm_score(), Some(100.0));
    round.clear();
    round.record(50.0);
    round.record(150.0);
    round.record(200.0);
    assert_eq!(round.keying().rhythm_score(), Some(40.0));
    round.record(2000.0);
    assert_eq!(round.keying().rhythm_score(), Some(0.0));
  }

  #[test]
  fn send_grades_each_recording_once_and_keeps_best_streak() {
    let mut round = SendRound::default();
    let mut stats = SendStats::default();
    let mut streak = 0;
    assert_eq!(send_accuracy(&stats), 0.0);
    assert_eq!(round.judge(&mut stats, &mut streak), None);
    round.record(100.0);
    round.record(300.0);
    assert_eq!(round.judge(&mut stats, &mut streak), Some(true));
    assert_eq!(round.judge(&mut stats, &mut streak), None);
    assert_eq!((stats.correct, streak, stats.best_streak), (1, 1, 1));
    round.clear();
    assert_eq!(round.marks(), "");
    assert_eq!(round.feedback(), None);
    assert_eq!(round.keying().wpm(), None);
    round.record(100.0);
    assert_eq!(round.judge(&mut stats, &mut streak), Some(false));
    assert_eq!(round.judge(&mut stats, &mut streak), None);
    assert_eq!((stats.wrong, streak, stats.best_streak), (1, 0, 1));
    assert_eq!(send_accuracy(&stats), 50.0);
    round.record(300.0);
    assert_eq!(round.feedback(), None);
    assert_eq!(round.judge(&mut stats, &mut streak), Some(true));
  }

  #[test]
  fn abbrev_shuffles_unique_meanings_and_grades_only_the_first_choice() {
    let mut draws = [0.45, 0.45, 0.15, 0.25, 0.35, 0.0, 0.0, 0.0].into_iter();
    let mut quiz = AbbrevQuiz::new(&mut || draws.next().unwrap());
    assert_eq!(quiz.pick.answer, 4);
    assert_eq!(quiz.pick.options, [1, 2, 3, 4]);
    assert!(!quiz.choose(0));
    assert!(quiz.choose(1));
    assert!(!quiz.choose(4));
    assert_eq!(quiz.feedback(), Some(false));
    assert_eq!((quiz.correct, quiz.wrong), (0, 1));
    quiz.advance(&mut || 0.0);
    assert_eq!(quiz.feedback(), None);
    assert_eq!(quiz.pick.options, [0, 1, 2, 3]);
    assert!(quiz.choose(quiz.pick.answer));
    assert_eq!(quiz.feedback(), Some(true));
    assert_eq!((quiz.correct, quiz.wrong), (1, 1));
  }
}
