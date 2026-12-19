//! 身份三读面板：三条技术身份卡（LoRa / Meshtastic / AREDN），SF / BW / CR 不在此重复。

use ham_web_core::lora_knowledge::LoraIdentity;
use leptos::prelude::*;

use super::identity_card::IdentityCard;
use super::panel_foot::PanelFoot;
use super::{identities_foot_text, identities_meta_text};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn IdentitiesPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(identities_meta_text));
  let cards = LoraIdentity::ALL
    .into_iter()
    .map(|identity| view! { <IdentityCard identity=identity /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-lor-identities-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.lor-identities-panel")
      meta=meta
    >
      <div class="md-lor-identities">{cards}</div>
      <PanelFoot>{move || identities_foot_text()}</PanelFoot>
    </ModernPanel>
  }
}
