//! 01 功率与姿态面板：四档限值条 + QRP / QRPp / QRP 精神三条概念 + 读图脚注。
//!
//! 面板走 `ModernPanel` 的 `flush` 正文（全宽限值条与分隔行贴住面板内沿）；
//! 三条概念按 `QRP_CONCEPT_META` 的 `power` 分组派生，不写死下标。

use ham_web_core::qrp::QRP_CONCEPT_META;
use leptos::prelude::*;

use super::concept_row::QrpConceptRow;
use super::labels::power_meta_text;
use super::tier_strip::QrpTierStrip;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn QrpPowerPanel() -> impl IntoView {
  let rows = QRP_CONCEPT_META
    .iter()
    .enumerate()
    .filter(|(_, meta)| meta.group == "power")
    .map(|(index, _)| view! { <QrpConceptRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-qrp-power-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-qrp-power-title"
      aria_labelledby="md-qrp-power-title"
      id="md-qrp-power"
      flush=true
      title=TextValue::i18n("knowledge.qrp-power-title")
      meta=TextValue::from(Signal::derive(power_meta_text))
    >
      <QrpTierStrip />
      <div class="md-qrp-rows">{rows}</div>
      <ModernPanelFoot>{move || t("knowledge.qrp-power-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
