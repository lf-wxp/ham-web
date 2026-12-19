//! 调制阶梯面板：7 种方式按每符号比特 1 → 4 分成四档，每档给序号、名称、
//! 比特徽标、星座或幅度 / 双音示意与说明原文。
//!
//! 分组与图形种类是呈现派生；方式名、每符号比特与说明逐字照录 core，
//! 组内保持原文顺序。星座与波形只表示符号怎么排，不是实测图。

use ham_web_core::digital_comms::SCHEME_TIERS;
use leptos::prelude::*;

use super::ladder_meta_text;
use super::panel_foot::PanelFoot;
use super::tier_group::TierGroup;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn LadderPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(ladder_meta_text));
  let tiers = (0..SCHEME_TIERS.len())
    .map(|index| view! { <TierGroup index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-dcm-ladder-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.dcm-ladder-panel")
      meta=meta
    >
      <div class="md-dcm-ladder-legend">
        <span class="md-dcm-ladder-arrow md-mono">
          {move || t("knowledge.dcm-ladder-efficiency")}
        </span>
        <span class="md-dcm-ladder-note">
          {move || t("knowledge.dcm-ladder-note")}
        </span>
        <span class="md-dcm-ladder-arrow md-mono">
          {move || t("knowledge.dcm-ladder-noise")}
        </span>
      </div>
      <div class="md-dcm-tiers">{tiers}</div>
      <PanelFoot>{move || t("knowledge.dcm-ladder-foot")}</PanelFoot>
    </ModernPanel>
  }
}
