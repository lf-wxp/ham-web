//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 静态标签 / 300px 载波监看。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，载波监看进右栏，
//! 范围说明作子节点；视觉取值由 `49-modulation-theory.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use leptos::prelude::*;

use super::monitor::CarrierMonitor;
use super::summary_text;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn MdtHead() -> impl IntoView {
  let side = ViewFn::from(|| view! { <CarrierMonitor /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-mdt-count md-mono",
        side: "md-mdt-head-side",
      }
      kicker=TextValue::i18n("knowledge.mdt-kicker")
      title=Signal::derive(move || t("knowledge.modulation-theory"))
      subtitle=Signal::derive(move || t("knowledge.how-information-is-loaded"))
      suffix=InstrumentSuffix {
        class: "md-mdt-title-en md-mono",
        text: Signal::derive(move || t("knowledge.mdt-title-en")),
      }
      counts=InstrumentCounts::Summary(Signal::derive(summary_text))
      side=side
    >
      <p class="md-mdt-scope">{move || t("knowledge.mdt-scope")}</p>
    </ModernInstrumentHead>
  }
}
