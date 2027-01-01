//! 02 追台规程面板：左侧五步规程 + 右侧 split 示意。
//!
//! 面板走 `ModernPanel` 默认正文内距（不写 `flush`）；五步顺序照 `DXPED_TIPS`，
//! 原文经 `kt_tracked`；`≥1024` 左右分栏（1.35 : 0.65），平板与窄屏上下排。

use ham_web_core::dxpedition::DXPED_TIPS;
use leptos::prelude::*;

use super::labels::protocol_meta_text;
use super::split_figure::DxpSplitFigure;
use super::step_row::DxpStepRow;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn DxpProtocolPanel() -> impl IntoView {
  view! {
    <ModernPanel
      title_tag=PanelTitleTag::H2
      title_id="md-dxp-protocol-title"
      aria_labelledby="md-dxp-protocol-title"
      id="md-dxp-protocol"
      class="md-dxp-protocol"
      title=TextValue::i18n("knowledge.dxp-protocol-title")
      meta=TextValue::from(Signal::derive(protocol_meta_text))
    >
      <p class="md-dxp-panel-intro">{move || t("knowledge.dxp-protocol-intro")}</p>
      <div class="md-dxp-protocol-grid">
        <ol class="md-dxp-steps">
          {(0..DXPED_TIPS.len())
            .map(|index| view! { <DxpStepRow index=index /> })
            .collect_view()}
        </ol>
        <DxpSplitFigure />
      </div>
    </ModernPanel>
  }
}
