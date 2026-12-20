//! 仪器页要点：标签只作分组，正文按知识库原序呈现。

use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::{ModernPanel, PanelTitleTag};
use crate::data::kt_tracked;
use crate::i18n::{t, tp};
use crate::ui::TextValue;

/// 保留各页的样式和定位契约，避免逐行拼接类名。
pub struct TipsPanelClasses {
  pub panel: &'static str,
  pub list: &'static str,
  pub row: &'static str,
  pub number: &'static str,
  pub tag: &'static str,
  pub text: &'static str,
}

fn tips_meta(count: usize) -> String {
  tp("exam.formula-item-count", count, &[&count.to_string()])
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
  // 条数与标签数不等时不能静默截断（`zip` 会悄悄丢掉多出来的要点），运行期就报错。
  assert_eq!(
    tips.len(),
    tag_keys.len(),
    "tips and tag_keys must have the same length: tips={} tag_keys={}",
    tips.len(),
    tag_keys.len()
  );
  let rows = tips
    .iter()
    .zip(tag_keys)
    .enumerate()
    .map(|(index, (&tip, &tag_key))| {
      view! {
        <article class=classes.row data-tip=(index + 1).to_string()>
          <span class=classes.number aria-hidden="true">{format_ordinal(index)}</span>
          <span class=classes.tag>{move || t(tag_key)}</span>
          <p class=classes.text>{move || kt_tracked(tip)}</p>
        </article>
      }
    })
    .collect_view();
  let count = tips.len();
  let title = title.unwrap_or_else(|| TextValue::i18n("knowledge.mdm-rules-panel"));
  let meta = meta.unwrap_or_else(|| TextValue::from(Signal::derive(move || tips_meta(count))));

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

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn tips_meta_uses_the_number_of_rows() {
    assert_eq!(tips_meta(4), "4 条");
    assert_eq!(tips_meta(5), "5 条");
  }
}
