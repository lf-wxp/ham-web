//! 模拟 vs 数字面板：两张带波形的对比卡 + 派生说明脚注。
//!
//! 2 组标题与一句话正文逐字照录 `ham_web_core::analog_modes::ANALOG_VS_DIGITAL`；
//! 波形示意是呈现派生，不引入 BER / 信噪比等新数据。

use ham_web_core::analog_modes::ANALOG_VS_DIGITAL;
use leptos::prelude::*;

use super::compare_card::CompareCard;
use super::{compare_meta_text, is_digital_compare};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ComparePanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(compare_meta_text));

  view! {
    <ModernPanel
      class="md-am-compare"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.am-compare-panel")
      meta=meta
    >
      <div class="md-am-compare-grid">
        {ANALOG_VS_DIGITAL
          .iter()
          .map(|&(title, text)| {
            view! { <CompareCard title=title text=text digital=is_digital_compare(title) /> }
          })
          .collect_view()}
      </div>
      <ModernPanelFoot>{move || t("knowledge.am-compare-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
