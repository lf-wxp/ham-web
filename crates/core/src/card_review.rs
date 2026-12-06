//! 知识卡片间隔复习：Q 简语、通联缩语、术语、字母解释法、莫尔斯字符。
//!
//! 调度沿用 SM-2 思路：每张卡有难度系数 ease；「记得」时间隔按「上次间隔与实际间隔的较大者 × ease」
//! 增长，「模糊」只小幅增长并降低 ease，「忘了」重新开始并在 10 分钟后再出现。
//! 新卡每个卡组每天最多引入 [`NEW_PER_DAY`] 张，避免一次学太多。

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

/// 每个卡组每天最多引入的新卡数。
pub const NEW_PER_DAY: u32 = 10;
const DEFAULT_EASE: f64 = 2.5;
const MIN_EASE: f64 = 1.3;
const MAX_EASE: f64 = 3.0;
const MAX_INTERVAL_DAYS: f64 = 180.0;
/// 忘记后多久再出现（毫秒）。
const RELEARN_MS: i64 = 10 * 60 * 1000;
const DAY_MS: i64 = 24 * 60 * 60 * 1000;

const fn default_ease() -> f64 {
  DEFAULT_EASE
}

/// 卡组。
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Deck {
  /// Q 简语（QRM、QSL…）。
  QCode,
  /// 通联缩语（73、CQ、DE…）。
  Abbrev,
  /// 术语表常用词条。
  Glossary,
  /// 字母解释法。
  Phonetic,
  /// 莫尔斯电码字母与数字。
  Morse,
}

impl Deck {
  pub const ALL: [Self; 5] = [
    Self::QCode,
    Self::Abbrev,
    Self::Phonetic,
    Self::Morse,
    Self::Glossary,
  ];

  #[must_use]
  pub const fn label(self) -> &'static str {
    match self {
      Self::QCode => "Q 简语",
      Self::Abbrev => "通联缩语",
      Self::Glossary => "术语",
      Self::Phonetic => "字母解释法",
      Self::Morse => "莫尔斯电码",
    }
  }

  const fn prefix(self) -> &'static str {
    match self {
      Self::QCode => "q",
      Self::Abbrev => "a",
      Self::Glossary => "g",
      Self::Phonetic => "p",
      Self::Morse => "m",
    }
  }

  /// 卡片 id：`卡组前缀:内容`，如 `q:QRM`、`m:A`。
  #[must_use]
  pub fn card_id(self, key: &str) -> String {
    format!("{}:{key}", self.prefix())
  }

  /// 由卡片 id 反查卡组。
  #[must_use]
  pub fn of_id(id: &str) -> Option<Self> {
    let prefix = id.split_once(':')?.0;
    Self::ALL.into_iter().find(|d| d.prefix() == prefix)
  }

  /// URL 参数取值。
  #[must_use]
  pub const fn param(self) -> &'static str {
    match self {
      Self::QCode => "qcode",
      Self::Abbrev => "abbrev",
      Self::Glossary => "glossary",
      Self::Phonetic => "phonetic",
      Self::Morse => "morse",
    }
  }

  #[must_use]
  pub fn from_param(s: &str) -> Option<Self> {
    Self::ALL.into_iter().find(|d| d.param() == s)
  }
}

/// 自评结果。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Grade {
  /// 忘了。
  Again,
  /// 想了一会儿 / 不太确定。
  Hard,
  /// 记得。
  Good,
}

/// 一张卡片的复习状态。
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CardState {
  #[serde(default = "default_ease")]
  pub ease: f64,
  /// 当前间隔（天），0 表示学习中。
  #[serde(default)]
  pub interval_days: f64,
  pub due_ms: i64,
  #[serde(default)]
  pub last_ms: i64,
  /// 累计复习次数与忘记次数。
  #[serde(default)]
  pub reps: u32,
  #[serde(default)]
  pub lapses: u32,
}

/// 间隔达到 21 天视为已熟记，也是 S 表 S9 的刻度。
pub const S_MATURE_DAYS: f64 = 21.0;

impl CardState {
  /// 间隔达到 21 天视为已熟记。
  #[must_use]
  pub fn mature(&self) -> bool {
    self.interval_days >= S_MATURE_DAYS
  }

  /// 掌握度折成 S0–S9：0 天 = S0，21 天及以上 = S9。
  ///
  /// 只为「只看薄弱卡」提供一个稳定的分档口径，不参与调度；新卡（间隔 0）是 S0，
  /// 会被保留在薄弱筛选里。
  #[must_use]
  pub fn s_level(&self) -> u8 {
    if !self.interval_days.is_finite() || self.interval_days <= 0.0 {
      return 0;
    }
    ((self.interval_days / S_MATURE_DAYS * 9.0).round() as u8).min(9)
  }
}

/// S 级的档数（S0–S9），与 [`CardState::s_level`] 的取值域一致。
pub const S_LEVELS: usize = 10;

/// 某个卡组的读数：掌握度表盘、分格进度与队列分布共用的一份派生结果。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct DeckReading {
  /// 已学（有过一次复习记录）。
  pub learned: usize,
  /// 熟记（间隔 ≥ [`S_MATURE_DAYS`]）。
  pub mature: usize,
  /// 卡组总张数。
  pub total: usize,
  /// **整个卡组**的平均 S 格（0–9，四舍五入）：未学的卡按 S0 计入分母。
  pub avg_units: u8,
  /// 本轮队列按 S 级的分布：索引即 S 格，值是张数；新卡（没有复习记录）记 S0。
  pub queue_levels: [usize; S_LEVELS],
}

/// 全部卡片的复习进度（持久化到本地）。
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct Schedule {
  #[serde(default)]
  pub cards: BTreeMap<String, CardState>,
  /// 今天（本地日期 `YYYY-MM-DD`）各卡组已引入的新卡数。
  #[serde(default)]
  pub new_day: String,
  #[serde(default)]
  pub new_today: BTreeMap<Deck, u32>,
}

impl Schedule {
  /// 对一张卡打分，返回下次复习距今的天数（忘记时为 0）。
  pub fn grade(&mut self, id: &str, grade: Grade, now_ms: i64, today: &str) -> f64 {
    if !self.cards.contains_key(id) {
      self.roll_day(today);
      if let Some(deck) = Deck::of_id(id) {
        *self.new_today.entry(deck).or_default() += 1;
      }
    }
    let card = self.cards.entry(id.to_owned()).or_insert(CardState {
      ease: DEFAULT_EASE,
      interval_days: 0.0,
      due_ms: now_ms,
      last_ms: 0,
      reps: 0,
      lapses: 0,
    });
    #[allow(clippy::cast_precision_loss)]
    let elapsed = if card.last_ms > 0 {
      (now_ms - card.last_ms).max(0) as f64 / DAY_MS as f64
    } else {
      0.0
    };
    let base = card.interval_days.max(elapsed);
    let interval = match grade {
      Grade::Again => {
        if card.reps > 0 {
          card.lapses += 1;
        }
        card.ease = (card.ease - 0.2).max(MIN_EASE);
        0.0
      }
      Grade::Hard => {
        card.ease = (card.ease - 0.15).max(MIN_EASE);
        if card.interval_days <= 0.0 {
          1.0
        } else {
          (base * 1.2).clamp(1.0, MAX_INTERVAL_DAYS)
        }
      }
      Grade::Good => {
        if card.interval_days <= 0.0 {
          // 新卡或刚忘记的卡：第一次记得隔 1 天，之前从没忘过的直接 2 天
          if card.lapses == 0 && card.reps == 0 {
            2.0
          } else {
            1.0
          }
        } else {
          card.ease = (card.ease + 0.05).min(MAX_EASE);
          (base * card.ease).clamp(1.0, MAX_INTERVAL_DAYS)
        }
      }
    };
    card.interval_days = interval;
    card.reps += 1;
    card.last_ms = now_ms;
    #[allow(clippy::cast_possible_truncation)]
    {
      card.due_ms = if interval <= 0.0 {
        now_ms + RELEARN_MS
      } else {
        now_ms + (interval * DAY_MS as f64) as i64
      };
    }
    interval
  }

  fn roll_day(&mut self, today: &str) {
    if self.new_day != today {
      self.new_day = today.to_owned();
      self.new_today.clear();
    }
  }

  /// 今天该卡组还能引入多少新卡。
  #[must_use]
  pub fn new_left(&self, deck: Deck, today: &str) -> u32 {
    let used = if self.new_day == today {
      self.new_today.get(&deck).copied().unwrap_or(0)
    } else {
      0
    };
    NEW_PER_DAY.saturating_sub(used)
  }

  /// 到期的卡片数（按卡组）。
  #[must_use]
  pub fn due_by_deck(&self, now_ms: i64) -> BTreeMap<Deck, usize> {
    let mut out = BTreeMap::new();
    for (id, c) in &self.cards {
      if c.due_ms <= now_ms
        && let Some(d) = Deck::of_id(id)
      {
        *out.entry(d).or_default() += 1;
      }
    }
    out
  }

  /// 到期总数。
  #[must_use]
  pub fn due_total(&self, now_ms: i64) -> usize {
    self.cards.values().filter(|c| c.due_ms <= now_ms).count()
  }

  /// 某卡组今天的复习队列：先到期卡（最早到期在前），再按给定顺序补充新卡。
  #[must_use]
  pub fn queue(&self, deck: Deck, ids: &[String], now_ms: i64, today: &str) -> Vec<String> {
    let mut due: Vec<(&String, i64)> = ids
      .iter()
      .filter_map(|id| {
        self
          .cards
          .get(id)
          .filter(|c| c.due_ms <= now_ms)
          .map(|c| (id, c.due_ms))
      })
      .collect();
    due.sort_by_key(|&(_, d)| d);
    let fresh = ids
      .iter()
      .filter(|id| !self.cards.contains_key(*id))
      .take(self.new_left(deck, today) as usize);
    due
      .into_iter()
      .map(|(id, _)| id.clone())
      .chain(fresh.cloned())
      .collect()
  }

  /// 某卡组的学习进度：(已学, 已熟记)。
  #[must_use]
  pub fn progress(&self, ids: &[String]) -> (usize, usize) {
    let learned: Vec<&CardState> = ids.iter().filter_map(|id| self.cards.get(id)).collect();
    (learned.len(), learned.iter().filter(|c| c.mature()).count())
  }

  /// 某卡组的读数：`ids` 是整个卡组的卡片 id，`queue` 是本轮队列（可含重复：忘了的卡会排回队尾）。
  ///
  /// 平均 S 格取整个卡组而不是只取已学的卡 —— 新卡组没学过就是 S0，
  /// 学完一半、都熟记也只有 S4–S5，表盘才不会因为「只学了一张」就冲到 S9。
  #[must_use]
  pub fn deck_reading<'a>(
    &self,
    ids: impl IntoIterator<Item = &'a str>,
    queue: &[String],
  ) -> DeckReading {
    let mut out = DeckReading::default();
    let mut sum = 0usize;
    for id in ids {
      out.total += 1;
      if let Some(c) = self.cards.get(id) {
        out.learned += 1;
        out.mature += usize::from(c.mature());
        sum += usize::from(c.s_level());
      }
    }
    if out.total > 0 {
      // 整数四舍五入（半数进位），避免浮点。每张卡的 S 格 ≤ 9，四舍五入后 avg ≤ 9，
      // `min` 之后 `as u8` 恒不截断，不需要 `try_from` 的失败分支。
      let avg = (2 * sum + out.total) / (2 * out.total);
      out.avg_units = avg.min(S_LEVELS - 1) as u8;
    }
    for id in queue {
      // `s_level` 已承诺 0–9，这里再截一道：防它未来放宽取值域时越界写。
      let level = self.cards.get(id).map_or(0, |c| usize::from(c.s_level()));
      out.queue_levels[level.min(S_LEVELS - 1)] += 1;
    }
    out
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  const DAY: &str = "2026-10-01";

  #[test]
  fn s_level_maps_interval_to_nine_units() {
    let mut c = CardState {
      ease: 2.5,
      interval_days: 0.0,
      due_ms: 0,
      last_ms: 0,
      reps: 0,
      lapses: 0,
    };
    assert_eq!(c.s_level(), 0);
    c.interval_days = 21.0 / 9.0 * 2.0;
    assert_eq!(c.s_level(), 2);
    c.interval_days = 21.0 / 9.0 * 5.0;
    assert_eq!(c.s_level(), 5);
    c.interval_days = S_MATURE_DAYS;
    assert_eq!(c.s_level(), 9);
    c.interval_days = 90.0;
    assert_eq!(c.s_level(), 9);
    c.interval_days = f64::NAN;
    assert_eq!(c.s_level(), 0);
  }

  fn ids(deck: Deck, n: usize) -> Vec<String> {
    (0..n).map(|i| deck.card_id(&i.to_string())).collect()
  }

  #[test]
  fn intervals_grow_and_lapses_reset() {
    let mut s = Schedule::default();
    let id = Deck::QCode.card_id("QRM");
    assert!((s.grade(&id, Grade::Good, 0, DAY) - 2.0).abs() < 1e-9);
    // 按时复习：2 天 × (2.5 + 0.05)
    let t = 2 * DAY_MS;
    let next = s.grade(&id, Grade::Good, t, DAY);
    assert!((next - 5.1).abs() < 1e-9, "{next}");
    // 忘记：10 分钟后再出现，ease 降低，计一次 lapse
    assert!(s.grade(&id, Grade::Again, t + DAY_MS, DAY).abs() < 1e-9);
    let c = &s.cards[&id];
    assert_eq!((c.lapses, c.due_ms), (1, t + DAY_MS + RELEARN_MS));
    assert!((c.ease - 2.35).abs() < 1e-9);
    // 忘记后再记得只隔 1 天
    assert!((s.grade(&id, Grade::Good, t + DAY_MS + RELEARN_MS, DAY) - 1.0).abs() < 1e-9);
    // 模糊：小幅增长并降低 ease
    let before = s.cards[&id].ease;
    let hard = s.grade(&id, Grade::Hard, t + 2 * DAY_MS + RELEARN_MS, DAY);
    assert!((1.0..=1.3).contains(&hard), "{hard}");
    assert!(s.cards[&id].ease < before);
  }

  #[test]
  fn queue_puts_due_first_and_limits_new_cards() {
    let mut s = Schedule::default();
    let all = ids(Deck::Morse, 30);
    let q = s.queue(Deck::Morse, &all, 0, DAY);
    assert_eq!(q.len(), NEW_PER_DAY as usize);
    for id in &q[..3] {
      s.grade(id, Grade::Again, 0, DAY);
    }
    // 3 张到期卡排在最前，今天剩下 7 张新卡额度
    let later = RELEARN_MS + 1;
    let q = s.queue(Deck::Morse, &all, later, DAY);
    assert_eq!(&q[..3], &all[..3]);
    assert_eq!(q.len(), 3 + 7);
    assert_eq!(s.due_by_deck(later).get(&Deck::Morse), Some(&3));
    assert_eq!(s.due_total(0), 0);
    // 第二天新卡额度重置
    assert_eq!(s.new_left(Deck::Morse, "2026-10-02"), NEW_PER_DAY);
    assert_eq!(s.progress(&all), (3, 0));
  }

  fn state_with(interval_days: f64) -> CardState {
    CardState {
      ease: 2.5,
      interval_days,
      due_ms: 0,
      last_ms: 0,
      reps: 1,
      lapses: 0,
    }
  }

  fn refs(v: &[String]) -> impl Iterator<Item = &str> {
    v.iter().map(String::as_str)
  }

  #[test]
  fn reading_of_empty_and_untouched_deck_is_zero() {
    let s = Schedule::default();
    assert_eq!(
      s.deck_reading(std::iter::empty(), &[]),
      DeckReading::default()
    );
    let all = ids(Deck::Phonetic, 4);
    // 新卡全进 S0 桶；没学过的卡组平均是 S0 而不是「无读数」。
    let r = s.deck_reading(refs(&all), &all);
    assert_eq!((r.learned, r.mature, r.total, r.avg_units), (0, 0, 4, 0));
    assert_eq!(r.queue_levels, [4, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  }

  #[test]
  fn reading_counts_unlearned_cards_as_s0_in_the_average() {
    let mut s = Schedule::default();
    let all = ids(Deck::Morse, 4);
    // 一张熟记（S9）+ 三张没学：(9 + 0×3) / 4 = 2.25 → S2，不会因为只学了一张就冲高。
    s.cards.insert(all[0].clone(), state_with(S_MATURE_DAYS));
    let r = s.deck_reading(refs(&all), &[]);
    assert_eq!((r.learned, r.mature, r.total), (1, 1, 4));
    assert_eq!(r.avg_units, 2);
    assert_eq!(r.queue_levels, [0; S_LEVELS]);
  }

  #[test]
  fn reading_average_rounds_half_up_and_caps_at_s9() {
    let mut s = Schedule::default();
    let all = ids(Deck::QCode, 2);
    // (9 + 0) / 2 = 4.5 → 半数进位到 S5。
    s.cards.insert(all[0].clone(), state_with(S_MATURE_DAYS));
    assert_eq!(s.deck_reading(refs(&all), &[]).avg_units, 5);
    // 全部熟记（含远超 21 天）= S9，不越界。
    s.cards.insert(all[0].clone(), state_with(180.0));
    s.cards.insert(all[1].clone(), state_with(S_MATURE_DAYS));
    let r = s.deck_reading(refs(&all), &[]);
    assert_eq!((r.mature, r.avg_units), (2, 9));
  }

  #[test]
  fn reading_bins_queue_by_s_level_with_duplicates() {
    let mut s = Schedule::default();
    let all = ids(Deck::Abbrev, 3);
    s.cards.insert(all[0].clone(), state_with(S_MATURE_DAYS)); // S9
    s.cards.insert(all[1].clone(), state_with(21.0 / 9.0 * 5.0)); // S5
    // all[2] 是新卡 → S0；all[1] 在队尾重复出现（忘了排回队尾）→ 计两次。
    let queue = vec![
      all[0].clone(),
      all[1].clone(),
      all[2].clone(),
      all[1].clone(),
    ];
    let r = s.deck_reading(refs(&all), &queue);
    assert_eq!(r.queue_levels, [1, 0, 0, 0, 0, 2, 0, 0, 0, 1]);
    assert_eq!(r.queue_levels.iter().sum::<usize>(), queue.len());
    // 队列里有卡组外的 id（不该发生）也只当 S0，不 panic。
    let r = s.deck_reading(refs(&all), &["x:?".to_owned()]);
    assert_eq!(r.queue_levels[0], 1);
  }

  #[test]
  fn ids_and_serde() {
    assert_eq!(Deck::of_id("g:驻波比"), Some(Deck::Glossary));
    assert_eq!(Deck::of_id("x:1"), None);
    assert_eq!(Deck::from_param("phonetic"), Some(Deck::Phonetic));
    let mut s = Schedule::default();
    s.grade("p:A", Grade::Good, 5, DAY);
    let back: Schedule = serde_json::from_str(&serde_json::to_string(&s).unwrap()).unwrap();
    assert_eq!(back, s);
  }
}
