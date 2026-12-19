//! 仪器页要点：标签只作分组，正文按知识库原序呈现。

use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::{ModernPanel, ModernPanelFoot, PanelTitleTag};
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
  pub foot: &'static str,
}

fn tips_meta(count: usize) -> String {
  tp("knowledge.lc-notes-meta", count, &[&count.to_string()])
}

/// 数字通信原理和 LoRa 共用含五个标签及正文条数的脚注模板。
///
/// 签名固定 5 个标签：与 `knowledge.dcm-tips-foot` 的 5 个标签占位符一一对应，
/// 多 / 少一条都不是改这里能修的（模板得一起改），由单测锁住两边的槽数。
pub(crate) fn five_tip_foot(keys: [&'static str; 5]) -> String {
  let count = keys.len();
  let [a, b, c, d, e] = keys.map(t);
  tp(
    "knowledge.dcm-tips-foot",
    count,
    &[&a, &b, &c, &d, &e, &count.to_string()],
  )
}

#[component]
pub fn ModernTipsPanel(
  classes: TipsPanelClasses,
  tips: &'static [&'static str],
  tag_keys: &'static [&'static str],
  foot: fn() -> String,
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
      <ModernPanelFoot class=classes.foot>{foot}</ModernPanelFoot>
    </ModernPanel>
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn tips_meta_uses_the_number_of_rows() {
    assert_eq!(tips_meta(4), "4 条 · 原文顺序");
    assert_eq!(tips_meta(5), "5 条 · 原文顺序");
  }

  #[test]
  fn five_tip_foot_fills_five_tag_slots_and_the_count() {
    let template = t("knowledge.dcm-tips-foot");
    assert_eq!(
      template.matches("{}").count(),
      6,
      "脚注模板应有 5 个标签槽 + 1 个条数槽"
    );
    assert_eq!(
      five_tip_foot(["a", "b", "c", "d", "e"]),
      "标签（a / b / c / d / e）是呈现派生；5 条正文逐字照录原文，顺序不变。"
    );
  }
}
