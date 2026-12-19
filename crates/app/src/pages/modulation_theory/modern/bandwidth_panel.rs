//! 带宽与频谱面板：图例 + 4 行公式与频谱示意 + 说明脚注。
//!
//! 四条公式与说明逐字照录 `MOD_BANDWIDTH`；图例与频谱示意是呈现派生，
//! 不按同一频率轴换算，除原文约值外不标具体 Hz。

use ham_web_core::modulation_theory::MOD_BANDWIDTH;
use leptos::prelude::*;

use super::bandwidth_meta_text;
use super::bw_row::BwRow;
use super::panel_foot::PanelFoot;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn BandwidthPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(bandwidth_meta_text));
  let rows = MOD_BANDWIDTH
    .iter()
    .enumerate()
    .map(|(index, _)| view! { <BwRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-mdt-bw-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.mdt-bw-panel")
      meta=meta
    >
      <div class="md-mdt-bw-legend">
        <span>
          <i class="md-mdt-legend-carrier" aria-hidden="true"></i>
          {move || t("knowledge.mdt-bw-legend-carrier")}
        </span>
        <span>
          <i class="md-mdt-legend-carrier" data-state="off" aria-hidden="true"></i>
          {move || t("knowledge.mdt-bw-legend-carrier-off")}
        </span>
        <span>
          <i class="md-mdt-legend-sb" aria-hidden="true"></i>
          {move || t("knowledge.mdt-bw-legend-sideband")}
        </span>
        <span class="md-mdt-legend-note">
          {move || t("knowledge.mdt-bw-legend-note")}
        </span>
      </div>
      <div class="md-mdt-bw-rows">{rows}</div>
      <PanelFoot>{move || t("knowledge.mdt-bw-foot")}</PanelFoot>
    </ModernPanel>
  }
}
