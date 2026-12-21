//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生读数 + 副标题 + 范围说明 + 静态标签 / 包络 / 注。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生读数」，包络与注进右栏，
//! 范围说明（含站内链接）作子节点；视觉取值由 `40-cw.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use leptos::prelude::*;

use super::envelope::CwEnvelope;
use super::summary_text;
use crate::i18n::{t, tf_parts};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn CwHead() -> impl IntoView {
  let side = ViewFn::from(|| {
    view! {
      <CwEnvelope />
      <span class="md-cw-head-note">{move || t("knowledge.cw-head-note")}</span>
    }
  });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-cw-count md-mono",
        side: "md-cw-head-side",
      }
      kicker=TextValue::i18n("knowledge.cw-kicker")
      title=Signal::derive(move || t("knowledge.cw-title"))
      subtitle=Signal::derive(move || t("knowledge.common-abbreviations-operating-etiquette"))
      suffix=InstrumentSuffix {
        class: "md-cw-title-mod md-mono",
        text: Signal::derive(move || t("knowledge.cw-title-mod")),
      }
      counts=InstrumentCounts::Summary(Signal::derive(summary_text))
      side=side
    >
      <p class="md-cw-scope">
        {move || {
          let parts = tf_parts("knowledge.cw-scope");
          let part = |i: usize| parts.get(i).cloned().unwrap_or_default();
          view! {
            {part(0)}
            <a href="/morse">{move || t("shell.morse-code")}</a>
            {part(1)}
            <a href="/rst">{move || t("radio.rst")}</a>
            {part(2)}
          }
        }}
      </p>
    </ModernInstrumentHead>
  }
}
