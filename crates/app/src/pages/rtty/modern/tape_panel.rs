//! 操作纸条面板：4 条冲孔纸带式操作要点 + 脚注。

use ham_web_core::rtty::RTTY_TIPS;
use leptos::prelude::*;

use super::panel_foot::PanelFoot;
use super::tip_row::TipRow;
use super::tips_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn TapePanel() -> impl IntoView {
  let rows = (0..RTTY_TIPS.len())
    .map(|index| view! { <TipRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-rt-tips"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.rt-tips-panel")
      meta=TextValue::from(Signal::derive(tips_meta_text))
    >
      <div class="md-rt-tape">{rows}</div>
      <PanelFoot>{move || t("knowledge.rt-tips-foot")}</PanelFoot>
    </ModernPanel>
  }
}
