//! 易错知识点「归因图谱」的读数模型：一次扫描把总览、份额、热度与正确率都算好。
//!
//! 现代风与像素风都只读这里的结果，不再各算一遍 `heat_level` / `rate()` / 分母；
//! 数据源仍是 [`domains_of`](crate::mistake_book::domains_of) 与 [`StudyStats`]，不新增统计口径。
//! 放在核心是为了能单测：并列最热取谁、份额取整、空输入都是口径问题，不该只靠视图注释保证。

use crate::categories::top_category;
use crate::mistake_book::{DomainAgg, StudyStats, heat_level};

/// 一格知识点读数。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AtlasCell {
  /// 官方分类码 P。
  pub code: &'static str,
  /// 知识点名（中文原文，界面走知识词典翻译）。
  pub name: &'static str,
  /// 该知识点下的错题数。
  pub mistakes: usize,
  /// 热力档位 1–4（分母是全局最热的那个知识点）。
  pub level: u8,
  /// 累计正确率（整数百分比）；没有任何累计作答时为 `None`。
  pub accuracy: Option<u32>,
}

/// 一个域块读数。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AtlasDomain {
  /// 一级分类 key。
  pub top: &'static str,
  /// 域名（一级分类词条；找不到分类时退回 key）。
  pub name: &'static str,
  /// 域内错题数。
  pub mistakes: usize,
  /// 域内累计答错次数。
  pub total_wrong: u32,
  /// 本域错题数 ÷ 全部已归因错题（整数百分比，见 [`share_percent`]）。
  pub share: u32,
  /// 域内知识点格（顺序沿用输入：错题数降序）。
  pub cells: Vec<AtlasCell>,
}

/// 最热知识点（总览第三格）：只带读要用的三项。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AtlasHottest {
  pub code: &'static str,
  pub name: &'static str,
  pub mistakes: usize,
}

/// 整页读数。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct MistakeAtlas {
  /// 已归因错题总数（只含带分类码的错题）。
  pub total_mistakes: usize,
  /// 累计答错次数（含同一题重复答错）。
  pub total_wrong: u32,
  pub domain_count: usize,
  pub topic_count: usize,
  /// 最热知识点的错题数（格色与图例的分母）。
  pub global_max: usize,
  /// 最热域的错题数（像素风域行量条的分母；现代风读 [`AtlasDomain::share`]）。
  pub domain_max: usize,
  /// 最热知识点；无数据时为 `None`。
  pub hottest: Option<AtlasHottest>,
  pub domains: Vec<AtlasDomain>,
}

impl MistakeAtlas {
  /// 从域聚合与累计统计派生整页读数。
  ///
  /// 并列最热取「域顺序在前、域内顺序在前」的第一个：输入的两层顺序本身都是错题数降序，
  /// 所以这里只在线性扫描里保留第一个最大值。
  #[must_use]
  pub fn build(domains: Vec<DomainAgg>, stats: &StudyStats) -> Self {
    let total_mistakes: usize = domains.iter().map(|d| d.mistakes).sum();
    // 累计答错是历史计数，没有上限保证；饱和相加好过 debug 下溢出 panic。
    let total_wrong: u32 = domains
      .iter()
      .fold(0u32, |acc, d| acc.saturating_add(d.total_wrong));
    let topic_count: usize = domains.iter().map(|d| d.topics.len()).sum();
    let global_max = domains
      .iter()
      .flat_map(|d| d.topics.iter())
      .map(|t| t.mistakes)
      .max()
      .unwrap_or(0);
    let domain_max = domains.iter().map(|d| d.mistakes).max().unwrap_or(0);
    let mut hottest: Option<AtlasHottest> = None;
    for topic in domains.iter().flat_map(|d| d.topics.iter()) {
      if hottest.is_none_or(|best| topic.mistakes > best.mistakes) {
        hottest = Some(AtlasHottest {
          code: topic.code,
          name: topic.name,
          mistakes: topic.mistakes,
        });
      }
    }
    let domain_count = domains.len();
    let domains = domains
      .into_iter()
      .map(|d| {
        let cells = d
          .topics
          .iter()
          .map(|t| AtlasCell {
            code: t.code,
            name: t.name,
            mistakes: t.mistakes,
            level: heat_level(t.mistakes, global_max),
            accuracy: stats
              .total
              .subs
              .get(t.code)
              .and_then(|s| s.rate())
              .map(rate_percent),
          })
          .collect();
        AtlasDomain {
          top: d.top,
          name: top_category(d.top).map_or(d.top, |c| c.name),
          mistakes: d.mistakes,
          total_wrong: d.total_wrong,
          share: share_percent(d.mistakes, total_mistakes),
          cells,
        }
      })
      .collect();
    Self {
      total_mistakes,
      total_wrong,
      domain_count,
      topic_count,
      global_max,
      domain_max,
      hottest,
      domains,
    }
  }
}

/// 份额（整数百分比，四舍五入）。合计可能因取整不等于 100%，精确值由文字给出。
#[must_use]
pub fn share_percent(mistakes: usize, total: usize) -> u32 {
  if total == 0 {
    return 0;
  }
  // 份额不会超过 100：`mistakes` 是 `total` 的一部分；`min` 只防输入自相矛盾。
  let pct = (mistakes as f64 / total as f64 * 100.0).round();
  pct.clamp(0.0, 100.0) as u32
}

/// 0–1 的正确率 → 整数百分比（四舍五入）。
fn rate_percent(rate: f64) -> u32 {
  (rate * 100.0).round().clamp(0.0, 100.0) as u32
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::mistake_book::{Tally, TopicAgg};

  fn topic(code: &'static str, top: &'static str, mistakes: usize, wrong: u32) -> TopicAgg {
    TopicAgg {
      code,
      name: "知识点",
      top,
      top_name: "域",
      mistakes,
      total_wrong: wrong,
    }
  }

  fn domain(top: &'static str, topics: Vec<TopicAgg>) -> DomainAgg {
    DomainAgg {
      top,
      mistakes: topics.iter().map(|t| t.mistakes).sum(),
      total_wrong: topics.iter().map(|t| t.total_wrong).sum(),
      topics,
    }
  }

  #[test]
  fn empty_input_yields_an_empty_atlas() {
    let atlas = MistakeAtlas::build(Vec::new(), &StudyStats::default());
    assert_eq!(atlas.total_mistakes, 0);
    assert_eq!(atlas.total_wrong, 0);
    assert_eq!((atlas.domain_count, atlas.topic_count), (0, 0));
    assert_eq!(atlas.global_max, 0);
    assert_eq!(atlas.domain_max, 0);
    assert!(atlas.hottest.is_none());
    assert!(atlas.domains.is_empty());
  }

  #[test]
  fn single_mistake_is_the_hottest_cell_and_whole_share() {
    let atlas = MistakeAtlas::build(
      vec![domain("x", vec![topic("P1", "x", 1, 3)])],
      &StudyStats::default(),
    );
    assert_eq!(atlas.total_mistakes, 1);
    assert_eq!(atlas.total_wrong, 3);
    assert_eq!(atlas.global_max, 1);
    // 像素风域行量条的分母：只有一个域时它就是满档。
    assert_eq!(atlas.domain_max, 1);
    let cell = atlas.domains[0].cells[0];
    assert_eq!(cell.level, 4);
    assert_eq!(cell.accuracy, None);
    assert_eq!(atlas.domains[0].share, 100);
    assert_eq!(atlas.hottest.map(|h| h.code), Some("P1"));
  }

  #[test]
  fn ties_pick_the_first_in_domain_then_topic_order() {
    let atlas = MistakeAtlas::build(
      vec![
        domain("a", vec![topic("A1", "a", 3, 3), topic("A2", "a", 3, 3)]),
        domain("b", vec![topic("B1", "b", 3, 3)]),
      ],
      &StudyStats::default(),
    );
    assert_eq!(atlas.hottest.map(|h| h.code), Some("A1"));
    assert_eq!(atlas.global_max, 3);
  }

  #[test]
  fn totals_and_levels_follow_the_global_max() {
    let atlas = MistakeAtlas::build(
      vec![
        domain("a", vec![topic("A1", "a", 8, 10), topic("A2", "a", 2, 2)]),
        domain("b", vec![topic("B1", "b", 4, 5)]),
      ],
      &StudyStats::default(),
    );
    assert_eq!(atlas.total_mistakes, 14);
    assert_eq!(atlas.total_wrong, 17);
    assert_eq!((atlas.domain_count, atlas.topic_count), (2, 3));
    assert_eq!(atlas.domain_max, 10);
    // 8/8 → 4 档；2/8 = 0.25 → 1 档；4/8 = 0.5 → 2 档。
    assert_eq!(atlas.domains[0].cells[0].level, 4);
    assert_eq!(atlas.domains[0].cells[1].level, 1);
    assert_eq!(atlas.domains[1].cells[0].level, 2);
  }

  #[test]
  fn total_wrong_saturates_instead_of_overflowing() {
    let atlas = MistakeAtlas::build(
      vec![
        domain("a", vec![topic("A1", "a", 1, u32::MAX)]),
        domain("b", vec![topic("B1", "b", 1, 2)]),
      ],
      &StudyStats::default(),
    );
    assert_eq!(atlas.total_wrong, u32::MAX);
  }

  #[test]
  fn accuracy_comes_from_lifetime_tally_rounded_to_percent() {
    let mut stats = StudyStats::default();
    stats.total.subs.insert(
      "A1".to_owned(),
      Tally {
        answered: 3,
        correct: 2,
      },
    );
    // 没有作答记录的知识点正确率为 None，而不是 0%。
    stats.total.subs.insert("A2".to_owned(), Tally::default());
    let atlas = MistakeAtlas::build(
      vec![domain(
        "a",
        vec![topic("A1", "a", 2, 2), topic("A2", "a", 1, 1)],
      )],
      &stats,
    );
    assert_eq!(atlas.domains[0].cells[0].accuracy, Some(67));
    assert_eq!(atlas.domains[0].cells[1].accuracy, None);
  }

  #[test]
  fn unknown_top_category_falls_back_to_its_key() {
    let atlas = MistakeAtlas::build(
      vec![domain(
        "no-such-top",
        vec![topic("P1", "no-such-top", 1, 1)],
      )],
      &StudyStats::default(),
    );
    assert_eq!(atlas.domains[0].name, "no-such-top");
  }

  #[test]
  fn share_percent_rounds_and_guards_zero() {
    assert_eq!(share_percent(0, 0), 0);
    assert_eq!(share_percent(5, 0), 0);
    assert_eq!(share_percent(1, 3), 33);
    assert_eq!(share_percent(2, 3), 67);
    assert_eq!(share_percent(3, 3), 100);
    // 取整后的合计不保证等于 100：1/3 × 3 = 99。
    assert_eq!((0..3).map(|_| share_percent(1, 3)).sum::<u32>(), 99);
    // 自相矛盾的输入不会冲出 100。
    assert_eq!(share_percent(9, 3), 100);
  }
}
