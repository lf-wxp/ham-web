//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 60 秒时隙盘。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，时隙盘与注进右栏，
//! 范围说明作子节点；视觉取值由 `55-ft8.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use ham_web_core::ft8::{FT8_CONCEPTS, FT8_FREQS, FT8_TIPS};
use leptos::prelude::*;

use super::slot_wheel::SlotWheel;
use super::{
  FT8_TOOLS, concept_count_text, freq_count_text, tip_count_text, title_en_text, tool_count_text,
};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn Ft8Head() -> impl IntoView {
  let groups = vec![
    Signal::derive(|| concept_count_text(FT8_CONCEPTS.len())),
    Signal::derive(|| freq_count_text(FT8_FREQS.len())),
    Signal::derive(|| tip_count_text(FT8_TIPS.len())),
    Signal::derive(|| tool_count_text(FT8_TOOLS.len())),
  ];
  let side = ViewFn::from(|| {
    view! {
      <SlotWheel />
      <p class="md-ft8-wheel-note">{move || t("knowledge.ft8-wheel-note")}</p>
    }
  });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-ft8-count md-mono",
        side: "md-ft8-head-side",
      }
      kicker=TextValue::i18n("knowledge.ft8-kicker")
      title=Signal::derive(move || t("knowledge.ft8-title"))
      subtitle=Signal::derive(move || t("knowledge.weak-signal-digital-modes"))
      suffix=InstrumentSuffix {
        class: "md-ft8-title-en md-mono",
        text: Signal::derive(title_en_text),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-ft8-scope">{move || t("knowledge.ft8-scope")}</p>
    </ModernInstrumentHead>
  }
}
