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

  view! {
    <ModernPanel
      class=classes.panel
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.mdm-rules-panel")
      meta=TextValue::from(Signal::derive(move || tips_meta(tips.len())))
    >
      <div class=classes.list>{rows}</div>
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
