//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 静态标签与 320px 星座监看。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，星座监看进右栏，
//! 范围说明作子节点；视觉取值由 `50-digital-comms.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use leptos::prelude::*;

use super::monitor::ConstellationMonitor;
use super::summary_text;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn DcmHead() -> impl IntoView {
  let side = ViewFn::from(|| view! { <ConstellationMonitor /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-dcm-count md-mono",
        side: "md-dcm-head-side",
      }
      kicker=TextValue::i18n("knowledge.dcm-kicker")
      title=Signal::derive(move || t("knowledge.digital-communications"))
      subtitle=Signal::derive(move || t("knowledge.how-bits-travel-reliably"))
      suffix=InstrumentSuffix {
        class: "md-dcm-title-en md-mono",
        text: Signal::derive(move || t("knowledge.dcm-title-en")),
      }
      counts=InstrumentCounts::Summary(Signal::derive(summary_text))
      side=side
    >
      <p class="md-dcm-scope">{move || t("knowledge.dcm-scope")}</p>
    </ModernInstrumentHead>
  }
}
