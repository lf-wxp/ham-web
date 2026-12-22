//! 常用频率（现代风）：按设计板 `pg_frequencies` 落成 S9「频率台」（FREQUENCY DECK）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 `6 组 · 28 个频点 · 1 条提醒` /
//! 副标题 / 范围说明 + 340px 频点分布）→ 01 应急频带（遇险与应急 4 个读数单元）→
//! 02–06 频道台（5 层 24 条 + 信标 ±500 Hz 保护带 + 数字模式读法）。
//!
//! 数据口径：6 组名、28 条（频率, 用途）与 1 条保护带脚注全部来自
//! `ham_web_core::frequencies`（编译期常量）；中文原文经 `kt_tracked` 走知识库词典。
//! 分布条、组跨度、波段徽标、用途旗标与数字模式读法只是呈现派生，用途整句仍完整显示；
//! 所有计数由数组长度派生。页面无输入 / 判分 / 筛选 / 存储 / 请求；页尾「自测 3 题」与
//! 「相关主题」仍由路由外壳追加；设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板
//! 与页头签名徽标不进产品页。

mod deck_panel;
mod distribution;
mod guard;
mod head;
mod page;
mod read_note;
mod tier;
mod tier_row;
mod watch_cell;
mod watch_panel;

use ham_web_core::frequencies::{FREQ_GROUPS, total_freqs};

use crate::data::kt_tracked;
use crate::i18n::{tf, tp};

pub(crate) use page::ModernFrequenciesPage;

/// 各卡共用同一种文本闭包，减少视图泛型实例；词典到达后仍由视图重新取译文。
fn translated(text: &'static str) -> impl Fn() -> String {
  move || kt_tracked(text)
}

/// 01 应急频带取首组；02–06 频道台渲染它之后的其余各组。
pub(super) const WATCH_INDEX: usize = 0;
pub(super) const DECK_START_INDEX: usize = WATCH_INDEX + 1;

/// 频点条数的紧凑复数文案（`4 频点`，与 FT8 页共用的中性计数词条）。
pub(super) fn freq_count_text(count: usize) -> String {
  tp("knowledge.freq-count", count, &[&count.to_string()])
}

/// 分组条数的复数文案（`6 组`）。
pub(super) fn group_count_text(count: usize) -> String {
  tp("common.group-count", count, &[&count.to_string()])
}

/// 提醒条数的复数文案（`1 条提醒`）。
pub(super) fn note_count_text(count: usize) -> String {
  tp("knowledge.frq-note-count", count, &[&count.to_string()])
}

/// 页头总频点数（`28 个频点`）。
pub(super) fn total_freq_count_text(count: usize) -> String {
  tp("knowledge.frq-freq-count", count, &[&count.to_string()])
}

/// 频道台面板头口径：`02–06 · 5 组 24 频点`（组号范围与条数由常量派生）。
pub(super) fn deck_meta_text() -> String {
  let rest = &FREQ_GROUPS[DECK_START_INDEX..];
  let start = format!("{:02}", DECK_START_INDEX + 1);
  let end = format!("{:02}", FREQ_GROUPS.len());
  let groups = group_count_text(rest.len());
  let freqs = freq_count_text(rest.iter().map(|group| group.freqs.len()).sum());
  tf("knowledge.frq-deck-meta", &[&start, &end, &groups, &freqs])
}

/// 分布面板头的总点数（`28 点`）。
pub(super) fn dist_total_text() -> String {
  tf("knowledge.frq-dist-total", &[&total_freqs().to_string()])
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::i18n::t;
  use ham_web_core::frequencies::{
    FREQ_GROUP_META, FREQ_ROW_META, group_span, max_group_freqs, note_count,
  };

  #[test]
  fn panel_counts_derive_from_the_core_tables() {
    assert_eq!(freq_count_text(FREQ_GROUPS[0].freqs.len()), "4 频点");
    assert_eq!(group_count_text(FREQ_GROUPS.len()), "6 组");
    assert_eq!(total_freq_count_text(total_freqs()), "28 个频点");
    assert_eq!(note_count_text(note_count()), "1 条提醒");
    assert_eq!(deck_meta_text(), "02–06 · 5 组 24 频点");
    assert_eq!(dist_total_text(), "28 点");
    assert_eq!(max_group_freqs(), 9);
  }

  #[test]
  fn scope_explains_limits_without_design_copy() {
    let scope = t("knowledge.frq-scope");
    assert!(scope.contains("频点速查"));
    assert!(!scope.contains("{}"));
    assert!(!scope.contains(|c: char| c.is_ascii_digit()));
    assert!(scope.contains("不展开"));
    for forbidden in ["页尾", "路由外壳", "照录", "core", "派生"] {
      assert!(
        !scope.contains(forbidden),
        "范围说明含设计期说明「{forbidden}」：{scope}"
      );
    }
  }

  #[test]
  fn footnotes_keep_only_reader_facing_caveats() {
    for key in [
      "knowledge.frq-watch-foot",
      "knowledge.frq-dist-note",
      "knowledge.frq-deck-foot",
      "knowledge.frq-scope",
    ] {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
      for forbidden in [
        "原文",
        "逐字",
        "照录",
        "core",
        "派生",
        "FREQ_GROUPS",
        "路由外壳",
      ] {
        assert!(
          !text.contains(forbidden),
          "{key} 含设计期说明「{forbidden}」：{text}"
        );
      }
    }
  }

  #[test]
  fn meta_tables_cover_every_group_and_row() {
    assert_eq!(FREQ_GROUP_META.len(), FREQ_GROUPS.len());
    assert_eq!(FREQ_ROW_META.len(), FREQ_GROUPS.len());
    for (rows, group) in FREQ_ROW_META.iter().zip(FREQ_GROUPS) {
      assert_eq!(rows.len(), group.freqs.len());
    }
  }

  /// 频道台每层都要有组跨度；保护带按带 `note` 的组挂载，不靠硬编码下标。
  #[test]
  fn deck_tiers_have_spans_and_guard_follows_the_note() {
    assert!(WATCH_INDEX < DECK_START_INDEX);
    for group in &FREQ_GROUPS[DECK_START_INDEX..] {
      assert!(
        group_span(group).is_some(),
        "频道台每组应有组跨度：{}",
        group.category
      );
    }
    assert_eq!(
      FREQ_GROUPS[DECK_START_INDEX..]
        .iter()
        .filter(|group| group.note.is_some())
        .count(),
      note_count()
    );
  }
}
