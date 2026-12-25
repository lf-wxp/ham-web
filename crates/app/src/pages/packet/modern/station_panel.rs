//! 台站链面板：KISS / TNC / Digipeater 三张等宽卡 + 两枚 36px 细线箭头 + 脚注。
//!
//! 面板头走 `ModernPanel`（`H2`，`flush`），脚注走 `ModernPanelFoot`；容器 `role="list"`，
//! 每张卡 `role="listitem"`，箭头 `aria-hidden`，名称挂 `aria-labelledby`。

use ham_web_core::packet::PACKET_STATIONS;
use leptos::prelude::*;

use super::chain_aria_text;
use super::station_card::StationCard;
use super::station_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn StationPanel() -> impl IntoView {
  let cards = (0..PACKET_STATIONS.len())
    .map(|index| {
      let link = (index + 1 < PACKET_STATIONS.len()).then(|| {
        view! {
          <span class="md-pkt-link" aria-hidden="true" role="presentation">
            <i></i>
          </span>
        }
      });
      view! {
        <StationCard index=index />
        {link}
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pkt-station-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.apr-station-chain")
      meta=TextValue::from(Signal::derive(station_meta_text))
    >
      <div class="md-pkt-chain" role="list" aria-label=chain_aria_text>
        {cards}
      </div>
      <ModernPanelFoot style=PanelFootStyle::Spaced>
        {move || t("knowledge.pkt-chain-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
