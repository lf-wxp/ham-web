//! 双模式盘面板：FT8 / FT4 两张模式盘（音梳示意）+ 时间同步 / 软件两张前置卡。

use ham_web_core::ft8::FT8_CONCEPTS;
use leptos::prelude::*;

use super::mode_plate::ModePlate;
use super::panel_foot::PanelFoot;
use super::plates_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ModePlates() -> impl IntoView {
  let plates = (0..FT8_CONCEPTS.len())
    .map(|index| view! { <ModePlate index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ft8-modes"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.ft8-modes-panel")
      meta=TextValue::from(Signal::derive(plates_meta_text))
    >
      <div class="md-ft8-plates">{plates}</div>
      <PanelFoot>{move || t("knowledge.ft8-plates-foot")}</PanelFoot>
    </ModernPanel>
  }
}
