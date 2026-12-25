//! 02 匹配与读数面板：链路位 + 3 张器件 / 条件卡 + 4 张读数卡 + 脚注。

use leptos::prelude::*;

use super::chain::FlChain;
use super::device_card::FlDeviceCard;
use super::match_meta_text;
use super::read_card::FlReadCard;
use super::{DEVICE_TAGS, READING_KEY_LABELS, devices_subcount_text, readings_subcount_text};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn FlMatchPanel() -> impl IntoView {
  let devices = (0..DEVICE_TAGS.len())
    .map(|index| view! { <FlDeviceCard index=index /> })
    .collect_view();
  let readings = (0..READING_KEY_LABELS.len())
    .map(|reading| view! { <FlReadCard reading=reading /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-fl-match"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-fl-match-title"
      aria_labelledby="md-fl-match-title"
      id="md-fl-match"
      title=TextValue::i18n("knowledge.fl-match-title")
      meta=TextValue::from(Signal::derive(match_meta_text))
    >
      <div class="md-fl-match-top">
        <FlChain />
      </div>
      <div class="md-fl-match-sub">
        <span class="md-fl-subhead md-mono">{move || t("knowledge.fl-subhead-devices")}</span>
        <span class="md-fl-subcount md-mono">{move || devices_subcount_text()}</span>
      </div>
      <div class="md-fl-devices">{devices}</div>
      <div class="md-fl-match-sub">
        <span class="md-fl-subhead md-mono">{move || t("knowledge.fl-subhead-readings")}</span>
        <span class="md-fl-subcount md-mono">{move || readings_subcount_text()}</span>
      </div>
      <div class="md-fl-readings">{readings}</div>
      <ModernPanelFoot style=PanelFootStyle::Spaced>
        {move || t("knowledge.fl-match-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
