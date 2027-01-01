//! 03 设计四关的右侧读法栏：一句读法提示 + 32px 行动色短线 + 工序序列（固定英文微标签）。
//!
//! 三语长句在 240px 栏里自动折行；`<720` 整块隐藏，四条建议本身仍按 05–08 排列。

use leptos::prelude::*;

use super::labels::pass_sequence_text;
use crate::i18n::t;

#[component]
pub(super) fn QslcPassesSide() -> impl IntoView {
  view! {
    <div class="md-qslc-passes-side">
      <p class="md-qslc-side-note">{move || t("knowledge.qslc-passes-note")}</p>
      <div class="md-qslc-side-rule" aria-hidden="true"></div>
      <p class="md-qslc-side-note md-mono">{move || pass_sequence_text()}</p>
    </div>
  }
}
