//! 02 抛物面链：链路剖面屏（抛物面 → 波导 → 对准）+ 3 张概念卡。
//!
//! 左侧剖面只画三步的位置关系，带「示意」标记、图例与读图注；右侧三条概念按
//! `MICROWAVE_CONCEPTS` / `MW_CONCEPT_META` 顺序逐条照录，术语与说明经 `kt_tracked`
//! 走知识库词典，摘词映射到三语词条。

use ham_web_core::microwave::MW_CONCEPT_META;
use leptos::prelude::*;

use super::concept_card::MwConceptCard;
use super::dish_fig::MwDishFig;
use super::labels::chain_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

const LEGEND: [(&str, &str); 3] = [
  ("accent", "knowledge.mw-legend-dish"),
  ("gold", "knowledge.mw-legend-waveguide"),
  ("blue", "knowledge.mw-legend-aim"),
];

#[component]
pub(super) fn MwChainPanel() -> impl IntoView {
  let legend = LEGEND
    .iter()
    .map(|&(tone, key)| {
      view! {
        <span role="listitem" data-tone=tone>
          <i aria-hidden="true"></i>
          {move || t(key)}
        </span>
      }
    })
    .collect_view();
  let cards = (0..MW_CONCEPT_META.len())
    .map(|index| view! { <MwConceptCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-mw-chain-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-mw-chain-title"
      aria_labelledby="md-mw-chain-title"
      id="md-mw-chain"
      title=TextValue::i18n("knowledge.mw-chain-title")
      meta=TextValue::from(Signal::derive(chain_meta_text))
    >
      <p class="md-mw-intro-p">{move || t("knowledge.mw-chain-intro")}</p>
      <div class="md-mw-chain-body">
        <div class="md-mw-screen">
          <div class="md-mw-screen-head">
            <span>{move || t("knowledge.mw-screen-title")}</span>
            <span class="md-mono">{move || t("knowledge.dcm-fig-tag")}</span>
          </div>
          <div class="md-mw-screen-body">
            <MwDishFig />
          </div>
          <div
            class="md-mw-screen-legend"
            role="list"
            aria-label=move || t("knowledge.mw-legend-aria")
          >
            {legend}
          </div>
          <p class="md-mw-figure-note">{move || t("knowledge.mw-figure-note")}</p>
        </div>
        <div class="md-mw-chain-cards">{cards}</div>
      </div>
    </ModernPanel>
  }
}
