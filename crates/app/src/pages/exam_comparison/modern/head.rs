//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 + 刻度 / 注。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「码位后缀 + 派生计数」，刻度与注进右栏，
//! 范围说明作子节点；视觉取值由 `42-exam-comparison.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use leptos::prelude::*;

use super::codes_text;
use super::ribbon::TierRibbon;
use super::summary_text;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn ExamComparisonHead() -> impl IntoView {
  let side = ViewFn::from(|| {
    view! {
      <TierRibbon />
      <span class="md-ec-head-note">
        {move || t("knowledge.exam-comparison-head-note")}
      </span>
    }
  });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-ec-count md-mono",
        side: "md-ec-head-side",
      }
      kicker=TextValue::i18n("knowledge.exam-comparison-kicker")
      title=Signal::derive(move || t("knowledge.exam-comparison"))
      subtitle=Signal::derive(move || t("knowledge.exam-comparison-subtitle"))
      suffix=InstrumentSuffix {
        class: "md-ec-title-mod md-mono",
        text: Signal::derive(codes_text),
      }
      counts=InstrumentCounts::Summary(Signal::derive(summary_text))
      side=side
    >
      <p class="md-ec-scope">{move || t("knowledge.exam-comparison-hint")}</p>
    </ModernInstrumentHead>
  }
}
