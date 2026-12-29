//! 02 概念落点：4 张落点卡（C1–C4：术语 / 说明 / RX·TX 站名 / 关键行）。
//!
//! 四条按 `TRANSCEIVER_CONCEPTS` 源顺序排列，编号 / 色相 / 链路 / 落点 / 关键行由
//! `TRX_CONCEPT_META` 给出；颜色只区分接收侧蓝、镜像紫、发射橙、保护绿，不按链路重排。

use ham_web_core::transceiver::TRANSCEIVER_CONCEPTS;
use leptos::prelude::*;

use super::concept_card::TrxConceptCard;
use super::labels::{concepts_intro_text, concepts_meta_text};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn TrxConceptPanel() -> impl IntoView {
  let cards = (0..TRANSCEIVER_CONCEPTS.len())
    .map(|index| view! { <TrxConceptCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-trx-concept-panel"
      flush=true
      title_tag=PanelTitleTag::H2
      title_id="md-trx-concepts-title"
      aria_labelledby="md-trx-concepts-title"
      id="md-trx-concepts"
      title=TextValue::i18n("knowledge.trx-concepts-title")
      meta=TextValue::from(Signal::derive(concepts_meta_text))
    >
      <p class="md-trx-intro-p">{move || concepts_intro_text()}</p>
      <div class="md-trx-concepts">{cards}</div>
    </ModernPanel>
  }
}
