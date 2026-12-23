//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 + 340px 极光椭圆仪。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 四组派生计数」，极光椭圆仪进
//! 右栏，范围说明作子节点；视觉取值由 `69-aurora.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use ham_web_core::aurora::{AURORA_BANDS, AURORA_CONCEPTS, AURORA_FORECAST, AURORA_TIPS};
use leptos::prelude::*;

use super::section::AuSection;
use super::{band_count_text, concept_count_text, indicator_count_text, tip_count_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn AuHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(|| concept_count_text(AURORA_CONCEPTS.len())),
    Signal::derive(|| band_count_text(AURORA_BANDS.len())),
    Signal::derive(|| indicator_count_text(AURORA_FORECAST.len())),
    Signal::derive(|| tip_count_text(AURORA_TIPS.len())),
  ];
  let side = ViewFn::from(|| view! { <AuSection /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-au-count md-mono",
        side: "md-au-head-side",
      }
      kicker=TextValue::i18n("knowledge.au-kicker")
      title=Signal::derive(move || t("knowledge.aurora-communication"))
      subtitle=Signal::derive(move || t("knowledge.polar-region-reflection-on"))
      suffix=InstrumentSuffix {
        class: "md-au-title-en",
        text: Signal::derive(move || t("knowledge.au-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-au-scope">{move || t("knowledge.au-scope")}</p>
    </ModernInstrumentHead>
  }
}
