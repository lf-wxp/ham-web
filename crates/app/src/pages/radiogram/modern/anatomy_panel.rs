//! 02 NTS 报文结构：顶部读法条 + 样例纸面 + 检查读数带 + 槽位顺序注。
//!
//! 面板口径 `4 区段 · 样例 7 组` 由 `ANATOMY_ZONES` / `SAMPLE_TEXT_GROUPS` 长度派生；
//! `SAMPLE · 非实测` 标出样例是读法演示，不是业务读数。

use leptos::prelude::*;

use super::NTS_ID;
use super::check_band::RgCheckBand;
use super::labels::nts_meta_text;
use super::sample_sheet::RgSampleSheet;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::{Badge, BadgeTone, TextValue};

#[component]
pub(super) fn RgAnatomyPanel() -> impl IntoView {
  view! {
    <ModernPanel
      id=NTS_ID
      tabindex="-1"
      aria_labelledby="rg-nts-title"
      title_id="rg-nts-title"
      class="md-rg-nts"
      title_tag=PanelTitleTag::H2
      title=TextValue::i18n("knowledge.rg-nts-title")
      meta=TextValue::from(Signal::derive(nts_meta_text))
    >
      <div class="md-rg-nts-bar">
        <span class="md-rg-nts-bar-label md-mono">
          {move || t("knowledge.rg-nts-bar")}
        </span>
        <Badge tone=BadgeTone::Warn>{move || t("knowledge.rg-sample-tag")}</Badge>
      </div>
      <RgSampleSheet />
      <RgCheckBand />
      <ModernPanelFoot>{move || t("knowledge.rg-nts-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
