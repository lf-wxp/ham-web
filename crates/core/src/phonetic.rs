//! ITU 语音字母表（字母解释法）：用固定单词代表字母，避免话音通联中听错。
//!
//! 读音提示采用 ITU 官方拼读，按音节以空格分隔，如 `A` → `Alfa`（AL FAH）。
//! 数据不标重音，页面按音节展示为 `AL · FAH`，不声称大写即重读。

use crate::exam::pick_four_choices;

/// 一个语音字母。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PhoneticEntry {
  /// 字母。
  pub letter: &'static str,
  /// 代表单词。
  pub word: &'static str,
  /// 读音提示（全大写，按音节以空格分隔，不标重音）。
  pub pronunciation: &'static str,
}

const fn ph(
  letter: &'static str,
  word: &'static str,
  pronunciation: &'static str,
) -> PhoneticEntry {
  PhoneticEntry {
    letter,
    word,
    pronunciation,
  }
}

/// A–Z 的语音字母表。
pub const PHONETIC: &[PhoneticEntry] = &[
  ph("A", "Alfa", "AL FAH"),
  ph("B", "Bravo", "BRAH VOH"),
  ph("C", "Charlie", "CHAR LEE"),
  ph("D", "Delta", "DELL TAH"),
  ph("E", "Echo", "ECK OH"),
  ph("F", "Foxtrot", "FOKS TROT"),
  ph("G", "Golf", "GOLF"),
  ph("H", "Hotel", "HOH TELL"),
  ph("I", "India", "IN DEE AH"),
  ph("J", "Juliett", "JEW LEE ETT"),
  ph("K", "Kilo", "KEY LOH"),
  ph("L", "Lima", "LEE MAH"),
  ph("M", "Mike", "MIKE"),
  ph("N", "November", "NO VEM BER"),
  ph("O", "Oscar", "OSS CAH"),
  ph("P", "Papa", "PAH PAH"),
  ph("Q", "Quebec", "KEH BECK"),
  ph("R", "Romeo", "ROW ME OH"),
  ph("S", "Sierra", "SEE AIR RAH"),
  ph("T", "Tango", "TANG GO"),
  ph("U", "Uniform", "YOU NEE FORM"),
  ph("V", "Victor", "VIK TAH"),
  ph("W", "Whiskey", "WISS KEY"),
  ph("X", "X-ray", "ECKS RAY"),
  ph("Y", "Yankee", "YANG KEY"),
  ph("Z", "Zulu", "ZOO LOO"),
];

/// 按字母查找语音单词（如 `A` → `Alfa`）。
#[must_use]
pub fn word_of(letter: &str) -> Option<&'static str> {
  PHONETIC.iter().find(|e| e.letter == letter).map(|e| e.word)
}

/// 读音按音节展示：`AL FAH` → `AL · FAH`。
#[must_use]
pub fn syllable_hint(pronunciation: &str) -> String {
  pronunciation
    .split_whitespace()
    .collect::<Vec<_>>()
    .join(" · ")
}

/// 一道听辨题：随机抽 1 个字母作答案，再取 3 个不同干扰字母并洗牌。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct PhoneticQuestion {
  /// 正确字母（如 `B`）。
  pub answer: &'static str,
  /// 正确字母的代表单词（如 `Bravo`）；朗读与答后映射都用它。
  pub word: &'static str,
  /// 4 个选项字母（含正确答案，已洗牌）。
  pub options: Vec<&'static str>,
}

/// 抽一道 4 选 1 听辨题。
///
/// `rng` 返回 `[0, 1)`；表不足 4 条或抽不出 3 个不同干扰项时返回 `None`。
#[must_use]
pub fn next_question(rng: &mut impl FnMut() -> f64) -> Option<PhoneticQuestion> {
  let pick = pick_four_choices(PHONETIC, |entry| entry.letter, rng)?;
  let answer = &PHONETIC[pick.answer];
  let options = pick
    .options
    .into_iter()
    .map(|index| PHONETIC[index].letter)
    .collect();
  Some(PhoneticQuestion {
    answer: answer.letter,
    word: answer.word,
    options,
  })
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn alphabet_is_complete() {
    assert_eq!(PHONETIC.len(), 26);
    let letters: Vec<&str> = PHONETIC.iter().map(|e| e.letter).collect();
    for (i, expect) in ('A'..='Z').enumerate() {
      assert_eq!(letters[i], expect.to_string(), "第 {i} 个字母应为 {expect}");
    }
  }

  #[test]
  fn entries_are_non_empty() {
    for e in PHONETIC {
      assert!(!e.word.is_empty());
      assert!(!e.pronunciation.is_empty());
    }
  }

  #[test]
  fn spot_checks() {
    assert_eq!(PHONETIC[0].word, "Alfa");
    assert_eq!(PHONETIC[25].word, "Zulu");
    assert_eq!(PHONETIC[9].word, "Juliett");
  }

  #[test]
  fn syllable_hint_joins_syllables() {
    assert_eq!(syllable_hint("AL FAH"), "AL · FAH");
    assert_eq!(syllable_hint("NO VEM BER"), "NO · VEM · BER");
    assert_eq!(syllable_hint("GOLF"), "GOLF");
  }

  #[test]
  fn question_has_four_unique_options_with_word() {
    let mut state = 0u64;
    let mut rng = || {
      state = state
        .wrapping_mul(6364136223846793005)
        .wrapping_add(1442695040888963407);
      ((state >> 11) as f64) / ((1u64 << 53) as f64)
    };
    for _ in 0..50 {
      let q = next_question(&mut rng).expect("26 entries yield a question");
      assert_eq!(q.options.len(), 4);
      assert!(q.options.contains(&q.answer));
      let unique: std::collections::BTreeSet<_> = q.options.iter().copied().collect();
      assert_eq!(unique.len(), 4);
      assert_eq!(
        q.word,
        word_of(q.answer).expect("answer comes from PHONETIC")
      );
    }
  }

  #[test]
  fn question_rng_at_upper_bound_stays_in_range() {
    let values = [1.0, 0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8];
    let mut i = 0;
    let mut rng = || {
      let v = values[i % values.len()];
      i += 1;
      v
    };
    let q = next_question(&mut rng).expect("clamped index still builds");
    assert_eq!(q.options.len(), 4);
    assert!(q.options.contains(&q.answer));
    assert_eq!(q.answer, PHONETIC[PHONETIC.len() - 1].letter);
  }
}
