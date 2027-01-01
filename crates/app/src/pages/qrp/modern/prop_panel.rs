//! 02 传播与频率面板：导语 + 两张传播卡（弱信号模式 / QRP 聚集频率）+ 脚注。
//!
//! 两张卡按 `QRP_CONCEPT_META` 的 `prop` 分组派生；导语在 `<720` 隐藏（让位给两张卡）。

use ham_web_core::qrp::QRP_CONCEPT_META;
use leptos::prelude::*;

use super::labels::prop_meta_text;
use super::prop_card::QrpPropCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn QrpPropPanel() -> impl IntoView {
  let cards = QRP_CONCEPT_META
    .iter()
    .enumerate()
    .filter(|(_, meta)| meta.group == "prop")
    .map(|(index, _)| view! { <QrpPropCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-qrp-prop-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-qrp-prop-title"
      aria_labelledby="md-qrp-prop-title"
      id="md-qrp-prop"
      flush=true
      title=TextValue::i18n("knowledge.qrp-prop-title")
      meta=TextValue::from(Signal::derive(prop_meta_text))
    >
      <p class="md-qrp-lead">{move || t("knowledge.qrp-prop-lead")}</p>
      <div class="md-qrp-props">{cards}</div>
      <ModernPanelFoot>{move || t("knowledge.qrp-prop-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
