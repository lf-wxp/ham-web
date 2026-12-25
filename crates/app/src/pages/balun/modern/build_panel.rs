//! 03 绕制与选型面板：材质表 + 原文整句 + 匝数卡 + 功率 / 优先卡。

use ham_web_core::balun::BALUN_TIPS;
use leptos::prelude::*;

use super::labels::build_meta_text;
use super::mix_table::BnMixTable;
use super::power_card::BnPowerCard;
use super::turns_card::BnTurnsCard;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn BnBuildPanel() -> impl IntoView {
  view! {
    <ModernPanel
      class="md-bn-build"
      title_tag=PanelTitleTag::H2
      title_id="md-bn-build-title"
      aria_labelledby="md-bn-build-title"
      id="md-bn-build"
      title=TextValue::i18n("knowledge.bn-build-title")
      meta=TextValue::from(Signal::derive(build_meta_text))
    >
      <div class="md-bn-subhead">
        <span class="md-mono">{move || t("knowledge.bn-subhead-mix")}</span>
        <span class="md-mono">{move || t("knowledge.bn-subcount-mix")}</span>
      </div>
      <BnMixTable />
      <p class="md-bn-raw">
        <span class="md-mono">{move || t("knowledge.bn-raw-01")}</span>
        {move || kt_tracked(BALUN_TIPS[0])}
      </p>
      <div class="md-bn-build-cards">
        <BnTurnsCard />
        <BnPowerCard />
      </div>
    </ModernPanel>
  }
}
