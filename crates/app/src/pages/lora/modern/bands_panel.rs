//! 频段与法律身份面板：嵌套 ISM 子段的频段尺 + 四张执照卡（2×2）。
//!
//! 频段尺只示意相对位置与嵌套关系；四张卡的频段、法律身份、执照与功率、用途
//! 逐字照录 `LORA_COMPLIANCE`，执照徽标与色轨由 `LORA_LICENSES` 派生。

use ham_web_core::lora_knowledge::{LORA_COMPLIANCE, license_of_index};
use leptos::prelude::*;

use super::band_card::BandCard;
use super::band_rail::BandRail;
use super::panel_foot::PanelFoot;
use super::{bands_foot_text, bands_meta_text};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn BandsPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(bands_meta_text));
  let cards = (0..LORA_COMPLIANCE.len())
    .map(|index| {
      let license = license_of_index(index).expect("each compliance row has a licence");
      view! { <BandCard index=index license=license /> }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-lor-bands-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.lor-bands-panel")
      meta=meta
    >
      <BandRail />
      <div class="md-lor-bands">{cards}</div>
      <PanelFoot>{move || bands_foot_text()}</PanelFoot>
    </ModernPanel>
  }
}
