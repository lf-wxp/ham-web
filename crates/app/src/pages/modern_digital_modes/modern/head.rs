//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 静态标签与用途分流。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，用途分流进右栏，
//! 范围说明作子节点；视觉取值由 `47-modern-digital-modes.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use leptos::prelude::*;

use super::routes_panel::RoutesPanel;
use super::summary_text;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn MdmHead() -> impl IntoView {
  let side = ViewFn::from(|| view! { <RoutesPanel /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-mdm-count md-mono",
        side: "md-mdm-head-side",
      }
      kicker=TextValue::i18n("knowledge.mdm-kicker")
      title=Signal::derive(move || t("knowledge.modern-digital-modes"))
      subtitle=Signal::derive(move || t("knowledge.modern-digital-modes-subtitle"))
      suffix=InstrumentSuffix {
        class: "md-mdm-title-en md-mono",
        text: Signal::derive(move || t("knowledge.mdm-title-en")),
      }
      counts=InstrumentCounts::Summary(Signal::derive(summary_text))
      side=side
    >
      <p class="md-mdm-scope">{move || t("knowledge.mdm-scope")}</p>
    </ModernInstrumentHead>
  }
}
