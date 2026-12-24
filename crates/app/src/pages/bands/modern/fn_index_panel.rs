//! 03 脚注索引：24 条编号按 core 顺序两列排开，列出首见位置与引用次数。

use ham_web_core::bands::FOOTNOTES;
use leptos::prelude::*;

use super::fn_index_row::FnIndexRow;
use super::fn_intro_text;
use crate::i18n::tp;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn FnIndexPanel(
  active: RwSignal<Option<&'static str>>,
  jump: Callback<&'static str>,
) -> impl IntoView {
  let rows = FOOTNOTES
    .iter()
    .map(|footnote| {
      view! { <FnIndexRow code=footnote.code active=active jump=jump /> }
    })
    .collect_view();
  let meta = move || {
    let n = FOOTNOTES.len().to_string();
    tp("exam.formula-item-count", FOOTNOTES.len(), &[&n])
  };

  view! {
    <ModernPanel
      class="md-bd-fnpanel"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-bd-fn-title"
      aria_labelledby="md-bd-fn-title"
      title=TextValue::i18n("knowledge.bd-fn-title")
      meta=TextValue::from(Signal::derive(meta))
    >
      <p class="md-bd-section-intro">{move || fn_intro_text()}</p>
      <div class="md-bd-fnindex">{rows}</div>
    </ModernPanel>
  }
}
