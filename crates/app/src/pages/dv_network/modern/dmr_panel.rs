//! DMR 机理面板：60 ms 帧条 + 3 条机理行 + Tier 竖梯（3 级）+ 脚注。

use ham_web_core::dv_network::{dmr_mechanics, dmr_tiers};
use leptos::prelude::*;

use super::dmr_meta_text;
use super::frame_bar::FrameBar;
use super::mech_row::MechRow;
use super::panel_foot::PanelFoot;
use super::tier_row::TierRow;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn DmrPanel() -> impl IntoView {
  let mech_rows = (0..dmr_mechanics().len())
    .map(|index| view! { <MechRow index=index /> })
    .collect_view();
  let tier_rows = (0..dmr_tiers().len())
    .map(|index| view! { <TierRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-dvn-dmr-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.dmr-mechanism")
      meta=TextValue::from(Signal::derive(dmr_meta_text))
    >
      <FrameBar />
      <div class="md-dvn-mechs">{mech_rows}</div>
      <div class="md-dvn-tier-band">
        <span class="md-dvn-tier-band-title">
          {move || t("knowledge.dvn-tier-band-title")}
        </span>
        <span class="md-dvn-tier-band-meta md-mono">"I → II → III"</span>
      </div>
      <div class="md-dvn-tiers">{tier_rows}</div>
      <PanelFoot>{move || t("knowledge.dvn-dmr-foot")}</PanelFoot>
    </ModernPanel>
  }
}
