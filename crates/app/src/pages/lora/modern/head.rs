//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 320px 三种数据网身份梯。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，身份梯进右栏，
//! 范围说明作子节点；视觉取值由 `51-lora.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use leptos::prelude::*;

use super::layer_monitor::LayerMonitor;
use super::summary_text;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn LorHead() -> impl IntoView {
  let side = ViewFn::from(|| view! { <LayerMonitor /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-lor-count md-mono",
        side: "md-lor-head-side",
      }
      kicker=TextValue::i18n("knowledge.lor-kicker")
      title=Signal::derive(move || t("knowledge.lora-meshtastic-aredn"))
      subtitle=Signal::derive(move || t("knowledge.lora-meshtastic-aredn-subtitle"))
      suffix=InstrumentSuffix {
        class: "md-lor-title-en",
        text: Signal::derive(move || t("knowledge.lor-title-en")),
      }
      counts=InstrumentCounts::Summary(Signal::derive(summary_text))
      side=side
    >
      <p class="md-lor-scope">{move || t("knowledge.lor-scope")}</p>
    </ModernInstrumentHead>
  }
}
