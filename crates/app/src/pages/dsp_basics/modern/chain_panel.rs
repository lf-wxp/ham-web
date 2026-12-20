//! 典型 SDR 接收链面板：6 站横排（窄屏纵排）+ 域标签图例与说明。
//!
//! 六步名称与说明逐字照录 `DSP_STEPS`；域标签取自每一步说明，交叉引用只指向
//! 本页概念 / 公式 / 滤波器，不新增事实。

use ham_web_core::dsp_basics::DSP_STEPS;
use leptos::prelude::*;

use super::chain_meta_text;
use super::chain_stage::ChainStage;
use super::panel_foot::PanelFoot;
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon, ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ChainPanel() -> impl IntoView {
  let arrow_class = Signal::stored("md-dsp-flow-ico".to_owned());
  let mut nodes: Vec<AnyView> = Vec::with_capacity(DSP_STEPS.len() * 2);
  for index in 0..DSP_STEPS.len() {
    nodes.push(view! { <ChainStage index=index /> }.into_any());
    if index + 1 < DSP_STEPS.len() {
      nodes.push(
        view! {
          <span class="md-dsp-flow" aria-hidden="true">
            <ModernIcon kind=MIcon::ArrowRight class=arrow_class />
          </span>
        }
        .into_any(),
      );
    }
  }

  view! {
    <ModernPanel
      class="md-dsp-chain-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.dsp-chain-panel")
      meta=TextValue::from(Signal::derive(chain_meta_text))
    >
      <div class="md-dsp-chain">{nodes}</div>
      <div class="md-dsp-chain-legend">
        <span class="md-dsp-chain-legend-item">
          {move || t("knowledge.dsp-chain-legend")}
        </span>
        <span class="md-dsp-chain-legend-note">
          {move || t("knowledge.dsp-chain-legend-note")}
        </span>
      </div>
      <PanelFoot>{move || t("knowledge.dsp-chain-foot")}</PanelFoot>
    </ModernPanel>
  }
}
