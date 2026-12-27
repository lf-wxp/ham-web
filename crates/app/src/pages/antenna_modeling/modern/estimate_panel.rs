//! 02 三联尺寸估算面板：说明 + D1 偶极 / D2 Yagi / D3 垂直三张卡并排 + 输入范围条 +
//! 读数口径脚注。
//!
//! 三张卡共用一行，桌面同屏可比，窄屏单列；三个估算器各自独立、互不联动。
//! 面板正文走 `ModernPanel` 默认内距（四向 14px）。

use leptos::prelude::*;

use super::dipole_calc::AmtDipoleCalc;
use super::labels::estimate_meta_text;
use super::vertical_calc::AmtVerticalCalc;
use super::yagi_calc::AmtYagiCalc;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

const GUARDS: [&str; 4] = [
  "knowledge.amt-guard-freq",
  "knowledge.amt-guard-k",
  "knowledge.amt-guard-vertical",
  "knowledge.amt-guard-directors",
];

#[component]
pub(super) fn AmtEstimatePanel() -> impl IntoView {
  let guards = GUARDS
    .iter()
    .map(|&key| {
      view! {
        <span role="listitem">{move || t(key)}</span>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-amt-est-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-amt-est-title"
      aria_labelledby="md-amt-est-title"
      id="md-amt-est"
      title=TextValue::i18n("knowledge.amt-est-title")
      meta=TextValue::from(Signal::derive(estimate_meta_text))
    >
      <p class="md-amt-panel-intro">{move || t("knowledge.amt-est-intro")}</p>
      <div class="md-amt-est-grid">
        <AmtDipoleCalc />
        <AmtYagiCalc />
        <AmtVerticalCalc />
      </div>
      <div
        class="md-amt-guard"
        role="list"
        aria-label=move || t("knowledge.amt-guard-aria")
      >
        <span class="md-amt-guard-head">{move || t("knowledge.amt-guard-head")}</span>
        {guards}
      </div>
      <ModernPanelFoot>{move || t("knowledge.amt-est-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
