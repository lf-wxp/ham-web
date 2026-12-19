//! 页头：眉标 + 30px 标题 + 派生总量 + 副标题 + 范围说明 + 静态标签（`STATIC · 编译期` / `SIG · INDEX`）。
//!
//! 复用 `ModernPageHead`：总量进 `badge`、静态标签进 `actions`、范围说明进 `children`；
//! 视觉取值由 `32-glossary.css` 的 `.md-gloss-page .md-page-head*` 收紧到设计板。

use leptos::prelude::*;

use super::summary_text;
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::TextValue;

#[component]
pub(super) fn GlossaryHead(
  total: usize,
  abbr_total: usize,
  category_total: usize,
) -> impl IntoView {
  let badge = ViewFn::from(move || {
    view! {
      <span class="md-gloss-count md-mono">
        {move || summary_text(total, abbr_total, category_total)}
      </span>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("knowledge.glossary-kicker")
      title=Signal::derive(move || t("shell.glossary"))
      subtitle=Signal::derive(move || t("knowledge.common-ham-terms-english"))
      badge=badge
    >
      <p class="md-gloss-scope-line">{move || t("knowledge.glossary-scope-line")}</p>
    </ModernPageHead>
  }
}
