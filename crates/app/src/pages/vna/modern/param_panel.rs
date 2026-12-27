//! 01 参数屏面板：导语 + 左侧扫频屏 + 右侧 VNA 卡、S11 / S21 两张卡与回波损耗条。
//!
//! 面板走 `ModernPanel` 默认 14px 正文内距。四张卡由 `VNA_CONCEPT_META` 的 `slot` 取下标，
//! 不在页面里写死序号；校准定义（05）留给 02 校准门。

use ham_web_core::vna::vna_concept_index;
use leptos::prelude::*;

use super::concept_card::VnaConceptCard;
use super::labels::params_meta_text;
use super::return_loss::VnaReturnLoss;
use super::sweep_screen::VnaSweepScreen;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn VnaParamPanel() -> impl IntoView {
  let instrument = vna_concept_index("instrument");
  let s11 = vna_concept_index("s11");
  let s21 = vna_concept_index("s21");
  let rl = vna_concept_index("rl");

  view! {
    <ModernPanel
      class="md-vna-param"
      title_tag=PanelTitleTag::H2
      title_id="md-vna-param-title"
      aria_labelledby="md-vna-param-title"
      id="md-vna-param"
      title=TextValue::i18n("knowledge.vna-params-title")
      meta=TextValue::from(Signal::derive(params_meta_text))
    >
      <p class="md-vna-panel-intro">{move || t("knowledge.vna-params-intro")}</p>
      <div class="md-vna-param-body">
        <VnaSweepScreen />
        <div class="md-vna-param-main">
          {instrument.map(|index| view! { <VnaConceptCard index=index /> })}
          <div class="md-vna-pair">
            {s11.map(|index| view! { <VnaConceptCard index=index /> })}
            {s21.map(|index| view! { <VnaConceptCard index=index /> })}
          </div>
          {rl.map(|index| view! { <VnaReturnLoss index=index /> })}
        </div>
      </div>
    </ModernPanel>
  }
}
