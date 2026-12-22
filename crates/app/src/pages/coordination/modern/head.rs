//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 + 340px 协调链。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，协调链进右栏，
//! 范围说明作子节点；视觉取值由 `63-coordination.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use leptos::prelude::*;

use super::chain_panel::ChainPanel;
use super::{
  band_region_count_text, concept_count_text, flow_count_text, tier_count_text, tip_count_text,
};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn CoHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(concept_count_text),
    Signal::derive(tier_count_text),
    Signal::derive(band_region_count_text),
    Signal::derive(flow_count_text),
    Signal::derive(tip_count_text),
  ];
  let side = ViewFn::from(|| view! { <ChainPanel /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-co-count md-mono",
        side: "md-co-head-side",
      }
      kicker=TextValue::i18n("knowledge.co-kicker")
      title=Signal::derive(move || t("knowledge.frequency-coordination"))
      subtitle=Signal::derive(move || t("knowledge.iaru-regions-coordination-levels"))
      suffix=InstrumentSuffix {
        class: "md-co-title-en",
        text: Signal::derive(move || t("knowledge.co-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-co-scope">{move || t("knowledge.co-scope")}</p>
    </ModernInstrumentHead>
  }
}
