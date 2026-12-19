//! 解调（检波）面板：4 行检波模块 + 派生说明脚注。
//!
//! 四条方式的名称、适用与原理逐字照录 `DEMOD_METHODS`；图标只表达动作，
//! 不把「适用」改写成「只能用于」。

use ham_web_core::modulation_theory::DEMOD_METHODS;
use leptos::prelude::*;

use super::demod_meta_text;
use super::demod_row::DemodRow;
use super::panel_foot::PanelFoot;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn DemodPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(demod_meta_text));
  let rows = DEMOD_METHODS
    .iter()
    .enumerate()
    .map(|(index, _)| view! { <DemodRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-mdt-demod-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.mdt-demod-panel")
      meta=meta
    >
      <div class="md-mdt-demod">{rows}</div>
      <PanelFoot>{move || t("knowledge.mdt-demod-foot")}</PanelFoot>
    </ModernPanel>
  }
}
