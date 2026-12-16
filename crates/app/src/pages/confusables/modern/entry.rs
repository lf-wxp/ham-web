//! 辨析单组：组号 / 组名 / 计数 / 常见混淆 / A–D 概念行 / 一句话记住。
//!
//! 组号与锚点由 `enumerate()` 派生；高亮只加在组容器上（2s 后由页面壳清除），
//! 直接点索引时的目标高亮（`data-target`）只画左轨，不显示「当前回看」标签。

use ham_web_core::confusables::Confusable;
use leptos::prelude::*;

use super::{concepts_count_text, group_id, group_no, group_title_id};
use crate::data::core_text_tracked;
use crate::i18n::t;
use crate::kit_modern::ModernTakeaway;
use crate::ui::TextValue;

/// 概念行前缀字母（`A`…`Z`）；超出 26 行时退化为序号，避免 `b'A' + row` 越界。
fn row_letter(row: usize) -> String {
  if row < 26 {
    char::from(b'A' + row as u8).to_string()
  } else {
    (row + 1).to_string()
  }
}

#[component]
pub(super) fn ConfusableEntry(
  index: usize,
  group: Confusable,
  #[prop(into)] highlight: Signal<Option<usize>>,
  #[prop(into)] target: Signal<Option<usize>>,
) -> impl IntoView {
  let id = group_id(index);
  let title_id = group_title_id(index);
  let title_id_attr = title_id.clone();
  let no = group_no(index);
  let count = group.items.len();
  let title = group.title;
  let confusion = group.confusion;
  let items = group.items;
  let tip = group.tip;
  let highlighted = move || (highlight.get() == Some(index)).then_some("1");
  let targeted = move || (target.get() == Some(index)).then_some("1");

  view! {
    <section
      class="md-conf-entry"
      id=id
      aria-labelledby=title_id_attr
      tabindex="-1"
      data-highlight=highlighted
      data-target=targeted
    >
      <div class="md-conf-entry-head">
        <span class="md-conf-entry-num md-mono" aria-hidden="true">{no}</span>
        <h2 class="md-conf-entry-title" id=title_id>
          {move || core_text_tracked(title)}
        </h2>
        <span class="md-conf-entry-back">
          {move || t("exam.confusables-back-highlight")}
        </span>
        <span class="md-conf-entry-count md-mono">
          {move || concepts_count_text(count)}
        </span>
      </div>

      <p class="md-conf-confusion">
        <span class="md-conf-confusion-label">
          {move || t("exam.confusables-confusion-label")}
        </span>
        <span>{move || core_text_tracked(confusion)}</span>
      </p>

      <dl class="md-conf-rows">
        {items
          .iter()
          .enumerate()
          .map(|(row, &(name, desc))| {
            let key = row_letter(row);
            view! {
              <div class="md-conf-row">
                <span class="md-conf-row-key md-mono" aria-hidden="true">{key}</span>
                <dt class="md-conf-row-name">{move || core_text_tracked(name)}</dt>
                <dd class="md-conf-row-desc">{move || core_text_tracked(desc)}</dd>
              </div>
            }
          })
          .collect_view()}
      </dl>

      <ModernTakeaway label=TextValue::i18n("exam.remember")>
        {move || core_text_tracked(tip)}
      </ModernTakeaway>
    </section>
  }
}
