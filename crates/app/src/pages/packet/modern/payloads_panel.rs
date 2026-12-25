//! 应用载荷面板：APRS / Packet BBS / Winlink 三张载荷卡 + 脚注。

use ham_web_core::packet::PACKET_APPS;
use leptos::prelude::*;

use super::apps_meta_text;
use super::payload_card::PayloadCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PayloadsPanel() -> impl IntoView {
  let cards = (0..PACKET_APPS.len())
    .map(|index| view! { <PayloadCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pkt-apps-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.pkt-apps-panel")
      meta=TextValue::from(Signal::derive(apps_meta_text))
    >
      <div class="md-pkt-apps">{cards}</div>
      <ModernPanelFoot style=PanelFootStyle::Spaced>
        {move || t("knowledge.pkt-apps-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
