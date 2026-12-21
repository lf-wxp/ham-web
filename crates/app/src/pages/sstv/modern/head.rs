//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 四概念索引；右侧 296px 接收屏与读图提示。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，接收屏进右栏，
//! 范围说明与四概念索引作子节点；视觉取值由 `59-sstv.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use leptos::prelude::*;

use super::index::SstvIndex;
use super::monitor::SstvMonitor;
use super::summary_text;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn SstvHead() -> impl IntoView {
  let side = ViewFn::from(|| {
    view! {
      <SstvMonitor />
      <p class="md-sv-monitor-note">{move || t("knowledge.sv-monitor-note")}</p>
    }
  });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-sv-count md-mono",
        side: "md-sv-head-side",
      }
      kicker=TextValue::i18n("knowledge.sv-kicker")
      title=Signal::derive(move || t("shell.sstv"))
      subtitle=Signal::derive(move || t("knowledge.still-images-within-a"))
      suffix=InstrumentSuffix {
        class: "md-sv-title-en md-mono",
        text: Signal::derive(move || t("knowledge.sv-title-en")),
      }
      counts=InstrumentCounts::Summary(Signal::derive(summary_text))
      side=side
    >
      <p class="md-sv-scope">{move || t("knowledge.sv-scope")}</p>
      <SstvIndex />
    </ModernInstrumentHead>
  }
}
