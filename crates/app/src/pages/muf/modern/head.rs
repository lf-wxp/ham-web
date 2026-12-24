//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 + 340px 频率闸门。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 三组派生计数
//! `10 波段 × 24 时刻 · 4 概念 · 4 条建议`」，闸门尺进右栏，范围说明作子节点；
//! 视觉取值由 `71-muf.css` 收紧到设计板，共享网格页头规则在 `09-page-head.css`。

use ham_web_core::muf::{BAND_CHOICE, MUF_CONCEPTS};
use leptos::prelude::*;

use super::gate_section::MufGateSection;
use super::{advice_count_text, band_hour_count_text, concept_count_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn MufHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(band_hour_count_text),
    Signal::derive(|| concept_count_text(MUF_CONCEPTS.len())),
    Signal::derive(|| advice_count_text(BAND_CHOICE.len())),
  ];
  let side = ViewFn::from(|| view! { <MufGateSection /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-muf-count md-mono",
        side: "md-muf-head-side",
      }
      kicker=TextValue::i18n("knowledge.muf-kicker")
      title=Signal::derive(move || t("shell.propagation-forecast"))
      subtitle=Signal::derive(move || t("tools.muf-luf-optimum-working"))
      suffix=InstrumentSuffix {
        class: "md-muf-title-en",
        text: Signal::derive(move || t("knowledge.muf-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-muf-scope">{move || t("knowledge.muf-scope")}</p>
    </ModernInstrumentHead>
  }
}
