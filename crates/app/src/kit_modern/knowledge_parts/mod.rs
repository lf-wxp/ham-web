//! 知识页的概念与操作面板。各页负责把领域元数据对应到正文，组件只负责呈现。

mod concepts_panel;
mod ops_panel;

use crate::data::kt_tracked;
use crate::i18n::tp;

pub use concepts_panel::{ConceptReadout, ModernConceptsPanel};
pub use ops_panel::ModernOpsPanel;

/// 交给视图求值，知识库词典到达后再取译文。
pub(crate) fn translated(text: &'static str) -> impl Fn() -> String {
  move || kt_tracked(text)
}

fn item_count_text(count: usize) -> String {
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn panel_meta_counts_entries() {
    assert_eq!(item_count_text(3), "3 条");
    assert_eq!(item_count_text(4), "4 条");
    assert_eq!(item_count_text(5), "5 条");
    assert_eq!(item_count_text(6), "6 条");
  }
}
