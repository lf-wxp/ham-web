//! 简语速查的数据口径：三组划分、关键字筛选与四选一出题。
//!
//! 页面只负责渲染，分组规则与出题顺序放在这里，像素风与现代风共用同一份实现；
//! 随机源由调用方传入（`Math.random` 在 `crates/app`，测试里传固定序列）。

use crate::exam::shuffle_in_place;
use crate::glossary::GlossaryEntry;

/// 简语在术语表里的分类 key。
pub const SLANG_CATEGORY: &str = "用语";

/// 简语三组：三字母 Q 码 / 其余 ASCII 缩语 / 非 ASCII 通联用语。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SlangGroup {
  QCode,
  Abbrev,
  Phrase,
}

impl SlangGroup {
  /// 三组的固定顺序（页面按它排列词典）。
  pub const ALL: [Self; 3] = [Self::QCode, Self::Abbrev, Self::Phrase];

  /// 按术语本身划分：三字母且以 Q 开头（全 ASCII）→ Q 简语；其余 ASCII → 缩语；
  /// 含非 ASCII 字符 → 通联用语。
  #[must_use]
  pub fn of_term(term: &str) -> Self {
    if term.len() == 3 && term.starts_with('Q') && term.is_ascii() {
      Self::QCode
    } else if term.is_ascii() {
      Self::Abbrev
    } else {
      Self::Phrase
    }
  }

  /// 按词条划分，口径同 [`SlangGroup::of_term`]。
  #[must_use]
  pub fn of(entry: &GlossaryEntry) -> Self {
    Self::of_term(&entry.term)
  }
}

/// 是否属于「简语」词表（术语表里只有「用语」这一分类进本页）。
#[must_use]
pub fn is_slang(entry: &GlossaryEntry) -> bool {
  entry.category_key() == SLANG_CATEGORY
}

/// 在词条表中筛选指定分组、匹配关键字 `query_lower`（已 trim 并转小写）的词条下标；
/// `common_only` 为真时只保留「常用」词条。结果保持词表原顺序，不按匹配度重排。
#[must_use]
pub fn filter_indices(
  entries: &[GlossaryEntry],
  query_lower: &str,
  group: SlangGroup,
  common_only: bool,
) -> Vec<usize> {
  entries
    .iter()
    .enumerate()
    .filter(|(_, e)| is_slang(e) && SlangGroup::of(e) == group)
    .filter(|(_, e)| !common_only || e.common)
    .filter_map(|(i, e)| e.match_rank(query_lower).map(|_| i))
    .collect()
}

/// 练习池：22 条「常用」Q 简语（三字母、Q 开头、ASCII、`common`）。
#[must_use]
pub fn common_qcode_pool(entries: &[GlossaryEntry]) -> Vec<&GlossaryEntry> {
  entries
    .iter()
    .filter(|e| is_slang(e) && e.common && SlangGroup::of(e) == SlangGroup::QCode)
    .collect()
}

/// 一道四选一题：题面、四个选项与正确项（选项已打乱）。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ChoiceQuestion {
  pub prompt: String,
  pub options: Vec<String>,
  pub answer: String,
}

/// 从池里抽一道四选一题。`prompt_of` 决定题面取哪个字段，`option_of` 决定选项取哪个字段；
/// 干扰项去重且不与正确项文本相同。池不足 4 条或凑不齐 4 个不同选项时返回 `None`。
fn build_question(
  pool: &[&GlossaryEntry],
  prompt_of: impl Fn(&GlossaryEntry) -> String,
  option_of: impl Fn(&GlossaryEntry) -> String,
  rng: &mut impl FnMut() -> f64,
) -> Option<ChoiceQuestion> {
  if pool.len() < 4 {
    return None;
  }
  let ans_idx = ((rng() * pool.len() as f64) as usize).min(pool.len() - 1);
  let answer = option_of(pool[ans_idx]);
  let mut options = vec![answer.clone()];
  let mut guard = 0;
  while options.len() < 4 && guard < 200 {
    guard += 1;
    let di = ((rng() * pool.len() as f64) as usize).min(pool.len() - 1);
    if di == ans_idx {
      continue;
    }
    let text = option_of(pool[di]);
    if text != answer && !options.contains(&text) {
      options.push(text);
    }
  }
  if options.len() < 4 {
    return None;
  }
  shuffle_in_place(&mut options, rng);
  Some(ChoiceQuestion {
    prompt: prompt_of(pool[ans_idx]),
    options,
    answer,
  })
}

/// Q → 含义：题面是简语，选项是释义。
#[must_use]
pub fn qcode_question(
  pool: &[&GlossaryEntry],
  rng: &mut impl FnMut() -> f64,
) -> Option<ChoiceQuestion> {
  build_question(pool, |e| e.term.clone(), |e| e.desc.clone(), rng)
}

/// 含义 → Q：题面是释义，选项是简语。
#[must_use]
pub fn qcode_reverse_question(
  pool: &[&GlossaryEntry],
  rng: &mut impl FnMut() -> f64,
) -> Option<ChoiceQuestion> {
  build_question(pool, |e| e.desc.clone(), |e| e.term.clone(), rng)
}

#[cfg(test)]
mod tests {
  use super::*;

  fn entry(term: &str, desc: &str, category: Option<&str>, common: bool) -> GlossaryEntry {
    GlossaryEntry {
      term: term.to_owned(),
      abbr: None,
      en: None,
      category: category.map(ToOwned::to_owned),
      desc: desc.to_owned(),
      aliases: Vec::new(),
      see: None,
      inject: false,
      common,
    }
  }

  fn fixture() -> Vec<GlossaryEntry> {
    vec![
      entry("QRA", "台名", Some(SLANG_CATEGORY), true),
      entry("QRZ", "谁在呼叫我", Some(SLANG_CATEGORY), true),
      entry("QSB", "信号衰落", Some(SLANG_CATEGORY), false),
      entry("73", "良好祝愿", Some(SLANG_CATEGORY), true),
      entry("CQ", "普遍呼叫", Some(SLANG_CATEGORY), false),
      entry("字母解释法", "用单词代表字母", Some(SLANG_CATEGORY), true),
      entry("驻波比", "匹配程度", Some("天线"), true),
    ]
  }

  #[test]
  fn groups_by_term_shape() {
    assert_eq!(SlangGroup::of_term("QRA"), SlangGroup::QCode);
    assert_eq!(SlangGroup::of_term("73"), SlangGroup::Abbrev);
    assert_eq!(SlangGroup::of_term("字母解释法"), SlangGroup::Phrase);
  }

  #[test]
  fn filters_by_group_common_and_query() {
    let entries = fixture();
    assert_eq!(
      filter_indices(&entries, "", SlangGroup::QCode, true),
      vec![0, 1]
    );
    assert_eq!(
      filter_indices(&entries, "", SlangGroup::QCode, false),
      vec![0, 1, 2]
    );
    assert_eq!(
      filter_indices(&entries, "", SlangGroup::Abbrev, true),
      vec![3]
    );
    assert_eq!(
      filter_indices(&entries, "", SlangGroup::Phrase, true),
      vec![5]
    );
    // 搜索按 term / desc 命中，仍保持词表顺序。
    assert_eq!(
      filter_indices(&entries, "q", SlangGroup::QCode, false),
      vec![0, 1, 2]
    );
    assert_eq!(
      filter_indices(&entries, "call", SlangGroup::QCode, false),
      Vec::<usize>::new()
    );
  }

  #[test]
  fn pool_is_common_qcodes_only() {
    let entries = fixture();
    let pool = common_qcode_pool(&entries);
    assert_eq!(
      pool.iter().map(|e| e.term.as_str()).collect::<Vec<_>>(),
      vec!["QRA", "QRZ"]
    );
  }

  fn sequence() -> impl FnMut() -> f64 {
    let values = [0.05, 0.27, 0.51, 0.73, 0.91];
    let mut i = 0usize;
    move || {
      let v = values[i % values.len()];
      i += 1;
      v
    }
  }

  #[test]
  fn builds_four_unique_options() {
    let entries = fixture();
    let pool = [
      &entries[0],
      &entries[1],
      &entries[2],
      &entries[3],
      &entries[4],
    ];
    let mut rng = sequence();
    let q = qcode_question(&pool, &mut rng).expect("four options");
    assert_eq!(q.options.len(), 4);
    assert!(q.options.contains(&q.answer));
    let unique: std::collections::BTreeSet<_> = q.options.iter().collect();
    assert_eq!(unique.len(), 4);
    // 题面取简语，答案取释义。
    assert!(["QRA", "QRZ", "QSB", "73", "CQ"].contains(&q.prompt.as_str()));
    assert!(pool.iter().any(|e| e.desc == q.answer));

    let mut rng = sequence();
    let r = qcode_reverse_question(&pool, &mut rng).expect("four options");
    assert_eq!(r.options.len(), 4);
    assert!(r.options.contains(&r.answer));
    // 反向题的题面是释义，选项是简语。
    assert!(pool.iter().any(|e| e.desc == r.prompt));
    assert!(["QRA", "QRZ", "QSB", "73", "CQ"].contains(&r.answer.as_str()));
  }

  #[test]
  fn group_boundaries() {
    // 三字母才算 Q 简语：太短、太长都落到缩语。
    assert_eq!(SlangGroup::of_term("QR"), SlangGroup::Abbrev);
    assert_eq!(SlangGroup::of_term("QRAA"), SlangGroup::Abbrev);
    // 必须以大写 Q 开头；小写、非 Q 开头的三字母不算。
    assert_eq!(SlangGroup::of_term("qra"), SlangGroup::Abbrev);
    assert_eq!(SlangGroup::of_term("CQD"), SlangGroup::Abbrev);
    // 含非 ASCII 的一律是通联用语，哪怕以 Q 开头、UTF-8 字节数恰好为 3（`Q` + 2 字节的 é）。
    assert_eq!("Qé".len(), 3);
    assert_eq!(SlangGroup::of_term("Qé"), SlangGroup::Phrase);
    assert_eq!(SlangGroup::of_term("Q码"), SlangGroup::Phrase);
    assert_eq!(SlangGroup::of_term(""), SlangGroup::Abbrev);
  }

  #[test]
  fn non_slang_entries_are_excluded_everywhere() {
    let entries = fixture();
    // 「驻波比」属于别的分类：不进任何一组，也不进练习池。
    for group in SlangGroup::ALL {
      assert!(!filter_indices(&entries, "", group, false).contains(&6));
    }
    assert!(
      common_qcode_pool(&entries)
        .iter()
        .all(|e| e.term != "驻波比")
    );
  }

  #[test]
  fn duplicate_choices_cannot_fill_four_options() {
    // 四条的释义两两相同：凑不出四个不同选项，必须返回 None 而不是给出少于 4 项的题。
    let entries = [
      entry("QRA", "同一释义", Some(SLANG_CATEGORY), true),
      entry("QRB", "同一释义", Some(SLANG_CATEGORY), true),
      entry("QRC", "同一释义", Some(SLANG_CATEGORY), true),
      entry("QRD", "同一释义", Some(SLANG_CATEGORY), true),
    ];
    let pool: Vec<&GlossaryEntry> = entries.iter().collect();
    let mut rng = sequence();
    assert!(qcode_question(&pool, &mut rng).is_none());
    // 反向题的选项是简语，互不相同，仍然可以出题。
    let mut rng = sequence();
    assert!(qcode_reverse_question(&pool, &mut rng).is_some());
  }

  #[test]
  fn rng_at_upper_bound_stays_in_range() {
    let entries = fixture();
    let pool = [
      &entries[0],
      &entries[1],
      &entries[2],
      &entries[3],
      &entries[4],
    ];
    // 随机源恰好返回 1.0（越界边缘）也不能 panic。
    let mut rng = || 1.0;
    let _ = qcode_question(&pool, &mut rng);
  }

  #[test]
  fn pool_shorter_than_four_has_no_question() {
    let entries = fixture();
    let pool = [&entries[0]];
    let mut rng = sequence();
    assert!(qcode_question(&pool, &mut rng).is_none());
  }
}
