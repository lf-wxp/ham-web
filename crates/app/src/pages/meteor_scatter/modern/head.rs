//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 + 340px 余迹剖面仪。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，余迹剖面仪进右栏，
//! 范围说明作子节点；视觉取值由 `68-meteor-scatter.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use ham_web_core::meteor_scatter::{METEOR_SHOWERS, MS_CONCEPTS, MS_TIPS};
use leptos::prelude::*;

use super::section::MsSection;
use super::{concept_count_text, scope_text, shower_count_text, tip_count_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn MsHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(|| concept_count_text(MS_CONCEPTS.len())),
    Signal::derive(|| shower_count_text(METEOR_SHOWERS.len())),
    Signal::derive(|| tip_count_text(MS_TIPS.len())),
  ];
  let side = ViewFn::from(|| view! { <MsSection /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-ms-count md-mono",
        side: "md-ms-head-side",
      }
      kicker=TextValue::i18n("knowledge.ms-kicker")
      title=Signal::derive(move || t("knowledge.meteor-scatter"))
      subtitle=Signal::derive(move || t("knowledge.the-main-weak-signal"))
      suffix=InstrumentSuffix {
        class: "md-ms-title-en",
        text: Signal::derive(move || t("knowledge.ms-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-ms-scope">{scope_text}</p>
    </ModernInstrumentHead>
  }
}
