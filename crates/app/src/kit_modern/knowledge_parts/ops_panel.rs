use leptos::prelude::*;

use super::{item_count_text, translated};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

/// 与 `ModernTipsPanel` 不同，保留有序列表、领域编号和知识库标签，不另编序号。
#[component]
pub fn ModernOpsPanel(
  class: &'static str,
  /// 行类沿用各页在仪器面板中的首尾间距规则。
  row_class: &'static str,
  title_id: &'static str,
  title: TextValue,
  tips: &'static [&'static str],
  number_and_tag: fn(usize) -> (&'static str, &'static str),
  #[prop(optional)] flush: bool,
) -> impl IntoView {
  let rows = tips
    .iter()
    .enumerate()
    .map(|(index, &text)| {
      let (no, tag) = number_and_tag(index);
      view! {
        <li class=row_class>
          <span class="md-knowledge-op-no md-mono">{no}</span>
          <span class="md-knowledge-op-tag">{translated(tag)}</span>
          <p>{translated(text)}</p>
        </li>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class=class
      title_tag=PanelTitleTag::H2
      title_id=title_id
      aria_labelledby=title_id
      title=title
      meta=Signal::derive(move || item_count_text(tips.len()))
      flush=flush
    >
      <ol class="md-knowledge-ops">{rows}</ol>
    </ModernPanel>
  }
}
