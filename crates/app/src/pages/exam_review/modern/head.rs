//! 考后复盘的页头：眉标 / 标题 / 短副标题 + 题库 / `LOCAL SAVE` 标签。
//!
//! 无快照时只保留 `LOCAL SAVE`（不显示题库与范围注）；有快照时把「只保留最近一次」
//! 的范围注放在副标题下方，避免与空态里的长导语重复。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, TextValue};

/// 复盘页头。
#[component]
pub(super) fn ReviewHead(
  /// 题库类别（`A` / `B` / `C`）；`None` 表示没有快照：不显示题库标签，也不显示范围注。
  #[prop(optional)]
  bank: Option<String>,
) -> impl IntoView {
  // 「只保留最近一次」只在有快照时有意义：没有快照时空态里已有导语，再写一遍会重复。
  let note = if bank.is_some() {
    TextValue::i18n("exam.review-latest-only")
  } else {
    TextValue::default()
  };
  // `Signal` 是 Copy：题库标签留在闭包里，外层 `ViewFn` 仍是 `Fn`。
  let bank_label =
    bank.map(|b| Signal::derive(move || format!("{} {}", t("exam.bank"), b.clone())));
  let tags = ViewFn::from(move || {
    view! {
      <span class="md-review-tags">
        {bank_label.map(|label| view! { <Badge>{move || label.get()}</Badge> })}
        <Badge>{move || t("rpg.local-data")}</Badge>
      </span>
    }
  });
  view! {
    <ModernPageHead
      kicker=TextValue::i18n("exam.review-kicker")
      title=Signal::derive(move || t("exam.post-exam-review"))
      subtitle=Signal::derive(move || t("exam.per-question-results-correct"))
      note=note
      actions=tags
    />
  }
}
