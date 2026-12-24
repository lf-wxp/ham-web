//! 02 用途索引面板：四个常问的取舍各给一组已有型式，点名称跳到型式册的卡片。

use ham_web_core::antennas::ANTENNA_PICKS;
use leptos::prelude::*;

use super::pick_row::PickRow;
use super::picker_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PickPanel(jump: Callback<&'static str>) -> impl IntoView {
  let rows = (0..ANTENNA_PICKS.len())
    .map(|index| view! { <PickRow index=index jump=jump /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-an-picker"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-an-picker-title"
      aria_labelledby="md-an-picker-title"
      id="md-an-picker"
      title=TextValue::i18n("knowledge.an-picker-title")
      meta=TextValue::from(Signal::derive(picker_meta_text))
    >
      <p class="md-an-intro">{move || t("knowledge.an-picker-intro")}</p>
      <div class="md-an-picks">{rows}</div>
    </ModernPanel>
  }
}
