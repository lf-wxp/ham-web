//! 02 希望二号（XW-2）转发器频率：制式条 + 3 个范围 + 6 行读数卡 + 读图注。
//!
//! 6 颗卫星顺序照 `XW2_TRANSPONDERS`；面板口径只留可读计数与边界（`6 星 × 4 字段 ·
//! 发射设计值`），脚注只保留读者需要的时效边界（发射设计值、是否在轨以 AMSAT 为准）。

use ham_web_core::china_ham::XW2_TRANSPONDERS;
use leptos::prelude::*;

use super::labels::xw2_meta_text;
use super::xw2_meta::ChmXw2Meta;
use super::xw2_row::ChmXw2Row;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ChmXw2Panel() -> impl IntoView {
  let rows = (0..XW2_TRANSPONDERS.len())
    .map(|index| view! { <ChmXw2Row index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-chm-xw2-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-chm-xw2-title"
      aria_labelledby="md-chm-xw2-title"
      id="md-chm-xw2"
      title=TextValue::i18n("knowledge.chm-xw2-title")
      meta=TextValue::from(Signal::derive(xw2_meta_text))
    >
      <ChmXw2Meta />
      <div class="md-chm-xw2">
        <div class="md-chm-xw2-head" aria-hidden="true">
          <span></span>
          <span>{move || t("radio.satellite")}</span>
          <span>{move || t("knowledge.china-ham-downlink")}</span>
          <span>{move || t("knowledge.china-ham-uplink")}</span>
          <span>{move || t("knowledge.china-ham-beacon")}</span>
          <span>{move || t("knowledge.chm-delta-head")}</span>
        </div>
        <ol class="md-chm-xw2-list">{rows}</ol>
      </div>
      <ModernPanelFoot>{move || t("knowledge.chm-xw2-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
