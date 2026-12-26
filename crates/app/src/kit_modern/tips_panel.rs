//! 仪器页要点：标签只作分组，正文按知识库原序呈现。

use leptos::prelude::*;

use super::knowledge_parts::{ModernTipFields, item_count_text};
use super::{ModernPanel, PanelTitleTag};
use crate::i18n::t;
use crate::ui::TextValue;

/// 保留各页的样式和定位契约，避免逐行拼接类名。
#[derive(Clone, Copy)]
pub struct TipsPanelClasses {
  pub panel: &'static str,
  pub list: &'static str,
  pub row: &'static str,
  pub number: &'static str,
  pub tag: &'static str,
  pub text: &'static str,
}

#[component]
pub fn ModernTipsPanel(
  classes: TipsPanelClasses,
  tips: &'static [&'static str],
  tag_keys: &'static [&'static str],
  /// 面板标题。不传时沿用共享的「要点 / KEY POINTS」；需要区分两族或另起标题的页面
  /// （如数字语音组网的数字族 / 模拟族要点）用它覆盖。
  #[prop(optional, into)]
  title: Option<TextValue>,
  /// 面板口径。不传时用 `{} 条`；传了则按页面自己的计数口径（如 `数字族 · 4 条`）。
  #[prop(optional, into)]
  meta: Option<TextValue>,
  /// 面板脚注（如「标签只是分组」这类读图提示），不传则没有脚注。
  #[prop(optional)]
  children: Option<Children>,
) -> impl IntoView {
  // 调用方用 `[&str; TIPS.len()]` 的数组类型或编译期断言保证等长；渲染路径不再 panic。
  // 若未来失配，仍保留全部要点，缺少标签的条目退化为空标签（debug 断言与单测兜底）。
  debug_assert_eq!(
    tips.len(),
    tag_keys.len(),
    "tips and tag_keys must have the same length: tips={} tag_keys={}",
    tips.len(),
    tag_keys.len()
  );
  let rows = tips
    .iter()
    .enumerate()
    .map(|(index, &tip)| {
      let tag_key = tag_keys.get(index).copied().unwrap_or_default();
      view! {
        <article class=classes.row data-tip=(index + 1).to_string()>
          <ModernTipFields classes=classes index=index text=tip tag=tag_key label_text=t />
        </article>
      }
    })
    .collect_view();
  let count = tips.len();
  let title = title.unwrap_or_else(|| TextValue::i18n("knowledge.mdm-rules-panel"));
  let meta =
    meta.unwrap_or_else(|| TextValue::from(Signal::derive(move || item_count_text(count))));

  view! {
    <ModernPanel
      class=classes.panel
      title_tag=PanelTitleTag::H2
      flush=true
      title=title
      meta=meta
    >
      <div class=classes.list>{rows}</div>
      {children.map(|children| children())}
    </ModernPanel>
  }
}
