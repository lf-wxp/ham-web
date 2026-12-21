//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 静态标签与类型分族面板。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，类型分族进右栏，
//! 范围说明作子节点；视觉取值由 `48-modes.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use leptos::prelude::*;

use super::cover::FamilyCover;
use super::{scope_text, summary_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn ModesHead() -> impl IntoView {
  let side = ViewFn::from(|| view! { <FamilyCover /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-dm-count md-mono",
        side: "md-dm-head-side",
      }
      kicker=TextValue::i18n("knowledge.dm-kicker")
      title=Signal::derive(move || t("shell.digital-modes"))
      subtitle=Signal::derive(move || t("knowledge.digital-voice-and-data"))
      suffix=InstrumentSuffix {
        class: "md-dm-title-en md-mono",
        text: Signal::derive(move || t("knowledge.dm-title-en")),
      }
      counts=InstrumentCounts::Summary(Signal::derive(summary_text))
      side=side
    >
      <p class="md-dm-scope">{move || scope_text()}</p>
    </ModernInstrumentHead>
  }
}
