use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::translated;
use crate::kit_modern::TipsPanelClasses;

/// 自动编号的操作要点。外层由面板选择 `article` 或有序列表的 `li`。
#[component]
pub fn ModernTipFields(
  classes: TipsPanelClasses,
  index: usize,
  text: &'static str,
  tag: &'static str,
  /// 标签和关键词来自同一词典，正文始终走知识库。
  label_text: fn(&str) -> String,
  #[prop(optional)] en: Option<&'static str>,
  /// 关键词的样式类和译文来源。
  #[prop(optional)]
  keyword: Option<(&'static str, &'static str)>,
) -> impl IntoView {
  view! {
    <span class=classes.number aria-hidden="true">{format_ordinal(index)}</span>
    <span class=classes.tag>
      {move || label_text(tag)}
      {en.map(|en| view! { <i class="md-mono">{en}</i> })}
    </span>
    <p class=classes.text>{translated(text)}</p>
    {keyword.map(|(class, key)| view! {
      <span class=class>{move || label_text(key)}</span>
    })}
  }
}
