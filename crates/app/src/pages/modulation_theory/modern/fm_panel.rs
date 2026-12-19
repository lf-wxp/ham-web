//! FM 四效应面板：2×2 方向图卡 + 派生说明脚注。
//!
//! 四张卡的术语与说明逐字照录 `FM_EFFECTS`；图只表达方向与拐点，不画实测曲线，
//! 也不标坐标数值。

use ham_web_core::modulation_theory::FM_EFFECTS;
use leptos::prelude::*;

use super::fm_card::FmCard;
use super::fm_meta_text;
use super::panel_foot::PanelFoot;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn FmPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(fm_meta_text));
  let cards = FM_EFFECTS
    .iter()
    .enumerate()
    .map(|(index, _)| view! { <FmCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-mdt-fm-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.mdt-fm-panel")
      meta=meta
    >
      <div class="md-mdt-fm-grid">{cards}</div>
      <PanelFoot>{move || t("knowledge.mdt-fm-foot")}</PanelFoot>
    </ModernPanel>
  }
}
