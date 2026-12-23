//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 + 340px 地月地链路仪。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 四组派生计数 `5 概念 ·
//! 3 要求 · 3 要点 · 8 频段`」，链路仪进右栏，范围说明作子节点；视觉取值由
//! `70-eme.css` 收紧到设计板，共享网格页头规则在 `09-page-head.css`。

use ham_web_core::eme::{EME_BANDS_MHZ, EME_CONCEPTS, EME_REQUIREMENTS, EME_TIPS};
use leptos::prelude::*;

use super::link_section::LinkSection;
use super::{band_count_text, concept_count_text, req_count_text, tip_count_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn EmeHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(|| concept_count_text(EME_CONCEPTS.len())),
    Signal::derive(|| req_count_text(EME_REQUIREMENTS.len())),
    Signal::derive(|| tip_count_text(EME_TIPS.len())),
    Signal::derive(|| band_count_text(EME_BANDS_MHZ.len())),
  ];
  let side = ViewFn::from(|| view! { <LinkSection /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-eme-count md-mono",
        side: "md-eme-head-side",
      }
      kicker=TextValue::i18n("knowledge.eme-kicker")
      title=Signal::derive(move || t("shell.eme-moonbounce"))
      subtitle=Signal::derive(move || t("radio.antenna-arrays-power-weak"))
      suffix=InstrumentSuffix {
        class: "md-eme-title-en",
        text: Signal::derive(move || t("knowledge.eme-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-eme-scope">{move || t("knowledge.eme-scope")}</p>
    </ModernInstrumentHead>
  }
}
