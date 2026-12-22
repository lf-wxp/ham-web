//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 + 340px 剖面仪。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，剖面仪进右栏，
//! 范围说明作子节点；视觉取值由 `65-propagation.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use ham_web_core::propagation::{CONCEPTS, LAYERS, LOW_BAND_TIPS, PROPAGATION_MODES, text_count};
use leptos::prelude::*;

use super::sounding::PrSounding;
use super::{
  concept_count_text, item_count_text, layer_count_text, mode_count_text, tip_count_text,
};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn PrHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(|| layer_count_text(LAYERS.len())),
    Signal::derive(|| mode_count_text(PROPAGATION_MODES.len())),
    Signal::derive(|| concept_count_text(CONCEPTS.len())),
    Signal::derive(|| tip_count_text(LOW_BAND_TIPS.len())),
    Signal::derive(|| item_count_text(text_count())),
  ];
  let side = ViewFn::from(|| view! { <PrSounding /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-pr-count md-mono",
        side: "md-pr-head-side",
      }
      kicker=TextValue::i18n("knowledge.prp-kicker")
      title=Signal::derive(move || t("shell.propagation"))
      subtitle=Signal::derive(move || t("radio.ionospheric-layers-propagation-modes"))
      suffix=InstrumentSuffix {
        class: "md-pr-title-en",
        text: Signal::derive(move || t("knowledge.prp-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-pr-scope">{move || t("knowledge.prp-scope")}</p>
    </ModernInstrumentHead>
  }
}
