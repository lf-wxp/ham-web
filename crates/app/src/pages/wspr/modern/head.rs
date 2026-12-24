//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 `3 概念 · 4 要点 · 10 段文字` + 副标题 +
//! 范围说明 + 340px 1 mW 链路仪。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 三组派生计数」，链路仪进
//! 右栏，范围说明作子节点；视觉取值由 `72-wspr.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use ham_web_core::wspr::{WSPR_CONCEPTS, WSPR_NOTES, text_count};
use leptos::prelude::*;

use super::link_section::WpLinkSection;
use super::{concept_count_text, note_count_text, segment_count_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn WpHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(|| concept_count_text(WSPR_CONCEPTS.len())),
    Signal::derive(|| note_count_text(WSPR_NOTES.len())),
    Signal::derive(|| segment_count_text(text_count())),
  ];
  let side = ViewFn::from(|| view! { <WpLinkSection /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-wp-count md-mono",
        side: "md-wp-head-side",
      }
      kicker=TextValue::i18n("knowledge.wspr-kicker")
      title=Signal::derive(move || t("knowledge.wspr-weak-signal-propagation"))
      subtitle=Signal::derive(move || t("knowledge.weak-signal-propagation-reports"))
      suffix=InstrumentSuffix {
        class: "md-wp-title-en",
        text: Signal::derive(move || t("knowledge.wspr-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-wp-scope">{move || t("knowledge.wspr-scope")}</p>
    </ModernInstrumentHead>
  }
}
