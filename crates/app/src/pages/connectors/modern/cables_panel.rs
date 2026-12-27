//! 02 电缆册面板：三组 7 行电缆 + 0–10 mm 外径条 / 结构读数 + 脚注。

use ham_web_core::connectors::CableGroup;
use leptos::prelude::*;

use super::cable_group::CnCableGroup;
use super::cables_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn CnCablesPanel() -> impl IntoView {
  let groups = CableGroup::ALL
    .iter()
    .map(|&group| view! { <CnCableGroup group=group /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-cn-cables"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-cn-cables-title"
      aria_labelledby="md-cn-cables-title"
      id="md-cn-cables"
      title=TextValue::i18n("knowledge.cn-cables-title")
      meta=TextValue::from(Signal::derive(cables_meta_text))
    >
      <div class="md-cn-groups">{groups}</div>
      <ModernPanelFoot>{move || t("knowledge.cn-cables-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
