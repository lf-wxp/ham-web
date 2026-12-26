//! 02 架设要点面板：说明 + C1–C4 四关。
//!
//! 标题与口径走 `ModernPanel` 默认正文内距（四向 14px）；四行是检查单的
//! 四行，不是可展开卡片。

use ham_web_core::antenna_installation::INSTALL_GATES;
use leptos::prelude::*;

use super::gate_row::AiGateRow;
use super::labels::gates_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AiGatesPanel() -> impl IntoView {
  let rows = (0..INSTALL_GATES.len())
    .map(|index| view! { <AiGateRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ai-gates"
      title_tag=PanelTitleTag::H2
      title_id="md-ai-gates-title"
      aria_labelledby="md-ai-gates-title"
      id="md-ai-gates"
      title=TextValue::i18n("knowledge.ai-gates-title")
      meta=TextValue::from(Signal::derive(gates_meta_text))
    >
      <p class="md-ai-intro">{move || t("knowledge.ai-gates-intro")}</p>
      <div class="md-ai-gate-list" role="list" aria-label=move || t("knowledge.ai-gates-aria")>
        {rows}
      </div>
    </ModernPanel>
  }
}
