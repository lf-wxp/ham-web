//! 持久化错题本与累计答题统计。
//!
//! - 错题以题目内容指纹的短哈希为 key，与题号、题库、版本无关，A/B/C 重合题只记一条；
//! - 每条错题保存题目快照，题库更新或下线后仍可复习；
//! - 复习间隔按 SM-2 思路自适应：答错立即待复习并降低难度系数（ease），答对后
//!   第一次隔 1 天，之后按「上次间隔与实际间隔的较大者 × ease」增长（上限 60 天）；
//!   连续答对 [`MistakeRecord::target_streak`] 次（一般 [`MASTER_STREAK`] 次，
//!   反复答错的题最多 [`MAX_TARGET_STREAK`] 次）视为掌握并移出错题本。

use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet};

use serde::{Deserialize, Serialize};

use crate::bank::Bank;
use crate::categories::top_of;
use crate::fingerprint::fingerprint;
use crate::question::QuestionItem;

/// 连续答对多少次后移出错题本（答错不超过 2 次的题）。
pub const MASTER_STREAK: u8 = 3;
/// 反复答错的题最多需要连续答对的次数。
pub const MAX_TARGET_STREAK: u8 = 5;
/// 初始难度系数。
pub const DEFAULT_EASE: f64 = 2.5;
/// 难度系数下限。
pub const MIN_EASE: f64 = 1.3;
/// 每次答错扣减的难度系数。
const EASE_PENALTY: f64 = 0.2;
/// 复习间隔上限（天）。
const MAX_INTERVAL_DAYS: f64 = 60.0;
/// 错题本最多保留的条数（超出时丢弃最久未答错的）。
pub const MAX_RECORDS: usize = 1000;
/// 一天的毫秒数（页面按天分档 / 算日期时共用，不各自再写一份）。
pub const DAY_MS: i64 = 24 * 60 * 60 * 1000;

const fn default_ease() -> f64 {
  DEFAULT_EASE
}

/// 错因选项：(key, 中文名)。用于答错后的自评标注，便于按错因聚类复习。
pub const WRONG_CAUSES: &[(&str, &str)] = &[
  ("memory", "知识点没记住"),
  ("careless", "审题看错"),
  ("distractor", "被干扰项迷惑"),
  ("confused", "记混了概念"),
];

/// 题目的稳定 key：内容指纹的 FNV-1a 64 位哈希（16 位十六进制）。
#[must_use]
pub fn question_key(q: &QuestionItem) -> String {
  let mut hash: u64 = 0xcbf2_9ce4_8422_2325;
  for b in fingerprint(q).bytes() {
    hash ^= u64::from(b);
    hash = hash.wrapping_mul(0x0100_0000_01b3);
  }
  format!("{hash:016x}")
}

/// 一条错题记录。
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MistakeRecord {
  /// [`question_key`]。
  pub key: String,
  /// 题目快照。
  pub question: QuestionItem,
  /// 最近一次答错时的作答（闪卡自评「不会」时为空）。
  pub my_answer: Vec<String>,
  /// 累计答错次数。
  pub wrong_count: u32,
  /// 当前连续答对次数。
  pub streak: u8,
  /// 最近一次答错时间（毫秒时间戳）。
  pub last_wrong_ms: i64,
  /// 下次复习时间（毫秒时间戳）。
  pub due_ms: i64,
  /// 在哪些题库中答错过（A/B/C 重合题可能有多个）。
  #[serde(default)]
  pub banks: BTreeSet<Bank>,
  /// 难度系数：越小间隔增长越慢（旧记录按初始值）。
  #[serde(default = "default_ease")]
  pub ease: f64,
  /// 当前复习间隔（天），答错后归零。
  #[serde(default)]
  pub interval_days: f64,
  /// 最近一次作答时间（旧记录为 0，按最近答错时间计）。
  #[serde(default)]
  pub last_review_ms: i64,
  /// 错因（用户自评，`WRONG_CAUSES` 中的 key；空为未标注）。
  #[serde(default)]
  pub cause: Option<String>,
}

impl MistakeRecord {
  /// 需要连续答对多少次才算掌握：答错 3 次起每多错一次加 1，最多 [`MAX_TARGET_STREAK`]。
  #[must_use]
  pub fn target_streak(&self) -> u8 {
    let extra = self
      .wrong_count
      .saturating_sub(2)
      .min(u32::from(MAX_TARGET_STREAK - MASTER_STREAK));
    MASTER_STREAK + u8::try_from(extra).unwrap_or(0)
  }

  fn last_review(&self) -> i64 {
    if self.last_review_ms > 0 {
      self.last_review_ms
    } else {
      self.last_wrong_ms
    }
  }

  /// 答对后计算下次间隔（天）：首次 1 天；之后取上次间隔与实际间隔的较大者乘以 ease，
  /// 提前复习不会让间隔缩短，按时复习则正常增长。
  fn next_interval(&self, now_ms: i64) -> f64 {
    if self.interval_days <= 0.0 {
      return 1.0;
    }
    #[allow(clippy::cast_precision_loss)]
    let elapsed = (now_ms - self.last_review()).max(0) as f64 / DAY_MS as f64;
    (self.interval_days.max(elapsed) * self.ease).clamp(1.0, MAX_INTERVAL_DAYS)
  }

  /// 是否到了复习时间。
  #[must_use]
  pub const fn is_due(&self, now_ms: i64) -> bool {
    self.due_ms <= now_ms
  }

  /// 是否属于某题库；旧记录没有 `banks` 时按题目快照的 ID 前缀判断。
  #[must_use]
  pub fn in_bank(&self, bank: Bank) -> bool {
    if self.banks.is_empty() {
      Bank::of_id(self.question.id_str()) == bank
    } else {
      self.banks.contains(&bank)
    }
  }
}

/// 一次作答对错题本的影响。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RecordOutcome {
  /// 答错，已加入或更新错题。
  Wrong,
  /// 答对了错题本里的题：当前连续答对次数、掌握所需次数、距下次复习的天数。
  Progressed {
    streak: u8,
    target: u8,
    next_days: u16,
  },
  /// 连续答对达标，已移出错题本。
  Mastered,
  /// 答对且不在错题本中。
  Correct,
}

/// 错题本。
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct MistakeBook {
  pub records: Vec<MistakeRecord>,
}

impl MistakeBook {
  /// 按当前排版规则重新计算每条记录的 key（题库归一化后调用，幂等）。
  ///
  /// key 是内容指纹的哈希，题面排版一变历史 key 就失效。记录里存了题目快照，
  /// 于是可以：① 把快照文本也归一化（显示一致）；② 用快照重算 key（历史进度不丢）。
  /// 同一道题的两个指纹变体若都留过记录，合并为一条：错次数累加、到期时间取早、
  /// 最近答错时间取近、题库集合取并集。
  ///
  /// 返回发生变化（文本或 key 被改写、或被合并掉）的记录条数。
  pub fn rekey(&mut self) -> usize {
    let mut rewritten = 0usize;
    for record in &mut self.records {
      let before = record.key.clone();
      let text_changed = crate::typography::normalize_question(&mut record.question);
      let key = question_key(&record.question);
      let key_changed = key != before;
      if key_changed {
        record.key = key;
      }
      // 文本变或 key 变只算一条记录，避免对同一条记录重复计数。
      if text_changed || key_changed {
        rewritten += 1;
      }
    }

    // 按 key 建索引去重：逐条在 `merged` 里线性查找是 O(n²)，1000 条（上限）就是 50 万次比较，
    // 而 rekey 在每次读错题本时都要跑一遍（应用侧另有缓存，但首次读取仍要付这一次）。
    let mut merged: Vec<MistakeRecord> = Vec::with_capacity(self.records.len());
    let mut index: HashMap<String, usize> = HashMap::with_capacity(self.records.len());
    for record in self.records.drain(..) {
      match index.get(&record.key).map(|&i| &mut merged[i]) {
        None => {
          index.insert(record.key.clone(), merged.len());
          merged.push(record);
        }
        Some(keep) => {
          // 两个变体各自记过答错次数，合并时累加
          keep.wrong_count = keep.wrong_count.saturating_add(record.wrong_count);
          keep.streak = keep.streak.max(record.streak);
          keep.last_wrong_ms = keep.last_wrong_ms.max(record.last_wrong_ms);
          keep.last_review_ms = keep.last_review_ms.max(record.last_review_ms);
          keep.due_ms = keep.due_ms.min(record.due_ms);
          keep.interval_days = keep.interval_days.max(record.interval_days);
          keep.ease = f64::min(keep.ease, record.ease);
          keep.banks.extend(record.banks);
          if keep.cause.is_none() {
            keep.cause = record.cause;
          }
          if keep.my_answer.is_empty() {
            keep.my_answer = record.my_answer;
          }
          rewritten += 1;
        }
      }
    }
    self.records = merged;
    rewritten
  }

  /// 记录一次作答（`answer` 为空视为未作答，不做处理）。
  pub fn record(
    &mut self,
    q: &QuestionItem,
    answer: &[String],
    now_ms: i64,
  ) -> Option<RecordOutcome> {
    if answer.is_empty() {
      return None;
    }
    let correct = q.is_answer_correct(answer);
    Some(self.record_result(q, correct, answer, now_ms))
  }

  /// 记录一次自评结果（闪卡「会 / 不会」）。
  pub fn record_result(
    &mut self,
    q: &QuestionItem,
    correct: bool,
    answer: &[String],
    now_ms: i64,
  ) -> RecordOutcome {
    let key = question_key(q);
    let bank = Bank::of_id(q.id_str());
    let pos = self.records.iter().position(|r| r.key == key);
    if !correct {
      match pos {
        Some(i) => {
          let r = &mut self.records[i];
          if r.banks.is_empty() {
            r.banks.insert(Bank::of_id(r.question.id_str()));
          }
          r.banks.insert(bank);
          r.question = q.clone();
          r.my_answer = answer.to_vec();
          r.wrong_count += 1;
          r.streak = 0;
          r.last_wrong_ms = now_ms;
          r.last_review_ms = now_ms;
          r.due_ms = now_ms;
          r.ease = (r.ease - EASE_PENALTY).max(MIN_EASE);
          r.interval_days = 0.0;
        }
        None => {
          self.records.push(MistakeRecord {
            key,
            question: q.clone(),
            my_answer: answer.to_vec(),
            wrong_count: 1,
            streak: 0,
            last_wrong_ms: now_ms,
            due_ms: now_ms,
            banks: BTreeSet::from([bank]),
            ease: DEFAULT_EASE,
            interval_days: 0.0,
            last_review_ms: now_ms,
            cause: None,
          });
          self.trim();
        }
      }
      return RecordOutcome::Wrong;
    }
    let Some(i) = pos else {
      return RecordOutcome::Correct;
    };
    let r = &mut self.records[i];
    r.streak = r.streak.saturating_add(1);
    let target = r.target_streak();
    if r.streak >= target {
      self.records.remove(i);
      return RecordOutcome::Mastered;
    }
    let days = r.next_interval(now_ms);
    r.interval_days = days;
    r.last_review_ms = now_ms;
    #[allow(clippy::cast_possible_truncation)]
    {
      r.due_ms = now_ms + (days * DAY_MS as f64).round() as i64;
    }
    RecordOutcome::Progressed {
      streak: r.streak,
      target,
      #[allow(clippy::cast_possible_truncation, clippy::cast_sign_loss)]
      next_days: days.round() as u16,
    }
  }

  /// 手动移出一道错题。
  pub fn remove(&mut self, key: &str) {
    self.records.retain(|r| r.key != key);
  }

  /// 标注错因（`cause` 为空则清除标注）；返回是否命中该题。
  pub fn set_cause(&mut self, key: &str, cause: &str) -> bool {
    let Some(r) = self.records.iter_mut().find(|r| r.key == key) else {
      return false;
    };
    r.cause = if cause.is_empty() {
      None
    } else {
      Some(cause.to_owned())
    };
    true
  }

  /// 是否包含某题。
  #[must_use]
  pub fn contains(&self, q: &QuestionItem) -> bool {
    let key = question_key(q);
    self.records.iter().any(|r| r.key == key)
  }

  /// 到期待复习的条数。
  #[must_use]
  pub fn due_count(&self, now_ms: i64) -> usize {
    self.records.iter().filter(|r| r.is_due(now_ms)).count()
  }

  /// 属于某题库、且到期待复习的条数（备考计划按所选类别统计今日复习量）。
  #[must_use]
  pub fn due_in_bank(&self, bank: Bank, now_ms: i64) -> usize {
    self
      .records
      .iter()
      .filter(|r| r.is_due(now_ms) && r.in_bank(bank))
      .count()
  }

  /// 按最近答错时间倒序排列的全部错题。
  #[must_use]
  pub fn sorted(&self) -> Vec<MistakeRecord> {
    let mut v = self.records.clone();
    v.sort_by_key(|r| std::cmp::Reverse(r.last_wrong_ms));
    v
  }

  /// 到期待复习的错题（最早到期的在前）。
  #[must_use]
  pub fn due(&self, now_ms: i64) -> Vec<MistakeRecord> {
    let mut v: Vec<MistakeRecord> = self
      .records
      .iter()
      .filter(|r| r.is_due(now_ms))
      .cloned()
      .collect();
    v.sort_by_key(|r| r.due_ms);
    v
  }

  /// 未来 `days` 天（含今天已到期的）每天待复习的错题数，按天返回（索引 0 = 今天已到期）。
  #[must_use]
  pub fn due_timeline(&self, now_ms: i64, days: usize) -> Vec<usize> {
    due_timeline_of(&self.records, now_ms, days)
  }

  fn trim(&mut self) {
    if self.records.len() > MAX_RECORDS {
      self
        .records
        .sort_by_key(|r| std::cmp::Reverse(r.last_wrong_ms));
      self.records.truncate(MAX_RECORDS);
    }
  }
}

/// 同 [`MistakeBook::due_timeline`]，但按**一组记录**统计：页面的「复习前瞻」柱与它同源。
#[must_use]
pub fn due_timeline_of(records: &[MistakeRecord], now_ms: i64, days: usize) -> Vec<usize> {
  let mut out = vec![0usize; days];
  for r in records {
    let idx = due_index(r.due_ms, now_ms);
    if idx < days {
      out[idx] += 1;
    }
  }
  out
}

/// 复习到期所在的天档：`0` = 今天及已逾期，`n` = 未来第 n 天。
///
/// 与 [`MistakeBook::due_timeline`] 同一口径（向上取整），「复习前瞻」的柱与「按该日筛选」
/// 共用它，图与列表不会各算各的。
#[must_use]
pub fn due_index(due_ms: i64, now_ms: i64) -> usize {
  let delta = due_ms - now_ms;
  if delta <= 0 {
    0
  } else {
    ((delta + DAY_MS - 1) / DAY_MS) as usize
  }
}

/// 按知识点（二级分类 P 码）聚合的错题统计。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct TopicAgg {
  /// 官方分类码 P。
  pub code: &'static str,
  /// 知识点名。
  pub name: &'static str,
  /// 一级分类 key。
  pub top: &'static str,
  /// 一级分类名。
  pub top_name: &'static str,
  /// 该知识点下的错题数。
  pub mistakes: usize,
  /// 累计答错次数。
  pub total_wrong: u32,
}

/// 按知识点聚合错题（无分类码的忽略），按错题数降序。
#[must_use]
pub fn mistake_topics(book: &MistakeBook) -> Vec<TopicAgg> {
  topics_of(&book.records)
}

/// 按知识点聚合**一组记录**（页面持有的是当前快照，移出 / 清空后要立刻重算）。
#[must_use]
pub fn topics_of(records: &[MistakeRecord]) -> Vec<TopicAgg> {
  let mut map: BTreeMap<&'static str, (usize, u32)> = BTreeMap::new();
  for r in records {
    let Some(sub) = r
      .question
      .p_code()
      .and_then(crate::categories::sub_category)
    else {
      continue;
    };
    let e = map.entry(sub.code).or_default();
    e.0 += 1;
    e.1 += r.wrong_count;
  }
  let mut out: Vec<TopicAgg> = map
    .into_iter()
    .map(|(code, (mistakes, total_wrong))| {
      let sub = crate::categories::sub_category(code).expect("code from sub_category");
      let top_name = crate::categories::top_category(sub.top).map_or(sub.top, |t| t.name);
      TopicAgg {
        code,
        name: sub.name,
        top: sub.top,
        top_name,
        mistakes,
        total_wrong,
      }
    })
    .collect();
  out.sort_by_key(|a| std::cmp::Reverse(a.mistakes));
  out
}

/// 错题按当前复习间隔分桶的巩固度分布。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct IntervalBuckets {
  /// 学习中（间隔为 0，刚答错或仍在频繁答错）。
  pub learning: usize,
  /// 短期（1–6 天）。
  pub short: usize,
  /// 中期（7–20 天）。
  pub medium: usize,
  /// 长期（≥ 21 天，接近掌握）。
  pub mature: usize,
}

impl IntervalBuckets {
  /// 错题总数。
  #[must_use]
  pub fn total(self) -> usize {
    self.learning + self.short + self.medium + self.mature
  }
}

/// 按复习间隔把错题分成四档，用于可视化「间隔重复」的巩固进度：
/// 答对会让间隔逐次增长（1 → 3 → 7 → … 天），答错则归零重新开始。
#[must_use]
pub fn interval_buckets(book: &MistakeBook) -> IntervalBuckets {
  interval_buckets_of(&book.records)
}

/// 同 [`interval_buckets`]，但按**一组记录**统计（页面持有的是当前快照，移出 / 重练后要立刻重算）。
#[must_use]
pub fn interval_buckets_of(records: &[MistakeRecord]) -> IntervalBuckets {
  let mut b = IntervalBuckets::default();
  for r in records {
    let d = r.interval_days;
    if d <= 0.0 {
      b.learning += 1;
    } else if d < 7.0 {
      b.short += 1;
    } else if d < 21.0 {
      b.medium += 1;
    } else {
      b.mature += 1;
    }
  }
  b
}

/// 按错因聚合错题数（仅统计已标注的），按 [`WRONG_CAUSES`] 顺序返回 `(key, 名称, 数量)`。
#[must_use]
pub fn cause_stats(book: &MistakeBook) -> Vec<(&'static str, &'static str, usize)> {
  cause_stats_of(&book.records)
}

/// 同 [`cause_stats`]，但按**一组记录**统计（见 [`interval_buckets_of`]）。
#[must_use]
pub fn cause_stats_of(records: &[MistakeRecord]) -> Vec<(&'static str, &'static str, usize)> {
  WRONG_CAUSES
    .iter()
    .map(|&(key, name)| {
      let n = records
        .iter()
        .filter(|r| r.cause.as_deref() == Some(key))
        .count();
      (key, name, n)
    })
    .collect()
}

/// 某一级分类的累计作答情况。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct Tally {
  pub answered: u32,
  pub correct: u32,
}

impl Tally {
  /// 正确率（0–1），未作答时为 `None`。
  #[must_use]
  pub fn rate(self) -> Option<f64> {
    (self.answered > 0).then(|| f64::from(self.correct) / f64::from(self.answered))
  }
}

/// 按一级分类累计的作答情况。
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct CategoryStats {
  /// key = 一级分类 key。
  #[serde(default)]
  pub categories: BTreeMap<String, Tally>,
  /// key = 官方分类码（P 码），用于薄弱知识点下钻。
  #[serde(default)]
  pub subs: BTreeMap<String, Tally>,
  /// 全部作答次数（含无分类码的题）。
  #[serde(default)]
  pub answered: u32,
  /// 全部答对次数。
  #[serde(default)]
  pub correct: u32,
}

impl CategoryStats {
  fn record(&mut self, q: &QuestionItem, correct: bool) {
    self.answered += 1;
    self.correct += u32::from(correct);
    if let Some(code) = q.p_code() {
      let t = self.subs.entry(code.to_owned()).or_default();
      t.answered += 1;
      t.correct += u32::from(correct);
      if let Some(top) = top_of(code) {
        let t = self.categories.entry(top.key.to_owned()).or_default();
        t.answered += 1;
        t.correct += u32::from(correct);
      }
    }
  }

  /// 作答不少于 `min_answered` 次的分类中正确率最低的一个。
  #[must_use]
  pub fn weakest(&self, min_answered: u32) -> Option<(&str, Tally)> {
    self
      .categories
      .iter()
      .filter(|(_, t)| t.answered >= min_answered)
      .min_by(|(_, a), (_, b)| a.rate().unwrap_or(0.0).total_cmp(&b.rate().unwrap_or(0.0)))
      .map(|(k, t)| (k.as_str(), *t))
  }

  /// 作答不少于 `min_answered` 次的分类码（P 码）中正确率最低的一个。
  #[must_use]
  pub fn weakest_sub(&self, min_answered: u32) -> Option<(&str, Tally)> {
    self
      .subs
      .iter()
      .filter(|(_, t)| t.answered >= min_answered)
      .min_by(|(_, a), (_, b)| a.rate().unwrap_or(0.0).total_cmp(&b.rate().unwrap_or(0.0)))
      .map(|(k, t)| (k.as_str(), *t))
  }

  /// 某一级分类下的分类码累计（按定义顺序）。
  #[must_use]
  pub fn subs_of(&self, top_key: &str) -> Vec<(&str, Tally)> {
    let mut out: Vec<(&str, Tally)> = Vec::new();
    for code in crate::categories::sub_codes_of(top_key) {
      if let Some(t) = self.subs.get(code) {
        out.push((code, *t));
      }
    }
    out
  }
}

/// 单个题库的累计统计与已做过的题。
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct BankStats {
  #[serde(flatten)]
  pub stats: CategoryStats,
  /// 做过的题（[`question_key`]），用于题库覆盖率。
  #[serde(default)]
  pub seen: BTreeSet<String>,
}

/// 一批题目的 key 集合（去重；[`BankStats::covered_keys`] 的输入）。
#[must_use]
pub fn question_keys<'a>(questions: impl IntoIterator<Item = &'a QuestionItem>) -> HashSet<String> {
  questions.into_iter().map(question_key).collect()
}

impl BankStats {
  /// 题库中做过的题数（只统计仍在 `questions` 里的题，题库改版删除的题不计）。
  #[must_use]
  pub fn covered<'a>(&self, questions: impl IntoIterator<Item = &'a QuestionItem>) -> usize {
    self.covered_keys(&question_keys(questions))
  }

  /// 同 [`Self::covered`]，但题目 key 集合由调用方给（见 [`question_keys`]）。
  ///
  /// 应用侧按题库缓存这份集合：算 key 要对每道题做一次内容指纹，进度页 / 成就页 / 备考计划卡
  /// 每次挂载都要对三个题库各算一遍。
  #[must_use]
  pub fn covered_keys(&self, keys: &HashSet<String>) -> usize {
    keys.iter().filter(|k| self.seen.contains(*k)).count()
  }

  /// 是否做过这道题。
  #[must_use]
  pub fn has_seen(&self, q: &QuestionItem) -> bool {
    self.seen.contains(&question_key(q))
  }
}

/// 累计答题统计：全部题库合计（与旧版存储格式兼容）+ 按题库拆分。
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct StudyStats {
  #[serde(flatten)]
  pub total: CategoryStats,
  /// key = 题库字母。
  #[serde(default)]
  pub banks: BTreeMap<Bank, BankStats>,
}

impl StudyStats {
  /// 记录一次作答结果，题库按题目 ID 前缀判断。
  pub fn record(&mut self, q: &QuestionItem, correct: bool) {
    self.total.record(q, correct);
    let b = self.banks.entry(Bank::of_id(q.id_str())).or_default();
    b.stats.record(q, correct);
    b.seen.insert(question_key(q));
  }

  /// 只标记做过（旧版存档迁移用，不计入正确率）。
  pub fn mark_seen(&mut self, q: &QuestionItem) {
    self
      .banks
      .entry(Bank::of_id(q.id_str()))
      .or_default()
      .seen
      .insert(question_key(q));
  }

  /// 某题库的统计。
  #[must_use]
  pub fn bank(&self, bank: Bank) -> Option<&BankStats> {
    self.banks.get(&bank)
  }

  /// 作答最多的题库（视为用户正在备考的类别）。
  #[must_use]
  pub fn main_bank(&self) -> Option<Bank> {
    self
      .banks
      .iter()
      .filter(|(_, s)| s.stats.answered > 0)
      .max_by_key(|(_, s)| s.stats.answered)
      .map(|(b, _)| *b)
  }

  /// 指定题库（`None` 为全部）的分类统计。
  #[must_use]
  pub fn categories_of(&self, bank: Option<Bank>) -> Option<&CategoryStats> {
    match bank {
      None => Some(&self.total),
      Some(b) => self.bank(b).map(|s| &s.stats),
    }
  }
}

/// 错题归因图谱的一个域（一级分类）聚合：知识树的第一层。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct DomainAgg {
  /// 一级分类 key（对应 `categories::TOP_CATEGORIES`）。
  pub top: &'static str,
  /// 域内错题数。
  pub mistakes: usize,
  /// 域内累计答错次数。
  pub total_wrong: u32,
  /// 域内知识点（已按错题数降序，见 [`mistake_topics`]）。
  pub topics: Vec<TopicAgg>,
}

/// 按一级分类（域）聚合错题，只含有错题的域，按错题数降序。
///
/// 域本身复用车库的 `TOP_CATEGORIES`（与浏览页同一棵分类树），不另造一套「五域」映射。
#[must_use]
pub fn mistake_domains(book: &MistakeBook) -> Vec<DomainAgg> {
  domains_of(&book.records)
}

/// 按一级分类（域）聚合**一组记录**（见 [`topics_of`]）。
#[must_use]
pub fn domains_of(records: &[MistakeRecord]) -> Vec<DomainAgg> {
  let topics = topics_of(records);
  let mut map: BTreeMap<&'static str, DomainAgg> = BTreeMap::new();
  for t in topics {
    let e = map.entry(t.top).or_insert_with(|| DomainAgg {
      top: t.top,
      mistakes: 0,
      total_wrong: 0,
      topics: Vec::new(),
    });
    e.mistakes += t.mistakes;
    e.total_wrong += t.total_wrong;
    e.topics.push(t);
  }
  let mut out: Vec<DomainAgg> = map.into_values().collect();
  out.sort_by_key(|d| std::cmp::Reverse(d.mistakes));
  out
}

/// 热力档位：`value / max` 落到 0–4 档（0 = 无，4 = 最热）。
///
/// 界面把档位映射成颜色深浅（域色 + 透明度），阈值规则放在核心是为了能单测。
#[must_use]
pub fn heat_level(value: usize, max: usize) -> u8 {
  if max == 0 || value == 0 {
    return 0;
  }
  let ratio = value as f64 / max as f64;
  if ratio <= 0.25 {
    1
  } else if ratio <= 0.5 {
    2
  } else if ratio <= 0.75 {
    3
  } else {
    4
  }
}

/// 热力色能混到的上限（%）。理由见 [`heat_percent`]。
pub const HEAT_MAX_PERCENT: u8 = 30;

/// 热力档位（0–4）→ 与卡片色混合的比例（%）。
///
/// 热力格子 / 进度条要「同一色相、不同浓淡」：界面用 `color-mix(… %, var(--card))` 得到
/// **不透明**的中间色，而不是半透明叠加 —— 后者会随背后内容变色，是这套像素风明确避免的。
///
/// 上限只到 30%，不是「越深越好」：热力格子里压着文字（知识点名、错题数、正确率），
/// 文字色是随主题翻转的 `--foreground` / `--md-fg`，浓度越高越容易翻过「翻不过来」的那一档。
/// 实测两头的坏情况：浅色主题混到 80% 时深墨字只剩 3.8:1；深色主题里 `--cat-8` 本身就是
/// 近白（`#f4f4f4`），叠在晚霞暗色的卡片（`#352234`）上，30% 是 4.9:1、34% 就掉到 4.3:1。
/// 30% 是各套配色 × 明暗都保住 4.5:1 的上限，四档浓淡仍分得出 ——
/// 这两件事都由 `pixel-check`（`crates/tools/src/pixel/schemes.rs` 的热力审计）机械守着，
/// 改这张表要先跑它（`docs/ui/pixel.md` §2 规则 7）。
#[must_use]
pub const fn heat_percent(level: u8) -> u8 {
  match level {
    0 => 0,
    1 => 10,
    2 => 18,
    3 => 24,
    4 => HEAT_MAX_PERCENT,
    _ => 0,
  }
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::question::{Codes, QuestionOption, QuestionType};

  fn q(text: &str, answer: &str) -> QuestionItem {
    QuestionItem {
      id: Some("A-1".into()),
      codes: Codes {
        j: Some("LY0001".into()),
        p: Some("1.1.1".into()),
      },
      question: text.into(),
      options: vec![
        QuestionOption {
          key: "A".into(),
          text: "x".into(),
        },
        QuestionOption {
          key: "B".into(),
          text: "y".into(),
        },
      ],
      answer_keys: vec![answer.into()],
      kind: QuestionType::Single,
      pages: None,
      image_url: None,
      explanation: None,
    }
  }

  fn ans(k: &str) -> Vec<String> {
    vec![k.to_owned()]
  }

  #[test]
  fn key_depends_on_content_only() {
    let a = q("题目", "A");
    let mut b = a.clone();
    b.id = Some("C-99".into());
    assert_eq!(question_key(&a), question_key(&b));
    assert_ne!(question_key(&a), question_key(&q("另一题", "A")));
  }

  #[test]
  fn rekey_survives_typography_change() {
    // 旧数据里的题面没有归一化排版
    let legacy = q("使用 FT8模式 时", "A");
    let mut book = MistakeBook::default();
    assert_eq!(
      book.record(&legacy, &ans("B"), 0),
      Some(RecordOutcome::Wrong)
    );
    let old_key = book.records[0].key.clone();

    // 归一化后：key 重算、快照文本也归一化，记录仍认得归一化后的题目
    let current = q("使用 FT8 模式 时", "A");
    assert_ne!(old_key, question_key(&current));
    assert!(book.rekey() > 0);
    assert_eq!(book.records.len(), 1);
    assert_eq!(book.records[0].question.question, "使用 FT8 模式 时");
    assert_eq!(book.records[0].key, question_key(&current));
    assert!(book.contains(&current));
    assert_eq!(book.records[0].wrong_count, 1);
    // 幂等
    assert_eq!(book.rekey(), 0);
  }

  #[test]
  fn rekey_merges_variant_records() {
    // 同一道题的空格变体各留过一条记录
    let a = q("使用 FT8模式", "A");
    let b = q("使用 FT8 模式", "A");
    let mut book = MistakeBook::default();
    book.record(&a, &ans("B"), 0);
    book.record(&b, &ans("B"), 100);
    assert_eq!(book.records.len(), 2);
    assert!(book.rekey() > 0);
    assert_eq!(book.records.len(), 1);
    assert_eq!(book.records[0].wrong_count, 2);
    assert_eq!(book.records[0].last_wrong_ms, 100);
    assert!(book.contains(&b));
  }

  #[test]
  fn rekey_keeps_first_seen_order_and_merges_each_group() {
    // 三组题、每组两个排版变体交错出现：合并后每组一条，顺序按各组第一次出现的位置，
    // 错次数各自累加（改成哈希索引去重后，顺序与合并口径都不能变）。
    let variants = [
      ("题一 FT8模式", "题一 FT8 模式"),
      ("题二 CW模式", "题二 CW 模式"),
      ("题三 SSB模式", "题三 SSB 模式"),
    ];
    let mut book = MistakeBook::default();
    for (i, (a, _)) in variants.iter().enumerate() {
      book.record(&q(a, "A"), &ans("B"), i as i64);
    }
    for (i, (_, b)) in variants.iter().enumerate() {
      book.record(&q(b, "A"), &ans("B"), 10 + i as i64);
    }
    assert_eq!(book.records.len(), 6);
    assert!(book.rekey() > 0);
    let stems: Vec<&str> = book
      .records
      .iter()
      .map(|r| r.question.question.as_str())
      .collect();
    assert_eq!(stems, ["题一 FT8 模式", "题二 CW 模式", "题三 SSB 模式"]);
    assert!(book.records.iter().all(|r| r.wrong_count == 2));
    assert_eq!(
      book
        .records
        .iter()
        .map(|r| r.last_wrong_ms)
        .collect::<Vec<_>>(),
      [10, 11, 12]
    );
    assert_eq!(book.rekey(), 0);
  }

  #[test]
  fn due_in_bank_only_counts_the_chosen_bank() {
    let mut book = MistakeBook::default();
    // `q` 的题号是 `A-1`：只有 A 类有到期错题。
    book.record(&q("题目", "A"), &ans("B"), 0);
    assert_eq!(book.due_in_bank(Bank::A, 0), 1);
    assert_eq!(book.due_in_bank(Bank::B, 0), 0);
    assert_eq!(book.due_count(0), 1, "全库口径仍是总数");
    assert_eq!(book.due_in_bank(Bank::A, -1), 0, "还没到期不算");
  }

  #[test]
  fn wrong_then_mastered_after_streak() {
    let mut book = MistakeBook::default();
    let item = q("题目", "A");
    assert_eq!(book.record(&item, &ans("B"), 0), Some(RecordOutcome::Wrong));
    assert_eq!(book.due_count(0), 1);
    assert_eq!(
      book.record(&item, &ans("A"), 10),
      Some(RecordOutcome::Progressed {
        streak: 1,
        target: 3,
        next_days: 1
      })
    );
    assert_eq!(book.due_count(10), 0);
    assert_eq!(book.due_count(10 + DAY_MS), 1);
    // 按时（1 天后）复习：间隔 1 × 2.5
    let t = 10 + DAY_MS;
    assert_eq!(
      book.record(&item, &ans("A"), t),
      Some(RecordOutcome::Progressed {
        streak: 2,
        target: 3,
        next_days: 3
      })
    );
    assert_eq!(book.records[0].due_ms, t + DAY_MS * 5 / 2);
    assert_eq!(
      book.record(&item, &ans("A"), t + 3 * DAY_MS),
      Some(RecordOutcome::Mastered)
    );
    assert!(book.records.is_empty());
  }

  #[test]
  fn interval_grows_with_elapsed_time_and_ease() {
    let mut book = MistakeBook::default();
    let item = q("题目", "A");
    book.record(&item, &ans("B"), 0);
    book.record(&item, &ans("A"), 0);
    // 拖了 10 天才复习：按实际间隔 10 天 × 2.5
    let outcome = book.record(&item, &ans("A"), 10 * DAY_MS);
    assert_eq!(
      outcome,
      Some(RecordOutcome::Progressed {
        streak: 2,
        target: 3,
        next_days: 25
      })
    );
    // 提前复习不缩短间隔
    let mut early = MistakeBook::default();
    early.record(&item, &ans("B"), 0);
    early.record(&item, &ans("A"), 0);
    let outcome = early.record(&item, &ans("A"), 60_000);
    assert_eq!(
      outcome,
      Some(RecordOutcome::Progressed {
        streak: 2,
        target: 3,
        next_days: 3
      })
    );
  }

  #[test]
  fn repeated_mistakes_lower_ease_and_need_longer_streak() {
    let mut book = MistakeBook::default();
    let item = q("题目", "A");
    for t in 0..8 {
      book.record(&item, &ans("B"), t);
    }
    let r = &book.records[0];
    assert!((r.ease - MIN_EASE).abs() < 1e-9);
    assert_eq!(r.target_streak(), MAX_TARGET_STREAK);
    for n in 1..MAX_TARGET_STREAK {
      assert!(matches!(
        book.record(&item, &ans("A"), 100 + i64::from(n)),
        Some(RecordOutcome::Progressed { streak, target: MAX_TARGET_STREAK, .. }) if streak == n
      ));
    }
    assert_eq!(
      book.record(&item, &ans("A"), 200),
      Some(RecordOutcome::Mastered)
    );
  }

  #[test]
  fn legacy_records_get_defaults() {
    let json = r#"{"records":[{"key":"k","question":{"question":"q","options":[],"answer_keys":["A"],"type":"single"},"my_answer":["B"],"wrong_count":1,"streak":1,"last_wrong_ms":5,"due_ms":9}]}"#;
    let book: MistakeBook = match serde_json::from_str(json) {
      Ok(b) => b,
      Err(e) => panic!("legacy mistake book should parse: {e}"),
    };
    let r = &book.records[0];
    assert!((r.ease - DEFAULT_EASE).abs() < 1e-9);
    assert_eq!(
      (r.interval_days, r.last_review_ms, r.last_review()),
      (0.0, 0, 5)
    );
  }

  #[test]
  fn wrong_resets_streak_and_counts() {
    let mut book = MistakeBook::default();
    let item = q("题目", "A");
    book.record(&item, &ans("B"), 0);
    book.record(&item, &ans("A"), 1);
    book.record(&item, &ans("B"), 2);
    let r = &book.records[0];
    assert_eq!((r.wrong_count, r.streak, r.due_ms), (2, 0, 2));
  }

  #[test]
  fn correct_unknown_question_is_not_added() {
    let mut book = MistakeBook::default();
    assert_eq!(
      book.record(&q("题目", "A"), &ans("A"), 0),
      Some(RecordOutcome::Correct)
    );
    assert_eq!(book.record(&q("题目", "A"), &[], 0), None);
    assert!(book.records.is_empty());
  }

  #[test]
  fn stats_accumulate_by_top_category() {
    let mut s = StudyStats::default();
    let item = q("题目", "A");
    s.record(&item, true);
    s.record(&item, false);
    let top = top_of("1.1.1").expect("category exists").key;
    let expected = Tally {
      answered: 2,
      correct: 1,
    };
    assert_eq!(s.total.categories[top], expected);
    assert_eq!((s.total.answered, s.total.correct), (2, 1));
    assert_eq!(
      s.bank(Bank::A).expect("bank A").stats.categories[top],
      expected
    );
    assert!(s.bank(Bank::B).is_none());
    assert_eq!(s.main_bank(), Some(Bank::A));
    assert_eq!(s.total.weakest(2), Some((top, expected)));
    assert_eq!(s.total.weakest(3), None);
  }

  #[test]
  fn records_track_banks() {
    let mut book = MistakeBook::default();
    let a = q("题目", "A");
    let mut b = a.clone();
    b.id = Some("B-7".into());
    book.record(&a, &ans("B"), 0);
    book.record(&b, &ans("B"), 1);
    assert_eq!(book.records.len(), 1);
    let r = &book.records[0];
    assert!(r.in_bank(Bank::A) && r.in_bank(Bank::B) && !r.in_bank(Bank::C));

    let mut legacy = r.clone();
    legacy.banks.clear();
    legacy.question.id = Some("C-1".into());
    assert!(legacy.in_bank(Bank::C) && !legacy.in_bank(Bank::A));
  }

  #[test]
  fn aggregates_mistakes_by_topic() {
    let mut book = MistakeBook::default();
    let mut a = q("题目A", "A");
    a.codes.p = Some("1.1.1".into());
    let mut b = q("题目B", "A");
    b.codes.p = Some("1.1.2".into());
    book.record(&a, &ans("B"), 0);
    book.record(&a, &ans("B"), 1);
    book.record(&b, &ans("B"), 2);
    let topics = mistake_topics(&book);
    assert_eq!(topics.len(), 2);
    // 按错题数降序：1.1.1 错 1 题（累计 2 次）、1.1.2 错 1 题（累计 1 次）。
    assert_eq!(topics[0].code, "1.1.1");
    assert_eq!(topics[0].mistakes, 1);
    assert_eq!(topics[0].total_wrong, 2);
    assert_eq!(topics[0].top_name, "无线电法规与管理");
    assert_eq!(topics[1].code, "1.1.2");
  }

  #[test]
  fn domains_group_topics_by_top_category() {
    let mut book = MistakeBook::default();
    for (p, tag) in [("1.1.1", "A"), ("1.1.2", "B"), ("2.1.1", "C")] {
      let mut item = q(tag, "A");
      item.codes.p = Some(p.into());
      book.record(&item, &ans("B"), 0);
    }
    let domains = mistake_domains(&book);
    assert_eq!(domains.len(), 2, "法规与频率两个域");
    // 法规域错 2 题在前。
    assert_eq!(domains[0].top, "法规");
    assert_eq!(domains[0].mistakes, 2);
    assert_eq!(domains[0].total_wrong, 2);
    assert_eq!(domains[0].topics.len(), 2);
    assert_eq!(domains[1].top, "频率");
    assert_eq!(domains[1].topics.len(), 1);
  }

  #[test]
  fn due_index_buckets_by_day() {
    let now = 1_000_000_i64;
    assert_eq!(due_index(now - 5, now), 0, "已逾期归到今天");
    assert_eq!(due_index(now, now), 0, "今天到期归到今天");
    assert_eq!(due_index(now + 1, now), 1, "一秒后仍是第 1 天（向上取整）");
    assert_eq!(due_index(now + DAY_MS, now), 1);
    assert_eq!(due_index(now + DAY_MS + 1, now), 2);
  }

  #[test]
  fn record_based_stats_match_the_book_versions() {
    let mut book = MistakeBook::default();
    let a = q("题目一", "A");
    let mut b = a.clone();
    b.question = "题目二".into();
    book.record(&a, &ans("B"), 0);
    book.record(&b, &ans("B"), 1);
    assert_eq!(interval_buckets_of(&book.records), interval_buckets(&book));
    assert_eq!(cause_stats_of(&book.records), cause_stats(&book));
    assert_eq!(
      due_timeline_of(&book.records, 1_000, 7),
      book.due_timeline(1_000, 7)
    );
    // 移出一条后，按记录统计立刻少一条（页面靠它刷新）。
    book.records.pop();
    assert_eq!(interval_buckets_of(&book.records).total(), 1);
  }

  #[test]
  fn domains_of_aggregates_records_by_top_category() {
    let mut book = MistakeBook::default();
    let a = q("题目一", "A");
    let mut b = a.clone();
    b.question = "题目二".into();
    book.record(&a, &ans("B"), 0);
    book.record(&b, &ans("B"), 1);
    let domains = domains_of(&book.records);
    assert_eq!(domains.len(), 1, "同一个 P 码只落一个域");
    assert_eq!(domains[0].mistakes, 2);
    assert_eq!(domains[0].topics.len(), 1);
    assert_eq!(domains[0].topics[0].mistakes, 2);
    // 与 `MistakeBook` 版本同源。
    assert_eq!(domains, mistake_domains(&book));
    assert_eq!(topics_of(&book.records), mistake_topics(&book));
  }

  #[test]
  fn heat_level_buckets_are_quarters_of_the_max() {
    assert_eq!(heat_level(0, 10), 0);
    assert_eq!(heat_level(1, 10), 1);
    assert_eq!(heat_level(3, 10), 2);
    assert_eq!(heat_level(6, 10), 3);
    assert_eq!(heat_level(8, 10), 4);
    assert_eq!(heat_level(10, 10), 4);
    // max 为 0（没有错题）时不给任何档位。
    assert_eq!(heat_level(0, 0), 0);
    assert_eq!(heat_level(5, 0), 0);
  }

  #[test]
  fn heat_percent_is_monotonic_and_capped() {
    let percents: Vec<u8> = (0..=4).map(heat_percent).collect();
    assert_eq!(percents, vec![0, 10, 18, 24, HEAT_MAX_PERCENT]);
    assert!(
      percents.windows(2).all(|w| w[0] < w[1]),
      "档位必须逐档变浓：{percents:?}"
    );
    // 越界档位当作「无热度」，不能越过文字对比度上限。
    assert_eq!(heat_percent(5), 0);
    assert!(
      percents.iter().all(|&p| p <= HEAT_MAX_PERCENT),
      "越过文字对比度上限：{percents:?}"
    );
  }

  #[test]
  fn cause_annotation_and_stats() {
    let mut book = MistakeBook::default();
    let a = q("题目A", "A");
    let b = q("题目B", "A");
    book.record(&a, &ans("B"), 0);
    book.record(&b, &ans("B"), 1);
    let ka = question_key(&a);
    let kb = question_key(&b);
    assert!(book.set_cause(&ka, "memory"));
    assert!(book.set_cause(&kb, "confused"));
    assert!(!book.set_cause("nope", "memory"));
    let stats = cause_stats(&book);
    assert_eq!(stats[0], ("memory", "知识点没记住", 1));
    assert_eq!(stats[3], ("confused", "记混了概念", 1));
    // 清除标注。
    assert!(book.set_cause(&ka, ""));
    let stats = cause_stats(&book);
    assert_eq!(stats[0].2, 0);
  }

  #[test]
  fn interval_buckets_group_by_interval() {
    let mut book = MistakeBook::default();
    let mk = |interval: f64, text: &str| MistakeRecord {
      key: question_key(&q(text, "A")),
      question: q(text, "A"),
      my_answer: vec![],
      wrong_count: 1,
      streak: 0,
      last_wrong_ms: 0,
      due_ms: 0,
      banks: BTreeSet::new(),
      ease: DEFAULT_EASE,
      interval_days: interval,
      last_review_ms: 0,
      cause: None,
    };
    book.records.push(mk(0.0, "一"));
    book.records.push(mk(0.0, "二"));
    book.records.push(mk(3.0, "三"));
    book.records.push(mk(10.0, "四"));
    book.records.push(mk(30.0, "五"));
    let b = interval_buckets(&book);
    assert_eq!(b.learning, 2);
    assert_eq!(b.short, 1);
    assert_eq!(b.medium, 1);
    assert_eq!(b.mature, 1);
    assert_eq!(b.total(), 5);
  }

  #[test]
  fn coverage_counts_current_questions_only() {
    let mut s = StudyStats::default();
    let one = q("一", "A");
    let two = q("二", "A");
    let gone = q("已删除", "A");
    s.record(&one, true);
    s.mark_seen(&gone);
    let bank = s.bank(Bank::A).expect("bank A");
    assert!(bank.has_seen(&one) && !bank.has_seen(&two));
    assert_eq!(bank.covered([&one, &two]), 1);
    // 调用方缓存 key 集合再算，结果与直接算一致；重复题只算一次。
    assert_eq!(bank.covered_keys(&question_keys([&one, &two, &one])), 1);
    assert_eq!(bank.stats.answered, 1);
  }

  #[test]
  fn stats_json_is_backward_compatible() {
    let legacy = r#"{"categories":{"x":{"answered":3,"correct":2}},"answered":3,"correct":2}"#;
    let s: StudyStats = serde_json::from_str(legacy).expect("legacy format");
    assert_eq!(s.total.answered, 3);
    assert!(s.banks.is_empty());

    let mut s = s;
    s.record(&q("题目", "A"), true);
    let json = serde_json::to_string(&s).expect("serialize");
    let back: StudyStats = serde_json::from_str(&json).expect("roundtrip");
    assert_eq!(back, s);
    assert!(json.contains(r#""banks":{"A":"#));
  }
}
