//! 连续辨析册：一块面板装下 10 组，组与组之间只用 1px 分隔线。
//!
//! 组头、常见混淆、A–D 概念行与「一句话记住」都来自
//! `ham_web_core::confusables::CONFUSABLES`；不折叠、不截断、不加详情页。

use ham_web_core::confusables::CONFUSABLES;
use leptos::prelude::*;

use super::entry::ConfusableEntry;
use super::{concepts_count_text, total_concepts};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ConfusablesManual(
  #[prop(into)] highlight: Signal<Option<usize>>,
  #[prop(into)] target: Signal<Option<usize>>,
) -> impl IntoView {
  let total = total_concepts();
  let meta = TextValue::from(Signal::derive(move || {
    format!(
      "{} · {}",
      concepts_count_text(total),
      t("exam.confusables-fixed-order")
    )
  }));

  view! {
    <ModernPanel
      class="md-conf-manual"
      title_tag=PanelTitleTag::P
      flush=true
      title=TextValue::i18n("exam.confusables-entries-panel")
      meta=meta
    >
      <div class="md-conf-manual-body">
        {CONFUSABLES
          .iter()
          .enumerate()
          .map(|(index, group)| {
            view! { <ConfusableEntry index=index group=*group highlight=highlight target=target /> }
          })
          .collect_view()}
      </div>
    </ModernPanel>
  }
}
