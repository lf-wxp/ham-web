//! 四题索引：四个专题各一行入口，键读数只摘原文里的数字或公式；不是可点目录。

use ham_web_core::antenna_topics::ATP_TOPICS;
use leptos::prelude::*;

use super::index_row::AtpIndexRow;
use crate::i18n::t;

#[component]
pub(super) fn AtpIndex() -> impl IntoView {
  let rows = (0..ATP_TOPICS.len())
    .map(|index| view! { <AtpIndexRow index=index /> })
    .collect_view();

  view! {
    <div class="md-atp-index" role="list" aria-label=move || t("knowledge.atp-index-aria")>
      {rows}
    </div>
    <p class="md-atp-index-note">{move || t("knowledge.atp-index-note")}</p>
  }
}
