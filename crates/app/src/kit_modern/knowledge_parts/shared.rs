//! 知识页面板共用的译文与计数。`mod.rs` 只重导出，调用点仍走 `knowledge_parts::`。

use crate::data::kt_tracked;
use crate::i18n::tp;

/// 交给视图求值，知识库词典到达后再取译文。
pub(crate) fn translated(text: &'static str) -> impl Fn() -> String {
  move || kt_tracked(text)
}

pub(crate) fn item_count_text(count: usize) -> String {
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

pub(crate) fn concept_count_text(count: usize) -> String {
  tp("knowledge.mdm-concept-count", count, &[&count.to_string()])
}

// 页头索引和带量词的面板说明分别沿用自己的三语词条。
pub(crate) fn short_tip_count_text(count: usize) -> String {
  tp("knowledge.lc-tip-count", count, &[&count.to_string()])
}

pub(crate) fn tip_count_text(count: usize) -> String {
  tp("knowledge.cw-tip-count", count, &[&count.to_string()])
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn panel_meta_counts_entries() {
    assert_eq!(item_count_text(3), "3 条");
    assert_eq!(concept_count_text(4), "4 概念");
    assert_eq!(short_tip_count_text(5), "5 要点");
    assert_eq!(tip_count_text(6), "6 条要点");
  }
}
